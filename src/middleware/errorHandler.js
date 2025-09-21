import { sendError } from '../utils/response.js';
import { HTTP_STATUS } from '../utils/constants.js';

// Global error handler
export const errorHandler = (err, req, res, next) => {
  console.error('Error stack:', err.stack);

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Validation Error', { errors });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    return sendError(res, HTTP_STATUS.CONFLICT, `${field} '${value}' already exists`);
  }

  if (err.name === 'CastError') {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid ID format');
  }

  if (err.name === 'JsonWebTokenError') {
    return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Invalid token');
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Token expired');
  }

  return sendError(
    res,
    err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR,
    err.message || 'Internal Server Error',
    process.env.NODE_ENV === 'development' ? { stack: err.stack } : null
  );
};

// 404 handler
export const notFoundHandler = (req, res) => {
  return sendError(res, HTTP_STATUS.NOT_FOUND, `Route ${req.originalUrl} not found`);
};

// Async wrapper
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
