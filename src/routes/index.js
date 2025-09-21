import express from 'express';
import authRoutes from './auth.js';
import sweetRoutes from './sweets.js';
import purchaseRoutes from './purchases.js';
import statsRoutes from './stats.js';
import healthRoutes from './health.js';

const router = express.Router();

// API version info
router.get('/', (req, res) => {
  res.json({
    message: 'Sweet Shop Management System API',
    version: '1.0.0',
    documentation: '/api/health/endpoints',
    status: 'Running',
    timestamp: new Date().toISOString()
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/sweets', sweetRoutes);
router.use('/purchases', purchaseRoutes);
router.use('/stats', statsRoutes);
router.use('/health', healthRoutes);

export default router;