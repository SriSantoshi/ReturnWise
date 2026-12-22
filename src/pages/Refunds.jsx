import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { Badge, Counter, Empty, PageHead, Progress } from '../components/ui';
import ProductArt from '../components/ProductArt';
import ReturnActions from '../components/ReturnActions';
import { RETURN_STEPS, stepIndex } from '../utils/status';
import { money } from '../utils/dates';
import RefundStage from '../components/RefundStage';

export default function Refunds() {
  const { purchases } = useStore();
  const rows = purchases.filter((p) => p.returnStatus).sort((a, b) => stepIndex(a.returnStatus) - stepIndex(b.returnStatus));
  const [picked, setPicked] = useState({ id: null, n: 0 });
  const current = rows.find((p) => p.id === picked.id) || rows.find((p) => p.returnStatus === 'refund_processing') || rows[0];
  const select = (id) => setPicked({ id, n: picked.n + 1 });
  const sum = (f) => rows.filter(f).reduce((t, p) => t + p.price, 0);
  return (
    <>
      <PageHead title="Refund Tracker" text="Money you’re waiting for, and money already back." />
      <div className="money-row">
        <div className="money wait"><span>Still to come</span><b><Counter value={sum((p) => p.returnStatus !== 'refunded')} format={money} /></b></div>
        <div className="money got"><span>Refunded</span><b><Counter value={sum((p) => p.returnStatus === 'refunded')} format={money} /></b></div>
      </div>
      {current && <RefundStage p={current} pick={picked.n} />}
      {rows.length === 0 ? <Empty title="No refunds to track" text="Log a return request and its refund appears here."><Link to="/app/returns" className="btn primary">Open Return Tracker</Link></Empty> : (
        <div className="stack">
          {rows.map((p) => (
            <article key={p.id} className={`refund ${current.id === p.id ? 'selected' : ''}`} onClick={() => select(p.id)}>
              <div className="art-bg" style={{ '--h': p.hue }}><ProductArt {...p} alt={p.name} /></div>
              <div className="refund-main">
                <Link to={`/app/orders/${p.id}`}><h3>{p.name}</h3></Link>
                <p>{p.retailer}</p>
                <Progress value={((stepIndex(p.returnStatus) + 1) / RETURN_STEPS.length) * 100} tone={p.returnStatus === 'refunded' ? 'teal' : 'violet'} label="Refund progress" />
              </div>
              <div className="refund-side"><button className="text-link" aria-pressed={current.id === p.id}>Show in 3D</button><b>{money(p.price)}</b><Badge tone={p.returnStatus === 'refunded' ? 'teal' : 'violet'}>{RETURN_STEPS[stepIndex(p.returnStatus)].label}</Badge><ReturnActions p={p} /></div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
