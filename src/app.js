import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/database.js';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/logger.js';

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Connect to database
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
if (process.env.NODE_ENV === 'development') {
  app.use(requestLogger);
}

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Sweet Shop Management System API',
    version: '1.0.0',
    status: 'Running',
    documentation: '/api/health/endpoints'
  });
});

// API routes
app.use('/api', apiRoutes);

// 404 handler
app.use('*', notFoundHandler);

// Global error handling middleware
app.use(errorHandler);

export default app;