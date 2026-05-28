import React, { useEffect, useState, useMemo, useCallback } from 'react';
import api from '../api/api';

/* ───────── mock / fallback data ───────── */
const MOCK_LOGS = [
  { id: 'm1', event: 'User Login', created_at: '2025-05-24T09:12:33Z', user: { email: 'john.doe@company.com', name: 'John Doe' }, ip_address: '192.168.1.10', resource: 'Authentication', status: 'Success' },
  { id: 'm2', event: 'Access Request Created', created_at: '2025-05-24T08:45:12Z', user: { email: 'sarah.johnson@company.com', name: 'Sarah Johnson' }, ip_address: '192.168.1.22', resource: 'Project Alpha', status: 'Success' },
  { id: 'm3', event: 'Title Updated', created_at: '2025-05-24T08:30:05Z', user: { email: 'admin@company.com', name: 'Admin User' }, ip_address: '10.0.0.1', resource: 'Editor', status: 'Success' },
  { id: 'm4', event: 'Permission Granted', created_at: '2025-05-24T07:55:41Z', user: { email: 'michael.smith@company.com', name: 'Michael Smith' }, ip_address: '192.168.1.35', resource: 'Documents', status: 'Success' },
  { id: 'm5', event: 'Failed Login Attempt', created_at: '2025-05-24T07:32:18Z', user: { email: 'unknown@external.net', name: 'Unknown' }, ip_address: '203.0.113.45', resource: 'Authentication', status: 'Failed' },
  { id: 'm6', event: 'Resource Accessed', created_at: '2025-05-24T07:10:55Z', user: { email: 'emily.davis@company.com', name: 'Emily Davis' }, ip_address: '192.168.1.18', resource: 'Report_Q2.pdf', status: 'Warning' },
  { id: 'm7', event: 'Permission Revised', created_at: '2025-05-24T06:48:30Z', user: { email: 'james.wilson@company.com', name: 'James Wilson' }, ip_address: '192.168.1.41', resource: 'Billing Module', status: 'Warning' },
  { id: 'm8', event: 'User Logout', created_at: '2025-05-24T06:22:10Z', user: { email: 'john.doe@company.com', name: 'John Doe' }, ip_address: '192.168.1.10', resource: 'Authentication', status: 'Success' },
  { id: 'm9', event: 'File Uploaded', created_at: '2025-05-23T17:45:00Z', user: { email: 'sarah.johnson@company.com', name: 'Sarah Johnson' }, ip_address: '192.168.1.22', resource: 'Documents', status: 'Success' },
  { id: 'm10', event: 'API Key Rotated', created_at: '2025-05-23T16:30:22Z', user: { email: 'admin@company.com', name: 'Admin User' }, ip_address: '10.0.0.1', resource: 'Settings', status: 'Success' },
  { id: 'm11', event: 'Suspicious Activity Detected', created_at: '2025-05-23T15:12:44Z', user: { email: 'system@internal', name: 'System' }, ip_address: '203.0.113.99', resource: 'Security Monitor', status: 'Failed' },
  { id: 'm12', event: 'Role Assignment Changed', created_at: '2025-05-23T14:05:18Z', user: { email: 'admin@company.com', name: 'Admin User' }, ip_address: '10.0.0.1', resource: 'User Management', status: 'Warning' },
  { id: 'm13', event: 'Database Backup Completed', created_at: '2025-05-23T12:00:00Z', user: { email: 'system@internal', name: 'System' }, ip_address: '10.0.0.5', resource: 'Infrastructure', status: 'Success' },
  { id: 'm14', event: 'Password Reset Requested', created_at: '2025-05-23T10:22:37Z', user: { email: 'emily.davis@company.com', name: 'Emily Davis' }, ip_address: '192.168.1.18', resource: 'Authentication', status: 'Warning' },
  { id: 'm15', event: 'New User Registered', created_at: '2025-05-23T09:15:02Z', user: { email: 'alex.martinez@company.com', name: 'Alex Martinez' }, ip_address: '192.168.1.55', resource: 'User Management', status: 'Success' },
];

const ROWS_PER_PAGE = 8;

/* ───────── helpers ───────── */
const inferStatus = (event) => {
  if (!event) return 'Info';
  const lower = event.toLowerCase();
  if (lower.includes('fail') || lower.includes('denied') || lower.includes('suspicious') || lower.includes('error')) return 'Failed';
  if (lower.includes('warn') || lower.includes('revis') || lower.includes('reset') || lower.includes('changed')) return 'Warning';
  if (lower.includes('login') || lower.includes('created') || lower.includes('granted') || lower.includes('uploaded') || lower.includes('completed') || lower.includes('registered') || lower.includes('logout') || lower.includes('updated') || lower.includes('rotated')) return 'Success';
  return 'Info';
};

const normalizeLogs = (raw) =>
  raw.map((l) => ({
    ...l,
    userName: l.user?.name || l.user?.email?.split('@')[0] || 'System',
    status: l.status || inferStatus(l.event),
    ip_address: l.ip_address || '—',
    resource: l.resource || '—',
  }));

const avatarColor = (name) => {
  const colors = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#14b8a6'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

const formatDateTime = (iso) => {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
};

/* ───────── SVG Icons (inline) ───────── */
const Icons = {
  search: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
  ),
  calendar: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
  ),
  filter: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
  ),
  download: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
  ),
  chart: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
  ),
  info: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
  ),
  checkCircle: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
  ),
  alertTriangle: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
  ),
  xCircle: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
  ),
  chevronLeft: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
  ),
  chevronRight: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
  ),
  home: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  ),
  refresh: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
  ),
};

/* ───────── Component ───────── */
export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  /* fetch from API, fallback to mock */
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/logs/recent');
      const apiLogs = res.data.logs || [];
      setLogs(apiLogs.length > 0 ? normalizeLogs(apiLogs) : normalizeLogs(MOCK_LOGS));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load logs');
      setLogs(normalizeLogs(MOCK_LOGS));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    const id = setInterval(fetchLogs, 30000);
    return () => clearInterval(id);
  }, [fetchLogs]);

  /* derived data */
  const filtered = useMemo(() => {
    let result = logs;
    if (statusFilter !== 'All') result = result.filter((l) => l.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) =>
          l.event?.toLowerCase().includes(q) ||
          l.userName?.toLowerCase().includes(q) ||
          l.resource?.toLowerCase().includes(q) ||
          l.ip_address?.includes(q)
      );
    }
    return result;
  }, [logs, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const paged = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);

  /* stats */
  const stats = useMemo(() => {
    const total = logs.length;
    const info = logs.filter((l) => l.status === 'Info').length;
    const success = logs.filter((l) => l.status === 'Success').length;
    const warning = logs.filter((l) => l.status === 'Warning').length;
    const failed = logs.filter((l) => l.status === 'Failed').length;
    return { total, info: info || total - success - warning - failed, success, warning, failed };
  }, [logs]);

  /* ensure page stays in range */
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages, page]);

  /* date range label */
  const dateRangeLabel = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 6);
    const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${fmt(weekAgo)} - ${fmt(now)}, ${now.getFullYear()}`;
  }, []);

  /* export CSV */
  const handleExport = () => {
    const headers = ['Date/Time', 'User', 'Action', 'Resource', 'IP Address', 'Status'];
    const rows = filtered.map((l) => {
      const dt = formatDateTime(l.created_at);
      return [`${dt.date} ${dt.time}`, l.userName, l.event, l.resource, l.ip_address, l.status];
    });
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_logs_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusBadge = (status) => {
    const cls = `al-badge al-badge--${status.toLowerCase()}`;
    return <span className={cls}>{status}</span>;
  };

  /* ───────── Render ───────── */
  return (
    <>
      <style>{STYLES}</style>

      <div className="al-page">
        {/* ambient glow blobs */}
        <div className="al-glow al-glow--purple" />
        <div className="al-glow al-glow--cyan" />

        {/* breadcrumb */}
        <nav className="al-breadcrumb">
          <span className="al-breadcrumb__item al-breadcrumb__item--link">
            {Icons.home} Home
          </span>
          <span className="al-breadcrumb__sep">/</span>
          <span className="al-breadcrumb__item al-breadcrumb__item--current">Audit Logs</span>
        </nav>

        {/* header */}
        <header className="al-header">
          <div className="al-header__left">
            <h1 className="al-title">Audit Logs</h1>
            <p className="al-subtitle">Monitor all system activity and security events</p>
          </div>
          <div className="al-header__actions">
            <div className="al-search-box">
              {Icons.search}
              <input
                className="al-search-input"
                type="text"
                placeholder="Search events, users, resources…"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <button className="al-btn al-btn--outline" title="Date range">
              {Icons.calendar}
              <span>{dateRangeLabel}</span>
            </button>
            <button
              className={`al-btn al-btn--outline ${showFilters ? 'al-btn--active' : ''}`}
              onClick={() => setShowFilters((f) => !f)}
            >
              {Icons.filter}
              <span>Filters</span>
            </button>
            <button className="al-btn al-btn--primary" onClick={handleExport}>
              {Icons.download}
              <span>Export</span>
            </button>
            <button
              className="al-btn al-btn--ghost"
              onClick={fetchLogs}
              disabled={loading}
              title="Refresh"
            >
              {Icons.refresh}
            </button>
          </div>
        </header>

        {/* filter bar */}
        {showFilters && (
          <div className="al-filter-bar">
            {['All', 'Success', 'Warning', 'Failed', 'Info'].map((s) => (
              <button
                key={s}
                className={`al-filter-chip ${statusFilter === s ? 'al-filter-chip--active' : ''}`}
                onClick={() => { setStatusFilter(s); setPage(1); }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* stat cards */}
        <section className="al-stats">
          {[
            { label: 'Total Events', value: stats.total.toLocaleString(), icon: Icons.chart, accent: 'purple' },
            { label: 'Info', value: stats.info.toLocaleString(), icon: Icons.info, accent: 'cyan' },
            { label: 'Success', value: stats.success.toLocaleString(), icon: Icons.checkCircle, accent: 'success' },
            { label: 'Warning', value: stats.warning.toLocaleString(), icon: Icons.alertTriangle, accent: 'warning' },
            { label: 'Failed', value: stats.failed.toLocaleString(), icon: Icons.xCircle, accent: 'danger' },
          ].map((c) => (
            <div key={c.label} className={`al-stat-card al-stat-card--${c.accent}`}>
              <div className="al-stat-card__icon">{c.icon}</div>
              <div className="al-stat-card__body">
                <span className="al-stat-card__value">{c.value}</span>
                <span className="al-stat-card__label">{c.label}</span>
              </div>
            </div>
          ))}
        </section>

        {/* error banner */}
        {error && (
          <div className="al-error-banner">
            {Icons.alertTriangle}
            <span>{error} — showing cached data</span>
          </div>
        )}

        {/* table */}
        <div className="al-table-wrap">
          {loading && logs.length === 0 ? (
            <div className="al-loading">
              <div className="al-spinner" />
              <span>Loading audit logs…</span>
            </div>
          ) : (
            <table className="al-table">
              <thead>
                <tr>
                  <th>Date / Time</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>IP Address</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="al-empty">No matching log entries found.</td>
                  </tr>
                ) : (
                  paged.map((l) => {
                    const dt = formatDateTime(l.created_at);
                    const initials = l.userName
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .toUpperCase()
                      .slice(0, 2);
                    return (
                      <tr key={l.id}>
                        <td>
                          <div className="al-dt">
                            <span className="al-dt__date">{dt.date}</span>
                            <span className="al-dt__time">{dt.time}</span>
                          </div>
                        </td>
                        <td>
                          <div className="al-user">
                            <span
                              className="al-avatar"
                              style={{ backgroundColor: avatarColor(l.userName) }}
                            >
                              {initials}
                            </span>
                            <span className="al-user__name">{l.userName}</span>
                          </div>
                        </td>
                        <td className="al-action-cell">{l.event}</td>
                        <td><span className="al-resource">{l.resource}</span></td>
                        <td><code className="al-ip">{l.ip_address}</code></td>
                        <td>{statusBadge(l.status)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* pagination */}
        {filtered.length > ROWS_PER_PAGE && (
          <div className="al-pagination">
            <span className="al-pagination__info">
              Showing {(page - 1) * ROWS_PER_PAGE + 1}–{Math.min(page * ROWS_PER_PAGE, filtered.length)} of {filtered.length} entries
            </span>
            <div className="al-pagination__controls">
              <button
                className="al-page-btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                {Icons.chevronLeft}
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={`al-page-btn ${page === n ? 'al-page-btn--active' : ''}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button
                className="al-page-btn"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                {Icons.chevronRight}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ───────── Styles (injected via <style>) ───────── */
const STYLES = `
/* ============ AUDIT LOG PAGE ============ */
.al-page {
  position: relative;
  padding: 32px 40px 48px;
  min-height: 100vh;
  font-family: var(--font-body);
  overflow: hidden;
}

/* ambient glows */
.al-glow {
  position: fixed;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(140px);
  z-index: 0;
}
.al-glow--purple {
  width: 420px; height: 420px;
  background: var(--color-purple);
  opacity: 0.08;
  top: -5%; right: 10%;
}
.al-glow--cyan {
  width: 340px; height: 340px;
  background: var(--color-cyan);
  opacity: 0.06;
  bottom: 5%; left: 5%;
}

/* breadcrumb */
.al-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
}
.al-breadcrumb__item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--color-text-dim);
  font-weight: 500;
}
.al-breadcrumb__item--link {
  cursor: pointer;
  transition: var(--transition-fast);
}
.al-breadcrumb__item--link:hover {
  color: var(--color-purple);
}
.al-breadcrumb__item--current {
  color: var(--color-text-muted);
}
.al-breadcrumb__sep {
  color: var(--color-text-dim);
  font-size: 12px;
  opacity: 0.5;
}

/* header */
.al-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 28px;
  position: relative;
  z-index: 1;
}
.al-title {
  font-family: var(--font-title);
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.5px;
  background: linear-gradient(135deg, var(--color-text-main) 60%, var(--color-purple) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.al-subtitle {
  color: var(--color-text-dim);
  font-size: 14px;
  margin-top: 4px;
}
.al-header__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

/* search */
.al-search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(7, 11, 25, 0.6);
  border: 1px solid var(--border-glass);
  border-radius: 10px;
  padding: 0 14px;
  height: 40px;
  transition: var(--transition-fast);
  color: var(--color-text-dim);
  min-width: 260px;
}
.al-search-box:focus-within {
  border-color: var(--color-purple);
  box-shadow: 0 0 8px var(--color-purple-glow);
}
.al-search-input {
  background: none;
  border: none;
  outline: none;
  color: var(--color-text-main);
  font-size: 13px;
  font-family: var(--font-body);
  width: 100%;
}
.al-search-input::placeholder {
  color: var(--color-text-dim);
}

/* buttons */
.al-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  border-radius: 10px;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  height: 40px;
  padding: 0 16px;
  transition: var(--transition-fast);
  white-space: nowrap;
}
.al-btn--outline {
  background: rgba(7, 11, 25, 0.5);
  border: 1px solid var(--border-glass);
  color: var(--color-text-muted);
}
.al-btn--outline:hover {
  border-color: var(--border-glass-hover);
  color: var(--color-text-main);
  background: var(--bg-glass-hover);
}
.al-btn--active {
  border-color: var(--color-purple) !important;
  color: var(--color-purple) !important;
  background: rgba(124, 58, 237, 0.08) !important;
}
.al-btn--primary {
  background: linear-gradient(135deg, var(--color-purple) 0%, #4f46e5 100%);
  color: white;
  font-weight: 600;
  box-shadow: 0 4px 14px var(--color-purple-glow);
}
.al-btn--primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(124, 58, 237, 0.6);
}
.al-btn--ghost {
  background: transparent;
  color: var(--color-text-dim);
  padding: 0 10px;
}
.al-btn--ghost:hover {
  color: var(--color-text-main);
}
.al-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none !important;
}

/* filter bar */
.al-filter-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  position: relative;
  z-index: 1;
}
.al-filter-chip {
  padding: 6px 18px;
  border-radius: 20px;
  border: 1px solid var(--border-glass);
  background: rgba(7, 11, 25, 0.5);
  color: var(--color-text-muted);
  font-size: 13px;
  font-family: var(--font-body);
  cursor: pointer;
  transition: var(--transition-fast);
}
.al-filter-chip:hover {
  border-color: var(--border-glass-hover);
  color: var(--color-text-main);
}
.al-filter-chip--active {
  border-color: var(--color-purple);
  background: rgba(124, 58, 237, 0.12);
  color: var(--color-purple);
  font-weight: 600;
}

/* stat cards */
.al-stats {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 28px;
  position: relative;
  z-index: 1;
}
.al-stat-card {
  background: var(--bg-glass-card);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--border-glass);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: var(--transition-normal);
  box-shadow: var(--glass-shadow);
}
.al-stat-card:hover {
  border-color: var(--border-glass-hover);
  background: var(--bg-glass-hover);
  transform: translateY(-2px);
}
.al-stat-card__icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.al-stat-card--purple .al-stat-card__icon {
  background: rgba(124, 58, 237, 0.12);
  color: var(--color-purple);
  border: 1px solid rgba(124, 58, 237, 0.25);
}
.al-stat-card--cyan .al-stat-card__icon {
  background: rgba(6, 182, 212, 0.12);
  color: var(--color-cyan);
  border: 1px solid rgba(6, 182, 212, 0.25);
}
.al-stat-card--success .al-stat-card__icon {
  background: rgba(16, 185, 129, 0.12);
  color: var(--color-success);
  border: 1px solid rgba(16, 185, 129, 0.25);
}
.al-stat-card--warning .al-stat-card__icon {
  background: rgba(245, 158, 11, 0.12);
  color: var(--color-warning);
  border: 1px solid rgba(245, 158, 11, 0.25);
}
.al-stat-card--danger .al-stat-card__icon {
  background: rgba(239, 68, 68, 0.12);
  color: var(--color-danger);
  border: 1px solid rgba(239, 68, 68, 0.25);
}
.al-stat-card__value {
  font-family: var(--font-title);
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text-main);
  line-height: 1;
}
.al-stat-card__label {
  font-size: 13px;
  color: var(--color-text-dim);
  margin-top: 2px;
}
.al-stat-card__body {
  display: flex;
  flex-direction: column;
}

/* error banner */
.al-error-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  border-radius: 12px;
  margin-bottom: 20px;
  background: rgba(245, 158, 11, 0.06);
  border: 1px solid rgba(245, 158, 11, 0.2);
  color: var(--color-warning);
  font-size: 13px;
  position: relative;
  z-index: 1;
}

/* table wrapper */
.al-table-wrap {
  background: var(--bg-glass-card);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--border-glass);
  border-radius: 16px;
  box-shadow: var(--glass-shadow);
  overflow: hidden;
  position: relative;
  z-index: 1;
}

/* table */
.al-table {
  width: 100%;
  border-collapse: collapse;
}
.al-table thead th {
  padding: 14px 20px;
  text-align: left;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--color-text-dim);
  background: rgba(7, 11, 25, 0.4);
  border-bottom: 1px solid var(--border-glass);
  white-space: nowrap;
}
.al-table tbody tr {
  border-bottom: 1px solid rgba(124, 58, 237, 0.06);
  transition: var(--transition-fast);
}
.al-table tbody tr:last-child {
  border-bottom: none;
}
.al-table tbody tr:hover {
  background: rgba(124, 58, 237, 0.04);
}
.al-table tbody td {
  padding: 14px 20px;
  font-size: 13px;
  color: var(--color-text-muted);
  vertical-align: middle;
}

/* date-time cell */
.al-dt {
  display: flex;
  flex-direction: column;
}
.al-dt__date {
  font-weight: 500;
  color: var(--color-text-main);
  font-size: 13px;
}
.al-dt__time {
  font-size: 11px;
  color: var(--color-text-dim);
  margin-top: 2px;
}

/* user cell */
.al-user {
  display: flex;
  align-items: center;
  gap: 10px;
}
.al-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
  letter-spacing: 0.5px;
}
.al-user__name {
  color: var(--color-text-main);
  font-weight: 500;
}

/* action */
.al-action-cell {
  color: var(--color-text-main) !important;
  font-weight: 500;
}

/* resource */
.al-resource {
  background: rgba(6, 182, 212, 0.06);
  border: 1px solid rgba(6, 182, 212, 0.12);
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--color-cyan);
  white-space: nowrap;
}

/* IP */
.al-ip {
  font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
  font-size: 12px;
  color: var(--color-text-dim);
  background: rgba(7, 11, 25, 0.5);
  padding: 3px 8px;
  border-radius: 4px;
}

/* badges */
.al-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.3px;
}
.al-badge--success {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-success);
  border: 1px solid rgba(16, 185, 129, 0.2);
}
.al-badge--warning {
  background: rgba(245, 158, 11, 0.1);
  color: var(--color-warning);
  border: 1px solid rgba(245, 158, 11, 0.2);
}
.al-badge--failed {
  background: rgba(239, 68, 68, 0.1);
  color: var(--color-danger);
  border: 1px solid rgba(239, 68, 68, 0.2);
}
.al-badge--info {
  background: rgba(6, 182, 212, 0.1);
  color: var(--color-cyan);
  border: 1px solid rgba(6, 182, 212, 0.2);
}

/* empty */
.al-empty {
  text-align: center;
  padding: 48px 20px !important;
  color: var(--color-text-dim) !important;
  font-size: 14px !important;
}

/* loading */
.al-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 64px 20px;
  color: var(--color-text-dim);
  font-size: 14px;
}
.al-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--border-glass);
  border-top-color: var(--color-purple);
  border-radius: 50%;
  animation: al-spin 0.8s linear infinite;
}
@keyframes al-spin {
  to { transform: rotate(360deg); }
}

/* pagination */
.al-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
  position: relative;
  z-index: 1;
}
.al-pagination__info {
  font-size: 13px;
  color: var(--color-text-dim);
}
.al-pagination__controls {
  display: flex;
  align-items: center;
  gap: 4px;
}
.al-page-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 1px solid var(--border-glass);
  background: rgba(7, 11, 25, 0.5);
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition-fast);
  font-family: var(--font-body);
}
.al-page-btn:hover:not(:disabled) {
  border-color: var(--border-glass-hover);
  color: var(--color-text-main);
  background: var(--bg-glass-hover);
}
.al-page-btn--active {
  background: linear-gradient(135deg, var(--color-purple) 0%, #4f46e5 100%) !important;
  border-color: var(--color-purple) !important;
  color: white !important;
  box-shadow: 0 4px 14px var(--color-purple-glow);
}
.al-page-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

/* responsive */
@media (max-width: 1280px) {
  .al-stats { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 900px) {
  .al-page { padding: 20px 16px 40px; }
  .al-stats { grid-template-columns: repeat(2, 1fr); }
  .al-header { flex-direction: column; }
  .al-header__actions { width: 100%; }
  .al-search-box { min-width: 180px; flex: 1; }
  .al-table-wrap { overflow-x: auto; }
  .al-pagination { flex-direction: column; gap: 12px; }
}
@media (max-width: 600px) {
  .al-stats { grid-template-columns: 1fr; }
  .al-header__actions { flex-wrap: wrap; }
}
`;
