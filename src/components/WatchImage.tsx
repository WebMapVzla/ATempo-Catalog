import { useEffect, useRef, useState } from 'react';
import { isSafeImageSrc } from '../utils/inventoryStorage';

interface WatchImageProps {
  src: string;
  alt: string;
  modelLabel?: string;
  brandLabel?: string;
  className?: string;
  wrapperClassName?: string;
  fallbackClassName?: string;
  loading?: 'lazy' | 'eager';
  variant?: 'studio' | 'dark';
}

/**
 * Imagen resiliente con skeleton loader integrado (estudio claro u oscuro) y fallback visual de relojería.
 * Garantiza cero saltos de diseño, carga progresiva elegante y validación de orígenes seguros.
 */
export function WatchImage({
  src,
  alt,
  modelLabel,
  brandLabel,
  className = 'w-full h-full object-contain',
  wrapperClassName = 'w-full h-full',
  fallbackClassName = '',
  loading = 'lazy',
  variant = 'studio',
}: WatchImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const safeSrc = isSafeImageSrc(src) ? src : null;

  useEffect(() => {
    setHasError(false);
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [safeSrc]);

  if (hasError || !safeSrc) {
    const isStudio = variant === 'studio';
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full flex flex-col items-center justify-center p-6 text-center select-none ${
          isStudio
            ? 'watch-stage-marble text-[#080808]'
            : 'bg-gradient-to-br from-[#121212] to-[#080808] text-[#FAFAFA]'
        } ${fallbackClassName}`}
      >
        <svg
          viewBox="0 0 80 80"
          className={`w-14 h-14 mb-3 ${isStudio ? 'text-[#080808]/75' : 'text-[#D9A45B]'}`}
          fill="none"
          aria-hidden="true"
        >
          <rect x="30" y="6" width="20" height="10" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <rect x="30" y="64" width="20" height="10" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="40" cy="40" r="23" stroke="currentColor" strokeWidth="2" />
          <circle cx="40" cy="40" r="18" stroke="#D9A45B" strokeWidth="1.25" strokeDasharray="2 3" />
          <path d="M40 28V40L48 45" stroke="#D9A45B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="40" cy="40" r="2.2" fill="#D9A45B" />
        </svg>
        {brandLabel && (
          <span
            className={`text-[11px] tracking-[0.22em] font-medium ${
              isStudio ? 'text-[#080808]/60' : 'text-[#A1A1AA]'
            }`}
          >
            {brandLabel}
          </span>
        )}
        {modelLabel && (
          <span className="font-display text-sm font-semibold mt-1 tracking-wide">
            {modelLabel}
          </span>
        )}
      </div>
    );
  }

  const isStudio = variant === 'studio';

  return (
    <div className={`relative flex items-center justify-center ${wrapperClassName}`}>
      {!isLoaded && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-[inherit] flex items-center justify-center pointer-events-none ${
            isStudio ? 'skeleton-studio' : 'skeleton-dark'
          }`}
        >
          {isStudio && (
            <div className="w-1/2 max-w-[120px] aspect-square rounded-full border border-neutral-300/60 opacity-60" />
          )}
        </div>
      )}

      <img
        ref={imgRef}
        src={safeSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={() => {
          setIsLoaded(true);
          setHasError(true);
        }}
        className={`${className} transition-opacity duration-300 ease-out ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

