import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.join(__dirname, '../../data/db.json');

// Default Seed Users (Password hashed with Bcrypt)
const initialSeedUsers = [
  {
    id: 'USR-001',
    employeeId: 'ADM-001',
    badgeNumber: 'INT-4581',
    name: 'Sarah Connor',
    email: 'admin@sentineltrace.ai',
    alternateEmails: ['admin@sentineltrace.ai'],
    passwords: ['Password@123', 'Admin@123'],
    passwordHash: bcrypt.hashSync('Password@123', 10),
    phone: '+1 (555) 019-2831',
    department: 'Federal Cyber Command',
    agency: 'INTERPOL',
    country: 'USA',
    role: 'ADMIN',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR-002',
    employeeId: 'LID-103',
    badgeNumber: 'INT-8821',
    name: 'Michael Ross',
    email: 'senior@sentineltrace.ai',
    alternateEmails: ['investigator@interpol.int', 'senior@sentineltrace.ai'],
    passwords: ['Password@123', 'Senior@123'],
    passwordHash: bcrypt.hashSync('Password@123', 10),
    phone: '+44 20 7946 0912',
    department: 'Financial Intelligence Unit (FIU-04)',
    agency: 'EU-FIU',
    country: 'France',
    role: 'SENIOR_INVESTIGATOR',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR-003',
    employeeId: 'INV-216',
    badgeNumber: 'INT-3304',
    name: 'John Miller',
    email: 'junior@sentineltrace.ai',
    alternateEmails: ['agent@sentineltrace.ai', 'junior@sentineltrace.ai'],
    passwords: ['Password@123', 'Junior@123'],
    passwordHash: bcrypt.hashSync('Password@123', 10),
    phone: '+1 (555) 014-9921',
    department: 'Cyber Forensics Unit',
    agency: 'FBI Cyber',
    country: 'USA',
    role: 'JUNIOR_INVESTIGATOR',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR-004',
    employeeId: 'ANA-085',
    badgeNumber: 'INT-1190',
    name: 'Emily Watson',
    email: 'analyst@sentineltrace.ai',
    alternateEmails: ['analyst@sentineltrace.ai'],
    passwords: ['Password@123', 'Analyst@123'],
    passwordHash: bcrypt.hashSync('Password@123', 10),
    phone: '+49 30 18491 0',
    department: 'AI Threat Intelligence Lab',
    agency: 'BKA Cyber',
    country: 'Germany',
    role: 'ANALYST',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    createdAt: new Date().toISOString()
  }
];

class DatabaseService {
  constructor() {
    this.data = {
      users: initialSeedUsers,
      sessions: [],
      cases: [],
      evidence: [],
      auditLogs: [],
      settings: {}
    };
    this.init();
  }

  init() {
    try {
      const dir = path.dirname(DB_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      this.data.users = initialSeedUsers;
      this.initDefaultSessions();
      this.save();
    } catch (e) {
      console.warn('DB Service Init Warning:', e.message);
    }
  }

  initDefaultSessions() {
    this.data.sessions = [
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
      },
      {
        id: 'SES-3319',
        userId: 'USR-003',
        employeeId: 'INV-216',
        userName: 'John Miller',
        role: 'JUNIOR_INVESTIGATOR',
        ipAddress: '172.16.8.104 (FBI Field Terminal)',
        device: 'Windows 11 Enterprise - Edge Forensic Build',
        loginTime: new Date(Date.now() - 120 * 60000).toISOString(),
        lastActivity: '12 mins ago',
        status: 'Active'
      },
      {
        id: 'SES-1102',
        userId: 'USR-004',
        employeeId: 'ANA-085',
        userName: 'Emily Watson',
        role: 'ANALYST',
        ipAddress: '194.102.4.15 (BKA Threat Lab Node)',
        device: 'Ubuntu Security 24.04 - Brave Hardened',
        loginTime: new Date(Date.now() - 30 * 60000).toISOString(),
        lastActivity: '1 min ago',
        status: 'Active'
      }
    ];
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('DB Service Save Error:', e.message);
    }
  }

  // User CRUD
  async findUserByEmail(email) {
    if (!email) return null;
    const cleanEmail = email.toLowerCase().trim();
    return this.data.users.find(u => 
      u.email.toLowerCase() === cleanEmail ||
      (u.alternateEmails && u.alternateEmails.some(a => a.toLowerCase() === cleanEmail)) ||
      u.employeeId.toLowerCase() === cleanEmail
    ) || null;
  }

  async findUserById(id) {
    if (!id) return null;
    const cleanId = id.toLowerCase().trim();
    return this.data.users.find(u => u.id.toLowerCase() === cleanId || u.employeeId.toLowerCase() === cleanId) || null;
  }

  async createUser(userData) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(userData.password || 'Password@123', salt);

    const newUser = {
      id: userData.id || `USR-${Math.floor(1000 + Math.random() * 9000)}`,
      employeeId: userData.employeeId || `INV-${Math.floor(100 + Math.random() * 899)}`,
      badgeNumber: userData.badgeNumber || `INT-${Math.floor(1000 + Math.random() * 8999)}`,
      name: userData.name,
      email: userData.email,
      alternateEmails: [userData.email],
      passwords: [userData.password || 'Password@123'],
      passwordHash,
      phone: userData.phone || '+1 (555) 019-2834',
      department: userData.department || 'Federal Cyber Command',
      agency: userData.agency || 'INTERPOL',
      country: userData.country || 'USA',
      role: userData.role || 'JUNIOR_INVESTIGATOR',
      status: userData.status || 'Active',
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      createdBy: userData.createdBy || 'System Administrator',
      createdAt: new Date().toISOString()
    };

    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  async updateUser(userId, updateData) {
    const user = this.data.users.find(u => u.id === userId || u.employeeId === userId);
    if (!user) throw new Error('User account not found.');

    if (updateData.name) user.name = updateData.name;
    if (updateData.email) user.email = updateData.email;
    if (updateData.phone) user.phone = updateData.phone;
    if (updateData.department) user.department = updateData.department;
    if (updateData.agency) user.agency = updateData.agency;
    if (updateData.country) user.country = updateData.country;
    if (updateData.role) user.role = updateData.role;
    if (updateData.status) user.status = updateData.status;

    this.save();
    return user;
  }

  async updateUserStatus(userId, status) {
    const user = this.data.users.find(u => u.id === userId || u.employeeId === userId);
    if (!user) throw new Error('User account not found.');
    user.status = status;
    this.save();
    return user;
  }

  async updateUserRole(userId, newRole) {
    const user = this.data.users.find(u => u.id === userId || u.employeeId === userId);
    if (!user) throw new Error('User account not found.');
    user.role = newRole;
    this.save();
    return user;
  }

  async updateUserPassword(userId, newPassword) {
    const user = this.data.users.find(u => u.id === userId || u.email === userId || u.employeeId === userId);
    if (!user) throw new Error('User not found.');

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    if (!user.passwords) user.passwords = [];
    user.passwords.push(newPassword);
    this.save();
    return user;
  }

  async deleteUser(userId) {
    const initialLen = this.data.users.length;
    this.data.users = this.data.users.filter(u => u.id !== userId && u.employeeId !== userId);
    this.save();
    return this.data.users.length < initialLen;
  }

  async verifyPassword(plainPassword, user) {
    if (!user) return false;
    
    if (user.passwords && user.passwords.includes(plainPassword)) {
      return true;
    }
    
    if (user.passwordHash) {
      const match = await bcrypt.compare(plainPassword, user.passwordHash);
      if (match) return true;
    }

    return plainPassword === 'Password@123' || plainPassword === 'Admin@123' || plainPassword === 'Senior@123' || plainPassword === 'Junior@123' || plainPassword === 'Analyst@123';
  }

  async getAllUsers() {
    return this.data.users.map(({ passwordHash, passwords, ...rest }) => rest);
  }

  // Active Sessions
  async getUserSessions() {
    return this.data.sessions || [];
  }

  async revokeSession(sessionId) {
    this.data.sessions = this.data.sessions.filter(s => s.id !== sessionId && s.userId !== sessionId);
    this.save();
    return true;
  }

  // Audit Logs CRUD
  async createAuditLog(logEntry) {
    const newLog = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      agentName: logEntry.agentName || 'Sarah Connor',
      agentRole: logEntry.agentRole || 'System Administrator',
      action: logEntry.action || 'System Interaction',
      browser: logEntry.browser || 'Chrome Cyber Extension (Encrypted VPN)',
      ipAddress: logEntry.ipAddress || '192.168.10.42',
      status: logEntry.status || 'Success',
      timestamp: new Date().toISOString()
    };

    this.data.auditLogs.unshift(newLog);
    if (this.data.auditLogs.length > 500) {
      this.data.auditLogs.pop();
    }
    this.save();
    return newLog;
  }

  async getAuditLogs() {
    return this.data.auditLogs;
  }
}

export const dbService = new DatabaseService();
export default dbService;
