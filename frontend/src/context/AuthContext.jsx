import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('hg_token') || null);
  const [loading, setLoading] = useState(true);
  const [demoAccounts, setDemoAccounts] = useState([]);

  useEffect(() => {
    async function initAuth() {
      // Load demo accounts
      try {
        const data = await api.getDemoAccounts();
        setDemoAccounts(data.demoAccounts || []);
      } catch (err) {
        console.error('Failed to load demo accounts:', err);
      }

      // Check current token
      if (token) {
        try {
          const profile = await api.getMe();
          setUser(profile.user);
        } catch (err) {
          console.warn('Session expired, clearing token');
          localStorage.removeItem('hg_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    }
    initAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    localStorage.setItem('hg_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const quickLogin = async (params) => {
    const res = await api.quickLogin(params);
    localStorage.setItem('hg_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    localStorage.setItem('hg_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('hg_token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const profile = await api.getMe();
      setUser(profile.user);
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      demoAccounts,
      login,
      quickLogin,
      register,
      logout,
      refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
