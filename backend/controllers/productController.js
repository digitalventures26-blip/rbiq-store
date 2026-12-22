import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// Same options as the current store. "relevance" and "default" show featured items first, then newest.
const SORTS = {
  default: { featured: -1, createdAt: -1 },
  relevance: { featured: -1, createdAt: -1 },
  featured: { featured: -1, createdAt: -1 },
  popular: { salesCount: -1, createdAt: -1 },
  'top-rated': { ratingAverage: -1, ratingCount: -1, createdAt: -1 },
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  'price-asc': { effectivePrice: 1, _id: 1 },
  'price-desc': { effectivePrice: -1, _id: 1 },
  'discount-desc': { discountPercent: -1, createdAt: -1 },
  'discount-asc': { discountPercent: 1, createdAt: -1 },
  'name-asc': { name: 1 },
  'name-desc': { name: -1 },
};

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const num = (v) => {
  const n = Number(v);
  return v !== undefined && v !== '' && Number.isFinite(n) && n >= 0 ? n : null;
};
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/products
export const listProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const sortKey = str(req.query.sort);
  const sort = SORTS[sortKey] || SORTS.default;

  const filter = { status: 'published' }; // customers only ever see published products
  const and = [];

  const categorySlug = str(req.query.category).toLowerCase();
  if (categorySlug) {
    const category = await Category.findOne({ slug: categorySlug, status: 'active' }).select('_id').lean();
    if (!category) {
      return res.json({ success: true, data: [], pagination: { page, limit, total: 0, pages: 0 } });
    }
    filter.categoryIds = category._id;
  }

  const search = str(req.query.search).slice(0, 80);
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i'); // escaped, so users cannot inject patterns
    filter.$or = [{ name: rx }, { sku: rx }, { tags: rx }];
  }

  const min = num(req.query.minPrice);
  const max = num(req.query.maxPrice);
  if (min !== null || max !== null) {
    filter.effectivePrice = {};
    if (min !== null) filter.effectivePrice.$gte = min;
    if (max !== null) filter.effectivePrice.$lte = max;
  }

  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.inStock === 'true') and.push({ $or: [{ deliveryType: 'digital' }, { stockQuantity: { $gt: 0 } }] });
  if (and.length) filter.$and = and;

  let query = Product.find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('categoryIds', 'name slug')
    .select('-description -features -attributes -__v'); // lighter payload for list cards
  if (sortKey.startsWith('name-')) query = query.collation({ locale: 'en', strength: 2 }); // case-insensitive A-Z

  const [data, total] = await Promise.all([query.lean(), Product.countDocuments(filter)]);

  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

// GET /api/products/:slug  (learningVideos are never included)
export const getProduct = asyncHandler(async (req, res) => {
  const slug = str(req.params.slug).toLowerCase();
  const product = await Product.findOne({ slug, status: 'published' })
    .populate('categoryIds', 'name slug')
    .select('-__v')
    .lean();
  if (!product) throw new ApiError(404, 'Product not found.');
  res.json({ success: true, data: product });
});