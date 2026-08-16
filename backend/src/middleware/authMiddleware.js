import jwtService from '../services/jwtService.js';
import { getRolePermissions, roleHasPermission, ROLES } from '../config/rbacConfig.js';
import { errorResponse } from '../utils/apiResponse.js';
import logger from '../utils/logger.js';
import dbService from '../services/dbService.js';

/**
 * SentinelTrace AI - Zero-Trust Authentication & RBAC Authorization Middleware Engine
 */

/**
 * Extracts and verifies JWT from Authorization header or Secure Cookie.
 */
export function authenticateToken(req, res, next) {
  let token = null;
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.sentinel_access_token) {
    token = req.cookies.sentinel_access_token;
  }

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwtService.verifyAccessToken(token);
    decoded.permissions = decoded.permissions || getRolePermissions(decoded.role);
    req.user = decoded;
  } catch (err) {
    req.user = null;
  }
  next();
}

/**
 * Strict authentication guard: requires valid active session.
 */
export function requireAuth(req, res, next) {
  if (!req.user) {
    return errorResponse(res, 'Authentication Required: Please log in with valid credentials.', 401, 'ERR_UNAUTHENTICATED');
  }
  next();
}

/**
 * Declarative Single-Permission Authorization Middleware:
 * Usage: router.get('/wallet/:address', authorize('wallet:investigation'), controller);
 */
export function authorize(requiredPermission) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication Required: Valid session token required.', 401, 'ERR_UNAUTHENTICATED');
    }

    const hasPermission = roleHasPermission(req.user.role, requiredPermission);

    if (!hasPermission) {
      logger.security(`Unauthorized permission attempt: ${req.user.name} (${req.user.role}) missing [${requiredPermission}] on ${req.method} ${req.originalUrl}`);
      
      dbService.createAuditLog({
        agentName: req.user.name || req.user.email || 'Unknown',
        agentRole: req.user.role || 'Unauthenticated',
        action: `FORBIDDEN_PERMISSION_BLOCKED: Missing [${requiredPermission}] on [${req.method} ${req.originalUrl}]`,
        status: 'Blocked',
        ipAddress: req.ip || '127.0.0.1'
      });

      return errorResponse(
        res,
        `Zero Trust Clearance Insufficient: Missing permission clearance [${requiredPermission}].`,
        403,
        'ERR_PERMISSION_DENIED'
      );
    }
    next();
  };
}

/**
 * Multi-Permission Authorization Middleware (Requires ALL listed permissions).
 */
export function authorizeAll(...requiredPermissions) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication Required: Valid session token required.', 401, 'ERR_UNAUTHENTICATED');
    }

    const missing = requiredPermissions.filter(p => !roleHasPermission(req.user.role, p));

    if (missing.length > 0) {
      logger.security(`Unauthorized multi-permission attempt by ${req.user.role} on ${req.originalUrl}. Missing: ${missing.join(', ')}`);
      return errorResponse(
        res,
        `Zero Trust Clearance Insufficient: Missing [${missing.join(', ')}].`,
        403,
        'ERR_PERMISSION_DENIED'
      );
    }
    next();
  };
}

/**
 * Zero Trust Investigative Access Guard:
 * Strictly blocks Administrator from confidential case evidence and wallet investigations.
 */
export function investigativeAccessGuard(req, res, next) {
  if (req.user && req.user.role === ROLES.ADMIN) {
    logger.security(`ADMIN investigation partition block: ${req.user.name} attempted access to [${req.originalUrl}]`);
    
    dbService.createAuditLog({
      agentName: req.user.name || 'Administrator',
      agentRole: ROLES.ADMIN,
      action: `ADMIN_INVESTIGATION_BLOCK: Administrator attempted access to restricted investigative resource [${req.originalUrl}]`,
      status: 'Blocked',
      ipAddress: req.ip || '127.0.0.1'
    });

    return errorResponse(
      res,
      'Access Denied: Platform Administrators manage infrastructure and identities only, and are strictly prohibited from accessing confidential case evidence or blockchain investigation tools.',
      403,
      'ERR_ADMIN_INVESTIGATION_PROHIBITED'
    );
  }
  next();
}

export default {
  authenticateToken,
  requireAuth,
  authorize,
  authorizeAll,
  investigativeAccessGuard
};
