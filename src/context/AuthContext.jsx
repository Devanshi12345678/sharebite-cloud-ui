import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('sharebite_token') || null);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('sharebite_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [role, setRole] = useState(() => {
    const saved = localStorage.getItem('sharebite_user');
    return saved ? JSON.parse(saved).role : null;
  });
  const [authLoading, setAuthLoading] = useState(true);

  // Validate stored session with backend on initial load
  useEffect(() => {
    async function verifySession() {
      const storedToken = localStorage.getItem('sharebite_token');
      if (!storedToken) {
        setUser(null);
        setRole(null);
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await api.getProfile();
        setUser(profile);
        setRole(profile.role);
        localStorage.setItem('sharebite_user', JSON.stringify(profile));
      } catch (err) {
        console.warn('[Auth] Stored session invalid or expired:', err.message);
        localStorage.removeItem('sharebite_token');
        localStorage.removeItem('sharebite_user');
        setToken(null);
        setUser(null);
        setRole(null);
      } finally {
        setAuthLoading(false);
      }
    }

    verifySession();
  }, []);

  // Real Backend Login
  const login = async (email, password) => {
    setAuthLoading(true);
    try {
      const response = await api.login(email, password);
      const { token: receivedToken, user: userProfile } = response;

      localStorage.setItem('sharebite_token', receivedToken);
      localStorage.setItem('sharebite_user', JSON.stringify(userProfile));

      setToken(receivedToken);
      setUser(userProfile);
      setRole(userProfile.role);

      return userProfile;
    } finally {
      setAuthLoading(false);
    }
  };

  // Real Backend Registration
  const register = async (userData) => {
    setAuthLoading(true);
    try {
      const response = await api.register(userData);
      const { token: receivedToken, user: userProfile } = response;

      localStorage.setItem('sharebite_token', receivedToken);
      localStorage.setItem('sharebite_user', JSON.stringify(userProfile));

      setToken(receivedToken);
      setUser(userProfile);
      setRole(userProfile.role);

      return userProfile;
    } finally {
      setAuthLoading(false);
    }
  };

  // Real Backend Logout
  const logout = () => {
    localStorage.removeItem('sharebite_token');
    localStorage.removeItem('sharebite_user');
    setToken(null);
    setUser(null);
    setRole(null);
  };

  // Update Profile
  const updateProfile = async (updatedFields) => {
    const res = await api.updateProfile(updatedFields);
    const updatedUser = res.user || { ...user, ...updatedFields };
    setUser(updatedUser);
    localStorage.setItem('sharebite_user', JSON.stringify(updatedUser));
    return updatedUser;
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        token,
        isAdmin,
        authLoading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
