const { v4: uuidv4 } = require('uuid');

/**
 * Request ID Middleware
 * Adds a unique identifier to each request for tracking and debugging
 */
const requestIdMiddleware = (req, res, next) => {
  // Generate or use existing request ID
  const requestId = req.headers['x-request-id'] || uuidv4();
  
  // Add to request object
  req.requestId = requestId;
  
  // Add to response headers
  res.setHeader('X-Request-ID', requestId);
  
  next();
};

module.exports = requestIdMiddleware;
