import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// Public: only active categories, with a count of published products.
export const listCategories = asyncHandler(async (req, res) => {
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 50));

  const [categories, counts] = await Promise.all([
    Category.find({ status: 'active' }).sort({ sortOrder: 1, name: 1 }).limit(limit).select('-__v').lean(),
    Product.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$categoryIds' },
      { $group: { _id: '$categoryIds', n: { $sum: 1 } } },
    ]),
  ]);

  const byId = new Map(counts.map((c) => [String(c._id), c.n]));
  res.json({
    success: true,
    data: categories.map((c) => ({ ...c, productCount: byId.get(String(c._id)) || 0 })),
  });
});

export const getCategory = asyncHandler(async (req, res) => {
  const slug = typeof req.params.slug === 'string' ? req.params.slug.toLowerCase() : '';
  const category = await Category.findOne({ slug, status: 'active' }).select('-__v').lean();
  if (!category) throw new ApiError(404, 'Category not found.');
  res.json({ success: true, data: category });
});