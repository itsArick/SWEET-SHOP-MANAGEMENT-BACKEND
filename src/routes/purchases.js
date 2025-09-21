import express from 'express';
import {
  getMyPurchases,
  getPurchaseById,
  getAllPurchases,
  getPurchaseStatistics,
  cancelPurchase
} from '../controllers/purchaseController.js';
import {
  authenticate,
  requireAdmin
} from '../middleware/auth.js';
import {
  validateObjectId
} from '../middleware/validation.js';
import {
  apiRateLimit
} from '../middleware/rateLimit.js';

const router = express.Router();

// IMPORTANT: Put specific routes BEFORE parameterized routes
router.get('/statistics', authenticate, requireAdmin, getPurchaseStatistics);
router.get('/', authenticate, requireAdmin, getAllPurchases);

// User routes
router.get('/my-purchases', authenticate, apiRateLimit, getMyPurchases);
router.get('/:id', authenticate, validateObjectId('id'), getPurchaseById);
router.put('/:id/cancel', 
  authenticate, 
  validateObjectId('id'), 
  cancelPurchase
);

export default router;
























// import express from 'express';
// import {
//   getMyPurchases,
//   getPurchaseById,
//   getAllPurchases,
//   getPurchaseStatistics,
//   cancelPurchase
// } from '../controllers/purchaseController.js';
// import {
//   authenticate,
//   requireAdmin,
//   requireOwnershipOrAdmin
// } from '../middleware/auth.js';
// import {
//   validateObjectId
// } from '../middleware/validation.js';
// import {
//   apiRateLimit
// } from '../middleware/rateLimit.js';

// const router = express.Router();

// // User routes
// router.get('/my-purchases', authenticate, apiRateLimit, getMyPurchases);
// router.get('/:id', authenticate, validateObjectId('id'), getPurchaseById);
// router.put('/:id/cancel', 
//   authenticate, 
//   validateObjectId('id'), 
//   cancelPurchase
// );

// // Admin routes
// router.get('/', authenticate, requireAdmin, getAllPurchases);
// router.get('/statistics', authenticate, requireAdmin, getPurchaseStatistics);

// export default router;