import { StrapCategory, WATCH_PRODUCTS, WatchMovement, WatchVariant } from '../data/products';
import { supabase } from '../lib/supabase';
import {
  InventoryWatch,
  buildDefaultInventory,
  isSafeImageSrc,
  isValidWatchId,
  sanitizeTextField,
} from '../utils/inventoryStorage';

interface SupabaseWatchRow {
  id: string;
  brand: string;
  model_code: string;
  display_name: string;
  movement: string;
  movement_detail: string;
  material: string;
  strap_types: string[] | null;
  water_resistance: string;
  details: string;
  highlights: string[] | null;
  has_hardlex: boolean | null;
  has_luminous: boolean | null;
  featured_automatic: boolean | null;
  price_usd: number | string | null;
  stock: number | null;
  main_image: string;
  variants: unknown;
  sort_order: number | null;
  updated_at: string | null;
}

const VALID_HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;
const VALID_STRAP_SET = new Set<StrapCategory>([
  'Acero Inoxidable',
  'Cuero',
  'Silicona',
  'Textil',
]);
const AUTHORITATIVE_PRICES = new Map<string, number | undefined>(
  WATCH_PRODUCTS.map((w) => [w.id, w.priceUsd])
);

function mapRowToInventoryWatch(row: SupabaseWatchRow): InventoryWatch | null {
  if (!isValidWatchId(row.id)) return null;
  const displayName = sanitizeTextField(row.display_name, 80);
  if (!displayName) return null;

  const safeMainImage = isSafeImageSrc(row.main_image)
    ? row.main_image
    : '/images/brand/atempo-logo.png';

  const safeVariants: WatchVariant[] = [];
  if (Array.isArray(row.variants)) {
    for (let idx = 0; idx < Math.min(row.variants.length, 16); idx++) {
      const v = row.variants[idx] as Record<string, unknown> | null;
      if (!v || typeof v !== 'object') continue;
      safeVariants.push({
        id: isValidWatchId(v.id) ? v.id : `${row.id}-v${idx}`,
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
  }

  if (safeVariants.length === 0) {
    safeVariants.push({
      id: `${row.id}-v0`,
      name: 'Presentación Principal',
      swatchHex: '#D9A45B',
      secondaryHex: '#181C24',
      image: safeMainImage,
    });
  }

  const safeMovement: WatchMovement = row.movement === 'Automático' ? 'Automático' : 'Cuarzo';
  const safeStraps: StrapCategory[] = Array.isArray(row.strap_types)
    ? row.strap_types.filter((s): s is StrapCategory =>
        VALID_STRAP_SET.has(s as StrapCategory)
      )
    : [];
  if (safeStraps.length === 0) {
    safeStraps.push('Acero Inoxidable');
  }

  const rawStock = Number(row.stock);
  const safeStock =
    Number.isFinite(rawStock) && rawStock >= 0 ? Math.min(9999, Math.floor(rawStock)) : 0;

  const parsedDbPrice =
    row.price_usd !== null && row.price_usd !== undefined ? Number(row.price_usd) : undefined;
  const safePrice =
    typeof parsedDbPrice === 'number' && Number.isFinite(parsedDbPrice) && parsedDbPrice >= 0
      ? parsedDbPrice
      : AUTHORITATIVE_PRICES.get(row.id);

  return {
    id: row.id,
    brand: sanitizeTextField(row.brand, 40, 'POEDAGAR'),
    modelCode: sanitizeTextField(row.model_code, 30, displayName),
    displayName,
    movement: safeMovement,
    movementDetail: sanitizeTextField(
      row.movement_detail,
      80,
      safeMovement === 'Automático'
        ? 'Movimiento mecánico automático'
        : 'Cuarzo de alta precisión'
    ),
    material: sanitizeTextField(
      row.material,
      120,
      'Caja y brazalete de Acero Inoxidable'
    ),
    strapTypes: safeStraps,
    waterResistance: sanitizeTextField(
      row.water_resistance,
      80,
      '3 ATM (Salpicaduras y lluvia ligera)'
    ),
    details: sanitizeTextField(
      row.details,
      260,
      'Reloj original de colección con acabado de alta precisión.'
    ),
    highlights: Array.isArray(row.highlights)
      ? row.highlights
          .slice(0, 6)
          .map((h) => sanitizeTextField(h, 40))
          .filter(Boolean)
      : [safeMovement, safeStraps[0], '3 ATM'],
    hasHardlex: Boolean(row.has_hardlex),
    hasLuminous: row.has_luminous !== false,
    featuredAutomatic: row.id === 'winner-02b' || Boolean(row.featured_automatic),
    priceUsd: safePrice,
    stock: safeStock,
    mainImage: safeMainImage,
    variants: safeVariants,
    updatedAt: typeof row.updated_at === 'string' ? row.updated_at : new Date().toISOString(),
  };
}

function mapWatchToDbRow(watch: InventoryWatch, sortOrder = 1000) {
  return {
    id: watch.id,
    brand: sanitizeTextField(watch.brand, 40, 'POEDAGAR'),
    model_code: sanitizeTextField(watch.modelCode, 30, watch.displayName),
    display_name: sanitizeTextField(watch.displayName, 80),
    movement: watch.movement === 'Automático' ? 'Automático' : 'Cuarzo',
    movement_detail: sanitizeTextField(watch.movementDetail, 80),
    material: sanitizeTextField(watch.material, 120),
    strap_types: watch.strapTypes,
    water_resistance: sanitizeTextField(watch.waterResistance, 80),
    details: sanitizeTextField(watch.details, 260),
    highlights: watch.highlights.slice(0, 6),
    has_hardlex: Boolean(watch.hasHardlex),
    has_luminous: watch.hasLuminous !== false,
    featured_automatic: Boolean(watch.featuredAutomatic),
    price_usd:
      typeof watch.priceUsd === 'number' && Number.isFinite(watch.priceUsd) && watch.priceUsd >= 0
        ? watch.priceUsd
        : null,
    stock: Math.min(9999, Math.max(0, Math.floor(watch.stock))),
    main_image: isSafeImageSrc(watch.mainImage)
      ? watch.mainImage
      : '/images/brand/atempo-logo.png',
    variants: watch.variants,
    sort_order: sortOrder,
  };
}

function formatSupabaseError(
  fallback: string,
  error: { code?: string | null; message?: string | null } | null | undefined
): string {
  if (!error) return fallback;
  const code = sanitizeTextField(error.code ?? '', 24);
  const detail = sanitizeTextField(error.message ?? '', 120);
  if (!code && !detail) return fallback;
  const suffix = [code, detail].filter(Boolean).join(': ');
  return `${fallback} (${suffix})`;
}

export async function fetchWatchesFromSupabase(): Promise<{
  ok: boolean;
  items: InventoryWatch[];
  error?: string;
}> {
  if (!supabase) {
    return { ok: false, items: [], error: 'Supabase no está configurado.' };
  }

  try {
    const { data, error } = await supabase
      .from('watches')
      .select(
        'id, brand, model_code, display_name, movement, movement_detail, material, strap_types, water_resistance, details, highlights, has_hardlex, has_luminous, featured_automatic, price_usd, stock, main_image, variants, sort_order, updated_at'
      )
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      return {
        ok: false,
        items: [],
        error: formatSupabaseError('No se pudo consultar el inventario desde Supabase.', error),
      };
    }

    const mapped = ((data ?? []) as SupabaseWatchRow[])
      .map(mapRowToInventoryWatch)
      .filter((w): w is InventoryWatch => w !== null);

    return { ok: true, items: mapped };
  } catch (err) {
    const detail = sanitizeTextField(err instanceof Error ? err.message : '', 120);
    return {
      ok: false,
      items: [],
      error: detail
        ? `Error de conexión al consultar Supabase (${detail}).`
        : 'Error de conexión al consultar el inventario en Supabase.',
    };
  }
}

/**
 * Sube la foto comprimida (data URL WebP/JPEG) al bucket público 'watch-images' si existe.
 * Si el bucket no está creado todavía, devuelve el data URL comprimido como respaldo seguro.
 */
export async function uploadWatchImageIfPossible(
  imageSrc: string,
  watchId: string
): Promise<string> {
  if (!supabase || !imageSrc.startsWith('data:image/')) {
    return imageSrc;
  }

  try {
    const response = await fetch(imageSrc);
    const blob = await response.blob();
    const ext = blob.type.includes('webp') ? 'webp' : blob.type.includes('png') ? 'png' : 'jpg';
    const cleanId = watchId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'watch';
    const objectPath = `${cleanId}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from('watch-images')
      .upload(objectPath, blob, {
        contentType: blob.type || 'image/webp',
        upsert: true,
      });

    if (error) {
      return imageSrc;
    }

    const { data } = supabase.storage.from('watch-images').getPublicUrl(objectPath);
    return isSafeImageSrc(data.publicUrl) ? data.publicUrl : imageSrc;
  } catch {
    return imageSrc;
  }
}

export async function insertWatchInSupabase(
  watch: InventoryWatch
): Promise<{ ok: true; item: InventoryWatch } | { ok: false; error: string }> {
  if (!supabase) return { ok: false, error: 'Supabase no está configurado.' };

  const uploadedMain = await uploadWatchImageIfPossible(watch.mainImage, watch.id);
  const preparedWatch: InventoryWatch = {
    ...watch,
    mainImage: uploadedMain,
    variants: watch.variants.map((v, idx) =>
      idx === 0 && v.image === watch.mainImage ? { ...v, image: uploadedMain } : v
    ),
  };

  const row = mapWatchToDbRow(preparedWatch, 0);
  const { data, error } = await supabase
    .from('watches')
    .insert(row)
    .select(
      'id, brand, model_code, display_name, movement, movement_detail, material, strap_types, water_resistance, details, highlights, has_hardlex, has_luminous, featured_automatic, price_usd, stock, main_image, variants, sort_order, updated_at'
    )
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: formatSupabaseError(
        'No se pudo guardar el nuevo reloj en Supabase. Verifica que tu sesión sea de administrador.',
        error
      ),
    };
  }

  const mapped = mapRowToInventoryWatch(data as SupabaseWatchRow);
  return mapped
    ? { ok: true, item: mapped }
    : { ok: false, error: 'Error al procesar el reloj guardado en Supabase.' };
}

export async function updateWatchInSupabase(
  watch: InventoryWatch
): Promise<{ ok: true; item: InventoryWatch } | { ok: false; error: string }> {
  if (!supabase) return { ok: false, error: 'Supabase no está configurado.' };

  const uploadedMain = await uploadWatchImageIfPossible(watch.mainImage, watch.id);
  const preparedWatch: InventoryWatch = {
    ...watch,
    mainImage: uploadedMain,
    variants: watch.variants.map((v, idx) =>
      idx === 0 && v.image === watch.mainImage ? { ...v, image: uploadedMain } : v
    ),
  };

  const row = mapWatchToDbRow(preparedWatch);
  const { data, error } = await supabase
    .from('watches')
    .update({
      brand: row.brand,
      model_code: row.model_code,
      display_name: row.display_name,
      movement: row.movement,
      movement_detail: row.movement_detail,
      material: row.material,
      strap_types: row.strap_types,
      water_resistance: row.water_resistance,
      details: row.details,
      highlights: row.highlights,
      has_hardlex: row.has_hardlex,
      has_luminous: row.has_luminous,
      featured_automatic: row.featured_automatic,
      price_usd: row.price_usd,
      stock: row.stock,
      main_image: row.main_image,
      variants: row.variants,
    })
    .eq('id', preparedWatch.id)
    .select(
      'id, brand, model_code, display_name, movement, movement_detail, material, strap_types, water_resistance, details, highlights, has_hardlex, has_luminous, featured_automatic, price_usd, stock, main_image, variants, sort_order, updated_at'
    )
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: formatSupabaseError(
        'No se pudo actualizar el reloj en Supabase. Verifica tu sesión de administrador.',
        error
      ),
    };
  }

  const mapped = mapRowToInventoryWatch(data as SupabaseWatchRow);
  return mapped
    ? { ok: true, item: mapped }
    : { ok: false, error: 'Error al leer el reloj actualizado.' };
}

export async function deleteWatchInSupabase(
  watchId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!supabase) return { ok: false, error: 'Supabase no está configurado.' };
  if (!isValidWatchId(watchId)) return { ok: false, error: 'Identificador inválido.' };

  const { error } = await supabase.from('watches').delete().eq('id', watchId);
  if (error) {
    return {
      ok: false,
      error: formatSupabaseError(
        'No se pudo eliminar el reloj en Supabase. Verifica tu sesión de administrador.',
        error
      ),
    };
  }
  return { ok: true };
}

export async function seedDefaultCatalogInSupabase(): Promise<
  { ok: true; items: InventoryWatch[] } | { ok: false; error: string }
> {
  if (!supabase) return { ok: false, error: 'Supabase no está configurado.' };

  const defaults = buildDefaultInventory();
  const rows = defaults.map((watch, idx) => mapWatchToDbRow(watch, idx + 1));

  const { error } = await supabase.from('watches').upsert(rows, { onConflict: 'id' });
  if (error) {
    return {
      ok: false,
      error: formatSupabaseError(
        'No se pudo importar el catálogo inicial en Supabase. Verifica permisos de administrador.',
        error
      ),
    };
  }

  const fetched = await fetchWatchesFromSupabase();
  if (!fetched.ok) {
    return { ok: false, error: fetched.error ?? 'Error al recargar el catálogo.' };
  }
  return { ok: true, items: fetched.items };
}

const VALID_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

type AdminCheckResult =
  | { ok: true; userId: string; email: string }
  | { ok: false; error: string };

async function fetchAuthorizedAdminRecord(
  userId: string,
  expectedEmail: string
): Promise<AdminCheckResult> {
  if (!supabase) {
    return { ok: false, error: 'La base de datos Supabase no está configurada.' };
  }
  const normalizedExpected = expectedEmail.trim().toLowerCase();

  try {
    const { data: adminRow, error } = await supabase
      .from('admin_users')
      .select('user_id, email')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      const code = sanitizeTextField(error.code ?? '', 20);
      const msg = sanitizeTextField(error.message ?? '', 120);
      return {
        ok: false,
        error: `Error al consultar la tabla admin_users (${code || 'DB'}: ${msg || 'verifica que schema.sql esté ejecutado y las políticas RLS estén activas'}).`,
      };
    }

    if (!adminRow || typeof adminRow.email !== 'string') {
      return {
        ok: false,
        error: `La cuenta "${normalizedExpected}" inició sesión correctamente, pero no aparece registrada en la tabla admin_users.`,
      };
    }

    const normalizedRowEmail = adminRow.email.trim().toLowerCase();
    if (normalizedRowEmail !== normalizedExpected) {
      return {
        ok: false,
        error: `El correo en admin_users no coincide con "${normalizedExpected}". Verifica el registro en Supabase.`,
      };
    }

    return {
      ok: true,
      userId: adminRow.user_id,
      email: normalizedRowEmail,
    };
  } catch (err) {
    const detail = sanitizeTextField(err instanceof Error ? err.message : '', 120);
    return {
      ok: false,
      error: detail
        ? `No se pudo validar el usuario administrador en Supabase (${detail}).`
        : 'No se pudo validar el usuario administrador en Supabase.',
    };
  }
}

export async function verifyCurrentSupabaseAdmin(): Promise<{
  authenticated: boolean;
  email: string | null;
  error?: string;
}> {
  if (!supabase) {
    return { authenticated: false, email: null };
  }

  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user || !session.user.email) {
      return { authenticated: false, email: null };
    }

    const check = await fetchAuthorizedAdminRecord(session.user.id, session.user.email);
    if (!check.ok) {
      await supabase.auth.signOut();
      return {
        authenticated: false,
        email: null,
        error: check.error,
      };
    }

    return {
      authenticated: true,
      email: check.email,
    };
  } catch (err) {
    const detail = sanitizeTextField(err instanceof Error ? err.message : '', 120);
    return {
      authenticated: false,
      email: null,
      error: detail
        ? `No se pudo verificar la sesión actual en Supabase (${detail}).`
        : 'No se pudo verificar la sesión actual en Supabase.',
    };
  }
}

export async function signInSupabaseAdmin(
  emailInput: string,
  passwordInput: string
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  if (!supabase) {
    return {
      ok: false,
      error: 'La base de datos Supabase no está configurada. No se puede validar tu cuenta.',
    };
  }

  const email = sanitizeTextField(emailInput, 120).toLowerCase();
  if (!VALID_EMAIL_REGEX.test(email) || !passwordInput) {
    return { ok: false, error: 'Ingresa un correo electrónico válido y tu contraseña.' };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: passwordInput,
    });

    if (error || !data.user || !data.user.email) {
      const rawMsg = (error?.message ?? '').toLowerCase();
      const cleanDetail = sanitizeTextField(error?.message ?? '', 120);
      if (rawMsg.includes('email not confirmed')) {
        return {
          ok: false,
          error:
            'Este correo no está confirmado en Supabase. Activa "Auto Confirm User" o confírmalo en Authentication → Users.',
        };
      }
      if (rawMsg.includes('invalid api key') || rawMsg.includes('api key')) {
        return {
          ok: false,
          error:
            'La clave pública de Supabase (VITE_SUPABASE_ANON_KEY) no es válida. Verifica la clave en Vercel y haz Redeploy.',
        };
      }
      if (rawMsg.includes('too many requests') || rawMsg.includes('rate limit')) {
        return {
          ok: false,
          error: 'Demasiados intentos en Supabase. Espera un minuto antes de volver a intentar.',
        };
      }
      if (rawMsg.includes('fetch') || rawMsg.includes('network')) {
        return {
          ok: false,
          error:
            'No se pudo conectar con Supabase. Verifica que VITE_SUPABASE_URL sea correcta y tengas conexión.',
        };
      }
      if (rawMsg.includes('provider') && rawMsg.includes('disabled')) {
        return {
          ok: false,
          error:
            'El inicio de sesión con Email está desactivado en Supabase (Authentication → Sign In / Providers → Email).',
        };
      }
      return {
        ok: false,
        error: cleanDetail
          ? `Supabase rechazó el inicio de sesión: ${cleanDetail}`
          : 'Correo o contraseña incorrectos en Authentication → Users.',
      };
    }

    const check = await fetchAuthorizedAdminRecord(data.user.id, data.user.email);
    if (!check.ok) {
      await supabase.auth.signOut();
      return {
        ok: false,
        error: check.error,
      };
    }

    return { ok: true, email: check.email };
  } catch (err) {
    const detail = sanitizeTextField(err instanceof Error ? err.message : '', 120);
    return {
      ok: false,
      error: detail
        ? `Error de conexión al iniciar sesión en Supabase (${detail}).`
        : 'Error de conexión al intentar iniciar sesión en Supabase. Verifica tu red y VITE_SUPABASE_URL.',
    };
  }
}

export async function signOutSupabaseAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}
