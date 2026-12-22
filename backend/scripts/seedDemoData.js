// Creates the six store categories and a few DEMO products/reviews so the site has something to show.
// Run:    npm run seed:demo
// Remove: npm run seed:clear-demo   (deletes only demo products and demo reviews; categories stay)
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';

const img = (label, color = '0B5BD3') => `https://placehold.co/600x600/${color}/ffffff?text=${encodeURIComponent(label)}`;

const CATEGORIES = [
  { name: 'Smart Start Cards', sortOrder: 1 },
  { name: 'Jumbo Cards', sortOrder: 2 },
  { name: 'Geo Cards', sortOrder: 3 },
  { name: 'Connect Cards', sortOrder: 4 },
  { name: 'Mini Globe Cards', sortOrder: 5 },
  { name: 'High Contrast Cards', sortOrder: 6 },
];

// DEMO data: placeholder images and made-up numbers. Replace with the real catalogue import (Stage 5B).
const DEMO = [
  { name: 'Demo Flags', slug: 'demo-flags', cats: ['smart-start-cards', 'geo-cards'], price: 340, pieces: 21, stock: 50, featured: true, sales: 120, rating: [4.6, 18], color: '0B5BD3' },
  { name: 'Demo Animals', slug: 'demo-animals', cats: ['smart-start-cards'], price: 340, sale: 299, pieces: 21, stock: 40, sales: 90, rating: [4.2, 9], color: '3FA535' },
  { name: 'Demo Fruits (out of stock)', slug: 'demo-fruits', cats: ['smart-start-cards'], price: 340, pieces: 21, stock: 0, sales: 30, color: 'E8287A' },
  { name: 'Demo Jumbo Alphabets', slug: 'demo-jumbo-alphabets', cats: ['jumbo-cards'], price: 450, pieces: 26, stock: 25, featured: true, sales: 60, rating: [4.8, 5], color: 'FF8A00' },
  { name: 'Demo World Map', slug: 'demo-world-map', cats: ['geo-cards'], price: 520, original: 650, pieces: 30, stock: 15, sales: 45, color: '14919B' },
  { name: 'Demo Continents (with video)', slug: 'demo-continents', cats: ['geo-cards'], price: 380, pieces: 14, stock: 20, type: 'combined', sales: 20, color: '8E3FB8', video: true },
  { name: 'Demo Mini Globe', slug: 'demo-mini-globe', cats: ['mini-globe-cards'], price: 600, sale: 540, pieces: 12, stock: 10, sales: 12, color: '0A3A9E' },
  { name: 'Demo High Contrast Shapes', slug: 'demo-high-contrast-shapes', cats: ['high-contrast-cards'], price: 280, pieces: 10, stock: 35, featured: true, sales: 75, rating: [4.5, 11], color: '0F1F5C' },
];

async function run() {
  await connectDB();

  if (process.argv.includes('--clear')) {
    const p = await Product.deleteMany({ tags: 'demo' });
    const r = await Review.deleteMany({ isDemo: true });
    console.log(`Removed ${p.deletedCount} demo products and ${r.deletedCount} demo reviews.`);
    return;
  }

  // Categories (created once, safe to re-run)
  for (const c of CATEGORIES) {
    const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!(await Category.exists({ slug }))) await Category.create({ ...c, slug, status: 'active' });
  }
  const catIds = Object.fromEntries((await Category.find().select('slug').lean()).map((c) => [c.slug, c._id]));

  // Demo products (re-created each run)
  await Product.deleteMany({ tags: 'demo' });
  await Review.deleteMany({ isDemo: true });

  let n = 1;
  const created = {};
  for (const d of DEMO) {
    created[d.slug] = await Product.create({
      name: d.name,
      slug: d.slug,
      sku: `DEMO-${String(n++).padStart(3, '0')}`,
      brand: 'RBIQ',
      tags: ['demo'],
      categoryIds: d.cats.map((s) => catIds[s]),
      shortDescription: 'Demo product for testing the store. Replace with real data.',
      description: 'DEMO PRODUCT. This is placeholder content used to test the catalogue, filters and sorting.',
      features: ['Demo feature one', 'Demo feature two'],
      attributes: [{ name: 'Material', value: 'Demo' }],
      images: [img(d.name, d.color), img(`${d.name} 2`, d.color)],
      pieceCount: d.pieces,
      sellingPrice: d.price,
      discountPrice: d.sale,
      originalPrice: d.original,
      stockQuantity: d.stock,
      deliveryType: d.type || 'physical',
      status: 'published',
      featured: Boolean(d.featured),
      salesCount: d.sales || 0,
      ratingAverage: d.rating?.[0] || 0,
      ratingCount: d.rating?.[1] || 0,
      learningVideos: d.video ? [{ title: 'Demo lesson 1', source: 'demo/lesson-1', order: 1 }] : undefined,
    });
  }

  const reviews = [
    ['Demo Parent', 5, 'Demo review: placeholder text for testing the reviews tab.', true],
    ['Demo Teacher', 4, 'Demo review: another placeholder comment.', true],
    ['Demo Learner', 5, 'Demo review: a third placeholder comment.', false],
  ];
  for (const [userName, rating, comment, featured] of reviews) {
    await Review.create({
      productId: created['demo-flags']._id,
      userId: new mongoose.Types.ObjectId(), // fake customer, demo only
      userName, rating, comment, featured, status: 'approved', isDemo: true,
    });
  }

  console.log(`Done: ${CATEGORIES.length} categories, ${DEMO.length} DEMO products, ${reviews.length} DEMO reviews.`);
}

run()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());