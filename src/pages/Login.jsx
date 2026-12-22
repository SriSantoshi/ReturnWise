import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, LoaderCircle } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { Input, validEmail } from '../components/AuthFields';
import { useAuth } from '../hooks/useAuth';
import { useStore } from '../hooks/useStore';

export default function Login() {
  const { login } = useAuth();
  const { notify } = useStore();
  const [f, setF] = useState({ email: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({ value: f[k], onChange: (e) => { setF({ ...f, [k]: e.target.value }); setErrors((x) => ({ ...x, [k]: undefined, form: undefined })); }, error: errors[k] });

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!validEmail(f.email)) next.email = 'Enter an email address like name@example.com.';
    if (f.password.length < 8) next.password = 'Enter a password with at least 8 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try { await login({ ...f, email: f.email.trim() }); } catch (err) { setErrors({ form: err.message }); setBusy(false); }
  };

  return (
    <AuthLayout title="Welcome back" text="Sign in to see what needs your attention." note="Any email and any password of 8 or more characters will work.">
      <form className="a-form" onSubmit={submit} noValidate>
        <Input id="email" label="Email address" type="email" icon={Mail} autoComplete="email" {...bind('email')} />
        <Input id="password" label="Password" type="password" icon={Lock} autoComplete="current-password" {...bind('password')} />
        <div className="a-row">
          <label className="check"><input type="checkbox" checked={f.remember} onChange={(e) => setF({ ...f, remember: e.target.checked })} />Remember me</label>
          <Link to="/forgot-password" className="text-link">Forgot password?</Link>
        </div>
        {errors.form && <p className="a-alert bad" role="alert">{errors.form}</p>}
        <button className="btn primary lg" disabled={busy}>{busy && <LoaderCircle size={18} className="spin" />}{busy ? 'Signing in' : 'Sign In'}</button>
        <div className="or"><span>or</span></div>
        <button type="button" className="btn ghost lg" onClick={() => notify('Google sign-in isn’t connected yet', true)}><span className="g-mark">G</span>Sign in with Google</button>
      </form>
      <p className="a-switch">Don’t have an account? <Link to="/signup" className="text-link">Create one</Link></p>
    </AuthLayout>
  );
}
