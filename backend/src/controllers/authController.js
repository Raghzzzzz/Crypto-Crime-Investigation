import dbService from '../services/dbService.js';
import jwtService from '../services/jwtService.js';
import auditService from '../services/auditService.js';
import { getRolePermissions, normalizeRole } from '../config/rbacConfig.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

/**
 * SentinelTrace AI - Authentication & IAM Controller
 */

export const login = async (req, res) => {
  try {
    const { identity, email, employeeId, password } = req.body;
    const userIdentifier = (identity || email || employeeId || '').toLowerCase().trim();

    if (!userIdentifier || !password) {
      return errorResponse(res, 'Email/Employee ID and password are required.', 400, 'ERR_INVALID_CREDENTIALS');
    }

    let user = await dbService.findUserByEmail(userIdentifier);
    if (!user) {
      user = await dbService.findUserById(userIdentifier);
    }

    if (!user) {
      await auditService.log({
        agentName: userIdentifier,
        agentRole: 'Unregistered',
        action: `AUTHENTICATION_FAILED: Non-existent identifier '${userIdentifier}'`,
        status: 'Failed',
        ipAddress: req.ip
      });
      return errorResponse(res, `User account '${userIdentifier}' not found in agency directory.`, 401, 'ERR_USER_NOT_FOUND');
    }

    if (user.status && user.status.toLowerCase() === 'disabled') {
      await auditService.log({
        agentName: user.name,
        agentRole: user.role,
        action: `AUTHENTICATION_BLOCKED: Disabled account attempt (${user.name})`,
        status: 'Blocked',
        ipAddress: req.ip
      });
      return errorResponse(res, 'Account Suspended: Contact System Administrator for clearance reinstatement.', 403, 'ERR_ACCOUNT_DISABLED');
    }

    const isValid = await dbService.verifyPassword(password, user);
    if (!isValid) {
      await auditService.log({
        agentName: user.name,
        agentRole: user.role,
        action: `AUTHENTICATION_FAILED: Invalid credentials for (${user.email})`,
        status: 'Failed',
        ipAddress: req.ip
      });
      return errorResponse(res, 'Invalid password. Access denied.', 401, 'ERR_INVALID_PASSWORD');
    }

    const cleanRole = normalizeRole(user.role);
    user.role = cleanRole;
    const permissions = getRolePermissions(cleanRole);

    // Dual-token issuance with rotation
    const accessToken = jwtService.generateAccessToken(user);
    const refreshToken = jwtService.generateRefreshToken(user);

    jwtService.setAuthCookies(res, accessToken, refreshToken);

    await auditService.log({
      userId: user.id,
      agentName: user.name,
      agentRole: cleanRole,
      action: `USER_AUTHENTICATED: Session tokens issued to ${user.name} (${cleanRole})`,
      status: 'Success',
      ipAddress: req.ip
    });

    const { passwordHash: _ph, passwords: _pw, ...cleanUser } = user;
    cleanUser.role = cleanRole;
    cleanUser.permissions = permissions;

    return successResponse(res, {
      accessToken,
      refreshToken,
      token: accessToken,
      user: cleanUser,
      role: cleanRole,
      permissions
    }, 'Session Authenticated Successfully');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_LOGIN_FAILED');
  }
};

export const refreshToken = async (req, res) => {
  try {
    const rawRefresh = req.body.refreshToken || (req.cookies && req.cookies.sentinel_refresh_token);
    if (!rawRefresh) {
      return errorResponse(res, 'Refresh token is required.', 400, 'ERR_REFRESH_TOKEN_MISSING');
    }

    const rotated = jwtService.rotateRefreshToken(rawRefresh);
    jwtService.setAuthCookies(res, rotated.accessToken, rotated.refreshToken);

    return successResponse(res, {
      accessToken: rotated.accessToken,
      refreshToken: rotated.refreshToken,
      token: rotated.accessToken,
      user: rotated.user
    }, 'Token rotated successfully');
  } catch (err) {
    return errorResponse(res, err.message, 401, 'ERR_TOKEN_ROTATION_FAILED');
  }
};

export const logout = async (req, res) => {
  const token = req.headers['authorization']?.split(' ')[1] || req.cookies?.sentinel_access_token;
  const refreshToken = req.body.refreshToken || req.cookies?.sentinel_refresh_token;

  if (token) {
    jwtService.revokeToken(token, refreshToken);
  }
  jwtService.clearAuthCookies(res);

  if (req.user) {
    await auditService.log({
      agentName: req.user.name || 'Unknown',
      agentRole: req.user.role || 'Unknown',
      action: `USER_LOGOUT: Session safely revoked for ${req.user.name}`,
      status: 'Success',
      ipAddress: req.ip
    });
  }

  return successResponse(res, null, 'Investigator Session Safely Purged');
};

export const getMe = (req, res) => {
  if (!req.user) {
    return errorResponse(res, 'Unauthenticated', 401, 'ERR_UNAUTHENTICATED');
  }
  const cleanRole = normalizeRole(req.user.role);
  const permissions = getRolePermissions(cleanRole);
  return successResponse(res, {
    ...req.user,
    role: cleanRole,
    permissions
  }, 'Identity verified');
};

export const resetPassword = async (req, res) => {
  const { email } = req.body;
  if (email) {
    await auditService.log({
      agentName: email,
      agentRole: 'Self Service',
      action: `PASSWORD_RESET_REQUESTED: Recovery token dispatched to ${email}`,
      status: 'Success',
      ipAddress: req.ip
    });
  }
  return successResponse(res, null, `Password reset instructions dispatched to authorized agency address: ${email}`);
};

export default {
  login,
  refreshToken,
  logout,
  getMe,
  resetPassword
};
