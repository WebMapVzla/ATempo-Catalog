import { ArrowLeft, Cookie, MessageCircle, Scale } from 'lucide-react';
import { storeConfig, buildWhatsAppUrl } from '../config/store';
import {
  LEGAL_DOCUMENTS,
  LEGAL_DOC_LIST,
  LegalDocSlug,
} from '../data/legalDocuments';
import { CookieConsentPreferences } from '../utils/cookieConsent';

interface LegalCenterViewProps {
  activeDoc: LegalDocSlug;
  cookieConsent: CookieConsentPreferences | null;
  onSelectDoc: (slug: LegalDocSlug) => void;
  onOpenCookiePreferences: () => void;
  onExitToCatalog: () => void;
}

export function LegalCenterView({
  activeDoc,
  cookieConsent,
  onSelectDoc,
  onOpenCookiePreferences,
  onExitToCatalog,
}: LegalCenterViewProps) {
  const doc = LEGAL_DOCUMENTS[activeDoc];

  const handleScrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#FAFAFA] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#262626] bg-[#080808]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onExitToCatalog}
            className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A45B] rounded"
          >
            <img
              src="/images/brand/atempo-logo.png"
              alt={`Logotipo de ${storeConfig.storeName}`}
              className="w-8 h-8 rounded-full object-cover ring-1 ring-[#D9A45B]/50"
              referrerPolicy="no-referrer"
            />
            <span className="font-display text-sm sm:text-base font-semibold tracking-[0.2em] text-[#FAFAFA]">
              {storeConfig.storeName.toUpperCase()}
            </span>
          </button>

          <button
            type="button"
            onClick={onExitToCatalog}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al Catálogo
          </button>
        </div>
      </header>

      {/* Document Navigation & Header */}
      <div className="border-b border-[#262626] bg-[#0C0C0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
          <div className="space-y-3 max-w-3xl">
            <p className="text-xs tracking-[0.2em] text-[#D9A45B] font-medium">
              Centro Legal y Transparencia
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#FAFAFA] tracking-[0.03em]">
              {doc.title}
            </h1>
            <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
              {doc.summary}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A1A1AA]">
              <span>Última actualización: {storeConfig.legalLastUpdated}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Versión {storeConfig.legalVersion}</span>
              <span aria-hidden="true">·</span>
              <span>{storeConfig.legalJurisdiction}</span>
            </div>
          </div>

          {/* Interactive Document Selector Tabs */}
          <nav
            aria-label="Documentos legales de ATempo"
            className="flex flex-wrap items-center gap-2 pt-2"
          >
            {LEGAL_DOC_LIST.map((item) => {
              const isActive = item.slug === activeDoc;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onSelectDoc(item.slug)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-4 py-2.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#D9A45B] text-[#080808] border-[#D9A45B] font-semibold'
                      : 'bg-[#121212] text-[#A1A1AA] border-[#262626] hover:border-[#D9A45B]/60 hover:text-[#FAFAFA]'
                  }`}
                >
                  {item.shortTitle}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Reading Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Desktop Index */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24 space-y-6">
            <div className="bg-[#121212] border border-[#262626] rounded-lg p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FAFAFA] tracking-[0.14em] uppercase">
                <Scale className="w-4 h-4 text-[#D9A45B]" aria-hidden="true" />
                <span>Contenido del documento</span>
              </div>
              <ol className="space-y-2.5 text-sm">
                {doc.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#legal-${section.id}`}
                      onClick={(e) => handleScrollToSection(e, `legal-${section.id}`)}
                      className="flex items-baseline gap-2.5 text-[#A1A1AA] hover:text-[#D9A45B] transition-colors leading-snug"
                    >
                      <span className="text-xs font-mono tabular-nums text-[#D9A45B]/80 shrink-0">
                        {section.number}.
                      </span>
                      <span>{section.heading}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-[#121212] border border-[#262626] rounded-lg p-5 space-y-3">
              <h2 className="font-display text-sm font-semibold text-[#FAFAFA]">
                Privacidad y Cookies
              </h2>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                {cookieConsent
                  ? `Estado actual: Esenciales activas · Analíticas ${
                      cookieConsent.analytics ? 'permitidas' : 'bloqueadas'
                    } · Marketing ${cookieConsent.marketing ? 'permitido' : 'bloqueado'}.`
                  : 'Aún no has guardado una preferencia de cookies opcionales.'}
              </p>
              <button
                type="button"
                onClick={onOpenCookiePreferences}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#FAFAFA] bg-[#080808] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors cursor-pointer whitespace-nowrap"
              >
                <Cookie className="w-3.5 h-3.5 text-[#D9A45B]" />
                Gestionar preferencias de cookies
              </button>
            </div>
          </aside>

          {/* Reading Column (65–75ch optimal editorial prose measure) */}
          <article className="lg:col-span-8 max-w-[72ch] space-y-10">
            {doc.sections.map((section) => (
              <section
                key={section.id}
                id={`legal-${section.id}`}
                className="scroll-mt-24 pb-8 border-b border-[#262626] last:border-b-0 space-y-4"
              >
                <h2 className="font-display text-lg sm:text-xl font-semibold text-[#FAFAFA] tracking-[0.02em]">
                  <span className="text-[#D9A45B] mr-2 tabular-nums">{section.number}.</span>
                  {section.heading}
                </h2>
                <div className="space-y-3.5 text-[15px] sm:text-base text-[#D4D4D8] leading-[1.7]">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-1 text-[15px] text-[#D4D4D8] leading-[1.65] list-disc pl-5 marker:text-[#D9A45B]">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Structured Cookie Inventory Table */}
            {doc.cookieTable && doc.cookieTable.length > 0 && (
              <section className="space-y-4 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display text-lg sm:text-xl font-semibold text-[#FAFAFA]">
                    Detalle de Cookies y Almacenamiento
                  </h2>
                  <button
                    type="button"
                    onClick={onOpenCookiePreferences}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                  >
                    <Cookie className="w-3.5 h-3.5" />
                    Configurar cookies
                  </button>
                </div>

                <div className="bg-[#121212] border border-[#262626] rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-[#080808] border-b border-[#262626] text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                          <th className="py-3 px-4 font-semibold">Registro</th>
                          <th className="py-3 px-4 font-semibold">Categoría</th>
                          <th className="py-3 px-4 font-semibold">Proveedor</th>
                          <th className="py-3 px-4 font-semibold">Finalidad</th>
                          <th className="py-3 px-4 font-semibold">Vigencia</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#262626] text-[#D4D4D8]">
                        {doc.cookieTable.map((row) => (
                          <tr key={row.name}>
                            <td className="py-3 px-4 font-mono text-xs text-[#FAFAFA] whitespace-nowrap">
                              {row.name}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap text-[#D9A45B] font-medium">
                              {row.category}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap text-[#A1A1AA]">
                              {row.provider}
                            </td>
                            <td className="py-3 px-4 leading-relaxed min-w-[220px]">
                              {row.purpose}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap text-[#A1A1AA] tabular-nums">
                              {row.duration}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* Direct Legal Contact Card */}
            <div className="bg-[#121212] border border-[#262626] rounded-lg p-6 space-y-4">
              <div className="space-y-1.5">
                <h2 className="font-display text-base font-semibold text-[#FAFAFA]">
                  ¿Tienes dudas sobre estas condiciones o tus datos?
                </h2>
                <p className="text-sm text-[#A1A1AA] leading-relaxed">
                  Para consultas legales, aclaratorias previas al pago o solicitudes de acceso y eliminación de datos personales (derechos ARCO), comunícate directamente con nuestro canal oficial.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  WhatsApp {storeConfig.whatsappDisplay}
                </a>
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] rounded transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Cookie className="w-3.5 h-3.5 text-[#D9A45B]" />
                  Preferencias de Cookies
                </button>
              </div>
            </div>
          </article>
        </div>
      </main>

      <footer className="border-t border-[#262626] bg-[#050505] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A1A1AA]/80">
          <p>
            © {new Date().getFullYear()} {storeConfig.storeName} {storeConfig.country}. Todos los derechos reservados.
          </p>
          <p>
            Aviso informativo de comercio electrónico · {storeConfig.storeCity}
          </p>
        </div>
      </footer>
    </div>
  );
}
