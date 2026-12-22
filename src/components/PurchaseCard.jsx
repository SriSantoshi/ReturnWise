import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductArt from './ProductArt';
import { Badge } from './ui';
import { orderStatus } from '../utils/status';
import { formatDate, money } from '../utils/dates';

// Lightweight CSS 3D tilt that follows the mouse.
const tilt = (e) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -7}deg`);
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
};
const untilt = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

export default function PurchaseCard({ p, list, onPreview }) {
  const s = orderStatus(p);
  return (
    <motion.article layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className={`p-card ${list ? 'list' : ''}`}>
      <Link to={`/app/orders/${p.id}`} className="tilt" onPointerMove={tilt} onPointerLeave={untilt} onPointerEnter={(e) => e.pointerType === 'mouse' && onPreview?.(p.id)} onFocus={() => onPreview?.(p.id)}>
        <div className="art-bg" style={{ '--h': p.hue }}><ProductArt {...p} alt={p.name} /><Badge tone={s.tone}>{s.label}</Badge></div>
        <div className="p-body">
          <div className="p-title"><h3>{p.name}</h3><b>{money(p.price)}</b></div>
          <p>{p.brand}, {p.model}</p>
          <dl>
            <div><dt>Retailer</dt><dd>{p.retailer}</dd></div>
            <div><dt>Purchased</dt><dd>{formatDate(p.purchaseDate)}</dd></div>
            <div><dt>Return by</dt><dd>{formatDate(p.returnDeadline)}</dd></div>
            <div><dt>Warranty to</dt><dd>{formatDate(p.warrantyEnd)}</dd></div>
          </dl>
        </div>
      </Link>
    </motion.article>
  );
}
