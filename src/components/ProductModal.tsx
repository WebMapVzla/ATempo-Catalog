import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { X, MessageCircle, Instagram, Check, Droplets, MoonStar, Shield, Watch, ShoppingBag } from 'lucide-react';
import { WatchProduct, WatchVariant } from '../data/products';
import { storeConfig, buildWhatsAppUrl, isConfiguredValue } from '../config/store';
import { WatchImage } from './WatchImage';

interface ProductModalProps {
  product: WatchProduct | null;
  initialVariantId?: string;
  cartCount: number;
  onClose: () => void;
  onAddToCart: (product: WatchProduct, variant: WatchVariant) => void;
  onOpenCart: () => void;
}

export function ProductModal({
  product,
  initialVariantId,
  cartCount,
  onClose,
  onAddToCart,
  onOpenCart,
}: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    const matched = initialVariantId
      ? product.variants.find((v) => v.id === initialVariantId)
      : undefined;
    const defaultVariant = matched ?? product.variants[0];
    setSelectedVariantId(defaultVariant?.id ?? '');
    setAddedFeedback(false);
  }, [product, initialVariantId]);

  useEffect(() => {
    if (!product) return;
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
  }, [product, onClose]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const whatsappUrl = buildWhatsAppUrl(product.displayName, selectedVariant?.name);
  const displayPrice =
    storeConfig.showPrices && typeof product.priceUsd === 'number'
      ? `$${product.priceUsd.toFixed(0)} USD`
      : storeConfig.priceFallbackLabel;

  const currentImage = selectedVariant?.image ?? product.mainImage;
  const isOutOfStock = typeof product.stock === 'number' && product.stock === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[94vh] sm:max-h-[90vh] bg-[#121212] border-t sm:border border-[#262626] rounded-t-2xl sm:rounded-xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-[#262626] bg-[#080808] shrink-0">
          <div className="flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#A1A1AA]">
            <span className="text-[#D9A45B] font-semibold">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.movement}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle del producto"
            className="w-10 h-10 inline-flex items-center justify-center rounded border border-[#262626] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#D9A45B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Single clean HD studio watch image synchronized 1:1 with the chosen color */}
            <div className="lg:col-span-6 p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-[#262626] flex items-center justify-center bg-[#0C0C0C]">
              <div className="relative aspect-[4/4.4] w-full max-w-md rounded-lg overflow-hidden border border-[#262626] watch-stage-marble p-6 sm:p-8 flex items-center justify-center">
                <motion.div
                  key={selectedVariant?.id ?? product.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <WatchImage
                    src={currentImage}
                    alt={`${product.displayName} — ${selectedVariant?.name ?? ''}`}
                    brandLabel={product.brand}
                    modelLabel={product.modelCode}
                    loading="eager"
                    variant="studio"
                    className="w-full h-full object-contain"
                  />
                </motion.div>
                {selectedVariant?.name && (
                  <span className="absolute bottom-3 left-3 right-3 sm:right-auto px-3 py-1.5 text-[11px] font-medium bg-[#080808]/90 text-[#FAFAFA] rounded backdrop-blur-sm truncate">
                    {selectedVariant.name}
                  </span>
                )}
              </div>
            </div>

            {/* Right: Contiguous Purchase & Specification Module */}
            <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-6">
                {/* Title & Price */}
                <div>
                  <h2
                    id="product-modal-title"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[#FAFAFA] tracking-[0.03em]"
                  >
                    {product.displayName}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-lg font-semibold text-[#D9A45B] tabular-nums">
                      {isOutOfStock ? (
                        <span className="text-[#F87171]">Agotado</span>
                      ) : (
                        displayPrice
                      )}
                    </span>
                    {isConfiguredValue(storeConfig.shippingPolicy) && (
                      <>
                        <span aria-hidden="true" className="text-[#262626]">·</span>
                        <span className="text-xs text-[#A1A1AA]">
                          {storeConfig.shippingPolicy}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Color Variant Selector */}
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <span className="text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium">
                      Color seleccionado
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-[#FAFAFA] text-right">
                      {selectedVariant?.name}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.variants.map((variant) => {
                      const isSelected = variant.id === selectedVariant?.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => setSelectedVariantId(variant.id)}
                          aria-pressed={isSelected}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#080808] border-[#D9A45B] text-[#FAFAFA]'
                              : 'bg-[#080808]/60 border-[#262626] text-[#A1A1AA] hover:border-[#D9A45B]/50 hover:text-[#FAFAFA]'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full shrink-0 border border-white/25 overflow-hidden flex relative"
                            style={{ backgroundColor: variant.swatchHex }}
                          >
                            {variant.secondaryHex && (
                              <span
                                className="w-1/2 h-full ml-auto"
                                style={{ backgroundColor: variant.secondaryHex }}
                              />
                            )}
                          </span>
                          <span className="text-xs font-medium leading-tight flex-1 line-clamp-2">
                            {variant.name}
                          </span>
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-[#D9A45B] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Verified PDF Technical Specs */}
                <div className="border-t border-[#262626] pt-5 space-y-3">
                  <h3 className="text-xs tracking-[0.16em] uppercase text-[#D9A45B] font-semibold">
                    Especificaciones del Catálogo
                  </h3>
                  <dl className="grid grid-cols-1 gap-2.5 text-sm">
                    <div className="flex items-start gap-3">
                      <Watch className="w-4 h-4 text-[#D9A45B] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="inline font-semibold text-[#FAFAFA]">Movimiento: </dt>
                        <dd className="inline text-[#A1A1AA]">{product.movementDetail}.</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Shield className="w-4 h-4 text-[#D9A45B] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="inline font-semibold text-[#FAFAFA]">Material: </dt>
                        <dd className="inline text-[#A1A1AA]">{product.material}.</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Droplets className="w-4 h-4 text-[#D9A45B] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="inline font-semibold text-[#FAFAFA]">Resistencia al agua: </dt>
                        <dd className="inline text-[#A1A1AA]">{product.waterResistance}.</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MoonStar className="w-4 h-4 text-[#D9A45B] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="inline font-semibold text-[#FAFAFA]">Detalles: </dt>
                        <dd className="inline text-[#A1A1AA]">{product.details}</dd>
                      </div>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Desktop Action Buttons */}
              <div className="hidden sm:flex flex-col gap-3 pt-4 border-t border-[#262626]">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => {
                      if (isOutOfStock || !selectedVariant) return;
                      onAddToCart(product, selectedVariant);
                      setAddedFeedback(true);
                      window.setTimeout(() => setAddedFeedback(false), 1800);
                    }}
                    className={`flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-4 text-sm font-semibold tracking-wide rounded transition-colors ${
                      isOutOfStock
                        ? 'bg-[#262626] text-[#A1A1AA] cursor-not-allowed'
                        : 'bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] cursor-pointer'
                    }`}
                  >
                    {isOutOfStock ? (
                      'Sin existencias'
                    ) : addedFeedback ? (
                      <>
                        <Check className="w-5 h-5" />
                        ¡Añadido al carrito!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-5 h-5" />
                        Añadir al carrito
                      </>
                    )}
                  </button>

                  {cartCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCart();
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-4 text-xs font-semibold tracking-wide uppercase border border-[#D9A45B]/60 text-[#D9A45B] hover:bg-[#D9A45B]/10 rounded transition-colors whitespace-nowrap cursor-pointer tabular-nums"
                    >
                      Ver carrito ({cartCount})
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    Consultar solo este
                  </a>
                  <a
                    href={storeConfig.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors whitespace-nowrap"
                  >
                    <Instagram className="w-4 h-4 shrink-0" />
                    {storeConfig.instagramHandle}
                  </a>
                </div>
                <p className="text-[11px] text-[#A1A1AA] text-center">
                  Color seleccionado: <strong className="text-[#FAFAFA]">{selectedVariant?.name}</strong>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile sticky compact buy bar */}
        <div className="sm:hidden border-t border-[#262626] bg-[#080808] px-4 py-3 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => {
              if (isOutOfStock || !selectedVariant) return;
              onAddToCart(product, selectedVariant);
              setAddedFeedback(true);
              window.setTimeout(() => setAddedFeedback(false), 1800);
            }}
            className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold tracking-wide rounded transition-colors whitespace-nowrap ${
              isOutOfStock
                ? 'bg-[#262626] text-[#A1A1AA] cursor-not-allowed'
                : 'bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] cursor-pointer'
            }`}
          >
            {isOutOfStock ? (
              'Sin existencias'
            ) : addedFeedback ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                Añadido
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 shrink-0" />
                Añadir al carrito
              </>
            )}
          </button>

          {cartCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCart();
              }}
              aria-label={`Ver carrito (${cartCount})`}
              className="inline-flex items-center justify-center gap-1.5 h-11 px-3 border border-[#D9A45B]/60 text-[#D9A45B] rounded text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              ({cartCount})
            </button>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Consultar solo este reloj por WhatsApp"
            className="inline-flex items-center justify-center w-11 h-11 border border-[#262626] text-[#FAFAFA] hover:border-[#D9A45B] rounded transition-colors shrink-0"
          >
            <MessageCircle className="w-5 h-5" />
          </a>
        </div>
      </div>
    </div>
  );
}
