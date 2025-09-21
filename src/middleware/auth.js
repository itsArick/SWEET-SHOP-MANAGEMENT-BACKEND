import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendError } from '../utils/response.js';
import { HTTP_STATUS, USER_ROLES } from '../utils/constants.js';

/**
 * authenticate - required auth middleware
 * Verifies Bearer token, attaches req.user (without password)
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Access denied. No valid token provided.');
    }

    const token = authHeader.substring(7); // remove 'Bearer '
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.isActive) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Invalid token. User not found or inactive.');
    }

    req.user = user;
    req.token = token;
    return next();
  } catch (error) {
    // Token errors
    if (error.name === 'JsonWebTokenError') {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Invalid token format.');
    }
    if (error.name === 'TokenExpiredError') {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Token expired. Please login again.');
    }
    console.error('Authentication error:', error);
    return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Token verification failed.');
  }
};

/**
 * requireAdmin - only allow users with role === ADMIN
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Authentication required.');
  }
  if (req.user.role !== USER_ROLES.ADMIN) {
    return sendError(res, HTTP_STATUS.FORBIDDEN, 'Access denied. Admin privileges required.');
  }
  next();
};

/**
 * requireOwnershipOrAdmin(resourceOwnerField = 'user')
 * Generic middleware to ensure the current user owns the resource or is admin.
 *
 * NOTE: For this to be used cleanly, either:
 *  - your route/controller must set req.resource (e.g. req.resource = purchase) BEFORE this middleware; OR
 *  - the middleware tries common places (req.resource, req.body[resourceOwnerField], req.params[resourceOwnerField]).
 *
 * If none of those are present it will deny access.
 */
export const requireOwnershipOrAdmin = (resourceOwnerField = 'user') => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Authentication required.');
    }

    // Admin bypass
    if (req.user.role === USER_ROLES.ADMIN) {
      return next();
    }

    // Try to find owner id in common locations
    let resourceOwnerId = null;

    if (req.resource && req.resource[resourceOwnerField]) {
      resourceOwnerId = req.resource[resourceOwnerField];
    } else if (req.body && req.body[resourceOwnerField]) {
      resourceOwnerId = req.body[resourceOwnerField];
    } else if (req.params && req.params[resourceOwnerField]) {
      resourceOwnerId = req.params[resourceOwnerField];
    } else if (req.params && req.params.id && req.resource && req.resource[resourceOwnerField]) {
      // fallback, already checked
      resourceOwnerId = req.resource[resourceOwnerField];
    }

    if (!resourceOwnerId) {
      return sendError(res, HTTP_STATUS.FORBIDDEN, 'Access denied. Ownership could not be verified.');
    }

    // Normalize ObjectId / string
    const ownerIdStr = resourceOwnerId.toString ? resourceOwnerId.toString() : String(resourceOwnerId);
    if (ownerIdStr !== req.user._id.toString()) {
      return sendError(res, HTTP_STATUS.FORBIDDEN, 'Access denied. You can only access your own resources.');
    }

    next();
  };
};

/**
 * optionalAuth - if a valid Bearer token is provided, attach req.user, otherwise continue without error
 * Useful for public endpoints that behave slightly differently for logged-in users.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // proceed unauthenticated
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (user && user.isActive) {
      req.user = user;
      req.token = token;
    }
    return next();
  } catch (error) {
    // Silently continue if token invalid/expired (optional)
    console.warn('optionalAuth: ignoring token error:', error.message);
    return next();
  }
};




















// import jwt from 'jsonwebtoken';
// import User from '../models/User.js';
// import { sendError } from '../utils/response.js';
// import { HTTP_STATUS, USER_ROLES } from '../utils/constants.js';

// // Check if user owns resource or is admin
// export const requireOwnershipOrAdmin = (resourceOwnerField = 'user') => {
//   return (req, res, next) => {
//     if (!req.user) {
//       return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Authentication required.');
//     }

//     // Admin can access any resource
//     if (req.user.role === USER_ROLES.ADMIN) {
//       return next();
//     }

//     // Check ownership based on resource field
//     const resourceOwnerId = req.resource ? req.resource[resourceOwnerField] : null;
    
//     if (!resourceOwnerId || resourceOwnerId.toString() !== req.user._id.toString()) {
//       return sendError(res, HTTP_STATUS.FORBIDDEN, 'Access denied. You can only access your own resources.');
//     }

//     next();
//   };
// };

// // Optional authentication - doesn't fail if no token provided
// export const optionalAuth = async (req, res, next) => {
//   try {
//     const authHeader = req.header('Authorization');
    
//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       return next(); // Continue without user
//     }

//     const token = authHeader.substring(7);
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const user = await User.findById(decoded.id).select('-password');
    
//     if (user && user.isActive) {
//       req.user = user;
//       req.token = token;
//     }
    
//     next();
//   } catch (error) {
//     // Continue without user if token is invalid
//     next();
//   }
// };