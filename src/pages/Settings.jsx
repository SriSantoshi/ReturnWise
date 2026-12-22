import { useEffect, useState } from 'react';
import { useStore } from '../hooks/useStore';
import { Field, Modal, PageHead } from '../components/ui';
import { isMock, purchaseService } from '../services/purchaseService';

export default function Settings() {
  const { run, notify } = useStore();
  const [f, setF] = useState(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    purchaseService.getPreferences().then(setF).catch((e) => notify(e.message, true));
  }, [notify]);
  const save = (e) => {
    e.preventDefault();
    run((s) => s.savePreferences(f), 'Settings saved');
  };
  return (
    <>
      <PageHead title="Settings" text="Your profile and reminder preferences." />
      {f && <form className="panel form" onSubmit={save}>
        <Field label="Name"><input id="set-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Email"><input id="set-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        {[['returns', 'Remind me about return deadlines'], ['warranty', 'Remind me about expiring warranties']].map(([k, l]) => (
          <label key={k} className="switch"><input type="checkbox" checked={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.checked })} /><i />{l}</label>
        ))}
        <p className="muted full">Preferences are stored, but no emails or push messages are sent until a backend is connected.</p>
        <div className="form-actions"><button className="btn primary">Save settings</button></div>
      </form>}
      {isMock && (
        <section className="panel"><header><h2>Demo data</h2><button className="btn ghost" onClick={() => setConfirm(true)}>Reset demo data</button></header><p className="muted">Restores the sample purchases and removes anything you added.</p></section>
      )}
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?">
        <p>Purchases, repairs and invoices you added will be removed.</p>
        <div className="form-actions"><button className="btn ghost" onClick={() => setConfirm(false)}>Cancel</button><button className="btn primary" onClick={async () => { await run((s) => s.reset(), 'Demo data reset'); setConfirm(false); }}>Reset demo data</button></div>
      </Modal>
    </>
  );
}
