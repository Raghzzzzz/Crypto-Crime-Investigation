import dbService from '../services/dbService.js';
import { getRolePermissions } from '../config/rbacConfig.js';

export const getInvestigators = async (req, res) => {
  const users = await dbService.getAllUsers();
  const usersWithPermissions = users.map(u => ({
    ...u,
    permissions: u.permissions || getRolePermissions(u.role)
  }));
  res.json({ success: true, data: usersWithPermissions });
};

export const getProfile = async (req, res) => {
  if (req.user) {
    const user = await dbService.findUserById(req.user.id);
    if (user) {
      const { passwordHash, passwords, ...clean } = user;
      clean.permissions = getRolePermissions(clean.role);
      return res.json({ success: true, data: clean });
    }
  }

  const users = await dbService.getAllUsers();
  res.json({
    success: true,
    data: users[0] || {
      id: 'USR-001',
      employeeId: 'ADM-001',
      badgeNumber: 'INT-4581',
      name: 'Sarah Connor',
      email: 'admin@sentineltrace.ai',
      role: 'ADMIN',
      clearanceLevel: 'Top Secret',
      agency: 'INTERPOL',
      department: 'Federal Cyber Command'
    }
  });
};

export const getActivity = (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 'ACT-101', type: 'CASE_ASSIGNMENT', title: 'Assigned to Case CASE-2026-8821', timestamp: '2 hours ago' },
      { id: 'ACT-102', type: 'EVIDENCE_UPLOAD', title: 'Uploaded PCAP Trace EX-992-B', timestamp: '4 hours ago' },
      { id: 'ACT-103', type: 'REPORT_GENERATE', title: 'Generated Court Affidavit REP-2026-9921', timestamp: 'Yesterday' }
    ]
  });
};

export const createInvestigator = async (req, res) => {
  try {
    const adminUser = req.user ? req.user.name : 'System Administrator';
    const newUser = await dbService.createUser({
      ...req.body,
      createdBy: adminUser
    });

    await dbService.createAuditLog({
      agentName: adminUser,
      agentRole: 'ADMIN',
      action: `USER_PROVISIONED: Created ${newUser.name} (${newUser.email}) with role [${newUser.role}]`,
      status: 'Success'
    });

    const { passwordHash, passwords, ...cleanUser } = newUser;
    cleanUser.permissions = getRolePermissions(cleanUser.role);
    res.status(201).json({ success: true, data: cleanUser });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const updateInvestigator = async (req, res) => {
  try {
    const { id } = req.params;
    const adminUser = req.user ? req.user.name : 'System Administrator';
    const updated = await dbService.updateUser(id, req.body);

    await dbService.createAuditLog({
      agentName: adminUser,
      agentRole: 'ADMIN',
      action: `USER_UPDATED: Modified record for ${updated.name} (${updated.employeeId})`,
      status: 'Success'
    });

    const { passwordHash, passwords, ...clean } = updated;
    clean.permissions = getRolePermissions(clean.role);
    res.json({ success: true, data: clean });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const toggleInvestigatorStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const adminUser = req.user ? req.user.name : 'System Administrator';
    const updated = await dbService.updateUserStatus(id, status);

    await dbService.createAuditLog({
      agentName: adminUser,
      agentRole: 'ADMIN',
      action: `USER_STATUS_CHANGED: Set status of ${updated.name} to [${status}]`,
      status: 'Success'
    });

    const { passwordHash, passwords, ...clean } = updated;
    res.json({ success: true, data: clean });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const assignInvestigatorRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const adminUser = req.user ? req.user.name : 'System Administrator';
    const updated = await dbService.updateUserRole(id, role);

    await dbService.createAuditLog({
      agentName: adminUser,
      agentRole: 'ADMIN',
      action: `USER_ROLE_REASSIGNED: Changed role of ${updated.name} to [${role}]`,
      status: 'Success'
    });

    const { passwordHash, passwords, ...clean } = updated;
    clean.permissions = getRolePermissions(clean.role);
    res.json({ success: true, data: clean });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const adminResetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    const adminUser = req.user ? req.user.name : 'System Administrator';
    const updated = await dbService.updateUserPassword(id, newPassword || 'Password@123');

    await dbService.createAuditLog({
      agentName: adminUser,
      agentRole: 'ADMIN',
      action: `ADMIN_PASSWORD_RESET: Force password reset for ${updated.name} (${updated.employeeId})`,
      status: 'Success'
    });

    res.json({ success: true, message: `Password reset successfully for ${updated.name}` });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const deleteInvestigator = async (req, res) => {
  try {
    const { id } = req.params;
    const adminUser = req.user ? req.user.name : 'System Administrator';
    await dbService.deleteUser(id);

    await dbService.createAuditLog({
      agentName: adminUser,
      agentRole: 'ADMIN',
      action: `USER_DEACTIVATED: Removed user ID ${id} from active agency directory`,
      status: 'Success'
    });

    res.json({ success: true, message: `Investigator ${id} deactivated` });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const getSessions = async (req, res) => {
  const sessions = await dbService.getUserSessions();
  res.json({ success: true, data: sessions });
};

export const revokeSession = async (req, res) => {
  const { sessionId } = req.params;
  const adminUser = req.user ? req.user.name : 'System Administrator';
  await dbService.revokeSession(sessionId);

  await dbService.createAuditLog({
    agentName: adminUser,
    agentRole: 'ADMIN',
    action: `SESSION_FORCED_TERMINATION: Revoked active token session ID ${sessionId}`,
    status: 'Success'
  });

  res.json({ success: true, message: `Session ${sessionId} successfully terminated.` });
};
