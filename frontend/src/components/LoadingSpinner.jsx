export default function LoadingSpinner({ size = 40, text = 'Loading...' }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: 12, padding: 48, color: 'var(--text-muted)',
    }}>
      <div style={{
        width: size, height: size,
        border: `3px solid rgba(0,212,255,0.1)`,
        borderTop: `3px solid var(--cyan)`,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <span style={{ fontSize: '0.85rem' }}>{text}</span>
    </div>
  );
}
