import { AnimatePresence, motion } from 'motion/react';
import { Cookie, SlidersHorizontal } from 'lucide-react';
import { LegalDocSlug } from '../data/legalDocuments';

interface CookieConsentBannerProps {
  visible: boolean;
  onAcceptAll: () => void;
  onEssentialOnly: () => void;
  onOpenPreferences: () => void;
  onOpenLegalDoc: (slug: LegalDocSlug) => void;
}

/**
 * Barra discreta de consentimiento de cookies con bloqueo preventivo (Opt-In)
 * para Google Analytics y Meta Pixel. Diseñada para no invadir la pantalla ni superar el 15% móvil.
 */
export function CookieConsentBanner({
  visible,
  onAcceptAll,
  onEssentialOnly,
  onOpenPreferences,
  onOpenLegalDoc,
}: CookieConsentBannerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          role="region"
          aria-label="Aviso de privacidad y cookies"
          className="fixed bottom-0 inset-x-0 z-40 border-t border-[#262626] bg-[#121212]/98 backdrop-blur-md shadow-2xl"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Cookie className="w-4 h-4 text-[#D9A45B] shrink-0 mt-0.5 hidden sm:block" aria-hidden="true" />
              <p className="text-xs text-[#D4D4D8] leading-snug">
                Usamos almacenamiento esencial y, solo si aceptas, cookies de analítica y marketing (Google Analytics y Meta Pixel). Consulta nuestra{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegalDoc('cookies')}
                  className="text-[#D9A45B] hover:text-[#E8BC7B] underline underline-offset-2 cursor-pointer font-medium"
                >
                  Política de Cookies
                </button>
                .
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenPreferences}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B]/60 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>Configurar</span>
              </button>
              <button
                type="button"
                onClick={onEssentialOnly}
                className="inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-[#FAFAFA] bg-[#080808] border border-[#262626] hover:border-[#D9A45B] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Solo esenciales
              </button>
              <button
                type="button"
                onClick={onAcceptAll}
                className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Aceptar todas
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
