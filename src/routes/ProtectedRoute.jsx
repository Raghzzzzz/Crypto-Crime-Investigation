import React from 'react';
import useAuth from '../hooks/useAuth';
import Loader from '../components/common/Loader';
import UnauthorizedView from '../components/common/UnauthorizedView';
import { normalizeRole } from '../config/rbacConfig';

export default function ProtectedRoute({ children, allowedRoles = [], requiredPermission, attemptedResource }) {
  const { user, isLoading, isAuthenticated, userRole, hasPermission } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1220] text-white">
        <Loader text="Verifying Security Clearance & Session Tokens..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1220] p-6 text-center">
        <div className="glass-panel p-8 max-w-md space-y-4">
          <h2 className="text-xl font-bold text-red-400 font-['Space_Grotesk']">Access Denied: Authentication Required</h2>
          <p className="text-xs text-slate-300">
            Please log in with valid credentials to access SentinelTrace AI.
          </p>
        </div>
      </div>
    );
  }

  const currentRole = normalizeRole(userRole || user?.role);

  if (allowedRoles.length > 0) {
    const normalizedAllowed = allowedRoles.map(r => normalizeRole(r));
    if (!normalizedAllowed.includes(currentRole)) {
      return <UnauthorizedView attemptedResource={attemptedResource || 'Security Module'} />;
    }
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <UnauthorizedView attemptedResource={attemptedResource || 'Forensic Operation'} />;
  }

  return children;
}
