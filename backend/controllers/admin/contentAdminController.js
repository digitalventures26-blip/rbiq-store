import mongoose from 'mongoose';
import Page from '../../models/Page.js';
import Post from '../../models/Post.js';
import ContactMessage from '../../models/ContactMessage.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { pick } from '../../utils/pick.js';
import { slugify } from '../../utils/slugify.js';

const validId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid id.');
  return id;
};

// ---------- Pages (About, FAQ, policies…). Only existing pages can be edited, so web addresses never change. ----------
export const listPages = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await Page.find().sort({ slug: 1 }).select('slug title status updatedAt').lean() });
});

export const getPageAdmin = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: String(req.params.slug).toLowerCase() }).lean();
  if (!page) throw new ApiError(404, 'Page not found.');
  res.json({ success: true, data: page });
});

export const updatePage = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: String(req.params.slug).toLowerCase() });
  if (!page) throw new ApiError(404, 'Page not found.');
  const d = pick(req.body, ['title', 'content', 'status']);
  if ('title' in d && !String(d.title).trim()) throw new ApiError(400, 'A page needs a title.');
  page.set({ ...d, updatedBy: req.user._id });
  await page.save();
  res.json({ success: true, data: page });
});

// ---------- Blog posts ----------
const POST_FIELDS = ['title', 'excerpt', 'content', 'coverImage', 'tags', 'status'];

function cleanPost(body) {
  const d = pick(body, POST_FIELDS);
  if ('excerpt' in d) d.excerpt = String(d.excerpt || '').trim() || undefined;
  if ('coverImage' in d) d.coverImage = String(d.coverImage || '').trim() || undefined;
  if ('tags' in d) {
    d.tags = (Array.isArray(d.tags) ? d.tags : [])
      .map((t) => String(t).trim().toLowerCase().slice(0, 40))
      .filter(Boolean)
      .slice(0, 10);
  }
  return d;
}

async function uniqueSlug(title, excludeId) {
  const base = slugify(title) || 'post';
  let slug = base;
  for (let n = 2; n < 100; n += 1) {
    const clash = await Post.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) });
    if (!clash) return slug;
    slug = `${base}-${n}`;
  }
  return `${base}-${Date.now()}`;
}

export const listPostsAdmin = asyncHandler(async (req, res) => {
  const data = await Post.find().sort({ createdAt: -1 }).limit(200).select('title slug status tags coverImage publishedAt createdAt').lean();
  res.json({ success: true, data });
});

export const getPostAdmin = asyncHandler(async (req, res) => {
  const post = await Post.findById(validId(req.params.id)).lean();
  if (!post) throw new ApiError(404, 'Post not found.');
  res.json({ success: true, data: post });
});

export const createPost = asyncHandler(async (req, res) => {
  const d = cleanPost(req.body);
  if (!String(d.title || '').trim()) throw new ApiError(400, 'Please enter a title.');
  const post = await Post.create({ ...d, slug: await uniqueSlug(d.title), authorId: req.user._id });
  res.status(201).json({ success: true, data: post });
});

export const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(validId(req.params.id));
  if (!post) throw new ApiError(404, 'Post not found.');
  const d = cleanPost(req.body);
  post.set(d);
  await post.save(); // the web address (slug) stays the same, so shared links keep working
  res.json({ success: true, data: post });
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(validId(req.params.id));
  if (!post) throw new ApiError(404, 'Post not found.');
  await post.deleteOne();
  res.json({ success: true, data: { deleted: true } });
});

// ---------- Contact messages ----------
export const listMessages = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = ['new', 'read', 'replied'].includes(req.query.status) ? { status: req.query.status } : {};
  const [data, total, unread] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ status: 'new' }),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit), unread } });
});

export const setMessageStatus = asyncHandler(async (req, res) => {
  const status = req.body?.status;
  if (!['new', 'read', 'replied'].includes(status)) throw new ApiError(400, 'Invalid status.');
  const m = await ContactMessage.findByIdAndUpdate(validId(req.params.id), { status }, { returnDocument: 'after' });
  if (!m) throw new ApiError(404, 'Message not found.');
  res.json({ success: true, data: m });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const m = await ContactMessage.findByIdAndDelete(validId(req.params.id));
  if (!m) throw new ApiError(404, 'Message not found.');
  res.json({ success: true, data: { deleted: true } });
});