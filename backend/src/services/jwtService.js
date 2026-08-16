import jwt from 'jsonwebtoken';
import { ENV } from '../config/envConfig.js';
import { getRolePermissions } from '../config/rbacConfig.js';
import { generateRandomToken } from '../utils/cryptoUtils.js';

// In-Memory Token Revocation / Blacklist Store
const blacklistedTokens = new Set();
// Refresh Token Registry for Token Rotation: Map<refreshToken, { userId, role, expiresAt }>
const refreshTokenRegistry = new Map();

/**
 * SentinelTrace AI - Dual-Token JWT & Refresh Token Rotation Engine
 */
export const jwtService = {
  /**
   * Generate Access Token (15 Minutes Expiration)
   */
  generateAccessToken: (user) => {
    const permissions = getRolePermissions(user.role);
    return jwt.sign(
      {
        jti: generateRandomToken(16),
        id: user.id,
        employeeId: user.employeeId,
        badgeNumber: user.badgeNumber,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        agency: user.agency,
        permissions
      },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN }
    );
  },

  /**
   * Generate Refresh Token (7 Days Expiration) and register in rotation store
   */
  generateRefreshToken: (user) => {
    const token = generateRandomToken(48);
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
    refreshTokenRegistry.set(token, {
      userId: user.id,
      role: user.role,
      user,
      expiresAt
    });
    return token;
  },

  /**
   * Verify Access Token
   */
  verifyAccessToken: (token) => {
    if (blacklistedTokens.has(token)) {
      throw new Error('Token has been revoked.');
    }
    return jwt.verify(token, ENV.JWT_SECRET);
  },

  /**
   * Rotate Refresh Token (Single-Use Principle)
   */
  rotateRefreshToken: (oldRefreshToken) => {
    const record = refreshTokenRegistry.get(oldRefreshToken);
    if (!record) {
      throw new Error('Invalid or expired refresh token.');
    }
    if (Date.now() > record.expiresAt) {
      refreshTokenRegistry.delete(oldRefreshToken);
      throw new Error('Refresh token has expired.');
    }

    // Invalidate old token immediately
    refreshTokenRegistry.delete(oldRefreshToken);

    // Issue new pair
    const newAccessToken = jwtService.generateAccessToken(record.user);
    const newRefreshToken = jwtService.generateRefreshToken(record.user);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: record.user
    };
  },

  /**
   * Blacklist / Revoke Token on Logout
   */
  revokeToken: (accessToken, refreshToken = null) => {
    if (accessToken) {
      blacklistedTokens.add(accessToken);
    }
    if (refreshToken) {
      refreshTokenRegistry.delete(refreshToken);
    }
  },

  /**
   * Check if Token is Blacklisted
   */
  isBlacklisted: (token) => {
    return blacklistedTokens.has(token);
  },

  /**
   * Secure Cookie Helper
   */
  setAuthCookies: (res, accessToken, refreshToken) => {
    const isProd = ENV.NODE_ENV === 'production';
    if (accessToken) {
      res.cookie('sentinel_access_token', accessToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'strict' : 'lax',
        maxAge: 15 * 60 * 1000
      });
    }
    if (refreshToken) {
      res.cookie('sentinel_refresh_token', refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'strict' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
    }
  },

  clearAuthCookies: (res) => {
    res.clearCookie('sentinel_access_token');
    res.clearCookie('sentinel_refresh_token');
  }
};

export default jwtService;
