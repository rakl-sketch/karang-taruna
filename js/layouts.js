import { ic } from './icons.js';
import { esc, actions, $ } from './ui.js';
import { logo, avatarOf } from './media.js';
import { Auth, ROLE_LABEL } from './auth.js';
import { here } from './nav.js';

const NAV_MEM = [['/app', 'home', 'Beranda', 'beranda'], ['/app/event', 'calendar', 'Event', 'event'], ['/app/notifikasi', 'bell', 'Notifikasi', 'notif'], ['/app/profil', 'user', 'Profil', 'profil']];
const navPub = () => [['/', 'home', 'Beranda', 'beranda'], ['/event', 'calendar', 'Event', 'event'], ['/galeri', 'image', 'Galeri', 'galeri'], ['/pengumuman', 'bell', 'Pengumuman', 'info'], [Auth.user ? '/app/profil' : '/login', 'user', 'Profil', 'profil']];
const NAV_ADM = [['/admin', 'grid', 'Dashboard', 'dash'], ['/admin/anggota', 'users', 'Anggota', 'anggota'], ['/admin/event', 'calendar', 'Event', 'event'], ['/admin/absensi', 'checkc', 'Absensi', 'absensi'], ['/admin/kas', 'wallet', 'Kas', 'kas'], ['/admin/inventaris', 'box', 'Inventaris', 'inv'], ['/admin/galeri', 'image', 'Galeri', 'galeri'], ['/admin/pengumuman', 'megaphone', 'Pengumuman', 'info'], ['/admin/laporan', 'file', 'Laporan', 'laporan'], ['/admin/pengaturan', 'settings', 'Pengaturan', 'set']];

export function shell(cfg, html) {
  const L = cfg.layout || 'public';
  if (L === 'blank') return html;
  if (L === 'admin') {
    const u = Auth.user;
    return `<div class="adm" id="adm"><div class="scrim" data-act="adm.menu"></div><aside class="side" aria-label="Menu admin"><div class="side-logo">${logo(34)}<b>KT RT 03/RW 09</b></div><nav>${NAV_ADM.map(([h, i, l, k]) => `<a href="#${h}" class="${cfg.nav === k ? 'on' : ''}">${ic(i, 18)}<span>${l}</span></a>`).join('')}</nav><div class="side-foot"><a href="#/app">${ic('user', 18)}<span>Tampilan Anggota</span></a><button data-act="auth.logout">${ic('logout', 18)}<span>Keluar</span></button></div></aside><div class="adm-main"><header class="adm-top"><button class="icon-btn menu-t" data-act="adm.menu" aria-label="Buka menu">${ic('menu')}</button><h1>${esc(cfg.heading || 'Dashboard')}</h1><div class="who">${avatarOf(u, 32)}<span><b>${esc(u?.nama || '')}</b><small>${ROLE_LABEL[u?.role] || ''}</small></span></div></header><main class="adm-body" id="main">${html}</main></div></div>`;
  }
  const items = L === 'member' ? NAV_MEM : navPub();
  return `<div class="app ${L}"><main class="screen" id="main">${html}</main><nav class="bnav" aria-label="Navigasi utama">${items.map(([h, i, l, k]) => `<a href="#${h}" class="${cfg.nav === k ? 'on' : ''}" ${cfg.nav === k ? 'aria-current="page"' : ''}>${ic(i, 22)}<span>${l}</span></a>`).join('')}</nav></div>`;
}

actions['adm.menu'] = () => $('#adm')?.classList.toggle('open');
document.addEventListener('click', (e) => { if (e.target.closest('.side a')) $('#adm')?.classList.remove('open'); });

let installEvt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
actions['pwa.install'] = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; actions['menu.close'](); };
export const canInstall = () => Boolean(installEvt);

actions['menu.open'] = () => {
  const u = Auth.user, cur = here();
  const L = u ? [['/app', 'home', 'Beranda'], ['/app/event', 'calendar', 'Event'], ['/app/kas', 'wallet', 'Kas'], ['/app/inventaris', 'box', 'Inventaris'], ['/app/galeri', 'image', 'Galeri'], ['/app/notifikasi', 'bell', 'Pengumuman'], ['/pengurus', 'users', 'Profil Pengurus'], ['/app/profil', 'user', 'Profil Saya']]
    : [['/', 'home', 'Beranda'], ['/event', 'calendar', 'Event'], ['/pengumuman', 'bell', 'Pengumuman'], ['/galeri', 'image', 'Galeri'], ['/pengurus', 'users', 'Profil Pengurus']];
  if (u && Auth.level >= 2) L.push(['/admin', 'grid', 'Panel Admin']);
  const w = document.createElement('div'); w.className = 'drawer-wrap'; w.id = 'drawer';
  w.innerHTML = `<div class="scrim" data-act="menu.close"></div><aside class="drawer" role="dialog" aria-label="Menu"><div class="dr-head">${logo(40)}<div><b>Karang Taruna</b><small>RT 03 / RW 09</small></div><button class="icon-btn" data-act="menu.close" aria-label="Tutup menu">${ic('x')}</button></div><nav>${L.map(([h, i, l]) => `<a href="#${h}" class="${cur === h ? 'on' : ''}" data-act="menu.close">${ic(i, 20)}<span>${l}</span></a>`).join('')}${installEvt ? `<button data-act="pwa.install">${ic('download', 20)}<span>Pasang aplikasi</span></button>` : ''}</nav><div class="dr-foot">${u ? `<button class="btn ghost block" data-act="auth.logout">${ic('logout', 18)} Keluar</button>` : `<a class="btn block" href="#/login" data-act="menu.close">Masuk</a><a class="btn ghost block" href="#/daftar" data-act="menu.close">Daftar Anggota</a>`}</div></aside>`;
  document.body.appendChild(w);
  requestAnimationFrame(() => w.classList.add('show'));
};
actions['menu.close'] = () => { const w = $('#drawer'); if (w) { w.classList.remove('show'); setTimeout(() => w.remove(), 180); } };
