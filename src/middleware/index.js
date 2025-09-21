// Authentication middleware
export { authenticate, requireAdmin, requireOwnershipOrAdmin, optionalAuth } from './auth.js';

// Validation middleware
export {
  validateUserRegistration,
  validateUserLogin,
  validateSweetData,
  validatePurchase,
  validateRestock,
  validateObjectId,
  validateSearchQuery
} from './validation.js';

// Error handling middleware
export { errorHandler, notFoundHandler, asyncHandler } from './errorHandler.js';

// Rate limiting middleware
export { createRateLimit, authRateLimit, apiRateLimit, strictRateLimit } from './rateLimit.js';

// Logging middleware
export { requestLogger, detailedLogger } from './logger.js';