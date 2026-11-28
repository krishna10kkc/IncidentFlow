import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('incidentflow_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('incidentflow_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUserSession = async () => {
      const savedToken = localStorage.getItem('incidentflow_token');
      if (savedToken) {
        try {
          const res = await authService.getMe();
          const verifiedUser = res?.data?.user || res?.data || res?.user;
          if (verifiedUser) {
            setUser(verifiedUser);
            localStorage.setItem('incidentflow_user', JSON.stringify(verifiedUser));
          }
        } catch (err) {
          console.warn('[Session Verification Error]', err.message);
          // Only log out if backend explicitly rejected token with 401 Unauthorized
          if (err.response && err.response.status === 401) {
            logout();
          }
        }
      }
      setLoading(false);
    };

    verifyUserSession();

    // Listen to unauthorized 401 events dispatched by Axios interceptor
    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    const userData = res?.data?.user || res?.user;
    const tokenData = res?.data?.token || res?.token;
    if (userData) {
      setUser(userData);
      localStorage.setItem('incidentflow_user', JSON.stringify(userData));
    }
    if (tokenData) {
      setToken(tokenData);
      localStorage.setItem('incidentflow_token', tokenData);
    }
    return res;
  };

  const register = async (userData) => {
    const res = await authService.register(userData);
    const userObj = res?.data?.user || res?.user;
    const tokenData = res?.data?.token || res?.token;
    if (userObj) {
      setUser(userObj);
      localStorage.setItem('incidentflow_user', JSON.stringify(userObj));
    }
    if (tokenData) {
      setToken(tokenData);
      localStorage.setItem('incidentflow_token', tokenData);
    }
    return res;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('incidentflow_token');
      localStorage.removeItem('incidentflow_user');
    }
  };

  const updateProfile = async (profileData) => {
    const res = await authService.updateProfile(profileData);
    const updatedUser = res?.data?.user || res?.user;
    if (updatedUser) {
      setUser(updatedUser);
      localStorage.setItem('incidentflow_user', JSON.stringify(updatedUser));
    }
    return res;
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isTechnician: user?.role === 'technician',
    isReporter: user?.role === 'reporter',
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

export default AuthContext;
