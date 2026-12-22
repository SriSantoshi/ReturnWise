import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { X, PackageOpen, ShieldCheck } from 'lucide-react';

export const Logo = () => (
  <Link to="/" className="logo"><span className="logo-mark"><ShieldCheck size={19} /></span>ReturnWise</Link>
);

export const Badge = ({ tone = 'blue', children }) => <span className={`badge ${tone}`}>{children}</span>;

export function Counter({ value, format = (n) => n }) {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!visible) return undefined;
    if (reduced) { setN(value); return undefined; }
    const c = animate(0, value, { duration: 1.1, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [value, visible, reduced]);
  return <span ref={ref}>{format(n)}</span>;
}

export const Progress = ({ value, tone = 'blue', label }) => (
  <div className={`progress ${tone}`} role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
    <motion.i initial={{ width: 0 }} whileInView={{ width: `${Math.min(100, Math.max(0, value))}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: 'easeOut' }} />
  </div>
);

export function Modal({ open, onClose, title, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    ref.current?.focus();
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !ref.current) return;
      const items = ref.current.querySelectorAll('button, input, select, textarea, a[href]');
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; previous?.focus?.(); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div ref={ref} tabIndex={-1} className="modal" role="dialog" aria-modal="true" aria-label={title} initial={{ y: 30, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20 }}>
            <header><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></header>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const Field = ({ label, children }) => <label className="field"><span>{label}</span>{children}</label>;

export const Empty = ({ title, text, children }) => (
  <div className="empty"><PackageOpen size={38} /><h3>{title}</h3><p>{text}</p>{children}</div>
);

export const Skeletons = () => (
  <div className="grid cards" aria-busy="true" aria-label="Loading">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton" />)}</div>
);

export const PageHead = ({ title, text, children }) => (
  <div className="page-head"><div><h1>{title}</h1><p>{text}</p></div><div className="row">{children}</div></div>
);

export function Tabs({ options, value, onChange, id }) {
  return (
    <div className="tabs">
      {options.map(([key, label, count]) => (
        <button key={key} className={value === key ? 'on' : ''} onClick={() => onChange(key)} aria-pressed={value === key}>
          {value === key && <motion.i layoutId={id} className="tab-pill" />}
          <span>{label}{count !== undefined && <em>{count}</em>}</span>
        </button>
      ))}
    </div>
  );
}
