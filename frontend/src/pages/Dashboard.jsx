import { useEffect, useState } from 'react';
import { getCityAQI, getAQITrend } from '../services/api';
import { useSocket } from '../context/SocketContext';
import AQIGauge from '../components/AQIGauge';
import MetricCard from '../components/MetricCard';
import TrendChart from '../components/TrendChart';
import LoadingSpinner from '../components/LoadingSpinner';

// ── Mock data when backend is offline ──────────────────────────────
const MOCK_CITY = {
  aqi: 87, pm25: 34.2, pm10: 55.1, co: 1.2, no2: 28, so2: 8, o3: 45,
  stations: 24, dominantPollutant: 'PM2.5',
};

const MOCK_TREND = {
  labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
  aqi:  [72,68,65,61,58,62,70,85,95,102,98,90,87,84,80,83,88,92,89,85,82,79,77,87],
  pm25: [28,25,24,22,21,23,27,33,38,42,40,36,34,32,31,33,36,38,36,34,32,30,29,34],
};

export default function Dashboard() {
  const [city, setCity]   = useState(null);
  const [trend, setTrend] = useState(null);
  const [loading, setLoading] = useState(true);
  const { cityData, connected } = useSocket();

  useEffect(() => {
    (async () => {
      try {
        const [cRes, tRes] = await Promise.all([getCityAQI(), getAQITrend()]);
        setCity(cRes.data);
        setTrend(tRes.data);
      } catch {
        // Use mock data when backend is not running
        setCity(MOCK_CITY);
        setTrend(MOCK_TREND);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Merge real-time city update from Socket.IO
  const liveCity = cityData ?? city;

  if (loading) return <LoadingSpinner text="Loading dashboard…" />;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">City Overview</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 6 }}>
          <p className="page-subtitle">Real-time air quality snapshot across all monitoring stations</p>
          <span className="live-dot">Live</span>
        </div>
      </div>

      {/* Hero — gauge + metric cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24, marginBottom: 24, alignItems: 'center' }}>
        <div className="card" style={{ display:'flex', alignItems:'center', justifyContent:'center', padding: 20 }}>
          <AQIGauge value={liveCity?.aqi ?? 0} size={160} label="City Avg" />
        </div>

        <div className="grid-4">
          <MetricCard title="PM2.5"    value={liveCity?.pm25?.toFixed(1)}   unit="μg/m³" icon="💨" />
          <MetricCard title="PM10"     value={liveCity?.pm10?.toFixed(1)}   unit="μg/m³" icon="🌫" />
          <MetricCard title="NO₂"      value={liveCity?.no2?.toFixed(1)}    unit="ppb"   icon="🏭" color="var(--aqi-sensitive)" />
          <MetricCard title="Stations" value={liveCity?.stations}           icon="📡"    color="var(--cyan)" />
        </div>
      </div>

      {/* Secondary metrics */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <MetricCard title="CO"               value={liveCity?.co?.toFixed(2)}  unit="ppm"   icon="🚗" />
        <MetricCard title="SO₂"              value={liveCity?.so2?.toFixed(1)} unit="ppb"   icon="⚗" />
        <MetricCard title="O₃"               value={liveCity?.o3?.toFixed(1)}  unit="ppb"   icon="🌤" />
        <MetricCard title="Dominant Pollutant" value={liveCity?.dominantPollutant} color="var(--aqi-moderate)" icon="📊" />
      </div>

      {/* 24-hour trend */}
      <div className="card fade-in-up">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 20 }}>
          <div>
            <div className="card-title">24-Hour Trend</div>
            <div style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>AQI &amp; PM2.5 hourly averages</div>
          </div>
          <span className="live-dot">{connected ? 'Streaming' : 'Historical'}</span>
        </div>
        <TrendChart data={trend} height={280} />
      </div>
    </div>
  );
}
