import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Stage3D from '../three/Stage3D';
import { daysLeft, formatDate, plural } from '../utils/dates';
import { returnState, warrantyState } from '../utils/status';

const NAMES = ['Order Placed', 'Delivered', 'Return Window', 'Warranty', 'Repair'];

export default function OrderJourney3D({ purchases, repairs }) {
  const recent = [...purchases].sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
  const [id, setId] = useState(null);
  const [picked, setPicked] = useState(null);
  const p = purchases.find((x) => x.id === id) || recent[0];
  const mine = repairs.filter((r) => r.productId === p.id);
  const open = returnState(p) === 'eligible';
  const cover = warrantyState(p);
  // Where this purchase is today.
  const current = mine.some((r) => r.status === 'In progress') ? 4 : open ? 2 : ['active', 'expiring'].includes(cover) ? 3 : 1;
  const stage = picked ?? current;
  const span = daysLeft(p.returnDeadline) - daysLeft(p.deliveredDate) || 1;
  const info = [
    [`Bought from ${p.retailer}`, `Ordered on ${formatDate(p.purchaseDate)}.`],
    ['Delivered', `Arrived on ${formatDate(p.deliveredDate)}.`],
    [open ? `${plural(daysLeft(p.returnDeadline), 'day')} to return` : 'Return window closed', `Deadline: ${formatDate(p.returnDeadline)}.`],
    [cover === 'expired' ? 'Warranty ended' : cover === 'void' ? 'Refunded purchase' : `${plural(Math.max(0, daysLeft(p.warrantyEnd)), 'day')} of cover left`, `Recorded until ${formatDate(p.warrantyEnd)}.`],
    [mine.length ? plural(mine.length, 'repair') + ' recorded' : 'No repairs recorded', mine[0] ? `${mine[0].issue}. ${mine[0].status}.` : 'Log service visits to keep a history.'],
  ];
  const links = [`/app/orders/${p.id}`, `/app/orders/${p.id}`, '/app/returns', '/app/warranty', `/app/repairs?product=${p.id}`];

  return (
    <section className="journey3d" aria-label="Order journey">
      <header>
        <h2>Order journey</h2>
        <select value={p.id} onChange={(e) => { setId(e.target.value); setPicked(null); }} aria-label="Choose a purchase">{recent.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
      </header>
      <div className="journey3d-body">
        <Stage3D scene="journey" className="journey3d-stage" label={`Parcel for ${p.name}, showing ${NAMES[stage]}`} art={p.art} hue={p.hue}
          stage={stage} done={current} windowLeft={open ? daysLeft(p.returnDeadline) / span : 0} shieldState={cover} onStage={setPicked} />
        <AnimatePresence mode="wait">
          <motion.div key={p.id + stage} className="journey3d-info" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h3>{info[stage][0]}</h3><p>{info[stage][1]}</p>
            <Link className="btn ghost sm" to={links[stage]}>Open</Link>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="journey3d-stages">
        {NAMES.map((n, i) => <button key={n} className={`${i === stage ? 'on' : ''} ${i < current ? 'past' : ''}`} onClick={() => setPicked(i)} aria-pressed={i === stage}>{n}{i === current && <small>Now</small>}</button>)}
      </div>
    </section>
  );
}
