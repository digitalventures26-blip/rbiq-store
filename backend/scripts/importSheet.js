// Imports the product list from rbiq-products.csv (exported from rbiq-products-clean.xlsx).
// Safe to re-run: products are matched by SKU, or by their web address (slug) made from the name.
//
//   npm run import:sheet -- data\rbiq-products.csv --dry-run     (preview only, changes nothing)
//   npm run import:sheet -- data\rbiq-products.csv               (do it)
//
// What the sheet controls on every run: product name, category, cards in set.
// Price, stock, SKU, image links and status are only applied when the cell is filled in,
// so anything you edit in the admin dashboard is not overwritten by blank cells.
// Descriptions are written only when a product is first created.
// A product can never be published without a price above 0.
import fs from 'node:fs';
import mongoose from 'mongoose';
import { parse } from 'csv-parse/sync';
import { connectDB } from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { slugify } from '../utils/slugify.js';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const DRY = args.includes('--dry-run');

const BRAND = 'RBIQ';
const CODES = { 'Smart Start Cards': 'SS', 'Jumbo Cards': 'JU', 'Geo Cards': 'GE', 'Connect Cards': 'CO', 'Mini Globe Cards': 'MG', 'High Contrast Cards': 'HC', 'Places Pictionaries': 'PP' };
const ORDER = { 'Smart Start Cards': 1, 'Jumbo Cards': 2, 'Geo Cards': 3, 'Connect Cards': 4, 'Mini Globe Cards': 5, 'High Contrast Cards': 6, 'Places Pictionaries': 7 };
// Series the old store has that are not in the sheet yet. They stay hidden until they have products.
const LEGACY_CATEGORIES = ['Connect Cards', 'Mini Globe Cards', 'High Contrast Cards'];

const ALIASES = {
  category: ['category', 'series'],
  name: ['product name', 'name', 'title'],
  cards: ['cards in set', 'cards'],
  price: ['price (inr)', 'price'],
  stock: ['stock'],
  sku: ['sku'],
  images: ['image link (https)', 'image link', 'images', 'image'],
  status: ['status'],
};

const field = (row, key) => {
  for (const alias of ALIASES[key]) if (alias in row) return String(row[alias] ?? '').trim();
  return '';
};

// '' -> null (not filled in), invalid -> NaN
const toNumber = (text) => {
  const s = text.replace(/[₹,\s]/g, '');
  if (s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
};

const stats = { created: 0, updated: 0, noPrice: 0, skipped: [], warnings: [], newCategories: [] };

const catCache = new Map();
async function ensureCategory(name, status = 'active') {
  const slug = slugify(name);
  if (catCache.has(slug)) return catCache.get(slug);
  let cat = await Category.findOne({ slug }).select('_id');
  if (!cat) {
    stats.newCategories.push(`${name}${status === 'inactive' ? ' (hidden until it has products)' : ''}`);
    cat = DRY ? { _id: null } : await Category.create({ name, slug, status, sortOrder: ORDER[name] ?? 99 });
  }
  catCache.set(slug, cat._id);
  return cat._id;
}

// Auto SKUs look like RBIQ-SS-001 (different from the old store's RBIQ0006 style, so they never clash).
const counters = {};
async function loadSkuCounters() {
  const rows = await Product.find({ sku: /^RBIQ-/ }).select('sku').lean();
  for (const { sku } of rows) {
    const m = /^RBIQ-([A-Z0-9]+)-(\d+)$/.exec(sku);
    if (m) counters[m[1]] = Math.max(counters[m[1]] || 0, Number(m[2]));
  }
}
const nextSku = (code) => {
  counters[code] = (counters[code] || 0) + 1;
  return `RBIQ-${code}-${String(counters[code]).padStart(3, '0')}`;
};

async function run() {
  if (!file || !fs.existsSync(file)) {
    throw new Error('Usage: npm run import:sheet -- data\\rbiq-products.csv [--dry-run]');
  }

  const rows = parse(fs.readFileSync(file, 'utf8'), {
    columns: (header) => header.map((h) => h.trim().toLowerCase()),
    skip_empty_lines: true,
    bom: true,
    relax_column_count: true,
  });
  console.log(`${DRY ? '[PREVIEW ONLY, nothing is changed] ' : ''}Read ${rows.length} rows from ${file}`);

  await connectDB();
  await loadSkuCounters();
  for (const name of LEGACY_CATEGORIES) await ensureCategory(name, 'inactive');

  const seen = new Set();
  let line = 1; // the header is line 1

  for (const row of rows) {
    line += 1;
    const categoryName = field(row, 'category');
    const name = field(row, 'name');
    if (!name || !categoryName) {
      stats.skipped.push(`line ${line}: missing category or product name`);
      continue;
    }

    const cards = toNumber(field(row, 'cards'));
    const price = toNumber(field(row, 'price'));
    const stock = toNumber(field(row, 'stock'));
    if ([cards, price, stock].some(Number.isNaN)) {
      stats.skipped.push(`line ${line} (${name}): cards, price or stock is not a valid number`);
      continue;
    }

    const slug = slugify(name);
    if (seen.has(slug)) {
      stats.skipped.push(`line ${line} (${name}): same name appears twice in the sheet`);
      continue;
    }
    seen.add(slug);

    const sku = field(row, 'sku');
    const statusText = field(row, 'status').toLowerCase();
    if (statusText && !['draft', 'published'].includes(statusText)) {
      stats.warnings.push(`${name}: status "${statusText}" ignored (use draft or published)`);
    }
    const wantedStatus = ['draft', 'published'].includes(statusText) ? statusText : '';

    const imageList = field(row, 'images').split(/[,|\n]/).map((s) => s.trim()).filter(Boolean);
    const images = imageList.filter((u) => /^https:\/\//i.test(u));
    if (images.length !== imageList.length) stats.warnings.push(`${name}: image links must start with https:// (some were ignored)`);

    const code = CODES[categoryName] || categoryName.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || 'XX';
    const categoryId = await ensureCategory(categoryName);

    let existing = sku ? await Product.findOne({ sku }) : null;
    if (!existing) existing = await Product.findOne({ slug });

    if (existing) {
      const set = { name, categoryIds: [categoryId], pieceCount: cards ?? 0 };
      if (price !== null) set.sellingPrice = price;
      if (stock !== null) set.stockQuantity = stock;
      if (images.length) set.images = images;
      if (sku) set.sku = sku;
      else if (!existing.sku) set.sku = nextSku(code);

      const finalPrice = set.sellingPrice ?? existing.sellingPrice;
      let status = wantedStatus || existing.status;
      if (status === 'published' && !(finalPrice > 0)) {
        status = 'draft';
        stats.warnings.push(`${name}: kept as draft because it has no price yet`);
      }
      set.status = status;
      if (!(finalPrice > 0)) stats.noPrice += 1;

      if (!DRY) {
        existing.set(set);
        await existing.save();
      }
      stats.updated += 1;
    } else {
      const sellingPrice = price ?? 0;
      let status = wantedStatus || 'draft';
      if (status === 'published' && !(sellingPrice > 0)) {
        status = 'draft';
        stats.warnings.push(`${name}: kept as draft because it has no price yet`);
      }
      if (!(sellingPrice > 0)) stats.noPrice += 1;

      const text = cards > 0
        ? `${name}: a set of ${cards} flashcards from the ${categoryName} range.`
        : `${name}: a flashcard set from the ${categoryName} range.`;

      if (!DRY) {
        await Product.create({
          name, slug, sku: sku || nextSku(code), brand: BRAND, categoryIds: [categoryId],
          shortDescription: text, description: text, pieceCount: cards ?? 0, images,
          sellingPrice, stockQuantity: stock ?? 0, deliveryType: 'physical', status, featured: false,
        });
      }
      stats.created += 1;
    }
  }

  // Hide the old-store series that still have no products, so customers never see empty categories.
  if (!DRY) {
    for (const name of LEGACY_CATEGORIES) {
      const id = catCache.get(slugify(name));
      if (id && (await Product.countDocuments({ categoryIds: id })) === 0) {
        await Category.updateOne({ _id: id }, { status: 'inactive' });
      }
    }
  }

  console.log('\n----- Summary -----');
  console.log(`${DRY ? 'Would create' : 'Created'}: ${stats.created}`);
  console.log(`${DRY ? 'Would update' : 'Updated'} (already existed): ${stats.updated}`);
  console.log(`Without a price yet (kept as drafts, hidden from customers): ${stats.noPrice}`);
  console.log(`Skipped: ${stats.skipped.length}`);
  stats.skipped.slice(0, 20).forEach((s) => console.log(`   - ${s}`));
  if (stats.newCategories.length) console.log(`New categories: ${stats.newCategories.join(', ')}`);
  if (stats.warnings.length) {
    const shown = stats.warnings.filter((w) => !w.includes('no price yet'));
    console.log(`Warnings: ${shown.length}`);
    shown.slice(0, 20).forEach((w) => console.log(`   - ${w}`));
  }
}

run()
  .catch((err) => {
    console.error('Import failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
