import { useState, useMemo, useCallback } from 'react';
import { AuthContext } from './AuthContext.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { registerUserApi, loginUserApi } from '../services/authApi.js';

export default function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage('devtrack_current_user', null);
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const result = await loginUserApi(credentials);
      if (result.success && result.user) {
        setUser(result.user);
      }
      return result;
    } catch {
      return {
        success: false,
        errors: { form: 'Unable to reach authentication server. Please ensure JSON Server is running on port 3001.' },
      };
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  const signup = useCallback(async (details) => {
    setLoading(true);
    try {
      const result = await registerUserApi(details);
      if (result.success && result.user) {
        setUser(result.user);
      }
      return result;
    } catch {
      return {
        success: false,
        errors: { form: 'Unable to reach authentication server. Please ensure JSON Server is running on port 3001.' },
      };
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  const logout = useCallback(() => {
    setUser(null);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem('devtrack_skills');
        window.localStorage.removeItem('devtrack_xp');
        window.localStorage.removeItem('devtrack_learning_preferences');
      }
    } catch {
      // Ignore storage cleanup errors
    }
  }, [setUser]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      login,
      signup,
      logout,
    }),
    [user, loading, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
