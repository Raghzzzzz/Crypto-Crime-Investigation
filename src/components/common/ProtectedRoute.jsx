import React from 'react';
import useAuth from '../../hooks/useAuth';
import LoginView from '../../views/LoginView';

export default function ProtectedRoute({ children, requiredRole, requiredPermission }) {
  const { isAuthenticated, hasRole, hasPermission } = useAuth();

  if (!isAuthenticated) {
    return <LoginView />;
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div className="p-8 rounded-2xl bg-red-950/40 border border-red-900/80 text-red-300 text-xs font-mono text-center space-y-2">
        <h3 className="text-sm font-bold text-red-400">ACCESS DENIED: INSUFFICIENT PERMISSIONS</h3>
        <p>Your current role does not have authorization to view this restricted module.</p>
      </div>
    );
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <div className="p-8 rounded-2xl bg-red-950/40 border border-red-900/80 text-red-300 text-xs font-mono text-center space-y-2">
        <h3 className="text-sm font-bold text-red-400">ACCESS RESTRICTED</h3>
        <p>Permission level `{requiredPermission}` is required for this forensic operation.</p>
      </div>
    );
  }

  return children;
}
