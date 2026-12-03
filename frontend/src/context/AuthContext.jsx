import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { adminApi } from '../api/adminApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { pathname } = useLocation();
  const [token, setToken] = useState(() => localStorage.getItem('sarvi_admin_token'));
  const [admin, setAdmin] = useState(() => {
    try {
      const raw = localStorage.getItem('sarvi_admin_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(token && !admin));
  const verifiedTokenRef = useRef(null);

  useEffect(() => {
    if (!token) {
      verifiedTokenRef.current = null;
      setLoading(false);
      return;
    }

    const isAdminArea = pathname.startsWith('/admin') && pathname !== '/admin/login';
    if (!isAdminArea && admin) {
      setLoading(false);
      return;
    }
    if (verifiedTokenRef.current === token && admin) {
      setLoading(false);
      return;
    }

    adminApi
      .getMe()
      .then((user) => {
        verifiedTokenRef.current = token;
        setAdmin(user);
        localStorage.setItem('sarvi_admin_user', JSON.stringify(user));
      })
      .catch(() => {
        verifiedTokenRef.current = null;
        localStorage.removeItem('sarvi_admin_token');
        localStorage.removeItem('sarvi_admin_user');
        setToken(null);
        setAdmin(null);
      })
      .finally(() => setLoading(false));
  }, [token, pathname]);

  const login = async (username, password) => {
    const res = await adminApi.login({ username, password });
    localStorage.setItem('sarvi_admin_token', res.token);
    const userObj = { username: res.username, fullName: res.fullName, role: res.role };
    localStorage.setItem('sarvi_admin_user', JSON.stringify(userObj));
    verifiedTokenRef.current = res.token;
    setToken(res.token);
    setAdmin(userObj);
    return res;
  };

  const logout = () => {
    verifiedTokenRef.current = null;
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

