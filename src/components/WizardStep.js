import React from 'react';

export default function WizardStep({ title, children, onNext, onBack, nextLabel = 'Next', backLabel = 'Back', submitting }) {
  return (
    <div style={{ maxWidth: 720, margin: '24px auto', padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
      <h3>{title}</h3>
      <div style={{ margin: '12px 0' }}>{children}</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        {onBack && <button onClick={onBack}>{backLabel}</button>}
        {onNext && <button onClick={onNext} disabled={submitting}>{submitting ? 'Processing...' : nextLabel}</button>}
      </div>
    </div>
  );
}
