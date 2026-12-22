import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import Logo from '../common/Logo';
import { brand } from '../../config/brand';

const item = 'text-sm text-white/70 transition hover:text-white';
const heading = 'mb-3 text-sm font-bold uppercase tracking-wider text-white';

export default function Footer() {
  return (
    <footer className="bg-brand-navy text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div>
          <Logo light showTagline />
          <p className="mt-4 text-sm text-white/70">
            Shop high-quality educational flashcards for kids and students. Engaging, durable and fun study tools.
          </p>
          <p className="mt-3 text-xs font-semibold text-white/60">{brand.company}</p>
        </div>
        <div>
          <h4 className={heading}>Shortcuts</h4>
          <ul className="space-y-2">
            <li><Link className={item} to="/">Home</Link></li>
            <li><Link className={item} to="/our-products">Shop Now</Link></li>
            <li><Link className={item} to="/about-us">About Us</Link></li>
            <li><Link className={item} to="/faq">FAQ</Link></li>
            <li><Link className={item} to="/contact-us">Contact Us</Link></li>
            <li><Link className={item} to="/blog">Blog</Link></li>
          </ul>
        </div>
        <div>
          <h4 className={heading}>Policies</h4>
          <ul className="space-y-2">
            <li><Link className={item} to="/terms-and-conditions">Terms &amp; Conditions</Link></li>
            <li><Link className={item} to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link className={item} to="/refund-policy">Return &amp; Refund Policy</Link></li>
            <li><Link className={item} to="/shipping-policy">Shipping Policy</Link></li>
          </ul>
        </div>
        <div>
          <h4 className={heading}>Contact Us</h4>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-brand-orange-light" />{brand.contact.address}</li>
            {brand.contact.phones.map((p) => (
              <li key={p} className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-brand-orange-light" /><a href={`tel:${p.replace(/\s/g, '')}`} className="hover:text-white">{p}</a></li>
            ))}
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0 text-brand-orange-light" /><a href={`mailto:${brand.contact.email}`} className="hover:text-white">{brand.contact.email}</a></li>
          </ul>
          <div className="mt-4 flex gap-4 text-sm">
            <a className={item} href={brand.social.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
            <a className={item} href={brand.social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} All Rights Reserved. {brand.company}
      </div>
    </footer>
  );
}