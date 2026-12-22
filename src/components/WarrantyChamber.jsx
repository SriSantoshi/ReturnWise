import { Link } from 'react-router-dom';
import Stage3D from '../three/Stage3D';
import { Badge, Counter } from './ui';
import { warrantyState, WARRANTY_LABEL, WARRANTY_TONE } from '../utils/status';
import { daysLeft, formatDate } from '../utils/dates';

const NOTE = {
  active: 'Within the recorded warranty period.',
  expiring: 'Ending soon. Report any fault before the expiry date.',
  expired: 'The recorded warranty period has ended.',
};

export default function WarrantyChamber({ p, onDetails }) {
  const state = warrantyState(p);
  const left = daysLeft(p.warrantyEnd);
  const total = left - daysLeft(p.warrantyStart) || 1;
  const fraction = Math.max(0, left) / total;
  return (
    <section className={`chamber ${state}`} aria-live="polite">
      <Stage3D scene="shield" className="chamber-stage" label={`${p.name} with a ${WARRANTY_LABEL[state].toLowerCase()} warranty shield`} art={p.art} hue={p.hue} state={state} fraction={fraction} />
      <div className="chamber-info">
        <Badge tone={WARRANTY_TONE[state]}>{WARRANTY_LABEL[state]}</Badge>
        <h2>{p.name}</h2>
        <div className="countdown-big">
          <b><Counter key={p.id} value={Math.abs(left)} /></b>
          <span>{left < 0 ? 'days since it ended' : left === 1 ? 'day left' : 'days left'}</span>
        </div>
        <p>{NOTE[state]}</p>
        <p className="muted">{formatDate(p.warrantyStart)} to {formatDate(p.warrantyEnd)}. {left >= 0 && `${Math.round(fraction * 100)}% of the period remains.`}</p>
        <div className="row">
          <button className="btn primary" onClick={onDetails}>Warranty details</button>
          <Link className="btn ghost" to={`/app/assist?product=${p.id}`}>Check cover</Link>
        </div>
        <p className="disclaimer">The shield shows recorded dates only. It is not a warranty approval.</p>
      </div>
    </section>
  );
}
