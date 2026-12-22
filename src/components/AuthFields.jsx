import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function Input({ id, label, icon: Icon, error, type = 'text', ...props }) {
  const [show, setShow] = useState(false);
  const password = type === 'password';
  return (
    <div className={`a-field ${error ? 'invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div>
        <Icon size={18} />
        <input id={id} type={password && show ? 'text' : type} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
        {password && <button type="button" onClick={() => setShow(!show)} aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
      </div>
      {error && <small id={`${id}-error`} role="alert">{error}</small>}
    </div>
  );
}

export const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
