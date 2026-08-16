/**
 * SentinelTrace AI - Centralized Role-Based Access Control (RBAC) System
 * Standardized uppercase roles: ADMIN, SENIOR_INVESTIGATOR, JUNIOR_INVESTIGATOR, ANALYST
 */

export const ROLES = {
  ADMIN: 'ADMIN',
  SENIOR_INVESTIGATOR: 'SENIOR_INVESTIGATOR',
  JUNIOR_INVESTIGATOR: 'JUNIOR_INVESTIGATOR',
  ANALYST: 'ANALYST'
};

export const ROLE_DEFAULT_ROUTES = {
  ADMIN: '/admin/dashboard',
  SENIOR_INVESTIGATOR: '/investigator/dashboard',
  JUNIOR_INVESTIGATOR: '/field/dashboard',
  ANALYST: '/analytics/dashboard'
};

export function normalizeRole(role) {
  if (!role) return ROLES.JUNIOR_INVESTIGATOR;
  const upper = String(role).toUpperCase().trim();
  if (upper.includes('ADMIN')) return ROLES.ADMIN;
  if (upper.includes('SENIOR')) return ROLES.SENIOR_INVESTIGATOR;
  if (upper.includes('JUNIOR') || upper.includes('INVESTIGATOR')) return ROLES.JUNIOR_INVESTIGATOR;
  if (upper.includes('ANALYST')) return ROLES.ANALYST;
  return ROLES[upper] || ROLES.JUNIOR_INVESTIGATOR;
}

export function getDefaultRouteForRole(role) {
  const norm = normalizeRole(role);
  return ROLE_DEFAULT_ROUTES[norm] || '/investigator/dashboard';
}

export const PERMISSIONS = {
  // Dashboards
  DASHBOARD_ADMIN: 'dashboard:admin',
  DASHBOARD_INVESTIGATOR: 'dashboard:investigator',
  DASHBOARD_FIELD: 'dashboard:field',
  DASHBOARD_ANALYTICS: 'dashboard:analytics',

  // Platform & User Management
  USER_MANAGEMENT: 'user:management',
  ROLE_MANAGEMENT: 'role:management',
  ACCESS_CONTROL: 'access:control',
  SYSTEM_SETTINGS: 'system:settings',
  AUDIT_LOGS: 'audit:logs',
  INVESTIGATOR_ANALYTICS: 'investigator:analytics',
  PLATFORM_MONITORING: 'platform:monitoring',

  // Investigation Forensics
  BLOCKCHAIN_EXPLORER: 'blockchain:explorer',
  WALLET_INVESTIGATION: 'wallet:investigation',
  TRANSACTION_EXPLORER: 'transaction:explorer',
  GRAPH_ANALYSIS: 'graph:analysis',
  RISK_SCORING: 'risk:scoring',
  AI_DETECTION: 'ai:detection',
  CASES_VIEW: 'cases:view',
  CASES_ASSIGNED: 'cases:assigned',
  CASES_CREATE: 'cases:create',
  CASES_EDIT: 'cases:edit',
  CASES_CLOSE: 'cases:close',
  EVIDENCE_VAULT: 'evidence:vault',
  EVIDENCE_UPLOAD: 'evidence:upload',
  EVIDENCE_DELETE: 'evidence:delete',
  REPORTS: 'reports',
  TIMELINE: 'timeline',
  FEEDBACK: 'feedback',
  PROFILE: 'profile',
  INBOX: 'inbox'
};

export const ROLE_PERMISSIONS = {
  ADMIN: [
    PERMISSIONS.DASHBOARD_ADMIN,
    PERMISSIONS.USER_MANAGEMENT,
    PERMISSIONS.ROLE_MANAGEMENT,
    PERMISSIONS.ACCESS_CONTROL,
    PERMISSIONS.SYSTEM_SETTINGS,
    PERMISSIONS.AUDIT_LOGS,
    PERMISSIONS.INVESTIGATOR_ANALYTICS,
    PERMISSIONS.PLATFORM_MONITORING,
    PERMISSIONS.PROFILE
  ],

  SENIOR_INVESTIGATOR: [
    PERMISSIONS.DASHBOARD_INVESTIGATOR,
    PERMISSIONS.BLOCKCHAIN_EXPLORER,
    PERMISSIONS.WALLET_INVESTIGATION,
    PERMISSIONS.TRANSACTION_EXPLORER,
    PERMISSIONS.GRAPH_ANALYSIS,
    PERMISSIONS.RISK_SCORING,
    PERMISSIONS.AI_DETECTION,
    PERMISSIONS.CASES_VIEW,
    PERMISSIONS.CASES_CREATE,
    PERMISSIONS.CASES_EDIT,
    PERMISSIONS.CASES_CLOSE,
    PERMISSIONS.EVIDENCE_VAULT,
    PERMISSIONS.EVIDENCE_UPLOAD,
    PERMISSIONS.EVIDENCE_DELETE,
    PERMISSIONS.REPORTS,
    PERMISSIONS.TIMELINE,
    PERMISSIONS.FEEDBACK,
    PERMISSIONS.PROFILE,
    PERMISSIONS.INBOX
  ],

  JUNIOR_INVESTIGATOR: [
    PERMISSIONS.DASHBOARD_FIELD,
    PERMISSIONS.WALLET_INVESTIGATION,
    PERMISSIONS.BLOCKCHAIN_EXPLORER,
    PERMISSIONS.TRANSACTION_EXPLORER,
    PERMISSIONS.CASES_VIEW,
    PERMISSIONS.CASES_ASSIGNED,
    PERMISSIONS.EVIDENCE_VAULT,
    PERMISSIONS.EVIDENCE_UPLOAD,
    PERMISSIONS.TIMELINE,
    PERMISSIONS.PROFILE,
    PERMISSIONS.FEEDBACK,
    PERMISSIONS.INBOX
  ],

  ANALYST: [
    PERMISSIONS.DASHBOARD_ANALYTICS,
    PERMISSIONS.BLOCKCHAIN_EXPLORER,
    PERMISSIONS.GRAPH_ANALYSIS,
    PERMISSIONS.RISK_SCORING,
    PERMISSIONS.AI_DETECTION,
    PERMISSIONS.REPORTS,
    PERMISSIONS.INVESTIGATOR_ANALYTICS,
    PERMISSIONS.PROFILE,
    PERMISSIONS.FEEDBACK,
    PERMISSIONS.INBOX
  ]
};

export function getRolePermissions(role) {
  const normalized = normalizeRole(role);
  return ROLE_PERMISSIONS[normalized] || [];
}

/**
 * Route & Module Authorization Mapping
 * Declares exactly which roles are allowed on every route.
 */
export const VIEW_ALLOWED_ROLES = {
  // Dashboards
  'dashboard': [ROLES.ADMIN, ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR, ROLES.ANALYST],
  '/admin/dashboard': [ROLES.ADMIN],
  'admin/dashboard': [ROLES.ADMIN],
  'admin-dashboard': [ROLES.ADMIN],
  '/investigator/dashboard': [ROLES.SENIOR_INVESTIGATOR],
  'investigator/dashboard': [ROLES.SENIOR_INVESTIGATOR],
  'investigator-dashboard': [ROLES.SENIOR_INVESTIGATOR],
  '/field/dashboard': [ROLES.JUNIOR_INVESTIGATOR],
  'field/dashboard': [ROLES.JUNIOR_INVESTIGATOR],
  'field-dashboard': [ROLES.JUNIOR_INVESTIGATOR],
  '/analytics/dashboard': [ROLES.ANALYST],
  'analytics/dashboard': [ROLES.ANALYST],
  'analytics-dashboard': [ROLES.ANALYST],

  // Investigation Inbox
  'inbox': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR, ROLES.ANALYST],
  '/inbox': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR, ROLES.ANALYST],

  // Platform & Administration
  'management': [ROLES.ADMIN],
  '/management': [ROLES.ADMIN],
  'settings': [ROLES.ADMIN],
  '/settings': [ROLES.ADMIN],
  'audit': [ROLES.ADMIN],
  '/audit': [ROLES.ADMIN],
  'monitor': [ROLES.ADMIN],
  '/monitor': [ROLES.ADMIN],
  'analytics': [ROLES.ADMIN, ROLES.ANALYST],
  '/analytics': [ROLES.ADMIN, ROLES.ANALYST],

  // Investigation Forensics
  'explorer': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR, ROLES.ANALYST],
  '/explorer': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR, ROLES.ANALYST],
  'wallet': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],
  '/wallet': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],
  'transaction': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],
  '/transaction': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],
  'timeline': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],
  '/timeline': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],
  'cases': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],
  '/cases': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],
  'evidence': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],
  '/evidence': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR],

  // Intelligence & Graph
  'graph': [ROLES.SENIOR_INVESTIGATOR, ROLES.ANALYST],
  '/graph': [ROLES.SENIOR_INVESTIGATOR, ROLES.ANALYST],
  'risk': [ROLES.SENIOR_INVESTIGATOR, ROLES.ANALYST],
  '/risk': [ROLES.SENIOR_INVESTIGATOR, ROLES.ANALYST],
  'ai': [ROLES.SENIOR_INVESTIGATOR, ROLES.ANALYST],
  '/ai': [ROLES.SENIOR_INVESTIGATOR, ROLES.ANALYST],
  'reports': [ROLES.SENIOR_INVESTIGATOR, ROLES.ANALYST],
  '/reports': [ROLES.SENIOR_INVESTIGATOR, ROLES.ANALYST],

  // Common Profile & Feedback
  'profile': [ROLES.ADMIN, ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR, ROLES.ANALYST],
  '/profile': [ROLES.ADMIN, ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR, ROLES.ANALYST],
  'feedback': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR, ROLES.ANALYST],
  '/feedback': [ROLES.SENIOR_INVESTIGATOR, ROLES.JUNIOR_INVESTIGATOR, ROLES.ANALYST]
};

export function canAccessView(user, viewId) {
  if (!user) return false;
  const role = normalizeRole(user.role);
  
  const rawKey = String(viewId || '').trim();
  const withoutSlash = rawKey.startsWith('/') ? rawKey.slice(1) : rawKey;
  const withSlash = rawKey.startsWith('/') ? rawKey : `/${rawKey}`;

  // Generic 'dashboard' request maps to the role's default dashboard, which is always allowed
  if (rawKey === 'dashboard' || withoutSlash === 'dashboard') {
    return true;
  }

  const allowedRoles = VIEW_ALLOWED_ROLES[rawKey] || VIEW_ALLOWED_ROLES[withoutSlash] || VIEW_ALLOWED_ROLES[withSlash];
  if (!allowedRoles) {
    return false;
  }

  return allowedRoles.includes(role);
}

export const ROLE_INFO = {
  ADMIN: {
    name: 'Administrator',
    roleKey: 'ADMIN',
    badge: 'Tier-1 Platform Security Clearance',
    badgeColor: 'bg-cyan-950 text-cyan-300 border-cyan-800',
    description: 'System Administration, Identity Provisioning, Active Sessions, and Platform Telemetry only.',
    isInvestigative: false
  },
  SENIOR_INVESTIGATOR: {
    name: 'Senior Investigator',
    roleKey: 'SENIOR_INVESTIGATOR',
    badge: 'Tier-3 Lead Investigative Clearance',
    badgeColor: 'bg-emerald-950 text-emerald-300 border-emerald-800',
    description: 'Lead Case Investigator. Full authority over multi-chain analysis, evidence, cases, and reports.',
    isInvestigative: true
  },
  JUNIOR_INVESTIGATOR: {
    name: 'Junior Investigator',
    roleKey: 'JUNIOR_INVESTIGATOR',
    badge: 'Tier-2 Field Forensics Clearance',
    badgeColor: 'bg-blue-950 text-blue-300 border-blue-800',
    description: 'Field Case Investigator. Inspects transactions, assigned cases, and uploads evidence.',
    isInvestigative: true
  },
  ANALYST: {
    name: 'Intelligence Analyst',
    roleKey: 'ANALYST',
    badge: 'Tier-2 Threat Intel Clearance',
    badgeColor: 'bg-purple-950 text-purple-300 border-purple-800',
    description: 'Threat & Graph Intelligence Analyst. High-dimensional graph analysis and threat reporting.',
    isInvestigative: true
  }
};
