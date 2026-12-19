import { useState } from 'react';
import { motion } from 'motion/react';
import { Cog, MessageCircle, ArrowUpRight, Shield, MoonStar, Droplets, ShoppingBag, Check } from 'lucide-react';
import { WatchProduct, WatchVariant } from '../data/products';
import { buildWhatsAppUrl } from '../config/store';
import { WatchImage } from './WatchImage';

interface AutomaticSpotlightProps {
  watch: WatchProduct;
  onInspect: (watch: WatchProduct, variantId?: string) => void;
  onAddToCart: (watch: WatchProduct, variant: WatchVariant) => void;
}

export function AutomaticSpotlight({ watch, onInspect, onAddToCart }: AutomaticSpotlightProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const activeVariant = watch.variants[selectedVariantIdx] ?? watch.variants[0];
  const whatsappUrl = buildWhatsAppUrl(watch.displayName, activeVariant?.name);
  const isOutOfStock = typeof watch.stock === 'number' && watch.stock === 0;

  return (
    <section
      id="edicion-automatica"
      className="py-16 lg:py-24 border-b border-[#262626] relative overflow-hidden bg-gradient-to-b from-[#111111] via-[#0A0A0A] to-[#080808]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,rgba(217,164,91,0.09)_0%,rgba(8,8,8,0)_55%)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Automatic spotlight copy & variant preview */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#D9A45B] font-semibold mb-2">
                Edición Exclusiva · Único Automático del Catálogo
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FAFAFA] tracking-[0.04em]">
                {watch.displayName}
              </h2>
              <p className="mt-4 text-base text-[#A1A1AA] leading-relaxed">
                El único reloj con <strong className="text-[#FAFAFA]">movimiento mecánico automático</strong> de nuestra colección oficial. Construido en acero inoxidable con tapa trasera de acero de alta calidad, función de fecha con lupa y display luminoso nocturno.
              </p>
            </div>

            {/* Technical facts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-3">
                <Cog className="w-5 h-5 text-[#D9A45B] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-semibold text-[#FAFAFA]">Movimiento Automático</p>
                  <p className="text-xs text-[#A1A1AA] mt-0.5">Impulsado por el movimiento natural de tu muñeca, sin baterías.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-[#D9A45B] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-semibold text-[#FAFAFA]">Acero Inoxidable</p>
                  <p className="text-xs text-[#A1A1AA] mt-0.5">Caja, brazalete y tapa trasera sellada de alta resistencia.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Droplets className="w-5 h-5 text-[#D9A45B] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-semibold text-[#FAFAFA]">Resistencia 3 ATM</p>
                  <p className="text-xs text-[#A1A1AA] mt-0.5">Protección frente a salpicaduras cotidianas y lluvia ligera.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MoonStar className="w-5 h-5 text-[#D9A45B] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-semibold text-[#FAFAFA]">Luminous Display</p>
                  <p className="text-xs text-[#A1A1AA] mt-0.5">Manecillas e índices luminosos de alta legibilidad nocturna.</p>
                </div>
              </div>
            </div>

            {/* Interactive color switcher */}
            <div className="pt-2">
              <p className="text-xs text-[#A1A1AA] mb-2.5">
                Variante seleccionada: <span className="text-[#FAFAFA] font-medium">{activeVariant?.name}</span>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {watch.variants.map((variant, idx) => {
                  const active = idx === selectedVariantIdx;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      aria-label={`Seleccionar color ${variant.name}`}
                      aria-pressed={active}
                      title={variant.name}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded border text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#121212] border-[#D9A45B] text-[#FAFAFA] font-medium'
                          : 'bg-[#080808] border-[#262626] text-[#A1A1AA] hover:border-[#D9A45B]/60 hover:text-[#FAFAFA]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/25 overflow-hidden flex shrink-0"
                        style={{ backgroundColor: variant.swatchHex }}
                      >
                        {variant.secondaryHex && (
                          <span
                            className="w-1/2 h-full ml-auto"
                            style={{ backgroundColor: variant.secondaryHex }}
                          />
                        )}
                      </span>
                      <span className="whitespace-nowrap">{variant.name.split('/')[0].replace('Bisel ', '')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => {
                  if (isOutOfStock || !activeVariant) return;
                  onAddToCart(watch, activeVariant);
                  setAddedFeedback(true);
                  window.setTimeout(() => setAddedFeedback(false), 1800);
                }}
                className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded transition-colors whitespace-nowrap ${
                  isOutOfStock
                    ? 'bg-[#262626] text-[#A1A1AA] cursor-not-allowed'
                    : 'bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] cursor-pointer'
                }`}
              >
                {isOutOfStock ? (
                  'Sin existencias'
                ) : addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    Añadido al carrito
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Añadir al carrito
                  </>
                )}
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                Consultar por WhatsApp
              </a>
              <button
                type="button"
                onClick={() => onInspect(watch, activeVariant?.id)}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3.5 text-sm font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors whitespace-nowrap cursor-pointer"
              >
                Ver Ficha Completa
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right: Clean single HD watch studio frame synchronized with selected color */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/4.2] w-full max-w-lg mx-auto rounded-lg overflow-hidden border border-[#262626] watch-stage-marble p-8 sm:p-10 flex items-center justify-center">
              <motion.div
                key={activeVariant?.id ?? watch.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full flex items-center justify-center"
              >
                <WatchImage
                  src={activeVariant?.image ?? watch.mainImage}
                  alt={`${watch.displayName} — ${activeVariant?.name ?? 'Automático'}`}
                  brandLabel="WINNER"
                  modelLabel="02B Automático"
                  variant="studio"
                  className="w-full h-full object-contain"
                />
              </motion.div>
              {activeVariant?.name && (
                <span className="absolute bottom-4 left-4 px-3 py-1.5 text-xs font-medium bg-[#080808]/90 text-[#FAFAFA] rounded backdrop-blur-sm">
                  {activeVariant.name}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
