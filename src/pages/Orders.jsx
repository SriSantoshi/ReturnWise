import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Search, LayoutGrid, List, Plus } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { PageHead, Empty } from '../components/ui';
import PurchaseCard from '../components/PurchaseCard';
import AddProductModal from '../components/AddProductModal';
import { categories } from '../data/mockData';
import { inProgress, returnState, warrantyState } from '../utils/status';
import Showcase3D from '../components/Showcase3D';

const STATUS = {
  all: ['Any status', () => true],
  eligible: ['Return window open', (p) => returnState(p) === 'eligible'],
  returning: ['Returning or refunding', (p) => inProgress(p) || p.returnStatus === 'refund_processing'],
  warranty: ['Under warranty', (p) => ['active', 'expiring'].includes(warrantyState(p))],
  expired: ['Warranty expired', (p) => warrantyState(p) === 'expired'],
};
const SORTS = {
  newest: ['Newest first', (a, b) => b.purchaseDate.localeCompare(a.purchaseDate)],
  deadline: ['Return deadline', (a, b) => (returnState(a) === 'eligible' ? 0 : 1) - (returnState(b) === 'eligible' ? 0 : 1) || a.returnDeadline.localeCompare(b.returnDeadline)],
  warranty: ['Warranty ending', (a, b) => a.warrantyEnd.localeCompare(b.warrantyEnd)],
  price: ['Price, high to low', (a, b) => b.price - a.price],
};

export default function Orders() {
  const { purchases } = useStore();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [view, setView] = useState('grid');
  const [focus, setFocus] = useState(null);
  const adding = params.has('add');

  const shown = purchases
    .filter((p) => `${p.name} ${p.brand} ${p.model} ${p.retailer}`.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((p) => category === 'all' || p.category === category)
    .filter(STATUS[status][1])
    .sort(SORTS[sort][1]);
  const clear = () => { setQ(''); setCategory('all'); setStatus('all'); };

  return (
    <>
      <PageHead title="My Orders" text={`${shown.length} of ${purchases.length} delivered purchases`}>
        <button className="btn primary" onClick={() => setParams({ add: '1' })}><Plus size={17} />Add Product</button>
      </PageHead>
      {shown.length > 0 && <Showcase3D products={shown} selected={focus} onSelect={setFocus} />}
      <div className="toolbar">
        <label className="search"><Search size={17} /><input id="order-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search product, brand or retailer" aria-label="Search orders" /></label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">{Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">{Object.entries(SORTS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
        <div className="view">
          <button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')} aria-label="Grid view" aria-pressed={view === 'grid'}><LayoutGrid size={17} /></button>
          <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')} aria-label="List view" aria-pressed={view === 'list'}><List size={17} /></button>
        </div>
      </div>
      <div className="chips">{['all', ...categories].map((c) => <button key={c} className={category === c ? 'on' : ''} onClick={() => setCategory(c)}>{c === 'all' ? 'All categories' : c}</button>)}</div>
      {shown.length === 0 ? <Empty title="No purchases match" text="Try another search or clear the filters."><button className="btn ghost" onClick={clear}>Clear filters</button></Empty> : (
        <div className={view === 'grid' ? 'grid cards' : 'stack'}>
          <AnimatePresence mode="popLayout">{shown.map((p) => <PurchaseCard key={p.id} p={p} list={view === 'list'} onPreview={setFocus} />)}</AnimatePresence>
        </div>
      )}
      <AddProductModal open={adding} onClose={() => setParams({})} />
    </>
  );
}
