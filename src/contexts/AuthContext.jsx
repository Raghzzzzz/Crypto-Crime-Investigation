import React, { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import mockUsers from '../data/mockUsers';
import { getRolePermissions, normalizeRole, ROLES } from '../config/rbacConfig';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('sentinel_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed) {
          const cleanRole = normalizeRole(parsed.role);
          parsed.role = cleanRole;
          parsed.permissions = getRolePermissions(cleanRole);
          return parsed;
        }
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
      }, 15 * 60 * 1000);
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
        const cleanRole = normalizeRole(targetUser.role);
        targetUser.role = cleanRole;
        targetUser.permissions = getRolePermissions(cleanRole);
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

  const normalizedUserRole = user ? normalizeRole(user.role) : '';

  const hasRole = useCallback((roles) => {
    if (!user || !user.role) return false;
    const current = normalizeRole(user.role);
    if (Array.isArray(roles)) {
      return roles.map(r => normalizeRole(r)).includes(current);
    }
    return current === normalizeRole(roles);
  }, [user]);

  const hasPermission = useCallback((permission) => {
    if (!user) return false;
    const permissions = getRolePermissions(user.role);
    return permissions.includes(permission);
  }, [user]);

  const hasAnyPermission = useCallback((permissionsArray = []) => {
    if (!user) return false;
    const permissions = getRolePermissions(user.role);
    return permissionsArray.some(p => permissions.includes(p));
  }, [user]);

  const hasAllPermissions = useCallback((permissionsArray = []) => {
    if (!user) return false;
    const permissions = getRolePermissions(user.role);
    return permissionsArray.every(p => permissions.includes(p));
  }, [user]);

  const switchUserRole = (targetRole) => {
    const cleanRole = normalizeRole(targetRole);
    const found = mockUsers.find(u => normalizeRole(u.role) === cleanRole) || mockUsers[0];
    const cloned = {
      ...found,
      role: cleanRole,
      permissions: getRolePermissions(cleanRole)
    };
    setUser(cloned);
    localStorage.setItem('sentinel_user', JSON.stringify(cloned));
    setIsAuthenticated(true);
  };

  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    userRole: normalizedUserRole,
    permissions: getRolePermissions(normalizedUserRole),
    login,
    logout,
    refreshSession,
    hasRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    switchUserRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
