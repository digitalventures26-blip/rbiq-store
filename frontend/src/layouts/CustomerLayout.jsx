import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import Navbar from '../components/layout/NavBar';
import Footer from '../components/layout/Footer';
import WhatsAppButton from '../components/common/WhatsAppButton';
import VerifyEmailBanner from '../components/auth/VerifyEmailBanner';
import useCart from '../hooks/useCart';

export default function CustomerLayout() {
  const { pathname } = useLocation();
  const { itemCount } = useCart();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <Navbar cartCount={itemCount} />
      <VerifyEmailBanner />
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}