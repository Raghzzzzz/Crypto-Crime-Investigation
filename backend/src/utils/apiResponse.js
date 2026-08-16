/**
 * SentinelTrace AI - Standardized API Response & Envelope Engine
 * Ensures uniform JSON payloads across all REST endpoints.
 */

export function successResponse(res, data = null, message = 'Operation Completed Successfully', statusCode = 200, meta = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta
    }
  });
}

export function paginatedResponse(res, items = [], total = 0, page = 1, limit = 10, message = 'Data Retrieved Successfully') {
  const totalPages = Math.ceil(total / (limit || 10)) || 1;
  return res.status(200).json({
    success: true,
    message,
    data: items,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total: parseInt(total, 10),
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    },
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}

export function errorResponse(res, message = 'Internal Server Error', statusCode = 500, errorCode = 'ERR_INTERNAL', details = null) {
  return res.status(statusCode).json({
    success: false,
    error: message,
    errorCode,
    details,
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}

export default {
  successResponse,
  paginatedResponse,
  errorResponse
};
