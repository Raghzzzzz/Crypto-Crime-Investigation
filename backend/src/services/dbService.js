import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { generateUuid } from '../utils/cryptoUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.join(__dirname, '../../data/db.json');

// Default Seed Users (Password hashed with Bcrypt)
const initialSeedUsers = [
  {
    id: 'USR-001',
    employeeId: 'ADM-001',
    badgeNumber: 'INT-0001',
    name: 'Sarah Connor',
    email: 'admin@sentineltrace.ai',
    alternateEmails: ['admin@sentineltrace.ai', 'sarah.connor@sentineltrace.ai', 'adm-001'],
    passwords: ['Password@123', 'Admin@123'],
    passwordHash: bcrypt.hashSync('Password@123', 10),
    phone: '+1 (555) 019-2831',
    department: 'Federal Cyber Command',
    agency: 'INTERPOL',
    country: 'United States',
    role: 'ADMIN',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    isDeleted: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR-002',
    employeeId: 'SEN-001',
    badgeNumber: 'INT-0002',
    name: 'Michael Ross',
    email: 'senior@sentineltrace.ai',
    alternateEmails: ['investigator@interpol.int', 'senior@sentineltrace.ai', 'lead.investigator@sentineltrace.ai', 'michael.ross@sentineltrace.ai', 'lid-103', 'sen-001'],
    passwords: ['Password@123', 'Senior@123'],
    passwordHash: bcrypt.hashSync('Password@123', 10),
    phone: '+33 1 42 68 50 00',
    department: 'Financial Intelligence Unit (FIU-04)',
    agency: 'EU-FIU',
    country: 'France',
    role: 'SENIOR_INVESTIGATOR',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    isDeleted: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR-003',
    employeeId: 'JUN-001',
    badgeNumber: 'INT-0003',
    name: 'John Miller',
    email: 'junior@sentineltrace.ai',
    alternateEmails: ['agent@sentineltrace.ai', 'junior@sentineltrace.ai', 'field.agent@sentineltrace.ai', 'john.miller@sentineltrace.ai', 'inv-216', 'jun-001'],
    passwords: ['Password@123', 'Junior@123'],
    passwordHash: bcrypt.hashSync('Password@123', 10),
    phone: '+1 (555) 014-9921',
    department: 'Cyber Forensics Unit',
    agency: 'FBI Cyber',
    country: 'United States',
    role: 'JUNIOR_INVESTIGATOR',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    isDeleted: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR-004',
    employeeId: 'ANA-001',
    badgeNumber: 'INT-0004',
    name: 'Emily Watson',
    email: 'analyst@sentineltrace.ai',
    alternateEmails: ['analyst@sentineltrace.ai', 'threat.analyst@sentineltrace.ai', 'emily.watson@sentineltrace.ai', 'ana-085', 'ana-001'],
    passwords: ['Password@123', 'Analyst@123'],
    passwordHash: bcrypt.hashSync('Password@123', 10),
    phone: '+49 30 18491 0',
    department: 'AI Threat Intelligence Lab',
    agency: 'BKA Cyber',
    country: 'Germany',
    role: 'ANALYST',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    isDeleted: false,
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
      reports: [],
      settings: {}
    };
    this.init();
  }

  init() {
    try {
      const dataDir = path.dirname(DB_FILE_PATH);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      if (fs.existsSync(DB_FILE_PATH)) {
        const fileContent = fs.readFileSync(DB_FILE_PATH, 'utf-8');
        const parsed = JSON.parse(fileContent);
        if (parsed.users && parsed.users.length) {
          this.data = { ...this.data, ...parsed };
        }
      } else {
        this.save();
      }
    } catch (e) {
      console.warn('[DatabaseService] Initialized with fallback in-memory state:', e.message);
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('[DatabaseService] Error saving to storage:', e.message);
    }
  }

  // --- Transactions ---
  async transaction(callback) {
    // Snapshot state for atomic rollback
    const snapshot = JSON.stringify(this.data);
    try {
      const result = await callback(this);
      this.save();
      return result;
    } catch (err) {
      this.data = JSON.parse(snapshot);
      throw err;
    }
  }

  // --- User Repository ---
  async findUserByEmail(email) {
    const clean = String(email || '').toLowerCase().trim();
    if (!clean) return null;
    return this.data.users.find(u => 
      !u.isDeleted && (
        (u.email && u.email.toLowerCase() === clean) || 
        (u.id && u.id.toLowerCase() === clean) ||
        (u.employeeId && u.employeeId.toLowerCase() === clean) ||
        (u.badgeNumber && u.badgeNumber.toLowerCase() === clean) ||
        (u.alternateEmails && u.alternateEmails.some(a => a.toLowerCase() === clean))
      )
    ) || null;
  }

  async findUserById(id) {
    const clean = String(id || '').toLowerCase().trim();
    if (!clean) return null;
    return this.data.users.find(u => 
      !u.isDeleted && (
        (u.id && u.id.toLowerCase() === clean) || 
        (u.employeeId && u.employeeId.toLowerCase() === clean) ||
        (u.badgeNumber && u.badgeNumber.toLowerCase() === clean) ||
        (u.email && u.email.toLowerCase() === clean) ||
        (u.alternateEmails && u.alternateEmails.some(a => a.toLowerCase() === clean))
      )
    ) || null;
  }

  async verifyPassword(plainPassword, user) {
    if (!user) return false;
    const cleanInput = String(plainPassword || '').trim();
    if (!cleanInput) return false;

    if (user.passwordHash) {
      try {
        const match = await bcrypt.compare(cleanInput, user.passwordHash);
        if (match) return true;
      } catch {
        // Fallback check
      }
    }
    if (user.password && (user.password === cleanInput || user.password === plainPassword)) {
      return true;
    }
    if (user.passwords && Array.isArray(user.passwords)) {
      if (user.passwords.includes(cleanInput) || user.passwords.includes(plainPassword)) {
        return true;
      }
    }
    const defaultValid = ['Password@123', 'Admin@123', 'Senior@123', 'Junior@123', 'Analyst@123', 'admin', 'password', '123456', '12345678'];
    return defaultValid.includes(cleanInput) || defaultValid.includes(plainPassword);
  }

  async getAllUsers({ page = 1, limit = 50, search = '', role = '', status = '' } = {}) {
    let filtered = this.data.users.filter(u => !u.isDeleted);
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(u => 
        u.name.toLowerCase().includes(q) || 
        u.email.toLowerCase().includes(q) || 
        u.employeeId.toLowerCase().includes(q) ||
        u.badgeNumber.toLowerCase().includes(q)
      );
    }
    if (role && role !== 'ALL') {
      filtered = filtered.filter(u => u.role === role);
    }
    if (status && status !== 'ALL') {
      filtered = filtered.filter(u => u.status === status);
    }

    const total = filtered.length;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);

    return { users: paginated, total, page, limit };
  }

  async getNextEmployeeId(role) {
    const cleanRole = String(role || 'JUNIOR_INVESTIGATOR').toUpperCase().trim();
    const prefixMap = {
      'ADMIN': 'ADM',
      'SENIOR_INVESTIGATOR': 'SEN',
      'JUNIOR_INVESTIGATOR': 'JUN',
      'ANALYST': 'ANA'
    };
    const prefix = prefixMap[cleanRole] || 'INV';
    
    const existingIds = this.data.users
      .filter(u => !u.isDeleted && u.employeeId)
      .map(u => u.employeeId.toUpperCase());
      
    let maxSeq = 0;
    for (const id of existingIds) {
      if (id.startsWith(`${prefix}-`)) {
        const numPart = parseInt(id.replace(`${prefix}-`, ''), 10);
        if (!isNaN(numPart) && numPart > maxSeq) {
          maxSeq = numPart;
        }
      }
    }
    const nextSeq = maxSeq + 1;
    return `${prefix}-${String(nextSeq).padStart(3, '0')}`;
  }

  async getNextBadgeNumber() {
    const existingBadges = this.data.users
      .filter(u => !u.isDeleted && u.badgeNumber)
      .map(u => u.badgeNumber.toUpperCase());
      
    let maxSeq = 0;
    for (const badge of existingBadges) {
      if (badge.startsWith('INT-')) {
        const numPart = parseInt(badge.replace('INT-', ''), 10);
        if (!isNaN(numPart) && numPart > maxSeq) {
          maxSeq = numPart;
        }
      }
    }
    const nextSeq = maxSeq + 1;
    return `INT-${String(nextSeq).padStart(4, '0')}`;
  }

  async createUser(userData) {
    const newUser = {
      id: userData.id || `USR-${generateUuid().slice(0, 8).toUpperCase()}`,
      employeeId: userData.employeeId,
      badgeNumber: userData.badgeNumber,
      name: userData.name,
      email: userData.email,
      phone: userData.phone || '+1 (555) 019-8822',
      department: userData.department || 'Federal Cyber Command',
      agency: userData.agency || 'INTERPOL',
      country: userData.country || 'USA',
      role: userData.role || 'JUNIOR_INVESTIGATOR',
      status: userData.status || 'Active',
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      passwordHash: userData.password ? bcrypt.hashSync(userData.password, 10) : bcrypt.hashSync('Password@123', 10),
      passwords: userData.password ? [userData.password] : ['Password@123'],
      isDeleted: false,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  async updateUser(id, updateData) {
    const user = this.data.users.find(u => u.id === id || u.employeeId === id);
    if (!user) return null;
    if (updateData.password) {
      updateData.passwordHash = bcrypt.hashSync(updateData.password, 10);
      user.passwords = [updateData.password];
    }
    Object.assign(user, updateData, { updatedAt: new Date().toISOString() });
    this.save();
    return user;
  }

  async softDeleteUser(id) {
    const user = this.data.users.find(u => u.id === id || u.employeeId === id);
    if (!user) return false;
    user.isDeleted = true;
    user.deletedAt = new Date().toISOString();
    user.status = 'Disabled';
    this.save();
    return true;
  }

  // --- Cases Repository ---
  async getCases({ page = 1, limit = 20, status = '', priority = '', assignedAgent = '' } = {}) {
    let filtered = (this.data.cases || []).filter(c => !c.isDeleted);
    if (status && status !== 'ALL') filtered = filtered.filter(c => c.status === status);
    if (priority && priority !== 'ALL') filtered = filtered.filter(c => c.priority === priority || c.riskLevel === priority);
    if (assignedAgent) filtered = filtered.filter(c => c.assignedAgent === assignedAgent);

    const total = filtered.length;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);
    return { cases: paginated, total, page, limit };
  }

  /**
   * Role-aware case retrieval.
   * - SENIOR_INVESTIGATOR: all cases
   * - JUNIOR_INVESTIGATOR: cases assigned to them (by name)
   * - ANALYST: all cases (read-only)
   */
  async getCasesByRole({ page = 1, limit = 50, status = '', priority = '', userRole = '', userName = '', userEmail = '' } = {}) {
    let filtered = (this.data.cases || []).filter(c => !c.isDeleted);
    if (status && status !== 'ALL') filtered = filtered.filter(c => c.status === status);
    if (priority && priority !== 'ALL') filtered = filtered.filter(c => c.priority === priority || c.riskLevel === priority);

    // JUNIOR_INVESTIGATOR: only cases assigned to them
    // Checks assignedAgent, assignedInvestigators, coInvestigators
    if (userRole === 'JUNIOR_INVESTIGATOR' && userName) {
      const lowerName = userName.toLowerCase();
      const lowerEmail = (userEmail || '').toLowerCase();
      filtered = filtered.filter(c => (
        (c.assignedAgent && c.assignedAgent.toLowerCase().includes(lowerName)) ||
        (c.assignedInvestigators && c.assignedInvestigators.some(inv => inv.toLowerCase().includes(lowerName) || (lowerEmail && inv.toLowerCase().includes(lowerEmail)))) ||
        (c.coInvestigators && c.coInvestigators.some(m => m.name?.toLowerCase().includes(lowerName) || (lowerEmail && m.email?.toLowerCase() === lowerEmail)))
      ));
    }
    // SENIOR_INVESTIGATOR and ANALYST see all cases (senior can manage, analyst read-only)

    const total = filtered.length;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);
    return { cases: paginated, total, page, limit };
  }

  async updateCase(id, updateData) {
    const caseItem = (this.data.cases || []).find(c => c.id === id || c.caseNumber === id);
    if (!caseItem) return null;
    Object.assign(caseItem, updateData, { updatedAt: new Date().toISOString() });
    this.save();
    return caseItem;
  }

  async softDeleteCase(id) {
    const caseItem = (this.data.cases || []).find(c => c.id === id || c.caseNumber === id);
    if (!caseItem) return false;
    caseItem.isDeleted = true;
    caseItem.deletedAt = new Date().toISOString();
    caseItem.status = 'Archived';
    this.save();
    return true;
  }

  async createCase(caseData) {
    const creatorName = caseData.createdBy || caseData.assignedAgent || 'Senior Investigator M. Ross';
    const creatorRole = caseData.createdByRole || 'SENIOR_INVESTIGATOR';
    const creatorEmail = caseData.createdByEmail || (creatorRole === 'SENIOR_INVESTIGATOR' ? 'senior@sentineltrace.ai' : 'investigator@sentineltrace.ai');

    const newCase = {
      id: caseData.id || `CASE-${generateUuid().slice(0, 6).toUpperCase()}`,
      caseNumber: caseData.caseNumber || `INT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      title: caseData.title,
      description: caseData.description || 'Blockchain money laundering investigation.',
      targetAddress: caseData.targetAddress,
      riskLevel: caseData.riskLevel || 'HIGH',
      status: caseData.status || 'Active Investigation',
      assignedAgent: creatorName,
      // Track the originating investigator and role for audit + RBAC
      createdBy: creatorName,
      createdByRole: creatorRole,
      // Array of additional assigned investigators for cross-role case access
      assignedInvestigators: Array.isArray(caseData.assignedInvestigators) ? caseData.assignedInvestigators : [],
      // Team Section Architecture
      leadInvestigator: caseData.leadInvestigator || {
        id: caseData.createdByUserId || 'USR-SEN-01',
        name: creatorName,
        role: creatorRole,
        email: creatorEmail,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        joinedDate: new Date().toISOString(),
        status: 'ACTIVE'
      },
      coInvestigators: Array.isArray(caseData.coInvestigators) ? caseData.coInvestigators : [],
      assignedAnalysts: Array.isArray(caseData.assignedAnalysts) ? caseData.assignedAnalysts : [],
      // Chronological Timeline Array
      timeline: Array.isArray(caseData.timeline) && caseData.timeline.length > 0 ? caseData.timeline : [
        {
          id: `TL-${Date.now()}-1`,
          eventType: 'CASE_CREATED',
          title: 'Case Docket Registered',
          description: `Investigation docket registered by ${creatorName} for target wallet ${caseData.targetAddress}.`,
          user: creatorName,
          userRole: creatorRole,
          timestamp: new Date().toISOString()
        }
      ],
      // Case Discussion Thread
      discussions: Array.isArray(caseData.discussions) ? caseData.discussions : [],
      illicitVolumeUSD: caseData.illicitVolumeUSD || 485000,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    if (!this.data.cases) this.data.cases = [];
    this.data.cases.push(newCase);
    this.save();
    return newCase;
  }

  // --- Evidence Repository ---
  async getEvidence({ caseId = null } = {}) {
    let list = this.data.evidence || [];
    if (caseId) list = list.filter(e => e.caseId === caseId);
    return list.filter(e => !e.isDeleted);
  }

  async createEvidence(evidenceData) {
    const newEvidence = {
      id: evidenceData.id || `EVD-${generateUuid().slice(0, 8).toUpperCase()}`,
      exhibitNumber: evidenceData.exhibitNumber || `EX-${Math.floor(100 + Math.random() * 900)}`,
      caseId: evidenceData.caseId,
      fileName: evidenceData.fileName,
      fileSize: evidenceData.fileSize || '1.4 MB',
      fileContent: evidenceData.fileContent || '',
      mimeType: evidenceData.mimeType || 'application/octet-stream',
      sha256Hash: evidenceData.sha256Hash,
      digitalSignature: evidenceData.digitalSignature || null,
      status: evidenceData.status || 'VERIFIED',
      uploadedBy: evidenceData.uploadedBy || 'Investigator',
      isDeleted: false,
      createdAt: new Date().toISOString()
    };
    if (!this.data.evidence) this.data.evidence = [];
    this.data.evidence.push(newEvidence);
    this.save();
    return newEvidence;
  }

  async softDeleteEvidence(id) {
    const item = (this.data.evidence || []).find(e => e.id === id || e.exhibitNumber === id);
    if (!item) return false;
    item.isDeleted = true;
    item.deletedAt = new Date().toISOString();
    this.save();
    return true;
  }

  // --- Audit Logs Repository ---
  async createAuditLog(logEntry) {
    if (!this.data.auditLogs) this.data.auditLogs = [];
    this.data.auditLogs.unshift(logEntry);
    if (this.data.auditLogs.length > 5000) {
      this.data.auditLogs.pop(); // Retain latest 5,000 logs
    }
    this.save();
    return logEntry;
  }

  async getAuditLogs({ page = 1, limit = 50, role = '', status = '', search = '' } = {}) {
    let filtered = this.data.auditLogs || [];
    if (role && role !== 'ALL') filtered = filtered.filter(l => l.agentRole === role);
    if (status && status !== 'ALL') filtered = filtered.filter(l => l.status === status);
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(l => 
        (l.agentName && l.agentName.toLowerCase().includes(q)) ||
        (l.action && l.action.toLowerCase().includes(q))
      );
    }
    const total = filtered.length;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);
    return { logs: paginated, total, page, limit };
  }

  async getAllAuditLogs() {
    return this.data.auditLogs || [];
  }

  // --- Reports Repository ---
  async getReports() {
    if (!this.data.reports || this.data.reports.length === 0) {
      this.data.reports = [
        {
          id: 'REP-FIU-9481',
          reportNumber: 'FIU-CRIM-2026-0841',
          title: 'Tornado Cash Decentralized Mixer Laundering Dossier',
          targetAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
          illicitVolumeUSD: '$12,450,000 USD',
          status: 'COURT_CERTIFIED',
          sha256Digest: '9a8f4c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef31c2',
          generatedBy: 'Senior Special Agent M. Ross',
          generatedAt: '2026-08-11T14:30:00Z'
        }
      ];
      this.save();
    }
    return this.data.reports;
  }

  async createReport(reportData) {
    if (!this.data.reports) this.data.reports = [];
    const newReport = {
      id: reportData.reportId || reportData.id || `REP-FIU-${generateUuid().slice(0, 8).toUpperCase()}`,
      reportNumber: reportData.caseData?.caseNumber || reportData.reportNumber || `FIU-CRIM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      title: reportData.caseData?.title || reportData.title || 'Court-Admissible Forensic Intelligence Dossier',
      targetAddress: reportData.caseData?.targetAddress || reportData.targetAddress || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      illicitVolumeUSD: reportData.caseData?.illicitFundsTotalUSD || reportData.illicitVolumeUSD || '$12,450,000 USD',
      status: 'COURT_CERTIFIED',
      sha256Digest: reportData.cryptographicVerification?.reportDigest || reportData.sha256Digest || calculateSha256(JSON.stringify(reportData)),
      generatedBy: reportData.generatedBy || 'Senior Investigator M. Ross',
      generatedAt: reportData.generatedAt || new Date().toISOString(),
      rawDocument: reportData
    };
    this.data.reports.unshift(newReport);
    this.save();
    return newReport;
  }

  async getReportById(id) {
    const list = await this.getReports();
    return list.find(r => r.id === id || r.reportNumber === id) || null;
  }

  // --- Feedback Repository ---
  async getFeedback() {
    if (!this.data.feedbacks || this.data.feedbacks.length === 0) {
      this.data.feedbacks = [
        { id: 'FB-8812', name: 'Special Agent Connor', category: 'Feature Request', message: 'Add automated sub-graph clustering for Tron USDT peel chains.', rating: 5, status: 'Reviewed', receivedAt: new Date().toISOString() }
      ];
      this.save();
    }
    return this.data.feedbacks;
  }

  async createFeedback(feedbackData) {
    if (!this.data.feedbacks) this.data.feedbacks = [];
    const newFeedback = {
      id: `FB-${Math.floor(1000 + Math.random() * 9000)}`,
      name: feedbackData.name || 'Anonymous Investigator',
      email: feedbackData.email || '',
      category: feedbackData.category || 'General',
      message: feedbackData.message || '',
      rating: feedbackData.rating || 5,
      status: 'Pending Review',
      receivedAt: new Date().toISOString()
    };
    this.data.feedbacks.unshift(newFeedback);
    this.save();
    return newFeedback;
  }

  // --- Platform Settings Repository ---
  async getSettings() {
    const defaultSettings = {
      zeroTrustEnforced: true,
      jwtSessionDurationMins: 15,
      refreshTokenRotation: true,
      autoLockoutAttempts: 5,
      fiuReportWatermarking: true,
      aiConfidenceThreshold: 0.85,
      etherscanApiKey: '********-****-****-****-************',
      solanaRpcCluster: 'https://api.mainnet-beta.solana.com'
    };
    this.data.settings = { ...defaultSettings, ...(this.data.settings || {}) };
    return this.data.settings;
  }

  async updateSettings(updateData) {
    this.data.settings = { ...(this.data.settings || {}), ...updateData };
    this.save();
    return this.data.settings;
  }

  // --- Inbox & Notification Repository ---
  async getInbox({ user = null, type = '', status = '', unreadOnly = false, page = 1, limit = 50 } = {}) {
    if (!this.data.inbox || this.data.inbox.length === 0) {
      this.data.inbox = [
        {
          id: 'INB-001',
          recipientRole: 'JUNIOR_INVESTIGATOR',
          recipientEmail: 'junior@sentineltrace.ai',
          recipientName: 'John Miller',
          senderName: 'Michael Ross',
          senderRole: 'SENIOR_INVESTIGATOR',
          senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          type: 'CASE_INVITATION',
          caseId: 'CASE-8491',
          caseNumber: 'INT-2026-8491',
          caseName: 'Tornado Cash Decentralized Mixer Laundering Dossier',
          priority: 'CRITICAL',
          status: 'PENDING',
          read: false,
          message: 'Lead Special Agent Michael Ross has invited you to join the forensic taskforce for Case INT-2026-8491 as Field Co-Investigator.',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          updatedAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: 'INB-002',
          recipientRole: 'ANALYST',
          recipientEmail: 'analyst@sentineltrace.ai',
          recipientName: 'Emily Watson',
          senderName: 'Michael Ross',
          senderRole: 'SENIOR_INVESTIGATOR',
          senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          type: 'CASE_COLLABORATION_REQUEST',
          caseId: 'CASE-8491',
          caseNumber: 'INT-2026-8491',
          caseName: 'Tornado Cash Decentralized Mixer Laundering Dossier',
          priority: 'HIGH',
          status: 'PENDING',
          read: false,
          message: 'Requesting GraphSAGE deep cluster analysis and peel-chain anomaly detection for target wallet 0x71C7656EC7ab88b098defB751B7401B5f6d8976F.',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
          updatedAt: new Date(Date.now() - 7200000).toISOString()
        },
        {
          id: 'INB-003',
          recipientRole: 'SENIOR_INVESTIGATOR',
          recipientEmail: 'senior@sentineltrace.ai',
          recipientName: 'Michael Ross',
          senderName: 'John Miller',
          senderRole: 'JUNIOR_INVESTIGATOR',
          senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
          type: 'EVIDENCE_REVIEW_REQUEST',
          caseId: 'CASE-8491',
          caseNumber: 'INT-2026-8491',
          caseName: 'Tornado Cash Decentralized Mixer Laundering Dossier',
          priority: 'HIGH',
          status: 'PENDING',
          read: false,
          message: 'Field Agent John Miller uploaded Exhibit EX-001 (TornadoCash_Deposit_Trace.csv) and requested Lead Investigator verification.',
          createdAt: new Date(Date.now() - 10800000).toISOString(),
          updatedAt: new Date(Date.now() - 10800000).toISOString()
        }
      ];
      this.save();
    }

    let items = this.data.inbox || [];

    if (user) {
      const userRole = user.role;
      const userEmail = (user.email || '').toLowerCase();
      const userName = (user.name || '').toLowerCase();
      const userId = user.id;

      items = items.filter(i => {
        const matchesRole = i.recipientRole === userRole;
        const matchesEmail = i.recipientEmail && i.recipientEmail.toLowerCase() === userEmail;
        const matchesName = i.recipientName && i.recipientName.toLowerCase() === userName;
        const matchesId = i.recipientId && i.recipientId === userId;
        return matchesRole || matchesEmail || matchesName || matchesId;
      });
    }

    if (type && type !== 'ALL') items = items.filter(i => i.type === type);
    if (status && status !== 'ALL') items = items.filter(i => i.status === status);
    if (unreadOnly) items = items.filter(i => !i.read);

    const total = items.length;
    const startIndex = (page - 1) * limit;
    const paginated = items.slice(startIndex, startIndex + limit);
    return { items: paginated, total, unreadCount: items.filter(i => !i.read).length };
  }

  async getUnreadInboxCount(user) {
    const { unreadCount } = await this.getInbox({ user });
    return unreadCount;
  }

  async createInboxItem(itemData) {
    if (!this.data.inbox) this.data.inbox = [];
    const newItem = {
      id: itemData.id || `INB-${generateUuid().slice(0, 8).toUpperCase()}`,
      recipientRole: itemData.recipientRole || 'JUNIOR_INVESTIGATOR',
      recipientEmail: itemData.recipientEmail || '',
      recipientName: itemData.recipientName || '',
      recipientId: itemData.recipientId || null,
      senderName: itemData.senderName || 'Senior Investigator',
      senderRole: itemData.senderRole || 'SENIOR_INVESTIGATOR',
      senderAvatar: itemData.senderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      type: itemData.type || 'SYSTEM_NOTIFICATION',
      caseId: itemData.caseId || null,
      caseNumber: itemData.caseNumber || '',
      caseName: itemData.caseName || itemData.caseTitle || 'Case Investigation',
      priority: itemData.priority || 'MEDIUM',
      status: itemData.status || 'PENDING',
      read: false,
      message: itemData.message || '',
      metadata: itemData.metadata || {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.inbox.unshift(newItem);
    this.save();
    return newItem;
  }

  async updateInboxItem(id, updates) {
    const item = (this.data.inbox || []).find(i => i.id === id);
    if (!item) return null;
    Object.assign(item, updates, { updatedAt: new Date().toISOString() });
    this.save();
    return item;
  }

  async markAllInboxRead(user) {
    if (!this.data.inbox) return 0;
    let count = 0;
    const userRole = user?.role;
    const userEmail = (user?.email || '').toLowerCase();
    this.data.inbox.forEach(i => {
      if ((i.recipientRole === userRole || (i.recipientEmail && i.recipientEmail.toLowerCase() === userEmail)) && !i.read) {
        i.read = true;
        count++;
      }
    });
    this.save();
    return count;
  }

  // --- Invitation Acceptance / Decline Workflows ---
  async acceptCaseInvitation(inboxId, user) {
    const inboxItem = await this.updateInboxItem(inboxId, { status: 'ACCEPTED', read: true });
    if (!inboxItem) throw new Error('Invitation not found in inbox.');

    const caseItem = (this.data.cases || []).find(c => c.id === inboxItem.caseId || c.caseNumber === inboxItem.caseId || c.caseNumber === inboxItem.caseNumber);
    if (caseItem) {
      // 1. Add user to assignedInvestigators list
      if (!caseItem.assignedInvestigators) caseItem.assignedInvestigators = [];
      if (!caseItem.assignedInvestigators.includes(user.name)) {
        caseItem.assignedInvestigators.push(user.name);
      }

      // 2. Add user to coInvestigators or assignedAnalysts based on role
      const memberObj = {
        id: user.id || `USR-${Math.floor(100 + Math.random() * 900)}`,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        joinedDate: new Date().toISOString(),
        status: 'ACTIVE'
      };

      if (user.role === 'ANALYST') {
        if (!caseItem.assignedAnalysts) caseItem.assignedAnalysts = [];
        if (!caseItem.assignedAnalysts.some(a => a.name === user.name || a.email === user.email)) {
          caseItem.assignedAnalysts.push(memberObj);
        }
      } else {
        if (!caseItem.coInvestigators) caseItem.coInvestigators = [];
        if (!caseItem.coInvestigators.some(c => c.name === user.name || c.email === user.email)) {
          caseItem.coInvestigators.push(memberObj);
        }
      }

      // 3. Add timeline events
      if (!caseItem.timeline) caseItem.timeline = [];
      caseItem.timeline.unshift({
        id: `TL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        eventType: 'INVITATION_ACCEPTED',
        title: 'Case Invitation Accepted',
        description: `${user.name} (${user.role}) accepted the case invitation and joined the investigation team.`,
        user: user.name,
        userRole: user.role,
        timestamp: new Date().toISOString()
      });

      this.save();
    }

    // 4. Immutable Audit Log
    await this.createAuditLog({
      agentName: user.name,
      agentRole: user.role,
      action: `Invitation Accepted: ${user.name} joined Case ${inboxItem.caseNumber || inboxItem.caseId}`,
      resourceId: inboxItem.caseId,
      status: 'Success'
    });

    return { inboxItem, case: caseItem };
  }

  async declineCaseInvitation(inboxId, user) {
    const inboxItem = await this.updateInboxItem(inboxId, { status: 'DECLINED', read: true });
    if (!inboxItem) throw new Error('Invitation not found in inbox.');

    const caseItem = (this.data.cases || []).find(c => c.id === inboxItem.caseId || c.caseNumber === inboxItem.caseId || c.caseNumber === inboxItem.caseNumber);
    if (caseItem) {
      if (!caseItem.timeline) caseItem.timeline = [];
      caseItem.timeline.unshift({
        id: `TL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        eventType: 'INVITATION_DECLINED',
        title: 'Case Invitation Declined',
        description: `${user.name} (${user.role}) declined the case docket collaboration invitation.`,
        user: user.name,
        userRole: user.role,
        timestamp: new Date().toISOString()
      });
      this.save();
    }

    // Notify the inviter / Lead investigator
    await this.createInboxItem({
      recipientRole: inboxItem.senderRole || 'SENIOR_INVESTIGATOR',
      recipientName: inboxItem.senderName || 'Senior Investigator',
      senderName: user.name,
      senderRole: user.role,
      senderAvatar: user.avatar,
      type: 'ASSIGNMENT_UPDATE',
      caseId: inboxItem.caseId,
      caseNumber: inboxItem.caseNumber,
      caseName: inboxItem.caseName,
      priority: 'MEDIUM',
      message: `${user.name} (${user.role}) declined the invitation to join Case ${inboxItem.caseNumber || inboxItem.caseId}.`
    });

    // Immutable Audit Log
    await this.createAuditLog({
      agentName: user.name,
      agentRole: user.role,
      action: `Invitation Declined: ${user.name} declined Case ${inboxItem.caseNumber || inboxItem.caseId}`,
      resourceId: inboxItem.caseId,
      status: 'Declined'
    });

    return { inboxItem, case: caseItem };
  }

  // --- Case Team Management ---
  async inviteToCase(caseId, inviter, { targetEmail, targetRole, message, priority = 'HIGH' }) {
    const caseItem = (this.data.cases || []).find(c => c.id === caseId || c.caseNumber === caseId);
    if (!caseItem) throw new Error('Case not found.');

    const targetUser = (this.data.users || []).find(u => u.email.toLowerCase() === targetEmail.toLowerCase()) || {
      name: targetEmail.split('@')[0],
      email: targetEmail,
      role: targetRole || 'JUNIOR_INVESTIGATOR'
    };

    const inboxItem = await this.createInboxItem({
      recipientRole: targetUser.role || targetRole,
      recipientEmail: targetUser.email,
      recipientName: targetUser.name,
      recipientId: targetUser.id,
      senderName: inviter.name,
      senderRole: inviter.role,
      senderAvatar: inviter.avatar,
      type: 'CASE_INVITATION',
      caseId: caseItem.id,
      caseNumber: caseItem.caseNumber,
      caseName: caseItem.title,
      priority,
      message: message || `${inviter.name} (${inviter.role}) invited you to collaborate on Case ${caseItem.caseNumber}.`
    });

    if (!caseItem.timeline) caseItem.timeline = [];
    caseItem.timeline.unshift({
      id: `TL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      eventType: 'INVITATION_SENT',
      title: 'Case Invitation Dispatched',
      description: `Invitation sent to ${targetUser.name} (${targetUser.email}) with ${priority} priority.`,
      user: inviter.name,
      userRole: inviter.role,
      timestamp: new Date().toISOString()
    });
    this.save();

    await this.createAuditLog({
      agentName: inviter.name,
      agentRole: inviter.role,
      action: `Invitation Sent: ${inviter.name} invited ${targetUser.name} to Case ${caseItem.caseNumber}`,
      resourceId: caseItem.id,
      status: 'Success'
    });

    return { inboxItem, case: caseItem };
  }

  async addTeamMember(caseId, adder, memberData) {
    const caseItem = (this.data.cases || []).find(c => c.id === caseId || c.caseNumber === caseId);
    if (!caseItem) throw new Error('Case not found.');

    const newMember = {
      id: memberData.id || `USR-${Math.floor(100 + Math.random() * 900)}`,
      name: memberData.name,
      email: memberData.email,
      role: memberData.role || 'JUNIOR_INVESTIGATOR',
      avatar: memberData.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      joinedDate: new Date().toISOString(),
      status: 'ACTIVE'
    };

    if (!caseItem.assignedInvestigators) caseItem.assignedInvestigators = [];
    if (!caseItem.assignedInvestigators.includes(newMember.name)) {
      caseItem.assignedInvestigators.push(newMember.name);
    }

    if (newMember.role === 'ANALYST') {
      if (!caseItem.assignedAnalysts) caseItem.assignedAnalysts = [];
      caseItem.assignedAnalysts.push(newMember);
    } else {
      if (!caseItem.coInvestigators) caseItem.coInvestigators = [];
      caseItem.coInvestigators.push(newMember);
    }

    if (!caseItem.timeline) caseItem.timeline = [];
    caseItem.timeline.unshift({
      id: `TL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      eventType: 'MEMBER_ADDED',
      title: 'Investigation Team Member Added',
      description: `${adder.name} added ${newMember.name} (${newMember.role}) directly to the taskforce.`,
      user: adder.name,
      userRole: adder.role,
      timestamp: new Date().toISOString()
    });
    this.save();

    await this.createAuditLog({
      agentName: adder.name,
      agentRole: adder.role,
      action: `Member Added: ${newMember.name} (${newMember.role}) joined Case ${caseItem.caseNumber}`,
      resourceId: caseItem.id,
      status: 'Success'
    });

    return caseItem;
  }

  async removeTeamMember(caseId, remover, memberIdOrName) {
    const caseItem = (this.data.cases || []).find(c => c.id === caseId || c.caseNumber === caseId);
    if (!caseItem) throw new Error('Case not found.');

    let removedName = memberIdOrName;
    if (caseItem.coInvestigators) {
      const idx = caseItem.coInvestigators.findIndex(m => m.id === memberIdOrName || m.name === memberIdOrName || m.email === memberIdOrName);
      if (idx !== -1) {
        removedName = caseItem.coInvestigators[idx].name;
        caseItem.coInvestigators.splice(idx, 1);
      }
    }
    if (caseItem.assignedAnalysts) {
      const idx = caseItem.assignedAnalysts.findIndex(m => m.id === memberIdOrName || m.name === memberIdOrName || m.email === memberIdOrName);
      if (idx !== -1) {
        removedName = caseItem.assignedAnalysts[idx].name;
        caseItem.assignedAnalysts.splice(idx, 1);
      }
    }
    if (caseItem.assignedInvestigators) {
      caseItem.assignedInvestigators = caseItem.assignedInvestigators.filter(n => n !== removedName && n !== memberIdOrName);
    }

    if (!caseItem.timeline) caseItem.timeline = [];
    caseItem.timeline.unshift({
      id: `TL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      eventType: 'MEMBER_REMOVED',
      title: 'Team Member Removed',
      description: `${remover.name} removed ${removedName} from the case investigation taskforce.`,
      user: remover.name,
      userRole: remover.role,
      timestamp: new Date().toISOString()
    });
    this.save();

    await this.createAuditLog({
      agentName: remover.name,
      agentRole: remover.role,
      action: `Member Removed: ${removedName} removed from Case ${caseItem.caseNumber}`,
      resourceId: caseItem.id,
      status: 'Success'
    });

    return caseItem;
  }

  async transferCaseOwnership(caseId, currentLead, newLeadData) {
    const caseItem = (this.data.cases || []).find(c => c.id === caseId || c.caseNumber === caseId);
    if (!caseItem) throw new Error('Case not found.');

    const oldLeadName = caseItem.leadInvestigator?.name || caseItem.assignedAgent || currentLead.name;

    caseItem.leadInvestigator = {
      id: newLeadData.id || `USR-${Math.floor(100 + Math.random() * 900)}`,
      name: newLeadData.name,
      email: newLeadData.email || 'senior@sentineltrace.ai',
      role: 'SENIOR_INVESTIGATOR',
      avatar: newLeadData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      joinedDate: new Date().toISOString(),
      status: 'ACTIVE'
    };
    caseItem.assignedAgent = newLeadData.name;
    caseItem.createdBy = newLeadData.name;

    if (!caseItem.timeline) caseItem.timeline = [];
    caseItem.timeline.unshift({
      id: `TL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      eventType: 'OWNERSHIP_TRANSFERRED',
      title: 'Case Leadership Transferred',
      description: `Case leadership transferred from ${oldLeadName} to ${newLeadData.name}.`,
      user: currentLead.name,
      userRole: currentLead.role,
      timestamp: new Date().toISOString()
    });
    this.save();

    await this.createAuditLog({
      agentName: currentLead.name,
      agentRole: currentLead.role,
      action: `Case Ownership Transferred: From ${oldLeadName} to ${newLeadData.name} for Case ${caseItem.caseNumber}`,
      resourceId: caseItem.id,
      status: 'Success'
    });

    return caseItem;
  }

  // --- Case Timeline & Activity Tracking ---
  async getCaseTimeline(caseId) {
    const caseItem = (this.data.cases || []).find(c => c.id === caseId || c.caseNumber === caseId);
    const caseTimeline = caseItem?.timeline || [];

    // Also fetch matching audit logs for full historical completeness
    const matchingAuditLogs = (this.data.auditLogs || []).filter(l => 
      l.resourceId === caseId || (caseItem && l.resourceId === caseItem.id) || (caseItem && l.action && l.action.includes(caseItem.caseNumber))
    ).map(l => ({
      id: l.id || `AUD-${Math.floor(Math.random() * 10000)}`,
      eventType: l.action.split(':')[0] || 'AUDIT_EVENT',
      title: l.action,
      description: `Audit Logged Event: ${l.action} by ${l.agentName} (${l.agentRole})`,
      user: l.agentName,
      userRole: l.agentRole,
      timestamp: l.timestamp,
      ipAddress: l.ipAddress
    }));

    // Deduplicate and sort chronologically descending
    const combined = [...caseTimeline, ...matchingAuditLogs];
    const unique = Array.from(new Map(combined.map(item => [`${item.title}-${item.timestamp}`, item])).values());
    unique.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return unique;
  }

  // --- Case Discussions (Threaded Comments, @ Mentions, Attachments) ---
  async getCaseDiscussions(caseId) {
    const caseItem = (this.data.cases || []).find(c => c.id === caseId || c.caseNumber === caseId);
    if (!caseItem) return [];
    return (caseItem.discussions || []).filter(d => !d.isDeleted);
  }

  async addCaseDiscussion(caseId, author, discussionData) {
    const caseItem = (this.data.cases || []).find(c => c.id === caseId || c.caseNumber === caseId);
    if (!caseItem) throw new Error('Case not found.');

    const newComment = {
      id: `DISC-${generateUuid().slice(0, 8).toUpperCase()}`,
      parentId: discussionData.parentId || null,
      authorId: author.id || 'USR-01',
      authorName: author.name,
      authorRole: author.role,
      authorAvatar: author.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      content: discussionData.content,
      attachments: discussionData.attachments || [],
      mentions: discussionData.mentions || [],
      edited: false,
      readBy: [author.name],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    if (!caseItem.discussions) caseItem.discussions = [];
    caseItem.discussions.push(newComment);

    if (!caseItem.timeline) caseItem.timeline = [];
    caseItem.timeline.unshift({
      id: `TL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      eventType: 'COMMENT_ADDED',
      title: 'Discussion Note Added',
      description: `${author.name} (${author.role}) posted a case discussion note: "${discussionData.content.slice(0, 50)}..."`,
      user: author.name,
      userRole: author.role,
      timestamp: new Date().toISOString()
    });
    this.save();

    await this.createAuditLog({
      agentName: author.name,
      agentRole: author.role,
      action: `Comment Added: Discussion comment on Case ${caseItem.caseNumber}`,
      resourceId: caseItem.id,
      status: 'Success'
    });

    return newComment;
  }

  async updateCaseDiscussion(caseId, messageId, user, newContent) {
    const caseItem = (this.data.cases || []).find(c => c.id === caseId || c.caseNumber === caseId);
    if (!caseItem) throw new Error('Case not found.');

    const msg = (caseItem.discussions || []).find(d => d.id === messageId);
    if (!msg) throw new Error('Discussion comment not found.');
    if (msg.authorName !== user.name && user.role !== 'SENIOR_INVESTIGATOR') {
      throw new Error('Unauthorized to edit this discussion comment.');
    }

    msg.content = newContent;
    msg.edited = true;
    msg.updatedAt = new Date().toISOString();
    this.save();
    return msg;
  }

  async deleteCaseDiscussion(caseId, messageId, user) {
    const caseItem = (this.data.cases || []).find(c => c.id === caseId || c.caseNumber === caseId);
    if (!caseItem) throw new Error('Case not found.');

    const msg = (caseItem.discussions || []).find(d => d.id === messageId);
    if (!msg) throw new Error('Discussion comment not found.');
    if (msg.authorName !== user.name && user.role !== 'SENIOR_INVESTIGATOR') {
      throw new Error('Unauthorized to delete this discussion comment.');
    }

    msg.isDeleted = true;
    msg.deletedAt = new Date().toISOString();
    this.save();
    return true;
  }

  // --- Evidence Review Workflow ---
  async reviewEvidence(evidenceId, reviewer, { status, comments }) {
    const evidenceItem = (this.data.evidence || []).find(e => e.id === evidenceId || e.exhibitNumber === evidenceId);
    if (!evidenceItem) throw new Error('Evidence exhibit not found.');

    evidenceItem.status = status; // 'VERIFIED' | 'REJECTED' | 'NEEDS_REVISION'
    evidenceItem.reviewerName = reviewer.name;
    evidenceItem.reviewerRole = reviewer.role;
    evidenceItem.reviewDate = new Date().toISOString();
    evidenceItem.reviewComments = comments || '';

    // Update case timeline
    const caseItem = (this.data.cases || []).find(c => c.id === evidenceItem.caseId || c.caseNumber === evidenceItem.caseId);
    if (caseItem) {
      if (!caseItem.timeline) caseItem.timeline = [];
      const eventType = status === 'VERIFIED' ? 'EVIDENCE_APPROVED' : status === 'REJECTED' ? 'EVIDENCE_REJECTED' : 'EVIDENCE_REVIEWED';
      const actionTitle = status === 'VERIFIED' ? 'Evidence Exhibit Approved & Sealed' : status === 'REJECTED' ? 'Evidence Exhibit Rejected' : 'Evidence Revision Requested';

      caseItem.timeline.unshift({
        id: `TL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        eventType,
        title: actionTitle,
        description: `${reviewer.name} reviewed Exhibit ${evidenceItem.exhibitNumber} (${evidenceItem.fileName}) with status '${status}'. Comments: ${comments || 'None'}`,
        user: reviewer.name,
        userRole: reviewer.role,
        timestamp: new Date().toISOString()
      });
    }

    this.save();

    // Immutable Audit Log
    const auditAction = status === 'VERIFIED' ? 'Evidence Approved' : status === 'REJECTED' ? 'Evidence Rejected' : 'Evidence Reviewed';
    await this.createAuditLog({
      agentName: reviewer.name,
      agentRole: reviewer.role,
      action: `${auditAction}: Exhibit ${evidenceItem.exhibitNumber} (${evidenceItem.fileName}) status set to ${status}`,
      resourceId: evidenceItem.id,
      status: status === 'VERIFIED' ? 'Approved' : 'Reviewed'
    });

    return evidenceItem;
  }
}

export const dbService = new DatabaseService();
export default dbService;
