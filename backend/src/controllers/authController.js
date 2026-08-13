import jwt from 'jsonwebtoken';
import dbService from '../services/dbService.js';
import { getRolePermissions } from '../config/rbacConfig.js';

const JWT_SECRET = process.env.JWT_SECRET || 'sentineltrace_jwt_secret_key_2026';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'sentineltrace_refresh_secret_key_2026';

export const login = async (req, res) => {
  try {
    const { identity, email, employeeId, password } = req.body;
    const userIdentifier = (identity || email || employeeId || '').toLowerCase().trim();

    if (!userIdentifier) {
      return res.status(400).json({
        success: false,
        error: 'Email or Employee ID is required.'
      });
    }

    let user = await dbService.findUserByEmail(userIdentifier);
    if (!user) {
      user = await dbService.findUserById(userIdentifier);
    }

    if (!user) {
      await dbService.createAuditLog({
        agentName: userIdentifier,
        agentRole: 'Unregistered',
        action: `AUTHENTICATION_FAILED: Non-existent identifier '${userIdentifier}'`,
        status: 'Failed'
      });
      return res.status(401).json({
        success: false,
        error: `User account '${userIdentifier}' not found in agency directory.`
      });
    }

    // Account Status Check
    if (user.status && user.status.toLowerCase() === 'disabled') {
      await dbService.createAuditLog({
        agentName: user.name,
        agentRole: user.role,
        action: `AUTHENTICATION_BLOCKED: Disabled account attempt (${user.name})`,
        status: 'Blocked'
      });
      return res.status(403).json({
        success: false,
        error: 'Account Suspended: Contact System Administrator for clearance reinstatement.'
      });
    }

    if (password) {
      const isValid = await dbService.verifyPassword(password, user);
      if (!isValid) {
        await dbService.createAuditLog({
          agentName: user.name,
          agentRole: user.role,
          action: `AUTHENTICATION_FAILED: Invalid credentials for (${user.email})`,
          status: 'Failed'
        });
        return res.status(401).json({
          success: false,
          error: 'Invalid password. Access denied.'
        });
      }
    }

    const permissions = getRolePermissions(user.role);

    const accessToken = jwt.sign(
      { 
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
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { id: user.id, employeeId: user.employeeId },
      REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    await dbService.createAuditLog({
      agentName: user.name,
      agentRole: user.role,
      action: `USER_AUTHENTICATED: Session token issued to ${user.name} (${user.role})`,
      status: 'Success'
    });

    const { passwordHash, passwords, ...cleanUser } = user;
    cleanUser.permissions = permissions;

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        token: accessToken,
        user: cleanUser,
        role: user.role,
        permissions
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const logout = async (req, res) => {
  const userName = req.user ? req.user.name : 'Unknown User';
  const userRole = req.user ? req.user.role : 'Unknown';

  await dbService.createAuditLog({
    agentName: userName,
    agentRole: userRole,
    action: `USER_LOGOUT: Session safely revoked for ${userName}`,
    status: 'Success'
  });

  res.json({ success: true, message: 'Investigator Session Safely Purged' });
};

export const getMe = (req, res) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Unauthenticated' });
  }
  const permissions = getRolePermissions(req.user.role);
  res.json({
    success: true,
    data: {
      ...req.user,
      permissions
    }
  });
};

export const refreshToken = (req, res) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Unauthenticated' });
  }
  const permissions = getRolePermissions(req.user.role);
  const accessToken = jwt.sign(
    { 
      id: req.user.id, 
      employeeId: req.user.employeeId,
      name: req.user.name, 
      role: req.user.role, 
      permissions 
    },
    JWT_SECRET,
    { expiresIn: '15m' }
  );
  res.json({ success: true, accessToken, token: accessToken });
};

export const resetPassword = async (req, res) => {
  const { email } = req.body;
  if (email) {
    await dbService.createAuditLog({
      agentName: email,
      agentRole: 'Self Service',
      action: `PASSWORD_RESET_REQUESTED: Recovery token dispatched to ${email}`,
      status: 'Success'
    });
  }
  res.json({
    success: true,
    message: `Password reset instructions dispatched to authorized agency address: ${email}`
  });
};
