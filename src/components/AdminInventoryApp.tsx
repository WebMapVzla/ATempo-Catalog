import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Database,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  LogOut,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { WatchMovement, StrapCategory } from '../data/products';
import { storeConfig } from '../config/store';
import {
  InventoryWatch,
  claimInitialAdmin,
  compressWatchImageFile,
  createInventoryWatch,
  hasAdminConfigured,
  isSafeImageSrc,
  verifyAdminLogin,
} from '../utils/inventoryStorage';
import { signInSupabaseAdmin } from '../services/supabaseInventory';
import { WatchImage } from './WatchImage';
import { Skeleton } from './Skeleton';

interface AdminInventoryAppProps {
  inventory: InventoryWatch[];
  isAuthenticated: boolean;
  adminEmail?: string | null;
  supabaseEnabled: boolean;
  isLoadingInventory?: boolean;
  storageError: string | null;
  onLoginSuccess: (adminEmail: string) => void;
  onLogout: () => Promise<void> | void;
  onExitToCatalog: () => void;
  onAddWatch: (watch: InventoryWatch) => Promise<boolean>;
  onUpdateWatch: (watchId: string, updater: (curr: InventoryWatch) => InventoryWatch) => Promise<boolean>;
  onDeleteWatch: (watchId: string) => Promise<boolean>;
  onResetInventory: () => Promise<boolean>;
  onClearStorageError: () => void;
}

type StockFilter = 'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

const MOVEMENT_VALUES: WatchMovement[] = ['Cuarzo', 'Automático'];
const STRAP_VALUES: StrapCategory[] = ['Acero Inoxidable', 'Cuero', 'Silicona', 'Textil'];

export function AdminInventoryApp({
  inventory,
  isAuthenticated,
  adminEmail,
  supabaseEnabled,
  isLoadingInventory = false,
  storageError,
  onLoginSuccess,
  onLogout,
  onExitToCatalog,
  onAddWatch,
  onUpdateWatch,
  onDeleteWatch,
  onResetInventory,
  onClearStorageError,
}: AdminInventoryAppProps) {
  // Auth & first-run setup state
  const [adminConfigured, setAdminConfigured] = useState<boolean>(() => hasAdminConfigured());
  const showInitialSetup = !supabaseEnabled && !adminConfigured;
  const [loginUser, setLoginUser] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [lockoutSecondsLeft, setLockoutSecondsLeft] = useState(0);

  useEffect(() => {
    if (!lockoutUntil) {
      setLockoutSecondsLeft(0);
      return;
    }
    const updateCountdown = () => {
      const remainingMs = lockoutUntil - Date.now();
      if (remainingMs <= 0) {
        setLockoutUntil(null);
        setLockoutSecondsLeft(0);
        setFailedAttempts(0);
        setLoginError(null);
      } else {
        setLockoutSecondsLeft(Math.ceil(remainingMs / 1000));
      }
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 500);
    return () => window.clearInterval(timer);
  }, [lockoutUntil]);

  // Dashboard filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('ALL');

  // Modals state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingWatch, setEditingWatch] = useState<InventoryWatch | null>(null);
  const [deletingWatch, setDeletingWatch] = useState<InventoryWatch | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Add / Edit form state
  const [formName, setFormName] = useState('');
  const [formBrand, setFormBrand] = useState('POEDAGAR');
  const [formCode, setFormCode] = useState('');
  const [formMovement, setFormMovement] = useState<WatchMovement>('Cuarzo');
  const [formStrap, setFormStrap] = useState<StrapCategory>('Acero Inoxidable');
  const [formColor, setFormColor] = useState('');
  const [formStock, setFormStock] = useState<string>('5');
  const [formDetails, setFormDetails] = useState('');
  const [formImage, setFormImage] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [updatingWatchId, setUpdatingWatchId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleSetupAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingAuth) return;
    setLoginError(null);

    if (loginPassword !== confirmPassword) {
      setLoginError('Las contraseñas no coinciden. Verifica e intenta de nuevo.');
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const result = await claimInitialAdmin(loginUser, loginPassword);
      if (result.ok) {
        setAdminConfigured(true);
        setLoginPassword('');
        setConfirmPassword('');
        setFailedAttempts(0);
        setLockoutUntil(null);
        onLoginSuccess(result.email);
      } else {
        setLoginError(result.error);
        if (hasAdminConfigured()) {
          setAdminConfigured(true);
        }
      }
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingAuth) return;

    if (lockoutUntil && Date.now() < lockoutUntil) {
      setLoginError(
        `Demasiados intentos fallidos. Espera ${Math.ceil((lockoutUntil - Date.now()) / 1000)}s antes de volver a intentar.`
      );
      return;
    }

    setLoginError(null);
    setIsSubmittingAuth(true);
    try {
      const result = supabaseEnabled
        ? await signInSupabaseAdmin(loginUser, loginPassword)
        : await verifyAdminLogin(loginUser, loginPassword);
      if (result.ok) {
        setFailedAttempts(0);
        setLockoutUntil(null);
        setLoginPassword('');
        onLoginSuccess(result.email);
      } else {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        setLoginPassword('');
        if (nextAttempts >= 5) {
          const until = Date.now() + 60_000;
          setLockoutUntil(until);
          setLoginError('Demasiados intentos fallidos. Acceso bloqueado temporalmente por 60 segundos.');
        } else {
          setLoginError(
            `${result.error} (Intento ${nextAttempts} de 5)`
          );
        }
      }
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleAdjustStock = async (watchId: string, delta: number) => {
    if (updatingWatchId || isMutating) return;
    setUpdatingWatchId(watchId);
    try {
      await onUpdateWatch(watchId, (curr) => ({
        ...curr,
        stock: Math.min(9999, Math.max(0, curr.stock + delta)),
        updatedAt: new Date().toISOString(),
      }));
    } finally {
      setUpdatingWatchId(null);
    }
  };

  const handleSeedOrResetCatalog = async () => {
    if (isMutating) return;
    setIsMutating(true);
    try {
      const ok = await onResetInventory();
      setResetConfirmOpen(false);
      if (ok) {
        showToast(
          supabaseEnabled
            ? 'Catálogo inicial sincronizado en Supabase.'
            : 'Inventario restaurado al catálogo inicial.'
        );
      }
    } finally {
      setIsMutating(false);
    }
  };

  const openAddModal = () => {
    setFormName('');
    setFormBrand('POEDAGAR');
    setFormCode('');
    setFormMovement('Cuarzo');
    setFormStrap('Acero Inoxidable');
    setFormColor('');
    setFormStock('5');
    setFormDetails('');
    setFormImage('');
    setFormError(null);
    setEditingWatch(null);
    setAddModalOpen(true);
  };

  const openEditModal = (watch: InventoryWatch) => {
    setFormName(watch.displayName);
    setFormBrand(watch.brand);
    setFormCode(watch.modelCode);
    setFormMovement(watch.movement);
    setFormStrap(watch.strapTypes[0] ?? 'Acero Inoxidable');
    setFormColor(watch.variants[0]?.name ?? 'Presentación Principal');
    setFormStock(String(watch.stock));
    setFormDetails(watch.details);
    setFormImage(watch.mainImage);
    setFormError(null);
    setAddModalOpen(false);
    setEditingWatch(watch);
  };

  const closeFormModals = () => {
    setAddModalOpen(false);
    setEditingWatch(null);
    setFormError(null);
  };

  const handlePhotoFileChange = async (file: File | undefined | null) => {
    if (!file) return;
    setFormError(null);
    setIsProcessingImage(true);
    try {
      const dataUrl = await compressWatchImageFile(file);
      setFormImage(dataUrl);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo cargar la foto seleccionada.'
      );
    } finally {
      setIsProcessingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMutating || isProcessingImage) return;
    setFormError(null);

    const trimmedName = formName.trim();
    if (!trimmedName) {
      setFormError('Ingresa el nombre del reloj.');
      return;
    }

    const parsedStock = Number(formStock);
    if (!Number.isSafeInteger(parsedStock) || parsedStock < 0 || parsedStock > 9999) {
      setFormError('La cantidad en existencia debe ser un número entero entre 0 y 9999.');
      return;
    }

    if (!isSafeImageSrc(formImage)) {
      setFormError('Debes subir una foto del reloj (PNG, JPG o WebP).');
      return;
    }

    setIsMutating(true);
    try {
      if (editingWatch) {
        const updatedOk = await onUpdateWatch(editingWatch.id, (curr) => {
          const nextBrand = formBrand.trim() || curr.brand;
          const nextCode = formCode.trim() || curr.modelCode;
          const photoChanged = formImage !== curr.mainImage;
          const nextVariants =
            curr.variants.length > 0
              ? curr.variants.map((v, idx) =>
                  idx === 0
                    ? {
                        ...v,
                        name: formColor.trim() || v.name,
                        image: photoChanged ? formImage : v.image,
                      }
                    : v
                )
              : [
                  {
                    id: `${curr.id}-v0`,
                    name: formColor.trim() || 'Presentación Principal',
                    swatchHex: '#D9A45B',
                    secondaryHex: '#181C24',
                    image: formImage,
                  },
                ];

          return {
            ...curr,
            displayName: trimmedName,
            brand: nextBrand,
            modelCode: nextCode,
            movement: formMovement,
            movementDetail:
              formMovement === 'Automático'
                ? 'Movimiento mecánico automático'
                : 'Cuarzo de alta precisión',
            strapTypes: [formStrap],
            stock: parsedStock,
            details: formDetails.trim() || curr.details,
            mainImage: formImage,
            variants: nextVariants,
            updatedAt: new Date().toISOString(),
          };
        });

        if (updatedOk) {
          closeFormModals();
          showToast(`"${trimmedName}" actualizado en inventario.`);
        }
      } else {
        const newWatch = createInventoryWatch({
          displayName: trimmedName,
          brand: formBrand,
          modelCode: formCode,
          movement: formMovement,
          strapType: formStrap,
          colorName: formColor,
          stock: parsedStock,
          details: formDetails,
          imageDataUrl: formImage,
        });

        const addedOk = await onAddWatch(newWatch);
        if (addedOk) {
          closeFormModals();
          showToast(`"${newWatch.displayName}" añadido al inventario.`);
        }
      }
    } finally {
      setIsMutating(false);
    }
  };

  // Metrics
  const stats = useMemo(() => {
    const totalModels = inventory.length;
    const totalUnits = inventory.reduce((sum, item) => sum + item.stock, 0);
    const lowStock = inventory.filter((item) => item.stock > 0 && item.stock <= 2).length;
    const outOfStock = inventory.filter((item) => item.stock === 0).length;
    return { totalModels, totalUnits, lowStock, outOfStock };
  }, [inventory]);

  // Filtered rows
  const filteredInventory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory.filter((item) => {
      if (stockFilter === 'IN_STOCK' && item.stock <= 2) return false;
      if (stockFilter === 'LOW_STOCK' && (item.stock === 0 || item.stock > 2)) return false;
      if (stockFilter === 'OUT_OF_STOCK' && item.stock !== 0) return false;

      if (q) {
        const haystack = `${item.displayName} ${item.brand} ${item.modelCode} ${item.movement}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [inventory, searchQuery, stockFilter]);

  // ---------------------------------------------------------------------------
  // 1. SEPARATE ADMIN LOGIN / FIRST-RUN SETUP VIEW
  // ---------------------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#080808] text-[#FAFAFA] flex flex-col">
        <header className="border-b border-[#262626] bg-[#080808]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
              <img
                src="/images/brand/atempo-logo.png"
                alt={`Logotipo de ${storeConfig.storeName}`}
                className="w-8 h-8 rounded-full object-cover ring-1 ring-[#D9A45B]/50"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-sm sm:text-base font-semibold tracking-[0.2em] text-[#FAFAFA]">
                ATEMPO · INVENTARIO
              </span>
            </div>

            <button
              type="button"
              onClick={onExitToCatalog}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver al Catálogo
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md bg-[#121212] border border-[#262626] rounded-xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="space-y-2 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#080808] border border-[#262626] flex items-center justify-center">
                {!showInitialSetup ? (
                  <Lock className="w-5 h-5 text-[#D9A45B]" aria-hidden="true" />
                ) : (
                  <UserPlus className="w-5 h-5 text-[#D9A45B]" aria-hidden="true" />
                )}
              </div>
              <h1 className="font-display text-2xl font-semibold text-[#FAFAFA] tracking-[0.04em]">
                {!showInitialSetup ? 'Panel de Inventario' : 'Configurar Administrador Inicial'}
              </h1>
              <p className="text-sm text-[#A1A1AA]">
                {supabaseEnabled
                  ? 'Inicia sesión con tu cuenta de administrador registrada en Supabase para gestionar el catálogo y existencias.'
                  : !showInitialSetup
                  ? 'Inicia sesión con tu cuenta de administrador para añadir, modificar o eliminar relojes y existencias.'
                  : 'Crea la cuenta única de administrador para este dispositivo. Tras configurarla, el registro público queda bloqueado.'}
              </p>
            </div>

            {showInitialSetup ? (
              <form onSubmit={handleSetupAdminSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-setup-email"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Correo del administrador
                  </label>
                  <input
                    id="admin-setup-email"
                    type="email"
                    autoComplete="email"
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    placeholder="admin@tutienda.com"
                    required
                    className="w-full h-11 px-3.5 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 focus:outline-none focus:border-[#D9A45B] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-setup-password"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Contraseña (mín. 8 caracteres, letras y números)
                  </label>
                  <div className="relative">
                    <input
                      id="admin-setup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={8}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Crea una contraseña segura"
                      required
                      className="w-full h-11 pl-3.5 pr-11 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 focus:outline-none focus:border-[#D9A45B] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] rounded cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-setup-confirm"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Confirmar contraseña
                  </label>
                  <input
                    id="admin-setup-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repite tu contraseña"
                    required
                    className="w-full h-11 px-3.5 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 focus:outline-none focus:border-[#D9A45B] transition-colors"
                  />
                </div>

                {loginError && (
                  <p
                    role="alert"
                    className="text-xs text-[#F87171] bg-[#F87171]/10 border border-[#F87171]/30 rounded px-3 py-2.5"
                  >
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] disabled:opacity-50 rounded transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {isSubmittingAuth ? 'Cifrando acceso...' : 'Registrar Administrador y Entrar'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-user-input"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Correo del administrador
                  </label>
                  <input
                    id="admin-user-input"
                    type="email"
                    autoComplete="username"
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    placeholder="admin@tutienda.com"
                    required
                    disabled={lockoutSecondsLeft > 0}
                    className="w-full h-11 px-3.5 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 disabled:opacity-50 focus:outline-none focus:border-[#D9A45B] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password-input"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Contraseña
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password-input"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Ingresa tu contraseña"
                      required
                      disabled={lockoutSecondsLeft > 0}
                      className="w-full h-11 pl-3.5 pr-11 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 disabled:opacity-50 focus:outline-none focus:border-[#D9A45B] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] rounded cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p
                    role="alert"
                    className="text-xs text-[#F87171] bg-[#F87171]/10 border border-[#F87171]/30 rounded px-3 py-2.5"
                  >
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingAuth || lockoutSecondsLeft > 0}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] disabled:opacity-50 rounded transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {lockoutSecondsLeft > 0
                    ? `Bloqueado (${lockoutSecondsLeft}s)`
                    : isSubmittingAuth
                    ? 'Verificando...'
                    : 'Ingresar al Inventario'}
                </button>
              </form>
            )}

            <p className="pt-4 border-t border-[#262626] text-[11px] text-[#A1A1AA]/80 leading-relaxed text-center">
              {supabaseEnabled
                ? 'Autenticación gestionada por Supabase Auth y validada mediante políticas RLS en servidor.'
                : 'Acceso protegido con derivación PBKDF2-SHA256 en este navegador. La sesión se cierra automáticamente al recargar la página.'}
            </p>
          </div>
        </main>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATED ADMIN INVENTORY DASHBOARD
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#080808] text-[#FAFAFA] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#262626] bg-[#080808]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/images/brand/atempo-logo.png"
              alt={`Logotipo de ${storeConfig.storeName}`}
              className="w-8 h-8 rounded-full object-cover ring-1 ring-[#D9A45B]/50 shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0 truncate">
              <span className="font-display font-semibold tracking-[0.16em] text-[#FAFAFA] whitespace-nowrap">
                ATEMPO
              </span>
              <span aria-hidden="true" className="text-[#262626]">/</span>
              <span className="text-[#A1A1AA] truncate">Inventario Admin</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onExitToCatalog}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 h-9 sm:h-10 text-xs font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver Catálogo</span>
              <span className="sm:hidden">Catálogo</span>
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 h-9 sm:h-10 text-xs font-semibold tracking-[0.06em] uppercase bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Añadir reloj</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Cerrar sesión de administrador"
              title="Cerrar sesión"
              className="inline-flex items-center justify-center w-9 sm:w-10 h-9 sm:h-10 rounded border border-[#262626] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#D9A45B] transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Notifications */}
        {storageError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 bg-[#F87171]/10 border border-[#F87171]/40 text-[#FCA5A5] rounded-lg px-4 py-3 text-xs sm:text-sm"
          >
            <span>{storageError}</span>
            <button
              type="button"
              onClick={onClearStorageError}
              aria-label="Descartar aviso"
              className="p-1 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {toastMessage && (
          <div
            role="status"
            className="flex items-center gap-2.5 bg-[#121212] border border-[#D9A45B]/60 text-[#FAFAFA] rounded-lg px-4 py-3 text-xs sm:text-sm"
          >
            <Check className="w-4 h-4 text-[#D9A45B] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Section title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#D9A45B] font-semibold">
                Panel de Administración
              </p>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#A1A1AA] border border-[#262626] bg-[#121212] rounded px-2 py-0.5">
                <Database className="w-3 h-3 text-[#D9A45B]" aria-hidden="true" />
                {supabaseEnabled ? 'Supabase conectado' : 'Almacenamiento local'}
                {adminEmail ? ` · ${adminEmail}` : ''}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#FAFAFA] mt-1">
              Control de Inventario y Existencias
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            disabled={isMutating}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-2 text-xs text-[#A1A1AA] hover:text-[#FAFAFA] disabled:opacity-50 border border-[#262626] rounded transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {supabaseEnabled ? 'Sincronizar catálogo base' : 'Restaurar catálogo inicial'}
          </button>
        </div>

        {/* KPI Strip (Single-elevation flat grid, tabular-nums) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#262626] rounded-lg bg-[#121212] divide-y lg:divide-y-0 divide-x divide-[#262626] overflow-hidden">
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#A1A1AA]">Modelos registrados</p>
            <p className="font-display text-2xl font-semibold text-[#FAFAFA] mt-1 tabular-nums">
              {stats.totalModels}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#A1A1AA]">Existencias totales</p>
            <p className="font-display text-2xl font-semibold text-[#D9A45B] mt-1 tabular-nums">
              {stats.totalUnits}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#A1A1AA]">Stock bajo (1–2 uds.)</p>
            <p className="font-display text-2xl font-semibold text-[#FAFAFA] mt-1 tabular-nums">
              {stats.lowStock}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#A1A1AA]">Agotados (0 uds.)</p>
            <p className="font-display text-2xl font-semibold text-[#FAFAFA] mt-1 tabular-nums">
              {stats.outOfStock}
            </p>
          </div>
        </div>

        {/* Search & Stock Filter Bar */}
        <div className="bg-[#121212] border border-[#262626] rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar reloj por nombre, código o marca..."
              aria-label="Buscar en inventario"
              className="w-full h-10 pl-10 pr-9 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/60 focus:outline-none focus:border-[#D9A45B] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por estado de stock">
            {[
              { value: 'ALL', label: 'Todos' },
              { value: 'IN_STOCK', label: 'En stock' },
              { value: 'LOW_STOCK', label: 'Stock bajo' },
              { value: 'OUT_OF_STOCK', label: 'Agotados' },
            ].map((opt) => {
              const active = stockFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStockFilter(opt.value as StockFilter)}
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

        {/* Inventory Table / Loading Skeleton / Empty State */}
        {isLoadingInventory ? (
          <div className="bg-[#121212] border border-[#262626] rounded-lg p-4 space-y-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 py-2 border-b border-[#262626]/60 last:border-0">
                <div className="flex items-center gap-3.5">
                  <Skeleton variant="studio" className="w-12 h-12 rounded" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40 rounded" />
                    <Skeleton className="h-3 w-28 rounded" />
                  </div>
                </div>
                <Skeleton className="h-8 w-28 rounded" />
              </div>
            ))}
          </div>
        ) : filteredInventory.length === 0 ? (
          <div className="bg-[#121212] border border-[#262626] rounded-lg px-6 py-16 text-center">
            <Package className="w-10 h-10 text-[#D9A45B] mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[#FAFAFA]">
              {inventory.length === 0
                ? 'No hay relojes en el inventario'
                : 'Ningún reloj coincide con tu búsqueda'}
            </h2>
            <p className="text-sm text-[#A1A1AA] mt-1.5 max-w-md mx-auto">
              {inventory.length === 0
                ? supabaseEnabled
                  ? 'La tabla watches de Supabase aún está vacía. Importa los 24 relojes iniciales en un clic o añade uno manualmente.'
                  : 'Añade tu primer modelo con fotografía y existencias para comenzar a gestionar el catálogo.'
                : 'Prueba limpiando los filtros o busca por otro nombre o código.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {inventory.length === 0 ? (
                <>
                  {supabaseEnabled && (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={handleSeedOrResetCatalog}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] disabled:opacity-50 rounded transition-colors cursor-pointer"
                    >
                      <Database className="w-4 h-4" />
                      {isMutating ? 'Importando...' : 'Importar catálogo inicial (24 relojes)'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openAddModal}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] rounded transition-colors cursor-pointer ${
                      supabaseEnabled
                        ? 'border border-[#262626] bg-[#080808] text-[#FAFAFA] hover:border-[#D9A45B] hover:text-[#D9A45B]'
                        : 'bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B]'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    Añadir primer reloj
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStockFilter('ALL');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors cursor-pointer"
                >
                  Mostrar todos
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-[#121212] border border-[#262626] rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#262626] bg-[#080808] text-[11px] tracking-[0.14em] uppercase text-[#A1A1AA]">
                      <th className="py-3.5 px-4 font-semibold">Reloj</th>
                      <th className="py-3.5 px-4 font-semibold">Especificación</th>
                      <th className="py-3.5 px-4 font-semibold">Estado</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Cantidad</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#262626] text-sm">
                    {filteredInventory.map((watch) => {
                      const statusLabel =
                        watch.stock === 0
                          ? 'Agotado'
                          : watch.stock <= 2
                          ? 'Stock bajo'
                          : 'En stock';
                      const statusColor =
                        watch.stock === 0
                          ? 'text-[#F87171]'
                          : watch.stock <= 2
                          ? 'text-[#D9A45B]'
                          : 'text-[#34D399]';

                      return (
                        <tr
                          key={watch.id}
                          className="hover:bg-[#171717] transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3.5">
                              <div className="w-12 h-12 rounded border border-[#262626] watch-stage-marble p-1 flex items-center justify-center shrink-0">
                                <WatchImage
                                  src={watch.mainImage}
                                  alt={watch.displayName}
                                  brandLabel={watch.brand}
                                  modelLabel={watch.modelCode}
                                  variant="studio"
                                  className="w-full h-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-display font-semibold text-[#FAFAFA] truncate">
                                  {watch.displayName}
                                </p>
                                <p className="text-xs text-[#A1A1AA] truncate">
                                  {watch.brand} · Cód. {watch.modelCode}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4 text-xs text-[#A1A1AA]">
                            <p className="text-[#FAFAFA] font-medium">{watch.movement}</p>
                            <p className="mt-0.5">{watch.strapTypes.join(' / ')}</p>
                          </td>

                          <td className="py-3 px-4 text-xs font-medium">
                            <span className={statusColor}>{statusLabel}</span>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <div
                                className="inline-flex items-center border border-[#262626] rounded bg-[#080808]"
                                role="group"
                                aria-label={`Ajustar cantidad de ${watch.displayName}`}
                              >
                                <button
                                  type="button"
                                  disabled={watch.stock <= 0 || updatingWatchId === watch.id}
                                  onClick={() => void handleAdjustStock(watch.id, -1)}
                                  aria-label={`Restar 1 unidad a ${watch.displayName}`}
                                  className="w-8 h-8 inline-flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-10 text-center text-sm font-semibold text-[#FAFAFA] tabular-nums">
                                  {watch.stock}
                                </span>
                                <button
                                  type="button"
                                  disabled={watch.stock >= 9999 || updatingWatchId === watch.id}
                                  onClick={() => void handleAdjustStock(watch.id, 1)}
                                  aria-label={`Sumar 1 unidad a ${watch.displayName}`}
                                  className="w-8 h-8 inline-flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal(watch)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FAFAFA] bg-[#080808] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                Modificar
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingWatch(watch)}
                                aria-label={`Eliminar ${watch.displayName}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F87171] bg-[#080808] border border-[#262626] hover:border-[#F87171]/60 hover:bg-[#F87171]/10 rounded transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {filteredInventory.map((watch) => {
                const statusLabel =
                  watch.stock === 0
                    ? 'Agotado'
                    : watch.stock <= 2
                    ? 'Stock bajo'
                    : 'En stock';
                const statusColor =
                  watch.stock === 0
                    ? 'text-[#F87171]'
                    : watch.stock <= 2
                    ? 'text-[#D9A45B]'
                    : 'text-[#34D399]';

                return (
                  <div
                    key={watch.id}
                    className="bg-[#121212] border border-[#262626] rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded border border-[#262626] watch-stage-marble p-1 flex items-center justify-center shrink-0">
                        <WatchImage
                          src={watch.mainImage}
                          alt={watch.displayName}
                          brandLabel={watch.brand}
                          modelLabel={watch.modelCode}
                          variant="studio"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-sm font-semibold text-[#FAFAFA] truncate">
                          {watch.displayName}
                        </p>
                        <p className="text-xs text-[#A1A1AA] truncate">
                          {watch.brand} · {watch.movement}
                        </p>
                        <p className={`text-xs font-medium mt-0.5 ${statusColor}`}>
                          {statusLabel}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#262626] flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-[#262626] rounded bg-[#080808]">
                        <button
                          type="button"
                          disabled={watch.stock <= 0 || updatingWatchId === watch.id}
                          onClick={() => void handleAdjustStock(watch.id, -1)}
                          aria-label="Disminuir stock"
                          className="w-9 h-9 inline-flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] disabled:opacity-35 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-semibold text-[#FAFAFA] tabular-nums">
                          {watch.stock}
                        </span>
                        <button
                          type="button"
                          disabled={watch.stock >= 9999 || updatingWatchId === watch.id}
                          onClick={() => void handleAdjustStock(watch.id, 1)}
                          aria-label="Aumentar stock"
                          className="w-9 h-9 inline-flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(watch)}
                          className="inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium text-[#FAFAFA] bg-[#080808] border border-[#262626] hover:border-[#D9A45B] rounded cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Modificar
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingWatch(watch)}
                          aria-label={`Eliminar ${watch.displayName}`}
                          className="inline-flex items-center justify-center w-9 h-9 text-[#F87171] bg-[#080808] border border-[#262626] hover:border-[#F87171]/60 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* ADD OR EDIT WATCH MODAL */}
      {(addModalOpen || editingWatch) && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inventory-form-title"
          onClick={closeFormModals}
        >
          <div
            className="w-full max-w-2xl max-h-[92vh] bg-[#121212] border-t sm:border border-[#262626] rounded-t-2xl sm:rounded-xl overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#262626] bg-[#080808] flex items-center justify-between shrink-0">
              <h2
                id="inventory-form-title"
                className="font-display text-lg font-semibold text-[#FAFAFA]"
              >
                {editingWatch ? `Modificar: ${editingWatch.displayName}` : 'Añadir Reloj al Inventario'}
              </h2>
              <button
                type="button"
                onClick={closeFormModals}
                aria-label="Cerrar formulario"
                className="w-9 h-9 inline-flex items-center justify-center rounded border border-[#262626] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#D9A45B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-5">
              {/* Photo Upload + Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5">
                  <div className="aspect-square w-full max-w-[200px] mx-auto rounded-lg border border-[#262626] watch-stage-marble p-4 flex items-center justify-center overflow-hidden">
                    {isProcessingImage ? (
                      <Skeleton variant="studio" className="w-full h-full rounded-md" />
                    ) : isSafeImageSrc(formImage) ? (
                      <img
                        src={formImage}
                        alt={formName || 'Vista previa del reloj'}
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="text-center text-[#475569] space-y-2">
                        <ImagePlus className="w-8 h-8 mx-auto opacity-70" />
                        <p className="text-[11px] font-medium">Sin foto cargada</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-3">
                  <label className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium">
                    Foto del reloj *
                  </label>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handlePhotoFileChange(e.dataTransfer.files?.[0]);
                    }}
                    className="border border-dashed border-[#262626] hover:border-[#D9A45B]/70 bg-[#080808] rounded-lg p-4 text-center space-y-2 transition-colors"
                  >
                    <Upload className="w-5 h-5 text-[#D9A45B] mx-auto" />
                    <p className="text-xs text-[#A1A1AA]">
                      Arrastra una imagen aquí o selecciónala desde tu dispositivo.
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => handlePhotoFileChange(e.target.files?.[0])}
                      className="sr-only"
                      id="watch-photo-upload"
                    />
                    <label
                      htmlFor="watch-photo-upload"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#121212] text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded cursor-pointer transition-colors"
                    >
                      {isProcessingImage
                        ? 'Procesando imagen...'
                        : formImage
                        ? 'Cambiar foto'
                        : 'Subir foto del reloj'}
                    </label>
                    <p className="text-[11px] text-[#A1A1AA]/70">
                      PNG, JPG o WebP (se optimiza automáticamente).
                    </p>
                  </div>
                </div>
              </div>

              {/* Name & Quantity */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-8">
                  <label
                    htmlFor="watch-name-input"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Nombre del reloj *
                  </label>
                  <input
                    id="watch-name-input"
                    type="text"
                    required
                    maxLength={80}
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ej. POEDAGAR 990"
                    className="w-full h-11 px-3.5 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 focus:outline-none focus:border-[#D9A45B]"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label
                    htmlFor="watch-stock-input"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Cantidad (Stock) *
                  </label>
                  <input
                    id="watch-stock-input"
                    type="number"
                    min={0}
                    max={9999}
                    step={1}
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] tabular-nums focus:outline-none focus:border-[#D9A45B]"
                  />
                </div>
              </div>

              {/* Brand, Code & Color */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="watch-brand-input"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Marca
                  </label>
                  <input
                    id="watch-brand-input"
                    type="text"
                    maxLength={40}
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    placeholder="POEDAGAR"
                    className="w-full h-10 px-3 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] focus:outline-none focus:border-[#D9A45B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="watch-code-input"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Código
                  </label>
                  <input
                    id="watch-code-input"
                    type="text"
                    maxLength={30}
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="Ej. 990"
                    className="w-full h-10 px-3 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] focus:outline-none focus:border-[#D9A45B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="watch-color-input"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Color principal
                  </label>
                  <input
                    id="watch-color-input"
                    type="text"
                    maxLength={60}
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value)}
                    placeholder="Ej. Acero / Esfera Negra"
                    className="w-full h-10 px-3 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] focus:outline-none focus:border-[#D9A45B]"
                  />
                </div>
              </div>

              {/* Movement & Strap */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="watch-movement-select"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Movimiento
                  </label>
                  <select
                    id="watch-movement-select"
                    value={formMovement}
                    onChange={(e) => setFormMovement(e.target.value as WatchMovement)}
                    className="w-full h-10 px-3 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] focus:outline-none focus:border-[#D9A45B]"
                  >
                    {MOVEMENT_VALUES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="watch-strap-select"
                    className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                  >
                    Tipo de correa
                  </label>
                  <select
                    id="watch-strap-select"
                    value={formStrap}
                    onChange={(e) => setFormStrap(e.target.value as StrapCategory)}
                    className="w-full h-10 px-3 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] focus:outline-none focus:border-[#D9A45B]"
                  >
                    {STRAP_VALUES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Details */}
              <div>
                <label
                  htmlFor="watch-details-input"
                  className="block text-xs tracking-[0.14em] uppercase text-[#A1A1AA] font-medium mb-1.5"
                >
                  Descripción / Detalles (opcional)
                </label>
                <textarea
                  id="watch-details-input"
                  rows={2}
                  maxLength={240}
                  value={formDetails}
                  onChange={(e) => setFormDetails(e.target.value)}
                  placeholder="Ej. Función de fecha, manecillas luminosas y cristal Hardlex."
                  className="w-full p-3 bg-[#080808] border border-[#262626] rounded text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 focus:outline-none focus:border-[#D9A45B]"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs text-[#F87171] bg-[#F87171]/10 border border-[#F87171]/30 rounded px-3 py-2.5"
                >
                  {formError}
                </p>
              )}

              <div className="pt-3 border-t border-[#262626] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeFormModals}
                  className="px-4 py-2.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] border border-[#262626] rounded transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isProcessingImage || isMutating}
                  className="px-5 py-2.5 text-xs font-semibold tracking-[0.08em] uppercase bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] disabled:opacity-50 rounded transition-colors cursor-pointer"
                >
                  {isMutating
                    ? 'Guardando...'
                    : editingWatch
                    ? 'Guardar cambios'
                    : 'Agregar al inventario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingWatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          onClick={() => setDeletingWatch(null)}
        >
          <div
            className="w-full max-w-md bg-[#121212] border border-[#262626] rounded-xl p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <h2 id="delete-confirm-title" className="font-display text-lg font-semibold text-[#FAFAFA]">
                Eliminar reloj del inventario
              </h2>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                ¿Seguro que deseas eliminar <strong className="text-[#FAFAFA]">{deletingWatch.displayName}</strong> junto con sus{' '}
                <strong className="text-[#FAFAFA] tabular-nums">{deletingWatch.stock}</strong> existencias? También dejará de aparecer en el catálogo público.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingWatch(null)}
                className="px-4 py-2.5 text-xs font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] rounded transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={async () => {
                  const deletedName = deletingWatch.displayName;
                  const targetId = deletingWatch.id;
                  setIsMutating(true);
                  try {
                    const ok = await onDeleteWatch(targetId);
                    setDeletingWatch(null);
                    if (ok) {
                      showToast(`"${deletedName}" eliminado del sistema.`);
                    }
                  } finally {
                    setIsMutating(false);
                  }
                }}
                className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] bg-[#DC2626] text-white hover:bg-[#EF4444] disabled:opacity-50 rounded transition-colors cursor-pointer"
              >
                {isMutating ? 'Eliminando...' : 'Eliminar definitivamente'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESET DEFAULT INVENTORY MODAL */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
          onClick={() => setResetConfirmOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#121212] border border-[#262626] rounded-xl p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <h2 id="reset-confirm-title" className="font-display text-lg font-semibold text-[#FAFAFA]">
                {supabaseEnabled ? 'Sincronizar catálogo base en Supabase' : 'Restaurar catálogo inicial'}
              </h2>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                {supabaseEnabled
                  ? 'Esta acción cargará o actualizará los 24 relojes originales del catálogo con 5 unidades iniciales en la tabla watches de Supabase.'
                  : 'Esta acción restablecerá los 24 relojes originales del catálogo con 5 unidades en stock cada uno y descartará los cambios locales realizados.'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2.5 text-xs font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] rounded transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => void handleSeedOrResetCatalog()}
                className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] disabled:opacity-50 rounded transition-colors cursor-pointer"
              >
                {isMutating
                  ? 'Sincronizando...'
                  : supabaseEnabled
                  ? 'Sincronizar catálogo'
                  : 'Restaurar inventario'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
