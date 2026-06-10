import { useEffect, useState } from 'react';
import { getReports, submitReport, verifyReport } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const MOCK_REPORTS = Array.from({ length: 8 }, (_, i) => ({
  _id: String(i),
  type: ['dust', 'construction', 'burning', 'traffic', 'factory'][i % 5],
  description: 'Heavy smoke and dust observed near the intersection. Visibility is reduced significantly.',
  location: { address: `${100 + i * 11} Main Road, Ward ${(i % 8) + 1}` },
  ward: (i % 8) + 1,
  status: ['pending', 'verified', 'rejected'][i % 3],
  citizenName: `Citizen ${i + 1}`,
  createdAt: new Date(Date.now() - i * 86400000).toISOString(),
}));

const STATUS_BADGE = {
  pending:  'badge-moderate',
  verified: 'badge-good',
  rejected: 'badge-unhealthy',
};

export default function Reports() {
  const { user } = useAuth();
  const isAdmin = ['admin', 'superuser', 'officer'].includes(user?.role);

  const [reports, setReports]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ type: 'dust', description: '', address: '', ward: '' });

  const fetchReports = async () => {
    try {
      const { data } = await getReports();
      setReports(data?.reports ?? data ?? []);
    } catch {
      setReports(MOCK_REPORTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitReport({ ...form, ward: Number(form.ward) });
      setShowForm(false);
      setForm({ type: 'dust', description: '', address: '', ward: '' });
      fetchReports();
    } catch {
      // Mock success
      setReports((prev) => [{
        _id: String(Date.now()), ...form,
        location: { address: form.address },
        status: 'pending',
        citizenName: user?.name ?? 'You',
        createdAt: new Date().toISOString(),
      }, ...prev]);
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (id, action) => {
    try {
      await verifyReport(id, action);
      setReports((prev) => prev.map((r) =>
        r._id === id ? { ...r, status: action === 'approve' ? 'verified' : 'rejected' } : r
      ));
    } catch {
      setReports((prev) => prev.map((r) =>
        r._id === id ? { ...r, status: action === 'approve' ? 'verified' : 'rejected' } : r
      ));
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <h1 className="page-title">Citizen Reports</h1>
          <p className="page-subtitle">Community-submitted pollution reports</p>
        </div>
        <button id="new-report-btn" className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? '✕ Cancel' : '+ New Report'}
        </button>
      </div>

      {/* Submit form */}
      {showForm && (
        <div className="card fade-in-up" style={{ marginBottom: 24 }}>
          <div className="card-title">Submit New Report</div>
          <form onSubmit={handleSubmit} id="report-form">
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="type">Pollution Type</label>
                <select id="type" className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  {['dust','construction','burning','traffic','factory','other'].map((t) => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ward-input">Ward Number</label>
                <input id="ward-input" type="number" className="form-input" min={1} max={100}
                  value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })}
                  placeholder="e.g. 5" required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="address">Location / Address</label>
              <input id="address" type="text" className="form-input"
                value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="e.g. Near Central Park, Main Road" required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="description">Description</label>
              <textarea id="description" className="form-textarea"
                value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe what you observed…" required />
            </div>
            <button id="submit-report" type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit Report'}
            </button>
          </form>
        </div>
      )}

      {/* Table */}
      {loading ? <LoadingSpinner text="Loading reports…" /> : (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Location</th>
                  <th>Ward</th>
                  <th>Status</th>
                  <th>Date</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text-muted)', padding:32 }}>No reports yet</td></tr>
                ) : (
                  reports.map((r) => (
                    <tr key={r._id}>
                      <td>
                        <span style={{ textTransform:'capitalize', color:'var(--text-primary)', fontWeight:500 }}>
                          {r.type}
                        </span>
                      </td>
                      <td style={{ maxWidth:220, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', color:'var(--text-secondary)' }}>
                        {r.description}
                      </td>
                      <td style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>
                        {r.location?.address ?? '—'}
                      </td>
                      <td style={{ color:'var(--cyan)' }}>Ward {r.ward}</td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[r.status] ?? 'badge-moderate'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td style={{ color:'var(--text-muted)', fontSize:'0.78rem', whiteSpace:'nowrap' }}>
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                      {isAdmin && (
                        <td>
                          {r.status === 'pending' && (
                            <div style={{ display:'flex', gap: 6 }}>
                              <button className="btn btn-ghost" style={{ padding:'4px 10px', fontSize:'0.75rem' }}
                                onClick={() => handleVerify(r._id, 'approve')}>
                                ✓ Verify
                              </button>
                              <button className="btn btn-danger" style={{ padding:'4px 10px', fontSize:'0.75rem' }}
                                onClick={() => handleVerify(r._id, 'reject')}>
                                ✕
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
