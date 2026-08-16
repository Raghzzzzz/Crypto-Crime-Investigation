import React, { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { getRolePermissions, normalizeRole } from '../config/rbacConfig';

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
    return !!localStorage.getItem('sentinel_token') && !!localStorage.getItem('sentinel_user');
  });
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate session & verify token against backend on mount
  useEffect(() => {
    let isMounted = true;

    const hydrateSession = async () => {
      const storedToken = localStorage.getItem('sentinel_token');
      if (!storedToken) {
        if (isMounted) {
          setIsLoading(false);
          setIsAuthenticated(false);
          setUser(null);
        }
        return;
      }

      try {
        const liveUser = await authService.getCurrentUser();
        if (isMounted) {
          if (liveUser) {
            setUser(liveUser);
            setIsAuthenticated(true);
            setToken(storedToken);
          } else {
            setUser(null);
            setIsAuthenticated(false);
            setToken(null);
          }
        }
      } catch (err) {
        if (isMounted) {
          const cachedUser = localStorage.getItem('sentinel_user');
          if (cachedUser) {
            try {
              const parsed = JSON.parse(cachedUser);
              if (parsed && (parsed.id || parsed.email)) {
                const cleanRole = normalizeRole(parsed.role);
                parsed.role = cleanRole;
                parsed.permissions = getRolePermissions(cleanRole);
                setUser(parsed);
                setIsAuthenticated(true);
                setToken(storedToken);
                return;
              }
            } catch (e) {}
          }
          // Only purge if 401 explicit unauthenticated or no valid user
          if (err?.status === 401) {
            setUser(null);
            setIsAuthenticated(false);
            setToken(null);
            localStorage.removeItem('sentinel_token');
            localStorage.removeItem('sentinel_refresh_token');
            localStorage.removeItem('sentinel_user');
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    hydrateSession();

    // Listen for session expiry events dispatched by apiClient
    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
    };

    window.addEventListener('sentinel-auth-expired', handleAuthExpired);

    return () => {
      isMounted = false;
      window.removeEventListener('sentinel-auth-expired', handleAuthExpired);
    };
  }, []);

  // Sync isAuthenticated state with user presence
  useEffect(() => {
    setIsAuthenticated(!!user && !!token);
  }, [user, token]);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await authService.login(email, password);
      const targetUser = res.user;
      const targetToken = res.accessToken || res.token;

      if (targetUser) {
        setUser(targetUser);
      }
      if (targetToken) {
        setToken(targetToken);
      }

      setIsAuthenticated(true);
      setIsLoading(false);
      return { success: true, user: targetUser, token: targetToken };
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  };

  const refreshSession = async () => {
    const newToken = await authService.refreshToken();
    if (newToken) {
      setToken(newToken);
      const updatedUser = await authService.getCurrentUser();
      if (updatedUser) setUser(updatedUser);
    }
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
    if (!user) return;
    const cleanRole = normalizeRole(targetRole);
    const updated = {
      ...user,
      role: cleanRole,
      permissions: getRolePermissions(cleanRole)
    };
    setUser(updated);
    localStorage.setItem('sentinel_user', JSON.stringify(updated));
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

export default AuthContext;
