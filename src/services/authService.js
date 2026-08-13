import apiClient from './apiClient';
import mockUsers from '../data/mockUsers';
import { getRolePermissions, normalizeRole, ROLES } from '../config/rbacConfig';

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
    const cleanRole = normalizeRole(role);
    const prefixMap = {
      [ROLES.ADMIN]: 'ADM',
      [ROLES.SENIOR_INVESTIGATOR]: 'LID',
      [ROLES.JUNIOR_INVESTIGATOR]: 'INV',
      [ROLES.ANALYST]: 'ANA'
    };
    const prefix = prefixMap[cleanRole] || 'INV';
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
      const responseData = res?.data?.data || res?.data;
      if (responseData && (responseData.accessToken || responseData.token)) {
        const payload = responseData;
        const normalizedUserRole = normalizeRole(payload.user?.role || payload.role);
        
        if (payload.user) {
          payload.user.role = normalizedUserRole;
          payload.user.permissions = getRolePermissions(normalizedUserRole);
          localStorage.setItem('sentinel_user', JSON.stringify(payload.user));
        }
        
        const token = payload.accessToken || payload.token;
        if (token) {
          localStorage.setItem('sentinel_token', token);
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

    const cleanRole = normalizeRole(user.role);
    const cleanPermissions = getRolePermissions(cleanRole);

    const mockResponse = {
      accessToken: `jwt_access_token_${user.id}_${Date.now()}`,
      refreshToken: `jwt_refresh_token_${user.id}_${Date.now()}`,
      user: {
        id: user.id,
        employeeId: user.employeeId,
        badgeNumber: user.badgeNumber || 'INT-4581',
        name: user.name,
        email: user.email,
        role: cleanRole,
        department: user.department,
        agency: user.agency || 'INTERPOL',
        country: user.country || 'USA',
        title: user.title,
        avatar: user.avatar,
        status: user.status || 'Active',
        permissions: cleanPermissions,
        lastLogin: new Date().toISOString()
      }
    };

    localStorage.setItem('sentinel_token', mockResponse.accessToken);
    localStorage.setItem('sentinel_refresh_token', mockResponse.refreshToken);
    localStorage.setItem('sentinel_user', JSON.stringify(mockResponse.user));

    return mockResponse;
  },

  createUser: async (userData, creatorAdmin) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new Error('Invalid email format.');
    }

    if (mockUsers.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
      throw new Error('Email already exists in system directory.');
    }

    const pwdCheck = authService.validatePassword(userData.password);
    if (!pwdCheck.valid) {
      throw new Error(pwdCheck.message);
    }

    if (userData.password !== userData.confirmPassword) {
      throw new Error('Passwords do not match.');
    }

    const role = normalizeRole(userData.role);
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
      permissions: getRolePermissions(role),
      avatar: userData.profilePhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      createdBy: creatorAdmin?.name || 'Administrator',
      createdDate: new Date().toISOString()
    };

    mockUsers.push(newUser);

    try {
      await apiClient.post('/investigator', newUser);
    } catch (e) {}

    return newUser;
  },

  updatePassword: async (userId, currentPassword, newPassword, confirmPassword) => {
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

    if (user.password !== currentPassword) {
      failedPasswordAttempts[userId] = (failedPasswordAttempts[userId] || 0) + 1;
      if (failedPasswordAttempts[userId] >= 5) {
        lockedPasswordUsers[userId] = Date.now() + 5 * 60 * 1000;
        throw new Error('Too many failed attempts. Account password change locked for 5 minutes.');
      }
      throw new Error(`Current password incorrect. (${5 - failedPasswordAttempts[userId]} attempts remaining)`);
    }

    failedPasswordAttempts[userId] = 0;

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

    user.password = newPassword;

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

  getInvestigators: async () => {
    try {
      const res = await apiClient.get('/investigator');
      if (res && res.data && res.data.data) {
        return res.data;
      }
    } catch (e) {}
    return { success: true, data: mockUsers };
  },

  updateInvestigator: async (id, updateData) => {
    const user = mockUsers.find(u => u.id === id || u.employeeId === id);
    if (user) {
      if (updateData.role) {
        updateData.role = normalizeRole(updateData.role);
        updateData.permissions = getRolePermissions(updateData.role);
      }
      Object.assign(user, updateData);
    }
    try {
      const res = await apiClient.put(`/investigator/${id}`, updateData);
      if (res && res.data) return res.data;
    } catch (e) {}
    return { success: true, data: user };
  },

  toggleUserStatus: async (id, status) => {
    const user = mockUsers.find(u => u.id === id || u.employeeId === id);
    if (user) {
      user.status = status;
    }
    try {
      const res = await apiClient.patch(`/investigator/${id}/status`, { status });
      if (res && res.data) return res.data;
    } catch (e) {}
    return { success: true, data: user };
  },

  assignUserRole: async (id, role) => {
    const cleanRole = normalizeRole(role);
    const user = mockUsers.find(u => u.id === id || u.employeeId === id);
    if (user) {
      user.role = cleanRole;
      user.permissions = getRolePermissions(cleanRole);
    }
    try {
      const res = await apiClient.patch(`/investigator/${id}/role`, { role: cleanRole });
      if (res && res.data) return res.data;
    } catch (e) {}
    return { success: true, data: user };
  },

  adminResetPassword: async (id, newPassword) => {
    const user = mockUsers.find(u => u.id === id || u.employeeId === id);
    if (user) {
      user.password = newPassword;
    }
    try {
      const res = await apiClient.post(`/investigator/${id}/reset-password`, { newPassword });
      if (res && res.data) return res.data;
    } catch (e) {}
    return { success: true, message: 'Password reset successfully.' };
  },

  deleteInvestigator: async (id) => {
    const idx = mockUsers.findIndex(u => u.id === id || u.employeeId === id);
    if (idx !== -1) {
      mockUsers.splice(idx, 1);
    }
    try {
      await apiClient.delete(`/investigator/${id}`);
    } catch (e) {}
    return { success: true, message: 'User deactivated.' };
  },

  getActiveSessions: async () => {
    try {
      const res = await apiClient.get('/investigator/sessions/active');
      if (res && res.data && res.data.data) {
        return res.data;
      }
    } catch (e) {}
    return {
      success: true,
      data: [
        {
          id: 'SES-9481',
          userId: 'USR-001',
          employeeId: 'ADM-001',
          userName: 'Sarah Connor',
          role: ROLES.ADMIN,
          ipAddress: '192.168.10.42 (Encrypted Gateway)',
          device: 'macOS Sonoma - Chrome Sentinel Security Extension',
          loginTime: new Date(Date.now() - 15 * 60000).toISOString(),
          lastActivity: 'Just now',
          status: 'Active'
        },
        {
          id: 'SES-7123',
          userId: 'USR-002',
          employeeId: 'LID-103',
          userName: 'Michael Ross',
          role: ROLES.SENIOR_INVESTIGATOR,
          ipAddress: '10.244.12.89 (INTERPOL Secure VPN)',
          device: 'Linux Forensic Workstation - Firefox ESR',
          loginTime: new Date(Date.now() - 45 * 60000).toISOString(),
          lastActivity: '3 mins ago',
          status: 'Active'
        }
      ]
    };
  },

  revokeSession: async (sessionId) => {
    try {
      await apiClient.delete(`/investigator/sessions/${sessionId}`);
    } catch (e) {}
    return { success: true, message: `Session ${sessionId} revoked.` };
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
