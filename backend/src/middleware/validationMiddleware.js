import { z } from 'zod';
import { errorResponse } from '../utils/apiResponse.js';

/**
 * SentinelTrace AI - Request Validation Middleware Generator
 * Uses Zod schemas to validate request body, query, and params.
 */

export function validateRequest({ bodySchema, querySchema, paramsSchema }) {
  return (req, res, next) => {
    try {
      if (bodySchema) {
        req.body = bodySchema.parse(req.body);
      }
      if (querySchema) {
        req.query = querySchema.parse(req.query);
      }
      if (paramsSchema) {
        req.params = paramsSchema.parse(req.params);
      }
      next();
    } catch (err) {
      if (err instanceof z.ZodError) {
        const issues = err.issues.map(i => ({
          field: i.path.join('.'),
          message: i.message
        }));
        return errorResponse(res, 'Request validation failed.', 400, 'ERR_VALIDATION_FAILED', issues);
      }
      return errorResponse(res, 'Invalid request structure.', 400, 'ERR_INVALID_REQUEST');
    }
  };
}

// Common Validation Schemas
export const schemas = {
  login: z.object({
    email: z.string().optional(),
    identity: z.string().optional(),
    employeeId: z.string().optional(),
    password: z.string().min(1, 'Password is required')
  }),

  createCase: z.object({
    title: z.string().min(3, 'Case title must be at least 3 characters'),
    targetAddress: z.string().min(5, 'Target wallet address is required'),
    riskLevel: z.string().default('HIGH'),
    description: z.string().optional(),
    illicitVolumeUSD: z.number().optional(),
    assignedAgent: z.string().optional(),
    assignedInvestigators: z.array(z.string()).optional(),
    evidenceFiles: z.array(z.object({
      fileName: z.string(),
      fileContent: z.string().optional(),
      fileSize: z.string().optional(),
      mimeType: z.string().optional()
    })).optional()
  }),

  uploadEvidence: z.object({
    caseId: z.string().min(1, 'Associated Case ID is required'),
    fileName: z.string().min(1, 'Evidence file name is required'),
    fileContent: z.string().optional(),
    fileSize: z.string().optional()
  })
};

export default {
  validateRequest,
  schemas
};
