import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { purchaseService, isMock, DEMO_STEP_MS } from '../services/purchaseService';
import { useAuth } from './useAuth';

const Store = createContext(null);
export const useStore = () => useContext(Store);

const LABELS = { requested: 'return requested', picked_up: 'picked up', received: 'return received', refund_processing: 'refund processing', refunded: 'refund completed' };
const p_label = (p) => (p.refundNote === 'approved' ? 'refund approved' : p.refundNote === 'failed' ? 'refund failed' : LABELS[p.returnStatus]);

export function StoreProvider({ children }) {
  const [state, setState] = useState({ purchases: [], repairs: [], loading: true, error: null });
  const [toast, setToast] = useState(null);
  const email = useAuth().user?.email;

  const seen = useRef(null);
  const refresh = useCallback(async () => {
    try {
      const [purchases, repairs] = await Promise.all([purchaseService.list(), purchaseService.listRepairs()]);
      // Tell the user when tracking moves a return forward.
      const key = (p) => `${p.returnStatus}|${p.refundNote}`;
      if (seen.current) {
        const moved = purchases.find((p) => seen.current.has(p.id) && seen.current.get(p.id) !== key(p) && p.returnStatus);
        if (moved) setToast({ message: `${moved.name}: ${p_label(moved)}`, id: Date.now() });
      }
      seen.current = new Map(purchases.map((p) => [p.id, key(p)]));
      setState({ purchases, repairs, loading: false, error: null });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  }, []);
  // Load after sign-in, and drop the data again on logout.
  useEffect(() => {
    if (email) refresh();
    else setState({ purchases: [], repairs: [], loading: true, error: null });
  }, [email, refresh]);

  // While any return is in progress, check for updates. A Spring Boot app can keep this
  // polling, or later switch to Server-Sent Events.
  const active = state.purchases.some((p) => p.returnStatus && p.returnStatus !== 'refunded');
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => { if (!document.hidden) refresh(); }, isMock ? Math.min(5000, DEMO_STEP_MS / 2) : 15000);
    return () => clearInterval(id);
  }, [active, refresh]);

  const notify = useCallback((message, bad) => setToast({ message, bad, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  /** Run a service call, refresh, and report the outcome. */
  const run = useCallback(async (action, message) => {
    try {
      const result = await action(purchaseService);
      await refresh();
      if (message) notify(message);
      return result || true;
    } catch (e) {
      notify(e.message, true);
      return false;
    }
  }, [refresh, notify]);

  return (
    <Store.Provider value={{ ...state, run, notify, refresh }}>
      {children}
      <div className="toast-wrap" role="status" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div key={toast.id} className={`toast ${toast.bad ? 'bad' : ''}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
              {toast.bad ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />} {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Store.Provider>
  );
}
