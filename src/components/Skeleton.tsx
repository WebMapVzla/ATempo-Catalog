interface SkeletonProps {
  className?: string;
  variant?: 'dark' | 'studio';
}

/**
 * Primitiva base de esqueleto de carga calibrada para superficies oscuras y marcos de estudio claros.
 */
export function Skeleton({ className = '', variant = 'dark' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`${variant === 'studio' ? 'skeleton-studio' : 'skeleton-dark'} ${className}`}
    />
  );
}

/**
 * Esqueleto estructurado con geometría 1:1 para el Hero principal y la vitrina de portada.
 */
export function HeroSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando portada de ATempo"
      className="relative overflow-hidden border-b border-[#262626] bg-[#080808]"
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left copy skeleton */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <Skeleton className="h-3.5 w-56 rounded mb-5" />
            <Skeleton className="h-10 sm:h-12 lg:h-14 w-full max-w-md rounded" />
            <Skeleton className="h-10 sm:h-12 lg:h-14 w-3/4 max-w-sm rounded mt-2.5" />

            <div className="mt-6 space-y-2.5 max-w-xl">
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-4/5 rounded" />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Skeleton className="h-3.5 w-36 rounded" />
              <Skeleton className="h-3.5 w-48 rounded" />
              <Skeleton className="h-3.5 w-40 rounded" />
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <Skeleton className="h-12 w-full sm:w-48 rounded" />
              <Skeleton className="h-12 w-full sm:w-60 rounded" />
            </div>
          </div>

          {/* Right editorial image skeleton */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] rounded-lg overflow-hidden border border-[#262626] bg-[#121212]">
              <Skeleton className="w-full h-full" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-36 rounded bg-[#222226]" />
                  <Skeleton className="h-4 w-56 rounded bg-[#222226]" />
                </div>
                <Skeleton className="h-3.5 w-20 rounded hidden sm:block bg-[#222226]" />
              </div>
            </div>
          </div>
        </div>

        {/* Full-width marble showcase strip skeleton */}
        <div className="mt-8 lg:mt-10 rounded-lg overflow-hidden border border-[#262626] watch-stage-marble">
          <div className="px-4 sm:px-8 pt-5 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-neutral-200/90">
            <Skeleton variant="studio" className="h-4 w-56 rounded" />
            <Skeleton variant="studio" className="h-3 w-64 rounded" />
          </div>
          <div className="px-3 sm:px-6 py-5 sm:py-7 flex items-center justify-center">
            <Skeleton variant="studio" className="w-full max-w-5xl aspect-[16/5] rounded-md" />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Esqueleto de la banda de 4 especificaciones clave.
 */
export function ValuePropsSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando especificaciones clave"
      className="border-b border-[#262626] bg-[#121212]/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#262626]">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0 space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="w-5 h-5 rounded shrink-0" />
                <Skeleton className="h-4 w-36 rounded" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-full rounded" />
                <Skeleton className="h-3.5 w-4/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Esqueleto individual de tarjeta de reloj con proporciones idénticas a CatalogSection.
 */
export function WatchCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-[#121212] border border-[#262626] rounded-lg overflow-hidden flex flex-col"
    >
      {/* Studio watch frame */}
      <div className="aspect-[4/4.2] w-full watch-stage-marble p-5 flex items-center justify-center border-b border-[#262626]">
        <div className="w-full h-full flex flex-col items-center justify-center gap-3">
          <Skeleton variant="studio" className="w-3/4 aspect-square rounded-full max-w-[170px]" />
        </div>
      </div>

      {/* Card metadata & actions */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2">
          <Skeleton className="h-3 w-16 rounded" />
          <Skeleton className="h-3 w-14 rounded" />
        </div>

        <Skeleton className="h-5 w-3/4 rounded mt-2.5" />
        <Skeleton className="h-3.5 w-5/6 rounded mt-2" />

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Skeleton className="w-3.5 h-3.5 rounded-full" />
            <Skeleton className="w-3.5 h-3.5 rounded-full" />
            <Skeleton className="w-3.5 h-3.5 rounded-full" />
            <Skeleton className="w-3.5 h-3.5 rounded-full" />
          </div>
          <Skeleton className="h-3 w-24 rounded" />
        </div>

        <div className="mt-5 pt-4 border-t border-[#262626] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-3.5 w-20 rounded" />
          </div>
          <Skeleton className="h-10 w-full rounded" />
        </div>
      </div>
    </div>
  );
}

/**
 * Esqueleto completo de la sección del catálogo (cabecera, barra de filtros y grilla de relojes).
 */
export function CatalogSectionSkeleton({ count = 8 }: { count?: number }) {
  return (
    <section
      id="coleccion"
      aria-busy="true"
      aria-label="Cargando colección completa de relojes"
      className="py-16 lg:py-24 border-b border-[#262626] bg-[#080808]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="sr-only">Cargando colección de relojes ATempo...</span>

        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-3">
            <Skeleton className="h-3 w-32 rounded" />
            <Skeleton className="h-9 sm:h-10 w-64 sm:w-80 rounded" />
          </div>
          <div className="space-y-2 w-full max-w-md">
            <Skeleton className="h-3.5 w-full rounded" />
            <Skeleton className="h-3.5 w-4/5 rounded" />
          </div>
        </div>

        {/* Filter toolbar skeleton */}
        <div className="bg-[#121212] border border-[#262626] rounded-lg p-4 sm:p-6 mb-10 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <Skeleton className="h-11 w-full max-w-md rounded" />
            <Skeleton className="h-4 w-48 rounded" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4 border-t border-[#262626]">
            <div className="lg:col-span-3 space-y-2">
              <Skeleton className="h-3 w-16 rounded" />
              <div className="flex gap-1.5">
                <Skeleton className="h-8 w-16 rounded" />
                <Skeleton className="h-8 w-20 rounded" />
                <Skeleton className="h-8 w-20 rounded" />
              </div>
            </div>
            <div className="lg:col-span-3 space-y-2">
              <Skeleton className="h-3 w-24 rounded" />
              <div className="flex gap-1.5">
                <Skeleton className="h-8 w-16 rounded" />
                <Skeleton className="h-8 w-16 rounded" />
                <Skeleton className="h-8 w-24 rounded" />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-2">
              <Skeleton className="h-3 w-28 rounded" />
              <div className="flex flex-wrap gap-1.5">
                <Skeleton className="h-8 w-16 rounded" />
                <Skeleton className="h-8 w-28 rounded" />
                <Skeleton className="h-8 w-16 rounded" />
                <Skeleton className="h-8 w-20 rounded" />
                <Skeleton className="h-8 w-16 rounded" />
              </div>
            </div>
          </div>
        </div>

        {/* Product cards skeleton grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: count }).map((_, idx) => (
            <WatchCardSkeleton key={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Esqueleto de la sección Edición Automática.
 */
export function AutomaticSpotlightSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando edición automática"
      className="py-16 lg:py-24 border-b border-[#262626] bg-gradient-to-b from-[#111111] via-[#0A0A0A] to-[#080808]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <Skeleton className="h-3 w-64 rounded" />
              <Skeleton className="h-10 sm:h-12 w-3/4 rounded" />
              <div className="space-y-2 pt-2">
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-4 w-11/12 rounded" />
                <Skeleton className="h-4 w-3/4 rounded" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <Skeleton className="w-5 h-5 rounded shrink-0 mt-0.5" />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-4 w-32 rounded" />
                    <Skeleton className="h-3 w-full rounded" />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 pt-2">
              <Skeleton className="h-3.5 w-48 rounded" />
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-9 w-24 rounded" />
                <Skeleton className="h-9 w-24 rounded" />
                <Skeleton className="h-9 w-24 rounded" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Skeleton className="h-12 w-full sm:w-44 rounded" />
              <Skeleton className="h-12 w-full sm:w-48 rounded" />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/4.2] w-full max-w-lg mx-auto rounded-lg overflow-hidden border border-[#262626] watch-stage-marble p-8 sm:p-10 flex items-center justify-center">
              <Skeleton variant="studio" className="w-3/4 aspect-square rounded-full max-w-[260px]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Esqueleto de la sección Calidad e Ingeniería.
 */
export function QualityShowcaseSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando detalles de calidad"
      className="py-16 lg:py-24 border-b border-[#262626] bg-[#080808]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12 space-y-3">
          <Skeleton className="h-3 w-44 rounded" />
          <Skeleton className="h-9 sm:h-10 w-3/4 rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-4/5 rounded" />
        </div>

        <div className="space-y-12">
          {Array.from({ length: 2 }).map((_, blockIdx) => (
            <div
              key={blockIdx}
              className="bg-[#121212] border border-[#262626] rounded-lg p-6 sm:p-8 space-y-6"
            >
              <div className="max-w-2xl space-y-2.5">
                <Skeleton className="h-3 w-40 rounded" />
                <Skeleton className="h-7 w-2/3 rounded" />
                <Skeleton className="h-4 w-full rounded" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, imgIdx) => (
                  <div
                    key={imgIdx}
                    className="aspect-[4/4.3] rounded-md overflow-hidden border border-[#262626] bg-[#050505]"
                  >
                    <Skeleton className="w-full h-full" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
