import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

/* ───────────────────── helpers ───────────────────── */
const today = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

/* ───────────────────── component ───────────────────── */
export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);
  const isAdmin = user?.roles?.some((role) => role.name === 'admin');

  const permissionList =
    user?.roles?.flatMap((role) => role.permissions?.map((p) => p.name) || []) || [];
  const uniquePermissions = Array.from(new Set(permissionList));

  return (
    <>
      {/* ─── Scoped CSS ─── */}
      <style>{dashboardCSS}</style>

      <div className="db-root">
        {isAdmin ? (
          <AdminDashboard />
        ) : (
          <UserDashboard
            user={user}
            permissions={uniquePermissions}
          />
        )}
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════
   ADMIN DASHBOARD
   ═══════════════════════════════════════════════════════ */
function AdminDashboard() {
  return (
    <>
      {/* ── Header ── */}
      <div className="db-header">
        <div>
          <h1 className="db-title glow-text-purple">Welcome back, Admin! 👋</h1>
          <p className="db-subtitle">Here's what's happening in your system today.</p>
        </div>
        <div className="db-header-actions">
          <span className="db-date-badge glass-card">{today}</span>
          <button className="glass-btn-primary db-export-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export Report
          </button>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="db-stats-row">
        <StatCard accent="purple" icon={iconUsers} label="Total Users" value="1,248" delta="▲ 12.5% this week" />
        <StatCard accent="cyan" icon={iconSessions} label="Active Sessions" value="356" delta="▲ 8.4% this week" />
        <StatCard accent="warning" icon={iconRequests} label="Access Requests" value="78" delta="▲ 18.2% this week" />
        <StatCard accent="success" icon={iconApprovals} label="Pending Approvals" value="23" delta="Requires your action" />
        <StatCard accent="danger" icon={iconAlerts} label="Security Alerts" value="5" delta="High priority" />
      </div>

      {/* ── Charts row ── */}
      <div className="db-grid-2">
        {/* System Overview Chart */}
        <div className="glass-card db-panel">
          <div className="db-panel-header">
            <h3>System Overview</h3>
            <span className="db-panel-badge">Last 7 days</span>
          </div>
          <div className="db-chart-legend">
            <span className="db-legend-dot" style={{ background: 'var(--color-purple)' }} /> Logins
            <span className="db-legend-dot" style={{ background: 'var(--color-cyan)' }} /> Requests
            <span className="db-legend-dot" style={{ background: 'var(--color-success)' }} /> Approvals
          </div>
          <div className="db-bar-chart">
            {[
              { day: 'Mon', logins: 72, requests: 40, approvals: 28 },
              { day: 'Tue', logins: 85, requests: 52, approvals: 35 },
              { day: 'Wed', logins: 60, requests: 35, approvals: 22 },
              { day: 'Thu', logins: 90, requests: 58, approvals: 40 },
              { day: 'Fri', logins: 78, requests: 45, approvals: 30 },
              { day: 'Sat', logins: 40, requests: 20, approvals: 15 },
              { day: 'Sun', logins: 55, requests: 30, approvals: 20 },
            ].map((d) => (
              <div className="db-bar-group" key={d.day}>
                <div className="db-bars">
                  <div className="db-bar db-bar--purple" style={{ height: `${d.logins}%` }} title={`Logins: ${d.logins}`} />
                  <div className="db-bar db-bar--cyan" style={{ height: `${d.requests}%` }} title={`Requests: ${d.requests}`} />
                  <div className="db-bar db-bar--green" style={{ height: `${d.approvals}%` }} title={`Approvals: ${d.approvals}`} />
                </div>
                <span className="db-bar-label">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Resources (donut) */}
        <div className="glass-card db-panel">
          <div className="db-panel-header">
            <h3>Top Resources Accessed</h3>
          </div>
          <div className="db-donut-wrap">
            <div className="db-donut">
              <svg viewBox="0 0 36 36" className="db-donut-svg">
                <circle className="db-donut-bg" cx="18" cy="18" r="15.91549430918954" />
                {/* Projects 68 % */}
                <circle className="db-donut-seg" cx="18" cy="18" r="15.91549430918954"
                  stroke="var(--color-purple)" strokeDasharray="68 32" strokeDashoffset="25" />
                {/* Documents 18 % */}
                <circle className="db-donut-seg" cx="18" cy="18" r="15.91549430918954"
                  stroke="var(--color-cyan)" strokeDasharray="18 82" strokeDashoffset="57" />
                {/* Reports 9 % */}
                <circle className="db-donut-seg" cx="18" cy="18" r="15.91549430918954"
                  stroke="var(--color-warning)" strokeDasharray="9 91" strokeDashoffset="39" />
                {/* Settings 5 % */}
                <circle className="db-donut-seg" cx="18" cy="18" r="15.91549430918954"
                  stroke="var(--color-success)" strokeDasharray="5 95" strokeDashoffset="30" />
              </svg>
              <div className="db-donut-center">
                <span className="db-donut-total">100%</span>
                <span className="db-donut-label">Total</span>
              </div>
            </div>
            <ul className="db-donut-legend">
              <li><span className="db-legend-sq" style={{ background: 'var(--color-purple)' }} /> Projects <b>68%</b></li>
              <li><span className="db-legend-sq" style={{ background: 'var(--color-cyan)' }} /> Documents <b>18%</b></li>
              <li><span className="db-legend-sq" style={{ background: 'var(--color-warning)' }} /> Reports <b>9%</b></li>
              <li><span className="db-legend-sq" style={{ background: 'var(--color-success)' }} /> Settings <b>5%</b></li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom row ── */}
      <div className="db-grid-2">
        {/* Recent Activity */}
        <div className="glass-card db-panel">
          <div className="db-panel-header">
            <h3>Recent Activity</h3>
            <span className="db-panel-badge">Today</span>
          </div>
          <ul className="db-activity-list">
            {[
              { text: 'John D. logged in from New York', time: '2 min ago', status: 'success' },
              { text: 'Access request #1042 submitted', time: '15 min ago', status: 'request' },
              { text: 'Role "Editor" permissions updated', time: '1 hr ago', status: 'update' },
              { text: 'Failed login attempt — IP 192.168.1.45', time: '2 hr ago', status: 'failed' },
              { text: 'New user Sarah M. registered', time: '3 hr ago', status: 'success' },
              { text: 'Access request #1038 approved', time: '4 hr ago', status: 'success' },
            ].map((e, i) => (
              <li key={i} className="db-activity-item">
                <span className={`db-status-badge db-status--${e.status}`}>
                  {e.status.charAt(0).toUpperCase() + e.status.slice(1)}
                </span>
                <span className="db-activity-text">{e.text}</span>
                <span className="db-activity-time">{e.time}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Access Requests Status */}
        <div className="glass-card db-panel">
          <div className="db-panel-header">
            <h3>Access Requests Status</h3>
            <span className="db-panel-badge">Total: 78</span>
          </div>
          <div className="db-req-status-wrap">
            {[
              { label: 'Approved', count: 45, accent: 'success', pct: 58 },
              { label: 'Pending', count: 23, accent: 'warning', pct: 29 },
              { label: 'Rejected', count: 10, accent: 'danger', pct: 13 },
            ].map((r) => (
              <div key={r.label} className="db-req-row">
                <div className="db-req-label">
                  <span className={`db-req-dot db-req-dot--${r.accent}`} />
                  {r.label}
                </div>
                <div className="db-req-bar-track">
                  <div className={`db-req-bar-fill db-req-bar--${r.accent}`} style={{ width: `${r.pct}%` }} />
                </div>
                <span className="db-req-count">{r.count}</span>
              </div>
            ))}
          </div>
          <div className="db-req-summary">
            <div className="db-req-summary-item">
              <span className="db-req-summary-val" style={{ color: 'var(--color-success)' }}>45</span>
              <span>Approved</span>
            </div>
            <div className="db-req-summary-divider" />
            <div className="db-req-summary-item">
              <span className="db-req-summary-val" style={{ color: 'var(--color-warning)' }}>23</span>
              <span>Pending</span>
            </div>
            <div className="db-req-summary-divider" />
            <div className="db-req-summary-item">
              <span className="db-req-summary-val" style={{ color: 'var(--color-danger)' }}>10</span>
              <span>Rejected</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════
   USER DASHBOARD
   ═══════════════════════════════════════════════════════ */
function UserDashboard({ user, permissions }) {
  const displayName = user?.name || 'User';

  return (
    <>
      {/* ── Header ── */}
      <div className="db-header">
        <div>
          <h1 className="db-title glow-text-purple">Welcome back, {displayName}! 👋</h1>
          <p className="db-subtitle">Here's your access overview.</p>
        </div>
        <span className="db-date-badge glass-card">{today}</span>
      </div>

      {/* ── Stats ── */}
      <div className="db-stats-row">
        <StatCard accent="purple" icon={iconRequests} label="My Requests" value="12" delta="All time" />
        <StatCard accent="success" icon={iconApprovals} label="Approved" value="8" delta="66.7% approval rate" />
        <StatCard accent="warning" icon={iconClock} label="Pending" value="3" delta="Awaiting review" />
        <StatCard accent="danger" icon={iconRejected} label="Rejected" value="1" delta="" />
      </div>

      {/* ── Panels ── */}
      <div className="db-grid-2">
        {/* Recent Activity */}
        <div className="glass-card db-panel">
          <div className="db-panel-header">
            <h3>My Recent Activity</h3>
          </div>
          <ul className="db-activity-list">
            {[
              { text: 'You submitted access request #1042', time: '15 min ago', status: 'request' },
              { text: 'Request #1038 was approved', time: '4 hr ago', status: 'success' },
              { text: 'Password changed successfully', time: 'Yesterday', status: 'update' },
              { text: 'Request #1025 was rejected', time: '3 days ago', status: 'failed' },
            ].map((e, i) => (
              <li key={i} className="db-activity-item">
                <span className={`db-status-badge db-status--${e.status}`}>
                  {e.status.charAt(0).toUpperCase() + e.status.slice(1)}
                </span>
                <span className="db-activity-text">{e.text}</span>
                <span className="db-activity-time">{e.time}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Permissions */}
        <div className="glass-card db-panel">
          <div className="db-panel-header">
            <h3>My Permissions</h3>
          </div>
          {permissions.length > 0 ? (
            <ul className="db-perm-list">
              {permissions.map((p) => (
                <li key={p} className="db-perm-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  {p}
                </li>
              ))}
            </ul>
          ) : (
            <p className="db-empty-text">No permissions assigned yet.</p>
          )}
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="glass-card db-panel db-quick-actions">
        <div className="db-panel-header">
          <h3>Quick Actions</h3>
        </div>
        <div className="db-actions-row">
          <Link to="/request" className="glass-btn-primary" style={{ textDecoration: 'none' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Access Request
          </Link>
          <Link to="/audit" className="db-btn-outline" style={{ textDecoration: 'none' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            View Audit Log
          </Link>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════
   STAT CARD
   ═══════════════════════════════════════════════════════ */
function StatCard({ accent, icon, label, value, delta }) {
  return (
    <div className={`glass-card db-stat db-stat--${accent}`}>
      <div className="db-stat-top">
        <div className={`db-stat-icon db-stat-icon--${accent}`} dangerouslySetInnerHTML={{ __html: icon }} />
        <span className="db-stat-label">{label}</span>
      </div>
      <div className="db-stat-value">{value}</div>
      {delta && <div className="db-stat-delta">{delta}</div>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   SVG ICONS (inline strings for dangerouslySetInnerHTML)
   ═══════════════════════════════════════════════════════ */
const iconUsers = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
const iconSessions = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;
const iconRequests = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
const iconApprovals = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
const iconAlerts = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
const iconClock = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const iconRejected = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;

/* ═══════════════════════════════════════════════════════
   SCOPED DASHBOARD CSS
   ═══════════════════════════════════════════════════════ */
const dashboardCSS = `
/* ── Root ── */
.db-root {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 4px 0 48px;
  animation: db-fadeIn .45s ease-out;
}
@keyframes db-fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ── Header ── */
.db-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
}
.db-title {
  font-family: var(--font-title);
  font-size: 28px;
  font-weight: 800;
  margin: 0;
}
.db-subtitle {
  color: var(--color-text-muted);
  font-size: 15px;
  margin-top: 6px;
}
.db-header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.db-date-badge {
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-muted);
  border-radius: 10px;
  white-space: nowrap;
}
.db-export-btn {
  padding: 10px 20px !important;
  font-size: 13px !important;
}

/* ── Stats Row ── */
.db-stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
  gap: 16px;
}
.db-stat {
  padding: 22px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  position: relative;
  overflow: hidden;
}
.db-stat::after {
  content: '';
  position: absolute;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  filter: blur(60px);
  opacity: .12;
  right: -30px;
  bottom: -30px;
  pointer-events: none;
}
.db-stat--purple::after { background: var(--color-purple); }
.db-stat--cyan::after   { background: var(--color-cyan); }
.db-stat--warning::after { background: var(--color-warning); }
.db-stat--success::after { background: var(--color-success); }
.db-stat--danger::after  { background: var(--color-danger); }

.db-stat-top {
  display: flex;
  align-items: center;
  gap: 10px;
}
.db-stat-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.db-stat-icon--purple  { background: rgba(124,58,237,.12); color: var(--color-purple); border: 1px solid rgba(124,58,237,.2); }
.db-stat-icon--cyan    { background: rgba(6,182,212,.12);  color: var(--color-cyan);   border: 1px solid rgba(6,182,212,.2); }
.db-stat-icon--warning { background: rgba(245,158,11,.12); color: var(--color-warning); border: 1px solid rgba(245,158,11,.2); }
.db-stat-icon--success { background: rgba(16,185,129,.12); color: var(--color-success); border: 1px solid rgba(16,185,129,.2); }
.db-stat-icon--danger  { background: rgba(239,68,68,.12);  color: var(--color-danger);  border: 1px solid rgba(239,68,68,.2); }

.db-stat-label {
  font-size: 13px;
  color: var(--color-text-muted);
  font-weight: 500;
}
.db-stat-value {
  font-family: var(--font-title);
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -.5px;
}
.db-stat-delta {
  font-size: 12px;
  color: var(--color-text-dim);
  font-weight: 500;
}

/* ── Panels & Grid ── */
.db-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
@media (max-width: 900px) {
  .db-grid-2 { grid-template-columns: 1fr; }
}
.db-panel {
  padding: 24px;
}
.db-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.db-panel-header h3 {
  font-family: var(--font-title);
  font-size: 17px;
  font-weight: 700;
  margin: 0;
}
.db-panel-badge {
  font-size: 11px;
  font-weight: 600;
  color: var(--color-text-dim);
  background: rgba(255,255,255,.04);
  border: 1px solid rgba(255,255,255,.06);
  padding: 4px 10px;
  border-radius: 6px;
}

/* ── Bar Chart ── */
.db-chart-legend {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 12px;
  color: var(--color-text-muted);
  margin-bottom: 16px;
}
.db-legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 4px;
}
.db-bar-chart {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 170px;
  gap: 6px;
  padding-top: 8px;
  border-bottom: 1px solid rgba(255,255,255,.05);
}
.db-bar-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  height: 100%;
}
.db-bars {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  flex: 1;
  width: 100%;
}
.db-bar {
  flex: 1;
  border-radius: 4px 4px 0 0;
  min-height: 4px;
  transition: height .6s cubic-bezier(.4,0,.2,1);
}
.db-bar--purple { background: linear-gradient(180deg, var(--color-purple), rgba(124,58,237,.4)); }
.db-bar--cyan   { background: linear-gradient(180deg, var(--color-cyan),   rgba(6,182,212,.4)); }
.db-bar--green  { background: linear-gradient(180deg, var(--color-success),rgba(16,185,129,.4)); }
.db-bar-label {
  font-size: 11px;
  color: var(--color-text-dim);
  font-weight: 500;
}

/* ── Donut Chart ── */
.db-donut-wrap {
  display: flex;
  align-items: center;
  gap: 32px;
  justify-content: center;
}
.db-donut {
  position: relative;
  width: 160px;
  height: 160px;
  flex-shrink: 0;
}
.db-donut-svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}
.db-donut-bg {
  fill: none;
  stroke: rgba(255,255,255,.04);
  stroke-width: 3;
}
.db-donut-seg {
  fill: none;
  stroke-width: 3;
  stroke-linecap: round;
  transition: stroke-dasharray .8s ease;
}
.db-donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.db-donut-total {
  font-family: var(--font-title);
  font-size: 22px;
  font-weight: 800;
}
.db-donut-label {
  font-size: 11px;
  color: var(--color-text-dim);
}
.db-donut-legend {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 13px;
  color: var(--color-text-muted);
}
.db-donut-legend b {
  margin-left: 6px;
  color: var(--color-text-main);
}
.db-legend-sq {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-right: 8px;
}

/* ── Activity List ── */
.db-activity-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0;
}
.db-activity-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(255,255,255,.04);
}
.db-activity-item:last-child { border-bottom: none; }
.db-activity-text {
  flex: 1;
  font-size: 13px;
  color: var(--color-text-muted);
}
.db-activity-time {
  font-size: 11px;
  color: var(--color-text-dim);
  white-space: nowrap;
}
.db-status-badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .5px;
  padding: 3px 8px;
  border-radius: 5px;
  white-space: nowrap;
}
.db-status--success { background: rgba(16,185,129,.12); color: var(--color-success); }
.db-status--request { background: rgba(124,58,237,.12);  color: var(--color-purple); }
.db-status--update  { background: rgba(6,182,212,.12);   color: var(--color-cyan); }
.db-status--failed  { background: rgba(239,68,68,.12);   color: var(--color-danger); }

/* ── Access Requests Status ── */
.db-req-status-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.db-req-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.db-req-label {
  width: 90px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--color-text-muted);
  flex-shrink: 0;
}
.db-req-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.db-req-dot--success { background: var(--color-success); }
.db-req-dot--warning { background: var(--color-warning); }
.db-req-dot--danger  { background: var(--color-danger); }

.db-req-bar-track {
  flex: 1;
  height: 8px;
  background: rgba(255,255,255,.04);
  border-radius: 4px;
  overflow: hidden;
}
.db-req-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width .7s ease;
}
.db-req-bar--success { background: linear-gradient(90deg, var(--color-success), rgba(16,185,129,.5)); }
.db-req-bar--warning { background: linear-gradient(90deg, var(--color-warning), rgba(245,158,11,.5)); }
.db-req-bar--danger  { background: linear-gradient(90deg, var(--color-danger),  rgba(239,68,68,.5)); }
.db-req-count {
  font-family: var(--font-title);
  font-weight: 700;
  font-size: 14px;
  width: 30px;
  text-align: right;
}
.db-req-summary {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 24px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(255,255,255,.05);
}
.db-req-summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--color-text-dim);
}
.db-req-summary-val {
  font-family: var(--font-title);
  font-size: 24px;
  font-weight: 800;
}
.db-req-summary-divider {
  width: 1px;
  height: 40px;
  background: rgba(255,255,255,.07);
}

/* ── User: Permissions List ── */
.db-perm-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0;
}
.db-perm-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 0;
  font-size: 13px;
  color: var(--color-text-muted);
  border-bottom: 1px solid rgba(255,255,255,.04);
}
.db-perm-item:last-child { border-bottom: none; }
.db-empty-text {
  color: var(--color-text-dim);
  font-size: 14px;
  text-align: center;
  padding: 24px 0;
}

/* ── User: Quick Actions ── */
.db-quick-actions { }
.db-actions-row {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}
.db-btn-outline {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 8px;
  font-family: var(--font-title);
  font-weight: 600;
  font-size: 15px;
  color: var(--color-text-main);
  background: rgba(255,255,255,.03);
  border: 1px solid var(--border-glass);
  cursor: pointer;
  transition: var(--transition-fast);
}
.db-btn-outline:hover {
  border-color: var(--color-purple);
  background: rgba(124,58,237,.06);
  transform: translateY(-2px);
}
`;
