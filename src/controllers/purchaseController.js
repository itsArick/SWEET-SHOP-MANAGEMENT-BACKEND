import Purchase from '../models/Purchase.js';
import Sweet from '../models/Sweet.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { HTTP_STATUS } from '../utils/constants.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get my purchases
export const getMyPurchases = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const filter = { user: req.user._id };
  if (status) filter.status = status;
  const purchases = await Purchase.find(filter)
    .populate('sweet', 'name category image price')
    .sort({ purchaseDate: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
  const total = await Purchase.countDocuments(filter);
  sendSuccess(res, 'Purchase history retrieved successfully', {
    purchases,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
  });
});

// Get purchase by ID
export const getPurchaseById = asyncHandler(async (req, res) => {
  const purchase = await Purchase.findById(req.params.id)
    .populate('user', 'username email')
    .populate('sweet', 'name category image price description');
  if (!purchase) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Purchase not found');
  if (purchase.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return sendError(res, HTTP_STATUS.FORBIDDEN, 'Access denied');
  }
  sendSuccess(res, 'Purchase retrieved successfully', { purchase });
});

// Get all purchases (Admin)
export const getAllPurchases = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, startDate, endDate, userId } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (userId) filter.user = userId;
  if (startDate || endDate) {
    filter.purchaseDate = {};
    if (startDate) filter.purchaseDate.$gte = new Date(startDate);
    if (endDate) filter.purchaseDate.$lte = new Date(endDate);
  }
  const purchases = await Purchase.find(filter)
    .populate('user', 'username email')
    .populate('sweet', 'name category price')
    .sort({ purchaseDate: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
  const total = await Purchase.countDocuments(filter);
  sendSuccess(res, 'All purchases retrieved successfully', {
    purchases,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
  });
});

// // Get purchase statistics (Admin)
// @desc    Get purchase statistics (Admin only)
// @route   GET /api/purchases/statistics
// @access  Private/Admin
export const getPurchaseStatistics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  // Default to last 30 days if no dates provided
  const start = startDate 
    ? new Date(startDate) 
    : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Default 30 days
    
  const end = endDate 
    ? new Date(endDate) 
    : new Date();

  // Validate dates
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid date format. Use YYYY-MM-DD format.');
  }

  if (start > end) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Start date cannot be after end date.');
  }

  try {
    // Get sales statistics
    const salesStats = await Purchase.getSalesStats(start, end);

    // Get top selling sweets
    const topSweets = await Purchase.aggregate([
      {
        $match: {
          purchaseDate: { $gte: start, $lte: end },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: '$sweet',
          totalQuantity: { $sum: '$quantity' },
          totalRevenue: { $sum: '$finalAmount' },
          purchaseCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'sweets',
          localField: '_id',
          foreignField: '_id',
          as: 'sweetDetails'
        }
      },
      {
        $unwind: {
          path: '$sweetDetails',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          sweetId: '$_id',
          name: { $ifNull: ['$sweetDetails.name', 'Unknown Sweet'] },
          category: { $ifNull: ['$sweetDetails.category', 'unknown'] },
          totalQuantity: 1,
          totalRevenue: 1,
          purchaseCount: 1
        }
      },
      {
        $sort: { totalQuantity: -1 }
      },
      {
        $limit: 10
      }
    ]);

    // Get daily sales data
    const dailySales = await Purchase.aggregate([
      {
        $match: {
          purchaseDate: { $gte: start, $lte: end },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$purchaseDate' } },
          dailyRevenue: { $sum: '$finalAmount' },
          dailyOrders: { $sum: 1 },
          dailyQuantity: { $sum: '$quantity' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    sendSuccess(res, 'Purchase statistics retrieved successfully', {
      period: { 
        startDate: start.toISOString().split('T')[0], 
        endDate: end.toISOString().split('T')[0] 
      },
      salesStats,
      topSweets,
      dailySales
    });
  } catch (error) {
    console.error('Statistics aggregation error:', error);
    return sendError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Error retrieving statistics');
  }
});


// ______________________________________________________
// export const getPurchaseStatistics = asyncHandler(async (req, res) => {
//   const { startDate, endDate } = req.query;
//   const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
//   const end = endDate ? new Date(endDate) : new Date();

//   const salesStats = await Purchase.getSalesStats(start, end);
//   const topSweets = await Purchase.aggregate([
//     { $match: { purchaseDate: { $gte: start, $lte: end }, status: 'completed' } },
//     { $group: { _id: '$sweet', totalQuantity: { $sum: '$quantity' }, totalRevenue: { $sum: '$finalAmount' }, purchaseCount: { $sum: 1 } } },
//     { $lookup: { from: 'sweets', localField: '_id', foreignField: '_id', as: 'sweetDetails' } },
//     { $unwind: '$sweetDetails' },
//     { $project: { sweetId: '$_id', name: '$sweetDetails.name', category: '$sweetDetails.category', totalQuantity: 1, totalRevenue: 1, purchaseCount: 1 } },
//     { $sort: { totalQuantity: -1 } },
//     { $limit: 10 }
//   ]);
//   const dailySales = await Purchase.aggregate([
//     { $match: { purchaseDate: { $gte: start, $lte: end }, status: 'completed' } },
//     { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$purchaseDate' } }, dailyRevenue: { $sum: '$finalAmount' }, dailyOrders: { $sum: 1 }, dailyQuantity: { $sum: '$quantity' } } },
//     { $sort: { _id: 1 } }
//   ]);

//   sendSuccess(res, 'Purchase statistics retrieved successfully', { period: { startDate: start, endDate: end }, salesStats, topSweets, dailySales });
// });

// Cancel purchase
export const cancelPurchase = asyncHandler(async (req, res) => {
  const purchase = await Purchase.findById(req.params.id);
  if (!purchase) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Purchase not found');
  if (purchase.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return sendError(res, HTTP_STATUS.FORBIDDEN, 'Access denied');
  }
  const timeDiff = Date.now() - purchase.purchaseDate.getTime();
  if (timeDiff > 5 * 60 * 1000 && req.user.role !== 'admin') {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Purchase cannot be cancelled after 5 minutes');
  }
  if (purchase.status === 'cancelled') {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Purchase is already cancelled');
  }
  purchase.status = 'cancelled';
  await purchase.save();
  const sweet = await Sweet.findById(purchase.sweet);
  if (sweet) await sweet.increaseQuantity(purchase.quantity);
  sendSuccess(res, 'Purchase cancelled successfully', { purchase });
});
