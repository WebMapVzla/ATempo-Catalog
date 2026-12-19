import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { storeConfig, buildWhatsAppUrl } from '../config/store';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#coleccion', label: 'Colección' },
  { href: '#edicion-automatica', label: 'Edición Automática' },
  { href: '#calidad', label: 'Calidad' },
  { href: '#como-comprar', label: 'Cómo Comprar' },
];

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const contactUrl = buildWhatsAppUrl();

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const targetId = href.replace('#', '');
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setMobileOpen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#080808]/95 backdrop-blur-md border-b border-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand lockup (single line, no descriptor/badge) */}
          <a
            href="#inicio"
            onClick={(e) => handleNavClick(e, '#inicio')}
            className="flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A45B] rounded"
          >
            <img
              src="/images/brand/atempo-logo.png"
              alt={`Logotipo de ${storeConfig.storeName}`}
              className="w-9 h-9 rounded-full object-cover ring-1 ring-[#D9A45B]/50"
              referrerPolicy="no-referrer"
            />
            <span className="font-display text-base sm:text-lg font-semibold tracking-[0.18em] sm:tracking-[0.22em] text-[#FAFAFA]">
              {storeConfig.storeName.toUpperCase()}
            </span>
          </a>

          {/* Zone 2: 4 single-line text links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A1AA]"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="whitespace-nowrap shrink-0 py-1 hover:text-[#FAFAFA] transition-colors relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#D9A45B] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A45B]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Primary action (Cart overview trigger) + mobile menu toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCart();
              }}
              aria-label={`Abrir carrito (${cartCount} ${cartCount === 1 ? 'reloj' : 'relojes'})`}
              className={`inline-flex items-center justify-center gap-2 px-3.5 sm:px-5 h-10 sm:h-10 text-xs font-semibold tracking-[0.1em] uppercase rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A45B] ${
                cartCount > 0
                  ? 'bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B]'
                  : 'bg-[#121212] text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B]'
              }`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Carrito</span>
              <span className="tabular-nums">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-[#262626] text-[#FAFAFA] hover:border-[#D9A45B] transition-colors focus-visible:outline-2 focus-visible:outline-[#D9A45B] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer (landscape-safe, viewport-bounded and internally scrollable) */}
      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="md:hidden fixed inset-0 top-16 bg-black/65 backdrop-blur-[2px] z-30"
          />
          <div className="md:hidden fixed top-16 left-0 right-0 z-40 border-b border-[#262626] bg-[#080808] max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain shadow-2xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
              <nav
                aria-label="Navegación móvil"
                className="grid grid-cols-1 sm:grid-cols-2 landscape:grid-cols-2 sm:gap-x-6 landscape:gap-x-6"
              >
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className="block py-3 landscape:py-2.5 px-2 text-sm font-medium text-[#FAFAFA] hover:text-[#D9A45B] border-b border-[#262626]/60 transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="pt-3.5 pb-1 grid grid-cols-1 sm:grid-cols-2 landscape:grid-cols-2 gap-2.5">
                <a
                  href={contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center py-3 landscape:py-2.5 px-4 text-xs font-semibold tracking-[0.12em] uppercase bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors whitespace-nowrap"
                >
                  Contactar por WhatsApp
                </a>
                <a
                  href={storeConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center py-3 landscape:py-2.5 px-4 text-xs font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] rounded transition-colors whitespace-nowrap"
                >
                  Instagram {storeConfig.instagramHandle}
                </a>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
