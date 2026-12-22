/**
 * All authentication lives here.
 *
 * MOCK AUTHENTICATION IS TEMPORARY AND PROVIDES NO SECURITY. It accepts any well-formed
 * details and exists only so the screens and routes can be built. Passwords are never
 * stored or sent anywhere. Spring Security must do the real checking later.
 */
import { request } from './apiClient';

const KEY = 'returnwise-mock-session';
const wait = (value, ms = 800) => new Promise((r) => setTimeout(() => r(value), ms));

const nameFrom = (email) => email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/** Keeps only name and email. "Remember me" decides how long they last. */
function keep(user, remember) {
  try {
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(KEY);
    (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(user));
  } catch { /* storage blocked: stay signed in until the page reloads */ }
}

const mock = {
  currentUser: async () => {
    try { return JSON.parse(sessionStorage.getItem(KEY) || localStorage.getItem(KEY)); } catch { return null; }
  },
  login: async ({ email, remember }) => {
    const user = { name: nameFrom(email), email };
    await wait();
    keep(user, remember);
    return user;
  },
  register: async ({ fullName, email }) => {
    const user = { name: fullName, email };
    await wait();
    keep(user, false);
    return user;
  },
  // An address containing "fail" shows the error state.
  forgotPassword: async ({ email }) => {
    await wait();
    if (email.toLowerCase().includes('fail')) throw new Error('We couldn’t send the link. Check the address and try again.');
  },
  logout: async () => {
    try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch { /* nothing stored */ }
  },
};

// Spring Security keeps the session in an HttpOnly cookie, so nothing is stored here.
const http = {
  currentUser: () => request('/api/auth/me').catch(() => null),
  login: (body) => request('/api/auth/login', { method: 'POST', body }),
  register: (body) => request('/api/auth/register', { method: 'POST', body }),
  forgotPassword: (body) => request('/api/auth/forgot-password', { method: 'POST', body }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
};

// Separate from the data switch, so you can build the other endpoints before login.
export const isMockAuth = import.meta.env.VITE_USE_MOCK_AUTH !== 'false';
export const authService = isMockAuth ? mock : http;
