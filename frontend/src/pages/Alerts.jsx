import { useEffect, useState } from 'react';
import { getAlerts } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { getAQIColor } from '../components/AQIGauge';
import LoadingSpinner from '../components/LoadingSpinner';

const MOCK_ALERTS = Array.from({ length: 12 }, (_, i) => ({
  _id: String(i),
  title: ['High PM2.5 Detected', 'AQI Critical Level', 'Dust Storm Warning', 'Industrial Emission Alert'][i % 4],
  message: 'Air quality has deteriorated beyond safe thresholds. Residents are advised to stay indoors.',
  ward: (i % 8) + 1,
  aqi: [185, 220, 145, 300, 88, 162, 95, 210, 130, 250, 76, 178][i],
  severity: ['high', 'critical', 'medium', 'critical', 'low', 'high'][i % 6],
  createdAt: new Date(Date.now() - i * 3600000).toISOString(),
  resolved: i > 7,
}));

const SEVERITY_COLOR = { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#10b981' };

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter] = useState('all');
  const { alerts: liveAlerts } = useSocket();

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getAlerts();
        setAlerts(data?.alerts ?? data ?? []);
      } catch {
        setAlerts(MOCK_ALERTS);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Prepend live alerts
  useEffect(() => {
    if (liveAlerts?.length) {
      setAlerts((prev) => {
        const ids = new Set(prev.map((a) => a._id));
        const newOnes = liveAlerts.filter((a) => !ids.has(a._id));
        return [...newOnes, ...prev];
      });
    }
  }, [liveAlerts]);

  const filtered = filter === 'all' ? alerts : alerts.filter((a) =>
    filter === 'active' ? !a.resolved : a.resolved
  );

  const stats = {
    total:    alerts.length,
    active:   alerts.filter((a) => !a.resolved).length,
    critical: alerts.filter((a) => a.severity === 'critical').length,
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Alerts</h1>
        <p className="page-subtitle">Real-time air quality alerts and notifications</p>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Alerts',    value: stats.total,    color: 'var(--cyan)' },
          { label: 'Active Alerts',   value: stats.active,   color: 'var(--aqi-sensitive)' },
          { label: 'Critical Level',  value: stats.critical, color: 'var(--aqi-unhealthy)' },
        ].map((s) => (
          <div key={s.label} className="card fade-in-up">
            <div className="card-title">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="card" style={{ marginBottom: 20, display:'flex', gap: 8 }}>
        {['all', 'active', 'resolved'].map((f) => (
          <button
            key={f}
            id={`filter-${f}`}
            className={`btn ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding:'6px 16px', textTransform:'capitalize' }}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner text="Loading alerts…" /> : (
        <div style={{ display:'flex', flexDirection:'column', gap: 12 }}>
          {filtered.length === 0 ? (
            <div className="empty-state card">
              <div className="icon">🔕</div>
              <p>No {filter} alerts</p>
            </div>
          ) : (
            filtered.map((alert) => {
              const sColor = SEVERITY_COLOR[alert.severity] ?? '#f59e0b';
              const aColor = alert.aqi ? getAQIColor(alert.aqi) : sColor;
              return (
                <div key={alert._id} className="card fade-in-up" style={{
                  borderLeftWidth: 3,
                  borderLeftColor: sColor,
                  opacity: alert.resolved ? 0.5 : 1,
                }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display:'flex', alignItems:'center', gap: 10, marginBottom: 6 }}>
                        <span style={{ fontWeight:600, fontSize:'0.95rem' }}>{alert.title}</span>
                        <span className={`badge badge-${alert.severity === 'critical' ? 'unhealthy' : alert.severity === 'high' ? 'sensitive' : alert.severity === 'medium' ? 'moderate' : 'good'}`}>
                          {alert.severity}
                        </span>
                        {alert.resolved && <span className="badge badge-good">Resolved</span>}
                      </div>
                      <p style={{ fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.5 }}>{alert.message}</p>
                      <div style={{ display:'flex', gap: 16, marginTop: 8 }}>
                        {alert.ward && <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>📍 Ward {alert.ward}</span>}
                        <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>
                          🕐 {new Date(alert.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    {alert.aqi && (
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <div style={{ fontSize:'1.8rem', fontWeight:800, color: aColor, letterSpacing:'-0.04em' }}>{alert.aqi}</div>
                        <div style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>AQI</div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
