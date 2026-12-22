import { motion } from 'framer-motion';
import { ShieldCheck, Undo2 } from 'lucide-react';
import ProductArt from './ProductArt';

const Bars = () => <span className="barcode" aria-hidden="true">{[2,1,3,1,1,4,2,1,3,2,1,1,4,1,2,3].map((w, i) => <i key={i} style={{ width: w }} />)}</span>;

const Item = ({ className, delay, children }) => (
  <motion.div className={`a-item ${className}`} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, type: 'spring', stiffness: 70, damping: 14 }}>
    <div className="bob" style={{ animationDelay: `${-delay * 6}s` }}>{children}</div>
  </motion.div>
);

export default function AuthVisual() {
  return (
    <div className="a-scene" aria-hidden="true">
      <div className="a-rings"><i /><i /><i /></div>
      <Item className="a-box" delay={0.1}>
        <div className="cube">
          <div className="face cube-front"><div className="ship-label"><b>ReturnWise</b><span>Delivered purchase</span><Bars /></div></div>
          <div className="face cube-side" /><div className="face cube-top" />
        </div>
      </Item>
      <Item className="a-return" delay={0.3}>
        <div className="return-label"><b><Undo2 size={15} />Return label</b><span>Pickup requested</span><Bars /></div>
      </Item>
      <Item className="a-invoice" delay={0.4}>
        <div className="paper"><b>Tax invoice</b><small>Sample</small><p><span>Headphones</span><span>₹12,490</span></p><hr /><p><strong>Total</strong><strong>₹12,490</strong></p></div>
      </Item>
      <Item className="a-warranty" delay={0.5}>
        <div className="w-card"><ShieldCheck size={26} /><div><b>Warranty card</b><span>12 months cover</span></div><div className="chip" /><span className="w-num">KA · 900</span></div>
      </Item>
      <Item className="a-product" delay={0.6}><ProductArt art="headphones" hue={172} /></Item>
    </div>
  );
}
