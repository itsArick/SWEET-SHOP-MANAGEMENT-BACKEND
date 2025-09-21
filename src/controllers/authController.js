import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { HTTP_STATUS } from '../utils/constants.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Register
export const register = asyncHandler(async (req, res) => {
  const { username, email, password, role } = req.body;
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    const field = existingUser.email === email ? 'email' : 'username';
    return sendError(res, HTTP_STATUS.CONFLICT, `User already exists with this ${field}`);
  }
  const user = new User({ username, email, password, ...(role && { role }) });
  await user.save();
  const token = user.generateAuthToken();
  await user.updateLastLogin();
  sendSuccess(res, 'User registered successfully', { token, user: user.profile }, HTTP_STATUS.CREATED);
});

// Login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, isActive: true }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Invalid login credentials');
  }
  const token = user.generateAuthToken();
  await user.updateLastLogin();
  sendSuccess(res, 'Login successful', { token, user: user.profile });
});

// Get profile
export const getProfile = asyncHandler(async (req, res) => {
  sendSuccess(res, 'Profile retrieved successfully', { user: req.user.profile });
});

// Update profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { username, email } = req.body;
  const updates = {};
  if (username) updates.username = username;
  if (email) updates.email = email;
  if (username || email) {
    const existingUser = await User.findOne({
      _id: { $ne: req.user._id },
      $or: [...(username ? [{ username }] : []), ...(email ? [{ email }] : [])]
    });
    if (existingUser) {
      const field = existingUser.username === username ? 'username' : 'email';
      return sendError(res, HTTP_STATUS.CONFLICT, `${field} already exists`);
    }
  }
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  sendSuccess(res, 'Profile updated successfully', { user: user.profile });
});

// Change password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.comparePassword(currentPassword))) {
    return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  sendSuccess(res, 'Password changed successfully');
});

// Logout
export const logout = asyncHandler(async (req, res) => {
  console.log(`User ${req.user.username} logged out at ${new Date()}`);
  sendSuccess(res, 'Logged out successfully');
});

// Get all users (admin)
export const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, role, isActive } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
  const total = await User.countDocuments(filter);
  sendSuccess(res, 'Users retrieved successfully', {
    users,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
  });
});

// Deactivate user
export const deactivateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user._id.toString()) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Cannot deactivate your own account');
  }
  const user = await User.findByIdAndUpdate(id, { isActive: false }, { new: true }).select('-password');
  if (!user) return sendError(res, HTTP_STATUS.NOT_FOUND, 'User not found');
  sendSuccess(res, 'User deactivated successfully', { user: user.profile });
});

// Activate user
export const activateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findByIdAndUpdate(id, { isActive: true }, { new: true }).select('-password');
  if (!user) return sendError(res, HTTP_STATUS.NOT_FOUND, 'User not found');
  sendSuccess(res, 'User activated successfully', { user: user.profile });
});
