import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const rawSupabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabaseUrl = typeof rawSupabaseUrl === 'string' ? rawSupabaseUrl.trim() : '';
const supabaseKey = typeof rawSupabaseKey === 'string' ? rawSupabaseKey.trim() : '';

function isPlaceholder(value: string) {
  const normalized = value.trim().toLowerCase();
  return (
    !normalized ||
    normalized.includes('your-project-ref') ||
    normalized.includes('your-supabase-url') ||
    normalized.includes('your-key-here') ||
    normalized.includes('your-anon-key-here')
  );
}

function hasRealSupabaseConfig(url: string, key: string) {
  if (isPlaceholder(url) || isPlaceholder(key)) {
    return false;
  }

  try {
    const parsedUrl = new URL(url);
    const isHostedSupabase = parsedUrl.protocol === 'https:' && parsedUrl.hostname.endsWith('supabase.co');
    const isCustomHttps = parsedUrl.protocol === 'https:';
    const isLocalSupabase =
      parsedUrl.protocol === 'http:' &&
      (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1');

    return isHostedSupabase || isCustomHttps || isLocalSupabase;
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = hasRealSupabaseConfig(supabaseUrl, supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    })
  : null;

export function getSupabaseClient() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY.',
    );
  }

  return supabase;
}
