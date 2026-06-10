import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, Popup, useMap } from 'react-leaflet';
import { getAQIMap } from '../services/api';
import { getAQIColor, getAQILevel } from '../components/AQIGauge';
import LoadingSpinner from '../components/LoadingSpinner';
import 'leaflet/dist/leaflet.css';
import './MapPage.css';

// Mock GeoJSON when backend is offline
const MOCK_GEOJSON = {
  type: 'FeatureCollection',
  features: Array.from({ length: 8 }, (_, i) => ({
    type: 'Feature',
    properties: {
      wardId: i + 1,
      wardName: `Ward ${i + 1}`,
      aqi: [42, 78, 125, 165, 88, 210, 55, 100][i],
      pm25: [18, 30, 48, 64, 34, 82, 22, 40][i],
    },
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [72.82 + i * 0.04, 18.94], [72.86 + i * 0.04, 18.94],
        [72.86 + i * 0.04, 18.98], [72.82 + i * 0.04, 18.98],
        [72.82 + i * 0.04, 18.94],
      ]],
    },
  })),
};

function MapBoundsUpdater({ geoJSON }) {
  const map = useMap();
  useEffect(() => {
    if (geoJSON?.features?.length) {
      try {
        const L = window.L;
        if (L) {
          const layer = L.geoJSON(geoJSON);
          map.fitBounds(layer.getBounds(), { padding: [40, 40] });
        }
      } catch {}
    }
  }, [geoJSON, map]);
  return null;
}

export default function MapPage() {
  const [geoData, setGeoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getAQIMap();
        setGeoData(data);
      } catch {
        setGeoData(MOCK_GEOJSON);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const styleFeature = (feature) => ({
    fillColor: getAQIColor(feature.properties.aqi),
    fillOpacity: 0.65,
    color: 'rgba(255,255,255,0.2)',
    weight: 1.5,
  });

  const onEachFeature = (feature, layer) => {
    const p = feature.properties;
    layer.on({
      click: () => setSelected(p),
      mouseover: (e) => {
        e.target.setStyle({ fillOpacity: 0.85, weight: 2.5 });
        e.target.bringToFront();
      },
      mouseout: (e) => e.target.setStyle(styleFeature(feature)),
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">AQI Map</h1>
        <p className="page-subtitle">Ward-level air quality — click a ward for details</p>
      </div>

      <div className="map-layout">
        {/* Map */}
        <div className="map-container card" style={{ padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <LoadingSpinner text="Loading map data…" />
          ) : (
            <MapContainer
              center={[18.96, 72.84]}
              zoom={12}
              style={{ width: '100%', height: '100%' }}
              zoomControl
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              />
              {geoData && (
                <>
                  <GeoJSON
                    key={JSON.stringify(geoData)}
                    data={geoData}
                    style={styleFeature}
                    onEachFeature={onEachFeature}
                  />
                  <MapBoundsUpdater geoJSON={geoData} />
                </>
              )}
            </MapContainer>
          )}
        </div>

        {/* Legend + Ward detail */}
        <div className="map-sidebar">
          {/* AQI Legend */}
          <div className="card">
            <div className="card-title">AQI Scale</div>
            {[
              { label: 'Good',              range: '0–50',   color: '#10b981' },
              { label: 'Moderate',          range: '51–100', color: '#f59e0b' },
              { label: 'Unhealthy (Sens.)', range: '101–150',color: '#f97316' },
              { label: 'Unhealthy',         range: '151–200',color: '#ef4444' },
              { label: 'Very Unhealthy',    range: '201–300',color: '#8b5cf6' },
              { label: 'Hazardous',         range: '300+',   color: '#7f1d1d' },
            ].map((l) => (
              <div key={l.label} className="legend-row">
                <span className="legend-dot" style={{ background: l.color }} />
                <span className="legend-label">{l.label}</span>
                <span className="legend-range">{l.range}</span>
              </div>
            ))}
          </div>

          {/* Selected ward */}
          {selected ? (
            <div className="card fade-in-up">
              <div className="card-title">📍 {selected.wardName}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800, color: getAQIColor(selected.aqi) }}>
                  {selected.aqi}
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>AQI</span>
              </div>
              <div className="ward-stat">
                <span>PM2.5</span>
                <span>{selected.pm25} μg/m³</span>
              </div>
              <div className="ward-stat" style={{ marginTop: 8 }}>
                <span>Status</span>
                <span style={{ color: getAQIColor(selected.aqi) }}>
                  {getAQILevel(selected.aqi).label}
                </span>
              </div>
            </div>
          ) : (
            <div className="card" style={{ textAlign:'center', color:'var(--text-muted)', fontSize:'0.85rem', padding: 20 }}>
              🗺 Click a ward to see details
            </div>
          )}

          {/* Ward list */}
          {geoData && (
            <div className="card">
              <div className="card-title">All Wards</div>
              <div className="ward-list">
                {geoData.features.map((f) => {
                  const p = f.properties;
                  return (
                    <button
                      key={p.wardId}
                      className={`ward-item ${selected?.wardId === p.wardId ? 'active' : ''}`}
                      onClick={() => setSelected(p)}
                    >
                      <span className="ward-name">{p.wardName}</span>
                      <span className="ward-aqi" style={{ color: getAQIColor(p.aqi) }}>{p.aqi}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
