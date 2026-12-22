import User from '../../models/User.js';
import Category from '../../models/Category.js';
import Product from '../../models/Product.js';
import Order from '../../models/Order.js';
import asyncHandler from '../../utils/asyncHandler.js';

export const getStats = asyncHandler(async (req, res) => {
  const [
    customers, products, publishedProducts, categories, orders, successfulPayments, pendingPayments,
    revenueAgg, pendingDeliveries, recentOrders, popularProducts, categoryPerformance,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Product.countDocuments({ status: 'published' }),
    Category.countDocuments(),
    Order.countDocuments(),
    Order.countDocuments({ paymentStatus: 'paid' }),
    Order.countDocuments({ paymentStatus: 'pending' }),
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    Order.countDocuments({ paymentStatus: 'paid', orderStatus: { $nin: ['delivered', 'cancelled'] } }),
    Order.find().sort({ createdAt: -1 }).limit(5).select('orderNumber contact totalAmount paymentStatus orderStatus createdAt').lean(),
    Product.find().sort({ salesCount: -1, createdAt: -1 }).limit(5).select('name slug images salesCount effectivePrice').lean(),
    Product.aggregate([
      { $unwind: '$categoryIds' },
      { $group: { _id: '$categoryIds', products: { $sum: 1 }, sales: { $sum: '$salesCount' } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
      { $unwind: '$category' },
      { $project: { _id: 0, name: '$category.name', products: 1, sales: 1 } },
      { $sort: { sales: -1, products: -1 } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totals: {
        customers, products, publishedProducts, categories, orders,
        successfulPayments, pendingPayments, pendingDeliveries,
        revenue: revenueAgg[0]?.total || 0,
      },
      recentOrders, popularProducts, categoryPerformance,
    },
  });
});