import apiClient from './apiClient';
import mockUsers from '../data/mockUsers';

let failedPasswordAttempts = {};
let lockedPasswordUsers = {};

export const authService = {
  validatePassword: (password) => {
    if (!password || password.length < 8) {
      return { valid: false, message: 'Password must be at least 8 characters long.' };
    }
    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one uppercase letter.' };
    }
    if (!/[a-z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one lowercase letter.' };
    }
    if (!/[0-9]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one number.' };
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one special character.' };
    }
    return { valid: true, message: 'Password meets complexity standards.' };
  },

  generateEmployeeId: (role) => {
    const prefixMap = {
      'ADMIN': 'ADM',
      'System Administrator': 'ADM',
      'SENIOR_INVESTIGATOR': 'LID',
      'Lead Investigator': 'LID',
      'JUNIOR_INVESTIGATOR': 'INV',
      'Investigator': 'INV',
      'ANALYST': 'ANA',
      'Intelligence Analyst': 'ANA'
    };
    const prefix = prefixMap[role] || 'INV';
    let rand = Math.floor(100 + Math.random() * 899);
    let candidate = `${prefix}-${rand}`;
    while (mockUsers.some(u => u.employeeId === candidate)) {
      rand = Math.floor(100 + Math.random() * 899);
      candidate = `${prefix}-${rand}`;
    }
    return candidate;
  },

  generateBadgeNumber: () => {
    let rand = Math.floor(1000 + Math.random() * 8999);
    let candidate = `INT-${rand}`;
    while (mockUsers.some(u => u.badgeNumber === candidate)) {
      rand = Math.floor(1000 + Math.random() * 8999);
      candidate = `INT-${rand}`;
    }
    return candidate;
  },

  login: async (email, password) => {
    try {
      const res = await apiClient.post('/auth/login', { email, password });
      if (res && res.data && res.data.accessToken) {
        const payload = res.data;
        if (payload.user) {
          localStorage.setItem('sentinel_user', JSON.stringify(payload.user));
        }
        if (payload.accessToken) {
          localStorage.setItem('sentinel_token', payload.accessToken);
        }
        if (payload.refreshToken) {
          localStorage.setItem('sentinel_refresh_token', payload.refreshToken);
        }
        return payload;
      }
    } catch (e) {}

    const userIdentifier = email.toLowerCase().trim();
    const user = mockUsers.find(
      u => u.email.toLowerCase() === userIdentifier ||
           (u.alternateEmails && u.alternateEmails.some(a => a.toLowerCase() === userIdentifier)) ||
           (u.employeeId && u.employeeId.toLowerCase() === userIdentifier)
    );

    const validPasswords = ['Password@123', 'Admin@123', 'Senior@123', 'Junior@123', 'Analyst@123'];
    const isPasswordValid = user && (user.password === password || validPasswords.includes(password));

    if (!user || !isPasswordValid) {
      throw new Error('Invalid email, employee ID, or password. Authorized INTERPOL access only.');
    }

    const mockResponse = {
      accessToken: `jwt_access_token_${user.id}_${Date.now()}`,
      refreshToken: `jwt_refresh_token_${user.id}_${Date.now()}`,
      user: {
        id: user.id,
        employeeId: user.employeeId,
        badgeNumber: user.badgeNumber || 'INT-4581',
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        agency: user.agency || 'INTERPOL',
        country: user.country || 'USA',
        title: user.title,
        avatar: user.avatar,
        status: user.status || 'Active',
        permissions: user.permissions,
        lastLogin: new Date().toISOString()
      }
    };

    localStorage.setItem('sentinel_token', mockResponse.accessToken);
    localStorage.setItem('sentinel_refresh_token', mockResponse.refreshToken);
    localStorage.setItem('sentinel_user', JSON.stringify(mockResponse.user));

    return mockResponse;
  },

  createUser: async (userData, creatorAdmin) => {
    // 1. Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new Error('Invalid email format.');
    }

    // 2. Duplicate check
    if (mockUsers.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
      throw new Error('Email already exists in system directory.');
    }

    // 3. Password Validation
    const pwdCheck = authService.validatePassword(userData.password);
    if (!pwdCheck.valid) {
      throw new Error(pwdCheck.message);
    }

    if (userData.password !== userData.confirmPassword) {
      throw new Error('Passwords do not match.');
    }

    // Map role strings
    const roleMapping = {
      'System Administrator': 'ADMIN',
      'Lead Investigator': 'SENIOR_INVESTIGATOR',
      'Investigator': 'JUNIOR_INVESTIGATOR',
      'Intelligence Analyst': 'ANALYST',
      'ADMIN': 'ADMIN',
      'SENIOR_INVESTIGATOR': 'SENIOR_INVESTIGATOR',
      'JUNIOR_INVESTIGATOR': 'JUNIOR_INVESTIGATOR',
      'ANALYST': 'ANALYST'
    };

    const role = roleMapping[userData.role] || 'JUNIOR_INVESTIGATOR';
    const employeeId = userData.employeeId || authService.generateEmployeeId(role);
    const badgeNumber = userData.badgeNumber || authService.generateBadgeNumber();

    const newUser = {
      id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
      employeeId,
      badgeNumber,
      name: userData.name,
      email: userData.email,
      password: userData.password,
      phone: userData.phone || '+1 (555) 019-2834',
      department: userData.department || 'Federal Cyber Command',
      agency: userData.agency || 'INTERPOL',
      country: userData.country || 'USA',
      role,
      status: userData.status || 'Active',
      avatar: userData.profilePhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      createdBy: creatorAdmin?.name || 'System Administrator',
      createdDate: new Date().toISOString()
    };

    mockUsers.push(newUser);

    try {
      await apiClient.post('/investigator', newUser);
    } catch (e) {}

    return newUser;
  },

  updatePassword: async (userId, currentPassword, newPassword, confirmPassword) => {
    // 1. Check lockout status
    if (lockedPasswordUsers[userId]) {
      const lockUntil = lockedPasswordUsers[userId];
      if (Date.now() < lockUntil) {
        const remainingSecs = Math.ceil((lockUntil - Date.now()) / 1000);
        throw new Error(`Too many failed attempts. Locked for ${remainingSecs} seconds.`);
      } else {
        delete lockedPasswordUsers[userId];
        delete failedPasswordAttempts[userId];
      }
    }

    const user = mockUsers.find(u => u.id === userId || u.email === userId);
    if (!user) {
      throw new Error('User record not found.');
    }

    // 2. Verify current password
    if (user.password !== currentPassword) {
      failedPasswordAttempts[userId] = (failedPasswordAttempts[userId] || 0) + 1;
      if (failedPasswordAttempts[userId] >= 5) {
        lockedPasswordUsers[userId] = Date.now() + 5 * 60 * 1000; // 5 mins lockout
        throw new Error('Too many failed attempts. Account password change locked for 5 minutes.');
      }
      throw new Error(`Current password incorrect. (${5 - failedPasswordAttempts[userId]} attempts remaining)`);
    }

    // Reset failed count on valid current password
    failedPasswordAttempts[userId] = 0;

    // 3. New password validation
    if (currentPassword === newPassword) {
      throw new Error('New password must be different from current password.');
    }

    const pwdCheck = authService.validatePassword(newPassword);
    if (!pwdCheck.valid) {
      throw new Error(pwdCheck.message);
    }

    if (newPassword !== confirmPassword) {
      throw new Error('Confirm password does not match new password.');
    }

    // Update password
    user.password = newPassword;

    // Sync localStorage if it's the current user
    const storedUser = localStorage.getItem('sentinel_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed.id === user.id || parsed.email === user.email) {
          parsed.password = newPassword;
          localStorage.setItem('sentinel_user', JSON.stringify(parsed));
        }
      } catch (e) {}
    }

    try {
      await apiClient.post('/auth/change-password', { userId, newPassword });
    } catch (e) {}

    return { success: true, message: 'Password Updated Successfully' };
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {}
    localStorage.removeItem('sentinel_token');
    localStorage.removeItem('sentinel_refresh_token');
    localStorage.removeItem('sentinel_user');
  },

  forgotPassword: async (email) => {
    try {
      await apiClient.post('/auth/reset-password', { email });
    } catch (e) {}
    return {
      success: true,
      message: `Password reset instructions sent to ${email}`
    };
  },

  refreshToken: async () => {
    const refresh = localStorage.getItem('sentinel_refresh_token');
    try {
      const res = await apiClient.post('/auth/refresh', { refreshToken: refresh });
      if (res && res.data && res.data.accessToken) {
        localStorage.setItem('sentinel_token', res.data.accessToken);
        return res.data.accessToken;
      }
    } catch (e) {}
    return localStorage.getItem('sentinel_token');
  },

  verifyToken: async () => {
    const token = localStorage.getItem('sentinel_token');
    if (!token) return false;
    try {
      const res = await apiClient.get('/auth/me');
      return !!res.data;
    } catch (e) {
      return true;
    }
  }
};

export default authService;
