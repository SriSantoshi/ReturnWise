import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useStore } from '../hooks/useStore';

export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const { notify } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !ref.current.contains(e.target))) setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  if (!user) return null;
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <div className="profile" ref={ref}>
      <button className="profile-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Account menu for ${user.name}`}>
        <span className="avatar">{initials}</span><ChevronDown size={15} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="pop profile-pop" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <div className="profile-id"><span className="avatar">{initials}</span><div><b>{user.name}</b><span>{user.email}</span></div></div>
            <Link to="/app/settings"><Settings size={16} />Settings</Link>
            <button onClick={() => logout().catch((e) => notify(e.message, true))}><LogOut size={16} />Log out</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
