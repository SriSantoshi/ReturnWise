import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Move3d } from 'lucide-react';
import Stage3D from '../three/Stage3D';
import { money } from '../utils/dates';

export default function Showcase3D({ products, selected, onSelect }) {
  const navigate = useNavigate();
  const found = products.findIndex((x) => x.id === selected);
  const i = Math.max(found, 0);
  const p = products[i];
  const step = (n) => onSelect(products[(i + n + products.length) % products.length].id);
  return (
    <section className="showcase" style={{ '--h': p.hue }}>
      <Stage3D scene="showcase" className="showcase-stage" label={`3D model of ${p.name}`} art={p.art} hue={p.hue} onOpen={() => navigate(`/app/orders/${p.id}`)} />
      <div className="showcase-info" aria-live="polite">
        <h2>{p.name}</h2>
        <p>{p.brand}, {p.model}</p>
        <b>{money(p.price)}</b>
        <div className="row">
          <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous product"><ChevronLeft size={18} /></button>
          <button className="icon-btn" onClick={() => step(1)} aria-label="Next product"><ChevronRight size={18} /></button>
          <button className="btn primary" onClick={() => navigate(`/app/orders/${p.id}`)}>View details</button>
        </div>
        <span className="hint"><Move3d size={15} />Drag to rotate. Hover a card to preview it.</span>
      </div>
    </section>
  );
}
