import { Check, X } from 'lucide-react';
import Stage3D from '../three/Stage3D';
import { money } from '../utils/dates';
import { refundState } from '../utils/status';

const TEXT = {
  pending: ['Pending', 'The refund starts after the return is received.'],
  processing: ['Processing', 'The retailer is processing your refund.'],
  approved: ['Approved', 'The retailer approved it. The money is on its way.'],
  failed: ['Failed', 'The payment failed. Contact the retailer.'],
  completed: ['Completed', 'The refund has been paid.'],
};
const STEPS = ['Processing', 'Approved', 'Completed'];

export default function RefundStage({ p, pick }) {
  const state = refundState(p);
  const reached = { pending: -1, processing: 0, failed: 0, approved: 1, completed: 2 }[state];
  return (
    <section className={`refund-stage ${state}`}>
      <Stage3D scene="refund" className="refund-3d" label={`Refund token showing ${TEXT[state][0]}`} state={state} pick={`${p.id}-${pick}`} />
      <div aria-live="polite">
        <h2>{TEXT[state][0]}</h2>
        <p>{money(p.price)} for {p.name}. {TEXT[state][1]}</p>
        <ol className="refund-steps">
          {STEPS.map((s, i) => <li key={s} className={i <= reached ? (state === 'failed' ? 'bad' : 'done') : ''}><span>{i <= reached && (state === 'failed' ? <X size={13} /> : <Check size={13} />)}</span>{s}</li>)}
        </ol>
        {state !== 'completed' && state !== 'pending' && <span className="auto-track"><i />Tracked automatically</span>}
      </div>
    </section>
  );
}
