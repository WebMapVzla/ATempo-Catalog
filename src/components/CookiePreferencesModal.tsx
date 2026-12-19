import { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import {
  CookieConsentPreferences,
  getConfiguredTrackerStatus,
} from '../utils/cookieConsent';
import { LegalDocSlug } from '../data/legalDocuments';

interface CookiePreferencesModalProps {
  open: boolean;
  currentConsent: CookieConsentPreferences | null;
  onSave: (selection: { analytics: boolean; marketing: boolean }) => void;
  onOpenLegalDoc: (slug: LegalDocSlug) => void;
  onClose: () => void;
}

export function CookiePreferencesModal({
  open,
  currentConsent,
  onSave,
  onOpenLegalDoc,
  onClose,
}: CookiePreferencesModalProps) {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [marketingEnabled, setMarketingEnabled] = useState(false);

  const trackerStatus = getConfiguredTrackerStatus();

  useEffect(() => {
    if (!open) return;
    setAnalyticsEnabled(currentConsent?.analytics ?? false);
    setMarketingEnabled(currentConsent?.marketing ?? false);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, currentConsent, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-prefs-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] bg-[#121212] border-t sm:border border-[#262626] rounded-t-2xl sm:rounded-xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#262626] bg-[#080808] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Cookie className="w-4 h-4 text-[#D9A45B] shrink-0" aria-hidden="true" />
            <h2
              id="cookie-prefs-title"
              className="font-display text-lg font-semibold text-[#FAFAFA] truncate"
            >
              Preferencias de Cookies
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar preferencias de cookies"
            className="w-10 h-10 inline-flex items-center justify-center rounded border border-[#262626] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#D9A45B] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            Controla qué categorías de cookies y scripts de medición pueden activarse en tu navegador. Ningún rastreador opcional se carga sin tu permiso expreso.
          </p>

          <div className="divide-y divide-[#262626] border border-[#262626] rounded-lg bg-[#080808]">
            {/* Essential */}
            <div className="p-4 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#FAFAFA]">
                    Esenciales y funcionamiento
                  </h3>
                  <span className="text-[11px] font-medium text-[#D9A45B]">
                    Siempre activas
                  </span>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Necesarias para recordar tu elección de privacidad y mantener la visualización estable del catálogo.
                </p>
              </div>
              <div
                aria-label="Cookies esenciales siempre activas"
                className="w-11 h-6 rounded-full bg-[#D9A45B]/30 border border-[#D9A45B]/60 flex items-center justify-end px-0.5 shrink-0 mt-0.5"
              >
                <span className="w-4 h-4 rounded-full bg-[#D9A45B]" />
              </div>
            </div>

            {/* Analytics */}
            <div className="p-4 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#FAFAFA]">
                  Analíticas de navegación (Google Analytics)
                </h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Permite medir qué relojes y colecciones generan mayor interés de forma agregada para mejorar el catálogo.
                  {!trackerStatus.hasGa4Configured && (
                    <span className="block mt-1 text-[#A1A1AA]/75">
                      Integración preparada (en espera de ID de medición).
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={analyticsEnabled}
                aria-label="Activar cookies de analíticas"
                onClick={() => setAnalyticsEnabled((prev) => !prev)}
                className={`w-11 h-6 rounded-full border transition-colors flex items-center px-0.5 shrink-0 mt-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A45B] ${
                  analyticsEnabled
                    ? 'bg-[#D9A45B] border-[#D9A45B] justify-end'
                    : 'bg-[#121212] border-[#262626] justify-start'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full transition-colors ${
                    analyticsEnabled ? 'bg-[#080808]' : 'bg-[#A1A1AA]'
                  }`}
                />
              </button>
            </div>

            {/* Marketing */}
            <div className="p-4 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#FAFAFA]">
                  Marketing y campañas (Meta Pixel)
                </h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Ayuda a medir el rendimiento de anuncios en Instagram y Facebook sin compartir datos financieros.
                  {!trackerStatus.hasMetaPixelConfigured && (
                    <span className="block mt-1 text-[#A1A1AA]/75">
                      Integración preparada (en espera de ID de Pixel).
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={marketingEnabled}
                aria-label="Activar cookies de marketing"
                onClick={() => setMarketingEnabled((prev) => !prev)}
                className={`w-11 h-6 rounded-full border transition-colors flex items-center px-0.5 shrink-0 mt-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A45B] ${
                  marketingEnabled
                    ? 'bg-[#D9A45B] border-[#D9A45B] justify-end'
                    : 'bg-[#121212] border-[#262626] justify-start'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full transition-colors ${
                    marketingEnabled ? 'bg-[#080808]' : 'bg-[#A1A1AA]'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLegalDoc('cookies');
              }}
              className="text-[#D9A45B] hover:text-[#E8BC7B] underline underline-offset-2 cursor-pointer"
            >
              Leer Política de Cookies completa
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLegalDoc('privacidad');
              }}
              className="hover:text-[#FAFAFA] underline underline-offset-2 cursor-pointer"
            >
              Política de Privacidad
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-5 py-4 border-t border-[#262626] bg-[#080808] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onSave({ analytics: false, marketing: false })}
            className="px-3.5 py-2.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B]/60 rounded transition-colors cursor-pointer whitespace-nowrap"
          >
            Solo esenciales
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSave({ analytics: analyticsEnabled, marketing: marketingEnabled })}
              className="px-4 py-2.5 text-xs font-medium text-[#FAFAFA] bg-[#121212] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              Guardar selección
            </button>
            <button
              type="button"
              onClick={() => onSave({ analytics: true, marketing: true })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              Aceptar todas
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
