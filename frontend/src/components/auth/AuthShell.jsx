import Logo from '../common/Logo';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="bg-gradient-to-b from-brand-mist to-white py-10 sm:py-16">
      <div className="container-page">
        <div className="card mx-auto w-full max-w-md p-6 sm:p-8">
          <div className="flex justify-center"><Logo /></div>
          <h1 className="mt-4 text-center text-2xl font-extrabold">{title}</h1>
          {subtitle && <p className="mt-1 text-center text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </div>
    </div>
  );
}