import { route, render } from '../router.js';
import { ic } from '../icons.js';
import { esc, fTgl, fTglS, fJam, actions, $, toast, dialog, closeDialog } from '../ui.js';
import { Store, evStatus, sesiOpenFor, myAtt } from '../store.js';
import { Auth } from '../auth.js';
import { logo, logoAnim, scene, avatarOf } from '../media.js';
import { CONFIG } from '../config.js';
import { go } from '../nav.js';
import { topbar, menuBtn, empty, secHead, chip, tabs, evItem, evImg, chipFor } from '../components.js';

// ---------- Splash ----------
route('/splash', {
  layout: 'blank', title: 'Selamat datang',
  render: () => `<section class="splash"><div class="sp-c">${logoAnim(120)}<h1>Karang Taruna<br><span>RT 03 / RW 09</span></h1><p>${esc(CONFIG.ORG.slogan)}</p></div><svg class="wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70c60-40 120-40 190-10s130 30 210-20v80H0z" fill="#1b4fb8"/><path d="M0 95c70-30 140-20 210 0s120 15 190-10v35H0z" fill="#0a58d6"/></svg><div class="sp-bar"><i></i></div></section>`,
  mount() {
    sessionStorage.setItem('kt_splash', '1');
    const el = document.querySelector('.splash');
    this.t = setTimeout(() => el?.classList.add('leave'), 1800);
    this.t2 = setTimeout(() => { if (location.hash.startsWith('#/splash')) go('/'); }, 2100);
  },
  unmount() { clearTimeout(this.t); clearTimeout(this.t2); },
});

// ---------- Beranda publik ----------
route('/', {
  layout: 'public', nav: 'beranda',
  render() {
    const ev = Store.all('events').filter((e) => e.publish && evStatus(e) !== 'Selesai').sort((a, b) => a.mulai.localeCompare(b.mulai)).slice(0, 2);
    const nn = [...Store.all('announcements')].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 2);
    const tile = (h, i, l) => `<a class="mi" href="#${h}"><span>${ic(i, 24)}</span>${l}</a>`;
    return `<header class="home-head">${logo(38)}<div><b>Karang Taruna</b><small>RT 03 / RW 09</small></div>${menuBtn}</header>
    <section class="hero" style="background-image:linear-gradient(180deg,rgba(8,20,48,0) 35%,rgba(8,20,48,.88)),url('${scene('flag', 0)}')"><div class="hero-t"><h2>Selamat Datang!</h2><p>Bersama kita wujudkan lingkungan yang lebih solid.</p></div></section>
    <div class="menu-grid">${tile('/event', 'calendar', 'Event')}${tile('/pengumuman', 'bell', 'Pengumuman')}${tile('/galeri', 'image', 'Galeri')}${tile('/pengurus', 'user', 'Profil')}</div>
    ${Auth.user ? `<a class="cta-strip" href="#/app">${ic('grid', 20)}<span>Halo, ${esc(Auth.user.nama.split(' ')[0])}. Buka dashboard anggota</span>${ic('chevR', 18)}</a>` : `<div class="cta-strip col"><p>Sudah jadi anggota? Masuk untuk absen, melihat kas, dan meminjam inventaris.</p><div class="row2"><a class="btn" href="#/login">Masuk</a><a class="btn ghost" href="#/daftar">Daftar Anggota</a></div></div>`}
    ${secHead('Event Terdekat', 'Lihat Semua', '/event')}<div class="stack">${ev.length ? ev.map((e) => evItem(e)).join('') : empty('Belum ada event terjadwal', 'calendar')}</div>
    ${secHead('Pengumuman Terbaru', 'Lihat Semua', '/pengumuman')}<div class="stack">${nn.map((n) => annItem(n, '')).join('')}</div>`;
  },
});

// ---------- Event ----------
const ev = { tab: 'Akan Datang', q: '' };
const evList = (base) => {
  const q = ev.q.toLowerCase();
  const l = Store.all('events').filter((e) => e.publish && evStatus(e) === ev.tab && e.judul.toLowerCase().includes(q)).sort((a, b) => (ev.tab === 'Selesai' ? b.mulai.localeCompare(a.mulai) : a.mulai.localeCompare(b.mulai)));
  return l.length ? l.map((e) => evItem(e, base)).join('') : empty(q ? 'Tidak ada event yang cocok dengan pencarian' : `Belum ada event ${ev.tab.toLowerCase()}`, 'calendar');
};
const eventPage = (base) => ({
  render: () => `${topbar({ title: 'Event', big: true, right: menuBtn })}<div id="evwrap" data-base="${base}"><div class="search">${ic('search', 18)}<input type="search" placeholder="Cari event..." value="${esc(ev.q)}" data-input="ev.search" aria-label="Cari event"></div><div id="evtabs">${tabs(['Akan Datang', 'Berlangsung', 'Selesai'], ev.tab, 'ev.tab')}</div><div class="stack" id="evlist">${evList(base)}</div></div>`,
});
route('/event', { layout: 'public', nav: 'event', title: 'Event', ...eventPage('') });
route('/app/event', { layout: 'member', nav: 'event', min: 'anggota', title: 'Event', ...eventPage('/app') });
actions['ev.tab'] = (el) => { ev.tab = el.dataset.v; const w = $('#evwrap'); $('#evtabs').innerHTML = tabs(['Akan Datang', 'Berlangsung', 'Selesai'], ev.tab, 'ev.tab'); $('#evlist').innerHTML = evList(w.dataset.base); };
actions['ev.search'] = (el) => { ev.q = el.value; $('#evlist').innerHTML = evList($('#evwrap').dataset.base); };

const waLink = (e) => 'https://wa.me/?text=' + encodeURIComponent(`${e.judul}\n${fTgl(e.mulai)} pukul ${fJam(e.mulai)}\n${e.lokasi}\n\n${location.href}`);
const eventDetail = (base) => (ctx) => {
  const e = Store.get('events', ctx.params.id);
  if (!e || (!e.publish && Auth.level < 2)) return `${topbar({ title: 'Event', back: base + '/event' })}${empty('Event tidak ditemukan', 'calendar')}`;
  const s = evStatus(e), u = Auth.user, open = sesiOpenFor(e.id), done = u && open && myAtt(u.id, open.id), going = u && e.rsvp?.includes(u.id);
  const adm = Auth.level >= 2;
  return `<div class="ev-hero" style="background-image:linear-gradient(180deg,rgba(8,20,48,.35),rgba(8,20,48,0) 40%),url('${evImg(e)}')"><button class="icon-btn glass" data-act="back" data-fallback="${base}/event" aria-label="Kembali">${ic('back')}</button><button class="icon-btn glass" data-act="ev.share" data-id="${e.id}" aria-label="Bagikan">${ic('share', 20)}</button></div>
  <div class="sheet"><div class="chips">${chip(s, chipFor(s))}${!e.publish ? chip('Draft', 'warn') : ''}</div><h1>${esc(e.judul)}</h1>
  <p class="meta">${ic('calendar', 18)}<span>${fTgl(e.mulai)} • ${fJam(e.mulai)} - ${fJam(e.selesai)}</span></p><p class="meta">${ic('pin', 18)}<span>${esc(e.lokasi)}</span></p>
  <h2 class="h-s">Deskripsi</h2><p class="desc">${esc(e.deskripsi)}</p>
  ${adm ? `<label class="row-toggle card"><span>Aktifkan Absen Vermuk<small>(Opsional)</small></span><span class="switch"><input type="checkbox" ${e.absenVermuk ? 'checked' : ''} data-change="ev.vermuk" data-id="${e.id}"><i></i></span></label>` : `<p class="note">${ic('scan', 18)}<span>${e.absenVermuk ? 'Absensi memakai verifikasi wajah (absen vermuk).' : 'Event ini tidak memakai absen vermuk.'}</span></p>`}
  <div class="actions-col">
    ${u && open && !done && s !== 'Selesai' ? `<a class="btn" href="#/app/absen/${open.id}">${ic('scan', 20)} Absen Sekarang</a>` : ''}
    ${done ? `<a class="btn ghost" href="#/app/absen/hasil/${open.id}">${ic('checkc', 20)} Anda sudah absen</a>` : ''}
    ${u && s === 'Akan Datang' ? `<button class="btn ${going ? 'ghost' : ''}" data-act="ev.rsvp" data-id="${e.id}">${going ? 'Batal Hadir' : 'Saya Akan Hadir'}</button>` : ''}
    <a class="btn wa" href="${waLink(e)}" target="_blank" rel="noopener">${ic('whatsapp', 20)} Bagikan ke WhatsApp</a>
    ${adm ? `<a class="btn ghost" href="#/admin/event">${ic('edit', 18)} Kelola event ini</a>` : ''}
  </div></div>`;
};
route('/event/:id', { layout: 'public', nav: 'event', title: 'Detail Event', render: eventDetail('') });
route('/app/event/:id', { layout: 'member', nav: 'event', min: 'anggota', title: 'Detail Event', render: eventDetail('/app') });
actions['ev.share'] = async (el) => {
  const e = Store.get('events', el.dataset.id);
  if (navigator.share) { try { await navigator.share({ title: e.judul, text: `${e.judul} - ${fTgl(e.mulai)}`, url: location.href }); } catch { /* dibatalkan */ } }
  else { try { await navigator.clipboard.writeText(location.href); toast('Tautan disalin.'); } catch { toast('Salin tautan dari bilah alamat.', 'err'); } }
};
actions['ev.vermuk'] = (el) => { Store.patch('events', el.dataset.id, { absenVermuk: el.checked }); toast(el.checked ? 'Absen vermuk diaktifkan.' : 'Absen vermuk dimatikan.'); };
actions['ev.rsvp'] = (el) => {
  const e = Store.get('events', el.dataset.id), u = Auth.user, l = new Set(e.rsvp || []);
  l.has(u.id) ? l.delete(u.id) : l.add(u.id); Store.patch('events', e.id, { rsvp: [...l] });
  toast(l.has(u.id) ? 'Kehadiran Anda dicatat.' : 'Konfirmasi hadir dibatalkan.'); render();
};

// ---------- Pengumuman ----------
export const annItem = (n, base) => `<a class="li" href="#${base}/pengumuman/${n.id}"><img class="th sq" src="${n.foto || scene(n.scene, 1)}" alt=""><div class="li-b"><b>${esc(n.judul)}</b><span class="mt">${fTglS(n.tanggal)}</span>${n.penting ? chip('Penting', 'warn') : ''}</div>${ic('chevR', 18, 'chev')}</a>`;
route('/pengumuman', {
  layout: 'public', nav: 'info', title: 'Pengumuman',
  render: () => `${topbar({ title: 'Pengumuman', big: true, right: menuBtn })}<div class="stack">${[...Store.all('announcements')].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).map((n) => annItem(n, '')).join('') || empty('Belum ada pengumuman', 'bell')}</div>`,
});
const annDetail = (base, fb) => (ctx) => {
  const n = Store.get('announcements', ctx.params.id);
  if (!n) return `${topbar({ title: 'Pengumuman', back: fb })}${empty('Pengumuman tidak ditemukan', 'bell')}`;
  return `${topbar({ title: 'Pengumuman', back: fb })}<article class="article"><img class="cover" src="${n.foto || scene(n.scene, 1)}" alt=""><div class="chips">${n.penting ? chip('Penting', 'warn') : ''}<span class="mt">${fTgl(n.tanggal)}</span></div><h2>${esc(n.judul)}</h2><p>${esc(n.isi)}</p></article>`;
};
route('/pengumuman/:id', { layout: 'public', nav: 'info', title: 'Pengumuman', render: annDetail('', '/pengumuman') });
route('/app/pengumuman/:id', { layout: 'member', nav: 'notif', min: 'anggota', title: 'Pengumuman', render: annDetail('/app', '/app/notifikasi') });

// ---------- Galeri ----------
const gal = { tab: 'Foto' };
const galImg = (g) => g.foto || scene(g.scene, g.v);
const galGrid = () => {
  const l = Store.all('gallery').filter((g) => g.tipe === gal.tab.toLowerCase());
  return l.length ? l.map((g) => `<button class="gi" data-act="gal.open" data-id="${g.id}" aria-label="${esc(g.judul)}"><img src="${galImg(g)}" alt="${esc(g.judul)}" loading="lazy">${g.tipe === 'video' ? `<span class="play">${ic('play', 20)}</span>` : ''}</button>`).join('') : empty(`Belum ada ${gal.tab.toLowerCase()}`, 'image');
};
const galleryPage = (layout, nav, min) => ({ layout, nav, min, title: 'Galeri', render: () => `${topbar({ title: 'Galeri', back: layout === 'member' ? '/app' : '/' })}<div id="galtabs">${tabs(['Foto', 'Video'], gal.tab, 'gal.tab')}</div><div class="gal" id="galgrid">${galGrid()}</div>` });
route('/galeri', galleryPage('public', 'galeri'));
route('/app/galeri', galleryPage('member', 'beranda', 'anggota'));
actions['gal.tab'] = (el) => { gal.tab = el.dataset.v; $('#galtabs').innerHTML = tabs(['Foto', 'Video'], gal.tab, 'gal.tab'); $('#galgrid').innerHTML = galGrid(); };
actions['gal.open'] = (el) => {
  const g = Store.get('gallery', el.dataset.id);
  dialog(`<div class="viewer"><button class="icon-btn glass close" data-act="dlg.close" aria-label="Tutup">${ic('x')}</button><img src="${galImg(g)}" alt="${esc(g.judul)}"><div class="v-cap"><b>${esc(g.judul)}</b><span>${esc(g.album)} • ${fTglS(g.tanggal)}</span>${g.tipe === 'video' ? '<em>Berkas video belum diunggah. Ini hanya data contoh; pemutaran video butuh Supabase Storage.</em>' : ''}</div></div>`, 'viewer-d');
};

// ---------- Pengurus ----------
const offMember = (o) => Store.get('members', o.memberId);
route('/pengurus', {
  layout: 'public', nav: 'profil', title: 'Profil Pengurus',
  render: () => `${topbar({ title: 'Profil Pengurus', back: '/' })}<p class="lead">Pengurus periode ${Store.all('officers')[0]?.periode || ''}</p><div class="stack">${[...Store.all('officers')].sort((a, b) => a.urut - b.urut).map((o) => { const m = offMember(o); return `<a class="li" href="#/pengurus/${o.id}">${avatarOf(m, 48)}<div class="li-b"><b>${esc(m?.nama || '-')}</b><span class="mt">${esc(o.jabatan)}</span></div>${ic('chevR', 18, 'chev')}</a>`; }).join('')}</div>`,
});
route('/pengurus/:id', {
  layout: 'public', nav: 'profil', title: 'Profil Pengurus',
  render(ctx) {
    const o = Store.get('officers', ctx.params.id), m = o && offMember(o);
    if (!o) return `${topbar({ title: 'Profil Pengurus', back: '/pengurus' })}${empty('Data pengurus tidak ditemukan', 'user')}`;
    return `${topbar({ title: 'Profil Pengurus', back: '/pengurus' })}<section class="prof-c">${avatarOf(m, 112, 'xl')}<h2>${esc(m?.nama)}</h2><p class="role">${esc(o.jabatan)} Karang Taruna</p><p class="muted">Periode ${esc(o.periode)}</p><p class="bio">${esc(o.bio)}</p></section><h2 class="h-s pad">Fokus Kerja</h2><ul class="bul">${(o.fokus || []).map((f) => `<li>${ic('check', 16)}${esc(f)}</li>`).join('')}</ul>`;
  },
});
