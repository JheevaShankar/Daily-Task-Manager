const { ErrorCodes } = require('../utils/errors');

/**
 * Custom error handler middleware
 * Handles all types of errors with appropriate status codes, messages, and error codes
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message;
  let errorCode = err.errorCode || ErrorCodes.INTERNAL_SERVER_ERROR;
  let details = err.details || null;

  // Mongoose bad ObjectId (CastError)
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found';
    errorCode = ErrorCodes.RESOURCE_NOT_FOUND;
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    errorCode = ErrorCodes.DUPLICATE_RESOURCE;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((e) => e.message);
    message = errors.join(', ');
    errorCode = ErrorCodes.VALIDATION_ERROR;
    details = errors;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token, authorization denied';
    errorCode = ErrorCodes.TOKEN_INVALID;
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired, please login again';
    errorCode = ErrorCodes.TOKEN_EXPIRED;
  }

  // Log error for debugging (exclude stack in production)
  if (process.env.NODE_ENV === 'development') {
    console.error(`[Error] ${errorCode}: ${message}`, {
      requestId: req.requestId,
      stack: err.stack,
    });
  } else {
    console.error(`[Error] ${errorCode}: ${message}`, {
      requestId: req.requestId,
    });
  }

  // Send response
  res.status(statusCode).json({
    success: false,
    message: message,
    errorCode: errorCode,
    requestId: req.requestId,
    ...(details && { details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Handle 404 errors - routes not found
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  error.errorCode = ErrorCodes.RESOURCE_NOT_FOUND;
  next(error);
};

module.exports = { errorHandler, notFound };
