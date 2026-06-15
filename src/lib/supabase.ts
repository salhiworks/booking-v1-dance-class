import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

function isValidUrl(value: string | undefined): value is string {
  if (!value) return false;
  if (value.includes('PASTE_YOUR_')) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = isValidUrl(rawUrl) && !!rawKey && !rawKey.includes('PASTE_YOUR_');

// Use safe fallbacks so the module never throws on import — the public site
// still renders and queries fail gracefully until real credentials are added.
const supabaseUrl = isSupabaseConfigured ? (rawUrl as string) : 'https://placeholder.supabase.co';
const supabaseAnonKey = isSupabaseConfigured ? (rawKey as string) : 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
