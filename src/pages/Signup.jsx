import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Phone, Lock, ShieldCheck, LoaderCircle } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { Input, validEmail } from '../components/AuthFields';
import { Modal } from '../components/ui';
import { useAuth } from '../hooks/useAuth';

const strength = (p) => [p.length >= 8, /[a-z]/.test(p) && /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
const LEVELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

export default function Signup() {
  const { register } = useAuth();
  const [f, setF] = useState({ fullName: '', email: '', mobile: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [terms, setTerms] = useState(false);
  const bind = (k) => ({ value: f[k], onChange: (e) => { setF({ ...f, [k]: e.target.value }); setErrors((x) => ({ ...x, [k]: undefined, form: undefined })); }, error: errors[k] });
  const level = f.password.length < 8 ? 0 : strength(f.password);

  const submit = async (e) => {
    e.preventDefault();
    const mobile = f.mobile.replace(/[\s-]/g, '');
    const next = {};
    if (f.fullName.trim().length < 2) next.fullName = 'Enter your full name.';
    if (!validEmail(f.email)) next.email = 'Enter an email address like name@example.com.';
    if (!/^(\+91)?[6-9]\d{9}$/.test(mobile)) next.mobile = 'Enter a 10-digit mobile number, with or without +91.';
    if (f.password.length < 8) next.password = 'Use at least 8 characters.';
    if (f.confirm !== f.password || !f.confirm) next.confirm = 'The passwords don’t match.';
    if (!f.terms) next.terms = 'Accept the terms to create an account.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await register({ fullName: f.fullName.trim(), email: f.email.trim(), mobile, password: f.password });
    } catch (err) { setErrors({ form: err.message }); setBusy(false); }
  };

  return (
    <AuthLayout title="Create your account" text="Keep every purchase protected from one place." note="No account is really created, and your password is not saved.">
      <form className="a-form" onSubmit={submit} noValidate>
        <Input id="fullName" label="Full name" icon={User} autoComplete="name" {...bind('fullName')} />
        <Input id="email" label="Email address" type="email" icon={Mail} autoComplete="email" {...bind('email')} />
        <Input id="mobile" label="Mobile number" type="tel" icon={Phone} autoComplete="tel" placeholder="98765 43210" {...bind('mobile')} />
        <Input id="password" label="Password" type="password" icon={Lock} autoComplete="new-password" {...bind('password')} />
        {f.password && <div className={`strength s${level}`}><i /><i /><i /><i /><span>{LEVELS[level]}</span></div>}
        <Input id="confirm" label="Confirm password" type="password" icon={ShieldCheck} autoComplete="new-password" {...bind('confirm')} />
        <div>
          <div className="a-row start">
            <label className="check"><input type="checkbox" checked={f.terms} onChange={(e) => setF({ ...f, terms: e.target.checked })} />I accept the</label>
            <button type="button" className="text-link" onClick={() => setTerms(true)}>terms and conditions</button>
          </div>
          {errors.terms && <small className="form-error" role="alert">{errors.terms}</small>}
        </div>
        {errors.form && <p className="a-alert bad" role="alert">{errors.form}</p>}
        <button className="btn primary lg" disabled={busy}>{busy && <LoaderCircle size={18} className="spin" />}{busy ? 'Creating account' : 'Create Account'}</button>
      </form>
      <p className="a-switch">Already have an account? <Link to="/login" className="text-link">Sign in</Link></p>
      <Modal open={terms} onClose={() => setTerms(false)} title="Terms and conditions">
        <p>This is placeholder text for a demo. ReturnWise helps you keep records of purchases. It does not process returns or decide warranty claims. Replace this with reviewed terms and a privacy policy before real users sign up.</p>
        <div className="form-actions"><button className="btn primary" onClick={() => { setF((v) => ({ ...v, terms: true })); setTerms(false); }}>Accept terms</button></div>
      </Modal>
    </AuthLayout>
  );
}
