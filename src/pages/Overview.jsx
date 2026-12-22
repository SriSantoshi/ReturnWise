import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Undo2, Truck, IndianRupee, ShieldCheck, Clock, BellRing, Plus } from 'lucide-react';
import { Counter, Empty, PageHead, Badge, Progress } from '../components/ui';
import ProductArt from '../components/ProductArt';
import { useStore } from '../hooks/useStore';
import { deadlines, inProgress, orderStatus, returnState, warrantyState } from '../utils/status';
import { formatDate, money, plural } from '../utils/dates';
import OrderJourney3D from '../components/OrderJourney3D';

export default function Overview() {
  const { purchases, repairs } = useStore();
  const count = (f) => purchases.filter(f).length;
  const pending = purchases.filter((p) => p.returnStatus === 'refund_processing');
  const due = deadlines(purchases);
  const urgent = due[0];
  const stats = [
    ['Registered purchases', purchases.length, Package, 'blue', 'orders'],
    ['Active return windows', count((p) => returnState(p) === 'eligible'), Undo2, 'teal', 'returns'],
    ['Returns in progress', count(inProgress), Truck, 'violet', 'returns'],
    ['Refunds pending', pending.length, IndianRupee, 'violet', 'refunds'],
    ['Active warranties', count((p) => ['active', 'expiring'].includes(warrantyState(p))), ShieldCheck, 'blue', 'warranty'],
    ['Expiring warranties', count((p) => warrantyState(p) === 'expiring'), Clock, 'amber', 'warranty'],
  ];
  const recent = [...purchases].sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate)).slice(0, 4);
  const notes = [
    ...pending.map((p) => ({ id: p.id, text: `${money(p.price)} refund for ${p.name} is still processing.`, to: '/app/refunds' })),
    ...purchases.filter((p) => !p.invoice).map((p) => ({ id: `i${p.id}`, text: `${p.name} has no invoice attached.`, to: '/app/invoices' })),
    ...repairs.filter((r) => r.status === 'In progress').map((r) => ({ id: r.id, text: `Repair in progress at ${r.centre}.`, to: '/app/repairs' })),
  ];

  if (!purchases.length) return <Empty title="No purchases yet" text="Add your first delivered order to start tracking it."><Link to="/app/orders?add=1" className="btn primary">Add Product</Link></Empty>;

  return (
    <>
      <PageHead title="Overview" text="What needs your attention today."><Link to="/app/orders?add=1" className="btn primary"><Plus size={17} />Add Product</Link></PageHead>
      <OrderJourney3D purchases={purchases} repairs={repairs} />
      {urgent && (
        <div className="spotlight">
          <div>
            <h2>{urgent.days === 0 ? 'Today is the last day' : `${plural(urgent.days, 'day')} left`}</h2>
            <p>{urgent.type.toLowerCase().replace(/^./, (c) => c.toUpperCase())} on {formatDate(urgent.date)} for your {urgent.p.name} from {urgent.p.retailer}.</p>
            <Link to={`/app/orders/${urgent.p.id}`} className="btn light">Review this purchase</Link>
          </div>
          <div className="spot-art"><ProductArt {...urgent.p} alt={urgent.p.name} /></div>
        </div>
      )}
      <div className="stats">
        {stats.map(([label, value, Icon, tone, to], i) => (
          <motion.div key={label} initial={{ y: 20 }} animate={{ y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -5 }}>
            <Link to={`/app/${to}`} className={`stat ${tone}`}><Icon size={20} /><b><Counter value={value} /></b><span>{label}</span></Link>
          </motion.div>
        ))}
      </div>
      <div className="split">
        <section className="panel">
          <header><h2>Recent orders</h2><Link to="/app/orders" className="text-link">View all</Link></header>
          <div className="recent">
            {recent.map((p) => { const s = orderStatus(p); return (
              <Link key={p.id} to={`/app/orders/${p.id}`} className="recent-item">
                <div className="art-bg" style={{ '--h': p.hue }}><ProductArt {...p} alt={p.name} /></div>
                <b>{p.name}</b><span>{money(p.price)}</span><Badge tone={s.tone}>{s.label}</Badge>
              </Link>); })}
          </div>
        </section>
        <section className="panel">
          <header><h2>Upcoming deadlines</h2></header>
          {due.length === 0 && <p className="muted">Nothing is due soon.</p>}
          {due.slice(0, 5).map((d) => (
            <Link key={d.id} to={`/app/orders/${d.p.id}`} className="line-item">
              <ProductArt {...d.p} alt="" />
              <div><b>{d.p.name}</b><span>{d.type}, {formatDate(d.date)}</span><Progress label={`${d.days} days left`} value={100 - (d.days / (d.type[0] === 'R' ? 15 : 60)) * 100} tone={d.days <= 3 ? 'coral' : 'amber'} /></div>
              <em>{d.days}d</em>
            </Link>
          ))}
        </section>
      </div>
      <section className="panel">
        <header><h2>Notifications</h2></header>
        {notes.length === 0 && <p className="muted">You’re all caught up.</p>}
        {notes.map((n) => <Link key={n.id} to={n.to} className="note"><BellRing size={16} />{n.text}</Link>)}
      </section>
    </>
  );
}
