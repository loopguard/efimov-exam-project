import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import logoImage from '@resources/images/Icon.JPG';
import { showError, showConfirm, showInfo } from '../utils/dialog';
import ProductCard from './base/ProductCard';
import { domainConfig } from '../../../config/domain-config';
import './ProductsList.css';

function ProductsList({ user, onLogout, onProductSaved }) {
  const config = domainConfig;
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [cakeTypes, setCakeTypes] = useState([]);
  const [confectioneries, setConfectioneries] = useState([]);
  
  const [filters, setFilters] = useState({
    category: '',
    cakeType: '',
    confectionery: '',
    supplier: '',
    minPrice: '',
    maxPrice: '',
    search: ''
  });
  
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (onProductSaved) {
      loadData();
    }
  }, [onProductSaved]);

  useEffect(() => {
    if (user) {
      applyFiltersAndSort();
    } else {
      // Для гостя просто показываем все товары без фильтров
      setFilteredProducts(products);
    }
  }, [products, filters, sortBy, sortOrder, user]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!window.api) {
        const errorMsg = 'API не доступен. Убедитесь, что приложение запущено правильно.';
        console.error(errorMsg);
        setError(errorMsg);
        setLoading(false);
        return;
      }

      const productsResult = await window.api.getProducts({});
      
      if (productsResult && productsResult.success) {
        setProducts(productsResult.products || []);
        // Для гостя сразу показываем все товары
        if (!user) {
          setFilteredProducts(productsResult.products || []);
        }
      } else {
        const errorMsg = productsResult?.message || 'Ошибка получения товаров';
        console.error('Ошибка получения товаров:', productsResult);
        setError(errorMsg);
        setProducts([]);
        setFilteredProducts([]);
      }

      // Загружаем фильтры только для авторизованных пользователей
      if (user) {
        try {
          const [categoriesResult, cakeTypesResult, confectioneriesResult] = await Promise.all([
            window.api.getProductCategories(),
            window.api.getCakeTypes(),
            window.api.getConfectioneries()
          ]);

          if (categoriesResult && categoriesResult.success) {
            setCategories(categoriesResult.categories || []);
          }
          if (cakeTypesResult && cakeTypesResult.success) {
            setCakeTypes(cakeTypesResult.cakeTypes || []);
          }
          if (confectioneriesResult && confectioneriesResult.success) {
            setConfectioneries(confectioneriesResult.confectioneries || []);
          }
        } catch (filterError) {
          console.error('Ошибка загрузки фильтров:', filterError);
        }
      }
    } catch (error) {
      const errorMsg = `Ошибка загрузки данных: ${error.message || error}`;
      console.error('Ошибка загрузки данных:', error);
      setError(errorMsg);
      setProducts([]);
      setFilteredProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = async () => {
    try {
      const filterParams = {
        category: filters.category || undefined,
        cakeType: filters.cakeType || undefined,
        confectionery: filters.confectionery || undefined,
        supplier: filters.supplier || undefined,
        minPrice: filters.minPrice ? parseFloat(filters.minPrice) : undefined,
        maxPrice: filters.maxPrice ? parseFloat(filters.maxPrice) : undefined,
        search: filters.search || undefined,
        sortBy: sortBy,
        sortOrder: sortOrder
      };

      const result = await window.api.getProducts(filterParams);
      if (result.success) {
        setFilteredProducts(result.products);
      }
    } catch (error) {
      console.error('Ошибка применения фильтров:', error);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      cakeType: '',
      confectionery: '',
      supplier: '',
      minPrice: '',
      maxPrice: '',
      search: ''
    });
    setSortBy('name');
    setSortOrder('ASC');
  };

  const handleEditProduct = async (productId) => {
    // Проверка на открытое окно редактирования выполняется в App.jsx
    navigate('/product-form', { state: { productId } });
  };

  const handleAddProduct = () => {
    // Проверка на открытое окно редактирования выполняется в App.jsx
    navigate('/product-form');
  };

  const handleDeleteProduct = async (productId) => {
    const confirmed = await showConfirm(
      config.ui.common.confirm,
      config.ui.products.deleteConfirm
    );
    
    if (!confirmed) return;

    try {
      // Проверяем, используется ли товар в заказах
      const checkResult = await window.api.checkProductInOrders(productId);
      if (checkResult.success && checkResult.inOrders) {
        await showError(
          config.ui.common.error,
          config.ui.products.deleteErrorInOrder
        );
        return;
      }

      const result = await window.api.deleteProduct(productId);
      if (result.success) {
        await showInfo(config.ui.common.success, config.ui.products.deleteSuccess);
        loadData(); // Перезагружаем список
      } else {
        await showError(config.ui.common.error, result.message || config.ui.products.deleteError);
      }
    } catch (error) {
      console.error('Ошибка удаления товара:', error);
      await showError(config.ui.common.error, config.ui.products.deleteError);
    }
  };


  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  if (loading) {
    return <div className="loading">{config.ui.common.loading}</div>;
  }

  if (error) {
    return (
      <div className="products-container">
        <header className="products-header">
          <div className="header-left">
            <img src={logoImage} alt="Логотип" className="header-logo" />
            <h1 className="header-title">{config.ui.products.title}</h1>
          </div>
          <div className="header-right">
            {user && (
              <div className="user-info">
                <span className="user-name">{user.full_name}</span>
                <button onClick={handleLogout} className="btn-logout">Выход</button>
              </div>
            )}
            {!user && (
              <button onClick={() => navigate('/')} className="btn-logout">{config.ui.common.login}</button>
            )}
          </div>
        </header>
        <div className="error-container">
          <h2>{config.ui.common.error}</h2>
          <p>{error}</p>
          <button onClick={loadData} className="btn-primary">Попробовать снова</button>
        </div>
      </div>
    );
  }

  return (
    <div className="products-container">
      <header className="products-header">
        <div className="header-left">
          <img src={logoImage} alt="Логотип" className="header-logo" />
          <h1 className="header-title">Каталог товаров</h1>
        </div>
        <div className="header-right">
          {user && (
            <div className="user-info">
              <span className="user-name">{user.full_name}</span>
              {(user.role === config.roles.manager || user.role === config.roles.admin) && (
                <button onClick={() => navigate('/orders')} className="btn-nav">
                  {config.ui.orders.title}
                </button>
              )}
              <button onClick={handleLogout} className="btn-logout">{config.ui.common.logout}</button>
            </div>
          )}
          {!user && (
            <button onClick={() => navigate('/')} className="btn-logout">Вход</button>
          )}
        </div>
      </header>

      <div className="products-content">
        {user && user.role === config.roles.admin && (
          <div className="admin-actions">
            <button onClick={handleAddProduct} className="btn-add-product">
              {config.ui.products.addProduct}
            </button>
          </div>
        )}

        {user && (user.role === config.roles.client || user.role === config.roles.manager || user.role === config.roles.admin) && (
          <div className="filters-panel">
            <h2 className="filters-title">{config.ui.products.filtersTitle}</h2>
            
            <div className="filters-grid">
              <div className="filter-group">
                <label>{config.ui.common.search}:</label>
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  placeholder={config.ui.products.searchPlaceholder}
                  className="filter-input"
                />
              </div>

              <div className="filter-group">
                <label>{config.ui.products.categoryLabel}</label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="filter-select"
                >
                  <option value="">{config.ui.products.allCategories}</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>{config.ui.products.cakeTypeLabel}</label>
                <select
                  value={filters.cakeType}
                  onChange={(e) => handleFilterChange('cakeType', e.target.value)}
                  className="filter-select"
                >
                  <option value="">{config.ui.products.allTypes}</option>
                  {cakeTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>{config.ui.products.confectioneryLabel}</label>
                <select
                  value={filters.confectionery}
                  onChange={(e) => handleFilterChange('confectionery', e.target.value)}
                  className="filter-select"
                >
                  <option value="">{config.ui.products.allConfectioneries}</option>
                  {confectioneries.map(conf => (
                    <option key={conf} value={conf}>{conf}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>{config.ui.products.supplierLabel}</label>
                <select
                  value={filters.supplier}
                  onChange={(e) => handleFilterChange('supplier', e.target.value)}
                  className="filter-select"
                >
                  <option value="">{config.ui.products.allSuppliers}</option>
                  {confectioneries.map(conf => (
                    <option key={conf} value={conf}>{conf}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>{config.ui.products.priceFromLabel}</label>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  placeholder="0"
                  className="filter-input"
                />
              </div>

              <div className="filter-group">
                <label>{config.ui.products.priceToLabel}</label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  placeholder="100000"
                  className="filter-input"
                />
              </div>
            </div>

            <div className="sort-panel">
              <label>{config.ui.products.sortBy}</label>
              <button
                onClick={() => handleSortChange('name')}
                className={`sort-btn ${sortBy === 'name' ? 'active' : ''}`}
              >
                {config.ui.products.sortByName} {sortBy === 'name' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => handleSortChange('price')}
                className={`sort-btn ${sortBy === 'price' ? 'active' : ''}`}
              >
                {config.ui.products.sortByPrice} {sortBy === 'price' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => handleSortChange('discount')}
                className={`sort-btn ${sortBy === 'discount' ? 'active' : ''}`}
              >
                {config.ui.products.sortByDiscount} {sortBy === 'discount' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => handleSortChange('stock')}
                className={`sort-btn ${sortBy === 'stock' ? 'active' : ''}`}
              >
                {config.ui.products.sortByStock} {sortBy === 'stock' && (sortOrder === 'ASC' ? '↑' : '↓')}
              </button>
              <button onClick={clearFilters} className="btn-clear">{config.ui.common.clearFilters}</button>
            </div>
          </div>
        )}

        <div className="products-list">
          {filteredProducts.length === 0 ? (
            <div className="no-products">{config.ui.products.noProducts}</div>
          ) : (
            filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                user={user}
                onEdit={handleEditProduct}
                onDelete={handleDeleteProduct}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductsList;

