import { Link } from 'react-router-dom';
import { Target, Brain, Lightbulb, Heart, TrendingUp, ArrowRight } from 'lucide-react';
import logo from '../../assets/rbiq-logo.jpeg';
import { brand } from '../../config/brand';

const pillars = [
  { icon: Target, label: 'Focus', color: 'text-brand-blue' },
  { icon: Brain, label: 'Memory', color: 'text-brand-green' },
  { icon: Lightbulb, label: 'Creativity', color: 'text-brand-orange' },
  { icon: Heart, label: 'Confidence', color: 'text-brand-purple' },
  { icon: TrendingUp, label: 'Lifelong Learning', color: 'text-brand-teal' },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-mist to-white">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-blue-light/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-brand-orange/20 blur-3xl" />

      <div className="container-page relative grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div className="animate-fade-up">
          <span className="inline-block rounded-full bg-brand-blue/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-blue">
            {brand.shopLine}
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            Every Home a <span className="text-gradient-warm">Genius Lab</span>
          </h1>
          <p className="mt-2 font-display text-xl font-semibold text-brand-blue">Learn Smarter. Remember Better.</p>
          <p className="mt-4 max-w-xl text-lg text-slate-600">{brand.heroSub}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/our-products" className="btn-primary">Shop Now <ArrowRight className="h-4 w-4" /></Link>
            <a href="#categories" className="btn-secondary">Browse Categories</a>
          </div>

          <ul className="mt-10 grid max-w-lg grid-cols-5 gap-2 sm:gap-4">
            {pillars.map(({ icon: Icon, label, color }) => (
              <li key={label} className="flex flex-col items-center text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-soft"><Icon className={`h-6 w-6 ${color}`} /></span>
                <span className="mt-2 text-[10px] font-bold uppercase leading-tight tracking-wide text-brand-navy sm:text-xs">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md animate-float">
          <div className="absolute inset-4 rounded-[3rem] bg-brand-warm opacity-20 blur-2xl" />
          <div className="relative rounded-[2.5rem] bg-white p-4 shadow-soft">
            <img src={logo} alt="RBIQ – Right Brain Intelligence Quotient" className="w-full mix-blend-multiply" />
          </div>
        </div>
      </div>

      <div className="container-page pb-8">
        <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-1 rounded-3xl bg-brand-navy px-6 py-3 text-center text-sm font-bold uppercase tracking-wide sm:flex-row sm:gap-3 sm:rounded-full">
          <span className="text-white">{brand.routine}</span>
          <span><span className="text-brand-blue-light">{brand.promise[0]}</span> <span className="text-brand-orange-light">{brand.promise[1]}</span></span>
        </div>
      </div>
    </section>
  );
}