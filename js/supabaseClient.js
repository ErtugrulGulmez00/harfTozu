// ============================================
// HarfTozu — Supabase Client (Singleton)
// ============================================

// Supabase yapılandırması
// Gerçek değerlerle değiştirin veya .env dosyasından okuyun
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// Demo modunda mı çalışıyoruz? (Supabase bağlantısı yoksa)
const IS_DEMO_MODE = SUPABASE_URL === 'YOUR_SUPABASE_URL';

let supabaseClient = null;

/**
 * Supabase client singleton
 * Demo modunda null döner, apiService mock data kullanır
 */
export function getSupabase() {
  if (IS_DEMO_MODE) {
    console.info('🎭 HarfTozu Demo Modu — Mock data kullanılıyor');
    return null;
  }

  if (!supabaseClient) {
    // Supabase SDK CDN'den yükleniyor (index.html'de script tag ile)
    if (window.supabase) {
      supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } else {
      console.error('Supabase SDK yüklenemedi!');
      return null;
    }
  }

  return supabaseClient;
}

export { IS_DEMO_MODE, SUPABASE_URL };
export default getSupabase;
