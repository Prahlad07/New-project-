import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/',            label: 'Dashboard',  icon: '⬡' },
  { to: '/map',         label: 'AQI Map',    icon: '🗺' },
  { to: '/predictions', label: 'Forecast',   icon: '📈' },
  { to: '/hotspots',    label: 'Hotspots',   icon: '🔴' },
  { to: '/reports',     label: 'Reports',    icon: '📋' },
  { to: '/alerts',      label: 'Alerts',     icon: '🔔' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { connected, alerts } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const unread = alerts.filter((a) => !a.read).length;

  return (
    <nav className="navbar">
      {/* Logo */}
      <div className="navbar-logo">
        <span className="navbar-logo-icon">🌿</span>
        <div>
          <div className="navbar-logo-title">AQI Monitor</div>
          <div className="navbar-logo-sub">Smart City Dashboard</div>
        </div>
      </div>

      {/* Status */}
      <div className="navbar-status">
        <span className={`status-pill ${connected ? 'online' : 'offline'}`}>
          {connected ? 'Live' : 'Offline'}
        </span>
      </div>

      {/* Nav links */}
      <ul className="navbar-links">
        {NAV_ITEMS.map(({ to, label, icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              <span className="nav-label">{label}</span>
              {to === '/alerts' && unread > 0 && (
                <span className="nav-badge">{unread}</span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* User */}
      <div className="navbar-user">
        <div className="user-avatar">{user?.name?.[0]?.toUpperCase() ?? 'A'}</div>
        <div className="user-info">
          <div className="user-name">{user?.name ?? 'Admin'}</div>
          <div className="user-role">{user?.role ?? 'admin'}</div>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Logout">⏻</button>
      </div>
    </nav>
  );
}
