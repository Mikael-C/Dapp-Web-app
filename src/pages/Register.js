import React, { useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure } from '../store/slices/authSlice';
import api from '../api/api';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((s) => s.auth.loading);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState(null);

  /* Password strength: 0 = empty, 1 = weak, 2 = medium, 3 = strong */
  const passwordStrength = useMemo(() => {
    if (!password) return 0;
    if (password.length < 6) return 1;
    if (password.length < 10) return 2;
    return 3;
  }, [password]);

  const strengthLabel = ['', 'Weak', 'Medium', 'Strong'][passwordStrength];
  const strengthColor = ['transparent', '#ef4444', '#f59e0b', '#22c55e'][passwordStrength];

  const submit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());
    setError(null);

    if (password !== passwordConfirmation) {
      const msg = 'Passwords do not match';
      setError(msg);
      dispatch(loginFailure(msg));
      return;
    }

    if (!agreedToTerms) {
      const msg = 'You must agree to the Terms of Service';
      setError(msg);
      dispatch(loginFailure(msg));
      return;
    }

    try {
      const res = await api.post('/auth/register', {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      const { token, user } = res.data;
      dispatch(loginSuccess({ token, user }));
      navigate('/dashboard');
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors ||
        err.message ||
        'Registration failed';
      const msg = typeof message === 'string' ? message : JSON.stringify(message);
      setError(msg);
      dispatch(loginFailure(msg));
    }
  };

  /* Reusable eye-toggle SVGs */
  const EyeOff = (
    <svg style={{ width: 18, height: 18 }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
  const EyeOn = (
    <svg style={{ width: 18, height: 18 }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

  return (
    <div className="auth-split-container">
      {/* ───── Left Pane – Branding & Illustration ───── */}
      <div className="auth-left-brand">
        <div className="brand-header">
          <svg className="brand-header-logo" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 2Z" fill="#7C3AED" fillOpacity="0.2" stroke="#7C3AED" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M12 6V18" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round"/>
            <path d="M9 12H15" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <div>
            <div className="brand-title">MARS</div>
            <div className="brand-subtitle">Access &amp; Resource Management System</div>
          </div>
        </div>

        <div className="brand-middle-content">
          <h1 className="brand-tagline-h1">
            Secure. Manage. Control.
            <span className="brand-tagline-gradient">All in One Platform</span>
          </h1>
          <p className="brand-desc">
            A centralized system for managing user access, roles, permissions, and critical resources with enterprise grade security.
          </p>

          <div className="feature-list">
            <div className="feature-item">
              <div className="feature-icon-container">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <div>
                <div className="feature-text-title">Role Based Access</div>
                <div className="feature-text-desc">Granular control over who can access what.</div>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon-container">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </div>
              <div>
                <div className="feature-text-title">Enterprise Security</div>
                <div className="feature-text-desc">JWT authentication, rate limiting, and audit logs.</div>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon-container">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="20" x2="18" y2="10"></line>
                  <line x1="12" y1="20" x2="12" y2="4"></line>
                  <line x1="6" y1="20" x2="6" y2="14"></line>
                </svg>
              </div>
              <div>
                <div className="feature-text-title">Real-time Monitoring</div>
                <div className="feature-text-desc">Track activity, detect threats, and stay informed.</div>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Glowing Shield */}
        <div className="auth-shield-container">
          <svg className="auth-shield-svg" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M100 20L40 45V100C40 145 70 183 100 195C130 183 160 145 160 100V45L100 20Z" fill="url(#shieldBgR)" stroke="url(#shieldBorderR)" strokeWidth="3" strokeLinejoin="round"/>
            <path d="M100 35L52 55V98C52 134 76 166 100 176C124 166 148 134 148 98V55L100 35Z" stroke="#7C3AED" strokeWidth="1" strokeOpacity="0.4" strokeDasharray="4 4"/>
            <g filter="url(#padlockGlowR)">
              <rect x="82" y="98" width="36" height="28" rx="6" fill="#7C3AED" fillOpacity="0.8"/>
              <path d="M89 98V86C89 79.92 93.92 75 100 75C106.08 75 111 79.92 111 86V98" stroke="#06B6D4" strokeWidth="4" strokeLinecap="round"/>
              <circle cx="100" cy="110" r="3" fill="#06B6D4"/>
              <path d="M100 113V118" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round"/>
            </g>
            <defs>
              <linearGradient id="shieldBgR" x1="100" y1="20" x2="100" y2="195" gradientUnits="userSpaceOnUse">
                <stop stopColor="#0B1129" stopOpacity="0.8"/>
                <stop offset="1" stopColor="#1E1E38" stopOpacity="0.2"/>
              </linearGradient>
              <linearGradient id="shieldBorderR" x1="40" y1="20" x2="160" y2="195" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7C3AED"/>
                <stop offset="0.5" stopColor="#312E81"/>
                <stop offset="1" stopColor="#06B6D4"/>
              </linearGradient>
              <filter id="padlockGlowR" x="70" y="60" width="60" height="80" filterUnits="userSpaceOnUse">
                <feGaussianBlur stdDeviation="5" result="blur"/>
                <feComposite in="SourceGraphic" in2="blur" operator="over"/>
              </filter>
            </defs>
          </svg>
        </div>

        <div style={{ fontSize: 12, color: 'var(--color-text-dim)' }}>
          © 2026 MARS System. All rights reserved.
        </div>
      </div>

      {/* ───── Right Pane – Registration Card ───── */}
      <div className="auth-right-creds">
        <div className="auth-glass-card">
          <h2 className="auth-card-title">Create Account</h2>
          <p className="auth-card-subtitle">Join MARS to get started</p>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px 16px', borderRadius: 8, color: 'var(--color-danger)', fontSize: 13, marginBottom: 20 }}>
              {error}
            </div>
          )}

          <form onSubmit={submit} className="auth-form">
            {/* Full Name */}
            <div className="auth-input-group">
              <label className="auth-input-label">Full Name</label>
              <div className="auth-input-wrapper">
                <svg className="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <input
                  type="text"
                  className="glass-input auth-input-field"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Email Address */}
            <div className="auth-input-group">
              <label className="auth-input-label">Email Address</label>
              <div className="auth-input-wrapper">
                <svg className="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <input
                  type="email"
                  className="glass-input auth-input-field"
                  placeholder="admin@mars.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="auth-input-group">
              <label className="auth-input-label">Password</label>
              <div className="auth-input-wrapper">
                <svg className="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="glass-input auth-input-field"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? EyeOff : EyeOn}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {password && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                    {[1, 2, 3].map((level) => (
                      <div
                        key={level}
                        style={{
                          flex: 1,
                          height: 4,
                          borderRadius: 2,
                          background: passwordStrength >= level ? strengthColor : 'rgba(255,255,255,0.08)',
                          transition: 'background 0.3s ease',
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, color: strengthColor, fontWeight: 500 }}>
                    {strengthLabel}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="auth-input-group">
              <label className="auth-input-label">Confirm Password</label>
              <div className="auth-input-wrapper">
                <svg className="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="glass-input auth-input-field"
                  placeholder="••••••••••••"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? EyeOff : EyeOn}
                </button>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="auth-extras" style={{ justifyContent: 'flex-start' }}>
              <label className="auth-checkbox-label">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                />
                <span>
                  I agree to the{' '}
                  <a href="#terms" className="auth-link">Terms of Service</a>
                  {' '}and{' '}
                  <a href="#privacy" className="auth-link">Privacy Policy</a>
                </span>
              </label>
            </div>

            <button type="submit" className="glass-btn-primary auth-btn-submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-divider">or continue with</div>

          <div className="auth-sso-container">
            <button type="button" className="auth-sso-btn">
              {/* Google Icon */}
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
              Google
            </button>
            <button type="button" className="auth-sso-btn">
              {/* Microsoft Icon */}
              <svg viewBox="0 0 23 23" xmlns="http://www.w3.org/2000/svg">
                <rect x="0" y="0" width="11" height="11" fill="#F25022"/>
                <rect x="12" y="0" width="11" height="11" fill="#7FBA00"/>
                <rect x="0" y="12" width="11" height="11" fill="#00A4EF"/>
                <rect x="12" y="12" width="11" height="11" fill="#FFB900"/>
              </svg>
              Microsoft
            </button>
          </div>

          <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13, color: 'var(--color-text-muted)' }}>
            Already have an account? <Link to="/login" className="auth-link">Sign In</Link>
          </div>
        </div>

        {/* Live operational status bar */}
        <div className="auth-status-bar">
          <span className="auth-status-dot"></span>
          <span>System Status: <b style={{ color: 'white' }}>All Systems Operational</b></span>
        </div>
      </div>
    </div>
  );
}
