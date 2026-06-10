import { useEffect, useState } from 'react';
import { getWardPredictions } from '../services/api';
import { getAQIColor, getAQILevel } from '../components/AQIGauge';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const MOCK_PREDS = {
  ward: 'Ward 5',
  forecasts: [
    { horizon: '+6h',  aqi: 95,  confidence: 88, source: 'LSTM' },
    { horizon: '+12h', aqi: 112, confidence: 76, source: 'LSTM' },
    { horizon: '+24h', aqi: 88,  confidence: 62, source: 'LSTM' },
  ],
};

const WARDS = Array.from({ length: 8 }, (_, i) => i + 1);

export default function Predictions() {
  const [wardId, setWardId] = useState(5);
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setData(null);
    (async () => {
      try {
        const { data: d } = await getWardPredictions(wardId);
        setData(d);
      } catch {
        setData({ ...MOCK_PREDS, ward: `Ward ${wardId}` });
      } finally {
        setLoading(false);
      }
    })();
  }, [wardId]);

  const barData = data && {
    labels: data.forecasts.map((f) => f.horizon),
    datasets: [{
      label: 'Predicted AQI',
      data: data.forecasts.map((f) => f.aqi),
      backgroundColor: data.forecasts.map((f) => getAQIColor(f.aqi) + 'aa'),
      borderColor: data.forecasts.map((f) => getAQIColor(f.aqi)),
      borderWidth: 2,
      borderRadius: 8,
    }],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(7,13,26,0.95)',
        borderColor: 'rgba(0,212,255,0.3)',
        borderWidth: 1,
        titleColor: '#e8f4fd',
        bodyColor: '#7a9ab8',
      },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#7a9ab8' } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#7a9ab8' }, beginAtZero: true, max: 300 },
    },
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">AQI Forecast</h1>
        <p className="page-subtitle">LSTM-powered predictions — 6h, 12h, and 24h horizons</p>
      </div>

      {/* Ward selector */}
      <div className="card" style={{ marginBottom: 24, display:'flex', gap: 12, alignItems:'center', flexWrap:'wrap' }}>
        <span style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>Select Ward:</span>
        {WARDS.map((w) => (
          <button
            key={w}
            id={`ward-${w}`}
            className={`btn ${wardId === w ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '6px 14px' }}
            onClick={() => setWardId(w)}
          >
            Ward {w}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner text="Fetching predictions…" />
      ) : (
        <div className="grid-2" style={{ alignItems:'start' }}>
          {/* Forecast cards */}
          <div style={{ display: 'flex', flexDirection:'column', gap: 16 }}>
            {data?.forecasts?.map((f) => {
              const level = getAQILevel(f.aqi);
              return (
                <div key={f.horizon} className="card fade-in-up" style={{ borderLeftColor: level.color, borderLeftWidth: 3 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                    <div>
                      <div className="card-title">Forecast {f.horizon}</div>
                      <div style={{ fontSize:'2rem', fontWeight:800, color: level.color, letterSpacing:'-0.04em' }}>
                        {f.aqi} <span style={{ fontSize:'0.9rem', opacity:0.7 }}>AQI</span>
                      </div>
                      <div style={{ color: level.color, fontSize:'0.8rem', marginTop:4 }}>{level.label}</div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginBottom: 6 }}>Confidence</div>
                      <div style={{ fontSize:'1.4rem', fontWeight:700, color:'var(--cyan)' }}>{f.confidence}%</div>
                      <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', marginTop:4 }}>{f.source ?? 'LSTM'} Model</div>
                    </div>
                  </div>
                  {/* Confidence bar */}
                  <div style={{ marginTop:12, height:4, background:'rgba(255,255,255,0.06)', borderRadius:2, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${f.confidence}%`, background: level.color, borderRadius:2, transition:'width 0.6s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bar chart */}
          <div className="card" style={{ height: 340 }}>
            <div className="card-title">Forecast Comparison</div>
            {barData && <Bar data={barData} options={barOptions} />}
          </div>
        </div>
      )}
    </div>
  );
}
