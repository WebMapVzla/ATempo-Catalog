import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function cleanEnvValue(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
}

const rawSupabaseUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL);
const rawSupabaseAnonKey =
  cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY) ||
  cleanEnvValue(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) ||
  cleanEnvValue(import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY);

interface SupabaseUrlValidation {
  origin: string | null;
  issue: string | null;
}

function validateSupabaseUrl(url: string): SupabaseUrlValidation {
  if (!url) {
    return {
      origin: null,
      issue: 'Falta configurar VITE_SUPABASE_URL (Project URL de Supabase).',
    };
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.hostname.length === 0) {
      return {
        origin: null,
        issue: 'VITE_SUPABASE_URL debe comenzar con https:// y contener un dominio válido.',
      };
    }

    const host = parsed.hostname.toLowerCase();
    if (host === 'supabase.com' || host === 'www.supabase.com' || host === 'app.supabase.com') {
      return {
        origin: null,
        issue:
          'VITE_SUPABASE_URL apunta al panel web de Supabase (supabase.com). Usa la Project URL (https://<tu-proyecto>.supabase.co).',
      };
    }
    if (host.startsWith('db.') || host.endsWith('.pooler.supabase.com')) {
      return {
        origin: null,
        issue:
          'VITE_SUPABASE_URL apunta a la base de datos PostgreSQL. Usa la Project URL de la API (https://<tu-proyecto>.supabase.co).',
      };
    }

    // Always use only the project origin (strips accidental /rest/v1, /auth/v1, or trailing slashes)
    return { origin: parsed.origin, issue: null };
  } catch {
    return {
      origin: null,
      issue: 'VITE_SUPABASE_URL no tiene un formato de URL válido.',
    };
  }
}

function validateAnonKey(key: string): string | null {
  if (!key) {
    return 'Falta configurar VITE_SUPABASE_ANON_KEY (clave pública Anon/Publishable).';
  }
  if (key.startsWith('sb_secret_')) {
    return 'No uses una clave secreta (sb_secret_) en el frontend. Configura la clave pública Anon o Publishable.';
  }
  if (key.length < 20 || key.includes('YOUR_') || key.includes('MY_')) {
    return 'VITE_SUPABASE_ANON_KEY no parece ser una clave válida de Supabase.';
  }
  return null;
}

const urlValidation = validateSupabaseUrl(rawSupabaseUrl);
const keyIssue = validateAnonKey(rawSupabaseAnonKey);
const configIssue = urlValidation.issue ?? keyIssue;

export const supabase: SupabaseClient | null =
  urlValidation.origin !== null && keyIssue === null
    ? createClient(urlValidation.origin, rawSupabaseAnonKey, {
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

export function getSupabaseConfigIssue(): string | null {
  return configIssue;
}
