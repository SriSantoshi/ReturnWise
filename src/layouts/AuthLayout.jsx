import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, FlaskConical } from 'lucide-react';
import { Logo } from '../components/ui';
import AuthVisual from '../components/AuthVisual';
import { isMockAuth } from '../services/authService';

export default function AuthLayout({ title, text, note, children }) {
  return (
    <div className="auth">
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <aside className="auth-visual">
        <Logo />
        <AuthVisual />
        <div><h2>Every Purchase. Protected.</h2><p>Returns, refunds, warranties and invoices for the things you already own.</p></div>
      </aside>
      <main className="auth-main">
        <Link to="/" className="back"><ArrowLeft size={16} />Home</Link>
        <motion.div className="auth-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="auth-brand"><Logo /><span>Every Purchase. Protected.</span></div>
          <h1>{title}</h1>
          <p className="muted">{text}</p>
          {children}
          {isMockAuth && <p className="mock-note"><FlaskConical size={16} /><span><b>Temporary mock sign-in.</b> {note} Don’t type a real password.</span></p>}
        </motion.div>
      </main>
    </div>
  );
}
