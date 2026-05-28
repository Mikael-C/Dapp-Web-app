import React from 'react';
import './App.css';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from './store/slices/authSlice';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AccessRequestWizard from './pages/AccessRequestWizard';
import AuditLog from './pages/AuditLog';
import DappDemo from './pages/DappDemo';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const { token, user } = useSelector((state) => state.auth);
  const isAdmin = user?.roles?.some((role) => role.name === 'admin');
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSignOut = () => {
    dispatch(logout());
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  // Format today's date
  const todayStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="app-container">
      {token && (
        <aside className="sidebar">
          <div className="sidebar-header">
            {/* Custom SVG Shield Logo */}
            <svg className="sidebar-logo animate-shield" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 2Z" fill="#7C3AED" fillOpacity="0.2" stroke="#7C3AED" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M12 6V18" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round"/>
              <path d="M9 12H15" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <div>
              <div className="sidebar-brand-name">MARS</div>
              <div className="sidebar-brand-sub">ARM SYSTEM</div>
            </div>
          </div>

          <div className="sidebar-menu">
            <Link to="/dashboard" className={`sidebar-link ${isActive('/dashboard') ? 'active' : ''}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="9"></rect>
                <rect x="14" y="3" width="7" height="5"></rect>
                <rect x="14" y="12" width="7" height="9"></rect>
                <rect x="3" y="16" width="7" height="5"></rect>
              </svg>
              Dashboard
            </Link>

            <div className="sidebar-link disabled">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              Users
            </div>

            <div className="sidebar-link disabled">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              Roles & Perms
            </div>

            <div className="sidebar-link disabled">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
                <polyline points="2 12 12 17 22 12"></polyline>
              </svg>
              Resources
            </div>

            <Link to="/request" className={`sidebar-link ${isActive('/request') ? 'active' : ''}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              Access Requests
            </Link>

            <Link to="/audit" className={`sidebar-link ${isActive('/audit') ? 'active' : ''}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              Audit Logs
            </Link>

            <Link to="/dapp" className={`sidebar-link ${isActive('/dapp') ? 'active' : ''}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
                <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path>
              </svg>
              Blockchain (dApp)
            </Link>

            <div className="sidebar-link disabled">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
              AI Risk Analysis
            </div>

            <div className="sidebar-link disabled">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
              Notifications
              <span className="sidebar-badge">8</span>
            </div>

            {isAdmin && (
              <Link to="/requests/pending" className={`sidebar-link ${isActive('/requests/pending') ? 'active' : ''}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                Pending Reviews
              </Link>
            )}

            <div className="sidebar-link disabled">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              Settings
            </div>
          </div>

          <div className="sidebar-profile">
            <div className="profile-avatar-container">
              <img 
                className="profile-avatar" 
                src={isAdmin ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop" : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"} 
                alt="Profile Avatar"
              />
              <span className="profile-status-dot"></span>
            </div>
            <div className="profile-details">
              <div className="profile-name">{user?.name || 'User'}</div>
              <div className="profile-role">{user?.roles?.[0]?.label || 'User'}</div>
            </div>
            <button className="btn-signout-icon" onClick={handleSignOut} title="Sign Out">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16 }}>
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
            </button>
          </div>
        </aside>
      )}

      <main className="main-wrapper">
        {token && (
          <header className="top-toolbar">
            <div className="toolbar-left">
              <div className="toolbar-search">
                <svg className="toolbar-search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input type="text" className="glass-input" placeholder="Search anything... [⌘K]" />
              </div>
            </div>
            <div className="toolbar-right">
              <span className="toolbar-date">{todayStr}</span>
              <button className="toolbar-btn" title="Toggle Mode">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
              </button>
              <button className="toolbar-btn" style={{ position: 'relative' }} title="Alerts">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <span style={{ position: 'absolute', top: 4, right: 4, width: 8, height: 8, background: 'var(--color-purple)', borderRadius: '50%' }}></span>
              </button>
            </div>
          </header>
        )}

        <div className="page-content-wrapper">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/request"
              element={
                <ProtectedRoute>
                  <AccessRequestWizard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dapp"
              element={
                <ProtectedRoute>
                  <DappDemo />
                </ProtectedRoute>
              }
            />
            <Route
              path="/audit"
              element={
                <ProtectedRoute>
                  <AuditLog />
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests/pending"
              element={
                <ProtectedRoute permission="approve_request">
                  <div className="glass-card" style={{ padding: 32 }}>
                    <h3 className="glow-text-purple" style={{ fontFamily: 'var(--font-title)', fontSize: 24, marginBottom: 12 }}>Pending Reviews</h3>
                    <p style={{ color: 'var(--color-text-muted)' }}>This admin area is gated by approve permission controls.</p>
                  </div>
                </ProtectedRoute>
              }
            />
            <Route path="/" element={
              <div className="glass-card" style={{ padding: 48, textAlign: 'center', maxWidth: 600, margin: '60px auto' }}>
                <h3 className="glow-text-purple" style={{ fontFamily: 'var(--font-title)', fontSize: 32, marginBottom: 16 }}>MARS System</h3>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>Welcome to the next generation Access & Resource Management platform.</p>
                <Link to={token ? "/dashboard" : "/login"} className="glass-btn-primary" style={{ display: 'inline-flex', textDecoration: 'none' }}>
                  {token ? "Go to Dashboard" : "Sign In to System"}
                </Link>
              </div>
            } />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default App;
