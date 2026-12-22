import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, FileText, Wrench, Droplets, Hammer, ShieldQuestion } from 'lucide-react';
import ProductArt from '../components/ProductArt';

function Feature({ className, to, title, text, link, children }) {
  return (
    <motion.article className={`feature ${className}`} initial={{ y: 40 }} whileInView={{ y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6 }}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`); }}>
      <div className="feature-copy"><h3>{title}</h3><p>{text}</p><Link to={to} className="text-link">{link}</Link></div>
      <div className="feature-visual">{children}</div>
    </motion.article>
  );
}

function AssistDemo() {
  const [water, setWater] = useState(false);
  return (
    <div className="mini-assist">
      <div className="bubble">Did it get wet?</div>
      <div className="row">
        <button className={`choice ${!water ? 'on' : ''}`} onClick={() => setWater(false)} aria-pressed={!water}>No</button>
        <button className={`choice ${water ? 'on' : ''}`} onClick={() => setWater(true)} aria-pressed={water}><Droplets size={14} /> Yes</button>
      </div>
      <motion.div key={String(water)} className={`verdict-mini ${water ? 'excluded' : 'covered'}`} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <ShieldQuestion size={18} /> {water ? 'Likely Excluded' : 'Likely Covered'}
      </motion.div>
    </div>
  );
}

export default function Features() {
  return (
    <section className="section wrap" id="features">
      <div className="section-head"><h2>Everything that happens after checkout</h2><p>Six tools, all tied to the things you already own.</p></div>
      <div className="bento">
        <Feature className="f-track" to="/app/orders" title="Smart Order Tracking" text="Every delivered item with its dates, price and current status." link="See your orders">
          <div className="fan-stack">{[['laptop', 205, 'Laptop'], ['phone', 250, 'Smartphone'], ['watch', 175, 'Smartwatch']].map(([art, hue, n]) => <figure key={art}><ProductArt art={art} hue={hue} alt={n} /><figcaption><Check size={13} /> Delivered</figcaption></figure>)}</div>
        </Feature>
        <Feature className="f-alert" to="/app/returns" title="Return Deadline Alerts" text="Know which window closes first." link="Open return tracker">
          <div className="dial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" /><motion.circle className="arc" cx="60" cy="60" r="50" initial={{ pathLength: 0 }} whileInView={{ pathLength: 0.3 }} viewport={{ once: true }} transition={{ duration: 1.4 }} /></svg><div><b>3</b><span>days left</span></div></div>
        </Feature>
        <Feature className="f-vault" to="/app/warranty" title="Warranty Vault" text="Cover dates, terms and manufacturers in one secure place." link="View warranties">
          <div className="card-deck">{['Washer, ends in 27 days', 'Laptop, ends in 2028', 'Phone, ends next year'].map((t, i) => <div key={t} style={{ '--i': i }}><b>{t.split(',')[0]}</b><span>{t.split(', ')[1]}</span></div>)}</div>
        </Feature>
        <Feature className="f-invoice" to="/app/invoices" title="Invoice Organizer" text="Each bill filed with its product, ready when a service desk asks." link="Browse invoices">
          <div className="paper-stack">{[0, 1, 2].map((i) => <div key={i} style={{ '--i': i }}><FileText size={20} /><i /><i /><i /></div>)}</div>
        </Feature>
        <Feature className="f-assist" to="/app/assist" title="Warranty SmartAssist" text="Answer a few questions for a preliminary view of cover. Try it here." link="Run a full check">
          <AssistDemo />
        </Feature>
        <Feature className="f-repair" to="/app/repairs" title="Repair History" text="What was fixed, where, when and what it cost." link="See repair timeline">
          <ol className="mini-timeline">{[[Wrench, 'Door lock fixed', 'Washer'], [Hammer, 'Charging port replaced', 'Phone'], [Droplets, 'Drum noise serviced', 'Washer']].map(([Icon, t, d], i) => <motion.li key={t} initial={{ x: 30, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }}><span><Icon size={14} /></span><div><b>{t}</b><small>{d}</small></div></motion.li>)}</ol>
        </Feature>
      </div>
    </section>
  );
}
