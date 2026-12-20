import { Auth, LV } from './auth.js';
import { shell } from './layouts.js';
import { go } from './nav.js';
import { toast, closeDialog, $, actions } from './ui.js';
import { ic } from './icons.js';

const routes = [];
let prev = null, lastPath = null, enterT = 0;

export function route(path, cfg) {
  const keys = [];
  const re = new RegExp('^' + path.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
  routes.push({ re, keys, cfg });
}
const parse = () => { const [p, q = ''] = (location.hash.slice(1) || '/').split('?'); return { path: p || '/', query: Object.fromEntries(new URLSearchParams(q)) }; };
const msgPage = (t, m) => `<section class="msg-page">${ic('info', 40)}<h1>${t}</h1><p>${m}</p><a class="btn" href="#/">Kembali ke Beranda</a></section>`;

export function render() {
  const { path, query } = parse();
  let hit = null; const params = {};
  for (const r of routes) { const m = r.re.exec(path); if (m) { hit = r; r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1]))); break; } }
  try { prev?.unmount?.(); } catch (e) { console.warn(e); }
  closeDialog(); actions['menu.close']?.();
  const root = $('#root'), ctx = { params, query, path, user: Auth.user };
  let cfg = hit?.cfg, html;
  if (!cfg) { cfg = { layout: 'blank' }; html = msgPage('Halaman tidak ditemukan', 'Alamat yang Anda buka tidak ada di aplikasi ini.'); }
  else if (Auth.level < LV[cfg.min || 'publik']) {
    if (!Auth.user) { go('/login?next=' + encodeURIComponent(path), true); return; }
    toast('Anda tidak punya akses ke halaman itu.', 'err');
    cfg = { layout: 'blank' }; html = msgPage('Akses ditolak', 'Peran akun Anda belum cukup untuk membuka halaman ini.');
  } else html = cfg.render(ctx);
  prev = cfg;
  const changed = path !== lastPath; lastPath = path;
  root.innerHTML = shell(cfg, html);
  // .enter hanya saat pindah halaman, supaya render ulang (tab, cari, simpan) tidak memicu animasi lagi
  root.classList.remove('enter'); clearTimeout(enterT);
  if (changed) { void root.offsetWidth; root.classList.add('enter'); enterT = setTimeout(() => root.classList.remove('enter'), 1000); }
  cfg.mount?.(ctx);
  window.scrollTo(0, 0);
  document.title = (cfg.title ? cfg.title + ' · ' : '') + 'Karang Taruna RT 03/RW 09';
  $('#main')?.focus({ preventScroll: true });
}
export const start = () => { addEventListener('hashchange', render); render(); };
export { go };
