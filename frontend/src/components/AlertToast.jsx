import { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { getAQIColor, getAQILevel } from './AQIGauge';
import './AlertToast.css';

export default function AlertToast() {
  const { alerts, dismissAlert } = useSocket();
  const [visible, setVisible] = useState([]);

  useEffect(() => {
    if (alerts.length === 0) return;
    const latest = alerts[0];
    setVisible((prev) => {
      if (prev.find((a) => (a._id || a.id) === (latest._id || latest.id))) return prev;
      return [latest, ...prev].slice(0, 3);
    });
  }, [alerts]);

  const dismiss = (id) => {
    setVisible((prev) => prev.filter((a) => (a._id || a.id) !== id));
    dismissAlert(id);
  };

  return (
    <div className="toast-container">
      {visible.map((alert) => {
        const aqi    = alert.aqi ?? alert.value;
        const color  = aqi ? getAQIColor(aqi) : '#f59e0b';
        const id     = alert._id ?? alert.id ?? Math.random();
        return (
          <div key={id} className="toast fade-in-up" style={{ borderLeftColor: color }}>
            <div className="toast-icon" style={{ color }}>⚠</div>
            <div className="toast-body">
              <div className="toast-title">{alert.title ?? 'Air Quality Alert'}</div>
              <div className="toast-message">{alert.message ?? alert.description}</div>
              {alert.ward && <div className="toast-ward">📍 Ward {alert.ward}</div>}
            </div>
            <button className="toast-close" onClick={() => dismiss(id)}>✕</button>
          </div>
        );
      })}
    </div>
  );
}
