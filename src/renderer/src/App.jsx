import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import Login from './components/Login';
import ProductsList from './components/ProductsList';
import ProductForm from './components/ProductForm';
import OrdersList from './components/OrdersList';
import OrderForm from './components/OrderForm';

// Глобальные переменные для отслеживания открытых окон редактирования
let isProductFormOpen = false;
let isOrderFormOpen = false;

function App() {
  const [user, setUser] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [orderRefreshTrigger, setOrderRefreshTrigger] = useState(0);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleProductSaved = () => {
    isProductFormOpen = false;
    setRefreshTrigger(prev => prev + 1);
  };

  const handleOrderSaved = () => {
    isOrderFormOpen = false;
    setOrderRefreshTrigger(prev => prev + 1);
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? <Navigate to="/products" replace /> : <Login onLogin={handleLogin} />
        }
      />
      <Route
        path="/products"
        element={
          <ProductsList
            user={user}
            onLogout={handleLogout}
            onProductSaved={refreshTrigger}
          />
        }
      />
      <Route
        path="/product-form"
        element={
          <ProductForm
            user={user}
            onSave={() => {
              isProductFormOpen = false;
              handleProductSaved();
            }}
            onClose={() => {
              isProductFormOpen = false;
            }}
          />
        }
      />
      <Route
        path="/orders"
        element={
          <OrdersList
            user={user}
            onLogout={handleLogout}
            onOrderSaved={orderRefreshTrigger}
          />
        }
      />
      <Route
        path="/order-form"
        element={
          <OrderForm
            user={user}
            onSave={() => {
              isOrderFormOpen = false;
              handleOrderSaved();
            }}
            onClose={() => {
              isOrderFormOpen = false;
            }}
          />
        }
      />
    </Routes>
  );
}

export default App;
