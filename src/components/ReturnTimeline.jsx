import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { RETURN_STEPS, stepIndex } from '../utils/status';

export default function ReturnTimeline({ status }) {
  const at = stepIndex(status);
  return (
    <ol className="r-steps">
      <motion.i className="r-fill" initial={{ '--p': 0 }} animate={{ '--p': Math.max(at, 0) / 4 }} transition={{ duration: 1, ease: 'easeOut' }} />
      {RETURN_STEPS.map((s, i) => (
        <li key={s.key} className={i < at || status === 'refunded' ? 'done' : i === at ? 'now' : ''}>
          <span>{i < at || status === 'refunded' ? <Check size={13} /> : null}</span>{s.label}
        </li>
      ))}
    </ol>
  );
}
