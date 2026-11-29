import { createContext, useContext, useEffect, useState } from 'react';
import { adminApi } from '../api/adminApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('sarvi_admin_token'));
  const [admin, setAdmin] = useState(() => {
    try {
      const raw = localStorage.getItem('sarvi_admin_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    adminApi
      .getMe()
      .then((user) => {
        setAdmin(user);
        localStorage.setItem('sarvi_admin_user', JSON.stringify(user));
      })
      .catch(() => {
        localStorage.removeItem('sarvi_admin_token');
        localStorage.removeItem('sarvi_admin_user');
        setToken(null);
        setAdmin(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (username, password) => {
    const res = await adminApi.login({ username, password });
    localStorage.setItem('sarvi_admin_token', res.token);
    const userObj = { username: res.username, fullName: res.fullName, role: res.role };
    localStorage.setItem('sarvi_admin_user', JSON.stringify(userObj));
    setToken(res.token);
    setAdmin(userObj);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('sarvi_admin_token');
    localStorage.removeItem('sarvi_admin_user');
    setToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        admin,
        loading,
        isAuthenticated: Boolean(token && admin),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

