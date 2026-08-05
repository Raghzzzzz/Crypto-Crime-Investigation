import React from 'react';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/common/Loader';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, isLoading, isAuthenticated, userRole } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1220] text-white">
        <Loader text="Verifying INTERPOL Security Session & JWT Tokens..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1220] p-6 text-center">
        <div className="glass-panel p-8 max-w-md space-y-4">
          <h2 className="text-xl font-bold text-red-400">Access Denied: Authentication Required</h2>
          <p className="text-xs text-slate-300">
            Please log in with valid investigator credentials to access SentinelTrace AI.
          </p>
        </div>
      </div>
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1220] p-6 text-center">
        <div className="glass-panel p-8 max-w-md space-y-4">
          <h2 className="text-xl font-bold text-amber-400">Insufficient Role Clearance</h2>
          <p className="text-xs text-slate-300">
            Your role (<strong>{userRole}</strong>) does not have required permissions to view this security module.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
