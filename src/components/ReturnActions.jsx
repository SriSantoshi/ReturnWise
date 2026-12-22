import { useState } from 'react';
import { Modal } from './ui';
import { useStore } from '../hooks/useStore';
import { returnState } from '../utils/status';

/** The user starts a return. Everything after that is tracked automatically. */
export default function ReturnActions({ p }) {
  const { run } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const state = returnState(p);
  if (state === 'expired' || state === 'refunded') return null;
  const apply = async (message) => { setBusy(true); await run((s) => s.requestReturn(p.id), message); setBusy(false); setConfirm(false); };

  if (state !== 'eligible') return <span className="auto-track"><i />Tracked automatically</span>;
  return (
    <>
      <button className="btn primary sm" onClick={() => setConfirm(true)}>Log return request</button>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Log return request">
        <p>First request the return with {p.retailer}. ReturnWise only records it here and does not contact the retailer.</p>
        <div className="form-actions">
          <button className="btn ghost" onClick={() => setConfirm(false)}>Cancel</button>
          <button className="btn primary" disabled={busy} onClick={() => apply('Return request logged')}>I’ve requested it</button>
        </div>
      </Modal>
    </>
  );
}
