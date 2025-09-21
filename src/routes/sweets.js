import express from 'express';
import {
  getAllSweets,
  getSweetById,
  searchSweets,
  createSweet,
  updateSweet,
  deleteSweet,
  purchaseSweet,
  restockSweet,
  getFeaturedSweets,
  getSweetsByCategory,
  toggleFeatured,
  applyDiscount
} from '../controllers/sweetController.js';
import {
  authenticate,
  requireAdmin,
  optionalAuth
} from '../middleware/auth.js';
import {
  validateSweetData,
  validatePurchase,
  validateRestock,
  validateObjectId,
  validateSearchQuery
} from '../middleware/validation.js';
import {
  apiRateLimit,
  strictRateLimit
} from '../middleware/rateLimit.js';

const router = express.Router();

// Public routes
router.get('/featured', optionalAuth, getFeaturedSweets);

// Protected user routes
router.get('/', authenticate, apiRateLimit, getAllSweets);
router.get('/search', authenticate, validateSearchQuery, searchSweets);
router.get('/category/:category', authenticate, getSweetsByCategory);
router.get('/:id', authenticate, validateObjectId('id'), getSweetById);

// Purchase routes (user)
router.post('/:id/purchase', 
  authenticate, 
  validateObjectId('id'), 
  validatePurchase, 
  strictRateLimit, 
  purchaseSweet
);

// Admin routes - Sweet management
router.post('/', 
  authenticate, 
  requireAdmin, 
  validateSweetData, 
  apiRateLimit, 
  createSweet
);

router.put('/:id', 
  authenticate, 
  requireAdmin, 
  validateObjectId('id'), 
  validateSweetData, 
  updateSweet
);

router.delete('/:id', 
  authenticate, 
  requireAdmin, 
  validateObjectId('id'), 
  deleteSweet
);

// Admin routes - Inventory management
router.post('/:id/restock', 
  authenticate, 
  requireAdmin, 
  validateObjectId('id'), 
  validateRestock, 
  restockSweet
);

router.put('/:id/featured', 
  authenticate, 
  requireAdmin, 
  validateObjectId('id'), 
  toggleFeatured
);

router.put('/:id/discount', 
  authenticate, 
  requireAdmin, 
  validateObjectId('id'), 
  applyDiscount
);

export default router;