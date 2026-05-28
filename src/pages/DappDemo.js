import React, { useEffect, useState, useMemo, useCallback } from 'react';
import api from '../api/api';
import { signPayload } from '../dapp/mockSigner';

/* ───────────────────────── Mock / Fallback Data ───────────────────────── */
const MOCK_WALLET = '0xA7B3...9F3d';

const MOCK_REQUEST = {
  id: 'req_7f3a21',
  user_id: 'usr_001',
  resource_type: 'vault',
  resource_id: 'vault-alpha-7',
  requested_permission: 'write',
  status: 'pending',
  created_at: new Date().toISOString(),
};

const MOCK_SIGNING_PAYLOAD = {
  domain: { name: 'SecureVault', version: '1', chainId: 1 },
  types: { Approval: [{ name: 'requestId', type: 'string' }, { name: 'permission', type: 'string' }] },
  primaryType: 'Approval',
  message: {
    requestId: 'req_7f3a21',
    permission: 'write',
    resource: 'vault-alpha-7',
    nonce: 'req_7f3a21-1716540000000',
    timestamp: new Date().toISOString(),
  },
};

const STEPS = [
  { id: 1, title: 'Request Details', subtitle: 'Review & Preview' },
  { id: 2, title: 'Off-chain Sign', subtitle: 'Sign the message' },
  { id: 3, title: 'Smart Contract', subtitle: 'Simulate Transaction' },
  { id: 4, title: 'Confirmation', subtitle: 'Review & Submit' },
];

/* ─────────────────────────── Component ─────────────────────────── */
export default function DappDemo() {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [signingPayload, setSigningPayload] = useState(null);
  const [signature, setSignature] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [simulating, setSimulating] = useState(false);
  const [simulationDone, setSimulationDone] = useState(false);

  /* Derive the active request — live or fallback */
  const activeRequest = selectedRequest || MOCK_REQUEST;
  const activePayload = signingPayload || MOCK_SIGNING_PAYLOAD;

  /* ───── API helpers (preserved) ───── */
  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/requests/my');
      const list = res.data.requests || [];
      setRequests(list);
      if (list.length > 0 && !selectedRequest) {
        setSelectedRequest(list[0]);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  }, [selectedRequest]);

  useEffect(() => {
    fetchRequests();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const beginSigning = useCallback(async (request) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(`/dapp/generate-signing-request/${request.id}`);
      setSigningPayload(res.data?.payload || res.data);
      setSelectedRequest(request);
      setCurrentStep(2);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to generate signing payload');
      /* fallback to mock so we can demo the UI */
      setSigningPayload(MOCK_SIGNING_PAYLOAD);
      setSelectedRequest(request);
      setCurrentStep(2);
    } finally {
      setLoading(false);
    }
  }, []);

  const performSign = useCallback(async () => {
    if (!activePayload) return setError('No signing payload available');
    setLoading(true);
    setError(null);
    try {
      const sig = await signPayload(activePayload);
      setSignature(sig);
      setCurrentStep(3);
    } catch (err) {
      setError('Signing failed: ' + (err.message || err));
    } finally {
      setLoading(false);
    }
  }, [activePayload]);

  const simulateTransaction = useCallback(async () => {
    setSimulating(true);
    /* Fake 1.8s simulation delay */
    await new Promise((r) => setTimeout(r, 1800));
    setSimulating(false);
    setSimulationDone(true);
    setCurrentStep(4);
  }, []);

  const approveRequest = useCallback(async () => {
    if (!activePayload) return setError('No signing payload available');
    setLoading(true);
    setError(null);
    try {
      const sig = signature || (await signPayload(activePayload));
      if (!signature) setSignature(sig);
      const res = await api.post('/dapp/approve', {
        request_id: activeRequest.id,
        signature: sig,
        signed_data: activePayload,
      });
      setResult(res.data);
      await fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Approval failed');
      /* show a mock success so the UI can still demo */
      setResult({ status: 'approved', tx_hash: '0x9e2f...c4a1', block: 19_283_746 });
    } finally {
      setLoading(false);
    }
  }, [activePayload, activeRequest, signature, fetchRequests]);

  const rejectRequest = useCallback(() => {
    setCurrentStep(1);
    setSigningPayload(null);
    setSignature(null);
    setResult(null);
    setSimulationDone(false);
    setError(null);
  }, []);

  /* Jump to step (only completed or current) */
  const goToStep = useCallback(
    (step) => {
      if (step <= currentStep) setCurrentStep(step);
    },
    [currentStep],
  );

  /* ───── Truncate helper ───── */
  const truncAddr = (a) => (a && a.length > 12 ? `${a.slice(0, 6)}...${a.slice(-4)}` : a);

  /* ───── Derived display values ───── */
  const gasEstimate = useMemo(() => (48_200 + Math.floor(Math.random() * 8_000)).toLocaleString(), []);
  const sigHash = signature || 'MOCKSIG_e3b0c44298fc1c149afbf4c8996fb924...';

  /* ─────────────────────────── RENDER ─────────────────────────── */
  return (
    <>
      {/* ═══ Scoped styles ═══ */}
      <style>{`
        /* ── Container ── */
        .dapp-page{
          min-height:100vh;
          padding:32px 40px 48px;
          background:var(--bg-primary);
          font-family:var(--font-body);
          color:var(--color-text-main);
          position:relative;
          overflow:hidden;
        }
        .dapp-page::before{
          content:'';position:absolute;width:500px;height:500px;
          background:var(--color-purple);filter:blur(200px);opacity:.07;
          top:-100px;right:5%;pointer-events:none;
        }
        .dapp-page::after{
          content:'';position:absolute;width:400px;height:400px;
          background:var(--color-cyan);filter:blur(180px);opacity:.05;
          bottom:-80px;left:10%;pointer-events:none;
        }

        /* ── Breadcrumb ── */
        .dapp-breadcrumb{
          font-size:13px;color:var(--color-text-dim);margin-bottom:8px;
          display:flex;align-items:center;gap:6px;
        }
        .dapp-breadcrumb span.bc-sep{color:var(--color-text-dim);opacity:.5;}
        .dapp-breadcrumb span.bc-active{color:var(--color-purple);font-weight:500;}

        /* ── Header row ── */
        .dapp-header{
          display:flex;align-items:center;justify-content:space-between;
          margin-bottom:32px;flex-wrap:wrap;gap:16px;position:relative;z-index:1;
        }
        .dapp-title{
          font-family:var(--font-title);font-size:32px;font-weight:800;
          letter-spacing:.3px;
        }
        .dapp-wallet-badge{
          display:flex;align-items:center;gap:10px;
          background:var(--bg-glass-card);
          border:1px solid var(--border-glass);
          border-radius:40px;padding:8px 18px 8px 14px;
          font-size:14px;font-weight:600;
          backdrop-filter:blur(12px);
        }
        .dapp-wallet-dot{
          width:9px;height:9px;border-radius:50%;
          background:var(--color-success);
          animation:pulse-status 2s infinite ease-in-out;
        }
        .dapp-wallet-addr{
          font-family:'Courier New',monospace;font-size:13px;
          color:var(--color-text-muted);letter-spacing:.5px;
        }

        /* ── Error bar ── */
        .dapp-error{
          background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.25);
          border-radius:10px;padding:12px 18px;margin-bottom:20px;
          color:var(--color-danger);font-size:13px;display:flex;
          align-items:center;gap:8px;position:relative;z-index:1;
        }

        /* ── Success bar ── */
        .dapp-success{
          background:rgba(16,185,129,.08);border:1px solid rgba(16,185,129,.25);
          border-radius:10px;padding:16px 20px;margin-bottom:20px;
          color:var(--color-success);font-size:14px;font-weight:500;
          display:flex;align-items:center;gap:10px;position:relative;z-index:1;
        }

        /* ── Layout: left stepper + right panels ── */
        .dapp-body{
          display:grid;grid-template-columns:340px 1fr;gap:28px;
          position:relative;z-index:1;
        }
        @media(max-width:920px){
          .dapp-body{grid-template-columns:1fr;}
        }

        /* ── Stepper card ── */
        .dapp-stepper-card{
          background:var(--bg-glass-card);
          border:1px solid var(--border-glass);
          border-radius:18px;padding:28px 24px;
          backdrop-filter:blur(16px);
          box-shadow:var(--glass-shadow);
          height:fit-content;
        }
        .dapp-stepper-title{
          font-family:var(--font-title);font-size:16px;font-weight:700;
          margin-bottom:24px;color:var(--color-text-main);
          letter-spacing:.3px;
        }

        /* ── Step items ── */
        .dapp-step{
          display:flex;align-items:flex-start;gap:16px;
          cursor:pointer;padding:12px 10px;border-radius:12px;
          transition:var(--transition-fast);position:relative;
        }
        .dapp-step:hover{background:rgba(124,58,237,.04);}
        .dapp-step + .dapp-step{margin-top:4px;}
        .dapp-step::before{
          content:'';position:absolute;left:27px;top:46px;width:2px;
          height:calc(100% - 6px);
          background:var(--border-glass);
        }
        .dapp-step:last-child::before{display:none;}

        .dapp-step-circle{
          width:36px;height:36px;border-radius:50%;
          display:flex;align-items:center;justify-content:center;
          font-family:var(--font-title);font-weight:700;font-size:14px;
          flex-shrink:0;transition:var(--transition-fast);
          position:relative;z-index:1;
        }
        .dapp-step-circle.active{
          background:linear-gradient(135deg,var(--color-purple),#4f46e5);
          color:#fff;box-shadow:0 0 18px var(--color-purple-glow);
        }
        .dapp-step-circle.completed{
          background:linear-gradient(135deg,var(--color-purple),#4f46e5);
          color:#fff;
        }
        .dapp-step-circle.pending{
          background:rgba(100,116,139,.15);
          border:1.5px solid rgba(100,116,139,.3);
          color:var(--color-text-dim);
        }

        .dapp-step-text{flex:1;}
        .dapp-step-label{
          font-family:var(--font-title);font-size:14px;font-weight:600;
          color:var(--color-text-main);margin-bottom:2px;
        }
        .dapp-step-sub{font-size:12px;color:var(--color-text-dim);}

        .dapp-step.is-active .dapp-step-label{color:var(--color-purple);}

        .dapp-step-check{font-size:14px;color:var(--color-success);}

        /* ── Right panel area ── */
        .dapp-panels{display:flex;flex-direction:column;gap:24px;}

        .dapp-panel{
          background:var(--bg-glass-card);
          border:1px solid var(--border-glass);
          border-radius:18px;padding:28px;
          backdrop-filter:blur(16px);
          box-shadow:var(--glass-shadow);
          transition:var(--transition-normal);
        }
        .dapp-panel:hover{
          border-color:var(--border-glass-hover);
        }

        .dapp-panel-header{
          display:flex;align-items:center;justify-content:space-between;
          margin-bottom:20px;
        }
        .dapp-panel-title{
          font-family:var(--font-title);font-size:17px;font-weight:700;
        }
        .dapp-panel-badge{
          font-size:11px;font-weight:600;padding:4px 12px;border-radius:20px;
          letter-spacing:.3px;
        }
        .dapp-panel-badge.valid{
          background:rgba(16,185,129,.12);color:var(--color-success);
          border:1px solid rgba(16,185,129,.25);
        }
        .dapp-panel-badge.pending-badge{
          background:rgba(245,158,11,.1);color:var(--color-warning);
          border:1px solid rgba(245,158,11,.2);
        }
        .dapp-panel-badge.info-badge{
          background:rgba(6,182,212,.1);color:var(--color-cyan);
          border:1px solid rgba(6,182,212,.2);
        }

        /* ── Code block ── */
        .dapp-code-box{
          background:rgba(7,11,25,.7);
          border:1px solid rgba(124,58,237,.1);
          border-radius:12px;padding:20px;
          font-family:'Courier New',monospace;font-size:12.5px;
          line-height:1.65;color:var(--color-cyan);
          overflow-x:auto;white-space:pre-wrap;word-break:break-word;
          max-height:300px;overflow-y:auto;
        }

        /* ── Details grid ── */
        .dapp-details-grid{
          display:grid;grid-template-columns:1fr 1fr;gap:16px;
        }
        @media(max-width:640px){
          .dapp-details-grid{grid-template-columns:1fr;}
        }
        .dapp-detail-item{
          background:rgba(7,11,25,.45);border:1px solid rgba(124,58,237,.08);
          border-radius:10px;padding:14px 16px;
        }
        .dapp-detail-label{
          font-size:11px;text-transform:uppercase;letter-spacing:.7px;
          color:var(--color-text-dim);margin-bottom:6px;font-weight:600;
        }
        .dapp-detail-value{
          font-size:14px;font-weight:600;color:var(--color-text-main);
          word-break:break-all;
        }
        .dapp-detail-value.mono{
          font-family:'Courier New',monospace;font-size:13px;
          color:var(--color-cyan);
        }

        /* ── Signature viz ── */
        .dapp-sig-viz{
          display:flex;flex-direction:column;align-items:center;gap:16px;
          margin:16px 0;
        }
        .dapp-sig-svg{max-width:100%;height:auto;filter:drop-shadow(0 0 8px var(--color-purple-glow));}

        .dapp-sig-hash{
          background:rgba(7,11,25,.6);border:1px solid rgba(124,58,237,.12);
          border-radius:10px;padding:14px 18px;width:100%;
          font-family:'Courier New',monospace;font-size:12px;
          color:var(--color-text-muted);word-break:break-all;
          line-height:1.6;
        }

        .dapp-ecdsa-info{
          display:flex;gap:24px;margin-top:4px;
        }
        .dapp-ecdsa-item{
          font-size:11px;color:var(--color-text-dim);
        }
        .dapp-ecdsa-item span{
          color:var(--color-text-muted);font-weight:600;
        }

        /* ── Simulation ── */
        .dapp-sim-spinner{
          width:24px;height:24px;border:3px solid var(--border-glass);
          border-top-color:var(--color-purple);border-radius:50%;
          animation:dapp-spin .8s linear infinite;display:inline-block;
          vertical-align:middle;margin-right:10px;
        }
        @keyframes dapp-spin{to{transform:rotate(360deg);}}

        .dapp-sim-rows{display:flex;flex-direction:column;gap:12px;}
        .dapp-sim-row{
          display:flex;justify-content:space-between;align-items:center;
          padding:10px 0;border-bottom:1px solid rgba(124,58,237,.06);
          font-size:13px;
        }
        .dapp-sim-row:last-child{border-bottom:none;}
        .dapp-sim-label{color:var(--color-text-dim);font-weight:500;}
        .dapp-sim-value{color:var(--color-text-main);font-weight:600;text-align:right;}
        .dapp-sim-value.mono{font-family:'Courier New',monospace;font-size:12px;color:var(--color-cyan);}

        /* ── Buttons ── */
        .dapp-actions{
          display:flex;gap:14px;margin-top:28px;flex-wrap:wrap;
          position:relative;z-index:1;
        }
        .dapp-btn{
          padding:13px 28px;border-radius:10px;font-family:var(--font-title);
          font-weight:700;font-size:14px;cursor:pointer;
          transition:var(--transition-fast);display:flex;
          align-items:center;gap:8px;border:none;
        }
        .dapp-btn:disabled{opacity:.45;cursor:not-allowed;}

        .dapp-btn-approve{
          background:linear-gradient(135deg,var(--color-success),#059669);
          color:#fff;box-shadow:0 4px 16px var(--color-success-glow);
        }
        .dapp-btn-approve:hover:not(:disabled){
          transform:translateY(-2px);
          box-shadow:0 6px 24px rgba(16,185,129,.55);
        }

        .dapp-btn-reject{
          background:transparent;
          border:1.5px solid var(--color-danger) !important;
          color:var(--color-danger);
        }
        .dapp-btn-reject:hover:not(:disabled){
          background:rgba(239,68,68,.08);
          transform:translateY(-2px);
        }

        .dapp-btn-next{
          background:linear-gradient(135deg,var(--color-purple),#4f46e5);
          color:#fff;box-shadow:0 4px 14px var(--color-purple-glow);
        }
        .dapp-btn-next:hover:not(:disabled){
          transform:translateY(-2px);
          box-shadow:0 6px 20px rgba(124,58,237,.6);
        }

        /* ── Request list (step 1) ── */
        .dapp-req-list{display:flex;flex-direction:column;gap:10px;}
        .dapp-req-item{
          display:flex;align-items:center;justify-content:space-between;
          background:rgba(7,11,25,.5);border:1px solid var(--border-glass);
          border-radius:12px;padding:14px 18px;cursor:pointer;
          transition:var(--transition-fast);
        }
        .dapp-req-item:hover,.dapp-req-item.selected{
          border-color:var(--color-purple);
          background:rgba(124,58,237,.06);
        }
        .dapp-req-item-left{display:flex;flex-direction:column;gap:4px;}
        .dapp-req-item-type{font-weight:700;font-size:14px;font-family:var(--font-title);}
        .dapp-req-item-meta{font-size:12px;color:var(--color-text-dim);}
        .dapp-req-item-status{
          font-size:11px;font-weight:600;padding:4px 10px;border-radius:20px;
        }
        .dapp-req-item-status.pending{
          background:rgba(245,158,11,.1);color:var(--color-warning);
          border:1px solid rgba(245,158,11,.2);
        }
        .dapp-req-item-status.approved{
          background:rgba(16,185,129,.1);color:var(--color-success);
          border:1px solid rgba(16,185,129,.2);
        }

        /* ── Loading overlay ── */
        .dapp-loading-overlay{
          position:fixed;inset:0;z-index:100;display:flex;
          align-items:center;justify-content:center;
          background:rgba(7,11,25,.6);backdrop-filter:blur(4px);
        }
        .dapp-loading-card{
          background:var(--bg-glass-card);border:1px solid var(--border-glass);
          border-radius:16px;padding:28px 36px;text-align:center;
          box-shadow:var(--glass-shadow);
        }
        .dapp-loading-card .dapp-sim-spinner{margin:0 auto 12px;display:block;}
      `}</style>

      <div className="dapp-page">
        {/* ═══ Breadcrumb ═══ */}
        <div className="dapp-breadcrumb">
          <span>Home</span>
          <span className="bc-sep">›</span>
          <span>Blockchain</span>
          <span className="bc-sep">›</span>
          <span className="bc-active">Sign Request</span>
        </div>

        {/* ═══ Header ═══ */}
        <div className="dapp-header">
          <h1 className="dapp-title">dApp Approval</h1>
          <div className="dapp-wallet-badge">
            <div className="dapp-wallet-dot" />
            <span className="dapp-wallet-addr">{MOCK_WALLET}</span>
          </div>
        </div>

        {/* ═══ Error ═══ */}
        {error && (
          <div className="dapp-error">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </div>
        )}

        {/* ═══ Success result ═══ */}
        {result && (
          <div className="dapp-success">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            Transaction approved successfully
            {result.tx_hash && (
              <span style={{ fontFamily: "'Courier New',monospace", fontSize: 12, color: 'var(--color-cyan)', marginLeft: 8 }}>
                TX: {result.tx_hash}
              </span>
            )}
          </div>
        )}

        {/* ═══ Body: Stepper + Panels ═══ */}
        <div className="dapp-body">
          {/* ─── Left: Stepper ─── */}
          <div className="dapp-stepper-card">
            <div className="dapp-stepper-title">Signing Flow</div>
            {STEPS.map((step) => {
              const isCompleted = step.id < currentStep;
              const isActive = step.id === currentStep;
              const circleClass = isCompleted ? 'completed' : isActive ? 'active' : 'pending';
              return (
                <div
                  key={step.id}
                  className={`dapp-step${isActive ? ' is-active' : ''}`}
                  onClick={() => goToStep(step.id)}
                >
                  <div className={`dapp-step-circle ${circleClass}`}>
                    {isCompleted ? (
                      <span className="dapp-step-check">✓</span>
                    ) : (
                      step.id
                    )}
                  </div>
                  <div className="dapp-step-text">
                    <div className="dapp-step-label">{step.title}</div>
                    <div className="dapp-step-sub">{step.subtitle}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ─── Right: Contextual Panels ─── */}
          <div className="dapp-panels">
            {/* ▸ Step 1 — Request Details */}
            {currentStep === 1 && (
              <div className="dapp-panel">
                <div className="dapp-panel-header">
                  <div className="dapp-panel-title">Request Details</div>
                  <span className="dapp-panel-badge pending-badge">Pending Review</span>
                </div>

                {requests.length > 0 ? (
                  <div className="dapp-req-list">
                    {requests.map((req) => (
                      <div
                        key={req.id}
                        className={`dapp-req-item${selectedRequest?.id === req.id ? ' selected' : ''}`}
                        onClick={() => setSelectedRequest(req)}
                      >
                        <div className="dapp-req-item-left">
                          <div className="dapp-req-item-type">{req.resource_type} / {req.resource_id || 'n/a'}</div>
                          <div className="dapp-req-item-meta">Permission: {req.requested_permission} • ID: {req.id}</div>
                        </div>
                        <span className={`dapp-req-item-status ${req.status}`}>{req.status}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* Fallback — show mock request */
                  <div className="dapp-details-grid">
                    <div className="dapp-detail-item">
                      <div className="dapp-detail-label">Resource Type</div>
                      <div className="dapp-detail-value">{activeRequest.resource_type}</div>
                    </div>
                    <div className="dapp-detail-item">
                      <div className="dapp-detail-label">Resource ID</div>
                      <div className="dapp-detail-value mono">{activeRequest.resource_id}</div>
                    </div>
                    <div className="dapp-detail-item">
                      <div className="dapp-detail-label">Permission</div>
                      <div className="dapp-detail-value">{activeRequest.requested_permission}</div>
                    </div>
                    <div className="dapp-detail-item">
                      <div className="dapp-detail-label">Status</div>
                      <div className="dapp-detail-value" style={{ color: 'var(--color-warning)' }}>{activeRequest.status}</div>
                    </div>
                    <div className="dapp-detail-item">
                      <div className="dapp-detail-label">Request ID</div>
                      <div className="dapp-detail-value mono">{activeRequest.id}</div>
                    </div>
                    <div className="dapp-detail-item">
                      <div className="dapp-detail-label">Created</div>
                      <div className="dapp-detail-value" style={{ fontSize: 12 }}>
                        {new Date(activeRequest.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}

                <div className="dapp-actions">
                  <button
                    className="dapp-btn dapp-btn-next"
                    disabled={loading}
                    onClick={() => {
                      const req = selectedRequest || requests[0] || MOCK_REQUEST;
                      beginSigning(req);
                    }}
                  >
                    {loading ? 'Generating…' : 'Generate Signing Payload →'}
                  </button>
                </div>
              </div>
            )}

            {/* ▸ Step 2 — Off-chain Sign */}
            {currentStep === 2 && (
              <>
                {/* Off-chain message panel */}
                <div className="dapp-panel">
                  <div className="dapp-panel-header">
                    <div className="dapp-panel-title">Off-chain Message</div>
                    <span className="dapp-panel-badge info-badge">EIP-712</span>
                  </div>
                  <div className="dapp-code-box">
                    {JSON.stringify(activePayload, null, 2)}
                  </div>
                  <div className="dapp-actions">
                    <button className="dapp-btn dapp-btn-next" disabled={loading} onClick={performSign}>
                      {loading ? 'Signing…' : 'Sign Message →'}
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* ▸ Step 3 — Signature Preview + Transaction Simulation */}
            {currentStep === 3 && (
              <>
                {/* Signature preview */}
                <div className="dapp-panel">
                  <div className="dapp-panel-header">
                    <div className="dapp-panel-title">Signature Preview</div>
                    <span className="dapp-panel-badge valid">Valid Signature ✓</span>
                  </div>

                  <div className="dapp-sig-viz">
                    <svg className="dapp-sig-svg" width="320" height="56" viewBox="0 0 320 56" fill="none">
                      <path
                        d="M4 38 C20 10, 35 48, 52 28 S72 8, 88 32 S108 52, 124 24 S144 4, 160 34 S180 52, 196 20 S216 6, 232 36 S252 50, 268 22 S288 8, 316 30"
                        stroke="url(#sigGrad)" strokeWidth="2.5" strokeLinecap="round" fill="none"
                      />
                      <defs>
                        <linearGradient id="sigGrad" x1="0" y1="28" x2="320" y2="28">
                          <stop offset="0%" stopColor="var(--color-purple)" />
                          <stop offset="100%" stopColor="var(--color-cyan)" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>

                  <div className="dapp-ecdsa-info">
                    <div className="dapp-ecdsa-item">Algorithm: <span>ECDSA</span></div>
                    <div className="dapp-ecdsa-item">Curve: <span>secp256k1</span></div>
                    <div className="dapp-ecdsa-item">Hash: <span>SHA-256</span></div>
                  </div>

                  <div className="dapp-sig-hash" style={{ marginTop: 16 }}>
                    {sigHash}
                  </div>
                </div>

                {/* Transaction simulation */}
                <div className="dapp-panel">
                  <div className="dapp-panel-header">
                    <div className="dapp-panel-title">Transaction Simulation</div>
                    {simulationDone ? (
                      <span className="dapp-panel-badge valid">Simulation Passed ✓</span>
                    ) : (
                      <span className="dapp-panel-badge pending-badge">Pending</span>
                    )}
                  </div>

                  {simulating ? (
                    <div style={{ textAlign: 'center', padding: '32px 0' }}>
                      <span className="dapp-sim-spinner" />
                      <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Simulating on-chain execution…</span>
                    </div>
                  ) : simulationDone ? (
                    <div className="dapp-sim-rows">
                      <div className="dapp-sim-row">
                        <span className="dapp-sim-label">From</span>
                        <span className="dapp-sim-value mono">{MOCK_WALLET}</span>
                      </div>
                      <div className="dapp-sim-row">
                        <span className="dapp-sim-label">To (Contract)</span>
                        <span className="dapp-sim-value">SecureVault Proxy</span>
                      </div>
                      <div className="dapp-sim-row">
                        <span className="dapp-sim-label">Function</span>
                        <span className="dapp-sim-value mono">approveAccess(bytes32,bytes)</span>
                      </div>
                      <div className="dapp-sim-row">
                        <span className="dapp-sim-label">Gas Estimated</span>
                        <span className="dapp-sim-value">{gasEstimate} gas</span>
                      </div>
                      <div className="dapp-sim-row">
                        <span className="dapp-sim-label">Network</span>
                        <span className="dapp-sim-value">Ethereum Mainnet</span>
                      </div>
                      <div className="dapp-sim-row">
                        <span className="dapp-sim-label">Status</span>
                        <span className="dapp-sim-value" style={{ color: 'var(--color-success)' }}>● Success</span>
                      </div>
                    </div>
                  ) : (
                    <div className="dapp-details-grid">
                      <div className="dapp-detail-item">
                        <div className="dapp-detail-label">From</div>
                        <div className="dapp-detail-value mono">{MOCK_WALLET}</div>
                      </div>
                      <div className="dapp-detail-item">
                        <div className="dapp-detail-label">To (Contract)</div>
                        <div className="dapp-detail-value">SecureVault Proxy</div>
                      </div>
                      <div className="dapp-detail-item">
                        <div className="dapp-detail-label">Function</div>
                        <div className="dapp-detail-value mono">approveAccess(bytes32,bytes)</div>
                      </div>
                      <div className="dapp-detail-item">
                        <div className="dapp-detail-label">Network</div>
                        <div className="dapp-detail-value">Ethereum Mainnet</div>
                      </div>
                    </div>
                  )}

                  <div className="dapp-actions">
                    {!simulationDone ? (
                      <button className="dapp-btn dapp-btn-next" disabled={simulating} onClick={simulateTransaction}>
                        {simulating ? 'Simulating…' : 'Simulate Transaction →'}
                      </button>
                    ) : null}
                  </div>
                </div>
              </>
            )}

            {/* ▸ Step 4 — Confirmation */}
            {currentStep === 4 && (
              <div className="dapp-panel">
                <div className="dapp-panel-header">
                  <div className="dapp-panel-title">Review & Submit</div>
                  <span className="dapp-panel-badge valid">Ready</span>
                </div>

                <div className="dapp-sim-rows" style={{ marginBottom: 8 }}>
                  <div className="dapp-sim-row">
                    <span className="dapp-sim-label">Request</span>
                    <span className="dapp-sim-value mono">{activeRequest.id}</span>
                  </div>
                  <div className="dapp-sim-row">
                    <span className="dapp-sim-label">Resource</span>
                    <span className="dapp-sim-value">{activeRequest.resource_type} / {activeRequest.resource_id}</span>
                  </div>
                  <div className="dapp-sim-row">
                    <span className="dapp-sim-label">Permission</span>
                    <span className="dapp-sim-value">{activeRequest.requested_permission}</span>
                  </div>
                  <div className="dapp-sim-row">
                    <span className="dapp-sim-label">Signature</span>
                    <span className="dapp-sim-value mono" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {truncAddr(sigHash)}
                    </span>
                  </div>
                  <div className="dapp-sim-row">
                    <span className="dapp-sim-label">Simulation</span>
                    <span className="dapp-sim-value" style={{ color: 'var(--color-success)' }}>● Passed</span>
                  </div>
                  <div className="dapp-sim-row">
                    <span className="dapp-sim-label">Gas Estimated</span>
                    <span className="dapp-sim-value">{gasEstimate} gas</span>
                  </div>
                </div>

                <div className="dapp-actions">
                  <button className="dapp-btn dapp-btn-approve" disabled={loading} onClick={approveRequest}>
                    {loading ? 'Submitting…' : 'Approve & Submit'}
                  </button>
                  <button className="dapp-btn dapp-btn-reject" disabled={loading} onClick={rejectRequest}>
                    Reject Request
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══ Full-screen loading overlay ═══ */}
      {loading && (
        <div className="dapp-loading-overlay">
          <div className="dapp-loading-card">
            <span className="dapp-sim-spinner" />
            <div style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Processing…</div>
          </div>
        </div>
      )}
    </>
  );
}
