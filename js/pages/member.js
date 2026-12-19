import { route, render } from '../router.js';
import { ic } from '../icons.js';
import { esc, rp, fTgl, fTglS, fJam, actions, $, toast, confirmBox, formDialog } from '../ui.js';
import { Store, evStatus, saldo, kehadiranPct, sesiHadir, sesiOpenFor, myAtt, activeMembers, stokTersedia } from '../store.js';
import { Auth, ROLE_LABEL } from '../auth.js';
import { avatarOf } from '../media.js';
import { BIDANG } from '../data.js';
import { go } from '../nav.js';
import { topbar, menuBtn, empty, secHead, chip, tabs, evItem, itemThumb } from '../components.js';

const M = { layout: 'member', min: 'anggota' };

// ---------- Dashboard anggota ----------
route('/app', {
  ...M, nav: 'beranda', title: 'Dashboard',
  render() {
    const u = Auth.user, pct = kehadiranPct(u.id);
    const open = Store.all('sessions').filter((s) => s.status === 'dibuka' && !myAtt(u.id, s.id));
    const ev = Store.all('events').filter((e) => e.publish && evStatus(e) !== 'Selesai').sort((a, b) => a.mulai.localeCompare(b.mulai)).slice(0, 2);
    const t = (h, i, l) => `<a class="tile" href="#${h}">${ic(i, 26)}<span>${l}</span></a>`;
    return `<header class="dash-head">${avatarOf(u, 56)}<div><h1>${esc(u.nama)}</h1><span>${esc(u.bidang)}</span></div>${menuBtn}</header>
    ${open.map((s) => `<div class="alert-strip">${ic('scan', 22)}<div><b>Sesi absen dibuka</b><span>${esc(s.nama)}</span></div><a class="btn sm" href="#/app/absen/${s.id}">Absen</a></div>`).join('')}
    <section class="kpi">${ic('checkc', 18, 'blue')}<div><small>Kehadiran</small><b>${pct}%</b></div>${ic('bars', 44, 'bars')}</section>
    <div class="tiles">${t('/app/event', 'calendar', 'Event')}${t('/app/kas', 'wallet', 'Kas')}${t('/app/inventaris', 'box', 'Inventaris')}${t('/app/profil', 'user', 'Profil')}${t('/app/galeri', 'image', 'Galeri')}${t('/pengurus', 'users', 'Pengurus')}</div>
    ${secHead('Event Terdekat', 'Lihat Semua', '/app/event')}<div class="stack">${ev.length ? ev.map((e) => evItem(e, '/app')).join('') : empty('Belum ada event terjadwal', 'calendar')}</div>`;
  },
});

// ---------- Profil ----------
const faceLabel = { terdaftar: ['Terdaftar (3 template)', 'ok'], 'foto-saja': ['Foto saja, belum ada template', 'warn'], demo: ['Data demo, belum ada template', 'warn'], belum: ['Belum terdaftar', 'bad'] };
route('/app/profil', {
  ...M, nav: 'profil', title: 'Profil',
  render() {
    const u = Auth.user, [fl, fk] = faceLabel[u.wajah] || faceLabel.belum;
    const kv = (i, l, v) => `<div class="kv">${ic(i, 18)}<span>${l}</span><b>${esc(v || '-')}</b></div>`;
    return `${topbar({ title: 'Profil', big: true, right: menuBtn })}<section class="prof-c">${avatarOf(u, 96, 'xl')}<h2>${esc(u.nama)}</h2><p class="role">${esc(u.bidang)}</p><div class="chips c">${chip(ROLE_LABEL[u.role], 'blue')}${chip('Kehadiran ' + kehadiranPct(u.id) + '%', 'ok')}</div></section>
    <div class="card list-kv">${kv('user', 'Username', u.username)}${kv('file', 'Email', u.email)}${kv('users', 'No. HP', u.hp)}${kv('calendar', 'Bergabung', u.bergabung ? fTglS(u.bergabung) : '')}</div>
    <div class="card"><div class="kv noline">${ic('scan', 18)}<span>Data wajah</span>${chip(fl, fk)}</div><p class="muted s">Dipakai untuk absen vermuk. Template wajah hanya terbentuk bila model face-api.js terpasang.</p><a class="btn ghost block" href="#/app/profil/wajah">Perbarui data wajah</a></div>
    <div class="stack"><button class="btn block" data-act="prof.edit">${ic('edit', 18)} Edit Profil</button>${Auth.level >= 2 ? `<a class="btn ghost block" href="#/admin">${ic('grid', 18)} Buka Panel Admin</a>` : ''}<button class="btn ghost block danger-t" data-act="auth.logout">${ic('logout', 18)} Keluar</button></div>`;
  },
});
actions['prof.edit'] = () => {
  const u = Auth.user;
  formDialog({ title: 'Edit Profil', values: u, fields: [{ name: 'nama', label: 'Nama lengkap', required: true }, { name: 'bidang', label: 'Bidang', type: 'select', options: BIDANG.concat(['Ketua', 'Wakil Ketua', 'Pembina']).filter((v, i, a) => a.indexOf(v) === i) }, { name: 'hp', label: 'No. HP', type: 'tel' }, { name: 'email', label: 'Email', type: 'email', required: true }],
    onSubmit: (v) => { Store.patch('members', u.id, v); toast('Profil diperbarui.', 'ok'); render(); } });
};

// ---------- Notifikasi ----------
const RK = 'kt_read';
const readSet = () => { try { return new Set(JSON.parse(localStorage.getItem(RK) || '[]')); } catch { return new Set(); } };
function feed() {
  const u = Auth.user, f = [];
  Store.all('announcements').forEach((n) => f.push({ id: n.id, ic: 'megaphone', t: n.judul, s: n.isi, d: n.tanggal, href: '/app/pengumuman/' + n.id, hot: n.penting }));
  Store.all('sessions').filter((s) => s.status === 'dibuka').forEach((s) => f.push({ id: 'sesi' + s.id, ic: 'scan', t: 'Sesi absen dibuka', s: s.nama, d: s.mulai.slice(0, 10), href: '/app/absen/' + s.id, hot: true }));
  Store.all('loans').filter((l) => l.memberId === u.id).forEach((l) => f.push({ id: 'loan' + l.id + l.status, ic: 'box', t: 'Peminjaman ' + l.status, s: Store.get('items', l.itemId)?.nama + ' (' + l.keperluan + ')', d: (l.dibuat || l.mulai).slice(0, 10), href: '/app/pinjam/' + l.id }));
  return f.sort((a, b) => b.d.localeCompare(a.d));
}
route('/app/notifikasi', {
  ...M, nav: 'notif', title: 'Notifikasi',
  render() {
    const r = readSet(), f = feed(), un = f.filter((x) => !r.has(x.id)).length;
    return `${topbar({ title: 'Notifikasi', big: true, right: menuBtn })}<div class="row-sp pad"><span class="muted">${un ? un + ' belum dibaca' : 'Semua sudah dibaca'}</span>${un ? '<button class="link-btn" data-act="notif.all">Tandai semua dibaca</button>' : ''}</div><div class="stack">${f.map((x) => `<a class="li ${r.has(x.id) ? '' : 'unread'}" href="#${x.href}" data-act="notif.read" data-id="${x.id}"><span class="ni">${ic(x.ic, 20)}</span><div class="li-b"><b>${esc(x.t)}</b><span class="mt clamp">${esc(x.s)}</span><span class="mt">${fTglS(x.d)}</span></div>${x.hot ? chip('Penting', 'warn') : ''}</a>`).join('') || empty('Belum ada notifikasi', 'bell')}</div>`;
  },
});
actions['notif.read'] = (el) => { const r = readSet(); r.add(el.dataset.id); localStorage.setItem(RK, JSON.stringify([...r])); };
actions['notif.all'] = () => { localStorage.setItem(RK, JSON.stringify(feed().map((x) => x.id))); render(); };

// ---------- Detail sesi absensi ----------
let sesiAll = false;
route('/app/sesi/:id', {
  ...M, nav: 'event', title: 'Sesi Absensi',
  render(ctx) {
    const s = Store.get('sessions', ctx.params.id);
    if (!s) return `${topbar({ title: 'Sesi Absensi', back: '/app' })}${empty('Sesi tidak ditemukan', 'calendar')}`;
    const act = activeMembers(), att = Store.all('attendance').filter((a) => a.sesiId === s.id), hadir = att.filter((a) => a.status === 'hadir').length, tidak = act.length - hadir;
    const rows = act.map((m) => ({ m, a: att.find((a) => a.memberId === m.id) })).sort((x, y) => (y.a?.status === 'hadir') - (x.a?.status === 'hadir'));
    const shown = sesiAll ? rows : rows.slice(0, 6);
    return `${topbar({ title: s.nama, back: '/app' })}<p class="lead">${fTglS(s.mulai)} • ${fJam(s.mulai)} ${chip(s.status, s.status === 'dibuka' ? 'blue' : s.status === 'ditutup' ? 'mute' : 'ok')}</p>
    <div class="count2"><div class="cnt ok">${ic('checkc', 22)}<span>Hadir</span><b>${hadir}</b></div><div class="cnt bad">${ic('x', 22)}<span>${s.status === 'ditutup' ? 'Tidak Hadir' : 'Belum Hadir'}</span><b>${tidak}</b></div></div>
    ${secHead('Daftar Hadir')}<div class="stack tight">${shown.map(({ m, a }) => `<div class="li flat">${avatarOf(m, 40)}<div class="li-b"><b>${esc(m.nama)}</b><span class="mt">${esc(m.bidang)}${a?.metode === 'simulasi' ? ' • simulasi' : ''}${a?.status === 'izin' ? ' • izin' : ''}</span></div><span class="st ${a?.status === 'hadir' ? 'ok' : 'no'}" aria-label="${a?.status === 'hadir' ? 'Hadir' : 'Tidak hadir'}">${a?.status === 'hadir' ? ic('check', 16) : '–'}</span></div>`).join('')}</div>
    ${rows.length > 6 ? `<button class="btn ghost block" data-act="sesi.all">${sesiAll ? 'Tampilkan Lebih Sedikit' : `Lihat Semua (${rows.length})`}</button>` : ''}`;
  },
});
actions['sesi.all'] = () => { sesiAll = !sesiAll; render(); };

// ---------- Kas ----------
const kas = { tab: 'Riwayat', all: false };
const kasBody = () => {
  const l = [...Store.all('cash')].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  if (kas.tab === 'Riwayat') {
    const sh = kas.all ? l : l.slice(0, 5);
    return `<div class="stack tight">${sh.map((c) => kasRow(c)).join('') || empty('Belum ada transaksi', 'wallet')}</div>${l.length > 5 ? `<button class="btn ghost block" data-act="kas.all">${kas.all ? 'Tampilkan Lebih Sedikit' : 'Lihat Semua Riwayat'}</button>` : ''}`;
  }
  const g = {}; l.forEach((c) => { const k = c.tanggal.slice(0, 7); g[k] = g[k] || { in: 0, out: 0 }; g[k][c.tipe === 'masuk' ? 'in' : 'out'] += c.jumlah; });
  return `<div class="stack tight">${Object.keys(g).sort().reverse().map((k) => `<div class="li flat col"><b>${fTgl(k + '-01', { month: 'long', year: 'numeric' })}</b><div class="rekap"><span class="pos">Masuk ${rp(g[k].in)}</span><span class="neg">Keluar ${rp(g[k].out)}</span><b>Selisih ${rp(g[k].in - g[k].out)}</b></div></div>`).join('')}</div>`;
};
export const kasRow = (c, extra = '') => `<div class="li flat"><span class="ar ${c.tipe === 'masuk' ? 'in' : 'out'}">${ic(c.tipe === 'masuk' ? 'up' : 'down', 18)}</span><div class="li-b"><b>${c.tipe === 'masuk' ? 'Pemasukan' : 'Pengeluaran'}</b><span class="mt">${esc(c.ket)} • ${fTglS(c.tanggal)}</span></div><b class="amt ${c.tipe === 'masuk' ? 'pos' : 'neg'}">${c.tipe === 'masuk' ? '' : '-'}${rp(c.jumlah)}</b>${extra}</div>`;
route('/app/kas', {
  ...M, nav: 'beranda', title: 'Kas',
  render: () => `${topbar({ title: 'Kas RT 03 / RW 09', back: '/app', right: menuBtn })}<section class="saldo"><div><small>Saldo Saat Ini</small><b>${rp(saldo())}</b></div><span class="coin">${ic('coin', 34)}</span></section><div id="kastabs">${tabs(['Riwayat', 'Rekap Bulanan'], kas.tab, 'kas.tab')}</div><div id="kasbody">${kasBody()}</div>`,
});
actions['kas.tab'] = (el) => { kas.tab = el.dataset.v; $('#kastabs').innerHTML = tabs(['Riwayat', 'Rekap Bulanan'], kas.tab, 'kas.tab'); $('#kasbody').innerHTML = kasBody(); };
actions['kas.all'] = () => { kas.all = !kas.all; $('#kasbody').innerHTML = kasBody(); };

// ---------- Inventaris & peminjaman ----------
const inv = { tab: 'Daftar Barang' };
const loanChip = { menunggu: 'warn', disetujui: 'ok', dipinjam: 'blue', dikembalikan: 'mute', ditolak: 'bad' };
export const loanRow = (l, href) => { const it = Store.get('items', l.itemId); return `<a class="li" href="#${href}"><img class="th sq" src="${itemThumb(it || {})}" alt=""><div class="li-b"><b>${esc(it?.nama)} <small>× ${l.jumlah}</small></b><span class="mt">${fTglS(l.mulai)} - ${fTglS(l.selesai)}</span>${chip(l.status[0].toUpperCase() + l.status.slice(1), loanChip[l.status])}</div>${ic('chevR', 18, 'chev')}</a>`; };
const invBody = () => {
  if (inv.tab === 'Daftar Barang') return `<div class="stack">${Store.all('items').map((it) => { const t = stokTersedia(it); return `<a class="li" href="#/app/pinjam/baru/${it.id}"><img class="th sq" src="${itemThumb(it)}" alt=""><div class="li-b"><b>${esc(it.nama)}</b><span class="mt">${t} dari ${it.stok} ${esc(it.satuan)} tersedia</span>${it.kondisi !== 'Baik' ? chip(it.kondisi, 'warn') : ''}</div>${ic('chevR', 18, 'chev')}</a>`; }).join('')}</div><a class="btn block" href="#/app/pinjam/baru">Ajukan Pinjam</a>`;
  const mine = Store.all('loans').filter((l) => l.memberId === Auth.user.id).sort((a, b) => b.mulai.localeCompare(a.mulai));
  return `<div class="stack">${mine.map((l) => loanRow(l, '/app/pinjam/' + l.id)).join('') || empty('Anda belum pernah mengajukan peminjaman', 'box')}</div><a class="btn block" href="#/app/pinjam/baru">Ajukan Pinjam</a>`;
};
route('/app/inventaris', {
  ...M, nav: 'beranda', title: 'Inventaris',
  render: () => `${topbar({ title: 'Inventaris', back: '/app' })}<div id="invtabs">${tabs(['Daftar Barang', 'Peminjaman'], inv.tab, 'inv.tab')}</div><div id="invbody">${invBody()}</div>`,
});
actions['inv.tab'] = (el) => { inv.tab = el.dataset.v; $('#invtabs').innerHTML = tabs(['Daftar Barang', 'Peminjaman'], inv.tab, 'inv.tab'); $('#invbody').innerHTML = invBody(); };

const loanForm = (ctx) => {
  const items = Store.all('items'), cur = Store.get('items', ctx.params.itemId) || items[0], today = new Date().toISOString().slice(0, 10);
  return `${topbar({ title: 'Pengajuan Peminjaman', back: '/app/inventaris' })}<form data-submit="loan.submit" novalidate>
    <div class="field"><label for="l_item">Barang</label><select id="l_item" name="itemId">${items.map((i) => `<option value="${i.id}" ${i.id === cur?.id ? 'selected' : ''}>${esc(i.nama)} (${stokTersedia(i)} tersedia)</option>`).join('')}</select></div>
    <div class="field"><label for="l_jml">Jumlah</label><input id="l_jml" name="jumlah" type="number" min="1" value="1" inputmode="numeric"></div>
    <div class="field"><label for="l_kep">Keperluan</label><input id="l_kep" name="keperluan" placeholder="Contoh: Acara Lomba 17 Agustus"></div>
    <div class="field"><label>Tanggal Pinjam</label><div class="row2"><input name="mulai" type="date" min="${today}" value="${today}" aria-label="Mulai"><input name="selesai" type="date" min="${today}" value="${today}" aria-label="Sampai"></div></div>
    <div class="field"><label for="l_cat">Catatan Tambahan</label><textarea id="l_cat" name="catatan" rows="3" placeholder="Opsional"></textarea></div>
    <p class="form-err" role="alert" hidden></p><button class="btn block">Kirim Pengajuan</button></form>`;
};
route('/app/pinjam/baru', { ...M, nav: 'beranda', title: 'Ajukan Pinjam', render: (c) => loanForm(c) });
route('/app/pinjam/baru/:itemId', { ...M, nav: 'beranda', title: 'Ajukan Pinjam', render: (c) => loanForm(c) });
actions['loan.submit'] = (f) => {
  const err = f.querySelector('.form-err'), v = Object.fromEntries(new FormData(f)), it = Store.get('items', v.itemId), n = Number(v.jumlah);
  const bad = !v.keperluan.trim() ? 'Keperluan wajib diisi.' : !(n >= 1) ? 'Jumlah minimal 1.' : n > stokTersedia(it) ? `Stok tersedia hanya ${stokTersedia(it)} ${it.satuan}.` : v.selesai < v.mulai ? 'Tanggal selesai tidak boleh sebelum tanggal mulai.' : '';
  if (bad) { err.textContent = bad; err.hidden = false; return; }
  const l = Store.add('loans', { id: Store.uid('l'), itemId: it.id, memberId: Auth.user.id, jumlah: n, mulai: v.mulai, selesai: v.selesai, keperluan: v.keperluan.trim(), catatan: v.catatan.trim(), status: 'menunggu', dibuat: new Date().toISOString().slice(0, 16) });
  toast('Pengajuan terkirim, menunggu persetujuan pengurus.', 'ok'); go('/app/pinjam/' + l.id, true);
};
route('/app/pinjam/:id', {
  ...M, nav: 'beranda', title: 'Detail Peminjaman',
  render(ctx) {
    const l = Store.get('loans', ctx.params.id), it = l && Store.get('items', l.itemId);
    if (!l || (l.memberId !== Auth.user.id && Auth.level < 2)) return `${topbar({ title: 'Detail Peminjaman', back: '/app/inventaris' })}${empty('Peminjaman tidak ditemukan', 'box')}`;
    const flow = ['menunggu', 'disetujui', 'dipinjam', 'dikembalikan'], idx = flow.indexOf(l.status), lbl = ['Diajukan', 'Disetujui', 'Dipinjam', 'Dikembalikan'];
    const kv = (a, b) => `<div class="kv plain"><span>${a}</span><b>${esc(b || '-')}</b></div>`;
    return `${topbar({ title: 'Detail Peminjaman', back: '/app/inventaris' })}<a class="li flat"><img class="th sq" src="${itemThumb(it || {})}" alt=""><div class="li-b"><b>${esc(it?.nama)}</b><span class="mt">${l.jumlah} ${esc(it?.satuan)}</span></div>${chip(l.status[0].toUpperCase() + l.status.slice(1), loanChip[l.status])}</a>
    ${l.status === 'ditolak' ? `<p class="note bad">${ic('x', 18)}<span>Pengajuan ditolak pengurus.</span></p>` : `<ol class="steps">${lbl.map((t, i) => `<li class="${i <= idx ? 'on' : ''}"><i>${i <= idx ? ic('check', 14) : ''}</i>${t}</li>`).join('')}</ol>`}
    <div class="card">${kv('Keperluan', l.keperluan)}${kv('Tanggal Pinjam', `${fTglS(l.mulai)} - ${fTglS(l.selesai)}`)}${kv('Catatan Tambahan', l.catatan)}${l.memberId !== Auth.user.id ? kv('Peminjam', Store.get('members', l.memberId)?.nama) : ''}</div>
    ${l.status === 'menunggu' && l.memberId === Auth.user.id ? `<button class="btn ghost block danger-t" data-act="loan.cancel" data-id="${l.id}">Batalkan Pengajuan</button>` : ''}`;
  },
});
actions['loan.cancel'] = async (el) => { if (await confirmBox('Batalkan pengajuan peminjaman ini?', 'Batalkan')) { Store.del('loans', el.dataset.id); toast('Pengajuan dibatalkan.'); go('/app/inventaris', true); } };
