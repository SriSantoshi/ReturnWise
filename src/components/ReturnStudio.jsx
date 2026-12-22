/** Controls for the 3D packaging scene. The animation is a guide; it books nothing. */
import { useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import Stage3D, { hasWebGL } from '../three/Stage3D';
import { STAGES } from '../three/stages';
import ReturnActions from './ReturnActions';
import ProductArt from './ProductArt';
import { useStore } from '../hooks/useStore';
import { isMock } from '../services/purchaseService';
import { RETURN_STEPS, returnState, stepIndex } from '../utils/status';
import { formatDate } from '../utils/dates';

export default function ReturnStudio({ purchases }) {
  const { notify } = useStore();
  const options = purchases.filter((p) => !['expired', 'refunded'].includes(returnState(p)))
    .sort((a, b) => (a.returnStatus ? 1 : 0) - (b.returnStatus ? 1 : 0) || a.returnDeadline.localeCompare(b.returnDeadline));
  const [id, setId] = useState(null);
  const p = options.find((x) => x.id === id) || options[0];
  // A product already being returned starts with its parcel on the route.
  const [step, setStep] = useState({});
  const [busy, setBusy] = useState(false);
  const unlock = useRef();
  if (!p) return null;

  const stage = step[p.id] ?? (p.returnStatus ? 5 : 0);
  const next = STAGES[stage + 1];
  const go = (n) => {
    setId(p.id);
    setStep({ ...step, [p.id]: n });
    if (!hasWebGL() || n === stage) return;
    setBusy(true);
    clearTimeout(unlock.current);
    unlock.current = setTimeout(() => setBusy(false), 8000); // never leave the buttons stuck
  };
  const at = stepIndex(p.returnStatus);

  return (
    <section className="studio" aria-label="3D return packaging">
      <div className="studio-picker">
        {options.map((x) => (
          <button key={x.id} className={x.id === p.id ? 'on' : ''} disabled={busy} onClick={() => setId(x.id)} aria-pressed={x.id === p.id}>
            <ProductArt {...x} alt="" /><span>{x.name}</span>
          </button>
        ))}
      </div>
      <Stage3D key={p.id} scene="return" className="studio-stage" label={`Return box for ${p.name}: ${STAGES[stage].hint}`}
        art={p.art} hue={p.hue} stage={STAGES[stage].key} progress={Math.max(at, 0) / 4}
        labelLines={[p.name, `To: ${p.retailer}`, `Return by ${formatDate(p.returnDeadline)}`]}
        onSettled={(k) => { setBusy(false); const s = STAGES.find((x) => x.key === k); if (s.done && k === STAGES[stage].key && step[p.id]) notify(s.done); }} />
      <ol className="studio-steps">
        {STAGES.slice(1).map((s, i) => <li key={s.key} className={i + 1 <= stage ? 'done' : i === stage ? 'now' : ''}><span>{i + 1 <= stage ? <Check size={13} /> : i + 1}</span>{s.button}</li>)}
      </ol>
      <div className="studio-bar">
        <p aria-live="polite">{STAGES[stage].hint}</p>
        <div className="row">
          {stage > 0 && <button className="btn ghost" disabled={busy} onClick={() => go(0)}><RotateCcw size={15} />Reset box</button>}
          {next && <button className="btn primary lg" disabled={busy} onClick={() => go(stage + 1)}>{next.button}</button>}
        </div>
      </div>
      {stage === 5 && (
        <div className="studio-track">
          <ol>{RETURN_STEPS.map((s, i) => <li key={s.key} className={i <= at ? 'done' : ''}>{s.label}</li>)}</ol>
          <ReturnActions p={p} />
        </div>
      )}
      {isMock && p.returnStatus && <p className="disclaimer">Demo tracking: updates are simulated about every 10 seconds. Real tracking needs courier or retailer data from your backend.</p>}
      <p className="disclaimer">A packing walkthrough with sample data. It does not book a courier pickup or send a return request to {p.retailer}.</p>
    </section>
  );
}
