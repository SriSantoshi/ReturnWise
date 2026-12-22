import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Badge, Empty, Field, Modal, PageHead } from '../components/ui';
import ProductArt from '../components/ProductArt';
import { formatDate, money, offset } from '../utils/dates';
import Stage3D from '../three/Stage3D';

export default function Repairs() {
  const { purchases, repairs, run } = useStore();
  const [params, setParams] = useSearchParams();
  const preset = params.get('product');
  const blank = () => ({ productId: preset || purchases[0]?.id, date: offset(0), centre: '', issue: '', cost: 0, status: 'In progress' });
  const [form, setForm] = useState(preset ? blank : null);
  const [filter, setFilter] = useState('all');
  const list = repairs.filter((r) => filter === 'all' || r.productId === filter).sort((a, b) => b.date.localeCompare(a.date));
  const [picked, setPicked] = useState({ id: null, n: 0 });
  const record = list.find((r) => r.id === picked.id) || list[0];
  const subject = record && purchases.find((p) => p.id === record.productId);
  const close = () => { setForm(null); setParams({}); };
  const bind = (k) => ({ id: `rep-${k}`, value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }), required: true });
  const submit = async (e) => {
    e.preventDefault();
    if (!form.centre.trim() || !form.issue.trim()) return;
    if (await run((s) => s.addRepair({ ...form, cost: Number(form.cost) }), 'Repair logged')) close();
  };
  const withRepairs = purchases.filter((p) => repairs.some((r) => r.productId === p.id));
  return (
    <>
      <PageHead title="Repair History" text={`${list.length} repairs, ${money(list.reduce((t, r) => t + r.cost, 0))} spent`}>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by product"><option value="all">All products</option>{withRepairs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <button className="btn primary" onClick={() => setForm(blank())} disabled={!purchases.length}><Plus size={16} />Log a repair</button>
      </PageHead>
      {subject && (
        <section className="workshop">
          <Stage3D scene="workshop" className="workshop-3d" label={`Repair bench with ${subject.name}, ${record.status}`} art={subject.art} hue={subject.hue} status={record.status} pick={`${record.id}-${picked.n}`} />
          <div aria-live="polite">
            <Badge tone={record.status === 'Completed' ? 'teal' : 'amber'}>{record.status}</Badge>
            <h2>{subject.name}</h2>
            <p>{record.issue}</p>
            <dl>
              <div><dt>Repair date</dt><dd>{formatDate(record.date)}</dd></div>
              <div><dt>Cost</dt><dd>{record.cost ? money(record.cost) : 'No charge'}</dd></div>
              <div><dt>Service centre</dt><dd>{record.centre}</dd></div>
              <div><dt>Warranty to</dt><dd>{formatDate(subject.warrantyEnd)}</dd></div>
            </dl>
          </div>
        </section>
      )}
      {list.length === 0 ? <Empty title="No repairs recorded" text="Log a service visit to keep its history." /> : (
        <ol className="timeline">
          {list.map((r) => {
            const p = purchases.find((x) => x.id === r.productId);
            if (!p) return null;
            return (
              <motion.li key={r.id} initial={{ x: 40, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }}>
                <time>{formatDate(r.date)}</time>
                <article className={record?.id === r.id ? 'selected' : ''} onClick={() => setPicked({ id: r.id, n: picked.n + 1 })}>
                  <div className="art-bg" style={{ '--h': p.hue }}><ProductArt {...p} alt={p.name} /></div>
                  <div><Link to={`/app/orders/${p.id}`}><h3>{p.name}</h3></Link><p>{r.issue}</p><small>{r.centre}</small><br /><button className="text-link" aria-pressed={record?.id === r.id}>Show details</button></div>
                  <div className="refund-side"><b>{r.cost ? money(r.cost) : 'No charge'}</b><Badge tone={r.status === 'Completed' ? 'teal' : 'amber'}>{r.status}</Badge></div>
                </article>
              </motion.li>
            );
          })}
        </ol>
      )}
      <Modal open={!!form} onClose={close} title="Log a repair">
        {form && (
          <form className="form" onSubmit={submit}>
            <Field label="Product"><select {...bind('productId')}>{purchases.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
            <Field label="Repair date"><input type="date" max={offset(0)} {...bind('date')} /></Field>
            <Field label="Service centre"><input {...bind('centre')} /></Field>
            <Field label="Repair cost (₹)"><input type="number" min="0" {...bind('cost')} /></Field>
            <Field label="Issue description"><input {...bind('issue')} /></Field>
            <Field label="Status"><select {...bind('status')}><option>In progress</option><option>Completed</option></select></Field>
            <div className="form-actions"><button type="button" className="btn ghost" onClick={close}>Cancel</button><button className="btn primary">Save repair</button></div>
          </form>
        )}
      </Modal>
    </>
  );
}
