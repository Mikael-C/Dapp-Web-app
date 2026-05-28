import React, { useMemo, useState } from 'react';
import api from '../api/api';
import { signPayload } from '../dapp/mockSigner';

const RESOURCE_TYPE_OPTIONS = [
  { value: 'document', label: 'Document' },
  { value: 'report', label: 'Report' },
  { value: 'server', label: 'Server' },
];

const PERMISSION_OPTIONS = [
  { value: 'view', label: 'view' },
  { value: 'edit', label: 'edit' },
  { value: 'admin', label: 'admin' },
];

function safeStringify(v) {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return String(v);
  }
}

export default function AccessRequestWizard() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    resource_type: '',
    resource_id: '',
    requested_permission: '',
    reason: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [createdRequest, setCreatedRequest] = useState(null);
  const [signingPayload, setSigningPayload] = useState(null);
  const [signature, setSignature] = useState(null);
  const [approvalResult, setApprovalResult] = useState(null);

  const canContinueStep0 = Boolean(form.resource_type && form.requested_permission);
  const canSubmit = canContinueStep0 && !submitting;

  const resetFlow = () => {
    setStep(0);
    setSubmitting(false);
    setError(null);
    setCreatedRequest(null);
    setSigningPayload(null);
    setSignature(null);
    setApprovalResult(null);
  };

  const next = () => setStep((s) => Math.min(3, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  const submitRequest = async () => {
    setSubmitting(true);
    setError(null);

    try {
      if (!canContinueStep0) {
        setError('Please select a resource type and permission.');
        return;
      }

      const payload = {
        resource_type: form.resource_type,
        resource_id: form.resource_id,
        requested_permission: form.requested_permission,
        reason: form.reason,
        metadata: { source: 'wizard' },
      };

      const response = await api.post('/requests', payload);
      const req = response?.data?.request;
      const reqId = req?.id;

      if (!req || !reqId) {
        throw new Error('Unexpected server response: missing created request id');
      }

      setCreatedRequest(req);

      const signingResponse = await api.post(`/dapp/generate-signing-request/${reqId}`);
      const payloadFromServer = signingResponse?.data?.signing_payload;

      if (!payloadFromServer) {
        throw new Error('Unexpected server response: missing signing payload');
      }

      setSigningPayload(payloadFromServer);
      setSignature(null);
      setApprovalResult(null);
      next();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Request failed');
    } finally {
      setSubmitting(false);
    }
  };

  const completeSigning = async () => {
    setSubmitting(true);
    setError(null);

    try {
      if (!createdRequest?.id) {
        setError('Created request is missing. Please go back and submit again.');
        return;
      }
      if (!signingPayload) {
        setError('Signing payload is not available');
        return;
      }

      const sig = await signPayload(signingPayload);
      setSignature(sig);

      const response = await api.post('/dapp/approve', {
        request_id: createdRequest.id,
        signature: sig,
        signed_data: signingPayload,
      });

      setApprovalResult(response?.data || null);
      next();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Signing failed');
    } finally {
      setSubmitting(false);
    }
  };

  const breadcrumb = useMemo(() => {
    return {
      title: 'Access Request',
      subtitle: 'Submit a request and complete off-chain signing',
    };
  }, []);

  const stepMeta = useMemo(
    () => [
      { title: 'Request Details', subtitle: 'Select resource & permission', status: 'pending' },
      { title: 'Submit Request', subtitle: 'Generate signing payload', status: 'pending' },
      { title: 'Sign & Approve', subtitle: 'Off-chain signature + approval', status: 'pending' },
      { title: 'Complete', subtitle: 'Request finished', status: 'done' },
    ],
    [],
  );

  return (
    <>
      <style>{styles}</style>

      <div className="ar-page">
        <div className="ar-glow ar-glow--purple" />
        <div className="ar-glow ar-glow--cyan" />

        <nav className="ar-breadcrumb" aria-label="Breadcrumb">
          <span className="ar-bc-item">Home</span>
          <span className="ar-bc-sep">›</span>
          <span className="ar-bc-item">Access</span>
          <span className="ar-bc-sep">›</span>
          <span className="ar-bc-current">Access Request</span>
        </nav>

        <header className="ar-header">
          <div>
            <h1 className="ar-title">{breadcrumb.title}</h1>
            <p className="ar-subtitle">{breadcrumb.subtitle}</p>
          </div>

          <div className="ar-header-badges">
            <span className="ar-badge ar-badge--purple">MARS</span>
            <span className={`ar-badge ${step === 3 ? 'ar-badge--success' : 'ar-badge--info'}`}>
              {step === 3 ? 'Completed' : `Step ${step + 1} / 4`}
            </span>
          </div>
        </header>

        {error && (
          <div className="ar-error" role="alert">
            <span className="ar-error-icon">!</span>
            <span>{error}</span>
          </div>
        )}

        <div className="ar-body">
          {/* Stepper */}
          <aside className="ar-stepper" aria-label="Wizard steps">
            <div className="ar-stepper-title">Wizard Flow</div>

            {stepMeta.map((s, idx) => {
              const isCompleted = idx < step;
              const isActive = idx === step;

              const badge = isCompleted ? '✓' : idx + 1;
              return (
                <button
                  key={s.title}
                  type="button"
                  className={`ar-step ${isActive ? 'is-active' : ''} ${isCompleted ? 'is-completed' : ''}`}
                  onClick={() => {
                    // allow clicking only for already completed steps or current step
                    if (idx <= step) setStep(idx);
                  }}
                  disabled={idx > step}
                >
                  <span className="ar-step-circle">{badge}</span>
                  <span className="ar-step-text">
                    <span className="ar-step-label">{s.title}</span>
                    <span className="ar-step-sub">{s.subtitle}</span>
                  </span>
                </button>
              );
            })}

            <div className="ar-stepper-footer">
              <button type="button" className="ar-btn ar-btn--ghost" onClick={resetFlow} disabled={submitting}>
                Reset
              </button>
            </div>
          </aside>

          {/* Panels */}
          <main className="ar-panels">
            {step === 0 && (
              <section className="ar-panel">
                <div className="ar-panel-header">
                  <div className="ar-panel-title">Request Details</div>
                  <span className="ar-panel-badge ar-panel-badge--pending">Draft</span>
                </div>

                <div className="ar-form-grid">
                  <label className="ar-field">
                    <span className="ar-label">Resource Type</span>
                    <select
                      value={form.resource_type}
                      onChange={(e) => setForm({ ...form, resource_type: e.target.value })}
                      disabled={submitting}
                      className="ar-input"
                    >
                      <option value="">Select resource type</option>
                      {RESOURCE_TYPE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="ar-field">
                    <span className="ar-label">Resource ID</span>
                    <input
                      value={form.resource_id}
                      onChange={(e) => setForm({ ...form, resource_id: e.target.value })}
                      placeholder="resource-123"
                      disabled={submitting}
                      className="ar-input"
                    />
                  </label>

                  <label className="ar-field">
                    <span className="ar-label">Requested Permission</span>
                    <select
                      value={form.requested_permission}
                      onChange={(e) => setForm({ ...form, requested_permission: e.target.value })}
                      disabled={submitting}
                      className="ar-input"
                    >
                      <option value="">Select permission</option>
                      {PERMISSION_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="ar-field" style={{ gridColumn: '1 / -1' }}>
                    <span className="ar-label">Reason</span>
                    <textarea
                      value={form.reason}
                      onChange={(e) => setForm({ ...form, reason: e.target.value })}
                      rows={4}
                      placeholder="Why do you need this access?"
                      disabled={submitting}
                      className="ar-textarea"
                    />
                  </label>
                </div>

                <div className="ar-code-preview">
                  <div className="ar-code-preview-title">Preview payload</div>
                  <pre className="ar-code">{safeStringify({ ...form, metadata: { source: 'wizard' } })}</pre>
                </div>

                <div className="ar-actions">
                  <button type="button" className="ar-btn ar-btn--primary" onClick={submitRequest} disabled={!canSubmit}>
                    {submitting ? 'Submitting…' : 'Continue →'}
                  </button>
                </div>
              </section>
            )}

            {step === 1 && (
              <section className="ar-panel">
                <div className="ar-panel-header">
                  <div className="ar-panel-title">Submit Request</div>
                  <span className="ar-panel-badge ar-panel-badge--pending">Review</span>
                </div>

                <div className="ar-summary-grid">
                  <div className="ar-summary-item">
                    <div className="ar-summary-label">Resource</div>
                    <div className="ar-summary-value">
                      {form.resource_type || '—'} / {form.resource_id || '—'}
                    </div>
                  </div>
                  <div className="ar-summary-item">
                    <div className="ar-summary-label">Permission</div>
                    <div className="ar-summary-value">{form.requested_permission || '—'}</div>
                  </div>
                  <div className="ar-summary-item" style={{ gridColumn: '1 / -1' }}>
                    <div className="ar-summary-label">Reason</div>
                    <div className="ar-summary-value ar-summary-value--muted">
                      {form.reason?.trim() ? form.reason : '—'}
                    </div>
                  </div>
                </div>

                <div className="ar-actions">
                  <button type="button" className="ar-btn ar-btn--ghost" onClick={back} disabled={submitting}>
                    ← Back
                  </button>
                  <button type="button" className="ar-btn ar-btn--primary" onClick={submitRequest} disabled={submitting}>
                    {submitting ? 'Generating…' : 'Submit Request →'}
                  </button>
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="ar-panel">
                <div className="ar-panel-header">
                  <div className="ar-panel-title">Off-chain Signing Payload</div>
                  <span className="ar-panel-badge ar-panel-badge--info">EIP-ready</span>
                </div>

                <div className="ar-code-preview" style={{ marginTop: 8 }}>
                  <div className="ar-code-preview-title">Signing payload</div>
                  <pre className="ar-code">{safeStringify(signingPayload)}</pre>
                </div>

                <div className="ar-actions">
                  <button type="button" className="ar-btn ar-btn--ghost" onClick={back} disabled={submitting}>
                    ← Back
                  </button>
                  <button type="button" className="ar-btn ar-btn--primary" onClick={completeSigning} disabled={submitting}>
                    {submitting ? 'Signing & Approving…' : 'Sign & Approve →'}
                  </button>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="ar-panel">
                <div className="ar-panel-header">
                  <div className="ar-panel-title">Request Complete</div>
                  <span className="ar-panel-badge ar-panel-badge--success">Done</span>
                </div>

                <div className="ar-success-box">
                  <div className="ar-success-title">Access request submitted</div>
                  <div className="ar-success-sub">Mock dApp approval was executed and signature captured.</div>
                </div>

                <div className="ar-success-grid">
                  <div className="ar-success-item">
                    <div className="ar-summary-label">Request ID</div>
                    <div className="ar-summary-value ar-summary-value--mono">{createdRequest?.id || '—'}</div>
                  </div>
                  <div className="ar-success-item">
                    <div className="ar-summary-label">Signature</div>
                    <div className="ar-summary-value ar-summary-value--mono" style={{ wordBreak: 'break-all' }}>
                      {signature || '—'}
                    </div>
                  </div>
                  <div className="ar-success-item" style={{ gridColumn: '1 / -1' }}>
                    <div className="ar-summary-label">Approval result</div>
                    <pre className="ar-code" style={{ marginTop: 10 }}>{safeStringify(approvalResult?.contract_interaction || approvalResult)}</pre>
                  </div>
                </div>

                <div className="ar-actions">
                  <button type="button" className="ar-btn ar-btn--primary" onClick={resetFlow} disabled={submitting}>
                    Create another request
                  </button>
                </div>
              </section>
            )}
          </main>
        </div>

        {submitting && (
          <div className="ar-loading-overlay" aria-live="polite" aria-busy="true">
            <div className="ar-loading-card">
              <span className="ar-spinner" />
              <div className="ar-loading-text">Processing…</div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

const styles = `
/* ===== AccessRequestWizard (scoped) ===== */
.ar-page{
  min-height:100vh;
  padding:32px 40px 48px;
  background:var(--bg-primary);
  font-family:var(--font-body);
  color:var(--color-text-main);
  position:relative;
  overflow:hidden;
}
.ar-glow{ position:absolute; border-radius:50%; pointer-events:none; filter:blur(160px); z-index:0; }
.ar-glow--purple{ width:420px; height:420px; background:var(--color-purple); opacity:.08; top:-80px; right:6%; }
.ar-glow--cyan{ width:360px; height:360px; background:var(--color-cyan); opacity:.05; bottom:-90px; left:8%; }

.ar-breadcrumb{
  position:relative; z-index:1;
  display:flex; align-items:center; gap:8px;
  font-size:13px; color:var(--color-text-dim);
  margin-bottom:14px;
}
.ar-bc-sep{ opacity:.55; }
.ar-bc-current{ color:var(--color-text-muted); font-weight:600; }

.ar-header{
  position:relative; z-index:1;
  display:flex; justify-content:space-between; align-items:flex-start;
  flex-wrap:wrap; gap:16px; margin-bottom:26px;
}
.ar-title{ font-family:var(--font-title); font-size:32px; font-weight:800; letter-spacing:.2px; }
.ar-subtitle{ color:var(--color-text-dim); font-size:14px; margin-top:6px; }
.ar-header-badges{ display:flex; gap:10px; flex-wrap:wrap; align-items:center; }

.ar-badge{
  padding:6px 12px;
  font-size:12px; font-weight:700;
  border-radius:999px;
  border:1px solid var(--border-glass);
  background:rgba(255,255,255,.03);
  color:var(--color-text-muted);
}
.ar-badge--purple{ border-color:rgba(124,58,237,.35); color:var(--color-purple); background:rgba(124,58,237,.08); box-shadow:0 0 14px rgba(124,58,237,.15); }
.ar-badge--info{ border-color:rgba(6,182,212,.25); color:var(--color-cyan); background:rgba(6,182,212,.06); }
.ar-badge--success{ border-color:rgba(16,185,129,.25); color:var(--color-success); background:rgba(16,185,129,.06); }

.ar-error{
  position:relative; z-index:1;
  display:flex; align-items:center; gap:10px;
  background:rgba(239,68,68,.08);
  border:1px solid rgba(239,68,68,.25);
  color:var(--color-danger);
  padding:12px 16px;
  border-radius:12px;
  margin-bottom:18px;
}
.ar-error-icon{ font-weight:900; width:22px; height:22px; display:flex; align-items:center; justify-content:center; border-radius:6px; background:rgba(239,68,68,.14); }

.ar-body{
  position:relative; z-index:1;
  display:grid;
  grid-template-columns:320px 1fr;
  gap:26px;
  align-items:start;
}
@media(max-width:980px){ .ar-body{ grid-template-columns:1fr; } }

.ar-stepper{
  background:var(--bg-glass-card);
  border:1px solid var(--border-glass);
  border-radius:18px;
  padding:22px 18px;
  box-shadow:var(--glass-shadow);
  backdrop-filter:blur(16px);
}
.ar-stepper-title{
  font-family:var(--font-title);
  font-weight:800;
  font-size:16px;
  margin-bottom:14px;
}
.ar-step{
  width:100%;
  display:flex; align-items:flex-start; gap:12px;
  background:transparent;
  border:1px solid transparent;
  border-radius:14px;
  padding:12px 12px;
  cursor:pointer;
  text-align:left;
  transition:var(--transition-fast);
  color:var(--color-text-muted);
}
.ar-step:hover{
  border-color:rgba(124,58,237,.25);
  background:rgba(124,58,237,.05);
}
.ar-step:disabled{ opacity:.45; cursor:not-allowed; }
.ar-step.is-active{
  border-color:rgba(124,58,237,.55);
  background:rgba(124,58,237,.10);
  box-shadow:0 0 18px rgba(124,58,237,.12);
  color:var(--color-text-main);
}
.ar-step-circle{
  width:36px; height:36px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  font-family:var(--font-title); font-weight:900;
  flex-shrink:0;
  background:rgba(100,116,139,.14);
  border:1.5px solid rgba(100,116,139,.28);
  color:var(--color-text-dim);
}
.ar-step.is-active .ar-step-circle{
  background:linear-gradient(135deg,var(--color-purple),#4f46e5);
  border-color:transparent;
  color:#fff;
}
.ar-step-text{ display:flex; flex-direction:column; gap:2px; }
.ar-step-label{ font-family:var(--font-title); font-weight:800; font-size:14px; color:inherit; }
.ar-step-sub{ font-size:12px; color:var(--color-text-dim); }
.ar-step.is-active .ar-step-sub{ color:var(--color-text-dim); }

.ar-stepper-footer{ margin-top:16px; padding-top:16px; border-top:1px solid rgba(255,255,255,.06); }

.ar-panels{ display:flex; flex-direction:column; gap:16px; }
.ar-panel{
  background:var(--bg-glass-card);
  border:1px solid var(--border-glass);
  border-radius:18px;
  padding:26px;
  box-shadow:var(--glass-shadow);
  backdrop-filter:blur(16px);
}

.ar-panel-header{ display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:18px; flex-wrap:wrap; }
.ar-panel-title{ font-family:var(--font-title); font-size:17px; font-weight:800; }
.ar-panel-badge{
  padding:5px 12px;
  border-radius:999px;
  font-size:11px; font-weight:800;
  border:1px solid var(--border-glass);
  background:rgba(255,255,255,.03);
  color:var(--color-text-muted);
}
.ar-panel-badge--pending{ border-color:rgba(245,158,11,.25); color:var(--color-warning); background:rgba(245,158,11,.08); }
.ar-panel-badge--info{ border-color:rgba(6,182,212,.22); color:var(--color-cyan); background:rgba(6,182,212,.06); }
.ar-panel-badge--success{ border-color:rgba(16,185,129,.22); color:var(--color-success); background:rgba(16,185,129,.07); }

.ar-form-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:14px;
}
@media(max-width:740px){ .ar-form-grid{ grid-template-columns:1fr; } }

.ar-field{ display:flex; flex-direction:column; gap:8px; }
.ar-label{ font-size:12px; font-weight:800; color:var(--color-text-dim); text-transform:uppercase; letter-spacing:.6px; }
.ar-input, .ar-textarea{
  background:rgba(7,11,25,.45);
  border:1px solid var(--border-glass);
  border-radius:12px;
  color:var(--color-text-main);
  padding:10px 12px;
  outline:none;
  transition:var(--transition-fast);
  font-size:13px;
  font-family:var(--font-body);
}
.ar-input:focus, .ar-textarea:focus{ border-color:var(--color-purple); box-shadow:0 0 0 4px rgba(124,58,237,.12); }
.ar-textarea{ resize:vertical; min-height:108px; }

.ar-code-preview{ margin-top:18px; }
.ar-code-preview-title{ font-size:12px; font-weight:900; color:var(--color-text-dim); text-transform:uppercase; letter-spacing:.7px; margin-bottom:8px; }
.ar-code{
  margin:0;
  max-height:280px;
  overflow:auto;
  padding:16px;
  border-radius:14px;
  border:1px solid rgba(124,58,237,.14);
  background:rgba(7,11,25,.65);
  color:var(--color-cyan);
  font-size:12.5px;
  line-height:1.6;
  font-family:'Courier New','SF Mono','Fira Code',monospace;
  white-space:pre-wrap;
  word-break:break-word;
}

.ar-actions{ display:flex; gap:12px; align-items:center; justify-content:flex-end; margin-top:18px; flex-wrap:wrap; }

.ar-btn{
  height:42px;
  border-radius:12px;
  border:1px solid var(--border-glass);
  background:rgba(255,255,255,.03);
  color:var(--color-text-main);
  cursor:pointer;
  padding:0 16px;
  font-weight:900;
  letter-spacing:.1px;
  transition:var(--transition-fast);
  display:inline-flex; align-items:center; justify-content:center; gap:8px;
  font-family:var(--font-title);
}
.ar-btn:disabled{ opacity:.45; cursor:not-allowed; }
.ar-btn:hover:not(:disabled){ border-color:var(--border-glass-hover); background:rgba(255,255,255,.05); transform: translateY(-1px); }
.ar-btn--primary{ background:linear-gradient(135deg,var(--color-purple) 0%, #4f46e5 100%); border-color:rgba(124,58,237,.55); color:#fff; box-shadow:0 4px 14px var(--color-purple-glow); }
.ar-btn--primary:hover:not(:disabled){ box-shadow:0 6px 20px rgba(124,58,237,.6); }
.ar-btn--ghost{ background:transparent; border-color:rgba(255,255,255,.08); color:var(--color-text-muted); }
.ar-btn--ghost:hover:not(:disabled){ background:rgba(255,255,255,.04); }

.ar-summary-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:14px;
}
@media(max-width:740px){ .ar-summary-grid{ grid-template-columns:1fr; } }
.ar-summary-item{ background:rgba(7,11,25,.35); border:1px solid rgba(124,58,237,.10); border-radius:14px; padding:14px 16px; }
.ar-summary-label{ font-size:12px; font-weight:900; color:var(--color-text-dim); text-transform:uppercase; letter-spacing:.6px; margin-bottom:6px; }
.ar-summary-value{ font-size:14px; color:var(--color-text-main); font-weight:800; word-break:break-word; }
.ar-summary-value--muted{ color:var(--color-text-dim); font-weight:700; }
.ar-summary-value--mono{ font-family:'Courier New','SF Mono','Fira Code',monospace; color:var(--color-cyan); }

.ar-success-box{
  background:rgba(16,185,129,.08);
  border:1px solid rgba(16,185,129,.22);
  border-radius:16px;
  padding:16px 18px;
  margin-bottom:18px;
}
.ar-success-title{ font-family:var(--font-title); font-size:16px; font-weight:900; color:var(--color-success); margin-bottom:4px; }
.ar-success-sub{ color:var(--color-text-dim); font-size:13px; }

.ar-success-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:14px;
}
@media(max-width:740px){ .ar-success-grid{ grid-template-columns:1fr; } }
.ar-success-item{ background:rgba(7,11,25,.35); border:1px solid rgba(124,58,237,.10); border-radius:14px; padding:14px 16px; }

.ar-loading-overlay{
  position:fixed; inset:0; z-index:100;
  background:rgba(7,11,25,.6);
  backdrop-filter: blur(4px);
  display:flex; align-items:center; justify-content:center;
}
.ar-loading-card{ background:var(--bg-glass-card); border:1px solid var(--border-glass); border-radius:16px; padding:26px 30px; box-shadow:var(--glass-shadow); text-align:center; }
.ar-spinner{ width:28px; height:28px; border-radius:50%; border:3px solid var(--border-glass); border-top-color:var(--color-purple); display:inline-block; animation: ar-spin .8s linear infinite; }
@keyframes ar-spin{ to{ transform: rotate(360deg); } }
.ar-loading-text{ margin-top:10px; color:var(--color-text-muted); font-size:14px; font-weight:700; }
`;

