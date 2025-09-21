import mongoose from 'mongoose';
import { SWEET_CATEGORIES } from '../utils/constants.js';

const sweetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Sweet name is required'],
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  category: {
    type: String,
    required: true,
    enum: Object.values(SWEET_CATEGORIES)
  },
  price: {
    type: Number,
    required: true,
    min: 0,
    max: 10000
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  description: { type: String, maxlength: 500 },
  image: { type: String, default: 'https://via.placeholder.com/300x300?text=Sweet+Image' },
  ingredients: [String],
  allergens: [{ type: String, enum: ['nuts', 'dairy', 'gluten', 'soy', 'eggs', 'shellfish', 'sesame'] }],
  nutritionalInfo: {
    calories: Number,
    fat: Number,
    sugar: Number,
    protein: Number
  },
  isActive: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  discount: {
    percentage: { type: Number, min: 0, max: 100, default: 0 },
    validUntil: { type: Date, default: null }
  },
  ratings: {
    average: { type: Number, min: 0, max: 5, default: 0 },
    count: { type: Number, min: 0, default: 0 }
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lastModifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Methods
sweetSchema.methods.decreaseQuantity = async function (amount = 1) {
  if (this.quantity < amount) throw new Error('Insufficient stock');
  this.quantity -= amount;
  return this.save();
};
sweetSchema.methods.increaseQuantity = async function (amount = 1) {
  if (amount <= 0) throw new Error('Invalid restock amount');
  this.quantity += amount;
  return this.save();
};
sweetSchema.methods.applyDiscount = async function (percentage, validUntil) {
  this.discount = { percentage, validUntil };
  return this.save();
};

// Statics
sweetSchema.statics.findAvailable = function () {
  return this.find({ isActive: true, quantity: { $gt: 0 } });
};
sweetSchema.statics.searchSweets = function (term) {
  const regex = new RegExp(term, 'i');
  return this.find({ isActive: true, $or: [{ name: regex }, { description: regex }] });
};

const Sweet = mongoose.model('Sweet', sweetSchema);
export default Sweet;
