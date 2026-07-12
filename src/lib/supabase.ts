import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

function isPlaceholder(value: string) {
  return (
    !value ||
    value.includes('your-project-ref') ||
    value.includes('your-supabase-url') ||
    value.includes('your-key-here') ||
    value.includes('your-anon-key-here')
  );
}

function hasRealSupabaseConfig(url: string, key: string) {
  if (isPlaceholder(url) || isPlaceholder(key)) {
    return false;
  }

  try {
    const parsedUrl = new URL(url);
    const isHostedSupabase = parsedUrl.protocol === 'https:' && parsedUrl.hostname.includes('supabase.co');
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
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
    );
  }

  return supabase;
}
