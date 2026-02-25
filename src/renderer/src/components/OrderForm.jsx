import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { showError, showInfo, showConfirm } from "../utils/dialog";
import { domainConfig } from "../../../config/domain-config";
import "./OrderForm.css";

function OrderForm({ user, onSave }) {
  const config = domainConfig;
  const navigate = useNavigate();
  const location = useLocation();
  const orderId = location.state?.orderId || null;
  const isEditMode = !!orderId;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pickupPoints, setPickupPoints] = useState([]);
  const [statuses, setStatuses] = useState([
    "Новый",
    "В обработке",
    "Завершен",
    "Отменен",
  ]);
  const [nextOrderNumber, setNextOrderNumber] = useState(null);

  const [formData, setFormData] = useState({
    orderNumber: "",
    orderDate: "",
    deliveryDate: "",
    pickupPointId: "",
    status: "Новый",
    code: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!user || user.role !== config.roles.admin) {
      navigate("/orders");
      return;
    }

    loadFormData();
  }, [orderId, user]);

  const loadFormData = async () => {
    setLoading(true);
    try {
      // Загружаем пункты выдачи
      const pickupPointsResult = await window.api.getPickupPoints();
      if (pickupPointsResult.success) {
        setPickupPoints(pickupPointsResult.pickupPoints);
      }

      if (isEditMode) {
        // Режим редактирования - загружаем данные заказа
        const orderResult = await window.api.getOrderById(orderId);
        if (orderResult.success && orderResult.order) {
          const order = orderResult.order;
          setFormData({
            orderNumber: order.order_number.toString(),
            orderDate: order.order_date
              ? new Date(order.order_date).toISOString().split("T")[0]
              : "",
            deliveryDate: order.delivery_date
              ? new Date(order.delivery_date).toISOString().split("T")[0]
              : "",
            pickupPointId: order.pickup_point_id.toString(),
            status: order.status,
            code: order.code || "",
          });
        } else {
          await showError("Ошибка", "Заказ не найден");
          navigate("/orders");
        }
      } else {
        // Режим добавления - получаем следующий номер заказа
        const numberResult = await window.api.getNextOrderNumber();
        if (numberResult.success) {
          setNextOrderNumber(numberResult.nextNumber);
          setFormData((prev) => ({
            ...prev,
            orderNumber: numberResult.nextNumber.toString(),
          }));
        }
        // Генерируем случайный код для получения
        const randomCode = Math.floor(1000 + Math.random() * 9000).toString();
        setFormData((prev) => ({ ...prev, code: randomCode }));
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

    if (!formData.orderDate) {
      newErrors.orderDate = "Дата заказа обязательна для заполнения";
    }

    if (!formData.deliveryDate) {
      newErrors.deliveryDate = "Дата доставки обязательна для заполнения";
    }

    if (!formData.pickupPointId) {
      newErrors.pickupPointId = "Адрес пункта выдачи обязателен для выбора";
    }

    if (!formData.status) {
      newErrors.status = "Статус заказа обязателен для выбора";
    }

    // Проверка, что дата доставки не раньше даты заказа
    if (formData.orderDate && formData.deliveryDate) {
      const orderDate = new Date(formData.orderDate);
      const deliveryDate = new Date(formData.deliveryDate);
      if (deliveryDate < orderDate) {
        newErrors.deliveryDate =
          "Дата доставки не может быть раньше даты заказа";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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
      const orderData = {
        orderNumber: parseInt(formData.orderNumber),
        orderDate: formData.orderDate,
        deliveryDate: formData.deliveryDate,
        pickupPointId: parseInt(formData.pickupPointId),
        status: formData.status,
        code:
          formData.code || Math.floor(1000 + Math.random() * 9000).toString(),
        // userId будет автоматически выбран из базы (первый клиент)
      };

      let result;
      if (isEditMode) {
        result = await window.api.updateOrder(orderId, orderData);
      } else {
        result = await window.api.addOrder(orderData);
      }

      if (result.success) {
        await showInfo(
          "Успех",
          isEditMode ? "Заказ успешно обновлен" : "Заказ успешно добавлен",
        );
        if (onSave) {
          onSave();
        }
        navigate("/orders");
      } else {
        await showError(
          "Ошибка",
          result.message || "Не удалось сохранить заказ",
        );
      }
    } catch (error) {
      console.error("Ошибка сохранения заказа:", error);
      await showError("Ошибка", "Произошла ошибка при сохранении заказа");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    const confirmed = await showConfirm(
      "Подтверждение",
      "Вы уверены, что хотите отменить изменения?",
    );
    if (!confirmed) return;
    navigate("/orders");
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="order-form-container">
      <header className="form-header">
        <button onClick={handleCancel} className="btn-back">
          ← Назад
        </button>
        <h1 className="form-title">
          {isEditMode
            ? config.ui.orders.editOrder
            : config.ui.orders.addOrderTitle}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="order-form">
        <div className="form-section">
          <h2 className="section-title">Основная информация</h2>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="orderNumber">Номер заказа:</label>
              <input
                type="text"
                id="orderNumber"
                value={formData.orderNumber}
                readOnly
                className="form-input readonly"
              />
            </div>

            <div className="form-group">
              <label htmlFor="code">Код для получения:</label>
              <input
                type="text"
                id="code"
                value={formData.code}
                onChange={(e) => handleInputChange("code", e.target.value)}
                className="form-input"
                maxLength="10"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="orderDate">
                Дата заказа <span className="required">*</span>:
              </label>
              <input
                type="date"
                id="orderDate"
                value={formData.orderDate}
                onChange={(e) => handleInputChange("orderDate", e.target.value)}
                className={`form-input ${errors.orderDate ? "error" : ""}`}
                required
              />
              {errors.orderDate && (
                <span className="error-text">{errors.orderDate}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="deliveryDate">
                Дата доставки <span className="required">*</span>:
              </label>
              <input
                type="date"
                id="deliveryDate"
                value={formData.deliveryDate}
                onChange={(e) =>
                  handleInputChange("deliveryDate", e.target.value)
                }
                min={formData.orderDate}
                className={`form-input ${errors.deliveryDate ? "error" : ""}`}
                required
              />
              {errors.deliveryDate && (
                <span className="error-text">{errors.deliveryDate}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pickupPointId">
                Адрес пункта выдачи <span className="required">*</span>:
              </label>
              <select
                id="pickupPointId"
                value={formData.pickupPointId}
                onChange={(e) =>
                  handleInputChange("pickupPointId", e.target.value)
                }
                className={`form-select ${errors.pickupPointId ? "error" : ""}`}
                required
              >
                <option value="">Выберите пункт выдачи</option>
                {pickupPoints.map((point) => (
                  <option key={point.id} value={point.id}>
                    {point.address}
                  </option>
                ))}
              </select>
              {errors.pickupPointId && (
                <span className="error-text">{errors.pickupPointId}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="status">
                Статус заказа <span className="required">*</span>:
              </label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => handleInputChange("status", e.target.value)}
                className={`form-select ${errors.status ? "error" : ""}`}
                required
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {errors.status && (
                <span className="error-text">{errors.status}</span>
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
              ? config.ui.orderForm.saving
              : isEditMode
                ? config.ui.orderForm.saveButton
                : config.ui.orderForm.addButton}
          </button>
        </div>
      </form>
    </div>
  );
}

export default OrderForm;
