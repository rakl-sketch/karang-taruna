# Karang Taruna RT 03 / RW 09 (cangkang aplikasi)

Cangkang UI/UX lengkap (HTML + CSS + JavaScript ES module, tanpa build) yang meniru gambar referensi.
Semua halaman dan navigasi bisa dibuka; data berasal dari **data contoh lokal** di browser.

## Menjalankan
Service worker dan kamera butuh `http://localhost` atau HTTPS.

    cd karang-taruna && python3 -m http.server 8080   # lalu buka http://localhost:8080

Deploy: unggah seluruh folder ke GitHub Pages / hosting statis apa pun.

## Akun demo (mode lokal, password `demo1234`)
| Username | Peran |
|---|---|
| `raka` | Anggota |
| `andi` | Admin |
| `hendra` | Super Admin |

Tombol "Akun demo" di halaman login mengisi form otomatis. Hapus `ALLOW_SIMULATED_ATTENDANCE` dan akun demo sebelum produksi.

## Peta halaman
Publik: `#/splash`, `#/`, `#/event`, `#/event/:id`, `#/pengumuman`, `#/galeri`, `#/pengurus`, `#/login`, `#/daftar`, `#/daftar/wajah`.
Anggota: `#/app`, `/app/event`, `/app/notifikasi`, `/app/profil`, `/app/profil/wajah`, `/app/absen/:sesi`, `/app/absen/hasil/:sesi`, `/app/sesi/:id`, `/app/kas`, `/app/inventaris`, `/app/pinjam/baru`, `/app/pinjam/:id`, `/app/galeri`.
Admin: `#/admin`, `/admin/anggota|event|absensi|kas|inventaris|galeri|pengumuman|laporan|pengaturan` (+ sub-halaman). Peran & Akses hanya Super Admin.

## Struktur
    index.html  manifest.json  service-worker.js
    css/        base.css, layout.css, pages.css
    js/         main, router, layouts, ui, store, auth, face, supabase, config, data, media, icons
    js/pages/   public, auth-pages, face-screens, member, admin-a, admin-b
    supabase/   schema.sql (draf skema + RLS)
    models/     (kosong) tempat model face-api.js

## Status jujur
| Fitur | Status |
|---|---|
| Semua halaman, navigasi, form, tab, filter, dialog, CRUD | Berfungsi terhadap data lokal (diuji dengan skrip Playwright di Chromium: semua rute terbuka tanpa error, alur login/absen simulasi/pinjam/tambah anggota berjalan) |
| PWA (manifest + service worker) | Terpasang; install dan offline belum diuji di perangkat nyata |
| Supabase (Auth, DB, Storage, RLS) | **Belum terhubung.** Kode klien dan `schema.sql` disiapkan, belum diuji. Kredensial dikosongkan di `js/config.js` |
| Login Google, reset password, notifikasi push | Butuh Supabase / backend; belum aktif |
| Verifikasi wajah | Kode face-api.js siap (deteksi, template, liveness kedip, pencocokan) tetapi **belum diuji dengan kamera dan model asli**. Tanpa folder `models/`, verifikasi tidak bisa lulus; absen hanya bisa dicatat sebagai "simulasi" |
| Keamanan absen wajah | Pencocokan di browser tidak aman bila klien dimodifikasi; produksi perlu verifikasi server-side. Liveness kedip bukan anti-spoofing penuh |
| Upload video | Belum ada (butuh Supabase Storage) |
| Export PDF | Lewat dialog cetak browser; CSV tersedia |

## Menghubungkan Supabase
1. Buat proyek, jalankan `supabase/schema.sql` di SQL Editor, tinjau TODO di akhir berkas.
2. Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `js/config.js` (jangan pakai service_role key).
3. Aktifkan provider Google dan atur Redirect URL ke alamat situs Anda.
4. Hubungkan akun ke baris `members` lewat kolom `auth_user_id`.

## Model wajah
Unduh bobot `tiny_face_detector`, `face_landmark_68`, `face_recognition` (format `*-weights_manifest.json` + `-shard1/2`) dari repositori face-api.js (folder `weights`) ke `models/`. Pustaka dimuat dari CDN jsDelivr (face-api.js 0.22.2) saat dibutuhkan.

## Privasi biometrik
Data wajah adalah data pribadi sensitif. Aplikasi meminta persetujuan eksplisit sebelum pengambilan sampel. Di mode demo data hanya ada di browser ini. Untuk produksi: simpan di database dengan RLS ketat, batasi akses, dan sediakan penghapusan data.
