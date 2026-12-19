// Konfigurasi aplikasi. JANGAN menaruh service_role key di sini (file ini publik di browser).
export const CONFIG = {
  // Isi dari Supabase > Project Settings > API. Dibiarkan kosong = mode demo (data lokal di browser).
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',

  // Folder model face-api.js (lihat README, bagian "Model wajah").
  FACE_MODEL_URL: './models',
  // Jarak euclidean maksimum agar dua wajah dianggap sama (makin kecil makin ketat).
  FACE_MATCH_THRESHOLD: 0.5,
  // Tombol "absen simulasi" untuk menguji tampilan tanpa model wajah. Matikan (false) saat produksi.
  ALLOW_SIMULATED_ATTENDANCE: true,

  ORG: { nama: 'Karang Taruna', rtrw: 'RT 03 / RW 09', slogan: 'Bersama Membangun Lingkungan Lebih Baik' },
  VERSION: '1.0.0-cangkang',
};
