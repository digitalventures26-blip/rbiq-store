import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Brain, Video, Truck, ShieldCheck, ChevronDown, Star } from 'lucide-react';
import useFetch from '../../hooks/useFetch';

const why = [
  { icon: Brain, title: 'Right-brain focused', text: 'Visual, colourful cards that train focus, memory and imagination.', color: 'bg-brand-cool' },
  { icon: Video, title: 'Video learning', text: 'Selected sets unlock guided videos after you buy.', color: 'bg-brand-warm' },
  { icon: Truck, title: 'Delivered to your door', text: 'Choose any saved address or use your current location.', color: 'bg-gradient-to-br from-brand-green to-brand-teal' },
  { icon: ShieldCheck, title: 'Secure payments', text: 'Pay with UPI, cards or net banking through Razorpay.', color: 'bg-gradient-to-br from-brand-purple to-brand-pink' },
];

const steps = [
  ['Browse', 'Find cards by category or search.'],
  ['Order', 'Pick your delivery address and pay securely.'],
  ['Receive', 'Track your order until it arrives.'],
  ['Learn', 'Practise 10 minutes morning and evening.'],
];

const faqs = [
  ['How do I access the videos?', 'After your payment is verified, the videos for that product unlock under My Learning.'],
  ['Can I deliver to a different address?', 'Yes. Save several addresses, or use your current location at checkout and edit the details.'],
  ['Which payment methods can I use?', 'UPI, debit and credit cards, net banking and other methods supported by Razorpay.'],
  ['Can I cancel an order?', 'You can cancel while the order is still eligible under our cancellation policy.'],
  ['Do you deliver outside India?', 'Currently we deliver within India.'],
];

export function WhyChoose() {
  return (
    <section className="container-page mt-20">
      <h2 className="section-title text-center">Why Choose <span className="text-gradient-warm">RBIQ?</span></h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {why.map(({ icon: Icon, title, text, color }) => (
          <div key={title} className="card p-6 transition hover:-translate-y-1">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white ${color}`}><Icon className="h-6 w-6" /></span>
            <h3 className="mt-4 text-lg font-bold">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="mt-20 bg-brand-mist py-16">
      <div className="container-page">
        <h2 className="section-title text-center">How It <span className="text-gradient-cool">Works</span></h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-warm font-display text-xl font-extrabold text-white shadow-glow">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{t}</h3>
              <p className="mt-1 text-sm text-slate-500">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// Loads real, approved customer reviews. The section stays hidden until reviews exist.
export function Testimonials() {
  const { data } = useFetch('/reviews/featured?limit=3');
  if (!data?.length) return null;

  return (
    <section className="container-page mt-20">
      <h2 className="section-title text-center">What Families <span className="text-gradient-warm">Say</span></h2>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {data.map((r) => (
          <figure key={r._id} className="card p-6">
            <div className="flex gap-0.5 text-brand-orange-light" aria-label={`${r.rating} out of 5 stars`}>
              {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
            </div>
            <blockquote className="mt-3 text-sm text-slate-600">{r.comment}</blockquote>
            <figcaption className="mt-4 text-sm font-bold text-brand-navy">{r.userName}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function FAQ() {
  const [openIdx, setOpenIdx] = useState(0);
  return (
    <section className="container-page mt-20 max-w-3xl">
      <h2 className="section-title text-center">Frequently Asked <span className="text-gradient-cool">Questions</span></h2>
      <div className="mt-8 space-y-3">
        {faqs.map(([q, a], i) => (
          <div key={q} className="card overflow-hidden">
            <button className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-brand-navy"
                    onClick={() => setOpenIdx(openIdx === i ? -1 : i)} aria-expanded={openIdx === i}>
              {q}
              <ChevronDown className={`h-5 w-5 shrink-0 text-brand-blue transition ${openIdx === i ? 'rotate-180' : ''}`} />
            </button>
            {openIdx === i && <p className="px-5 pb-4 text-sm text-slate-600">{a}</p>}
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-sm"><Link to="/faq" className="font-semibold text-brand-blue hover:underline">See all FAQs →</Link></p>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="container-page mt-20 mb-0 pb-20">
      <div className="rounded-[2rem] bg-brand-cool px-6 py-12 text-center text-white shadow-soft">
        <h2 className="text-2xl font-extrabold !text-white sm:text-3xl">Start the first step today…</h2>
        <p className="mt-2 text-white/80">Where learning meets unlimited potential</p>
        <Link to="/contact-us" className="btn-primary mt-6">Contact Us Today</Link>
      </div>
    </section>
  );
}