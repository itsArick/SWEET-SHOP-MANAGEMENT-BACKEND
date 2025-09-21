import Sweet from '../models/Sweet.js';
import Purchase from '../models/Purchase.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { HTTP_STATUS, SWEET_CATEGORIES } from '../utils/constants.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get all sweets
export const getAllSweets = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, category, featured, available } = req.query;
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (featured === 'true') filter.featured = true;
  if (available === 'true') filter.quantity = { $gt: 0 };

  const sweets = await Sweet.find(filter)
    .populate('createdBy', 'username')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
  const total = await Sweet.countDocuments(filter);

  sendSuccess(res, 'Sweets retrieved successfully', {
    sweets,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
  });
});

// Get sweet by ID
export const getSweetById = asyncHandler(async (req, res) => {
  const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true })
    .populate('createdBy', 'username')
    .populate('lastModifiedBy', 'username');
  if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
  sendSuccess(res, 'Sweet retrieved successfully', { sweet });
});

// Search sweets
export const searchSweets = asyncHandler(async (req, res) => {
  const { name, category, minPrice, maxPrice, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
  const filter = { isActive: true };
  if (name) filter.name = { $regex: name, $options: 'i' };
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  const sweets = await Sweet.find(filter)
    .populate('createdBy', 'username')
    .sort(sortOptions)
    .limit(limit * 1)
    .skip((page - 1) * limit);
  const total = await Sweet.countDocuments(filter);

  sendSuccess(res, 'Search completed successfully', {
    sweets,
    searchParams: req.query,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
  });
});

// Create sweet (Admin)
export const createSweet = asyncHandler(async (req, res) => {
  const sweet = new Sweet({ ...req.body, createdBy: req.user._id });
  await sweet.save();
  await sweet.populate('createdBy', 'username');
  sendSuccess(res, 'Sweet created successfully', { sweet }, HTTP_STATUS.CREATED);
});

// Update sweet (Admin)
export const updateSweet = asyncHandler(async (req, res) => {
  const updates = { ...req.body, lastModifiedBy: req.user._id };
  const sweet = await Sweet.findOneAndUpdate({ _id: req.params.id, isActive: true }, updates, { new: true, runValidators: true })
    .populate('createdBy lastModifiedBy', 'username');
  if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
  sendSuccess(res, 'Sweet updated successfully', { sweet });
});

// Delete sweet (soft delete, Admin)
export const deleteSweet = asyncHandler(async (req, res) => {
  const sweet = await Sweet.findOneAndUpdate(
    { _id: req.params.id, isActive: true },
    { isActive: false, lastModifiedBy: req.user._id },
    { new: true }
  );
  if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
  sendSuccess(res, 'Sweet deleted successfully');
});

// Purchase sweet
export const purchaseSweet = asyncHandler(async (req, res) => {
  const { quantity = 1 } = req.body;
  const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true });
  if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
  if (sweet.quantity < quantity) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Insufficient stock', { available: sweet.quantity, requested: quantity });
  }

  const unitPrice = sweet.discountedPrice || sweet.price;
  const totalPrice = unitPrice * quantity;

  const purchase = new Purchase({
    user: req.user._id,
    sweet: sweet._id,
    quantity,
    unitPrice,
    totalPrice,
    discountApplied: sweet.discount?.percentage || 0,
    finalAmount: totalPrice
  });

  await sweet.decreaseQuantity(quantity);
  await purchase.save();
  await purchase.populate('sweet', 'name category image');

  sendSuccess(res, 'Purchase successful', {
    purchase,
    sweet: { id: sweet._id, name: sweet.name, remainingQuantity: sweet.quantity }
  });
});

// Restock sweet (Admin)
export const restockSweet = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true });
  if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');

  const previousQuantity = sweet.quantity;
  await sweet.increaseQuantity(quantity);
  sweet.lastModifiedBy = req.user._id;
  await sweet.save();

  sendSuccess(res, 'Restock successful', {
    sweet: { id: sweet._id, name: sweet.name, previousQuantity, restockedAmount: quantity, newQuantity: sweet.quantity }
  });
});

// Get featured sweets
export const getFeaturedSweets = asyncHandler(async (req, res) => {
  const { limit = 6 } = req.query;

  // $$ Fixed: removed Sweet.findFeatured(), replaced with query
  const sweets = await Sweet.find({ featured: true, isActive: true })
    .populate('createdBy', 'username')
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  sendSuccess(res, 'Featured sweets retrieved successfully', { sweets });
});

// Get sweets by category
export const getSweetsByCategory = asyncHandler(async (req, res) => {
  const { category } = req.params;
  const { page = 1, limit = 10 } = req.query;
  if (!Object.values(SWEET_CATEGORIES).includes(category)) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid category');
  }

  // $$ Fixed: removed Sweet.findByCategory(), replaced with query
  const sweets = await Sweet.find({ category, isActive: true })
    .populate('createdBy', 'username')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Sweet.countDocuments({ category, isActive: true });

  sendSuccess(res, `${category} sweets retrieved successfully`, {
    sweets,
    category,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
  });
});

// Toggle featured status
export const toggleFeatured = asyncHandler(async (req, res) => {
  const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true });
  if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
  sweet.featured = !sweet.featured;
  sweet.lastModifiedBy = req.user._id;
  await sweet.save();
  sendSuccess(res, `Sweet ${sweet.featured ? 'added to' : 'removed from'} featured`, {
    sweet: { id: sweet._id, name: sweet.name, featured: sweet.featured }
  });
});

// Apply discount
export const applyDiscount = asyncHandler(async (req, res) => {
  const { percentage, validUntil } = req.body;
  if (!percentage || percentage < 0 || percentage > 100) {
    return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Discount percentage must be between 0 and 100');
  }
  const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true });
  if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
  await sweet.applyDiscount(percentage, validUntil);
  sendSuccess(res, 'Discount applied successfully', {
    sweet: { id: sweet._id, name: sweet.name, originalPrice: sweet.price, discountedPrice: sweet.discountedPrice, discount: sweet.discount }
  });
});






// import Sweet from '../models/Sweet.js';
// import Purchase from '../models/Purchase.js';
// import { sendSuccess, sendError } from '../utils/response.js';
// import { HTTP_STATUS, SWEET_CATEGORIES } from '../utils/constants.js';
// import { asyncHandler } from '../middleware/errorHandler.js';

// // Get all sweets
// export const getAllSweets = asyncHandler(async (req, res) => {
//   const { page = 1, limit = 10, category, featured, available } = req.query;
//   const filter = { isActive: true };
//   if (category) filter.category = category;
//   if (featured === 'true') filter.featured = true;
//   if (available === 'true') filter.quantity = { $gt: 0 };

//   const sweets = await Sweet.find(filter)
//     .populate('createdBy', 'username')
//     .sort({ createdAt: -1 })
//     .limit(limit * 1)
//     .skip((page - 1) * limit);
//   const total = await Sweet.countDocuments(filter);

//   sendSuccess(res, 'Sweets retrieved successfully', {
//     sweets,
//     pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
//   });
// });

// // Get sweet by ID
// export const getSweetById = asyncHandler(async (req, res) => {
//   const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true })
//     .populate('createdBy', 'username')
//     .populate('lastModifiedBy', 'username');
//   if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
//   sendSuccess(res, 'Sweet retrieved successfully', { sweet });
// });

// // Search sweets
// export const searchSweets = asyncHandler(async (req, res) => {
//   const { name, category, minPrice, maxPrice, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
//   const filter = { isActive: true };
//   if (name) filter.name = { $regex: name, $options: 'i' };
//   if (category) filter.category = category;
//   if (minPrice || maxPrice) {
//     filter.price = {};
//     if (minPrice) filter.price.$gte = Number(minPrice);
//     if (maxPrice) filter.price.$lte = Number(maxPrice);
//   }
//   const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

//   const sweets = await Sweet.find(filter)
//     .populate('createdBy', 'username')
//     .sort(sortOptions)
//     .limit(limit * 1)
//     .skip((page - 1) * limit);
//   const total = await Sweet.countDocuments(filter);

//   sendSuccess(res, 'Search completed successfully', {
//     sweets,
//     searchParams: req.query,
//     pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
//   });
// });

// // Create sweet (Admin)
// export const createSweet = asyncHandler(async (req, res) => {
//   const sweet = new Sweet({ ...req.body, createdBy: req.user._id });
//   await sweet.save();
//   await sweet.populate('createdBy', 'username');
//   sendSuccess(res, 'Sweet created successfully', { sweet }, HTTP_STATUS.CREATED);
// });

// // Update sweet (Admin)
// export const updateSweet = asyncHandler(async (req, res) => {
//   const updates = { ...req.body, lastModifiedBy: req.user._id };
//   const sweet = await Sweet.findOneAndUpdate({ _id: req.params.id, isActive: true }, updates, { new: true, runValidators: true })
//     .populate('createdBy lastModifiedBy', 'username');
//   if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
//   sendSuccess(res, 'Sweet updated successfully', { sweet });
// });

// // Delete sweet (soft delete, Admin)
// export const deleteSweet = asyncHandler(async (req, res) => {
//   const sweet = await Sweet.findOneAndUpdate(
//     { _id: req.params.id, isActive: true },
//     { isActive: false, lastModifiedBy: req.user._id },
//     { new: true }
//   );
//   if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
//   sendSuccess(res, 'Sweet deleted successfully');
// });

// // Purchase sweet
// export const purchaseSweet = asyncHandler(async (req, res) => {
//   const { quantity = 1 } = req.body;
//   const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true });
//   if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
//   if (sweet.quantity < quantity) {
//     return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Insufficient stock', { available: sweet.quantity, requested: quantity });
//   }

//   const unitPrice = sweet.discountedPrice || sweet.price;
//   const totalPrice = unitPrice * quantity;

//   const purchase = new Purchase({
//     user: req.user._id,
//     sweet: sweet._id,
//     quantity,
//     unitPrice,
//     totalPrice,
//     discountApplied: sweet.discount?.percentage || 0,
//     finalAmount: totalPrice
//   });

//   await sweet.decreaseQuantity(quantity);
//   await purchase.save();
//   await purchase.populate('sweet', 'name category image');

//   sendSuccess(res, 'Purchase successful', {
//     purchase,
//     sweet: { id: sweet._id, name: sweet.name, remainingQuantity: sweet.quantity }
//   });
// });

// // Restock sweet (Admin)
// export const restockSweet = asyncHandler(async (req, res) => {
//   const { quantity } = req.body;
//   const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true });
//   if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');

//   const previousQuantity = sweet.quantity;
//   await sweet.increaseQuantity(quantity);
//   sweet.lastModifiedBy = req.user._id;
//   await sweet.save();

//   sendSuccess(res, 'Restock successful', {
//     sweet: { id: sweet._id, name: sweet.name, previousQuantity, restockedAmount: quantity, newQuantity: sweet.quantity }
//   });
// });

// // Get featured sweets
// export const getFeaturedSweets = asyncHandler(async (req, res) => {
//   const { limit = 6 } = req.query;
//   const sweets = await Sweet.findFeatured().populate('createdBy', 'username').limit(parseInt(limit)).sort({ createdAt: -1 });
//   sendSuccess(res, 'Featured sweets retrieved successfully', { sweets });
// });

// // Get sweets by category
// export const getSweetsByCategory = asyncHandler(async (req, res) => {
//   const { category } = req.params;
//   const { page = 1, limit = 10 } = req.query;
//   if (!Object.values(SWEET_CATEGORIES).includes(category)) {
//     return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid category');
//   }
//   const sweets = await Sweet.findByCategory(category)
//     .populate('createdBy', 'username')
//     .sort({ createdAt: -1 })
//     .limit(limit * 1)
//     .skip((page - 1) * limit);
//   const total = await Sweet.countDocuments({ category, isActive: true });
//   sendSuccess(res, `${category} sweets retrieved successfully`, {
//     sweets,
//     category,
//     pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
//   });
// });

// // Toggle featured status
// export const toggleFeatured = asyncHandler(async (req, res) => {
//   const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true });
//   if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
//   sweet.featured = !sweet.featured;
//   sweet.lastModifiedBy = req.user._id;
//   await sweet.save();
//   sendSuccess(res, `Sweet ${sweet.featured ? 'added to' : 'removed from'} featured`, {
//     sweet: { id: sweet._id, name: sweet.name, featured: sweet.featured }
//   });
// });

// // Apply discount
// export const applyDiscount = asyncHandler(async (req, res) => {
//   const { percentage, validUntil } = req.body;
//   if (!percentage || percentage < 0 || percentage > 100) {
//     return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Discount percentage must be between 0 and 100');
//   }
//   const sweet = await Sweet.findOne({ _id: req.params.id, isActive: true });
//   if (!sweet) return sendError(res, HTTP_STATUS.NOT_FOUND, 'Sweet not found');
//   await sweet.applyDiscount(percentage, validUntil);
//   sendSuccess(res, 'Discount applied successfully', {
//     sweet: { id: sweet._id, name: sweet.name, originalPrice: sweet.price, discountedPrice: sweet.discountedPrice, discount: sweet.discount }
//   });
// });
