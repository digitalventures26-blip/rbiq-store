import mongoose from 'mongoose';
import Product from '../../models/Product.js';
import Category from '../../models/Category.js';
import Order from '../../models/Order.js';
import Cart from '../../models/Cart.js';
import Wishlist from '../../models/Wishlist.js';
import Review from '../../models/Review.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { pick } from '../../utils/pick.js';
import { slugify } from '../../utils/slugify.js';

// Only these fields can be written from the admin form. learningVideos are managed separately (Stage 6B).
const FIELDS = [
  'name', 'slug', 'categoryIds', 'shortDescription', 'description', 'features', 'attributes', 'sku', 'brand', 'tags',
  'pieceCount', 'images', 'originalPrice', 'sellingPrice', 'discountPrice', 'previewVideo', 'stockQuantity',
  'deliveryType', 'status', 'featured',
];

const optionalNumber = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));

function clean(body) {
  const d = pick(body, FIELDS);
  for (const k of ['originalPrice', 'discountPrice']) if (k in d) d[k] = optionalNumber(d[k]);
  for (const k of ['sellingPrice', 'pieceCount', 'stockQuantity']) if (k in d) d[k] = Number(d[k]);
  for (const k of ['sku', 'previewVideo', 'brand', 'shortDescription', 'description']) if (k in d && !d[k]) d[k] = undefined;
  if ('slug' in d) {
    d.slug = slugify(d.slug || '');
    if (!d.slug) delete d.slug;
  }
  for (const k of ['features', 'tags', 'images', 'categoryIds']) if (k in d && !Array.isArray(d[k])) d[k] = [];
  if ('attributes' in d) {
    d.attributes = Array.isArray(d.attributes)
      ? d.attributes.filter((a) => a?.name && a?.value).map((a) => ({ name: String(a.name), value: String(a.value) }))
      : [];
  }
  if ('featured' in d) d.featured = d.featured === true;
  return d;
}

function checkPrices(p) {
  if (p.discountPrice != null && p.discountPrice >= p.sellingPrice) {
    throw new ApiError(400, 'Discount price must be lower than the selling price.');
  }
  if (p.originalPrice != null && p.originalPrice < p.sellingPrice) {
    throw new ApiError(400, 'Original price (MRP) cannot be lower than the selling price.');
  }
}

// A product can never go live without a real price.
function checkPublishable(p) {
  if (p.status === 'published' && !(p.sellingPrice > 0)) {
    throw new ApiError(400, 'Set a selling price above ₹0 before publishing this product.');
  }
}

async function checkCategories(ids) {
  if (!ids?.length) return;
  const found = await Category.countDocuments({ _id: { $in: ids } });
  if (found !== new Set(ids.map(String)).size) throw new ApiError(400, 'One of the selected categories does not exist.');
}

const findOrFail = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid product id.');
  const doc = await Product.findById(id);
  if (!doc) throw new ApiError(404, 'Product not found.');
  return doc;
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const listProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = {};

  if (['draft', 'published'].includes(req.query.status)) filter.status = req.query.status;
  if (typeof req.query.category === 'string' && mongoose.isValidObjectId(req.query.category)) filter.categoryIds = req.query.category;
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const rx = new RegExp(escapeRegex(req.query.search.trim().slice(0, 80)), 'i');
    filter.$or = [{ name: rx }, { sku: rx }];
  }

  const [data, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('categoryIds', 'name')
      .select('name slug sku images sellingPrice discountPrice effectivePrice stockQuantity status featured deliveryType categoryIds videoCount createdAt')
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await findOrFail(req.params.id);
  res.json({ success: true, data: product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = clean(req.body);
  await checkCategories(data.categoryIds);
  const product = new Product(data);
  checkPrices(product);
  checkPublishable(product);
  await product.save();
  res.status(201).json({ success: true, data: product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await findOrFail(req.params.id);
  const data = clean(req.body);
  await checkCategories(data.categoryIds);
  product.set(data); // learning videos, sales and ratings are untouched
  checkPrices(product);
  checkPublishable(product);
  await product.save();
  res.json({ success: true, data: product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await findOrFail(req.params.id);
  if (await Order.exists({ 'items.productId': product._id })) {
    throw new ApiError(409, 'This product appears in customer orders, so it cannot be deleted. Set it to Draft (unpublish) instead.');
  }
  await Promise.all([
    Cart.updateMany({}, { $pull: { items: { productId: product._id } } }),
    Wishlist.updateMany({}, { $pull: { productIds: product._id } }),
    Review.deleteMany({ productId: product._id }),
  ]);
  await product.deleteOne();
  res.json({ success: true, data: { deleted: true } });
});