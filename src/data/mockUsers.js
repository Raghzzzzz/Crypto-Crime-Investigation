export const mockUsers = [
  {
    id: 'USR-001',
    employeeId: 'ADM-001',
    badgeNumber: 'INT-4581',
    name: 'Sarah Connor',
    email: 'admin@sentineltrace.ai',
    alternateEmails: ['admin@sentineltrace.ai'],
    password: 'Password@123',
    role: 'ADMIN',
    department: 'Federal Cyber Command (FCC)',
    agency: 'INTERPOL',
    country: 'USA',
    title: 'Lead Administrator & Cyber Architect',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    permissions: [
      'VIEW_DASHBOARD', 'VIEW_EXPLORER', 'VIEW_WALLET', 'VIEW_TRANSACTION', 
      'VIEW_GRAPH', 'VIEW_RISK', 'VIEW_AI', 'VIEW_MONITOR', 'VIEW_CASES', 
      'VIEW_EVIDENCE', 'VIEW_AUDIT', 'VIEW_REPORTS', 'VIEW_SETTINGS', 
      'MANAGE_USERS', 'MANAGE_INVESTIGATORS', 'MANAGE_API_KEYS', 'SYSTEM_LOGS', 
      'DATABASE_MONITORING', 'CREATE_USERS', 'DELETE_USERS', 'ASSIGN_ROLES', 'RESET_PASSWORDS'
    ]
  },
  {
    id: 'USR-002',
    employeeId: 'LID-103',
    badgeNumber: 'INT-8821',
    name: 'Michael Ross',
    email: 'senior@sentineltrace.ai',
    alternateEmails: ['investigator@interpol.int', 'senior@sentineltrace.ai'],
    password: 'Password@123',
    role: 'SENIOR_INVESTIGATOR',
    department: 'Financial Intelligence Unit (FIU-04)',
    agency: 'EU-FIU',
    country: 'France',
    title: 'Senior Special Agent',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    permissions: [
      'VIEW_DASHBOARD', 'VIEW_EXPLORER', 'VIEW_WALLET', 'VIEW_TRANSACTION', 
      'VIEW_GRAPH', 'VIEW_RISK', 'VIEW_AI', 'VIEW_CASES', 'VIEW_EVIDENCE', 
      'VIEW_REPORTS', 'VIEW_AUDIT', 'CREATE_CASES', 'ASSIGN_CASES', 
      'APPROVE_REPORTS', 'FREEZE_INVESTIGATION', 'EXPORT_EVIDENCE'
    ]
  },
  {
    id: 'USR-003',
    employeeId: 'INV-216',
    badgeNumber: 'INT-3304',
    name: 'John Miller',
    email: 'junior@sentineltrace.ai',
    alternateEmails: ['agent@sentineltrace.ai', 'junior@sentineltrace.ai'],
    password: 'Password@123',
    role: 'JUNIOR_INVESTIGATOR',
    department: 'Cyber Forensics Unit',
    agency: 'FBI Cyber',
    country: 'USA',
    title: 'Junior Field Investigator',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    permissions: [
      'VIEW_DASHBOARD', 'VIEW_EXPLORER', 'VIEW_WALLET', 'VIEW_TRANSACTION', 
      'VIEW_GRAPH', 'VIEW_CASES', 'CREATE_CASE_NOTES', 'UPLOAD_EVIDENCE', 'VIEW_REPORTS'
    ]
  },
  {
    id: 'USR-004',
    employeeId: 'ANA-085',
    badgeNumber: 'INT-1190',
    name: 'Emily Watson',
    email: 'analyst@sentineltrace.ai',
    alternateEmails: ['analyst@sentineltrace.ai'],
    password: 'Password@123',
    role: 'ANALYST',
    department: 'AI Threat Intelligence Lab',
    agency: 'BKA Cyber',
    country: 'Germany',
    title: 'Threat Intelligence Analyst',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    permissions: [
      'VIEW_DASHBOARD', 'VIEW_EXPLORER', 'VIEW_TRANSACTION', 'VIEW_GRAPH', 
      'VIEW_RISK', 'VIEW_AI'
    ]
  }
];

export default mockUsers;
