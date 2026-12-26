import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function cleanEnvValue(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
}

const rawSupabaseUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL);
const rawSupabaseAnonKey = cleanEnvValue(
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY
);

function normalizeSupabaseOrigin(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.hostname.length === 0) {
      return null;
    }
    // Always use only the project origin (strips accidental /rest/v1, /auth/v1, or trailing slashes)
    return parsed.origin;
  } catch {
    return null;
  }
}

function isValidAnonKey(key: string): boolean {
  return (
    key.length >= 20 &&
    !key.includes('YOUR_') &&
    !key.includes('MY_') &&
    !key.startsWith('sb_secret_')
  );
}

const supabaseOrigin = normalizeSupabaseOrigin(rawSupabaseUrl);
const configured = supabaseOrigin !== null && isValidAnonKey(rawSupabaseAnonKey);

export const supabase: SupabaseClient | null = configured
  ? createClient(supabaseOrigin, rawSupabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export function isSupabaseConfigured(): boolean {
  return supabase !== null;
}
