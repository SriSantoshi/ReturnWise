import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, UploadCloud } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Empty, Field, Modal, PageHead } from '../components/ui';
import ProductArt from '../components/ProductArt';
import { formatDate, money } from '../utils/dates';
import Stage3D from '../three/Stage3D';

function UploadForm({ purchases, initial, onDone }) {
  const { run } = useStore();
  const [id, setId] = useState(initial || purchases.find((p) => !p.invoice)?.id || purchases[0]?.id);
  const [file, setFile] = useState(null);
  const [number, setNumber] = useState('');
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const pick = (f) => {
    if (!f) return;
    if (!/^(image\/|application\/pdf)/.test(f.type)) return setError('Choose a PDF or image file.');
    if (f.size > 10 * 1024 * 1024) return setError('Choose a file under 10 MB.');
    setError(''); setFile(f);
    return null;
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!file) return setError('Choose an invoice file first.');
    setBusy(true);
    const ok = await run((s) => s.attachInvoice(id, file, number.trim() || 'Uploaded invoice'), 'Invoice attached');
    setBusy(false);
    if (ok) onDone(id);
    return null;
  };
  return (
    <form onSubmit={submit} className="form">
      <Field label="Product"><select id="inv-product" value={id} onChange={(e) => setId(e.target.value)}>{purchases.map((p) => <option key={p.id} value={p.id}>{p.name}{p.invoice ? ' (replaces invoice)' : ''}</option>)}</select></Field>
      <Field label="Invoice number (optional)"><input id="inv-number" value={number} onChange={(e) => setNumber(e.target.value)} /></Field>
      <label className={`drop ${over ? 'over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}>
        <UploadCloud size={30} /><b>{file ? file.name : 'Drop a PDF or image here'}</b><span>or click to choose, up to 10 MB</span>
        <input type="file" accept="image/*,application/pdf" onChange={(e) => pick(e.target.files[0])} />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button className="btn primary" disabled={busy}>{busy ? 'Attaching…' : 'Attach invoice'}</button></div>
    </form>
  );
}

function Preview({ p }) {
  const inv = p.invoice;
  if (inv.url) return inv.type === 'application/pdf' ? <iframe title="Invoice preview" src={inv.url} className="inv-file" /> : <img src={inv.url} alt="Uploaded invoice" className="inv-file" />;
  if (inv.fileName) return <p>{inv.fileName} was attached in an earlier session. The demo keeps only its name, so upload it again to preview it.</p>;
  return (
    <div className="paper big">
      <b>Tax invoice</b><small>Sample generated from demo data</small>
      <p><span>Invoice no.</span><span>{inv.number}</span></p><p><span>Sold by</span><span>{p.retailer}</span></p><p><span>Date</span><span>{formatDate(p.purchaseDate)}</span></p><hr />
      <p><span>{p.name}<br />{p.brand}, {p.model}</span><span>{money(p.price)}</span></p><hr />
      <p><strong>Total paid</strong><strong>{money(p.price)}</strong></p>
    </div>
  );
}

export default function Invoices() {
  const { purchases } = useStore();
  const [params, setParams] = useSearchParams();
  const focus = purchases.find((p) => p.id === params.get('product'));
  const [viewing, setViewing] = useState(focus?.invoice ? focus : null);
  const [upload, setUpload] = useState(focus && !focus.invoice ? focus.id : null);
  const list = purchases.filter((p) => p.invoice);
  const [shownId, setShownId] = useState(null);
  const [deposit, setDeposit] = useState(0);
  const shown = list.find((p) => p.id === shownId) || list[0];
  const stored = (id) => { setShownId(id); close(); setTimeout(() => setDeposit((n) => n + 1), 350); };
  const close = () => { setViewing(null); setUpload(null); setParams({}); };
  return (
    <>
      <PageHead title="Invoice Vault" text={`${list.length} invoices, each filed with its product.`}><button className="btn primary" onClick={() => setUpload('')} disabled={!purchases.length}><Upload size={16} />Upload invoice</button></PageHead>
      {shown && (
        <section className="vault-hero">
          <Stage3D scene="vault" className="vault-3d" label={`Invoice for ${shown.name} beside a digital vault`} deposit={deposit}
            lines={[shown.invoice.number, shown.retailer, shown.name, money(shown.price), formatDate(shown.purchaseDate)]} />
          <p aria-live="polite">{deposit ? `Invoice for ${shown.name} filed in your vault.` : 'Hover an invoice to scan it here. New uploads go into the vault.'}</p>
        </section>
      )}
      {list.length === 0 ? <Empty title="No invoices yet" text="Upload a bill and link it to a purchase." /> : (
        <div className="grid cards">
          {list.map((p) => (
            <motion.button key={p.id} className="invoice" whileHover={{ y: -8, rotate: -1 }} onClick={() => setViewing(p)} onPointerEnter={() => setShownId(p.id)} onFocus={() => setShownId(p.id)}>
              <div className="inv-top"><ProductArt {...p} alt="" /><span>{p.invoice.number}</span></div>
              <h3>{p.name}</h3>
              <p><span>Retailer</span><b>{p.retailer}</b></p><p><span>Purchased</span><b>{formatDate(p.purchaseDate)}</b></p><p className="total"><span>Total</span><b>{money(p.price)}</b></p>
            </motion.button>
          ))}
        </div>
      )}
      <Modal open={!!viewing} onClose={close} title="Invoice preview">{viewing && <><Preview p={viewing} /><div className="form-actions"><button className="btn ghost" onClick={() => { setUpload(viewing.id); setViewing(null); }}>Replace file</button></div></>}</Modal>
      <Modal open={upload !== null} onClose={close} title="Upload invoice">{upload !== null && <UploadForm purchases={purchases} initial={upload} onDone={stored} />}</Modal>
    </>
  );
}
