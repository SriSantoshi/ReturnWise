import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll } from 'framer-motion';
import { Menu, X, PackagePlus, CalendarClock, BellRing } from 'lucide-react';
import { Logo } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import ProductArt from '../components/ProductArt';
import Hero from '../landing/Hero';
import Journey from '../landing/Journey';
import Features from '../landing/Features';

const LINKS = [['journey', 'Journey'], ['features', 'Features'], ['how', 'How It Works']];
const STEPS = [
  [PackagePlus, 'Add or import your delivered purchases', 'Enter the product, retailer and delivery date. In this demo you add them by hand or load sample data.'],
  [CalendarClock, 'Track returns, warranties, and invoices', 'Deadlines are worked out for you and each bill stays with its product.'],
  [BellRing, 'Get reminders and assistance when needed', 'See what needs action first, and check likely warranty cover before you travel to a service centre.'],
];
const go = (e, id) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };

export default function Landing() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 30);
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <motion.div className="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <header className={`nav ${solid || open ? 'solid' : ''}`}>
        <div className="wrap nav-in">
          <Logo />
          <nav className={open ? 'open' : ''}>
            {LINKS.map(([id, l]) => <a key={id} href={`#${id}`} onClick={(e) => { go(e, id); setOpen(false); }}>{l}</a>)}
            {user ? <Link to="/app" className="btn primary">Open dashboard</Link> : <>
              <Link to="/login" className="nav-login">Log in</Link>
              <Link to="/signup" className="btn primary">Sign up</Link>
            </>}
          </nav>
          <button className="icon-btn menu" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        </div>
        <motion.i className="scroll-bar" style={{ scaleX: scrollYProgress }} />
      </header>
      <main>
        <Hero />
        <div className="ticker" aria-hidden="true"><div>{[0, 1].map((k) => ['Return windows', 'Refund status', 'Warranty cards', 'Invoices', 'Repair records', 'Delivery dates'].map((t) => <span key={k + t}>{t}</span>))}</div></div>
        <Journey />
        <Features />
        <section className="section wrap" id="how">
          <div className="section-head"><h2>Three steps, then it looks after itself</h2></div>
          <ol className="steps">
            <motion.i className="steps-line" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }} />
            {STEPS.map(([Icon, title, text], i) => (
              <motion.li key={title} initial={{ y: 30 }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}>
                <span className="step-num">{i + 1}</span><Icon size={28} /><h3>{title}</h3><p>{text}</p>
              </motion.li>
            ))}
          </ol>
        </section>
        <section className="cta">
          <div className="cta-art a" aria-hidden="true"><ProductArt art="watch" hue={175} /></div>
          <div className="cta-art b" aria-hidden="true"><ProductArt art="backpack" hue={38} /></div>
          <motion.div initial={{ scale: 0.94 }} whileInView={{ scale: 1 }} viewport={{ once: true }}>
            <h2>Never Lose Track of a Return or Warranty Again.</h2>
            <p>{user ? 'Your dashboard is ready.' : 'Sign in to look around the demo with sample purchases.'}</p>
            <Link to="/app" className="btn primary lg">Explore ReturnWise</Link>
          </motion.div>
        </section>
      </main>
      <footer className="wrap foot"><Logo /><span>Every Purchase. Protected.</span><small>Demo with sample data. Not connected to any retailer or manufacturer.</small></footer>
    </motion.div>
  );
}
