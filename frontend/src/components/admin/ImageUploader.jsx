import { useState } from 'react';
import { ImagePlus, Star, X } from 'lucide-react';
import api from '../../services/api';

// images: array of https URLs. The first image is the main one.
export default function ImageUploader({ images, onChange, max = 8, folder = 'products' }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState('');

  const upload = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, Math.max(0, max - images.length));
    e.target.value = '';
    if (!files.length) return;
    setError('');
    setBusy(true);
    try {
      const urls = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('folder', folder); // must come before the file
        fd.append('image', file);
        const res = await api.post('/admin/uploads/image', fd);
        urls.push(res.data.data.url);
      }
      onChange([...images, ...urls]);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const addLink = () => {
    const url = link.trim();
    if (!/^https:\/\//i.test(url)) return setError('Paste a link that starts with https://');
    if (images.length >= max) return setError(`You can add up to ${max} images.`);
    setError('');
    onChange([...images, url]);
    return setLink('');
  };

  const remove = (i) => onChange(images.filter((_, idx) => idx !== i));
  const makeMain = (i) => onChange([images[i], ...images.filter((_, idx) => idx !== i)]);

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <div key={`${src}-${i}`} className="group relative h-24 w-24 overflow-hidden rounded-2xl border border-slate-200 bg-brand-mist">
            <img src={src} alt="" className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute left-1 top-1 rounded-full bg-brand-blue px-2 py-0.5 text-[10px] font-bold text-white">Main</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-1 opacity-0 transition group-hover:opacity-100">
              {i !== 0 ? <button type="button" onClick={() => makeMain(i)} aria-label="Make main image" className="text-white"><Star className="h-4 w-4" /></button> : <span />}
              <button type="button" onClick={() => remove(i)} aria-label="Remove image" className="text-white"><X className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        {images.length < max && (
          <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-500 hover:border-brand-blue hover:text-brand-blue">
            <ImagePlus className="h-6 w-6" />{busy ? 'Uploading…' : 'Upload'}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple={max > 1} className="sr-only" onChange={upload} disabled={busy} />
          </label>
        )}
      </div>

      <div className="mt-3 flex gap-2">
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="…or paste an image link (https://)"
               className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-blue" />
        <button type="button" onClick={addLink} className="btn-secondary !px-4 !py-2">Add</button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>}
      <p className="mt-2 text-xs text-slate-400">JPG, PNG or WebP, up to 5 MB each. The first image is shown on product cards.</p>
    </div>
  );
}