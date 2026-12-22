/** The only module the UI talks to. Each method has a mock and an HTTP version. */
import { API_URL, request } from './apiClient';
import { read, write, reset, delay } from './mockDb';
import { assessEligibility } from '../utils/eligibility';
import { artByCategory } from '../data/mockData';
import { addDays, addMonths } from '../utils/dates';

const patch = (id, changes) => {
  const db = read();
  write({ ...db, purchases: db.purchases.map((p) => (p.id === id ? { ...p, ...changes } : p)) });
  return delay(read().purchases.find((p) => p.id === id));
};

/** Picture settings are a front-end concern, so the API never has to store them. */
function decorate(p) {
  const id = String(p.id);
  const hue = [...id].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 360;
  return { ...p, id, art: p.art || artByCategory[p.category] || 'backpack', hue: p.hue ?? hue };
}

/** Java ids are numbers, but routes and form fields are strings. */
const fromServer = (p) => decorate({
  ...p,
  policy: p.policy || { covers: [], excludes: [] },
  invoice: p.invoice && { ...p.invoice, url: p.invoice.url && `${API_URL}${p.invoice.url}` },
});
const repairFromServer = (r) => ({ ...r, id: String(r.id), productId: String(r.productId) });

const PREFS_KEY = 'returnwise-prefs';
const DEFAULT_PREFS = { name: '', email: '', returns: true, warranty: true };

/**
 * TEMPORARY SIMULATED TRACKER. A real one runs on the server (courier and retailer updates).
 * Here every return moves one step each DEMO_STEP_MS, so you can watch it happen.
 */
export const DEMO_STEP_MS = 10000;
const FLOW = ['requested', 'picked_up', 'received', 'refund_processing'];
function advance(p, at) {
  const event = (status) => ({ status, at });
  if (p.returnStatus === 'refund_processing' && !p.refundNote) return { ...p, refundNote: 'approved', returnUpdatedAt: at, events: [...p.events, event('approved')] };
  if (p.returnStatus === 'refund_processing') return { ...p, returnStatus: 'refunded', refundNote: null, returnUpdatedAt: at, events: [...p.events, event('refunded')] };
  const next = FLOW[FLOW.indexOf(p.returnStatus) + 1];
  return { ...p, returnStatus: next, returnUpdatedAt: at, events: [...p.events, event(next)] };
}
function track() {
  const db = read(), now = Date.now();
  let changed = false;
  const purchases = db.purchases.map((p) => {
    if (!p.returnStatus || p.returnStatus === 'refunded') return p;
    let q = p.returnUpdatedAt ? p : { ...p, returnUpdatedAt: now, events: p.events || [] };
    changed ||= q !== p;
    while (q.returnStatus !== 'refunded' && now - q.returnUpdatedAt >= DEMO_STEP_MS) { q = advance(q, q.returnUpdatedAt + DEMO_STEP_MS); changed = true; }
    return q;
  });
  if (changed) write({ ...db, purchases });
}

const mock = {
  getPreferences: async () => {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || DEFAULT_PREFS; } catch { return DEFAULT_PREFS; }
  },
  savePreferences: async (prefs) => {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { throw new Error('Your browser blocked saving.'); }
    return prefs;
  },
  list: () => { track(); return delay(read().purchases, 500); },
  listRepairs: () => delay(read().repairs),
  // Works out the fields that Spring Boot will calculate later.
  create: ({ returnWindowDays, warrantyMonths, ...data }) => {
    const db = read();
    const item = decorate({
      ...data,
      id: `p${Date.now()}`,
      returnDeadline: addDays(data.deliveredDate, returnWindowDays),
      warrantyStart: data.deliveredDate,
      warrantyEnd: addMonths(data.deliveredDate, warrantyMonths),
      serial: 'Not recorded',
      returnStatus: null,
      invoice: null,
      policy: {
        covers: ['Manufacturing defects (check your warranty card for the full terms)'],
        excludes: ['Physical damage', 'Water or liquid damage', 'Unauthorised repairs'],
      },
    });
    write({ ...db, purchases: [item, ...db.purchases] });
    return delay(item);
  },
  // The user only starts a return. Every later step is tracked automatically.
  requestReturn: (id) => patch(id, { returnStatus: 'requested', refundNote: null, returnUpdatedAt: Date.now(), events: [{ status: 'requested', at: Date.now() }] }),
  attachInvoice: (id, file, number) => patch(id, { invoice: { number, fileName: file.name, type: file.type, url: URL.createObjectURL(file) } }),
  addRepair: (data) => {
    const db = read();
    const item = { ...data, id: `r${Date.now()}` };
    write({ ...db, repairs: [item, ...db.repairs] });
    return delay(item);
  },
  checkEligibility: (id, answers) => delay(assessEligibility(read().purchases.find((p) => p.id === id), answers), 1400),
  reset: () => { reset(); return delay(true); },
};

const http = {
  getPreferences: () => request('/api/preferences'),
  savePreferences: (prefs) => request('/api/preferences', { method: 'PUT', body: prefs }),
  list: async () => (await request('/api/purchases')).map(fromServer),
  listRepairs: async () => (await request('/api/repairs')).map(repairFromServer),
  create: async (data) => fromServer(await request('/api/purchases', { method: 'POST', body: data })),
  requestReturn: async (id) => fromServer(await request(`/api/purchases/${id}/return-request`, { method: 'POST' })),
  attachInvoice: async (id, file, number) => {
    const form = new FormData();
    form.append('file', file);
    form.append('number', number);
    return fromServer(await request(`/api/purchases/${id}/invoice`, { method: 'POST', body: form }));
  },
  addRepair: async (data) => repairFromServer(await request('/api/repairs', { method: 'POST', body: data })),
  checkEligibility: (id, answers) => request(`/api/purchases/${id}/eligibility`, { method: 'POST', body: answers }),
  reset: () => Promise.reject(new Error('Reset is only available with demo data.')),
};

// Mock data stays on until .env.local says VITE_USE_MOCK=false.
export const isMock = import.meta.env.VITE_USE_MOCK !== 'false';
export const purchaseService = isMock ? mock : http;
