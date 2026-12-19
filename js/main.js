import { initSupabase } from './supabase.js';
import { Store } from './store.js';
import { Auth } from './auth.js';
import { initActions } from './ui.js';
import { start } from './router.js';
import './layouts.js';
import './pages/public.js';
import './pages/auth-pages.js';
import './pages/face-screens.js';
import './pages/member.js';
import './pages/admin-a.js';
import './pages/admin-b.js';

(async function boot() {
  initActions();
  await initSupabase();
  await Store.load();
  await Auth.restore();
  if (!location.hash && !sessionStorage.getItem('kt_splash')) location.replace('#/splash');
  start();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('service-worker.js').catch((e) => console.warn('Service worker gagal didaftarkan', e));
})();
