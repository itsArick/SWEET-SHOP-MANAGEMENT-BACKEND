// Authentication controller
export * from './authController.js';

// Sweet controller
export * from './sweetController.js';

// Purchase controller
export * from './purchaseController.js';

// Statistics controller
export * from './statsController.js';

// Default exports for convenience
import * as authController from './authController.js';
import * as sweetController from './sweetController.js';
import * as purchaseController from './purchaseController.js';
import * as statsController from './statsController.js';

export default {
  auth: authController,
  sweet: sweetController,
  purchase: purchaseController,
  stats: statsController
};