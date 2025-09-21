import express from 'express';
import mongoose from 'mongoose';
import { sendSuccess, sendError } from '../utils/response.js';
import { HTTP_STATUS } from '../utils/constants.js';

const router = express.Router();

// @desc    Health check endpoint
// @route   GET /api/health
// @access  Public
router.get('/', (req, res) => {
  const healthCheck = {
    uptime: process.uptime(),
    message: 'Sweet Shop API is healthy',
    timestamp: Date.now(),
    environment: process.env.NODE_ENV,
    version: '1.0.0'
  };

  sendSuccess(res, 'Health check passed', healthCheck);
});

// @desc    Database connection check
// @route   GET /api/health/db
// @access  Public
router.get('/db', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  if (dbState === 1) {
    sendSuccess(res, 'Database connection is healthy', {
      status: states[dbState],
      host: mongoose.connection.host,
      name: mongoose.connection.name
    });
  } else {
    sendError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Database connection issue', {
      status: states[dbState]
    });
  }
});

// @desc    API endpoints info
// @route   GET /api/health/endpoints
// @access  Public
router.get('/endpoints', (req, res) => {
  const endpoints = {
    authentication: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET /api/auth/me',
      updateProfile: 'PUT /api/auth/profile',
      changePassword: 'PUT /api/auth/change-password',
      logout: 'POST /api/auth/logout'
    },
    sweets: {
      getAll: 'GET /api/sweets',
      search: 'GET /api/sweets/search',
      getById: 'GET /api/sweets/:id',
      create: 'POST /api/sweets (Admin)',
      update: 'PUT /api/sweets/:id (Admin)',
      delete: 'DELETE /api/sweets/:id (Admin)',
      purchase: 'POST /api/sweets/:id/purchase',
      restock: 'POST /api/sweets/:id/restock (Admin)',
      featured: 'GET /api/sweets/featured'
    },
    purchases: {
      myPurchases: 'GET /api/purchases/my-purchases',
      getById: 'GET /api/purchases/:id',
      cancel: 'PUT /api/purchases/:id/cancel',
      getAll: 'GET /api/purchases (Admin)',
      statistics: 'GET /api/purchases/statistics (Admin)'
    },
    statistics: {
      dashboard: 'GET /api/stats/dashboard (Admin)',
      inventory: 'GET /api/stats/inventory (Admin)',
      userActivity: 'GET /api/stats/user-activity (Admin)'
    }
  };

  sendSuccess(res, 'Available API endpoints', endpoints);
});

export default router;