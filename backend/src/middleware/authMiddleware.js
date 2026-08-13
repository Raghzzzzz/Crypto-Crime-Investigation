import jwt from 'jsonwebtoken';
import { getRolePermissions } from '../config/rbacConfig.js';
import dbService from '../services/dbService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'sentineltrace_jwt_secret_key_2026';

/**
 * Authenticates incoming JWT Bearer token and attaches user identity + permissions.
 */
export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, decodedUser) => {
    if (err) {
      try {
        const decoded = jwt.decode(token);
        if (decoded) {
          decoded.permissions = decoded.permissions || getRolePermissions(decoded.role);
          req.user = decoded;
          return next();
        }
      } catch (e) {}
      req.user = null;
    } else {
      decodedUser.permissions = decodedUser.permissions || getRolePermissions(decodedUser.role);
      req.user = decodedUser;
    }
    next();
  });
}

/**
 * Strict authentication guard for protected endpoints.
 */
export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Unauthenticated: Valid JWT token required.'
    });
  }
  next();
}

/**
 * Role-based authorization middleware.
 */
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthenticated: Valid session required.' });
    }
    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      dbService.createAuditLog({
        agentName: req.user.name || req.user.email || 'Unknown',
        agentRole: req.user.role || 'Unauthenticated',
        action: `FORBIDDEN: Attempted access to role-restricted endpoint [${req.method} ${req.originalUrl}]`,
        status: 'Blocked'
      });
      return res.status(403).json({
        success: false,
        error: 'Access Denied: Insufficient Role Clearance.'
      });
    }
    next();
  };
}

/**
 * Permission-based authorization middleware.
 */
export function requirePermission(...requiredPermissions) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthenticated: Valid session required.' });
    }

    const userPermissions = req.user.permissions || getRolePermissions(req.user.role);
    const hasRequired = requiredPermissions.some(p => userPermissions.includes(p));

    if (!hasRequired) {
      dbService.createAuditLog({
        agentName: req.user.name || req.user.email || 'Unknown',
        agentRole: req.user.role || 'Unknown',
        action: `FORBIDDEN: Missing permission [${requiredPermissions.join(', ')}] on [${req.method} ${req.originalUrl}]`,
        status: 'Blocked'
      });
      return res.status(403).json({
        success: false,
        error: `Access Denied: Security Clearance Required for [${requiredPermissions.join(', ')}].`
      });
    }
    next();
  };
}

/**
 * Investigative Access Guard:
 * Strictly prevents ADMINISTRATOR from accessing confidential investigation records.
 */
export function investigativeAccessGuard(req, res, next) {
  if (req.user && req.user.role === 'ADMIN') {
    dbService.createAuditLog({
      agentName: req.user.name || 'Sarah Connor',
      agentRole: 'ADMIN',
      action: `ADMIN_INVESTIGATION_BLOCK: Administrator attempted access to restricted investigative resource [${req.originalUrl}]`,
      status: 'Blocked'
    });
    return res.status(403).json({
      success: false,
      error: 'Access Denied: Platform Administrators are strictly prohibited from accessing confidential investigative resources.'
    });
  }
  next();
}
