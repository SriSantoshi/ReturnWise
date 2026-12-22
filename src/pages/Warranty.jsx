import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Badge, Empty, Modal, PageHead, Progress, Tabs } from '../components/ui';
import ProductArt from '../components/ProductArt';
import { warrantyState, WARRANTY_LABEL, WARRANTY_TONE } from '../utils/status';
import { daysLeft, formatDate, plural } from '../utils/dates';
import WarrantyChamber from '../components/WarrantyChamber';

export default function Warranty() {
  const { purchases } = useStore();
  const [tab, setTab] = useState('all');
  const [open, setOpen] = useState(null);
  const [selected, setSelected] = useState(null);
  const top = useRef(null);
  const show = (id) => { setSelected(id); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const items = purchases.filter((p) => warrantyState(p) !== 'void');
  const list = items.filter((p) => tab === 'all' || warrantyState(p) === tab).sort((a, b) => a.warrantyEnd.localeCompare(b.warrantyEnd));
  const n = (k) => items.filter((p) => warrantyState(p) === k).length;
  const current = list.find((x) => x.id === selected) || list.find((x) => warrantyState(x) !== 'expired') || list[0];
  return (
    <>
      <PageHead title="Warranty Vault" text="Every warranty card, sorted by what ends first." />
      <Tabs id="warranty-tab" value={tab} onChange={setTab} options={[['all', 'All', items.length], ['active', 'Active', n('active')], ['expiring', 'Expiring soon', n('expiring')], ['expired', 'Expired', n('expired')]]} />
      <div ref={top} className="anchor">{current && <WarrantyChamber p={current} onDetails={() => setOpen(current)} />}</div>
      {list.length === 0 && <Empty title="No warranties here" text="Choose another tab to see your other warranties." />}
      <div className="grid wide">
        {list.map((p) => {
          const s = warrantyState(p);
          const d = daysLeft(p.warrantyEnd);
          const total = d - daysLeft(p.warrantyStart) || 1;
          return (
            <motion.button layout key={p.id} className={`warranty ${s} ${current?.id === p.id ? 'selected' : ''}`} aria-pressed={current?.id === p.id} style={{ '--h': p.hue }} onClick={() => show(p.id)} whileHover={{ y: -6, rotateX: 4, rotateY: -3 }}>
              <div className="w-top"><ShieldCheck size={22} /><Badge tone={WARRANTY_TONE[s]}>{WARRANTY_LABEL[s]}</Badge></div>
              <div className="w-mid"><div><h3>{p.name}</h3><p>{p.brand}</p></div><ProductArt {...p} alt="" /></div>
              <div className="w-dates"><span>Start<b>{formatDate(p.warrantyStart)}</b></span><span>Expiry<b>{formatDate(p.warrantyEnd)}</b></span></div>
              <Progress value={(Math.max(d, 0) / total) * 100} tone={WARRANTY_TONE[s]} label="Cover remaining" />
              <small>{d < 0 ? `Ended ${plural(-d, 'day')} ago` : `${plural(d, 'day')} of cover left`}</small>
            </motion.button>
          );
        })}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title="Warranty details">
        {open && (
          <div className="w-detail">
            <h3>{open.name}</h3>
            <dl>
              {[['Manufacturer', open.brand], ['Model', open.model], ['Serial number', open.serial], ['Start date', formatDate(open.warrantyStart)], ['Expiry date', formatDate(open.warrantyEnd)], ['Invoice', open.invoice ? open.invoice.number : 'Not uploaded']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <h4>Covered</h4><ul>{open.policy.covers.map((c) => <li key={c}>{c}</li>)}</ul>
            <h4>Not covered</h4><ul>{open.policy.excludes.map((c) => <li key={c}>{c}</li>)}</ul>
            <div className="form-actions"><Link to={`/app/invoices?product=${open.id}`} className="btn ghost">Product invoice</Link><Link to={`/app/assist?product=${open.id}`} className="btn primary">Check cover</Link></div>
          </div>
        )}
      </Modal>
    </>
  );
}
