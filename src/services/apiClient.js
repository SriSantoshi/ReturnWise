/** Empty means "same origin": in development Vite forwards /api to Spring Boot. */
export const API_URL = import.meta.env.VITE_API_URL || '';

// Spring Security's CookieCsrfTokenRepository puts the token in this cookie.
const csrfToken = () => document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1];

export async function request(path, { body, headers, ...options } = {}) {
  const isForm = body instanceof FormData;
  const token = options.method && csrfToken();
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(!isForm && body && { 'Content-Type': 'application/json' }),
      ...(token && { 'X-XSRF-TOKEN': decodeURIComponent(token) }),
      ...headers,
    },
    body: isForm ? body : body && JSON.stringify(body),
  });
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/api/auth/')) window.dispatchEvent(new Event('auth:expired'));
    const error = await res.json().catch(() => null);
    throw new Error(error?.message || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}
