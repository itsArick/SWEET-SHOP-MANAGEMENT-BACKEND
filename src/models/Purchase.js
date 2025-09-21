import mongoose from 'mongoose';

const purchaseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sweet: { type: mongoose.Schema.Types.ObjectId, ref: 'Sweet', required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  discountApplied: { type: Number, min: 0, max: 100, default: 0 },
  finalAmount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['pending', 'completed', 'cancelled'], default: 'completed' },
  purchaseDate: { type: Date, default: Date.now }
}, { timestamps: true });

// Pre-save calculate totals
purchaseSchema.pre('save', function (next) {
  this.totalPrice = this.quantity * this.unitPrice;
  this.finalAmount = this.totalPrice * (1 - this.discountApplied / 100);
  next();
});

// Statics
purchaseSchema.statics.getUserPurchases = function (userId, limit = 10) {
  return this.find({ user: userId })
    .populate('sweet', 'name category image')
    .sort({ purchaseDate: -1 })
    .limit(limit);
};
purchaseSchema.statics.getSalesStats = async function (start, end) {
  const stats = await this.aggregate([
    { $match: { purchaseDate: { $gte: start, $lte: end }, status: 'completed' } },
    {
      $group: {
        _id: null,
        totalSales: { $sum: '$finalAmount' },
        totalQuantity: { $sum: '$quantity' },
        totalOrders: { $sum: 1 },
        averageOrderValue: { $avg: '$finalAmount' }
      }
    }
  ]);
  return stats[0] || { totalSales: 0, totalQuantity: 0, totalOrders: 0, averageOrderValue: 0 };
};

const Purchase = mongoose.model('Purchase', purchaseSchema);
export default Purchase;
