import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, getAdminToken, setAdminToken } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setChecking(false);
      return;
    }
    apiFetch('/api/admin/me')
      .then((data) => setAdmin(data.admin))
      .catch(() => setAdminToken(null))
      .finally(() => setChecking(false));
  }, []);

  const login = async (username, password) => {
    const data = await apiFetch('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setAdminToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  };

  const logout = () => {
    setAdminToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, checking, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
