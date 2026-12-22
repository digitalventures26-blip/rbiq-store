import { useEffect, useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import api from '../../services/api';
import useFetch from '../../hooks/useFetch';
import RichText from '../../components/common/RichText';
import { brand } from '../../config/brand';
import { isEmail } from '../../utils/validators';

const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20';
const label = 'mb-1 block text-sm font-semibold text-brand-navy';
const BLANK = { name: '', email: '', phone: '', subject: '', message: '', website: '' };

export default function Contact() {
  const { data: page } = useFetch('/pages/contact-us');
  const [v, setV] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, sent: false, error: '' });

  useEffect(() => { document.title = 'Contact Us – RBIQ'; }, []);

  const set = (key) => (e) => setV((c) => ({ ...c, [key]: key === 'phone' ? e.target.value.replace(/[^\d+\s]/g, '') : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (v.name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!isEmail(v.email)) errs.email = 'Please enter a valid email address.';
    const digits = v.phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (digits && !/^[6-9]\d{9}$/.test(digits)) errs.phone = 'Enter a valid 10-digit mobile number, or leave it empty.';
    if (v.message.trim().length < 10) errs.message = 'Please write at least 10 characters.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setState({ busy: true, sent: false, error: '' });
    try {
      await api.post('/contact', v);
      setV(BLANK);
      setState({ busy: false, sent: true, error: '' });
    } catch (err) {
      const limited = err.response?.status === 429;
      setState({ busy: false, sent: false, error: limited ? 'You have sent several messages recently. Please try again later.' : err.response?.data?.message || 'Could not send your message. Please try again.' });
    }
  };

  const err = (k) => errors[k] && <p className="mt-1 text-xs font-medium text-red-600" role="alert">{errors[k]}</p>;

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{page?.title || 'Contact Us'}</h1>
      <div className="mt-3 max-w-2xl">{page?.content && <RichText text={page.content} />}</div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <form onSubmit={submit} className="card space-y-4 p-6" noValidate>
          {state.sent && <p className="rounded-2xl bg-green-50 p-3 text-sm font-semibold text-green-800" role="status">Thank you! Your message has been sent. We will get back to you soon.</p>}
          {state.error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{state.error}</p>}

          {/* Honeypot: hidden from people, bots fill it in. */}
          <div className="absolute left-[-9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            <label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} /></label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="c-name" className={label}>Your name *</label><input id="c-name" className={input} value={v.name} onChange={set('name')} maxLength={100} autoComplete="name" />{err('name')}</div>
            <div><label htmlFor="c-email" className={label}>Email *</label><input id="c-email" type="email" className={input} value={v.email} onChange={set('email')} maxLength={150} autoComplete="email" />{err('email')}</div>
            <div><label htmlFor="c-phone" className={label}>Mobile (optional)</label><input id="c-phone" className={input} value={v.phone} onChange={set('phone')} maxLength={16} autoComplete="tel" />{err('phone')}</div>
            <div><label htmlFor="c-subject" className={label}>Subject (optional)</label><input id="c-subject" className={input} value={v.subject} onChange={set('subject')} maxLength={150} /></div>
          </div>
          <div><label htmlFor="c-message" className={label}>Message *</label><textarea id="c-message" rows={6} className={input} value={v.message} onChange={set('message')} maxLength={2000} />{err('message')}<p className="mt-1 text-right text-xs text-slate-400">{v.message.length}/2000</p></div>
          <button className="btn-primary" disabled={state.busy}>{state.busy ? 'Sending…' : 'Send message'}</button>
        </form>

        <aside className="card h-fit space-y-4 p-6 text-sm">
          <h2 className="text-lg font-bold">Our details</h2>
          <p className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-brand-blue" />{brand.contact.address}</p>
          {brand.contact.phones.map((p) => (
            <p key={p} className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-brand-blue" /><a href={`tel:${p.replace(/\s/g, '')}`} className="hover:text-brand-blue">{p}</a></p>
          ))}
          <p className="flex gap-2"><Mail className="h-4 w-4 shrink-0 text-brand-blue" /><a href={`mailto:${brand.contact.email}`} className="break-all hover:text-brand-blue">{brand.contact.email}</a></p>
          <a href={`https://wa.me/${brand.contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full"><MessageCircle className="h-4 w-4" />Chat on WhatsApp</a>
        </aside>
      </div>
    </div>
  );
}