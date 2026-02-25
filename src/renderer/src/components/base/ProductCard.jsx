import { useEffect, useState } from "react";
import { getProductImageSync, isUploadedImage } from "../../utils/imageLoader";
import { domainConfig } from "../../../../config/domain-config";
import "./ProductCard.css";

/**
 * Базовый компонент карточки товара
 * Переиспользуемый компонент для отображения информации о товаре
 *
 * @param {Object} product - Объект товара
 * @param {Object} user - Объект пользователя (для определения прав доступа)
 * @param {Function} onEdit - Callback для редактирования товара
 * @param {Function} onDelete - Callback для удаления товара
 */
function ProductCard({ product, user, onEdit, onDelete }) {
  const config = domainConfig;

  // Преобразование цены в число (PostgreSQL возвращает DECIMAL как строку)
  const parsePrice = (price) => {
    if (typeof price === "string") {
      return parseFloat(price) || 0;
    }
    return Number(price) || 0;
  };

  const calculateFinalPrice = (price, discount) => {
    const numPrice = parsePrice(price);
    const numDiscount =
      typeof discount === "string"
        ? parseFloat(discount)
        : Number(discount) || 0;
    return numPrice * (1 - numDiscount / 100);
  };

  // Определение класса строки товара в зависимости от скидки и остатка
  const getRowClassName = () => {
    const stockQuantity =
      typeof product.stock_quantity === "string"
        ? parseInt(product.stock_quantity)
        : Number(product.stock_quantity) || 0;
    const discount =
      typeof product.discount === "string"
        ? parseFloat(product.discount)
        : Number(product.discount) || 0;

    if (stockQuantity === 0) {
      return "product-row out-of-stock";
    }
    if (discount > 15) {
      return "product-row high-discount";
    }
    return "product-row";
  };

  const price = parsePrice(product.price);
  const discount =
    typeof product.discount === "string"
      ? parseFloat(product.discount)
      : Number(product.discount) || 0;
  const finalPrice = calculateFinalPrice(price, discount);
  const hasDiscount = discount > 0;
  const isAdmin = user && user.role === config.roles.admin;

  const [imageSrc, setImageSrc] = useState(getProductImageSync(product.photo));

  useEffect(() => {
    let isCancelled = false;

    const loadImage = async () => {
      const photo = product.photo;

      if (!photo) {
        setImageSrc(getProductImageSync(null));
        return;
      }

      if (!isUploadedImage(photo)) {
        setImageSrc(getProductImageSync(photo));
        return;
      }

      if (!window.api || !window.api.getImagePath) {
        setImageSrc(getProductImageSync(null));
        return;
      }

      try {
        const result = await window.api.getImagePath(photo);
        if (!isCancelled) {
          if (result && result.success && result.path) {
            setImageSrc(result.path);
          } else {
            setImageSrc(getProductImageSync(null));
          }
        }
      } catch (error) {
        if (!isCancelled) {
          console.error("Ошибка загрузки изображения товара:", error);
          setImageSrc(getProductImageSync(null));
        }
      }
    };

    loadImage();

    return () => {
      isCancelled = true;
    };
  }, [product.photo]);

  const handleCardClick = () => {
    if (isAdmin && onEdit) {
      onEdit(product.id);
    }
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(product.id);
    }
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(product.id);
    }
  };

  return (
    <div
      className={getRowClassName()}
      onClick={handleCardClick}
      style={{ cursor: isAdmin ? "pointer" : "default" }}
    >
      <div className="product-photo">
        <img src={imageSrc} alt={product.name} className="product-image" />
      </div>

      <div className="product-info">
        <div className="product-header">
          <span className="product-category">{product.category}</span>
          <span className="product-name">{product.name}</span>
        </div>

        <div className="product-details">
          <div className="detail-row">
            <span className="detail-label">
              {config.ui.products.descriptionLabel}
            </span>
            <span className="detail-value">
              {product.description || config.ui.products.noDescription}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">
              {config.ui.products.manufacturerLabel}
            </span>
            <span className="detail-value">{product.brand}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">
              {config.ui.products.priceLabel}
            </span>
            <span className="detail-value">
              {hasDiscount ? (
                <>
                  <span className="price-original">
                    {price.toFixed(2)} {config.ui.products.currency}
                  </span>
                  <span className="price-final">
                    {finalPrice.toFixed(2)} {config.ui.products.currency}
                  </span>
                </>
              ) : (
                <span>
                  {price.toFixed(2)} {config.ui.products.currency}
                </span>
              )}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">{config.ui.products.unitLabel}</span>
            <span className="detail-value">{product.unit}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">
              {config.ui.products.stockQuantityLabel}
            </span>
            <span className="detail-value">
              {product.stock_quantity} {config.ui.products.stockUnit}
            </span>
          </div>
        </div>
      </div>

      <div className="product-discount">
        <div className="discount-label">{config.ui.products.discountLabel}</div>
        <div className="discount-value">{product.discount}%</div>
      </div>

      {isAdmin && (
        <div className="product-actions">
          <button
            onClick={handleEditClick}
            className="btn-edit"
            title={config.ui.common.edit}
          >
            ✏️
          </button>
          <button
            onClick={handleDeleteClick}
            className="btn-delete"
            title={config.ui.common.delete}
          >
            🗑️
          </button>
        </div>
      )}
    </div>
  );
}

export default ProductCard;
