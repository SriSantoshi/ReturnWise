import { useRef, useState } from 'react';
import { ScanBarcode } from 'lucide-react';
import Stage3D from '../three/Stage3D';
import { Modal, Field } from './ui';
import { useStore } from '../hooks/useStore';
import { artByCategory, categories } from '../data/mockData';
import { offset } from '../utils/dates';

const blank = () => ({ name: '', brand: '', model: '', category: categories[0], retailer: '', price: '', purchaseDate: offset(-2), deliveredDate: offset(0), windowDays: 7, months: 12 });

// What the pretend scanner "finds". No camera or barcode database is involved.
const SAMPLES = [
  { name: 'Aero wireless earbuds', brand: 'Kavi Audio', model: 'AE-3', category: 'Headphones', retailer: 'Voltbay', price: '4499' },
  { name: 'Pocket 8 smartphone', brand: 'Auron', model: 'P8 128 GB', category: 'Smartphones', retailer: 'Cartnest', price: '18999' },
  { name: 'Slate 13 laptop', brand: 'Nimbus', model: 'S13', category: 'Laptops', retailer: 'HomeMart', price: '56990' },
];

export default function AddProductModal({ open, onClose }) {
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { run } = useStore();
  const [scan, setScan] = useState('idle');
  const scans = useRef(0);
  const scanMock = () => {
    setScan('scanning');
    setTimeout(() => {
      setF((v) => ({ ...v, ...SAMPLES[scans.current % SAMPLES.length] }));
      scans.current += 1;
      setScan('found');
    }, 1600);
  };
  const bind = (k) => ({ id: `add-${k}`, value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }), required: true });

  const submit = async (e) => {
    e.preventDefault();
    const text = ['name', 'brand', 'model', 'retailer'];
    if (text.some((k) => !f[k].trim())) return setError('Fill in the name, brand, model and retailer.');
    if (f.deliveredDate < f.purchaseDate) return setError('The delivery date can’t be before the purchase date.');
    setBusy(true); setError('');
    const ok = await run((s) => s.create({
      name: f.name.trim(), brand: f.brand.trim(), model: f.model.trim(), retailer: f.retailer.trim(),
      category: f.category, price: Number(f.price), purchaseDate: f.purchaseDate, deliveredDate: f.deliveredDate,
      returnWindowDays: Number(f.windowDays), warrantyMonths: Number(f.months),
    }), 'Product added');
    setBusy(false);
    if (ok) {
      setScan('adding'); // the product flies into the collection
      setBusy(true);
      setTimeout(() => { setF(blank()); setScan('idle'); setBusy(false); onClose(); }, 900);
    }
    return null;
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Product">
      <div className="scanner">
        <Stage3D scene="scanner" className="scanner-3d" label={`Mock barcode scanner, ${scan}`} state={scan} art={artByCategory[f.category]} hue={225} />
        <div>
          <p aria-live="polite">{scan === 'scanning' ? 'Scanning…' : scan === 'found' ? `Found ${f.name}. Check the details below.` : scan === 'adding' ? 'Added to your collection.' : 'Try the demo scanner, or type the details.'}</p>
          <button type="button" className="btn ghost sm" onClick={scanMock} disabled={scan === 'scanning' || busy}><ScanBarcode size={15} />Scan mock barcode</button>
        </div>
      </div>
      <form onSubmit={submit} className="form">
        <Field label="Product name"><input {...bind('name')} placeholder="Wireless mouse" /></Field>
        <Field label="Brand"><input {...bind('brand')} /></Field>
        <Field label="Model"><input {...bind('model')} /></Field>
        <Field label="Category"><select {...bind('category')}>{categories.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Retailer"><input {...bind('retailer')} /></Field>
        <Field label="Price (₹)"><input {...bind('price')} type="number" min="1" /></Field>
        <Field label="Purchase date"><input {...bind('purchaseDate')} type="date" max={offset(0)} /></Field>
        <Field label="Delivery date"><input {...bind('deliveredDate')} type="date" max={offset(0)} /></Field>
        <Field label="Return window (days)"><input {...bind('windowDays')} type="number" min="0" max="365" /></Field>
        <Field label="Warranty (months)"><input {...bind('months')} type="number" min="0" max="120" /></Field>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy}>{busy ? 'Adding…' : 'Add Product'}</button></div>
      </form>
    </Modal>
  );
}
