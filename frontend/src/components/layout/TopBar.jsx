import { Mail, MessageCircle } from 'lucide-react';
import { brand } from '../../config/brand';

const link = 'flex items-center gap-1.5 transition hover:text-white';

export default function TopBar() {
  return (
    <div className="bg-brand-navy text-xs text-white/80">
      <div className="container-page flex items-center justify-between gap-4 py-2">
        <p className="hidden font-medium sm:block">{brand.shopLine}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <a className={link} href={`mailto:${brand.contact.email}`}><Mail className="h-3.5 w-3.5" />{brand.contact.email}</a>
          <a className={link} href={`https://wa.me/${brand.contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-3.5 w-3.5" />WhatsApp {brand.contact.phones[0]}
          </a>
          <a className={link} href={brand.social.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
          <a className={link} href={brand.social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
        </div>
      </div>
    </div>
  );
}