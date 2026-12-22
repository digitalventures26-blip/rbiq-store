import mongoose from 'mongoose';
import Category from '../../models/Category.js';
import Product from '../../models/Product.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { pick } from '../../utils/pick.js';
import { slugify } from '../../utils/slugify.js';

const FIELDS = ['name', 'slug', 'description', 'image', 'status', 'sortOrder'];

function clean(body) {
  const d = pick(body, FIELDS);
  if ('slug' in d) {
    d.slug = slugify(d.slug || '');
    if (!d.slug) delete d.slug;
  }
  if ('image' in d && !d.image) d.image = undefined;
  if ('description' in d && !d.description) d.description = undefined;
  if ('sortOrder' in d) d.sortOrder = Number(d.sortOrder) || 0;
  return d;
}

const findOrFail = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid category id.');
  const doc = await Category.findById(id);
  if (!doc) throw new ApiError(404, 'Category not found.');
  return doc;
};

export const listCategories = asyncHandler(async (req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ sortOrder: 1, name: 1 }).select('-__v').lean(),
    Product.aggregate([{ $unwind: '$categoryIds' }, { $group: { _id: '$categoryIds', n: { $sum: 1 } } }]),
  ]);
  const byId = new Map(counts.map((c) => [String(c._id), c.n]));
  res.json({ success: true, data: categories.map((c) => ({ ...c, productCount: byId.get(String(c._id)) || 0 })) });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(clean(req.body));
  res.status(201).json({ success: true, data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await findOrFail(req.params.id);
  category.set(clean(req.body));
  await category.save();
  res.json({ success: true, data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await findOrFail(req.params.id);
  const used = await Product.countDocuments({ categoryIds: category._id });
  if (used) {
    throw new ApiError(409, `${used} product(s) still use this category. Move them first, or set the category to Inactive instead.`);
  }
  await category.deleteOne();
  res.json({ success: true, data: { deleted: true } });
});