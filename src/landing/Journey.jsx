import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { PackageCheck, Undo2, ShieldCheck, Wrench, Pause, Play } from 'lucide-react';
import ProductArt from '../components/ProductArt';

const STAGES = [
  { icon: PackageCheck, title: 'Order Delivered', text: 'Add the purchase once. The delivery date starts both clocks.', chip: 'Delivered today', meter: 8, tone: 'teal' },
  { icon: Undo2, title: 'Return Window', text: 'A countdown shows how long you can still send it back, and warns you before it closes.', chip: '4 days left', meter: 36, tone: 'amber' },
  { icon: ShieldCheck, title: 'Warranty Protection', text: 'After the window closes, the warranty takes over. Its card and invoice stay attached.', chip: 'Covered for 11 months', meter: 68, tone: 'blue' },
  { icon: Wrench, title: 'Repair / Claim Support', text: 'Check likely cover before visiting a service centre, then log what happened.', chip: 'Repair logged', meter: 100, tone: 'violet' },
];

export default function Journey() {
  const ref = useRef(null);
  const visible = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!visible || !playing || reduced) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % STAGES.length), 3600);
    return () => clearTimeout(t);
  }, [active, visible, playing, reduced]);

  const s = STAGES[active];
  return (
    <section className="section wrap" id="journey" ref={ref}>
      <div className="section-head">
        <h2>Follow one parcel through its whole life</h2>
        <p>Pick a stage, or watch it travel.</p>
      </div>
      <div className="track">
        <div className="track-line"><motion.i animate={{ width: `${(active / 3) * 100}%` }} transition={{ duration: 0.8, ease: 'easeInOut' }} /></div>
        <motion.div className="parcel" animate={{ left: `${(active / 3) * 100}%` }} transition={{ type: 'spring', stiffness: 60, damping: 14 }} aria-hidden="true"><span /></motion.div>
        {STAGES.map((st, i) => (
          <button key={st.title} className={`stop ${i <= active ? 'done' : ''} ${i === active ? 'now' : ''}`} onClick={() => { setActive(i); setPlaying(false); }} aria-pressed={i === active}>
            <span><st.icon size={22} /></span><b>{st.title}</b>
          </button>
        ))}
      </div>
      <div className={`journey-panel ${s.tone}`}>
        <AnimatePresence mode="wait">
          <motion.div key={active} className="journey-body" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <div>
              <h3>{s.title}</h3><p>{s.text}</p>
              <span className={`badge ${s.tone}`}>{s.chip}</span>
            </div>
            <div className="journey-art"><ProductArt art="laptop" hue={[165, 38, 222, 265][active]} alt="Laptop" /></div>
          </motion.div>
        </AnimatePresence>
        <div className="journey-meter"><motion.i animate={{ width: `${s.meter}%` }} transition={{ duration: 0.8 }} /></div>
        {!reduced && <button className="icon-btn play" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause journey' : 'Play journey'}>{playing ? <Pause size={15} /> : <Play size={15} />}</button>}
      </div>
    </section>
  );
}
