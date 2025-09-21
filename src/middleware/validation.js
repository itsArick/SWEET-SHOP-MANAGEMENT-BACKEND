import { sendError } from '../utils/response.js';
import { HTTP_STATUS, SWEET_CATEGORIES, USER_ROLES } from '../utils/constants.js';

// Email validation
const isValidEmail = (email) => {
  const regex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return regex.test(email);
};

// Password validation
const isValidPassword = (password) => {
  return password && password.length >= 6;
};

// Username validation
const isValidUsername = (username) => {
  const regex = /^[a-zA-Z0-9_]{3,30}$/;
  return regex.test(username);
};

// User registration validation
export const validateUserRegistration = (req, res, next) => {
  const { username, email, password, role } = req.body;
  const errors = [];

  if (!username) errors.push('Username is required');
  if (!email) errors.push('Email is required');
  if (!password) errors.push('Password is required');

  if (username && !isValidUsername(username)) {
    errors.push('Username must be 3-30 characters, only letters/numbers/underscores');
  }
  if (email && !isValidEmail(email)) {
    errors.push('Please provide a valid email address');
  }
  if (password && !isValidPassword(password)) {
    errors.push('Password must be at least 6 characters long');
  }
  if (role && !Object.values(USER_ROLES).includes(role)) {
    errors.push('Invalid role specified');
  }

  if (errors.length > 0) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Validation failed', { errors });
  }
  next();
};

// User login validation
export const validateUserLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) errors.push('Email is required');
  if (!password) errors.push('Password is required');
  if (email && !isValidEmail(email)) {
    errors.push('Please provide a valid email address');
  }

  if (errors.length > 0) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Validation failed', { errors });
  }
  next();
};

// Sweet creation/update validation
export const validateSweetData = (req, res, next) => {
  const { name, category, price, quantity, description } = req.body;
  const errors = [];
  const isUpdate = req.method === 'PUT';

  if (!isUpdate) {
    if (!name) errors.push('Sweet name is required');
    if (!category) errors.push('Category is required');
    if (price === undefined || price === null) errors.push('Price is required');
    if (quantity === undefined || quantity === null) errors.push('Quantity is required');
  }

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      errors.push('Sweet name must be at least 2 characters long');
    }
    if (name.trim().length > 100) {
      errors.push('Sweet name cannot exceed 100 characters');
    }
  }

  if (category !== undefined) {
    if (!Object.values(SWEET_CATEGORIES).includes(category)) {
      errors.push(`Category must be one of: ${Object.values(SWEET_CATEGORIES).join(', ')}`);
    }
  }

  if (price !== undefined) {
    const num = Number(price);
    if (isNaN(num) || num < 0) errors.push('Price must be a non-negative number');
    if (num > 10000) errors.push('Price cannot exceed $10,000');
  }

  if (quantity !== undefined) {
    const num = Number(quantity);
    if (isNaN(num) || !Number.isInteger(num) || num < 0) {
      errors.push('Quantity must be a non-negative integer');
    }
  }

  if (description !== undefined && description.length > 500) {
    errors.push('Description cannot exceed 500 characters');
  }

  if (errors.length > 0) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Validation failed', { errors });
  }
  next();
};

// Purchase validation
export const validatePurchase = (req, res, next) => {
  const { quantity } = req.body;
  const errors = [];

  if (quantity === undefined) {
    req.body.quantity = 1;
  } else {
    const num = Number(quantity);
    if (isNaN(num) || !Number.isInteger(num) || num < 1) {
      errors.push('Quantity must be a positive integer');
    }
    if (num > 100) {
      errors.push('Cannot purchase more than 100 items at once');
    }
  }

  if (errors.length > 0) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Validation failed', { errors });
  }
  next();
};

// Restock validation
export const validateRestock = (req, res, next) => {
  const { quantity } = req.body;
  const errors = [];

  if (quantity === undefined || quantity === null) {
    errors.push('Quantity is required for restocking');
  } else {
    const num = Number(quantity);
    if (isNaN(num) || !Number.isInteger(num) || num < 1) {
      errors.push('Restock quantity must be a positive integer');
    }
    if (num > 10000) {
      errors.push('Cannot restock more than 10,000 items at once');
    }
  }

  if (errors.length > 0) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Validation failed', { errors });
  }
  next();
};

// ObjectId validation
export const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return sendError(res, HTTP_STATUS.BAD_REQUEST, `Invalid ${paramName} format`);
    }
    next();
  };
};

// Search query validation
export const validateSearchQuery = (req, res, next) => {
  const { minPrice, maxPrice, limit, page } = req.query;
  const errors = [];

  if (minPrice !== undefined) {
    const min = Number(minPrice);
    if (isNaN(min) || min < 0) errors.push('minPrice must be a non-negative number');
  }
  if (maxPrice !== undefined) {
    const max = Number(maxPrice);
    if (isNaN(max) || max < 0) errors.push('maxPrice must be a non-negative number');
  }
  if (minPrice !== undefined && maxPrice !== undefined) {
    if (Number(minPrice) > Number(maxPrice)) {
      errors.push('minPrice cannot be greater than maxPrice');
    }
  }

  if (limit !== undefined) {
    const l = Number(limit);
    if (isNaN(l) || l < 1 || l > 100) errors.push('limit must be between 1 and 100');
  }
  if (page !== undefined) {
    const p = Number(page);
    if (isNaN(p) || p < 1) errors.push('page must be a positive integer');
  }

  if (errors.length > 0) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid query parameters', { errors });
  }
  next();
};
