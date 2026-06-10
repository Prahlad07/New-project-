import { useEffect, useState } from 'react';
import { getHotspots } from '../services/api';
import { getAQIColor, getAQILevel } from '../components/AQIGauge';
import LoadingSpinner from '../components/LoadingSpinner';
import './Hotspots.css';

const MOCK_HOTSPOTS = [
  { id: 1, name: 'Industrial Zone Alpha', avgAqi: 245, sensors: 6, area: '2.4 km²', lat: 18.97, lng: 72.85, severity: 'critical', pollutants: ['PM2.5', 'SO₂', 'NO₂'] },
  { id: 2, name: 'Construction Hub Beta', avgAqi: 168, sensors: 4, area: '1.1 km²', lat: 18.95, lng: 72.82, severity: 'high', pollutants: ['PM10', 'Dust'] },
  { id: 3, name: 'Traffic Corridor Gamma',avgAqi: 132, sensors: 8, area: '0.8 km²', lat: 18.93, lng: 72.88, severity: 'medium', pollutants: ['CO', 'NO₂'] },
  { id: 4, name: 'Waste Zone Delta',      avgAqi: 189, sensors: 3, area: '1.6 km²', lat: 18.99, lng: 72.80, severity: 'high', pollutants: ['SO₂', 'CH₄'] },
];

const SEVERITY_ICON = { critical: '🔴', high: '🟠', medium: '🟡', low: '🟢' };

export default function Hotspots() {
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getHotspots();
        setHotspots(data?.hotspots ?? data ?? []);
      } catch {
        setHotspots(MOCK_HOTSPOTS);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Pollution Hotspots</h1>
        <p className="page-subtitle">DBSCAN cluster detection — high-density pollution zones</p>
      </div>

      {/* Stats row */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Hotspots',  value: hotspots.length,                                         color: 'var(--cyan)' },
          { label: 'Critical Zones',  value: hotspots.filter((h) => h.severity === 'critical').length, color: 'var(--aqi-unhealthy)' },
          { label: 'High Zones',      value: hotspots.filter((h) => h.severity === 'high').length,     color: 'var(--aqi-sensitive)' },
          { label: 'Avg AQI',
            value: hotspots.length ? Math.round(hotspots.reduce((s,h) => s + h.avgAqi, 0) / hotspots.length) : 0,
            color: hotspots.length ? getAQIColor(Math.round(hotspots.reduce((s,h) => s + h.avgAqi, 0) / hotspots.length)) : 'var(--cyan)',
          },
        ].map((s) => (
          <div key={s.label} className="card fade-in-up">
            <div className="card-title">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {loading ? <LoadingSpinner text="Detecting hotspots…" /> : (
        <div className="grid-2-1" style={{ alignItems:'start' }}>
          {/* Hotspot cards */}
          <div style={{ display:'flex', flexDirection:'column', gap: 16 }}>
            {hotspots.map((h) => {
              const level = getAQILevel(h.avgAqi);
              const sColor = { critical:'#ef4444', high:'#f97316', medium:'#f59e0b', low:'#10b981' }[h.severity];
              return (
                <div
                  key={h.id}
                  className={`card hotspot-card fade-in-up ${selected?.id === h.id ? 'selected' : ''}`}
                  style={{ borderLeftWidth: 3, borderLeftColor: sColor, cursor:'pointer' }}
                  onClick={() => setSelected(selected?.id === h.id ? null : h)}
                >
                  <div className="hotspot-header">
                    <div>
                      <div style={{ display:'flex', alignItems:'center', gap: 8 }}>
                        <span>{SEVERITY_ICON[h.severity]}</span>
                        <span style={{ fontWeight:600, fontSize:'0.95rem' }}>{h.name}</span>
                      </div>
                      <div style={{ color:'var(--text-muted)', fontSize:'0.78rem', marginTop:4 }}>
                        📍 {h.lat?.toFixed(4)}, {h.lng?.toFixed(4)} · {h.area}
                      </div>
                    </div>
                    <div style={{ textAlign:'right', flexShrink:0 }}>
                      <div style={{ fontSize:'1.8rem', fontWeight:800, color: level.color }}>{h.avgAqi}</div>
                      <div style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>AQI</div>
                    </div>
                  </div>

                  <div style={{ display:'flex', justifyContent:'space-between', marginTop:12, fontSize:'0.8rem' }}>
                    <span style={{ color:'var(--text-secondary)' }}>🔬 {h.sensors} Sensors</span>
                    <span style={{ color: level.color }}>{level.label}</span>
                  </div>

                  {/* Pollutants */}
                  {h.pollutants && (
                    <div style={{ display:'flex', gap: 6, marginTop: 10, flexWrap:'wrap' }}>
                      {h.pollutants.map((p) => (
                        <span key={p} className="badge badge-very" style={{ fontSize:'0.65rem' }}>{p}</span>
                      ))}
                    </div>
                  )}

                  {/* AQI bar */}
                  <div style={{ marginTop: 12, height: 4, background:'rgba(255,255,255,0.06)', borderRadius: 2, overflow:'hidden' }}>
                    <div style={{
                      height: '100%', width:`${Math.min((h.avgAqi / 400) * 100, 100)}%`,
                      background: level.color, borderRadius: 2,
                      transition: 'width 0.6s ease',
                    }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detail panel */}
          <div style={{ position:'sticky', top: 24, display:'flex', flexDirection:'column', gap: 16 }}>
            {selected ? (
              <div className="card fade-in-up">
                <div className="card-title">Hotspot Detail</div>
                <div style={{ fontSize:'1.1rem', fontWeight:600, marginBottom:8 }}>{selected.name}</div>
                {[
                  { label:'AQI',      value: selected.avgAqi, color: getAQIColor(selected.avgAqi) },
                  { label:'Severity', value: selected.severity, color: null },
                  { label:'Sensors',  value: selected.sensors + ' stations', color: null },
                  { label:'Area',     value: selected.area, color: null },
                  { label:'Status',   value: getAQILevel(selected.avgAqi).label, color: getAQIColor(selected.avgAqi) },
                ].map((row) => (
                  <div key={row.label} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border)', fontSize:'0.85rem' }}>
                    <span style={{ color:'var(--text-muted)' }}>{row.label}</span>
                    <span style={{ fontWeight:600, color: row.color ?? 'var(--text-primary)', textTransform:'capitalize' }}>{row.value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card" style={{ textAlign:'center', color:'var(--text-muted)', fontSize:'0.85rem', padding:24 }}>
                🔴 Click a hotspot for details
              </div>
            )}

            {/* Severity guide */}
            <div className="card">
              <div className="card-title">Severity Guide</div>
              {[
                { level:'Critical', desc:'AQI 200+, immediate action required', color:'#ef4444' },
                { level:'High',     desc:'AQI 150–200, sensitive groups affected', color:'#f97316' },
                { level:'Medium',   desc:'AQI 100–150, caution advised', color:'#f59e0b' },
                { level:'Low',      desc:'AQI below 100, minimal risk', color:'#10b981' },
              ].map((s) => (
                <div key={s.level} style={{ display:'flex', gap:10, padding:'8px 0', borderBottom:'1px solid var(--border)', fontSize:'0.8rem' }}>
                  <span style={{ width:8, height:8, borderRadius:'50%', background:s.color, flexShrink:0, marginTop:4 }} />
                  <div>
                    <div style={{ fontWeight:600, color: s.color }}>{s.level}</div>
                    <div style={{ color:'var(--text-muted)' }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
