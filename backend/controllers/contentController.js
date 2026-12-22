import Page from '../models/Page.js';
import Post from '../models/Post.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const str = (v) => (typeof v === 'string' ? v.trim().toLowerCase() : '');

// GET /api/pages/:slug: only published pages.
export const getPage = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: str(req.params.slug), status: 'published' }).select('slug title content updatedAt').lean();
  if (!page) throw new ApiError(404, 'Page not found.');
  res.json({ success: true, data: page });
});

const liveFilter = () => ({ status: 'published', publishedAt: { $lte: new Date() } });

// GET /api/posts?page=&limit=&tag=
export const listPosts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 9));
  const filter = liveFilter();
  const tag = str(req.query.tag).slice(0, 40);
  if (tag) filter.tags = tag;

  const [data, total] = await Promise.all([
    Post.find(filter).sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit).select('title slug excerpt coverImage tags publishedAt').lean(),
    Post.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

// GET /api/posts/:slug
export const getPost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ slug: str(req.params.slug), ...liveFilter() }).select('title slug excerpt content coverImage tags publishedAt').lean();
  if (!post) throw new ApiError(404, 'Post not found.');
  res.json({ success: true, data: post });
});