import './AQIGauge.css';

const AQI_LEVELS = [
  { max: 50,  label: 'Good',             color: '#10b981' },
  { max: 100, label: 'Moderate',         color: '#f59e0b' },
  { max: 150, label: 'Unhealthy (Sens)', color: '#f97316' },
  { max: 200, label: 'Unhealthy',        color: '#ef4444' },
  { max: 300, label: 'Very Unhealthy',   color: '#8b5cf6' },
  { max: Infinity, label: 'Hazardous',   color: '#7f1d1d' },
];

export function getAQILevel(value) {
  return AQI_LEVELS.find((l) => value <= l.max) ?? AQI_LEVELS[AQI_LEVELS.length - 1];
}

export function getAQIColor(value) {
  return getAQILevel(value).color;
}

export default function AQIGauge({ value = 0, size = 160, label = '' }) {
  const level = getAQILevel(value);
  const clamp = Math.min(value, 500);

  // SVG arc math
  const radius = (size / 2) * 0.78;
  const cx = size / 2;
  const cy = size / 2;
  const strokeW = size * 0.08;
  const startAngle = -220;
  const endAngle   =  40;
  const range = endAngle - startAngle;
  const pct = clamp / 500;

  const polarToXY = (angleDeg, r) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const arcPath = (from, to) => {
    const start = polarToXY(from, radius);
    const end   = polarToXY(to,   radius);
    const large = to - from > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${large} 1 ${end.x} ${end.y}`;
  };

  const trackPath  = arcPath(startAngle, endAngle);
  const valuePath  = arcPath(startAngle, startAngle + range * pct);
  const needleEnd  = polarToXY(startAngle + range * pct, radius * 0.58);

  return (
    <div className="aqi-gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Track */}
        <path d={trackPath} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeW} strokeLinecap="round" />
        {/* Value arc */}
        <path
          d={valuePath}
          fill="none"
          stroke={level.color}
          strokeWidth={strokeW}
          strokeLinecap="round"
          filter={`drop-shadow(0 0 ${size * 0.05}px ${level.color})`}
        />
        {/* Needle */}
        <line
          x1={cx} y1={cy}
          x2={needleEnd.x} y2={needleEnd.y}
          stroke={level.color}
          strokeWidth={size * 0.018}
          strokeLinecap="round"
          opacity={0.9}
        />
        <circle cx={cx} cy={cy} r={size * 0.04} fill={level.color} />
      </svg>

      <div className="gauge-center">
        <div className="gauge-value" style={{ color: level.color, fontSize: size * 0.22 }}>
          {Math.round(value)}
        </div>
        <div className="gauge-level" style={{ fontSize: size * 0.075 }}>{level.label}</div>
        {label && <div className="gauge-label" style={{ fontSize: size * 0.065 }}>{label}</div>}
      </div>
    </div>
  );
}
