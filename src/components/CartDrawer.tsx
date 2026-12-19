import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ShoppingBag, Plus, Minus, Trash2, MessageCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { CartItem, storeConfig, buildCartWhatsAppUrl, isConfiguredValue } from '../config/store';
import { LegalDocSlug } from '../data/legalDocuments';
import { WatchImage } from './WatchImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onClearCart: () => void;
  onExploreCatalog: () => void;
  onPreviewLegalDoc: (slug: LegalDocSlug) => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onExploreCatalog,
  onPreviewLegalDoc,
}: CartDrawerProps) {
  const [acceptedLegalTerms, setAcceptedLegalTerms] = useState(false);
  const [showConsentReminder, setShowConsentReminder] = useState(false);
  const consentCheckboxRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (items.length === 0) {
      setAcceptedLegalTerms(false);
      setShowConsentReminder(false);
    }
  }, [items.length]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);
  const whatsappCartUrl = buildCartWhatsAppUrl(items, acceptedLegalTerms);

  const hasAllPrices =
    storeConfig.showPrices &&
    items.length > 0 &&
    items.every((item) => typeof item.product.priceUsd === 'number');
  const subtotalUsd = hasAllPrices
    ? items.reduce((acc, item) => acc + (item.product.priceUsd ?? 0) * item.quantity, 0)
    : null;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Slide-over drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md h-full bg-[#121212] border-l border-[#262626] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#262626] bg-[#080808] flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#D9A45B] shrink-0" aria-hidden="true" />
                  <h2
                    id="cart-drawer-title"
                    className="font-display text-lg font-semibold text-[#FAFAFA] tracking-[0.04em] truncate"
                  >
                    Tu Carrito
                  </h2>
                </div>
                <p className="text-xs text-[#A1A1AA] mt-0.5 tabular-nums">
                  {totalUnits === 0
                    ? 'Sin relojes seleccionados'
                    : totalUnits === 1
                    ? '1 reloj seleccionado'
                    : `${totalUnits} relojes seleccionados`}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="px-2.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Vaciar
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar carrito"
                  className="w-10 h-10 inline-flex items-center justify-center rounded border border-[#262626] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#D9A45B] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5">
              {items.length === 0 ? (
                <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-4 py-10">
                  <div className="w-14 h-14 rounded-full bg-[#080808] border border-[#262626] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-6 h-6 text-[#D9A45B]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#FAFAFA]">
                    Tu carrito está vacío
                  </h3>
                  <p className="text-sm text-[#A1A1AA] mt-2 max-w-xs leading-relaxed">
                    Añade los relojes y colores que te interesen sin necesidad de crear cuenta, y envía toda tu selección en un solo mensaje por WhatsApp.
                  </p>
                  <button
                    type="button"
                    onClick={onExploreCatalog}
                    className="mt-6 inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-[0.12em] uppercase bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Explorar Catálogo
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <ul className="space-y-4" aria-label="Relojes en el carrito">
                  {items.map((item) => {
                    const key = `${item.product.id}::${item.variant.id}`;
                    const maxProductStock =
                      typeof item.product.stock === 'number' && Number.isFinite(item.product.stock)
                        ? Math.max(0, Math.min(99, Math.floor(item.product.stock)))
                        : 99;
                    const totalQtyForProduct = items
                      .filter((entry) => entry.product.id === item.product.id)
                      .reduce((sum, entry) => sum + entry.quantity, 0);
                    const atMaxStock = totalQtyForProduct >= maxProductStock;

                    return (
                      <li
                        key={key}
                        className="bg-[#080808] border border-[#262626] rounded-lg p-3.5 flex gap-3.5"
                      >
                        <div className="w-20 h-20 rounded border border-[#262626] watch-stage-marble p-1.5 flex items-center justify-center shrink-0">
                          <WatchImage
                            src={item.variant.image}
                            alt={`${item.product.displayName} — ${item.variant.name}`}
                            brandLabel={item.product.brand}
                            modelLabel={item.product.modelCode}
                            variant="studio"
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[11px] tracking-[0.14em] uppercase text-[#A1A1AA]">
                                  {item.product.brand} · {item.product.movement}
                                </p>
                                <h3 className="font-display text-sm font-semibold text-[#FAFAFA] truncate mt-0.5">
                                  {item.product.displayName}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.product.id, item.variant.id)}
                                aria-label={`Eliminar ${item.product.displayName} (${item.variant.name})`}
                                className="w-8 h-8 inline-flex items-center justify-center rounded text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#121212] transition-colors shrink-0 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="mt-1.5 flex items-center gap-2">
                              <span
                                className="w-3 h-3 rounded-full border border-white/25 overflow-hidden flex shrink-0"
                                style={{ backgroundColor: item.variant.swatchHex }}
                                aria-hidden="true"
                              >
                                {item.variant.secondaryHex && (
                                  <span
                                    className="w-1/2 h-full ml-auto"
                                    style={{ backgroundColor: item.variant.secondaryHex }}
                                  />
                                )}
                              </span>
                              <span className="text-xs text-[#A1A1AA] line-clamp-1">
                                {item.variant.name}
                              </span>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div
                                className="inline-flex items-center border border-[#262626] rounded bg-[#121212]"
                                role="group"
                                aria-label={`Cantidad de ${item.product.displayName}`}
                              >
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(item.product.id, item.variant.id, -1)}
                                  aria-label="Disminuir cantidad"
                                  className="w-8 h-8 inline-flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-8 text-center text-xs font-semibold text-[#FAFAFA] tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  disabled={atMaxStock}
                                  onClick={() => onUpdateQuantity(item.product.id, item.variant.id, 1)}
                                  aria-label="Aumentar cantidad"
                                  className="w-8 h-8 inline-flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              {atMaxStock && typeof item.product.stock === 'number' && (
                                <span className="text-[10px] text-[#D9A45B] whitespace-nowrap">
                                  Máx. {maxProductStock} disp.
                                </span>
                              )}
                            </div>

                            {storeConfig.showPrices && typeof item.product.priceUsd === 'number' ? (
                              <span className="text-xs font-semibold text-[#D9A45B] tabular-nums whitespace-nowrap">
                                ${(item.product.priceUsd * item.quantity).toFixed(0)} USD
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#A1A1AA] whitespace-nowrap">
                                {storeConfig.priceFallbackLabel}
                              </span>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#262626] bg-[#080808] p-5 space-y-3.5 shrink-0">
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#FAFAFA]">
                    <span className="text-[#A1A1AA]">Resumen de selección</span>
                    <span className="font-semibold tabular-nums">
                      {totalUnits} {totalUnits === 1 ? 'reloj' : 'relojes'} · {items.length}{' '}
                      {items.length === 1 ? 'variante' : 'variantes'}
                    </span>
                  </div>
                  {subtotalUsd !== null && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#A1A1AA]">Subtotal estimado</span>
                      <span className="font-semibold text-[#D9A45B] tabular-nums">
                        ${subtotalUsd.toFixed(0)} USD
                      </span>
                    </div>
                  )}
                  {isConfiguredValue(storeConfig.shippingPolicy) && (
                    <p className="text-[11px] text-[#A1A1AA]">
                      {storeConfig.shippingPolicy} · Sin necesidad de registro.
                    </p>
                  )}
                </div>

                {/* Mandatory Legal Consent Checkbox */}
                <div
                  className={`rounded-lg border p-3 transition-colors ${
                    showConsentReminder && !acceptedLegalTerms
                      ? 'border-[#F87171]/70 bg-[#F87171]/10'
                      : 'border-[#262626] bg-[#121212]'
                  }`}
                >
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      ref={consentCheckboxRef}
                      type="checkbox"
                      checked={acceptedLegalTerms}
                      onChange={(e) => {
                        setAcceptedLegalTerms(e.target.checked);
                        if (e.target.checked) {
                          setShowConsentReminder(false);
                        }
                      }}
                      className="mt-0.5 w-4 h-4 rounded border-[#52525B] accent-[#D9A45B] shrink-0 cursor-pointer"
                    />
                    <span className="text-[11px] text-[#D4D4D8] leading-relaxed">
                      He leído y acepto los{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          onPreviewLegalDoc('terminos');
                        }}
                        className="text-[#D9A45B] hover:text-[#E8BC7B] underline underline-offset-2 font-medium cursor-pointer"
                      >
                        Términos y Condiciones
                      </button>
                      , la{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          onPreviewLegalDoc('envios');
                        }}
                        className="text-[#D9A45B] hover:text-[#E8BC7B] underline underline-offset-2 font-medium cursor-pointer"
                      >
                        Política de Envíos y No Devoluciones
                      </button>{' '}
                      (revisión previa al envío) y la{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          onPreviewLegalDoc('privacidad');
                        }}
                        className="text-[#D9A45B] hover:text-[#E8BC7B] underline underline-offset-2 font-medium cursor-pointer"
                      >
                        Política de Privacidad
                      </button>
                      .
                    </span>
                  </label>
                  {showConsentReminder && !acceptedLegalTerms && (
                    <p role="alert" className="mt-2 text-[11px] text-[#FCA5A5] font-medium">
                      Marca esta casilla para confirmar que aceptas las condiciones antes de enviar tu pedido.
                    </p>
                  )}
                </div>

                {acceptedLegalTerms ? (
                  <a
                    href={whatsappCartUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-5 text-xs sm:text-sm font-semibold tracking-wide bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    Enviar pedido por WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowConsentReminder(true);
                      consentCheckboxRef.current?.focus();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-xs sm:text-sm font-semibold tracking-wide bg-[#1A1A1A] text-[#A1A1AA] border border-[#262626] hover:border-[#D9A45B]/50 rounded transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    Acepta las políticas para enviar pedido
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
