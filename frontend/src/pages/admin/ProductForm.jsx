import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import ImageUploader from '../../components/admin/ImageUploader';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/emptyState';

const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20';
const label = 'mb-1 block text-sm font-semibold text-brand-navy';

const blank = {
  name: '', categoryIds: [], shortDescription: '', description: '', featuresText: '', attributesText: '', sku: '', brand: 'RBIQ',
  tagsText: '', pieceCount: 0, images: [], previewVideo: '', sellingPrice: '', originalPrice: '', discountPrice: '',
  stockQuantity: 0, deliveryType: 'physical', status: 'draft', featured: false,
};

const toForm = (p) => ({
  name: p.name || '', categoryIds: (p.categoryIds || []).map(String), shortDescription: p.shortDescription || '', description: p.description || '',
  featuresText: (p.features || []).join('\n'), attributesText: (p.attributes || []).map((a) => `${a.name}: ${a.value}`).join('\n'),
  sku: p.sku || '', brand: p.brand || '', tagsText: (p.tags || []).join(', '), pieceCount: p.pieceCount ?? 0, images: p.images || [],
  previewVideo: p.previewVideo || '', sellingPrice: p.sellingPrice ?? '', originalPrice: p.originalPrice ?? '', discountPrice: p.discountPrice ?? '',
  stockQuantity: p.stockQuantity ?? 0, deliveryType: p.deliveryType || 'physical', status: p.status || 'draft', featured: Boolean(p.featured),
});

const toPayload = (f) => ({
  name: f.name.trim(), categoryIds: f.categoryIds, shortDescription: f.shortDescription.trim(), description: f.description.trim(),
  features: f.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
  attributes: f.attributesText.split('\n').map((line) => {
    const i = line.indexOf(':');
    return i > 0 ? { name: line.slice(0, i).trim(), value: line.slice(i + 1).trim() } : null;
  }).filter(Boolean),
  sku: f.sku.trim(), brand: f.brand.trim(), tags: f.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
  pieceCount: Number(f.pieceCount) || 0, images: f.images, previewVideo: f.previewVideo.trim(),
  sellingPrice: f.sellingPrice, originalPrice: f.originalPrice, discountPrice: f.discountPrice,
  stockQuantity: Number(f.stockQuantity) || 0, deliveryType: f.deliveryType, status: f.status, featured: f.featured,
});

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: product, loading: loadingProduct, error: productError } = useFetch(id ? `/admin/products/${id}` : null);
  const { data: categories } = useFetch('/admin/categories');
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { document.title = id ? 'Admin – Edit product' : 'Admin – New product'; }, [id]);
  useEffect(() => { if (product) setForm(toForm(product)); }, [product]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const toggleCategory = (cid) =>
    setForm((f) => ({ ...f, categoryIds: f.categoryIds.includes(cid) ? f.categoryIds.filter((c) => c !== cid) : [...f.categoryIds, cid] }));

  const save = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!form.name.trim()) return setMessage('Please enter the product name.');
    if (form.sellingPrice === '' || Number(form.sellingPrice) < 0) return setMessage('Please enter the selling price.');
    if (form.status === 'published' && !form.categoryIds.length) return setMessage('Choose at least one category before publishing.');
    setSaving(true);
    try {
      if (id) await api.put(`/admin/products/${id}`, toPayload(form));
      else await api.post('/admin/products', toPayload(form));
      navigate('/admin/products');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save the product.');
      setSaving(false);
    }
    return undefined;
  };

  if (id && loadingProduct) return <PageLoader />;
  if (id && productError) return <EmptyState title="Could not load this product" message={productError} />;

  return (
    <form onSubmit={save} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/products" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue"><ArrowLeft className="h-4 w-4" />All products</Link>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{id ? 'Edit product' : 'New product'}</h1>
        </div>
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button>
      </div>

      {message && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{message}</p>}

      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-bold">Basics</h2>
        <div><label className={label}>Product name *</label><input className={input} value={form.name} onChange={set('name')} maxLength={150} /></div>
        <div>
          <label className={label}>Categories</label>
          <div className="flex flex-wrap gap-2">
            {categories?.map((c) => (
              <button type="button" key={c._id} onClick={() => toggleCategory(c._id)} aria-pressed={form.categoryIds.includes(c._id)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${form.categoryIds.includes(c._id) ? 'border-brand-blue bg-brand-blue text-white' : 'border-slate-200 text-slate-600 hover:border-brand-blue'}`}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
        <div><label className={label}>Short description</label><textarea rows={2} className={input} value={form.shortDescription} onChange={set('shortDescription')} maxLength={300} /></div>
        <div><label className={label}>Full description</label><textarea rows={6} className={input} value={form.description} onChange={set('description')} maxLength={10000} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={label}>Feature bullets (one per line)</label><textarea rows={4} className={input} value={form.featuresText} onChange={set('featuresText')} /></div>
          <div><label className={label}>Extra details (one per line, as “Name: value”)</label><textarea rows={4} className={input} placeholder="Material: Laminated card" value={form.attributesText} onChange={set('attributesText')} /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className={label}>SKU</label><input className={input} value={form.sku} onChange={set('sku')} /></div>
          <div><label className={label}>Brand</label><input className={input} value={form.brand} onChange={set('brand')} /></div>
          <div><label className={label}>Cards in set</label><input type="number" min="0" className={input} value={form.pieceCount} onChange={set('pieceCount')} /></div>
        </div>
        <div><label className={label}>Search tags (comma separated)</label><input className={input} value={form.tagsText} onChange={set('tagsText')} /></div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-bold">Images and video</h2>
        <ImageUploader images={form.images} onChange={(images) => setForm((f) => ({ ...f, images }))} folder="products" />
        <div><label className={label}>Preview video link (https://, optional, public)</label><input className={input} value={form.previewVideo} onChange={set('previewVideo')} placeholder="https://…" /></div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-bold">Price and stock</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className={label}>Selling price (₹) *</label><input type="number" min="0" step="0.01" className={input} value={form.sellingPrice} onChange={set('sellingPrice')} /></div>
          <div><label className={label}>Discount price (₹)</label><input type="number" min="0" step="0.01" className={input} value={form.discountPrice} onChange={set('discountPrice')} placeholder="Optional, lower than selling price" /></div>
          <div><label className={label}>Original price / MRP (₹)</label><input type="number" min="0" step="0.01" className={input} value={form.originalPrice} onChange={set('originalPrice')} placeholder="Optional" /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className={label}>Stock quantity</label><input type="number" min="0" className={input} value={form.stockQuantity} onChange={set('stockQuantity')} /></div>
          <div><label className={label}>Delivery type</label>
            <select className={input} value={form.deliveryType} onChange={set('deliveryType')}>
              <option value="physical">Physical (delivered)</option><option value="digital">Digital (videos only)</option><option value="combined">Physical + videos</option>
            </select></div>
          <div><label className={label}>Status</label>
            <select className={input} value={form.status} onChange={set('status')}><option value="draft">Draft (hidden)</option><option value="published">Published</option></select></div>
        </div>
        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-brand-blue" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} />Featured product</label>
      </section>

      <div className="flex gap-3">
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button>
        <Link to="/admin/products" className="btn-secondary">Cancel</Link>
      </div>
    </form>
  );
}