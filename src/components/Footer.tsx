import { Cookie, Instagram, MessageCircle, ShieldCheck } from 'lucide-react';
import { storeConfig, isConfiguredValue, buildWhatsAppUrl } from '../config/store';
import { LEGAL_DOC_LIST, LegalDocSlug } from '../data/legalDocuments';

interface FooterProps {
  onOpenAdmin?: () => void;
  onOpenLegalDoc?: (slug: LegalDocSlug) => void;
  onOpenCookiePreferences?: () => void;
}

export function Footer({
  onOpenAdmin,
  onOpenLegalDoc,
  onOpenCookiePreferences,
}: FooterProps) {
  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const targetId = href.replace('#', '');
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="bg-[#050505] text-[#A1A1AA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#262626]">
          {/* Brand summary */}
          <div className="md:col-span-4 space-y-4">
            <a
              href="#inicio"
              onClick={(e) => handleAnchorClick(e, '#inicio')}
              className="inline-flex items-center gap-3"
            >
              <img
                src="/images/brand/atempo-logo.png"
                alt={`Logotipo de ${storeConfig.storeName}`}
                className="w-10 h-10 rounded-full object-cover ring-1 ring-[#D9A45B]/50"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-xl font-semibold tracking-[0.22em] text-[#FAFAFA]">
                {storeConfig.storeName.toUpperCase()}
              </span>
            </a>
            <p className="text-sm leading-relaxed max-w-sm">
              Colección de relojes para el hombre moderno.
              {isConfiguredValue(storeConfig.slogan) ? ` ${storeConfig.slogan}.` : ''}
            </p>
            {(isConfiguredValue(storeConfig.storeCity) ||
              isConfiguredValue(storeConfig.shippingPolicy)) && (
              <p className="text-xs text-[#A1A1AA]">
                {[
                  isConfiguredValue(storeConfig.storeCity) ? storeConfig.storeCity : null,
                  isConfiguredValue(storeConfig.shippingPolicy)
                    ? storeConfig.shippingPolicy
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>

          {/* Quick links */}
          <div className="md:col-span-2">
            <h2 className="font-display text-xs tracking-[0.2em] uppercase text-[#FAFAFA] font-semibold mb-4">
              Navegación
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="#coleccion"
                  onClick={(e) => handleAnchorClick(e, '#coleccion')}
                  className="hover:text-[#D9A45B] transition-colors"
                >
                  Colección Completa
                </a>
              </li>
              <li>
                <a
                  href="#edicion-automatica"
                  onClick={(e) => handleAnchorClick(e, '#edicion-automatica')}
                  className="hover:text-[#D9A45B] transition-colors"
                >
                  Edición Automática
                </a>
              </li>
              <li>
                <a
                  href="#calidad"
                  onClick={(e) => handleAnchorClick(e, '#calidad')}
                  className="hover:text-[#D9A45B] transition-colors"
                >
                  Calidad e Ingeniería
                </a>
              </li>
              <li>
                <a
                  href="#como-comprar"
                  onClick={(e) => handleAnchorClick(e, '#como-comprar')}
                  className="hover:text-[#D9A45B] transition-colors"
                >
                  Cómo Comprar
                </a>
              </li>
              {onOpenAdmin && (
                <li className="pt-1">
                  <a
                    href="#/admin"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenAdmin();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#D9A45B] transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D9A45B]" aria-hidden="true" />
                    Acceso Admin · Inventario
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Legal & Privacy links */}
          <div className="md:col-span-3">
            <h2 className="font-display text-xs tracking-[0.2em] uppercase text-[#FAFAFA] font-semibold mb-4">
              Información Legal
            </h2>
            <ul className="space-y-2.5 text-sm">
              {LEGAL_DOC_LIST.map((doc) => (
                <li key={doc.slug}>
                  <a
                    href={`#/legal/${doc.slug}`}
                    onClick={(e) => {
                      if (onOpenLegalDoc) {
                        e.preventDefault();
                        onOpenLegalDoc(doc.slug);
                      }
                    }}
                    className="hover:text-[#D9A45B] transition-colors"
                  >
                    {doc.shortTitle}
                  </a>
                </li>
              ))}
              {onOpenCookiePreferences && (
                <li className="pt-1">
                  <button
                    type="button"
                    onClick={onOpenCookiePreferences}
                    className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#D9A45B] transition-colors cursor-pointer"
                  >
                    <Cookie className="w-3.5 h-3.5 text-[#D9A45B]" aria-hidden="true" />
                    Preferencias de Cookies
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Direct contact */}
          <div className="md:col-span-3 space-y-4">
            <h2 className="font-display text-xs tracking-[0.2em] uppercase text-[#FAFAFA] font-semibold">
              Canales Oficiales
            </h2>
            <div className="flex flex-col gap-3">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center sm:justify-start gap-2.5 px-4 py-3 text-sm font-medium text-[#080808] bg-[#D9A45B] hover:bg-[#E8BC7B] rounded transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>
                  WhatsApp{' '}
                  {isConfiguredValue(storeConfig.whatsappDisplay)
                    ? storeConfig.whatsappDisplay
                    : ''}
                </span>
              </a>
              <a
                href={storeConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center sm:justify-start gap-2.5 px-4 py-3 text-sm font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span>Instagram {storeConfig.instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A1A1AA]/80">
            <p>© {new Date().getFullYear()} {storeConfig.storeName} {storeConfig.country}. Todos los derechos reservados.</p>
            <p>Catálogo informativo · Envíos exclusivos en Venezuela</p>
          </div>

          <p className="text-[11px] text-[#A1A1AA]/65 text-center sm:text-left leading-relaxed">
            {storeConfig.storeName} opera como tienda independiente en Venezuela. POEDAGAR y WINNER son marcas registradas pertenecientes a sus respectivos propietarios y se mencionan únicamente para identificar los productos comercializados.
          </p>

          <div className="pt-4 border-t border-[#262626]/70 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA]/80 text-center">
            <span>
              Página web diseñada por{' '}
              <strong className="font-semibold text-[#FAFAFA]">WebMap</strong>
            </span>
            <span aria-hidden="true" className="text-[#262626]">·</span>
            <a
              href="https://www.instagram.com/webmap.vzla"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#D9A45B] hover:text-[#E8BC7B] transition-colors font-medium"
            >
              <Instagram className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>@webmap.vzla</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

