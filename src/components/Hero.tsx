import { ArrowDownRight, Instagram } from 'lucide-react';
import { storeConfig, isConfiguredValue } from '../config/store';
import { WatchImage } from './WatchImage';

interface HeroProps {
  totalModels: number;
  onInspectFeatured?: () => void;
}

export function Hero({ totalModels, onInspectFeatured }: HeroProps) {
  const handleExploreClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById('coleccion');
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="inicio" className="relative overflow-hidden border-b border-[#262626] bg-[#080808]">
      {/* Subtle architectural gold ambient glow on deep black */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(217,164,91,0.11)_0%,rgba(8,8,8,0)_58%)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left column: Official copy & CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-[13px] tracking-[0.22em] uppercase text-[#D9A45B] font-medium mb-4">
              {storeConfig.storeName}
              <span aria-hidden="true" className="mx-2 text-[#262626]">·</span>
              {isConfiguredValue(storeConfig.storeCity) ? storeConfig.storeCity : storeConfig.country}
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] font-semibold tracking-[0.04em] text-[#FAFAFA]">
              DESCUBRE LA ELEGANCIA
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-xl">
              Colección de relojes para el hombre moderno.
              {isConfiguredValue(storeConfig.slogan) && (
                <span className="text-[#FAFAFA]/90"> {storeConfig.slogan}.</span>
              )}
            </p>

            {/* Clean unboxed factual metadata line (Zero-Pill Discipline) */}
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#A1A1AA] tabular-nums">
              <span>{totalModels} modelos verificados</span>
              <span aria-hidden="true" className="text-[#D9A45B]">·</span>
              <span>POEDAGAR Cuarzo y WINNER Automático</span>
              {isConfiguredValue(storeConfig.shippingPolicy) && (
                <>
                  <span aria-hidden="true" className="text-[#D9A45B]">·</span>
                  <span>{storeConfig.shippingPolicy}</span>
                </>
              )}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <a
                href="#coleccion"
                onClick={handleExploreClick}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold tracking-wide bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A45B]"
              >
                Explorar Catálogo
                <ArrowDownRight className="w-4 h-4" />
              </a>
              <a
                href={storeConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A45B]"
              >
                <Instagram className="w-4 h-4" />
                Ver en Instagram {storeConfig.instagramHandle}
              </a>
            </div>
          </div>

          {/* Right column: Official catalog wrist editorial photography */}
          <div className="lg:col-span-6 flex">
            <button
              type="button"
              onClick={onInspectFeatured}
              aria-label="Ver detalles de POEDAGAR 924 Oro Rosa y Esfera Azul"
              className="group relative w-full min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] rounded-lg overflow-hidden border border-[#262626] hover:border-[#D9A45B]/70 bg-[#121212] text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A45B]"
            >
              <WatchImage
                src="/images/brand/hero-editorial.webp"
                alt="Reloj POEDAGAR 924 oro rosa con esfera azul en muñeca — Portada oficial ATempo"
                brandLabel="ATEMPO"
                modelLabel="Colección Oficial"
                loading="eager"
                variant="dark"
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/15 to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[#D9A45B]">
                    Portada Oficial del Catálogo
                  </p>
                  <p className="font-display text-sm sm:text-base text-[#FAFAFA] mt-0.5 group-hover:text-[#D9A45B] transition-colors">
                    POEDAGAR 924 · Oro Rosa y Esfera Azul
                  </p>
                </div>
                <span className="text-xs font-medium text-[#D9A45B] shrink-0 hidden sm:inline">
                  Ver modelo →
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Full-width marble showcase strip: Official 6-watch cover lineup */}
        <div className="mt-8 lg:mt-10 rounded-lg overflow-hidden border border-[#262626] watch-stage-marble">
          <div className="px-4 sm:px-8 pt-5 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-neutral-200/90">
            <span className="font-display text-xs sm:text-sm tracking-[0.18em] text-[#080808] font-semibold">
              SELECCIÓN DE PORTADA ATEMPO
            </span>
            <span className="text-xs text-neutral-600">
              Acero inoxidable · Resistencia 3 ATM · Visión nocturna
            </span>
          </div>
          <div className="px-3 sm:px-6 py-4 sm:py-6 flex items-center justify-center">
            <WatchImage
              src="/images/brand/hero-collection.webp"
              alt="Selección de seis relojes de la portada oficial de ATempo sobre mármol"
              brandLabel="ATEMPO"
              modelLabel="Colección de Portada"
              loading="eager"
              variant="studio"
              wrapperClassName="w-full max-w-5xl min-h-[140px] sm:min-h-[220px] rounded-md overflow-hidden"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
