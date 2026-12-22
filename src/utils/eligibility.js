import { daysLeft, formatDate } from './dates';

/**
 * Rule-based preliminary check. No AI model is involved.
 * A backend can replace this behind purchaseService.checkEligibility().
 */
export function assessEligibility(p, a) {
  const reasons = [];
  const add = (ok, text) => reasons.push({ ok, text });
  const left = daysLeft(p.warrantyEnd);
  let excluded = false;
  let verify = false;

  if (p.returnStatus === 'refunded') { excluded = true; add('no', 'This purchase was refunded, so its warranty no longer applies to you.'); }
  if (left < 0) { excluded = true; add('no', `The warranty ended on ${formatDate(p.warrantyEnd)}.`); }
  else add('yes', `The warranty is in date until ${formatDate(p.warrantyEnd)}.`);

  if (a.physical === 'yes') { excluded = true; add('no', 'Accidental or physical damage is listed as an exclusion.'); }
  else if (a.physical === 'no') add('yes', 'You reported no physical damage.');
  else { verify = true; add('unsure', 'Physical damage needs to be inspected.'); }

  if (a.water === 'yes') { excluded = true; add('no', 'Liquid damage is listed as an exclusion.'); }
  else if (a.water === 'no') add('yes', 'You reported no water or liquid exposure.');
  else { verify = true; add('unsure', 'Liquid exposure needs to be checked by a technician.'); }

  if (a.repair === 'unauthorised') { verify = true; add('unsure', 'Repair outside an authorised centre can void cover. The service provider has to confirm.'); }
  else if (a.repair === 'authorised') add('yes', 'Earlier repair was done at an authorised centre.');
  else if (a.repair === 'none') add('yes', 'No earlier repairs.');
  else { verify = true; add('unsure', 'Repair history is unknown.'); }

  if (!p.invoice) { verify = true; add('unsure', 'No invoice is attached. You will usually need proof of purchase.'); }
  else add('yes', `Invoice ${p.invoice.number} is available as proof of purchase.`);

  if (a.started === 'after_event') { verify = true; add('unsure', 'The fault started after a drop, surge or other event, which may not count as a manufacturing defect.'); }

  const verdict = excluded ? 'excluded' : verify ? 'verify' : 'covered';
  return { verdict, reasons, policy: p.policy };
}
