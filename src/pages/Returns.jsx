import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../hooks/useStore';
import { Badge, Empty, PageHead, Tabs } from '../components/ui';
import ProductArt from '../components/ProductArt';
import ReturnTimeline from '../components/ReturnTimeline';
import ReturnActions from '../components/ReturnActions';
import { inProgress, orderStatus, returnState } from '../utils/status';
import { daysLeft, formatDate, money } from '../utils/dates';
import ReturnStudio from '../components/ReturnStudio';

const GROUPS = {
  eligible: (p) => returnState(p) === 'eligible',
  active: (p) => inProgress(p) || p.returnStatus === 'refund_processing',
  refunded: (p) => p.returnStatus === 'refunded',
  expired: (p) => returnState(p) === 'expired',
};

export default function Returns() {
  const { purchases } = useStore();
  const [tab, setTab] = useState('eligible');
  const list = purchases.filter(GROUPS[tab]).sort((a, b) => a.returnDeadline.localeCompare(b.returnDeadline));
  const n = (k) => purchases.filter(GROUPS[k]).length;
  return (
    <>
      <PageHead title="Return Tracker" text="Count down open windows and follow each return until the money is back." />
      <ReturnStudio purchases={purchases} />
      <Tabs id="returns-tab" value={tab} onChange={setTab} options={[['eligible', 'Can still return', n('eligible')], ['active', 'In progress', n('active')], ['refunded', 'Completed', n('refunded')], ['expired', 'Window expired', n('expired')]]} />
      {list.length === 0 && <Empty title="Nothing here" text="Purchases appear here as their return status changes." />}
      <div className={tab === 'active' || tab === 'refunded' ? 'stack' : 'grid cards'}>
        <AnimatePresence mode="popLayout">
          {list.map((p) => {
            const left = daysLeft(p.returnDeadline);
            const s = orderStatus(p);
            const span = left - daysLeft(p.deliveredDate) || 1;
            return (
              <motion.article layout key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`r-card ${tab}`}>
                <Link to={`/app/orders/${p.id}`} className="r-head">
                  <div className="art-bg" style={{ '--h': p.hue }}><ProductArt {...p} alt={p.name} /></div>
                  <div><h3>{p.name}</h3><p>{p.retailer}, {money(p.price)}</p>{tab !== 'eligible' && <Badge tone={s.tone}>{tab === 'expired' ? 'Return window expired' : s.label}</Badge>}</div>
                </Link>
                {tab === 'eligible' && (
                  <div className={`countdown ${left <= 3 ? 'hot' : ''}`}>
                    <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" /><motion.circle className="arc" cx="40" cy="40" r="34" initial={{ pathLength: 0 }} animate={{ pathLength: Math.max(0.03, left / span) }} transition={{ duration: 1.1 }} /></svg>
                    <b>{left}</b><span>{left === 1 ? 'day left' : 'days left'}<br />until {formatDate(p.returnDeadline)}</span>
                  </div>
                )}
                {tab === 'expired' && <p className="muted">Closed on {formatDate(p.returnDeadline)}</p>}
                {(tab === 'active' || tab === 'refunded') && <ReturnTimeline status={p.returnStatus} />}
                <ReturnActions p={p} />
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
}
