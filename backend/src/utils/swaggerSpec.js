/**
 * SentinelTrace AI - OpenAPI 3.0 Specification Documentation
 * Complete metadata description for government FIU and law enforcement integration.
 */

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'SentinelTrace AI - Cryptocurrency Crime Forensics API',
    version: '2.6.4',
    description: 'Enterprise REST & WebSocket API for multi-chain financial intelligence, AI peel-chain detection, court evidence vault, and zero-trust IAM governance.',
    contact: {
      name: 'Federal Cyber Command & EU-FIU Cyber Forensics Team',
      email: 'security@sentineltrace.ai'
    }
  },
  servers: [
    {
      url: '/api/v1',
      description: 'SentinelTrace Production Core API Gateway v1'
    }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Standard Bearer JWT session token issued by /api/v1/auth/login'
      }
    }
  },
  paths: {
    '/auth/login': {
      post: {
        summary: 'Authenticate Investigator Credentials',
        description: 'Verifies investigator email/employeeId, password, and issues access & refresh tokens.',
        responses: { '200': { description: 'Authenticated successfully with role permissions and JWT.' } }
      }
    },
    '/auth/refresh': {
      post: {
        summary: 'Rotate Refresh Token',
        description: 'Consumes the active refresh token and generates a new token pair.'
      }
    },
    '/dashboard/stats': {
      get: {
        summary: 'Get Executive Cybercrime KPI Telemetry',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Returns 8 high-level KPI metrics & risk distribution.' } }
      }
    },
    '/cases': {
      get: {
        summary: 'List Forensic Case Files',
        security: [{ BearerAuth: [] }]
      },
      post: {
        summary: 'Create New Case Docket',
        security: [{ BearerAuth: [] }]
      }
    },
    '/evidence': {
      get: {
        summary: 'Query Evidence Exhibits Vault',
        security: [{ BearerAuth: [] }]
      },
      post: {
        summary: 'Upload Evidence with Automated SHA-256 Digest',
        security: [{ BearerAuth: [] }]
      }
    },
    '/graph': {
      get: {
        summary: 'Query Multi-Chain Topology Graph',
        security: [{ BearerAuth: [] }]
      }
    },
    '/ai/anomalies': {
      get: {
        summary: 'Run GraphSAGE GNN & SHAP XAI Analysis',
        security: [{ BearerAuth: [] }]
      }
    },
    '/investigator': {
      get: {
        summary: 'Admin: List Agency Users and Security Roles',
        security: [{ BearerAuth: [] }]
      },
      post: {
        summary: 'Admin: Provision New Investigator Identity',
        security: [{ BearerAuth: [] }]
      }
    }
  }
};

export default swaggerSpec;
