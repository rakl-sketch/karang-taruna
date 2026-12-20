import { CONFIG } from './config.js';

export const hasBackend = Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
export let sb = null;

// Memuat supabase-js hanya bila kredensial diisi pengguna di config.js.
export async function initSupabase() {
  if (!hasBackend) return null;
  try {
    const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
    sb = mod.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  } catch (e) {
    console.error('Supabase gagal dimuat, aplikasi memakai mode demo.', e);
  }
  return sb;
}
