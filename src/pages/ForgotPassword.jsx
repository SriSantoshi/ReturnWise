import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, MailCheck, AlertTriangle, LoaderCircle } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { Input, validEmail } from '../components/AuthFields';
import { authService, isMockAuth } from '../services/authService';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [failed, setFailed] = useState('');
  const [status, setStatus] = useState('idle');

  const submit = async (e) => {
    e.preventDefault();
    setFailed('');
    if (!validEmail(email)) return setError('Enter an email address like name@example.com.');
    setError(''); setStatus('sending');
    try { await authService.forgotPassword({ email: email.trim() }); setStatus('sent'); }
    catch (err) { setFailed(err.message); setStatus('idle'); }
    return null;
  };

  return (
    <AuthLayout title="Reset your password" text="Enter your email and we’ll send you a reset link." note="No email is sent. Use an address containing “fail” to see the error message.">
      {status === 'sent' ? (
        <motion.div className="a-success" role="status" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <span><MailCheck size={30} /></span>
          <h2>Check your email</h2>
          <p>If an account exists for {email.trim()}, a reset link is on its way.</p>
          {isMockAuth && <p className="muted">Demo only: nothing was actually sent.</p>}
          <Link to="/login" className="btn primary lg">Back to Login</Link>
        </motion.div>
      ) : (
        <>
          <form className="a-form" onSubmit={submit} noValidate>
            <Input id="email" label="Email address" type="email" icon={Mail} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
            {failed && <p className="a-alert bad" role="alert"><AlertTriangle size={17} />{failed}</p>}
            <button className="btn primary lg" disabled={status === 'sending'}>{status === 'sending' && <LoaderCircle size={18} className="spin" />}{status === 'sending' ? 'Sending' : 'Send reset link'}</button>
          </form>
          <p className="a-switch">Remembered it? <Link to="/login" className="text-link">Back to Login</Link></p>
        </>
      )}
    </AuthLayout>
  );
}
