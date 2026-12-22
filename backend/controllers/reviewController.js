import Product from '../models/Product.js';
import Review from '../models/Review.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const FIELDS = 'rating comment userName createdAt';

// GET /api/products/:slug/reviews  (approved reviews only)
export const listProductReviews = asyncHandler(async (req, res) => {
  const slug = typeof req.params.slug === 'string' ? req.params.slug.toLowerCase() : '';
  const product = await Product.findOne({ slug, status: 'published' }).select('_id').lean();
  if (!product) throw new ApiError(404, 'Product not found.');

  const reviews = await Review.find({ productId: product._id, status: 'approved' })
    .sort({ createdAt: -1 })
    .limit(50)
    .select(FIELDS)
    .lean();
  res.json({ success: true, data: reviews });
});

// GET /api/reviews/featured  (approved + featured by admin)
export const featuredReviews = asyncHandler(async (req, res) => {
  const limit = Math.min(10, Math.max(1, parseInt(req.query.limit, 10) || 3));
  const reviews = await Review.find({ status: 'approved', featured: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select(FIELDS)
    .lean();
  res.json({ success: true, data: reviews });
});