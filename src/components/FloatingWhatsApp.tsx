import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../config/store';

interface FloatingWhatsAppProps {
  hidden?: boolean;
}

export function FloatingWhatsApp({ hidden = false }: FloatingWhatsAppProps) {
  if (hidden) return null;

  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp con ATempo"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 h-12 px-4 sm:px-5 rounded-full bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] shadow-lg shadow-black/60 border border-[#E8BC7B]/50 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A45B]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="text-xs font-semibold tracking-wide whitespace-nowrap hidden sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
