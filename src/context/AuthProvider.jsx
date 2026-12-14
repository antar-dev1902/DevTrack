import { useMemo, useCallback } from 'react';
import { AuthContext } from './AuthContext.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { registerUser, loginUser } from '../services/authService.js';

export default function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage('devtrack_users', []);
  const [user, setUser] = useLocalStorage('devtrack_current_user', null);

  const userList = useMemo(() => (Array.isArray(users) ? users : []), [users]);

  const login = useCallback((credentials) => {
    const result = loginUser(credentials, userList);
    if (result.success) {
      setUser(result.user);
    }
    return result;
  }, [userList, setUser]);

  const signup = useCallback((details) => {
    const result = registerUser(details, userList);
    if (result.success) {
      setUsers([...userList, result.account]);
      setUser(result.user);
    }
    return result;
  }, [userList, setUsers, setUser]);

  const logout = useCallback(() => {
    setUser(null);
  }, [setUser]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      signup,
      logout,
    }),
    [user, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
