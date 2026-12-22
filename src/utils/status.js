import { daysLeft } from './dates';

export const RETURN_STEPS = [
  { key: 'requested', label: 'Return requested' },
  { key: 'picked_up', label: 'Picked up' },
  { key: 'received', label: 'Return received' },
  { key: 'refund_processing', label: 'Refund processing' },
  { key: 'refunded', label: 'Refund completed' },
];
export const stepIndex = (status) => RETURN_STEPS.findIndex((s) => s.key === status);

/** pending, processing, approved, failed or completed. */
export const refundState = (p) => p.returnStatus === 'refunded' ? 'completed'
  : p.returnStatus === 'refund_processing' ? p.refundNote || 'processing' : 'pending';

export const returnState = (p) => p.returnStatus || (daysLeft(p.returnDeadline) >= 0 ? 'eligible' : 'expired');
export const warrantyState = (p) => {
  if (p.returnStatus === 'refunded') return 'void';
  const d = daysLeft(p.warrantyEnd);
  return d < 0 ? 'expired' : d <= 60 ? 'expiring' : 'active';
};
export const inProgress = (p) => ['requested', 'picked_up', 'received'].includes(p.returnStatus);

export const orderStatus = (p) => {
  const s = returnState(p);
  if (s === 'eligible') return { label: 'Return window open', tone: daysLeft(p.returnDeadline) <= 3 ? 'amber' : 'teal' };
  if (s === 'refunded') return { label: 'Refunded', tone: 'muted' };
  if (s === 'refund_processing') return { label: 'Refund processing', tone: 'violet' };
  if (s !== 'expired') return { label: RETURN_STEPS[stepIndex(s)].label, tone: 'blue' };
  const w = warrantyState(p);
  if (w === 'active') return { label: 'Under warranty', tone: 'blue' };
  if (w === 'expiring') return { label: 'Warranty ending', tone: 'amber' };
  return { label: 'Warranty expired', tone: 'muted' };
};

export const WARRANTY_LABEL = { active: 'Active', expiring: 'Expiring soon', expired: 'Expired', void: 'Ended with refund' };
export const WARRANTY_TONE = { active: 'teal', expiring: 'amber', expired: 'muted', void: 'muted' };

export const deadlines = (purchases) => purchases
  .flatMap((p) => [
    returnState(p) === 'eligible' && { id: `r-${p.id}`, p, type: 'Return window closes', date: p.returnDeadline, days: daysLeft(p.returnDeadline) },
    warrantyState(p) === 'expiring' && { id: `w-${p.id}`, p, type: 'Warranty ends', date: p.warrantyEnd, days: daysLeft(p.warrantyEnd) },
  ])
  .filter(Boolean)
  .sort((a, b) => a.days - b.days);
