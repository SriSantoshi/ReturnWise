import { seedPurchases, seedRepairs } from '../data/mockData';

const KEY = 'returnwise-demo-v1';
const clone = (v) => JSON.parse(JSON.stringify(v));
let memory;

export function read() {
  if (!memory) {
    try { memory = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage unavailable */ }
    memory ||= clone({ purchases: seedPurchases, repairs: seedRepairs });
  }
  return memory;
}

export function write(next) {
  memory = next;
  try {
    // Object URLs for uploaded files only live for this browser session.
    localStorage.setItem(KEY, JSON.stringify(next, (k, v) => (k === 'url' ? null : v)));
  } catch { /* keep the in-memory copy */ }
}

export function reset() {
  memory = clone({ purchases: seedPurchases, repairs: seedRepairs });
  write(memory);
}

export const delay = (value, ms = 250) => new Promise((r) => setTimeout(() => r(clone(value)), ms));
