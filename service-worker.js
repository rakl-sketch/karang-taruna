// Cache app shell (cache-first) agar bisa dibuka offline. Permintaan lintas-origin (Supabase, CDN) tidak disentuh.
const V = 'kt-shell-v4';
const SHELL = ['./', 'index.html', 'manifest.json', 'css/base.css', 'css/layout.css', 'css/pages.css', 'css/theme.css', 'css/motion.css', 'assets/icons/icon.svg', 'assets/icons/icon-192.png', 'assets/logo.png',
  'js/main.js', 'js/config.js', 'js/supabase.js', 'js/icons.js', 'js/media.js', 'js/data.js', 'js/store.js', 'js/auth.js', 'js/ui.js', 'js/nav.js', 'js/state.js',
  'js/components.js', 'js/layouts.js', 'js/router.js', 'js/face.js', 'js/pages/public.js', 'js/pages/auth-pages.js', 'js/pages/face-screens.js', 'js/pages/member.js', 'js/pages/admin-a.js', 'js/pages/admin-b.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; }).catch(() => (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
