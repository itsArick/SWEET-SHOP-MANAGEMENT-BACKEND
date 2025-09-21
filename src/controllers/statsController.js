import Sweet from '../models/Sweet.js';
import Purchase from '../models/Purchase.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { HTTP_STATUS } from '../utils/constants.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// @desc    Get dashboard statistics (Admin only)
// @route   GET /api/stats/dashboard
// @access  Private/Admin
export const getDashboardStats = asyncHandler(async (req, res) => {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  // Get user statistics
  const totalUsers = await User.countDocuments({ isActive: true });
  const newUsersToday = await User.countDocuments({
    isActive: true,
    createdAt: { $gte: startOfToday }
  });

  // Get sweet statistics
  const totalSweets = await Sweet.countDocuments({ isActive: true });
  const availableSweets = await Sweet.countDocuments({ isActive: true, quantity: { $gt: 0 } });
  const outOfStockSweets = await Sweet.countDocuments({ isActive: true, quantity: 0 });

  // Get purchase statistics
  const todayPurchases = await Purchase.countDocuments({
    purchaseDate: { $gte: startOfToday },
    status: 'completed'
  });

  const monthlyRevenue = await Purchase.aggregate([
    {
      $match: {
        purchaseDate: { $gte: startOfMonth },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$finalAmount' },
        totalOrders: { $sum: 1 }
      }
    }
  ]);

  // Get category distribution
  const categoryStats = await Sweet.aggregate([
    {
      $match: { isActive: true }
    },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        averagePrice: { $avg: '$price' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  sendSuccess(res, 'Dashboard statistics retrieved successfully', {
    users: {
      total: totalUsers,
      newToday: newUsersToday
    },
    sweets: {
      total: totalSweets,
      available: availableSweets,
      outOfStock: outOfStockSweets
    },
    sales: {
      todayOrders: todayPurchases,
      monthlyRevenue: monthlyRevenue[0]?.totalRevenue || 0,
      monthlyOrders: monthlyRevenue[0]?.totalOrders || 0
    },
    categoryStats
  });
});

// @desc    Get inventory status
// @route   GET /api/stats/inventory
// @access  Private/Admin
export const getInventoryStatus = asyncHandler(async (req, res) => {
  // Get low stock items (quantity <= 5)
  const lowStockItems = await Sweet.find({
    isActive: true,
    quantity: { $lte: 5, $gt: 0 }
  }).select('name category quantity price');

  // Get out of stock items
  const outOfStockItems = await Sweet.find({
    isActive: true,
    quantity: 0
  }).select('name category price');

  // Get inventory value
  const inventoryValue = await Sweet.aggregate([
    {
      $match: { isActive: true }
    },
    {
      $group: {
        _id: null,
        totalValue: { $sum: { $multiply: ['$price', '$quantity'] } },
        totalItems: { $sum: '$quantity' }
      }
    }
  ]);

  sendSuccess(res, 'Inventory status retrieved successfully', {
    lowStockItems,
    outOfStockItems,
    inventoryValue: inventoryValue[0] || { totalValue: 0, totalItems: 0 },
    summary: {
      lowStockCount: lowStockItems.length,
      outOfStockCount: outOfStockItems.length
    }
  });
});

// @desc    Get user activity stats
// @route   GET /api/stats/user-activity
// @access  Private/Admin
export const getUserActivity = asyncHandler(async (req, res) => {
  const { days = 7 } = req.query;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  // Get top customers by purchase amount
  const topCustomers = await Purchase.aggregate([
    {
      $match: {
        purchaseDate: { $gte: startDate },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: '$user',
        totalSpent: { $sum: '$finalAmount' },
        orderCount: { $sum: 1 },
        itemCount: { $sum: '$quantity' }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'userDetails'
      }
    },
    {
      $unwind: '$userDetails'
    },
    {
      $project: {
        userId: '$_id',
        username: '$userDetails.username',
        email: '$userDetails.email',
        totalSpent: 1,
        orderCount: 1,
        itemCount: 1
      }
    },
    {
      $sort: { totalSpent: -1 }
    },
    {
      $limit: 10
    }
  ]);

  // Get user registration trend
  const registrationTrend = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        newUsers: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  sendSuccess(res, 'User activity statistics retrieved successfully', {
    period: { days: parseInt(days), startDate },
    topCustomers,
    registrationTrend
  });
});