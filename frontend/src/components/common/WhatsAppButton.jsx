import { MessageCircle } from 'lucide-react';
import { brand } from '../../config/brand';

export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${brand.contact.whatsapp}?text=${encodeURIComponent('Hello RBIQ, I need help with flashcards.')}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-green text-white shadow-soft transition hover:scale-105"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}