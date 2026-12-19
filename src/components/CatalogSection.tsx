import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Search, X, SlidersHorizontal, ArrowUpRight, ShoppingBag, Check } from 'lucide-react';
import {
  WatchProduct,
  WatchVariant,
  WatchBrand,
  WatchMovement,
  StrapCategory,
} from '../data/products';
import { storeConfig } from '../config/store';
import { WatchImage } from './WatchImage';
import { WatchCardSkeleton } from './Skeleton';

interface CatalogSectionProps {
  products: WatchProduct[];
  onSelectProduct: (product: WatchProduct) => void;
  onAddToCart: (product: WatchProduct, variant: WatchVariant) => void;
}

const MOVEMENT_OPTIONS: Array<{ label: string; value: 'ALL' | WatchMovement }> = [
  { label: 'Todos', value: 'ALL' },
  { label: 'Cuarzo', value: 'Cuarzo' },
  { label: 'Automático', value: 'Automático' },
];

const STRAP_OPTIONS: Array<{ label: string; value: 'ALL' | StrapCategory }> = [
  { label: 'Todas', value: 'ALL' },
  { label: 'Acero Inoxidable', value: 'Acero Inoxidable' },
  { label: 'Cuero', value: 'Cuero' },
  { label: 'Silicona', value: 'Silicona' },
  { label: 'Textil', value: 'Textil' },
];

export function CatalogSection({ products, onSelectProduct, onAddToCart }: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState<'ALL' | WatchBrand>('ALL');
  const [movementFilter, setMovementFilter] = useState<'ALL' | WatchMovement>('ALL');
  const [strapFilter, setStrapFilter] = useState<'ALL' | StrapCategory>('ALL');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [isFilterTransitioning, setIsFilterTransitioning] = useState(false);
  const filterTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (filterTimerRef.current !== null) {
        window.clearTimeout(filterTimerRef.current);
      }
    };
  }, []);

  const triggerFilterSkeleton = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    if (filterTimerRef.current !== null) {
      window.clearTimeout(filterTimerRef.current);
    }
    setIsFilterTransitioning(true);
    filterTimerRef.current = window.setTimeout(() => {
      setIsFilterTransitioning(false);
      filterTimerRef.current = null;
    }, 190);
  };

  const brandOptions = useMemo<Array<{ label: string; value: 'ALL' | WatchBrand }>>(() => {
    const uniqueBrands = Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));
    return [
      { label: 'Todas', value: 'ALL' },
      ...uniqueBrands.map((b) => ({ label: b, value: b })),
    ];
  }, [products]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    brandFilter !== 'ALL' ||
    movementFilter !== 'ALL' ||
    strapFilter !== 'ALL';

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((watch) => {
      if (brandFilter !== 'ALL' && watch.brand !== brandFilter) return false;
      if (movementFilter !== 'ALL' && watch.movement !== movementFilter) return false;
      if (strapFilter !== 'ALL' && !watch.strapTypes.includes(strapFilter)) return false;

      if (q) {
        const haystack = `${watch.brand} ${watch.modelCode} ${watch.displayName} ${watch.material} ${watch.details}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [products, searchQuery, brandFilter, movementFilter, strapFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setBrandFilter('ALL');
    setMovementFilter('ALL');
    setStrapFilter('ALL');
    triggerFilterSkeleton();
  };

  return (
    <section id="coleccion" className="py-16 lg:py-24 border-b border-[#262626] bg-[#080808]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
        >
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#D9A45B] font-medium mb-2">
              Catálogo Oficial
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAFAFA] tracking-[0.04em]">
              Colección Completa
            </h2>
          </div>
          <p className="text-sm text-[#A1A1AA] max-w-md">
            Selecciona cualquier modelo para explorar sus variantes de color reales, añadirlos a tu carrito y enviar tu lista por WhatsApp.
          </p>
        </motion.div>

        {/* Filter toolbar */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="bg-[#121212] border border-[#262626] rounded-lg p-4 sm:p-6 mb-10 space-y-5"
        >
          {/* Search + Result counter */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por código de modelo (ej. 924, 910, 8058, 02B)..."
                aria-label="Buscar reloj por código de modelo"
                className="w-full h-11 pl-10 pr-10 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/70 focus:outline-none focus:border-[#D9A45B] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] rounded cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4 text-xs sm:text-sm text-[#A1A1AA] tabular-nums">
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#D9A45B]" aria-hidden="true" />
                Mostrando <strong className="text-[#FAFAFA] font-semibold">{filteredProducts.length}</strong> de {products.length} modelos
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#D9A45B] hover:text-[#E8BC7B] underline underline-offset-4 whitespace-nowrap cursor-pointer"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>

          {/* Segmented interactive filters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4 border-t border-[#262626]">
            {/* Brand */}
            <div className="lg:col-span-3">
              <span className="block text-[11px] tracking-[0.16em] uppercase text-[#A1A1AA] mb-2">
                Marca
              </span>
              <div className="inline-flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por marca">
                {brandOptions.map((opt) => {
                  const active = brandFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        if (brandFilter !== opt.value) {
                          setBrandFilter(opt.value);
                          triggerFilterSkeleton();
                        }
                      }}
                      aria-pressed={active}
                      className={`px-3.5 py-2 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#D9A45B] text-[#080808] border-[#D9A45B] font-semibold'
                          : 'bg-[#080808] text-[#A1A1AA] border-[#262626] hover:border-[#D9A45B]/60 hover:text-[#FAFAFA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Movement */}
            <div className="lg:col-span-3">
              <span className="block text-[11px] tracking-[0.16em] uppercase text-[#A1A1AA] mb-2">
                Movimiento
              </span>
              <div className="inline-flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por movimiento">
                {MOVEMENT_OPTIONS.map((opt) => {
                  const active = movementFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        if (movementFilter !== opt.value) {
                          setMovementFilter(opt.value);
                          triggerFilterSkeleton();
                        }
                      }}
                      aria-pressed={active}
                      className={`px-3.5 py-2 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#D9A45B] text-[#080808] border-[#D9A45B] font-semibold'
                          : 'bg-[#080808] text-[#A1A1AA] border-[#262626] hover:border-[#D9A45B]/60 hover:text-[#FAFAFA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Strap */}
            <div className="lg:col-span-6">
              <span className="block text-[11px] tracking-[0.16em] uppercase text-[#A1A1AA] mb-2">
                Tipo de Correa
              </span>
              <div className="inline-flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por tipo de correa">
                {STRAP_OPTIONS.map((opt) => {
                  const active = strapFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        if (strapFilter !== opt.value) {
                          setStrapFilter(opt.value);
                          triggerFilterSkeleton();
                        }
                      }}
                      aria-pressed={active}
                      className={`px-3.5 py-2 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#D9A45B] text-[#080808] border-[#D9A45B] font-semibold'
                          : 'bg-[#080808] text-[#A1A1AA] border-[#262626] hover:border-[#D9A45B]/60 hover:text-[#FAFAFA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Product grid, filter skeleton transition, or empty state */}
        {isFilterTransitioning ? (
          <div
            aria-busy="true"
            aria-label="Actualizando colección filtrada"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {Array.from({ length: Math.max(4, Math.min(8, filteredProducts.length || 4)) }).map(
              (_, idx) => (
                <WatchCardSkeleton key={idx} />
              )
            )}
          </div>
        ) : filteredProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#121212] border border-[#262626] rounded-lg px-6 py-16 text-center"
          >
            <p className="font-display text-xl text-[#FAFAFA]">
              No se encontraron modelos con esos criterios
            </p>
            <p className="text-sm text-[#A1A1AA] mt-2 max-w-md mx-auto">
              Intenta buscar otro código (por ejemplo 924, 910, 613 o 02B) o restablece los filtros para ver los {products.length} relojes disponibles.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex items-center justify-center px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors cursor-pointer"
            >
              Ver todos los relojes
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((watch, index) => {
              const variantCount = watch.variants.length;
              const variantLabel =
                variantCount === 1
                  ? '1 presentación'
                  : `${variantCount} colores disponibles`;
              const strapSummary = watch.strapTypes.join(' / ');
              const priceText =
                storeConfig.showPrices && typeof watch.priceUsd === 'number'
                  ? `$${watch.priceUsd.toFixed(0)} USD`
                  : storeConfig.priceFallbackLabel;

              return (
                <motion.article
                  key={watch.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{
                    duration: 0.45,
                    delay: (index % 4) * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{
                    y: -3,
                    transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
                  }}
                  onClick={() => onSelectProduct(watch)}
                  className="group bg-[#121212] border border-[#262626] hover:border-[#D9A45B]/70 rounded-lg overflow-hidden flex flex-col transition-colors duration-200 cursor-pointer"
                >
                  {/* Light marbled studio backdrop exclusively for the watch photography */}
                  <div className="relative aspect-[4/4.2] w-full watch-stage-marble p-5 flex items-center justify-center overflow-hidden border-b border-[#262626]">
                    <WatchImage
                      src={watch.mainImage}
                      alt={`${watch.displayName} — ${watch.material}`}
                      brandLabel={watch.brand}
                      modelLabel={watch.modelCode}
                      variant="studio"
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </div>

                  {/* Card content */}
                  <div className="p-5 flex flex-col flex-1">
                    {/* Unboxed 1-line metadata kicker (Zero-Pill Discipline) */}
                    <div className="flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase">
                      <span className="text-[#A1A1AA] font-medium">{watch.brand}</span>
                      <span aria-hidden="true" className="text-[#262626]">·</span>
                      <span
                        className={
                          watch.movement === 'Automático'
                            ? 'text-[#D9A45B] font-semibold'
                            : 'text-[#A1A1AA]'
                        }
                      >
                        {watch.movement}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-[#FAFAFA] mt-1.5 group-hover:text-[#D9A45B] transition-colors">
                      {watch.displayName}
                    </h3>

                    <p className="text-xs text-[#A1A1AA] mt-1.5 line-clamp-1">
                      {strapSummary} · 3 ATM · Luminoso
                    </p>

                    {/* Color swatches preview + variant count */}
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {watch.variants.slice(0, 6).map((v) => (
                          <span
                            key={v.id}
                            title={v.name}
                            className="w-3.5 h-3.5 rounded-full border border-white/25 overflow-hidden flex"
                            style={{ backgroundColor: v.swatchHex }}
                          >
                            {v.secondaryHex && (
                              <span
                                className="w-1/2 h-full ml-auto"
                                style={{ backgroundColor: v.secondaryHex }}
                              />
                            )}
                          </span>
                        ))}
                        {watch.variants.length > 6 && (
                          <span className="text-[11px] text-[#A1A1AA] tabular-nums ml-0.5">
                            +{watch.variants.length - 6}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#A1A1AA] tabular-nums whitespace-nowrap">
                        {variantLabel}
                      </span>
                    </div>

                    {/* Footer row: Price status & Actions */}
                    <div className="mt-5 pt-4 border-t border-[#262626] flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#FAFAFA] tabular-nums">
                          {typeof watch.stock === 'number' && watch.stock === 0 ? (
                            <span className="text-[#F87171]">Agotado</span>
                          ) : (
                            priceText
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct(watch);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#A1A1AA] hover:text-[#D9A45B] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A45B] rounded"
                        >
                          Ver colores
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={typeof watch.stock === 'number' && watch.stock === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (typeof watch.stock === 'number' && watch.stock === 0) return;
                          const defaultVariant = watch.variants[0];
                          if (!defaultVariant) return;
                          onAddToCart(watch, defaultVariant);
                          setJustAddedId(watch.id);
                          window.setTimeout(() => {
                            setJustAddedId((curr) => (curr === watch.id ? null : curr));
                          }, 1600);
                        }}
                        className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold tracking-[0.06em] uppercase rounded border transition-colors whitespace-nowrap ${
                          typeof watch.stock === 'number' && watch.stock === 0
                            ? 'bg-[#080808] text-[#A1A1AA]/50 border-[#262626] cursor-not-allowed'
                            : justAddedId === watch.id
                            ? 'bg-[#D9A45B] text-[#080808] border-[#D9A45B] cursor-pointer'
                            : 'bg-[#080808] text-[#FAFAFA] border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] cursor-pointer'
                        }`}
                      >
                        {typeof watch.stock === 'number' && watch.stock === 0 ? (
                          'Sin existencias'
                        ) : justAddedId === watch.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 shrink-0" />
                            Añadido al carrito
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                            Añadir al carrito
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
