import React from 'react';
import useAuth from '../../hooks/useAuth';
import UnauthorizedView from './UnauthorizedView';
import { normalizeRole } from '../../config/rbacConfig';

export default function ProtectedRoute({ children, allowedRoles = [], requiredRole, requiredPermission, attemptedResource }) {
  const { isAuthenticated, userRole, user, hasPermission } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="p-8 rounded-2xl bg-red-950/40 border border-red-900/80 text-red-300 text-xs font-mono text-center space-y-2">
        <h3 className="text-sm font-bold text-red-400">ACCESS DENIED: AUTHENTICATION REQUIRED</h3>
        <p>Please authenticate with valid security credentials.</p>
      </div>
    );
  }

  const currentRole = normalizeRole(userRole || user?.role);

  if (requiredRole && currentRole !== normalizeRole(requiredRole)) {
    return <UnauthorizedView attemptedResource={attemptedResource || 'Restricted Module'} />;
  }

  if (allowedRoles.length > 0) {
    const normalizedAllowed = allowedRoles.map(r => normalizeRole(r));
    if (!normalizedAllowed.includes(currentRole)) {
      return <UnauthorizedView attemptedResource={attemptedResource || 'Restricted Module'} />;
    }
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <UnauthorizedView attemptedResource={attemptedResource || 'Forensic Operation'} />;
  }

  return children;
}
