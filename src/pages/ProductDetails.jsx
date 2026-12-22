import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Sparkles, FileText, Check, X } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Badge, Empty, Progress } from '../components/ui';
import ReturnTimeline from '../components/ReturnTimeline';
import ReturnActions from '../components/ReturnActions';
import { orderStatus, returnState, warrantyState, WARRANTY_LABEL, WARRANTY_TONE } from '../utils/status';
import { daysLeft, formatDate, money, plural } from '../utils/dates';
import Stage3D from '../three/Stage3D';

export default function ProductDetails() {
  const { id } = useParams();
  const { purchases, repairs } = useStore();
  const p = purchases.find((x) => x.id === id);
  if (!p) return <Empty title="Purchase not found" text="It may have been removed when the demo data was reset."><Link to="/app/orders" className="btn primary">Back to My Orders</Link></Empty>;
  const s = orderStatus(p), r = returnState(p), w = warrantyState(p);
  const total = daysLeft(p.warrantyEnd) - daysLeft(p.warrantyStart) || 1;
  const used = (-daysLeft(p.warrantyStart) / total) * 100;
  const mine = repairs.filter((x) => x.productId === p.id);
  return (
    <>
      <Link to="/app/orders" className="back"><ArrowLeft size={16} />My Orders</Link>
      <div className="detail">
        <div className="art-bg hero-art" style={{ '--h': p.hue }}><Stage3D scene="showcase" className="hero-3d" label={`3D model of ${p.name}. Drag to rotate.`} art={p.art} hue={p.hue} /></div>
        <div className="detail-info">
          <Badge tone={s.tone}>{s.label}</Badge>
          <h1>{p.name}</h1>
          <p className="price">{money(p.price)}</p>
          <dl>
            {[['Brand', p.brand], ['Model', p.model], ['Category', p.category], ['Retailer', p.retailer], ['Purchased', formatDate(p.purchaseDate)], ['Delivered', formatDate(p.deliveredDate)], ['Return deadline', formatDate(p.returnDeadline)], ['Serial number', p.serial]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="row"><Link to={`/app/assist?product=${p.id}`} className="btn primary"><Sparkles size={16} />Check warranty cover</Link><Link to={`/app/invoices?product=${p.id}`} className="btn ghost"><FileText size={16} />{p.invoice ? 'View invoice' : 'Upload invoice'}</Link></div>
        </div>
      </div>
      <section className="panel">
        <header><h2>Return</h2><ReturnActions p={p} /></header>
        {r === 'eligible' && <p>You have {plural(daysLeft(p.returnDeadline), 'day')} left. The window closes on {formatDate(p.returnDeadline)}.</p>}
        {r === 'expired' && <p className="muted">The return window closed on {formatDate(p.returnDeadline)}.</p>}
        {p.returnStatus && <ReturnTimeline status={p.returnStatus} />}
      </section>
      <div className="split even">
        <section className="panel">
          <header><h2>Warranty</h2><Badge tone={WARRANTY_TONE[w]}>{WARRANTY_LABEL[w]}</Badge></header>
          <p>{formatDate(p.warrantyStart)} to {formatDate(p.warrantyEnd)}</p>
          <Progress value={used} tone={WARRANTY_TONE[w]} label="Warranty period used" />
          <div className="policy">
            <ul>{p.policy.covers.map((c) => <li key={c}><Check size={15} className="ok" />{c}</li>)}</ul>
            <ul>{p.policy.excludes.map((c) => <li key={c}><X size={15} className="no" />{c}</li>)}</ul>
          </div>
        </section>
        <section className="panel">
          <header><h2>Repairs</h2><Link to={`/app/repairs?product=${p.id}`} className="text-link">Log a repair</Link></header>
          {mine.length === 0 ? <p className="muted">No repairs recorded for this product.</p> : mine.map((x) => <div key={x.id} className="note"><div><b>{x.issue}</b><br />{formatDate(x.date)}, {x.centre}. {x.status}.</div></div>)}
        </section>
      </div>
    </>
  );
}
