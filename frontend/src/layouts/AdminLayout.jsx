import { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Tags, Package, ShoppingBag, Truck, Users, FileText, Newspaper, Inbox, Settings, Store, LogOut, Menu, X,
} from 'lucide-react';
import Logo from '../components/common/Logo';
import useAuth from '../hooks/useAuth';

const nav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/deliveries', label: 'Deliveries', icon: Truck },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/pages', label: 'Pages', icon: FileText },
  { to: '/admin/posts', label: 'Blog', icon: Newspaper },
  { to: '/admin/messages', label: 'Messages', icon: Inbox },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
    isActive ? 'bg-brand-warm text-white shadow-glow' : 'text-white/75 hover:bg-white/10 hover:text-white'
  }`;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  const sidebar = (
    <div className="flex h-full flex-col overflow-y-auto bg-brand-navy p-4 text-white">
      <div className="px-2 py-3"><Logo light showTagline /><p className="mt-2 text-xs font-semibold uppercase tracking-widest text-white/50">Admin</p></div>
      <nav className="mt-4 flex flex-1 flex-col gap-1" aria-label="Admin">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={linkClass} onClick={() => setOpen(false)}><Icon className="h-5 w-5" />{label}</NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-white/10 pt-4">
        <Link to="/" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-white/75 hover:bg-white/10"><Store className="h-5 w-5" />View store</Link>
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-white/75 hover:bg-white/10"><LogOut className="h-5 w-5" />Logout</button>
        <p className="truncate px-4 pt-2 text-xs text-white/40">{user?.email || user?.phoneNumber}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-mist lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar}</aside>
        </div>
      )}

      <header className="sticky top-0 z-40 flex h-[72px] items-center gap-3 border-b border-slate-100 bg-white px-4 lg:hidden">
        <button onClick={() => setOpen((o) => !o)} aria-label="Toggle admin menu" className="rounded-full p-2 hover:bg-brand-mist">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
        <Logo />
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">Admin</span>
      </header>

      <main className="p-4 sm:p-6 lg:p-8"><Outlet /></main>
    </div>
  );
}