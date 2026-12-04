import { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { RouteFallback } from './RouteFallback.jsx';

const PUBLIC_ENTRY_PATHS = new Set(['/', '/login', '/register', '/signup']);

/**
 * Route guard for public entry/auth routes (`/`, `/login`, `/signup`, `/register`).
 * Waits once for initial session restoration to avoid authenticated landing flashes,
 * without unmounting active form state during subsequent login/register submissions.
 */
export const PublicOnlyRoute = ({ children, redirectTo = '/dashboard' }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [hasInitialized, setHasInitialized] = useState(() => !isLoading);

  useEffect(() => {
    if (!isLoading) {
      setHasInitialized(true);
    }
  }, [isLoading]);

  if (!hasInitialized && isLoading) {
    return <RouteFallback fullScreen label="Checking EngineerOS workspace session" />;
  }

  if (isAuthenticated) {
    const fromState = location.state?.from;
    const safeFrom =
      fromState &&
      typeof fromState.pathname === 'string' &&
      fromState.pathname.startsWith('/') &&
      !fromState.pathname.startsWith('//') &&
      !PUBLIC_ENTRY_PATHS.has(fromState.pathname)
        ? `${fromState.pathname}${fromState.search || ''}${fromState.hash || ''}`
        : null;

    return <Navigate to={safeFrom || redirectTo} replace />;
  }

  return children;
};

export default PublicOnlyRoute;

