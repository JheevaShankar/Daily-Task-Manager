/**
 * Enhanced Error Code Constants
 * Provides standardized error codes for API responses
 */

const ErrorCodes = {
  // Authentication & Authorization (1000-1999)
  INVALID_CREDENTIALS: 'AUTH_1001',
  TOKEN_EXPIRED: 'AUTH_1002',
  TOKEN_INVALID: 'AUTH_1003',
  UNAUTHORIZED: 'AUTH_1004',
  FORBIDDEN: 'AUTH_1005',
  EMAIL_ALREADY_EXISTS: 'AUTH_1006',
  
  // Validation Errors (2000-2999)
  VALIDATION_ERROR: 'VAL_2001',
  INVALID_INPUT: 'VAL_2002',
  MISSING_REQUIRED_FIELD: 'VAL_2003',
  INVALID_DATE_FORMAT: 'VAL_2004',
  INVALID_ENUM_VALUE: 'VAL_2005',
  
  // Resource Errors (3000-3999)
  RESOURCE_NOT_FOUND: 'RES_3001',
  TASK_NOT_FOUND: 'RES_3002',
  USER_NOT_FOUND: 'RES_3003',
  DUPLICATE_RESOURCE: 'RES_3004',
  
  // Database Errors (4000-4999)
  DATABASE_ERROR: 'DB_4001',
  CONNECTION_FAILED: 'DB_4002',
  QUERY_FAILED: 'DB_4003',
  
  // External Service Errors (5000-5999)
  EMAIL_SERVICE_ERROR: 'EXT_5001',
  FILE_UPLOAD_ERROR: 'EXT_5002',
  EXPORT_ERROR: 'EXT_5003',
  
  // Rate Limiting & Performance (6000-6999)
  RATE_LIMIT_EXCEEDED: 'PERF_6001',
  REQUEST_TIMEOUT: 'PERF_6002',
  PAYLOAD_TOO_LARGE: 'PERF_6003',
  
  // Server Errors (9000-9999)
  INTERNAL_SERVER_ERROR: 'SRV_9001',
  SERVICE_UNAVAILABLE: 'SRV_9002',
  MAINTENANCE_MODE: 'SRV_9003',
};

/**
 * Custom API Error Class
 */
class APIError extends Error {
  constructor(message, statusCode = 500, errorCode = ErrorCodes.INTERNAL_SERVER_ERROR, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Predefined error factory functions
 */
const createError = {
  notFound: (resource = 'Resource') => 
    new APIError(`${resource} not found`, 404, ErrorCodes.RESOURCE_NOT_FOUND),
  
  unauthorized: (message = 'Unauthorized access') => 
    new APIError(message, 401, ErrorCodes.UNAUTHORIZED),
  
  forbidden: (message = 'Access forbidden') => 
    new APIError(message, 403, ErrorCodes.FORBIDDEN),
  
  validation: (message = 'Validation failed', details = null) => 
    new APIError(message, 400, ErrorCodes.VALIDATION_ERROR, details),
  
  invalidCredentials: () => 
    new APIError('Invalid email or password', 401, ErrorCodes.INVALID_CREDENTIALS),
  
  tokenExpired: () => 
    new APIError('Token has expired', 401, ErrorCodes.TOKEN_EXPIRED),
  
  rateLimitExceeded: () => 
    new APIError('Too many requests, please try again later', 429, ErrorCodes.RATE_LIMIT_EXCEEDED),
  
  databaseError: (message = 'Database operation failed') => 
    new APIError(message, 500, ErrorCodes.DATABASE_ERROR),
  
  emailExists: () => 
    new APIError('Email already registered', 400, ErrorCodes.EMAIL_ALREADY_EXISTS),
};

module.exports = {
  ErrorCodes,
  APIError,
  createError,
};
