import { useState } from 'react';
import { useNavigate } from 'react-router';
import logoImage from '@resources/images/Icon.JPG';
import { domainConfig } from '../../../config/domain-config';
import './Login.css';

function Login({ onLogin }) {
  const config = domainConfig;
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await window.api.auth(login, password);
      if (result.success) {
        onLogin(result.user);
        navigate('/products');
      } else {
        setError(result.message || config.ui.login.errorAuth);
      }
    } catch (err) {
      setError(config.ui.login.errorDb);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestAccess = () => {
    navigate('/products');
  };

  return (
    <div className="login-container">
      <div className="login-header">
        <img src={logoImage} alt="Логотип" className="logo-image" />
        <h1 className="login-title">{config.appName}</h1>
      </div>

      <div className="login-form-container">
        <h2 className="form-title">{config.ui.login.title}</h2>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="login">{config.ui.login.loginLabel}</label>
            <input
              type="text"
              id="login"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">{config.ui.login.passwordLabel}</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="form-input"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? config.ui.login.submitting : config.ui.login.submitButton}
          </button>
        </form>

        <div className="guest-access">
          <button
            type="button"
            onClick={handleGuestAccess}
            className="btn-secondary"
          >
            {config.ui.common.guestAccess}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
