import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const Auth = createContext(null);
export const useAuth = () => useContext(Auth);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, ready: false, leaving: false });
  const signIn = useCallback((user) => setState({ user, ready: true, leaving: false }), []);

  useEffect(() => {
    authService.currentUser().then(signIn);
    // apiClient raises this when the server says the session has ended.
    const expired = () => setState({ user: null, ready: true, leaving: false });
    window.addEventListener('auth:expired', expired);
    return () => window.removeEventListener('auth:expired', expired);
  }, [signIn]);

  const login = async (details) => signIn(await authService.login(details));
  const register = async (details) => signIn(await authService.register(details));
  const logout = async () => {
    await authService.logout();
    setState({ user: null, ready: true, leaving: true });
  };

  return <Auth.Provider value={{ ...state, login, register, logout }}>{children}</Auth.Provider>;
}
