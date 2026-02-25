import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import placeholderImage from "@resources/images/picture.png";
import { getProductImageSync, isUploadedImage } from "../utils/imageLoader";
import { showError, showInfo, showConfirm } from "../utils/dialog";
import { domainConfig } from "../../../config/domain-config";
import "./ProductForm.css";

function ProductForm({ user, onSave }) {
  const config = domainConfig;
  const navigate = useNavigate();
  const location = useLocation();
  const productId = location.state?.productId || null;
  const isEditMode = !!productId;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [bikeTypes, setBikeTypes] = useState([]);
  const [nextId, setNextId] = useState(null);

  const [formData, setFormData] = useState({
    id: "",
    article: "",
    name: "",
    category: "",
    description: "",
    brand: "",
    bikeType: "",
    price: "",
    unit: "",
    stockQuantity: "",
    discount: "0",
    photo: "",
  });

  const [imagePreview, setImagePreview] = useState(placeholderImage);
  const [imageFile, setImageFile] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!user || user.role !== config.roles.admin) {
      navigate("/products");
      return;
    }

    loadFormData();
  }, [productId, user]);

  const loadFormData = async () => {
    setLoading(true);
    try {
      // Загружаем категории, бренды и типы велосипедов
      const [categoriesResult, brandsResult, bikeTypesResult] =
        await Promise.all([
          window.api.getProductCategories(),
          window.api.getBrands(),
          window.api.getBikeTypes(),
        ]);

      if (categoriesResult.success) {
        setCategories(categoriesResult.categories);
      }
      if (brandsResult.success) {
        setBrands(brandsResult.brands);
      }
      if (bikeTypesResult.success) {
        setBikeTypes(bikeTypesResult.bikeTypes);
      }

      if (isEditMode) {
        // Режим редактирования - загружаем данные товара
        const productResult = await window.api.getProductById(productId);
        if (productResult.success && productResult.product) {
          const product = productResult.product;
          setFormData({
            id: product.id.toString(),
            article: product.article,
            name: product.name,
            category: product.category,
            description: product.description || "",
            brand: product.brand,
            bikeType: product.bike_type || "",
            price: product.price.toString(),
            unit: product.unit,
            stockQuantity: product.stock_quantity.toString(),
            discount: product.discount.toString(),
            photo: product.photo || "",
          });

          // Загружаем изображение
          if (product.photo) {
            if (
              isUploadedImage(product.photo) &&
              window.api &&
              window.api.getImagePath
            ) {
              try {
                const imageResult = await window.api.getImagePath(
                  product.photo,
                );
                if (imageResult && imageResult.success && imageResult.path) {
                  setImagePreview(imageResult.path);
                } else {
                  const imagePath = getProductImageSync(product.photo);
                  setImagePreview(imagePath);
                }
              } catch (error) {
                console.error("Ошибка загрузки изображения товара:", error);
                const imagePath = getProductImageSync(product.photo);
                setImagePreview(imagePath);
              }
            } else {
              const imagePath = getProductImageSync(product.photo);
              setImagePreview(imagePath);
            }
          } else {
            setImagePreview(placeholderImage);
          }
        } else {
          await showError("Ошибка", "Товар не найден");
          navigate("/products");
        }
      } else {
        // Режим добавления - получаем следующий ID
        const idResult = await window.api.getNextProductId();
        if (idResult.success) {
          setNextId(idResult.nextId);
          setFormData((prev) => ({ ...prev, id: idResult.nextId.toString() }));
        }
      }
    } catch (error) {
      console.error("Ошибка загрузки данных формы:", error);
      await showError("Ошибка", "Не удалось загрузить данные формы");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Очищаем ошибку для этого поля
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.article.trim()) {
      newErrors.article = "Артикул обязателен для заполнения";
    }

    if (!formData.name.trim()) {
      newErrors.name = "Наименование товара обязательно для заполнения";
    }

    if (!formData.category) {
      newErrors.category = "Категория обязательна для выбора";
    }

    if (!formData.brand) {
      newErrors.brand = "Бренд обязателен для выбора";
    }

    const price = parseFloat(formData.price);
    if (isNaN(price) || price < 0) {
      newErrors.price = "Цена должна быть неотрицательным числом";
    }

    const stockQuantity = parseInt(formData.stockQuantity);
    if (isNaN(stockQuantity) || stockQuantity < 0) {
      newErrors.stockQuantity =
        "Количество на складе должно быть неотрицательным числом";
    }

    const discount = parseInt(formData.discount);
    if (isNaN(discount) || discount < 0 || discount > 100) {
      newErrors.discount = "Скидка должна быть числом от 0 до 100";
    }

    if (!formData.unit.trim()) {
      newErrors.unit = "Единица измерения обязательна для заполнения";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Проверяем тип файла
    if (!file.type.startsWith("image/")) {
      await showError("Ошибка", "Выбранный файл не является изображением");
      return;
    }

    // Читаем файл и создаем preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target.result);
      setImageFile(file);
    };
    reader.readAsDataURL(file);
  };

  // Изменение размера изображения до 300x200 пикселей с сохранением пропорций
  // Изображение центрируется на белом фоне
  const resizeImage = (file, maxWidth, maxHeight) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          // Вычисляем новые размеры с сохранением пропорций
          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width = width * ratio;
            height = height * ratio;
          }

          canvas.width = maxWidth;
          canvas.height = maxHeight;
          const ctx = canvas.getContext("2d");

          // Белый фон для изображений с другими пропорциями
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, maxWidth, maxHeight);

          // Центрируем изображение на холсте
          const x = (maxWidth - width) / 2;
          const y = (maxHeight - height) / 2;
          ctx.drawImage(img, x, y, width, height);

          // Конвертируем в JPEG с качеством 90%
          canvas.toBlob(
            (blob) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            },
            "image/jpeg",
            0.9,
          );
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      await showError(
        "Ошибка валидации",
        "Пожалуйста, исправьте ошибки в форме",
      );
      return;
    }

    setSaving(true);
    try {
      let imagePath = formData.photo;

      // Если выбрано новое изображение, сохраняем его
      if (imageFile) {
        const resizedImage = await resizeImage(imageFile, 300, 200);
        const saveResult = await window.api.saveImage(
          resizedImage,
          isEditMode ? formData.photo : null,
        );

        if (saveResult.success) {
          imagePath = saveResult.path;
        } else {
          await showError("Ошибка", "Не удалось сохранить изображение");
          setSaving(false);
          return;
        }
      }

      const productData = {
        article: formData.article.trim(),
        name: formData.name.trim(),
        category: formData.bikeType,
        description: formData.description.trim(),
        brand: formData.brand,
        bikeType: formData.bikeType || "",
        price: parseFloat(formData.price),
        unit: formData.unit.trim(),
        stockQuantity: parseInt(formData.stockQuantity),
        discount: parseInt(formData.discount),
        photo: imagePath,
      };

      let result;
      if (isEditMode) {
        result = await window.api.updateProduct(productId, productData);
      } else {
        result = await window.api.addProduct(productData);
      }

      if (result.success) {
        await showInfo(
          "Успех",
          isEditMode ? "Товар успешно обновлен" : "Товар успешно добавлен",
        );
        if (onSave) {
          onSave();
        }
        navigate("/products");
      } else {
        await showError(
          "Ошибка",
          result.message || "Не удалось сохранить товар",
        );
      }
    } catch (error) {
      console.error("Ошибка сохранения товара:", error);
      await showError("Ошибка", "Произошла ошибка при сохранении товара");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    if (imageFile || (isEditMode && formData.photo)) {
      const confirmed = await showConfirm(
        "Подтверждение",
        "Вы уверены, что хотите отменить изменения?",
      );
      if (!confirmed) return;
    }
    navigate("/products");
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="product-form-container">
      <header className="form-header">
        <button onClick={handleCancel} className="btn-back">
          ← Назад
        </button>
        <h1 className="form-title">
          {isEditMode
            ? config.ui.products.editProduct
            : config.ui.products.addProductTitle}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="product-form">
        <div className="form-grid">
          <div className="form-section">
            <h2 className="section-title">Основная информация</h2>

            {isEditMode && (
              <div className="form-group">
                <label htmlFor="id">ID товара:</label>
                <input
                  type="text"
                  id="id"
                  value={formData.id}
                  readOnly
                  className="form-input readonly"
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="article">
                Артикул <span className="required">*</span>:
              </label>
              <input
                type="text"
                id="article"
                value={formData.article}
                onChange={(e) => handleInputChange("article", e.target.value)}
                className={`form-input ${errors.article ? "error" : ""}`}
                required
              />
              {errors.article && (
                <span className="error-text">{errors.article}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="name">
                Наименование товара <span className="required">*</span>:
              </label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className={`form-input ${errors.name ? "error" : ""}`}
                required
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="category">
                Категория товара <span className="required">*</span>:
              </label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                className={`form-select ${errors.category ? "error" : ""}`}
                required
              >
                <option value="">Выберите категорию</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <span className="error-text">{errors.category}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="description">Описание товара:</label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
                className="form-textarea"
                rows="4"
              />
            </div>

            <div className="form-group">
              <label htmlFor="bikeType">
                {config.ui.productForm.cakeTypeLabel}
              </label>
              <select
                id="bikeType"
                value={formData.bikeType}
                onChange={(e) => handleInputChange("bikeType", e.target.value)}
                className="form-select"
              >
                <option value="">{config.ui.productForm.selectCakeType}</option>
                {bikeTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-section">
            <h2 className="section-title">Изображение</h2>
            <div className="image-section">
              <div className="image-preview">
                <img
                  src={imagePreview}
                  alt="Предпросмотр"
                  className="preview-image"
                />
              </div>
              <input
                type="file"
                id="image-upload"
                accept="image/*"
                onChange={handleImageSelect}
                className="image-input"
              />
              <label htmlFor="image-upload" className="btn-image-upload">
                {formData.photo
                  ? "Заменить изображение"
                  : "Выбрать изображение"}
              </label>
              <p className="image-hint">
                Рекомендуемый размер: 300x200 пикселей
              </p>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title">Характеристики и цены</h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="brand">
                {config.ui.productForm.manufacturerLabel}{" "}
                <span className="required">{config.ui.common.required}</span>:
              </label>
              <select
                id="brand"
                value={formData.brand}
                onChange={(e) => handleInputChange("brand", e.target.value)}
                className={`form-select ${errors.brand ? "error" : ""}`}
                required
              >
                <option value="">
                  {config.ui.productForm.selectManufacturer}
                </option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
              {errors.brand && (
                <span className="error-text">{errors.brand}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">
                Цена (руб.) <span className="required">*</span>:
              </label>
              <input
                type="number"
                id="price"
                value={formData.price}
                onChange={(e) => handleInputChange("price", e.target.value)}
                step="0.01"
                min="0"
                className={`form-input ${errors.price ? "error" : ""}`}
                required
              />
              {errors.price && (
                <span className="error-text">{errors.price}</span>
              )}
              <span className="input-hint">
                Может включать сотые части (например, 123.45)
              </span>
            </div>

            <div className="form-group">
              <label htmlFor="unit">
                Единица измерения <span className="required">*</span>:
              </label>
              <input
                type="text"
                id="unit"
                value={formData.unit}
                onChange={(e) => handleInputChange("unit", e.target.value)}
                className={`form-input ${errors.unit ? "error" : ""}`}
                required
              />
              {errors.unit && <span className="error-text">{errors.unit}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stockQuantity">
                Количество на складе (шт.) <span className="required">*</span>:
              </label>
              <input
                type="number"
                id="stockQuantity"
                value={formData.stockQuantity}
                onChange={(e) =>
                  handleInputChange("stockQuantity", e.target.value)
                }
                min="0"
                className={`form-input ${errors.stockQuantity ? "error" : ""}`}
                required
              />
              {errors.stockQuantity && (
                <span className="error-text">{errors.stockQuantity}</span>
              )}
              <span className="input-hint">Не может быть отрицательным</span>
            </div>

            <div className="form-group">
              <label htmlFor="discount">
                Действующая скидка (%) <span className="required">*</span>:
              </label>
              <input
                type="number"
                id="discount"
                value={formData.discount}
                onChange={(e) => handleInputChange("discount", e.target.value)}
                min="0"
                max="100"
                className={`form-input ${errors.discount ? "error" : ""}`}
                required
              />
              {errors.discount && (
                <span className="error-text">{errors.discount}</span>
              )}
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={handleCancel}
            className="btn-cancel"
            disabled={saving}
          >
            Отмена
          </button>
          <button type="submit" className="btn-save" disabled={saving}>
            {saving
              ? config.ui.productForm.saving
              : isEditMode
                ? config.ui.productForm.saveButton
                : config.ui.productForm.addButton}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;
