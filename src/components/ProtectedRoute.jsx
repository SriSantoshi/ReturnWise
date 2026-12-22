import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Checking = () => <div className="auth-check" role="status">Checking your sign-in…</div>;

/** Sends visitors who aren't signed in to Login, or to the landing page right after logout. */
export function ProtectedRoute({ children }) {
  const { user, ready, leaving } = useAuth();
  const location = useLocation();
  if (!ready) return <Checking />;
  if (!user) return leaving ? <Navigate to="/" replace /> : <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

/** Login and Sign Up: signed-in users go straight to where they were heading. */
export function GuestRoute({ children }) {
  const { user, ready } = useAuth();
  const { state } = useLocation();
  if (!ready) return <Checking />;
  return user ? <Navigate to={state?.from || '/app'} replace /> : children;
}
