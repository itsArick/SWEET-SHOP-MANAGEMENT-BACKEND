import express from 'express';
import {
  getDashboardStats,
  getInventoryStatus,
  getUserActivity
} from '../controllers/statsController.js';
import {
  authenticate,
  requireAdmin
} from '../middleware/auth.js';
import {
  apiRateLimit
} from '../middleware/rateLimit.js';

const router = express.Router();

// All statistics routes require admin access
router.use(authenticate, requireAdmin, apiRateLimit);

router.get('/dashboard', getDashboardStats);
router.get('/inventory', getInventoryStatus);
router.get('/user-activity', getUserActivity);

export default router;