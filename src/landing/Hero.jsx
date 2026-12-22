import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { BellRing, ShieldCheck } from 'lucide-react';
import ProductArt from '../components/ProductArt';
import Stage3D from '../three/Stage3D';

const Bars = () => <span className="barcode" aria-hidden="true">{[2,1,3,1,1,4,2,1,3,2,1,1,4,1,2,3,1,2].map((w, i) => <i key={i} style={{ width: w }} />)}</span>;

function Layer({ className, depth, x, y, delay, children }) {
  const tx = useTransform(x, (v) => v * depth);
  const ty = useTransform(y, (v) => v * depth);
  return (
    <motion.div className={`layer ${className}`} style={{ x: tx, y: ty }}>
      <motion.div initial={{ opacity: 0, y: 70, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay, type: 'spring', stiffness: 70, damping: 14 }}>
        <div className="bob" style={{ animationDelay: `${-delay * 5}s` }}>{children}</div>
      </motion.div>
    </motion.div>
  );
}

export default function Hero() {
  const reduced = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 60, damping: 18 }), y = useSpring(my, { stiffness: 60, damping: 18 });
  const rotateY = useTransform(x, [-1, 1], [-8, 8]), rotateX = useTransform(y, [-1, 1], [6, -6]);
  const move = (e) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const css = (
        <motion.div className="stage" style={{ rotateX, rotateY }} aria-label="A parcel surrounded by its shipping label, invoice and warranty card">
            <Layer className="l-box" depth={8} x={x} y={y} delay={0.15}>
              <div className="cube">
                <div className="face cube-front"><div className="ship-label"><b>ReturnWise</b><span>Delivered purchase</span><Bars /></div></div>
                <div className="face cube-side" /><div className="face cube-top" />
              </div>
            </Layer>
            <Layer className="l-phone" depth={22} x={x} y={y} delay={0.35}><ProductArt art="phone" hue={240} alt="Smartphone" /></Layer>
            <Layer className="l-head" depth={30} x={x} y={y} delay={0.5}><ProductArt art="headphones" hue={172} alt="Headphones" /></Layer>
            <Layer className="l-invoice" depth={18} x={x} y={y} delay={0.45}>
              <div className="paper">
                <b>Tax invoice</b><small>Sample</small>
                <p><span>Halo X5</span><span>₹54,999</span></p><p><span>Delivery</span><span>₹0</span></p><hr />
                <p><strong>Total</strong><strong>₹54,999</strong></p><Bars />
              </div>
            </Layer>
            <Layer className="l-warranty" depth={36} x={x} y={y} delay={0.6}>
              <div className="w-card"><ShieldCheck size={26} /><div><b>Warranty card</b><span>12 months cover</span></div><div className="chip" /><span className="w-num">AU01 · HX5</span></div>
            </Layer>
            <Layer className="l-alert" depth={44} x={x} y={y} delay={0.85}>
              <div className="alert-pill"><BellRing size={17} /><div><b>3 days left to return</b><span>Headphones</span></div></div>
            </Layer>
          </motion.div>
  );
  return (
    <section className="hero" onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0); }}>
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="floor" aria-hidden="true" />
      <div className="wrap hero-grid">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <h1>Your Orders.<br />Your Rights.<br /><span className="shine">One Smart Place.</span></h1>
          <p className="story">From Delivery to Returns to Warranty — Everything in One Place.</p>
          <p>ReturnWise keeps every delivered purchase in order. See how long you have to return it, where your refund is, when its warranty ends and where the invoice went.</p>
          <div className="row">
            <Link to="/app" className="btn primary lg">Explore ReturnWise</Link>
            <a href="#how" className="btn ghost lg" onClick={(e) => { e.preventDefault(); document.getElementById('how').scrollIntoView({ behavior: 'smooth' }); }}>How It Works</a>
          </div>
        </motion.div>

        <Stage3D scene="hero" className="hero-3d-stage" label="An open parcel with a phone rising from it inside a shield, with an invoice and a return label. Click the box." fallback={css} />
      </div>
    </section>
  );
}
