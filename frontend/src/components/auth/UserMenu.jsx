import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, MapPin, ShoppingBag, User, BookOpen } from 'lucide-react';
import useAuth from '../../hooks/useAuth';

export default function UserMenu() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const label = user.displayName || user.email || user.phoneNumber || 'Account';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const item = 'flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-600 hover:bg-brand-mist hover:text-brand-blue';

  return (
    <div className="group relative ml-1 hidden sm:block">
      <button className="flex items-center gap-2 rounded-full bg-brand-mist py-1.5 pl-1.5 pr-4 text-sm font-semibold text-brand-navy" aria-haspopup="menu">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-warm text-sm font-bold text-white">{label[0].toUpperCase()}</span>
        <span className="max-w-[8rem] truncate">{label}</span>
      </button>
      <div className="invisible absolute right-0 top-full z-50 w-56 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
        <div className="card p-2">
          {isAdmin && <Link to="/admin" className={`${item} font-semibold text-brand-navy`}><LayoutDashboard className="h-4 w-4" />Admin dashboard</Link>}
          <Link to="/account/profile" className={item}><User className="h-4 w-4" />My Profile</Link>
          <Link to="/account/orders" className={item}><ShoppingBag className="h-4 w-4" />My Orders</Link>
          <Link to="/account/addresses" className={item}><MapPin className="h-4 w-4" />My Addresses</Link>
          <Link to="/my-learning" className={item}><BookOpen className="h-4 w-4" />My Learning</Link>
          <button onClick={handleLogout} className={item}><LogOut className="h-4 w-4" />Logout</button>
        </div>
      </div>
    </div>
  );
}