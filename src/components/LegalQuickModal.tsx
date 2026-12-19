import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { storeConfig } from '../config/store';
import { LEGAL_DOCUMENTS, LEGAL_DOC_LIST, LegalDocSlug } from '../data/legalDocuments';

interface LegalQuickModalProps {
  activeDoc: LegalDocSlug | null;
  onSelectDoc: (slug: LegalDocSlug) => void;
  onOpenFullPage: (slug: LegalDocSlug) => void;
  onClose: () => void;
}

/**
 * Visor modal rápido para consultar políticas legales directamente desde el carrito
 * sin perder los relojes seleccionados ni abandonar el flujo de pedido.
 */
export function LegalQuickModal({
  activeDoc,
  onSelectDoc,
  onOpenFullPage,
  onClose,
}: LegalQuickModalProps) {
  useEffect(() => {
    if (!activeDoc) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDoc, onClose]);

  if (!activeDoc) return null;

  const doc = LEGAL_DOCUMENTS[activeDoc];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-quick-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] bg-[#121212] border-t sm:border border-[#262626] rounded-t-2xl sm:rounded-xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#262626] bg-[#080808] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="legal-quick-modal-title"
              className="font-display text-base sm:text-lg font-semibold text-[#FAFAFA] truncate"
            >
              {doc.title}
            </h2>
            <p className="text-[11px] text-[#A1A1AA] mt-0.5 tabular-nums">
              Versión {storeConfig.legalVersion} · Actualizado el {storeConfig.legalLastUpdated}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar documento legal"
            className="w-10 h-10 inline-flex items-center justify-center rounded border border-[#262626] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#D9A45B] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Document Switcher */}
        <div className="px-5 py-3 border-b border-[#262626] bg-[#0C0C0C] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {LEGAL_DOC_LIST.map((item) => {
            const active = item.slug === activeDoc;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => onSelectDoc(item.slug)}
                className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D9A45B] text-[#080808] border-[#D9A45B] font-semibold'
                    : 'bg-[#080808] text-[#A1A1AA] border-[#262626] hover:text-[#FAFAFA]'
                }`}
              >
                {item.shortTitle}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-6">
          {doc.sections.map((section) => (
            <section key={section.id} className="space-y-2.5 pb-5 border-b border-[#262626] last:border-b-0">
              <h3 className="font-display text-sm sm:text-base font-semibold text-[#FAFAFA]">
                <span className="text-[#D9A45B] mr-2 tabular-nums">{section.number}.</span>
                {section.heading}
              </h3>
              <div className="space-y-2.5 text-sm text-[#D4D4D8] leading-relaxed">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-1.5 text-sm text-[#D4D4D8] leading-relaxed list-disc pl-5 marker:text-[#D9A45B]">
                  {section.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#262626] bg-[#080808] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenFullPage(activeDoc);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#D9A45B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Abrir página completa
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors cursor-pointer whitespace-nowrap"
          >
            Volver al carrito
          </button>
        </div>
      </div>
    </div>
  );
}
