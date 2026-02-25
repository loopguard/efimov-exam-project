import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import logoImage from "@resources/images/Icon.JPG";
import { showError, showConfirm, showInfo } from "../utils/dialog";
import { domainConfig } from "../../../config/domain-config";
import "./OrdersList.css";

function OrdersList({ user, onLogout, onOrderSaved }) {
  const config = domainConfig;
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statuses, setStatuses] = useState([]);

  const [filters, setFilters] = useState({
    status: "",
    search: "",
  });

  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("DESC");
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (onOrderSaved) {
      loadData();
    }
  }, [onOrderSaved]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [orders, filters, sortBy, sortOrder]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersResult, statusesResult] = await Promise.all([
        window.api.getOrders(null, {}),
        window.api.getOrderStatuses(),
      ]);

      if (ordersResult.success) {
        setOrders(ordersResult.orders);
      }
      if (statusesResult.success) {
        setStatuses(statusesResult.statuses);
      }
    } catch (error) {
      console.error("Ошибка загрузки данных:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = async () => {
    try {
      const filterParams = {
        status: filters.status || undefined,
        search: filters.search || undefined,
        sortBy: sortBy,
        sortOrder: sortOrder,
      };

      const result = await window.api.getOrders(null, filterParams);
      if (result.success) {
        setFilteredOrders(result.orders);
      }
    } catch (error) {
      console.error("Ошибка применения фильтров:", error);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "ASC" ? "DESC" : "ASC");
    } else {
      setSortBy(field);
      setSortOrder("ASC");
    }
  };

  const clearFilters = () => {
    setFilters({
      status: "",
      search: "",
    });
    setSortBy("date");
    setSortOrder("DESC");
  };

  const handleEditOrder = (orderId) => {
    navigate("/order-form", { state: { orderId } });
  };

  const handleAddOrder = () => {
    navigate("/order-form");
  };

  const handleDeleteOrder = async (orderId) => {
    const confirmed = await showConfirm(
      config.ui.common.confirm,
      config.ui.orders.deleteConfirm,
    );

    if (!confirmed) return;

    try {
      const result = await window.api.deleteOrder(orderId);
      if (result.success) {
        await showInfo(
          config.ui.common.success,
          config.ui.orders.deleteSuccess,
        );
        loadData();
      } else {
        await showError(
          config.ui.common.error,
          result.message || config.ui.orders.deleteError,
        );
      }
    } catch (error) {
      console.error("Ошибка удаления заказа:", error);
      await showError(config.ui.common.error, config.ui.orders.deleteError);
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU");
  };

  if (loading) {
    return <div className="loading">{config.ui.common.loading}</div>;
  }

  return (
    <div className="orders-container">
      <header className="orders-header">
        <div className="header-left">
          <img src={logoImage} alt="Логотип" className="header-logo" />
          <h1 className="header-title">{config.ui.orders.title}</h1>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{user.full_name}</span>
            <button onClick={() => navigate("/products")} className="btn-nav">
              {config.ui.products.title}
            </button>
            <button onClick={handleLogout} className="btn-logout">
              {config.ui.common.logout}
            </button>
          </div>
        </div>
      </header>

      <div className="orders-content">
        {user && user.role === config.roles.admin && (
          <div className="admin-actions">
            <button onClick={handleAddOrder} className="btn-add-order">
              {config.ui.orders.addOrder}
            </button>
          </div>
        )}

        <div className="filters-panel">
          <h2 className="filters-title">{config.ui.orders.filtersTitle}</h2>

          <div className="filters-grid">
            <div className="filter-group">
              <label>{config.ui.common.search}:</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                placeholder={config.ui.orders.searchPlaceholder}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label>{config.ui.orders.statusLabel}</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className="filter-select"
              >
                <option value="">{config.ui.orders.allStatuses}</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="sort-panel">
            <label>{config.ui.products.sortBy}</label>
            <button
              onClick={() => handleSortChange("date")}
              className={`sort-btn ${sortBy === "date" ? "active" : ""}`}
            >
              {config.ui.orders.sortByDate}{" "}
              {sortBy === "date" && (sortOrder === "ASC" ? "↑" : "↓")}
            </button>
            <button
              onClick={() => handleSortChange("address")}
              className={`sort-btn ${sortBy === "address" ? "active" : ""}`}
            >
              {config.ui.orders.sortByAddress}{" "}
              {sortBy === "address" && (sortOrder === "ASC" ? "↑" : "↓")}
            </button>
            <button onClick={clearFilters} className="btn-clear">
              {config.ui.common.clearFilters}
            </button>
          </div>
        </div>

        <div className="orders-list">
          {filteredOrders.length === 0 ? (
            <div className="no-orders">{config.ui.orders.noOrders}</div>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>{config.ui.orders.orderNumberHeader}</th>
                  <th>{config.ui.orders.orderDateHeader}</th>
                  <th>{config.ui.orders.deliveryDateHeader}</th>
                  <th>{config.ui.orders.pickupPointHeader}</th>
                  <th>{config.ui.orders.clientNameHeader}</th>
                  <th>{config.ui.orders.codeHeader}</th>
                  <th>{config.ui.orders.statusHeader}</th>
                  {user && user.role === config.roles.admin && (
                    <th>{config.ui.orders.actionsHeader}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() =>
                      user &&
                      user.role === config.roles.admin &&
                      handleEditOrder(order.id)
                    }
                    style={{
                      cursor:
                        user && user.role === config.roles.admin
                          ? "pointer"
                          : "default",
                    }}
                    className="order-row"
                  >
                    <td>{order.order_number}</td>
                    <td>{formatDate(order.order_date)}</td>
                    <td>{formatDate(order.delivery_date)}</td>
                    <td>{order.address}</td>
                    <td>{order.full_name}</td>
                    <td>{order.code}</td>
                    <td>
                      <span
                        className={`status-badge status-${order.status.toLowerCase().replace(/\s/g, "-")}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    {user && user.role === config.roles.admin && (
                      <td className="order-actions">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditOrder(order.id);
                          }}
                          className="btn-edit"
                          title={config.ui.common.edit}
                        >
                          ✏️
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteOrder(order.id);
                          }}
                          className="btn-delete"
                          title={config.ui.common.delete}
                        >
                          🗑️
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrdersList;
