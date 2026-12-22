import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, Package, Undo2, IndianRupee, ShieldCheck, Sparkles, FileText, Wrench, Settings, Menu, X, Bell } from 'lucide-react';
import { Logo, Skeletons, Empty } from '../components/ui';
import ProductArt from '../components/ProductArt';
import { useStore } from '../hooks/useStore';
import ProfileMenu from '../components/ProfileMenu';
import { isMock } from '../services/purchaseService';
import { deadlines } from '../utils/status';
import { plural } from '../utils/dates';

export const NAV = [
  ['', 'Overview', LayoutDashboard], ['orders', 'My Orders', Package], ['returns', 'Return Tracker', Undo2], ['refunds', 'Refund Tracker', IndianRupee],
  ['warranty', 'Warranty Vault', ShieldCheck], ['assist', 'SmartAssist', Sparkles], ['invoices', 'Invoice Vault', FileText], ['repairs', 'Repair History', Wrench], ['settings', 'Settings', Settings],
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const { purchases, loading, error, refresh } = useStore();
  const due = deadlines(purchases);
  useEffect(() => { setOpen(false); setBell(false); }, [pathname]);

  return (
    <div className="shell">
      <aside className={`side ${open ? 'open' : ''}`}>
        <div className="side-top"><Logo /><button className="icon-btn menu" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
        <nav>
          {NAV.map(([to, label, Icon]) => (
            <NavLink key={label} to={`/app${to ? `/${to}` : ''}`} end={!to}>
              {({ isActive }) => <>{isActive && <motion.i layoutId="side-pill" className="side-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}<Icon size={18} /><span>{label}</span></>}
            </NavLink>
          ))}
        </nav>
        {isMock && <p className="demo-note">Demo mode. Sample data is saved in this browser only.</p>}
      </aside>
      {open && <div className="side-scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <header className="top">
          <button className="icon-btn menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <span className="top-title">Every Purchase. Protected.</span>
          <div className="bell">
            <button className="icon-btn" onClick={() => setBell(!bell)} aria-label={`Reminders, ${due.length}`} aria-expanded={bell}><Bell size={19} />{due.length > 0 && <b>{due.length}</b>}</button>
            <AnimatePresence>
              {bell && (
                <motion.div className="pop" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                  <h3>Reminders</h3>
                  {due.length === 0 && <p>Nothing is due soon.</p>}
                  {due.map((d) => (
                    <Link key={d.id} to={`/app/orders/${d.p.id}`} onClick={() => setBell(false)}>
                      <ProductArt {...d.p} alt="" /><span><b>{d.p.name}</b>{d.type} {d.days === 0 ? 'today' : `in ${plural(d.days, 'day')}`}</span>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <ProfileMenu />
        </header>
        <main className="content">
          <motion.div key={pathname} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            {loading ? <Skeletons /> : error ? <Empty title="Your purchases didn’t load" text={error}><button className="btn primary" onClick={refresh}>Try again</button></Empty> : outlet}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
