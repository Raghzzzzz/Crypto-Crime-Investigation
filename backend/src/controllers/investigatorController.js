import dbService from '../services/dbService.js';
import auditService from '../services/auditService.js';
import websocketService from '../services/websocketService.js';
import { getRolePermissions, normalizeRole } from '../config/rbacConfig.js';
import { successResponse, paginatedResponse, errorResponse } from '../utils/apiResponse.js';

export const getInvestigators = async (req, res) => {
  try {
    const { page = 1, limit = 50, search = '', role = '', status = '' } = req.query;
    const { users, total } = await dbService.getAllUsers({ page, limit, search, role, status });
    const cleanUsers = users.map(u => {
      const { passwordHash: _ph, passwords: _pw, ...rest } = u;
      rest.permissions = getRolePermissions(u.role);
      return rest;
    });
    return paginatedResponse(res, cleanUsers, total, page, limit, 'Investigator directory retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_INVESTIGATORS');
  }
};

export const getNextIdentifiers = async (req, res) => {
  try {
    const role = req.query.role || 'ADMIN';
    const employeeId = await dbService.getNextEmployeeId(role);
    const badgeNumber = await dbService.getNextBadgeNumber();
    return successResponse(res, { employeeId, badgeNumber }, 'Generated next unique identifiers');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GENERATE_IDENTIFIERS');
  }
};

export const createInvestigator = async (req, res) => {
  try {
    const { 
      name, 
      fullName, 
      email, 
      role, 
      department, 
      agency, 
      country, 
      phone, 
      password,
      status,
      avatar,
      profilePhoto
    } = req.body;

    const userName = (fullName || name || '').trim();
    const userEmail = (email || '').trim().toLowerCase();

    if (!userName || !userEmail) {
      return errorResponse(res, 'Full Name and Official Email are required.', 400, 'ERR_INVALID_USER');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userEmail)) {
      return errorResponse(res, 'Please provide a valid official email address.', 400, 'ERR_INVALID_EMAIL');
    }

    const existing = await dbService.findUserByEmail(userEmail);
    if (existing) {
      return errorResponse(res, 'User with this email already exists in directory.', 400, 'ERR_EMAIL_EXISTS');
    }

    const cleanRole = normalizeRole(role || 'JUNIOR_INVESTIGATOR');
    const employeeId = req.body.employeeId || await dbService.getNextEmployeeId(cleanRole);
    const badgeNumber = req.body.badgeNumber || await dbService.getNextBadgeNumber();

    // Check Employee ID uniqueness
    const existingEmp = await dbService.findUserById(employeeId);
    if (existingEmp) {
      return errorResponse(res, `Employee ID '${employeeId}' already assigned to another user.`, 400, 'ERR_EMPLOYEE_ID_EXISTS');
    }

    const newUser = await dbService.createUser({
      name: userName,
      email: userEmail,
      role: cleanRole,
      employeeId,
      badgeNumber,
      department: department || 'Federal Cyber Command',
      agency: agency || 'INTERPOL',
      country: country || 'United States',
      phone: phone || '+1 (555) 019-8822',
      password: password || 'Password@123',
      status: status || 'Active',
      avatar: profilePhoto || avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    });

    await auditService.log({
      agentName: req.user ? req.user.name : 'Administrator',
      agentRole: req.user ? req.user.role : 'ADMIN',
      action: `USER_PROVISIONED: Provisioned ${newUser.name} (${cleanRole}) [ID: ${employeeId}, Badge: ${badgeNumber}]`,
      resourceId: newUser.id,
      ipAddress: req.ip
    });

    websocketService.broadcastPermissionChange({ userId: newUser.id, role: cleanRole, action: 'PROVISIONED' });

    const { passwordHash: _ph, passwords: _pw, ...cleanUser } = newUser;
    cleanUser.permissions = getRolePermissions(cleanRole);
    return successResponse(res, cleanUser, 'User Provisioned Successfully', 201);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_CREATE_USER');
  }
};

export const updateInvestigator = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    if (updateData.role) {
      updateData.role = normalizeRole(updateData.role);
    }
    const updated = await dbService.updateUser(id, updateData);
    if (!updated) {
      return errorResponse(res, 'User record not found.', 404, 'ERR_USER_NOT_FOUND');
    }

    await auditService.log({
      agentName: req.user ? req.user.name : 'Administrator',
      agentRole: req.user ? req.user.role : 'ADMIN',
      action: `USER_UPDATED: Modified record for ${updated.name} (${updated.employeeId})`,
      resourceId: updated.id,
      ipAddress: req.ip
    });

    const { passwordHash: _ph, passwords: _pw, ...cleanUser } = updated;
    cleanUser.permissions = getRolePermissions(updated.role);
    return successResponse(res, cleanUser, 'User profile updated');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_UPDATE_USER');
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updated = await dbService.updateUser(id, { status });
    if (!updated) {
      return errorResponse(res, 'User not found.', 404, 'ERR_USER_NOT_FOUND');
    }

    await auditService.log({
      agentName: req.user ? req.user.name : 'Administrator',
      agentRole: req.user ? req.user.role : 'ADMIN',
      action: `ACCOUNT_STATUS_CHANGED: Set status of ${updated.name} to ${status}`,
      resourceId: updated.id,
      ipAddress: req.ip
    });

    return successResponse(res, updated, `Account status set to ${status}`);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_TOGGLE_STATUS');
  }
};

export const assignUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const cleanRole = normalizeRole(role);

    const updated = await dbService.updateUser(id, { role: cleanRole });
    if (!updated) {
      return errorResponse(res, 'User not found.', 404, 'ERR_USER_NOT_FOUND');
    }

    await auditService.log({
      agentName: req.user ? req.user.name : 'Administrator',
      agentRole: req.user ? req.user.role : 'ADMIN',
      action: `ROLE_ASSIGNED: Clearance for ${updated.name} updated to ${cleanRole}`,
      resourceId: updated.id,
      ipAddress: req.ip
    });

    websocketService.broadcastPermissionChange({ userId: updated.id, role: cleanRole, action: 'ROLE_UPDATED' });
    return successResponse(res, updated, `Security clearance updated to ${cleanRole}`);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_ASSIGN_ROLE');
  }
};

export const adminResetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    if (!newPassword) {
      return errorResponse(res, 'New password is required.', 400, 'ERR_INVALID_PASSWORD');
    }

    const updated = await dbService.updateUser(id, { password: newPassword });
    if (!updated) {
      return errorResponse(res, 'User not found.', 404, 'ERR_USER_NOT_FOUND');
    }

    await auditService.log({
      agentName: req.user ? req.user.name : 'Administrator',
      agentRole: req.user ? req.user.role : 'ADMIN',
      action: `ADMIN_PASSWORD_OVERRIDE: Reset credentials for ${updated.name}`,
      resourceId: updated.id,
      ipAddress: req.ip
    });

    return successResponse(res, null, 'Investigator password reset successfully');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_ADMIN_RESET_PASSWORD');
  }
};

export const deleteInvestigator = async (req, res) => {
  try {
    const { id } = req.params;
    const success = await dbService.softDeleteUser(id);
    if (!success) {
      return errorResponse(res, 'User not found.', 404, 'ERR_USER_NOT_FOUND');
    }

    await auditService.log({
      agentName: req.user ? req.user.name : 'Administrator',
      agentRole: req.user ? req.user.role : 'ADMIN',
      action: `USER_DEACTIVATED: Revoked clearance and archived record for ID ${id}`,
      resourceId: id,
      ipAddress: req.ip
    });

    return successResponse(res, null, 'User deactivated and clearance revoked');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_DELETE_USER');
  }
};

export const getActiveSessions = async (req, res) => {
  try {
    const sessions = [
      {
        id: 'SES-9481',
        userId: 'USR-001',
        employeeId: 'ADM-001',
        userName: 'Sarah Connor',
        role: 'ADMIN',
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
        role: 'SENIOR_INVESTIGATOR',
        ipAddress: '10.244.12.89 (INTERPOL Secure VPN)',
        device: 'Linux Forensic Workstation - Firefox ESR',
        loginTime: new Date(Date.now() - 45 * 60000).toISOString(),
        lastActivity: '3 mins ago',
        status: 'Active'
      }
    ];
    return successResponse(res, sessions, 'Active sessions retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_SESSIONS');
  }
};

export const revokeSession = async (req, res) => {
  try {
    const { id } = req.params;
    await auditService.log({
      agentName: req.user ? req.user.name : 'Administrator',
      agentRole: req.user ? req.user.role : 'ADMIN',
      action: `SESSION_TERMINATED: Forcefully revoked token session ${id}`,
      resourceId: id,
      ipAddress: req.ip
    });
    return successResponse(res, null, `Session ${id} successfully revoked`);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_REVOKE_SESSION');
  }
};

export default {
  getInvestigators,
  createInvestigator,
  updateInvestigator,
  toggleUserStatus,
  assignUserRole,
  adminResetPassword,
  deleteInvestigator,
  getActiveSessions,
  revokeSession
};
