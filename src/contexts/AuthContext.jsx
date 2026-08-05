import React, { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import mockUsers from '../data/mockUsers';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('sentinel_user');
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch (e) {}
    }
    return null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('sentinel_token'));
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('sentinel_user');
  });
  const [isLoading, setIsLoading] = useState(false);

  // Sync state
  useEffect(() => {
    setIsAuthenticated(!!user);
  }, [user]);

  // Session Timeout Auto-Logout (15 mins of inactivity)
  useEffect(() => {
    if (!isAuthenticated) return;

    let timeoutId;
    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        logout();
      }, 15 * 60 * 1000); // 15 minutes
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, [isAuthenticated]);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await authService.login(email, password);
      const targetUser = res.user || res.data?.user;
      const targetToken = res.accessToken || res.token || res.data?.accessToken;

      if (targetUser) {
        setUser(targetUser);
        localStorage.setItem('sentinel_user', JSON.stringify(targetUser));
      }
      if (targetToken) {
        setToken(targetToken);
        localStorage.setItem('sentinel_token', targetToken);
      }

      setIsAuthenticated(true);
      setIsLoading(false);
      return { success: true, user: targetUser };
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    setIsLoading(true);
    await authService.logout();
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    setIsLoading(false);
  };

  const refreshSession = async () => {
    const newToken = await authService.refreshToken();
    if (newToken) setToken(newToken);
  };

  const hasRole = useCallback((roles) => {
    if (!user || !user.role) return false;
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    return user.role === roles;
  }, [user]);

  const hasPermission = useCallback((permission) => {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    return user.permissions ? user.permissions.includes(permission) : false;
  }, [user]);

  const switchUserRole = (targetRole) => {
    const found = mockUsers.find(u => u.role === targetRole) || mockUsers[0];
    setUser(found);
    localStorage.setItem('sentinel_user', JSON.stringify(found));
    setIsAuthenticated(true);
  };

  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    userRole: user?.role || '',
    login,
    logout,
    refreshSession,
    hasRole,
    hasPermission,
    switchUserRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
