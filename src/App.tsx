import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { WatchProduct, WatchVariant } from './data/products';
import { CartItem } from './config/store';
import {
  InventoryWatch,
  loadInventory,
  resetInventoryToDefault,
  saveInventory,
} from './utils/inventoryStorage';
import { getSupabaseConfigIssue, isSupabaseConfigured, supabase } from './lib/supabase';
import {
  deleteWatchInSupabase,
  fetchWatchesFromSupabase,
  insertWatchInSupabase,
  seedDefaultCatalogInSupabase,
  signOutSupabaseAdmin,
  updateWatchInSupabase,
  verifyCurrentSupabaseAdmin,
} from './services/supabaseInventory';
import {
  CookieConsentPreferences,
  applyConsentToTrackers,
  loadCookieConsent,
  saveCookieConsent,
} from './utils/cookieConsent';
import { LegalDocSlug, isValidLegalDocSlug } from './data/legalDocuments';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ValueProps } from './components/ValueProps';
import { CatalogSection } from './components/CatalogSection';
import { AutomaticSpotlight } from './components/AutomaticSpotlight';
import { QualityShowcase } from './components/QualityShowcase';
import { HowToBuy } from './components/HowToBuy';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { WatchIntroLoader } from './components/WatchIntroLoader';
import { AdminInventoryApp } from './components/AdminInventoryApp';
import { LegalCenterView } from './components/LegalCenterView';
import { LegalQuickModal } from './components/LegalQuickModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { CookiePreferencesModal } from './components/CookiePreferencesModal';
import {
  AutomaticSpotlightSkeleton,
  CatalogSectionSkeleton,
  HeroSkeleton,
  QualityShowcaseSkeleton,
  ValuePropsSkeleton,
} from './components/Skeleton';

type AppRoute =
  | { view: 'catalog' }
  | { view: 'admin' }
  | { view: 'legal'; doc: LegalDocSlug };

function detectInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return { view: 'catalog' };
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();

  if (hash === '#/admin' || hash.startsWith('#/admin/') || path === '/admin') {
    return { view: 'admin' };
  }

  const legalMatch = hash.match(/^#\/legal(?:\/([a-z]+))?/) ?? path.match(/^\/legal(?:\/([a-z]+))?/);
  if (legalMatch) {
    const slug = legalMatch[1];
    return {
      view: 'legal',
      doc: isValidLegalDocSlug(slug) ? slug : 'terminos',
    };
  }

  return { view: 'catalog' };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(detectInitialRoute);
  const [introDone, setIntroDone] = useState(() => detectInitialRoute().view !== 'catalog');
  const [isPageHydrating, setIsPageHydrating] = useState(
    () => detectInitialRoute().view === 'catalog'
  );
  const [modalState, setModalState] = useState<{
    product: WatchProduct;
    variantId?: string;
  } | null>(null);
  const [quickLegalDoc, setQuickLegalDoc] = useState<LegalDocSlug | null>(null);

  // Gestión real de consentimiento de cookies (Opt-In para GA4 / Meta Pixel)
  const [cookieConsent, setCookieConsent] = useState<CookieConsentPreferences | null>(() =>
    loadCookieConsent()
  );
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState(false);

  const supabaseEnabled = isSupabaseConfigured();
  const supabaseConfigIssue = getSupabaseConfigIssue();

  // Inventario persistente sincronizado con el catálogo público (Supabase o respaldo local)
  const [inventory, setInventory] = useState<InventoryWatch[]>(() =>
    supabaseEnabled ? [] : loadInventory()
  );
  const [isLoadingSupabaseInventory, setIsLoadingSupabaseInventory] = useState<boolean>(
    supabaseEnabled
  );
  const [storageError, setStorageError] = useState<string | null>(null);
  const [authBootstrapError, setAuthBootstrapError] = useState<string | null>(null);

  // Sesión de administrador mantenida estrictamente en memoria (o validada contra Supabase Auth)
  const [adminUserEmail, setAdminUserEmail] = useState<string | null>(null);

  // Estado del carrito únicamente en memoria: se reinicia automáticamente al recargar la página
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    applyConsentToTrackers(cookieConsent);
  }, [cookieConsent]);

  // Carga inicial desde Supabase y verificación de sesión de administrador si está configurado
  useEffect(() => {
    if (!supabaseEnabled) return;

    let cancelled = false;

    const bootstrapSupabase = async () => {
      const [watchesRes, adminRes] = await Promise.all([
        fetchWatchesFromSupabase(),
        verifyCurrentSupabaseAdmin(),
      ]);
      if (cancelled) return;

      if (watchesRes.ok) {
        setInventory(watchesRes.items);
        setStorageError(null);
      } else {
        setInventory((curr) => (curr.length > 0 ? curr : loadInventory()));
        setStorageError(watchesRes.error ?? 'No se pudo cargar el inventario desde Supabase.');
      }

      if (adminRes.authenticated && adminRes.email) {
        setAdminUserEmail(adminRes.email);
        setAuthBootstrapError(null);
      } else {
        setAdminUserEmail(null);
        setAuthBootstrapError(adminRes.error ?? null);
      }

      setIsLoadingSupabaseInventory(false);
    };

    void bootstrapSupabase();

    const authSubscription = supabase?.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      if (event === 'SIGNED_OUT' || !session?.user) {
        setAdminUserEmail(null);
        return;
      }
      if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        void verifyCurrentSupabaseAdmin().then((adminRes) => {
          if (cancelled) return;
          setAdminUserEmail(adminRes.authenticated ? adminRes.email : null);
        });
      }
    });

    return () => {
      cancelled = true;
      authSubscription?.data.subscription.unsubscribe();
    };
  }, [supabaseEnabled]);

  useEffect(() => {
    if (!introDone || !isPageHydrating) return;
    if (supabaseEnabled && isLoadingSupabaseInventory) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let cancelled = false;
    const minDelay = prefersReduced ? 0 : 480;

    const fontPromise =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    const timerPromise = new Promise<void>((resolve) => {
      window.setTimeout(resolve, minDelay);
    });

    Promise.all([fontPromise, timerPromise]).then(() => {
      if (!cancelled) {
        setIsPageHydrating(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [introDone, isPageHydrating, supabaseEnabled, isLoadingSupabaseInventory]);

  useEffect(() => {
    const syncFromLocation = () => {
      const nextRoute = detectInitialRoute();
      setRoute(nextRoute);
      if (nextRoute.view !== 'catalog') {
        setIntroDone(true);
      }
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  const navigateToAdmin = useCallback(() => {
    setModalState(null);
    setCartOpen(false);
    setQuickLegalDoc(null);
    setIntroDone(true);
    if (window.location.hash !== '#/admin') {
      window.location.hash = '#/admin';
    }
    setRoute({ view: 'admin' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToLegalDoc = useCallback((doc: LegalDocSlug) => {
    setModalState(null);
    setCartOpen(false);
    setQuickLegalDoc(null);
    setIntroDone(true);
    const targetHash = `#/legal/${doc}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute({ view: 'legal', doc });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToCatalog = useCallback(() => {
    const lowerPath = window.location.pathname.toLowerCase();
    if (lowerPath === '/admin' || lowerPath.startsWith('/legal')) {
      window.history.pushState(null, '', '/');
    } else if (
      window.location.hash.startsWith('#/admin') ||
      window.location.hash.startsWith('#/legal')
    ) {
      window.history.pushState(null, '', window.location.pathname || '/');
    }
    setRoute({ view: 'catalog' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSaveCookieConsent = useCallback(
    (selection: { analytics: boolean; marketing: boolean }) => {
      const saved = saveCookieConsent(selection);
      setCookieConsent(saved);
      setCookiePrefsOpen(false);
    },
    []
  );

  const syncCartWithInventory = useCallback((nextItems: InventoryWatch[]) => {
    setCartItems((prev) =>
      prev.reduce<CartItem[]>((acc, cartItem) => {
        const updatedProduct = nextItems.find((w) => w.id === cartItem.product.id);
        if (!updatedProduct || updatedProduct.stock <= 0) return acc;
        const updatedVariant =
          updatedProduct.variants.find((v) => v.id === cartItem.variant.id) ??
          updatedProduct.variants[0];
        if (!updatedVariant) return acc;

        const maxAllowed = Math.min(99, Math.floor(updatedProduct.stock));
        const usedForProduct = acc
          .filter((entry) => entry.product.id === updatedProduct.id)
          .reduce((sum, entry) => sum + entry.quantity, 0);
        const remaining = Math.max(0, maxAllowed - usedForProduct);
        if (remaining <= 0) return acc;

        acc.push({
          ...cartItem,
          product: updatedProduct,
          variant: updatedVariant,
          quantity: Math.min(cartItem.quantity, remaining),
        });
        return acc;
      }, [])
    );
  }, []);

  const commitLocalInventoryChange = useCallback(
    (nextItems: InventoryWatch[]): boolean => {
      const res = saveInventory(nextItems);
      if (!res.ok) {
        setStorageError(res.error ?? 'Error al guardar el inventario.');
        return false;
      }
      setStorageError(null);
      setInventory(nextItems);
      syncCartWithInventory(nextItems);
      return true;
    },
    [syncCartWithInventory]
  );

  const handleAddWatch = useCallback(
    async (newWatch: InventoryWatch): Promise<boolean> => {
      if (supabaseEnabled) {
        const res = await insertWatchInSupabase(newWatch);
        if (!res.ok) {
          setStorageError(res.error);
          return false;
        }
        setStorageError(null);
        setInventory((prev) => {
          const next = [res.item, ...prev];
          syncCartWithInventory(next);
          return next;
        });
        return true;
      }
      return commitLocalInventoryChange([newWatch, ...inventory]);
    },
    [supabaseEnabled, inventory, commitLocalInventoryChange, syncCartWithInventory]
  );

  const handleUpdateWatch = useCallback(
    async (
      watchId: string,
      updater: (curr: InventoryWatch) => InventoryWatch
    ): Promise<boolean> => {
      const current = inventory.find((item) => item.id === watchId);
      if (!current) return false;
      const updatedCandidate = updater(current);

      if (supabaseEnabled) {
        const res = await updateWatchInSupabase(updatedCandidate);
        if (!res.ok) {
          setStorageError(res.error);
          return false;
        }
        setStorageError(null);
        setInventory((prev) => {
          const next = prev.map((item) => (item.id === watchId ? res.item : item));
          syncCartWithInventory(next);
          return next;
        });
        return true;
      }

      const next = inventory.map((item) => (item.id === watchId ? updatedCandidate : item));
      return commitLocalInventoryChange(next);
    },
    [supabaseEnabled, inventory, commitLocalInventoryChange, syncCartWithInventory]
  );

  const handleDeleteWatch = useCallback(
    async (watchId: string): Promise<boolean> => {
      if (supabaseEnabled) {
        const res = await deleteWatchInSupabase(watchId);
        if (!res.ok) {
          setStorageError(res.error);
          return false;
        }
        setStorageError(null);
        setInventory((prev) => {
          const next = prev.filter((item) => item.id !== watchId);
          syncCartWithInventory(next);
          return next;
        });
        return true;
      }

      const next = inventory.filter((item) => item.id !== watchId);
      return commitLocalInventoryChange(next);
    },
    [supabaseEnabled, inventory, commitLocalInventoryChange, syncCartWithInventory]
  );

  const handleResetInventory = useCallback(async (): Promise<boolean> => {
    if (supabaseEnabled) {
      const res = await seedDefaultCatalogInSupabase();
      if (!res.ok) {
        setStorageError(res.error);
        return false;
      }
      setStorageError(null);
      setInventory(res.items);
      syncCartWithInventory(res.items);
      return true;
    }

    const seeded = resetInventoryToDefault();
    setStorageError(null);
    setInventory(seeded);
    syncCartWithInventory(seeded);
    return true;
  }, [supabaseEnabled, syncCartWithInventory]);

  const handleAdminLogout = useCallback(async () => {
    if (supabaseEnabled) {
      await signOutSupabaseAdmin();
    }
    setAdminUserEmail(null);
  }, [supabaseEnabled]);

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems]
  );

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  const openProductModal = (product: WatchProduct, variantId?: string) => {
    setModalState({ product, variantId });
  };

  const handleInspectHeroFeatured = () => {
    const featured = inventory[0];
    if (featured) {
      openProductModal(featured, featured.variants[0]?.id);
    }
  };

  const handleAddToCart = useCallback((product: WatchProduct, variant: WatchVariant) => {
    const maxForProduct =
      typeof product.stock === 'number' && Number.isFinite(product.stock)
        ? Math.max(0, Math.min(99, Math.floor(product.stock)))
        : 99;
    if (maxForProduct <= 0) return;

    setCartItems((prev) => {
      const currentProductTotal = prev
        .filter((item) => item.product.id === product.id)
        .reduce((sum, item) => sum + item.quantity, 0);
      if (currentProductTotal >= maxForProduct) {
        return prev;
      }

      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.variant.id === variant.id
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, variant, quantity: 1 }];
    });
  }, []);

  const handleUpdateQuantity = useCallback((productId: string, variantId: string, delta: number) => {
    if (!Number.isSafeInteger(delta) || delta === 0 || Math.abs(delta) > 99) return;

    setCartItems((prev) => {
      const target = prev.find(
        (item) => item.product.id === productId && item.variant.id === variantId
      );
      if (!target) return prev;

      const maxForProduct =
        typeof target.product.stock === 'number' && Number.isFinite(target.product.stock)
          ? Math.max(0, Math.min(99, Math.floor(target.product.stock)))
          : 99;
      const otherVariantsQty = prev
        .filter((item) => item.product.id === productId && item.variant.id !== variantId)
        .reduce((sum, item) => sum + item.quantity, 0);
      const maxForVariant = Math.max(0, maxForProduct - otherVariantsQty);

      return prev
        .map((item) => {
          if (item.product.id === productId && item.variant.id === variantId) {
            const nextQty = Math.min(item.quantity + delta, maxForVariant);
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null);
    });
  }, []);

  const handleRemoveFromCart = useCallback((productId: string, variantId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.variant.id === variantId))
    );
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const handleExploreFromCart = useCallback(() => {
    setCartOpen(false);
    const catalogEl = document.getElementById('coleccion');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const automaticWatch = useMemo(
    () => inventory.find((w) => w.featuredAutomatic || w.id === 'winner-02b') ?? null,
    [inventory]
  );

  const showCookieBanner = introDone && cookieConsent === null && !cookiePrefsOpen && route.view !== 'admin';

  // Interfaz completamente separada para administración de inventario
  if (route.view === 'admin') {
    return (
      <MotionConfig reducedMotion="user">
        <AdminInventoryApp
          inventory={inventory}
          isAuthenticated={adminUserEmail !== null}
          adminEmail={adminUserEmail}
          supabaseEnabled={supabaseEnabled}
          supabaseConfigIssue={supabaseConfigIssue}
          authBootstrapError={authBootstrapError}
          isLoadingInventory={isLoadingSupabaseInventory}
          storageError={storageError}
          onLoginSuccess={(email) => {
            setAuthBootstrapError(null);
            setAdminUserEmail(email);
          }}
          onLogout={handleAdminLogout}
          onExitToCatalog={navigateToCatalog}
          onAddWatch={handleAddWatch}
          onUpdateWatch={handleUpdateWatch}
          onDeleteWatch={handleDeleteWatch}
          onResetInventory={handleResetInventory}
          onClearStorageError={() => setStorageError(null)}
        />
      </MotionConfig>
    );
  }

  // Centro Legal dedicado (#/legal/terminos, #/legal/envios, #/legal/privacidad, #/legal/cookies)
  if (route.view === 'legal') {
    return (
      <MotionConfig reducedMotion="user">
        <LegalCenterView
          activeDoc={route.doc}
          cookieConsent={cookieConsent}
          onSelectDoc={navigateToLegalDoc}
          onOpenCookiePreferences={() => setCookiePrefsOpen(true)}
          onExitToCatalog={navigateToCatalog}
        />

        <CookieConsentBanner
          visible={showCookieBanner}
          onAcceptAll={() => handleSaveCookieConsent({ analytics: true, marketing: true })}
          onEssentialOnly={() => handleSaveCookieConsent({ analytics: false, marketing: false })}
          onOpenPreferences={() => setCookiePrefsOpen(true)}
          onOpenLegalDoc={navigateToLegalDoc}
        />

        <CookiePreferencesModal
          open={cookiePrefsOpen}
          currentConsent={cookieConsent}
          onSave={handleSaveCookieConsent}
          onOpenLegalDoc={navigateToLegalDoc}
          onClose={() => setCookiePrefsOpen(false)}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {!introDone && <WatchIntroLoader onComplete={handleIntroComplete} />}

      <div className="min-h-screen bg-[#080808] text-[#FAFAFA] flex flex-col">
        <Navbar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

        <main className="flex-1" aria-busy={isPageHydrating}>
          {isPageHydrating ? (
            <>
              <HeroSkeleton />
              <ValuePropsSkeleton />
              <CatalogSectionSkeleton count={8} />
              <AutomaticSpotlightSkeleton />
              <QualityShowcaseSkeleton />
            </>
          ) : (
            <>
              <Hero
                totalModels={inventory.length}
                onInspectFeatured={handleInspectHeroFeatured}
              />
              <ValueProps />
              <CatalogSection
                products={inventory}
                onSelectProduct={(watch) => openProductModal(watch)}
                onAddToCart={handleAddToCart}
              />
              {automaticWatch && (
                <AutomaticSpotlight
                  watch={automaticWatch}
                  onInspect={openProductModal}
                  onAddToCart={handleAddToCart}
                />
              )}
              <QualityShowcase />
              <HowToBuy />
            </>
          )}
        </main>

        <Footer
          onOpenAdmin={navigateToAdmin}
          onOpenLegalDoc={navigateToLegalDoc}
          onOpenCookiePreferences={() => setCookiePrefsOpen(true)}
        />

        <ProductModal
          product={modalState?.product ?? null}
          initialVariantId={modalState?.variantId}
          cartCount={cartCount}
          onClose={() => setModalState(null)}
          onAddToCart={handleAddToCart}
          onOpenCart={() => setCartOpen(true)}
        />

        <CartDrawer
          open={cartOpen}
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onExploreCatalog={handleExploreFromCart}
          onPreviewLegalDoc={(slug) => setQuickLegalDoc(slug)}
        />

        <LegalQuickModal
          activeDoc={quickLegalDoc}
          onSelectDoc={(slug) => setQuickLegalDoc(slug)}
          onOpenFullPage={navigateToLegalDoc}
          onClose={() => setQuickLegalDoc(null)}
        />

        <CookieConsentBanner
          visible={showCookieBanner}
          onAcceptAll={() => handleSaveCookieConsent({ analytics: true, marketing: true })}
          onEssentialOnly={() => handleSaveCookieConsent({ analytics: false, marketing: false })}
          onOpenPreferences={() => setCookiePrefsOpen(true)}
          onOpenLegalDoc={navigateToLegalDoc}
        />

        <CookiePreferencesModal
          open={cookiePrefsOpen}
          currentConsent={cookieConsent}
          onSave={handleSaveCookieConsent}
          onOpenLegalDoc={navigateToLegalDoc}
          onClose={() => setCookiePrefsOpen(false)}
        />

        <FloatingWhatsApp
          hidden={
            !introDone ||
            modalState !== null ||
            cartOpen ||
            showCookieBanner ||
            cookiePrefsOpen ||
            quickLegalDoc !== null
          }
        />
      </div>
    </MotionConfig>
  );
}
