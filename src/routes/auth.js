import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  logout,
  getAllUsers,
  deactivateUser,
  activateUser
} from '../controllers/authController.js';
import {
  authenticate,
  requireAdmin
} from '../middleware/auth.js';
import {
  validateUserRegistration,
  validateUserLogin,
  validateObjectId
} from '../middleware/validation.js';
import {
  authRateLimit,
  apiRateLimit
} from '../middleware/rateLimit.js';

const router = express.Router();

// Public routes
router.post('/register', authRateLimit, validateUserRegistration, register);
router.post('/login', authRateLimit, validateUserLogin, login);

// Protected routes
router.get('/me', authenticate, getProfile);
router.put('/profile', authenticate, apiRateLimit, updateProfile);
router.put('/change-password', authenticate, authRateLimit, changePassword);
router.post('/logout', authenticate, logout);

// Admin routes
router.get('/users', authenticate, requireAdmin, getAllUsers);
router.put('/users/:id/deactivate', 
  authenticate, 
  requireAdmin, 
  validateObjectId('id'), 
  deactivateUser
);
router.put('/users/:id/activate', 
  authenticate, 
  requireAdmin, 
  validateObjectId('id'), 
  activateUser
);

export default router;