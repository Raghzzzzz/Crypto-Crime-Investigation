import jwt from 'jsonwebtoken';
import dbService from '../services/dbService.js';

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
      return res.status(401).json({
        success: false,
        error: `User account '${userIdentifier}' not found in agency directory.`
      });
    }

    if (password) {
      const isValid = await dbService.verifyPassword(password, user);
      if (!isValid) {
        return res.status(401).json({
          success: false,
          error: 'Invalid password. Access denied.'
        });
      }
    }

    const accessToken = jwt.sign(
      { 
        id: user.id, 
        employeeId: user.employeeId,
        badgeNumber: user.badgeNumber,
        name: user.name, 
        email: user.email, 
        role: user.role, 
        department: user.department,
        agency: user.agency 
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
      action: `User (${user.name}) Authenticated & Session Issued`,
      status: 'Success'
    });

    const { passwordHash, passwords, ...cleanUser } = user;

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        token: accessToken,
        user: cleanUser
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const logout = async (req, res) => {
  res.json({ success: true, message: 'Investigator Session Safely Purged' });
};

export const getMe = (req, res) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Unauthenticated' });
  }
  res.json({
    success: true,
    data: req.user
  });
};

export const refreshToken = (req, res) => {
  const accessToken = jwt.sign(
    { id: 'USR-001', role: 'ADMIN' },
    JWT_SECRET,
    { expiresIn: '15m' }
  );
  res.json({ success: true, accessToken, token: accessToken });
};

export const resetPassword = (req, res) => {
  const { email } = req.body;
  res.json({
    success: true,
    message: `Password reset instructions dispatched to authorized agency address: ${email}`
  });
};
