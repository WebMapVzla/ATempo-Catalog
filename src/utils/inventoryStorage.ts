import { WATCH_PRODUCTS, WatchProduct, WatchMovement, StrapCategory, WatchVariant } from '../data/products';

export interface InventoryWatch extends WatchProduct {
  stock: number;
  updatedAt: string;
}

export const INVENTORY_STORAGE_KEY = 'atempo_inventory_v1';
export const ADMIN_AUTH_STORAGE_KEY = 'atempo_admin_auth_v1';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const VALID_HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;
const VALID_STRAP_SET = new Set<StrapCategory>(['Acero Inoxidable', 'Cuero', 'Silicona', 'Textil']);
const MAX_STOCK_LIMIT = 9999;

export interface StoredAdminRecord {
  email: string;
  saltHex: string;
  hashHex: string;
  role: 'admin';
  claimedAt: string;
}

export function isValidWatchId(id: unknown): id is string {
  return typeof id === 'string' && VALID_ID_REGEX.test(id);
}

export function sanitizeTextField(value: unknown, maxLength: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
  return cleaned || fallback;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function derivePasswordHashHex(password: string, salt: Uint8Array): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('Este navegador no soporta cifrado Web Crypto para proteger las credenciales.');
  }
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const saltBuffer = salt.buffer.slice(salt.byteOffset, salt.byteOffset + salt.byteLength) as ArrayBuffer;
  const bits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function loadStoredAdminRecord(): StoredAdminRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.email !== 'string' ||
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(parsed.email) ||
      typeof parsed.saltHex !== 'string' ||
      !/^[0-9a-f]{32}$/i.test(parsed.saltHex) ||
      typeof parsed.hashHex !== 'string' ||
      !/^[0-9a-f]{64}$/i.test(parsed.hashHex) ||
      parsed.role !== 'admin'
    ) {
      return null;
    }
    return {
      email: parsed.email.toLowerCase(),
      saltHex: parsed.saltHex.toLowerCase(),
      hashHex: parsed.hashHex.toLowerCase(),
      role: 'admin',
      claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function hasAdminConfigured(): boolean {
  return loadStoredAdminRecord() !== null;
}

/**
 * Registro único inicial de administrador cuando aún no existe ninguno configurado.
 * Bloqueado permanentemente tras el primer registro para evitar auto-registro privilegiado.
 */
export async function claimInitialAdmin(
  emailInput: string,
  passwordInput: string
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  if (hasAdminConfigured()) {
    return {
      ok: false,
      error: 'Ya existe un administrador configurado. El registro público de administradores está deshabilitado.',
    };
  }

  const email = sanitizeTextField(emailInput, 120).toLowerCase();
  if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    return { ok: false, error: 'Ingresa un correo electrónico válido para el administrador.' };
  }

  if (passwordInput.length < 8 || !/[A-Za-z]/.test(passwordInput) || !/\d/.test(passwordInput)) {
    return {
      ok: false,
      error: 'La contraseña debe tener al menos 8 caracteres e incluir letras y números.',
    };
  }

  try {
    const salt = new Uint8Array(16);
    window.crypto.getRandomValues(salt);
    const saltHex = bytesToHex(salt);
    const hashHex = await derivePasswordHashHex(passwordInput, salt);

    const record: StoredAdminRecord = {
      email,
      saltHex,
      hashHex,
      role: 'admin',
      claimedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify(record));
    return { ok: true, email };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'No se pudo inicializar el acceso administrativo.',
    };
  }
}

export async function verifyAdminLogin(
  emailInput: string,
  passwordInput: string
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const stored = loadStoredAdminRecord();
  if (!stored) {
    return { ok: false, error: 'Aún no hay un administrador configurado.' };
  }

  const normalizedEmail = sanitizeTextField(emailInput, 120).toLowerCase();
  if (!normalizedEmail || !passwordInput) {
    return { ok: false, error: 'Ingresa tu correo y contraseña de administrador.' };
  }

  try {
    const candidateHash = await derivePasswordHashHex(passwordInput, hexToBytes(stored.saltHex));
    const emailMatches = normalizedEmail === stored.email;
    const hashMatches = constantTimeEqualHex(candidateHash, stored.hashHex);

    if (emailMatches && hashMatches && stored.role === 'admin') {
      return { ok: true, email: stored.email };
    }
    return { ok: false, error: 'Correo o contraseña inválidos.' };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'No se pudo verificar el acceso administrativo.',
    };
  }
}

export function isSafeImageSrc(src: unknown): src is string {
  if (!src || typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (trimmed.length === 0 || trimmed.length > 450_000) return false;
  if (/^\/images\/[a-zA-Z0-9/_.-]+\.(png|jpe?g|webp)$/i.test(trimmed)) return true;
  if (/^https:\/\/[^\s"'<>]+$/i.test(trimmed)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  return false;
}

export function buildDefaultInventory(): InventoryWatch[] {
  const now = new Date().toISOString();
  return WATCH_PRODUCTS.map((watch) => ({
    ...watch,
    stock: typeof watch.stock === 'number' ? watch.stock : 5,
    updatedAt: now,
  }));
}

const AUTHORITATIVE_PRICES = new Map<string, number | undefined>(
  WATCH_PRODUCTS.map((w) => [w.id, w.priceUsd])
);

export function loadInventory(): InventoryWatch[] {
  if (typeof window === 'undefined') {
    return buildDefaultInventory();
  }

  try {
    const raw = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (!raw) {
      const seeded = buildDefaultInventory();
      window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return buildDefaultInventory();
    }

    const seenIds = new Set<string>();
    const sanitizedList: InventoryWatch[] = [];

    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      if (!isValidWatchId(item.id) || seenIds.has(item.id)) continue;
      const displayName = sanitizeTextField(item.displayName, 80);
      if (!displayName || !Array.isArray(item.variants)) continue;

      seenIds.add(item.id);

      const safeMainImage = isSafeImageSrc(item.mainImage)
        ? item.mainImage
        : '/images/brand/atempo-logo.png';

      const safeVariants: WatchVariant[] = [];
      for (let idx = 0; idx < Math.min(item.variants.length, 16); idx++) {
        const v = item.variants[idx];
        if (!v || typeof v !== 'object') continue;
        const vId = isValidWatchId(v.id) ? v.id : `${item.id}-v${idx}`;
        safeVariants.push({
          id: vId,
          name: sanitizeTextField(v.name, 70, 'Presentación Principal'),
          swatchHex:
            typeof v.swatchHex === 'string' && VALID_HEX_REGEX.test(v.swatchHex)
              ? v.swatchHex
              : '#D9A45B',
          secondaryHex:
            typeof v.secondaryHex === 'string' && VALID_HEX_REGEX.test(v.secondaryHex)
              ? v.secondaryHex
              : undefined,
          image: isSafeImageSrc(v.image) ? v.image : safeMainImage,
        });
      }

      if (safeVariants.length === 0) {
        safeVariants.push({
          id: `${item.id}-v0`,
          name: 'Presentación Principal',
          swatchHex: '#D9A45B',
          secondaryHex: '#181C24',
          image: safeMainImage,
        });
      }

      const safeMovement: WatchMovement =
        item.movement === 'Automático' ? 'Automático' : 'Cuarzo';

      const safeStraps: StrapCategory[] = Array.isArray(item.strapTypes)
        ? item.strapTypes.filter((s: unknown): s is StrapCategory =>
            typeof s === 'string' && VALID_STRAP_SET.has(s as StrapCategory)
          )
        : [];
      if (safeStraps.length === 0) {
        safeStraps.push('Acero Inoxidable');
      }

      const rawStock = Number(item.stock);
      const safeStock =
        Number.isFinite(rawStock) && rawStock >= 0
          ? Math.min(MAX_STOCK_LIMIT, Math.floor(rawStock))
          : 0;

      // Never trust client-tampered priceUsd from localStorage; use authoritative catalog value only
      const authoritativePrice = AUTHORITATIVE_PRICES.get(item.id);

      sanitizedList.push({
        id: item.id,
        brand: sanitizeTextField(item.brand, 40, 'POEDAGAR'),
        modelCode: sanitizeTextField(item.modelCode, 30, displayName),
        displayName,
        movement: safeMovement,
        movementDetail: sanitizeTextField(
          item.movementDetail,
          80,
          safeMovement === 'Automático'
            ? 'Movimiento mecánico automático'
            : 'Cuarzo de alta precisión'
        ),
        material: sanitizeTextField(
          item.material,
          120,
          'Caja y brazalete de Acero Inoxidable'
        ),
        strapTypes: safeStraps,
        waterResistance: sanitizeTextField(
          item.waterResistance,
          80,
          '3 ATM (Salpicaduras y lluvia ligera)'
        ),
        details: sanitizeTextField(
          item.details,
          260,
          'Reloj original de colección con acabado de alta precisión.'
        ),
        highlights: Array.isArray(item.highlights)
          ? item.highlights
              .slice(0, 6)
              .map((h: unknown) => sanitizeTextField(h, 40))
              .filter(Boolean)
          : [safeMovement, safeStraps[0], '3 ATM'],
        hasHardlex: Boolean(item.hasHardlex),
        hasLuminous: item.hasLuminous !== false,
        featuredAutomatic: item.id === 'winner-02b' || Boolean(item.featuredAutomatic),
        priceUsd: authoritativePrice,
        stock: safeStock,
        mainImage: safeMainImage,
        variants: safeVariants,
        updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
      });
    }

    return sanitizedList;
  } catch {
    return buildDefaultInventory();
  }
}

export function saveInventory(items: InventoryWatch[]): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') return { ok: true };
  try {
    window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(items));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'Se alcanzó el límite de almacenamiento del navegador. Prueba subir una foto más ligera o eliminar artículos sin uso.'
        : 'No se pudo guardar el cambio en el almacenamiento local del navegador.';
    return { ok: false, error: message };
  }
}

export function resetInventoryToDefault(): InventoryWatch[] {
  const seeded = buildDefaultInventory();
  saveInventory(seeded);
  return seeded;
}

const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Valida y comprime la foto subida del reloj a máx. 720x720 px en WebP/JPEG para mantener
 * alta nitidez y bajo peso dentro del navegador.
 */
export function compressWatchImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      reject(new Error('Formato no compatible. Sube una imagen PNG, JPG o WebP.'));
      return;
    }
    if (file.size > MAX_RAW_FILE_BYTES) {
      reject(new Error('La imagen supera los 10 MB permitidos. Elige un archivo más ligero.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo seleccionado no es una imagen válida.'));
      img.onload = () => {
        const maxSide = 720;
        let targetWidth = img.naturalWidth || maxSide;
        let targetHeight = img.naturalHeight || maxSide;

        if (targetWidth > maxSide || targetHeight > maxSide) {
          if (targetWidth >= targetHeight) {
            targetHeight = Math.round((targetHeight / targetWidth) * maxSide);
            targetWidth = maxSide;
          } else {
            targetWidth = Math.round((targetWidth / targetHeight) * maxSide);
            targetHeight = maxSide;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, targetWidth);
        canvas.height = Math.max(1, targetHeight);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen en este navegador.'));
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        let output = canvas.toDataURL('image/webp', 0.82);
        if (!output.startsWith('data:image/webp')) {
          output = canvas.toDataURL('image/jpeg', 0.84);
        }

        if (!isSafeImageSrc(output)) {
          reject(new Error('No se pudo generar una vista previa segura de la imagen.'));
          return;
        }

        resolve(output);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export interface NewWatchInput {
  displayName: string;
  brand: string;
  modelCode: string;
  movement: WatchMovement;
  strapType: StrapCategory;
  colorName: string;
  stock: number;
  details: string;
  imageDataUrl: string;
}

export function createInventoryWatch(input: NewWatchInput): InventoryWatch {
  const cleanName = sanitizeTextField(input.displayName, 80);
  const cleanBrand = sanitizeTextField(input.brand, 40, 'POEDAGAR');

  // Safe prefix stripping without constructing dynamic RegExp from user input
  let derivedCode = cleanName;
  if (cleanName.toLowerCase().startsWith(cleanBrand.toLowerCase())) {
    derivedCode = cleanName.slice(cleanBrand.length).trim();
  }
  const cleanCode = sanitizeTextField(input.modelCode, 30) || derivedCode || cleanName;

  const slug = cleanName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);

  const uniqueSuffix = Date.now().toString(36);
  const id = `${slug || 'reloj'}-${uniqueSuffix}`;
  const cleanColor = sanitizeTextField(input.colorName, 60, 'Presentación Principal');
  const safeImage = isSafeImageSrc(input.imageDataUrl)
    ? input.imageDataUrl
    : '/images/brand/atempo-logo.png';

  const materialByStrap: Record<StrapCategory, string> = {
    'Acero Inoxidable': 'Caja y brazalete de Acero Inoxidable',
    Cuero: 'Caja de Acero Inoxidable y correa de cuero',
    Silicona: 'Caja de Acero Inoxidable y correa de silicona',
    Textil: 'Caja de Acero Inoxidable y correa textil/lona',
  };

  const safeStock = Math.min(MAX_STOCK_LIMIT, Math.max(0, Math.floor(input.stock)));

  return {
    id,
    brand: cleanBrand,
    modelCode: cleanCode,
    displayName: cleanName,
    movement: input.movement,
    movementDetail:
      input.movement === 'Automático'
        ? 'Movimiento mecánico automático'
        : 'Cuarzo de alta precisión',
    material: materialByStrap[input.strapType],
    strapTypes: [input.strapType],
    waterResistance: '3 ATM (Salpicaduras y lluvia ligera)',
    details:
      sanitizeTextField(input.details, 240) ||
      'Reloj original de colección con acabado de alta precisión y manecillas luminosas.',
    highlights: [input.movement, input.strapType, '3 ATM', 'Original ATempo'],
    hasLuminous: true,
    stock: safeStock,
    mainImage: safeImage,
    variants: [
      {
        id: `${id}-v0`,
        name: cleanColor,
        swatchHex: '#D9A45B',
        secondaryHex: '#181C24',
        image: safeImage,
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}
