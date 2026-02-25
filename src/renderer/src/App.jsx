import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import Login from './components/Login';
import ProductsList from './components/ProductsList';
import ProductForm from './components/ProductForm';
import OrdersList from './components/OrdersList';
import OrderForm from './components/OrderForm';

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
    setRefreshTrigger(prev => prev + 1);
  };

  const handleOrderSaved = () => {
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
            onSave={handleProductSaved}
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
            onSave={handleOrderSaved}
          />
        }
      />
    </Routes>
  );
}

export default App;
