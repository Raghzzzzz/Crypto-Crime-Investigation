import React from 'react';
import useAuth from '../../hooks/useAuth';

/**
 * PermissionGate Component:
 * Conditionally renders, disables, or replaces child elements based on user permissions.
 *
 * @param {string|string[]} permission - Single permission string or array of permissions.
 * @param {boolean} requireAll - If true, requires all permissions in array (defaults to false / any).
 * @param {boolean} disabled - If true, clones single child element and passes disabled=true instead of hiding.
 * @param {React.ReactNode} fallback - Custom fallback to render if unauthorized.
 * @param {React.ReactNode} children - Children to render if authorized.
 */
export default function PermissionGate({
  permission,
  requireAll = false,
  disabled = false,
  fallback = null,
  children
}) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useAuth();

  let isAuthorized = false;

  if (Array.isArray(permission)) {
    isAuthorized = requireAll ? hasAllPermissions(permission) : hasAnyPermission(permission);
  } else if (typeof permission === 'string') {
    isAuthorized = hasPermission(permission);
  } else {
    isAuthorized = true;
  }

  if (isAuthorized) {
    return <>{children}</>;
  }

  if (disabled && React.isValidElement(children)) {
    return React.cloneElement(children, {
      disabled: true,
      className: `${children.props.className || ''} opacity-50 cursor-not-allowed pointer-events-none`,
      title: 'Restricted Action: Additional clearance required.'
    });
  }

  return fallback ? <>{fallback}</> : null;
}
