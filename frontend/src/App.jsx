import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import AlertToast from './components/AlertToast';

import Login       from './pages/Login';
import Dashboard   from './pages/Dashboard';
import MapPage     from './pages/MapPage';
import Predictions from './pages/Predictions';
import Hotspots    from './pages/Hotspots';
import Reports     from './pages/Reports';
import Alerts      from './pages/Alerts';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AppShell() {
  const { user } = useAuth();

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <SocketProvider>
      <div className="app-shell">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/"            element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/map"         element={<PrivateRoute><MapPage /></PrivateRoute>} />
            <Route path="/predictions" element={<PrivateRoute><Predictions /></PrivateRoute>} />
            <Route path="/hotspots"    element={<PrivateRoute><Hotspots /></PrivateRoute>} />
            <Route path="/reports"     element={<PrivateRoute><Reports /></PrivateRoute>} />
            <Route path="/alerts"      element={<PrivateRoute><Alerts /></PrivateRoute>} />
            <Route path="*"            element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <AlertToast />
      </div>
    </SocketProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}
