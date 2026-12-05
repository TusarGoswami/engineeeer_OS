import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { QueryClientContext } from '@tanstack/react-query';
import { queryClient as appQueryClient } from '../../app/queryClient.js';
import { authService } from '../../services/auth.service.js';
import { userService } from '../../services/user.service.js';
import { AUTH_SESSION_EXPIRED_EVENT } from '../../services/api.js';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const authEpochRef = useRef(0);
  const contextQueryClient = useContext(QueryClientContext);

  const clearQueryCache = useCallback(() => {
    appQueryClient.clear();
    if (contextQueryClient && contextQueryClient !== appQueryClient) {
      contextQueryClient.clear();
    }
  }, [contextQueryClient]);

  // Silent session restore on app load
  useEffect(() => {
    let isMounted = true;
    const startEpoch = authEpochRef.current;

    const restoreSession = async () => {
      try {
        const refreshData = await authService.refresh();
        if (!isMounted || authEpochRef.current !== startEpoch) {
          return;
        }
        if (refreshData?.user) {
          setUser(refreshData.user);
        } else {
          clearQueryCache();
          setUser(null);
        }
      } catch {
        // Not logged in or expired cookie — expected for unauthenticated visitors
        if (isMounted && authEpochRef.current === startEpoch) {
          clearQueryCache();
          setUser(null);
        }
      } finally {
        if (isMounted && authEpochRef.current === startEpoch) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    const handleSessionExpired = () => {
      if (isMounted) {
        setUser(null);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    }

    return () => {
      isMounted = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
      }
    };
  }, [clearQueryCache]);

  const login = useCallback(
    async credentials => {
      const epoch = ++authEpochRef.current;
      setError(null);
      setIsLoading(true);
      try {
        const data = await authService.login(credentials);
        if (authEpochRef.current === epoch) {
          clearQueryCache();
          setUser(data.user);
        }
        return data;
      } catch (err) {
        if (authEpochRef.current === epoch) {
          const message =
            err.response?.data?.error?.message || 'Login failed. Please check your credentials.';
          setError(message);
        }
        throw err;
      } finally {
        if (authEpochRef.current === epoch) {
          setIsLoading(false);
        }
      }
    },
    [clearQueryCache]
  );

  const register = useCallback(
    async userData => {
      const epoch = ++authEpochRef.current;
      setError(null);
      setIsLoading(true);
      try {
        const data = await authService.register(userData);
        if (authEpochRef.current === epoch) {
          clearQueryCache();
          setUser(data.user);
        }
        return data;
      } catch (err) {
        if (authEpochRef.current === epoch) {
          const message = err.response?.data?.error?.message || 'Registration failed.';
          setError(message);
        }
        throw err;
      } finally {
        if (authEpochRef.current === epoch) {
          setIsLoading(false);
        }
      }
    },
    [clearQueryCache]
  );

  const loginWithGoogle = useCallback(
    async (code, redirectUri) => {
      const epoch = ++authEpochRef.current;
      setError(null);
      setIsLoading(true);
      try {
        const data = await authService.googleOAuth(code, redirectUri);
        if (authEpochRef.current === epoch) {
          clearQueryCache();
          setUser(data.user);
        }
        return data;
      } catch (err) {
        if (authEpochRef.current === epoch) {
          const message =
            err.response?.data?.error?.message ||
            err.response?.data?.message ||
            'Google login failed.';
          setError(message);
        }
        throw err;
      } finally {
        if (authEpochRef.current === epoch) {
          setIsLoading(false);
        }
      }
    },
    [clearQueryCache]
  );

  const loginWithGitHub = useCallback(
    async (code, redirectUri) => {
      const epoch = ++authEpochRef.current;
      setError(null);
      setIsLoading(true);
      try {
        const data = await authService.githubOAuth(code, redirectUri);
        if (authEpochRef.current === epoch) {
          clearQueryCache();
          setUser(data.user);
        }
        return data;
      } catch (err) {
        if (authEpochRef.current === epoch) {
          const message =
            err.response?.data?.error?.message ||
            err.response?.data?.message ||
            'GitHub login failed.';
          setError(message);
        }
        throw err;
      } finally {
        if (authEpochRef.current === epoch) {
          setIsLoading(false);
        }
      }
    },
    [clearQueryCache]
  );

  const logout = useCallback(async () => {
    const epoch = ++authEpochRef.current;
    try {
      await authService.logout();
    } finally {
      if (authEpochRef.current === epoch) {
        clearQueryCache();
        setUser(null);
      }
    }
  }, [clearQueryCache]);

  const updateUser = useCallback(async updateData => {
    const updated = await userService.updateMe(updateData);
    setUser(updated);
    return updated;
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    loginWithGoogle,
    loginWithGitHub,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useOptionalAuth = () => useContext(AuthContext);

export default AuthContext;
