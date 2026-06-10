import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Filler, Tooltip, Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      labels: {
        color: '#7a9ab8',
        font: { family: 'Inter', size: 12 },
        usePointStyle: true,
        pointStyleWidth: 10,
        boxHeight: 6,
      },
    },
    tooltip: {
      backgroundColor: 'rgba(7,13,26,0.95)',
      borderColor: 'rgba(0,212,255,0.3)',
      borderWidth: 1,
      titleColor: '#e8f4fd',
      bodyColor: '#7a9ab8',
      padding: 12,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: { color: '#4a6278', font: { size: 11 }, maxRotation: 0 },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: { color: '#4a6278', font: { size: 11 } },
      beginAtZero: true,
    },
  },
  elements: {
    line: { tension: 0.4 },
    point: { radius: 0, hoverRadius: 5 },
  },
};

export default function TrendChart({ data, height = 260 }) {
  if (!data) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: 8 }} />
      </div>
    );
  }

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'AQI',
        data: data.aqi,
        borderColor: '#00d4ff',
        backgroundColor: 'rgba(0,212,255,0.08)',
        fill: true,
        borderWidth: 2,
      },
      data.pm25 && {
        label: 'PM2.5',
        data: data.pm25,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245,158,11,0.05)',
        fill: false,
        borderWidth: 1.5,
        borderDash: [4, 4],
      },
    ].filter(Boolean),
  };

  return (
    <div style={{ height }}>
      <Line data={chartData} options={CHART_OPTIONS} />
    </div>
  );
}
