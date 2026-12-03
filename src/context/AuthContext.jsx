import { createContext, useContext, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('sde_token'));
  const [seller, setSeller] = useState(() => {
    const saved = localStorage.getItem('sde_seller');
    return saved ? JSON.parse(saved) : null;
  });

  const saveSession = (data) => {
    const sellerInfo = {
      businessName: data.businessName || 'Seller Store',
      email: data.email || '',
    };
    localStorage.setItem('sde_token', data.token);
    localStorage.setItem('sde_seller', JSON.stringify(sellerInfo));
    setToken(data.token);
    setSeller(sellerInfo);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data);
  };

  const register = async (businessName, email, password) => {
    const { data } = await api.post('/auth/register', { businessName, email, password });
    saveSession(data);
  };

  const logout = () => {
    localStorage.removeItem('sde_token');
    localStorage.removeItem('sde_seller');
    setToken(null);
    setSeller(null);
  };

  return (
    <AuthContext.Provider value={{ token, seller, isAuthenticated: !!token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}