import { sendError } from '../utils/response.js';
import { HTTP_STATUS } from '../utils/constants.js';

// Simple in-memory rate limiter (for production, use Redis)
const rateLimitStore = new Map();

// Clean up old entries every 15 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of rateLimitStore.entries()) {
    if (now - data.windowStart > data.windowMs) {
      rateLimitStore.delete(key);
    }
  }
}, 15 * 60 * 1000);

// Rate limiter factory
export const createRateLimit = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // limit each IP to 100 requests per windowMs
    message = 'Too many requests, please try again later',
    skipSuccessfulRequests = false,
    keyGenerator = (req) => req.ip || req.connection.remoteAddress
  } = options;

  return (req, res, next) => {
    // Skip rate limiting in test environment
    if (process.env.NODE_ENV === 'test') {
      return next();
    }

    const key = keyGenerator(req);
    const now = Date.now();
    
    let hitData = rateLimitStore.get(key);
    
    if (!hitData || now - hitData.windowStart > windowMs) {
      // New window
      hitData = {
        windowStart: now,
        hits: 0
      };
    }

    hitData.hits++;
    rateLimitStore.set(key, hitData);

    // Set rate limit headers
    res.set({
      'X-RateLimit-Limit': max,
      'X-RateLimit-Remaining': Math.max(0, max - hitData.hits),
      'X-RateLimit-Reset': new Date(hitData.windowStart + windowMs)
    });

    if (hitData.hits > max) {
      return sendError(res, HTTP_STATUS.TOO_MANY_REQUESTS || 429, message);
    }

    // Skip counting successful requests if option is enabled
    if (skipSuccessfulRequests) {
      res.on('finish', () => {
        if (res.statusCode < 400) {
          hitData.hits--;
          rateLimitStore.set(key, hitData);
        }
      });
    }

    next();
  };
};

// Predefined rate limiters
export const authRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per 15 minutes
  message: 'Too many authentication attempts, please try again later'
});

export const apiRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
  message: 'API rate limit exceeded'
});

export const strictRateLimit = createRateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: 'Rate limit exceeded'
});
















// import { sendError } from '../utils/response.js';
// import { HTTP_STATUS } from '../utils/constants.js';

// const store = new Map();

// // Clean up old entries every 15 minutes
// setInterval(() => {
//   const now = Date.now();
//   for (const [key, data] of store.entries()) {
//     if (now - data.windowStart > data.windowMs) {
//       store.delete(key);
//     }
//   }
// }, 15 * 60 * 1000);

// // $$ CHANGE: Helper to skip rate limiting in test environment
// const skipIfTest = (middleware) => {
//   if (process.env.NODE_ENV === 'test') {
//     return (req, res, next) => next();
//   }
//   return middleware;
// };

// // Rate limiter factory
// export const createRateLimit = ({
//   windowMs = 15 * 60 * 1000,
//   max = 100,
//   message = 'Too many requests, try again later',
//   skipSuccessfulRequests = false,
//   keyGenerator = (req) => req.ip || req.connection.remoteAddress
// } = {}) => {
//   return (req, res, next) => {
//     const key = keyGenerator(req);
//     const now = Date.now();

//     let data = store.get(key);

//     if (!data || now - data.windowStart > windowMs) {
//       data = { windowStart: now, hits: 0 };
//     }

//     data.hits++;
//     store.set(key, data);

//     res.set({
//       'X-RateLimit-Limit': max,
//       'X-RateLimit-Remaining': Math.max(0, max - data.hits),
//       'X-RateLimit-Reset': new Date(data.windowStart + windowMs)
//     });

//     if (data.hits > max) {
//       return sendError(res, HTTP_STATUS.TOO_MANY_REQUESTS || 429, message);
//     }

//     if (skipSuccessfulRequests) {
//       res.on('finish', () => {
//         if (res.statusCode < 400) {
//           data.hits--;
//           store.set(key, data);
//         }
//       });
//     }

//     next();
//   };
// };

// // Predefined limiters
// export const authRateLimit = skipIfTest( // $$ CHANGE
//   createRateLimit({
//     windowMs: 15 * 60 * 1000,
//     max: 5,
//     message: 'Too many authentication attempts, please try again later'
//   })
// );

// export const apiRateLimit = skipIfTest( // $$ CHANGE
//   createRateLimit({
//     windowMs: 15 * 60 * 1000,
//     max: 100,
//     message: 'API rate limit exceeded'
//   })
// );

// export const strictRateLimit = skipIfTest( // $$ CHANGE
//   createRateLimit({
//     windowMs: 1 * 60 * 1000,
//     max: 10,
//     message: 'Rate limit exceeded'
//   })
// );
