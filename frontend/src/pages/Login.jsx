import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const [email, setEmail]       = useState('admin@aqi.com');
  const [password, setPassword] = useState('admin123');
  const [err, setErr]           = useState('');
  const { login, loading }      = useAuth();
  const navigate                = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await login(email, password);
      navigate('/');
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="login-bg">
      {/* Animated grid */}
      <div className="login-grid" aria-hidden />

      <div className="login-box fade-in-up">
        <div className="login-header">
          <span className="login-logo">🌿</span>
          <h1 className="login-title">AQI Dashboard</h1>
          <p className="login-sub">Hyper-Local Air Quality Monitoring</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form" id="login-form">
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aqi.com"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {err && <div className="login-error">{err}</div>}

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary login-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="login-spinner" />
                Authenticating…
              </>
            ) : (
              'Sign In →'
            )}
          </button>
        </form>

        <div className="login-hint">
          Default credentials: <code>admin@aqi.com</code> / <code>admin123</code>
        </div>
      </div>
    </div>
  );
}
