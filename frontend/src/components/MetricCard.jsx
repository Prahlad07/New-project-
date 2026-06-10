import { getAQIColor } from './AQIGauge';
import './MetricCard.css';

export default function MetricCard({ title, value, unit = '', icon, delta, deltaLabel, color, loading = false }) {
  const displayColor = color ?? (typeof value === 'number' ? getAQIColor(value) : 'var(--cyan)');

  return (
    <div className="metric-card card fade-in-up">
      <div className="metric-top">
        <span className="card-title">{title}</span>
        {icon && <span className="metric-icon">{icon}</span>}
      </div>

      {loading ? (
        <div className="metric-skeleton">
          <div className="skeleton" style={{ height: 42, width: '60%', borderRadius: 8 }} />
          <div className="skeleton" style={{ height: 16, width: '40%', borderRadius: 4, marginTop: 8 }} />
        </div>
      ) : (
        <>
          <div className="metric-value" style={{ color: displayColor }}>
            {value ?? '—'}
            {unit && <span className="metric-unit">{unit}</span>}
          </div>
          {delta !== undefined && (
            <div className={`stat-delta ${delta >= 0 ? 'delta-down' : 'delta-up'}`}>
              {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}{unit} {deltaLabel}
            </div>
          )}
        </>
      )}
    </div>
  );
}
