import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Search, ShoppingCart, User, ChevronDown } from 'lucide-react';
import Logo from '../common/Logo';
import UserMenu from '../auth/UserMenu';
import useFetch from '../../hooks/useFetch';
import useAuth from '../../hooks/useAuth';

const linkClass = ({ isActive }) =>
  `rounded-full px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-brand-blue/10 text-brand-blue' : 'text-slate-600 hover:text-brand-blue'
  }`;

export default function Navbar({ cartCount = 0 }) {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false); // mobile accordion
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { data: categories } = useFetch('/categories?status=active');

  const closeAll = () => { setMenuOpen(false); setSearchOpen(false); };

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/our-products?search=${encodeURIComponent(q)}`);
    setQuery('');
    closeAll();
  };

  const handleLogout = async () => {
    await logout();
    closeAll();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" aria-label="RBIQ home" onClick={closeAll}><Logo showTagline /></Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          <NavLink to="/" end className={linkClass}>Home</NavLink>

          <div className="group relative">
            <NavLink to="/our-products" className={linkClass}>
              <span className="inline-flex items-center gap-1">Our Products <ChevronDown className="h-4 w-4" /></span>
            </NavLink>
            <div className="invisible absolute left-0 top-full z-50 w-64 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="card p-2">
                <Link to="/our-products" className="block rounded-xl px-3 py-2 text-sm font-semibold text-brand-navy hover:bg-brand-mist">All Products</Link>
                {categories?.map((c) => (
                  <Link key={c._id} to={`/product-category/${c.slug}`} className="block rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-brand-mist hover:text-brand-blue">
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <NavLink to="/about-us" className={linkClass}>About Us</NavLink>
          <NavLink to="/faq" className={linkClass}>FAQ</NavLink>
          <NavLink to="/contact-us" className={linkClass}>Contact Us</NavLink>
          <NavLink to="/blog" className={linkClass}>Blog</NavLink>
        </nav>

        <div className="flex items-center gap-1">
          <button onClick={() => setSearchOpen((s) => !s)} aria-label="Search" className="rounded-full p-2 text-brand-navy hover:bg-brand-mist">
            <Search className="h-5 w-5" />
          </button>
          <Link to="/cart" aria-label="Cart" className="relative rounded-full p-2 text-brand-navy hover:bg-brand-mist">
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-pink px-1 text-[10px] font-bold text-white">{cartCount}</span>
            )}
          </Link>
          {user ? (
            <UserMenu />
          ) : (
            <Link to="/login" className="btn-navy ml-1 hidden !px-4 !py-2 sm:inline-flex"><User className="h-4 w-4" /> Login</Link>
          )}
          <button className="rounded-full p-2 text-brand-navy hover:bg-brand-mist lg:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={menuOpen}>
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Search row */}
      {searchOpen && (
        <form onSubmit={submitSearch} className="border-t border-slate-100 bg-white">
          <div className="container-page flex gap-2 py-3">
            <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search flashcards…"
                   className="w-full rounded-full border border-slate-200 px-5 py-2.5 text-sm outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20" />
            <button className="btn-primary !px-6 !py-2.5" type="submit">Search</button>
          </div>
        </form>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="max-h-[75vh] overflow-y-auto border-t border-slate-100 bg-white px-4 pb-5 lg:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1 pt-3">
            <NavLink to="/" end className={linkClass} onClick={closeAll}>Home</NavLink>
            <button className="flex items-center justify-between rounded-full px-3 py-2 text-left text-sm font-semibold text-slate-600" onClick={() => setProductsOpen((o) => !o)} aria-expanded={productsOpen}>
              Our Products <ChevronDown className={`h-4 w-4 transition ${productsOpen ? 'rotate-180' : ''}`} />
            </button>
            {productsOpen && (
              <div className="ml-3 flex flex-col border-l-2 border-brand-mist pl-3">
                <Link to="/our-products" className="py-2 text-sm font-semibold text-brand-navy" onClick={closeAll}>All Products</Link>
                {categories?.map((c) => (
                  <Link key={c._id} to={`/product-category/${c.slug}`} className="py-2 text-sm text-slate-600" onClick={closeAll}>{c.name}</Link>
                ))}
              </div>
            )}
            <NavLink to="/about-us" className={linkClass} onClick={closeAll}>About Us</NavLink>
            <NavLink to="/faq" className={linkClass} onClick={closeAll}>FAQ</NavLink>
            <NavLink to="/contact-us" className={linkClass} onClick={closeAll}>Contact Us</NavLink>
            <NavLink to="/blog" className={linkClass} onClick={closeAll}>Blog</NavLink>
            {user ? (
              <>
                <NavLink to="/account/profile" className={linkClass} onClick={closeAll}>My Profile</NavLink>
                <NavLink to="/account/orders" className={linkClass} onClick={closeAll}>My Orders</NavLink>
                <NavLink to="/account/addresses" className={linkClass} onClick={closeAll}>My Addresses</NavLink>
                {isAdmin && <NavLink to="/admin" className={linkClass} onClick={closeAll}>Admin dashboard</NavLink>}
                <button className="btn-navy mt-3" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <Link to="/login" className="btn-primary mt-3" onClick={closeAll}>Login / Sign up</Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}