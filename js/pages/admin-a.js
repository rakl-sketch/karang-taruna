import { route, render } from '../router.js';
import { ic } from '../icons.js';
import { esc, rp, fTgl, fTglS, fJam, actions, $, toast, confirmBox, formDialog, lineChart, download, nowLocal } from '../ui.js';
import { Store, evStatus, saldo, kehadiranAll, activeMembers, sesiHadir } from '../store.js';
import { Auth, ROLE_LABEL } from '../auth.js';
import { avatarOf, SCENE_KEYS } from '../media.js';
import { BIDANG } from '../data.js';
import { empty, chip, tabs, chipFor, evImg } from '../components.js';

const A = { layout: 'admin', min: 'admin' };
const head = (t, r = '') => `<div class="pg-h"><h2>${esc(t)}</h2><div class="pg-a">${r}</div></div>`;
const iconBtn = (act, id, i, label, cls = '') => `<button class="icon-btn sm ${cls}" data-act="${act}" data-id="${id}" aria-label="${label}">${ic(i, 18)}</button>`;

// ---------- Dashboard ----------
route('/admin', {
  ...A, nav: 'dash', heading: 'Dashboard', title: 'Dashboard Admin',
  render() {
    const mem = Store.all('members'), pend = mem.filter((m) => m.status === 'menunggu'), loans = Store.all('loans').filter((l) => l.status === 'menunggu'), open = Store.all('sessions').filter((s) => s.status === 'dibuka');
    const st = (i, l, v, h) => `<a class="stat" href="#${h}"><span class="si">${ic(i, 20)}</span><div><small>${l}</small><b>${v}</b></div></a>`;
    const todo = (n, t, h) => `<a class="todo ${n ? 'has' : ''}" href="#${h}"><b>${n}</b><span>${t}</span>${ic('chevR', 16)}</a>`;
    return `<section class="stats">${st('users', 'Anggota', activeMembers().length, '/admin/anggota')}${st('calendar', 'Event', Store.all('events').length, '/admin/event')}${st('checkc', 'Kehadiran', kehadiranAll() + '%', '/admin/absensi')}${st('wallet', 'Saldo Kas', rp(saldo()), '/admin/kas')}</section>
    <div class="panels"><section class="panel wide"><h3>Statistik Kehadiran <small>(data contoh per bulan)</small></h3>${lineChart(Store.stats())}</section>
    <section class="panel"><h3>Perlu Tindakan</h3>${todo(pend.length, 'Pendaftaran menunggu verifikasi', '/admin/anggota')}${todo(loans.length, 'Pengajuan pinjam menunggu', '/admin/inventaris')}${todo(open.length, 'Sesi absen sedang dibuka', '/admin/absensi')}</section>
    <section class="panel"><h3>Pintasan</h3><div class="shortcuts"><a class="btn sm" href="#/admin/event">${ic('plus', 16)} Event</a><a class="btn sm ghost" href="#/admin/absensi">${ic('checkc', 16)} Sesi</a><a class="btn sm ghost" href="#/admin/kas">${ic('wallet', 16)} Kas</a><a class="btn sm ghost" href="#/admin/laporan">${ic('file', 16)} Laporan</a></div></section></div>`;
  },
});

// ---------- Anggota ----------
const am = { q: '', f: 'Semua' };
const amList = () => {
  const q = am.q.toLowerCase(), l = Store.all('members').filter((m) => (am.f === 'Semua' || m.status === am.f.toLowerCase()) && (m.nama.toLowerCase().includes(q) || m.username.includes(q)));
  const sk = { aktif: 'ok', menunggu: 'warn', nonaktif: 'mute' };
  return l.length ? l.map((m) => `<div class="li flat">${avatarOf(m, 44)}<div class="li-b"><b>${esc(m.nama)}</b><span class="mt">${esc(m.bidang)} • ${ROLE_LABEL[m.role]}</span>${chip(m.status[0].toUpperCase() + m.status.slice(1), sk[m.status])}</div><div class="acts">${m.status === 'menunggu' ? iconBtn('am.ok', m.id, 'check', 'Setujui', 'okc') + iconBtn('am.no', m.id, 'x', 'Tolak', 'dng') : ''}${iconBtn('am.edit', m.id, 'edit', 'Ubah')}${iconBtn('am.del', m.id, 'trash', 'Hapus', 'dng')}</div></div>`).join('') : empty('Tidak ada anggota yang cocok', 'users');
};
route('/admin/anggota', {
  ...A, nav: 'anggota', heading: 'Data Anggota', title: 'Data Anggota',
  render: () => `${head('Data Anggota', `<button class="btn sm" data-act="am.add">${ic('plus', 16)} Tambah Anggota</button>`)}<div class="toolbar"><div class="search">${ic('search', 18)}<input type="search" placeholder="Cari anggota..." value="${esc(am.q)}" data-input="am.q" aria-label="Cari anggota"></div><select data-change="am.f" aria-label="Filter status">${['Semua', 'Aktif', 'Menunggu', 'Nonaktif'].map((s) => `<option ${s === am.f ? 'selected' : ''}>${s}</option>`).join('')}</select></div><div class="rows" id="amlist">${amList()}</div>`,
});
actions['am.q'] = (el) => { am.q = el.value; $('#amlist').innerHTML = amList(); };
actions['am.f'] = (el) => { am.f = el.value; $('#amlist').innerHTML = amList(); };
const amFields = () => [{ name: 'nama', label: 'Nama lengkap', required: true }, { name: 'username', label: 'Username', required: true }, { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'hp', label: 'No. HP', type: 'tel' }, { name: 'bidang', label: 'Bidang / jabatan', type: 'select', options: ['Ketua', 'Wakil Ketua', 'Pembina', ...BIDANG] }, { name: 'status', label: 'Status', type: 'select', options: ['aktif', 'menunggu', 'nonaktif'] }, ...(Auth.level >= 3 ? [{ name: 'role', label: 'Peran akses', type: 'select', options: [['anggota', 'Anggota'], ['admin', 'Admin'], ['superadmin', 'Super Admin']] }] : [])];
actions['am.add'] = () => formDialog({ title: 'Tambah Anggota', fields: amFields(), values: { status: 'aktif', role: 'anggota', bidang: 'Anggota' }, onSubmit: (v) => {
  if (Store.all('members').some((m) => m.username === v.username || m.email === v.email)) throw new Error('Username atau email sudah dipakai.');
  Store.add('members', { ...v, role: v.role || 'anggota', alamat: 'RT 03 / RW 09', wajah: 'belum', faceTemplates: [], foto: '', bergabung: nowLocal().slice(0, 10) });
  toast('Anggota ditambahkan. Akun login dibuat saat anggota mendaftar atau diundang lewat Supabase.', 'ok'); render(); } });
actions['am.edit'] = (el) => {
  const m = Store.get('members', el.dataset.id);
  formDialog({ title: 'Ubah Anggota', fields: [...amFields(), { name: 'resetWajah', label: 'Hapus data wajah', type: 'toggle', help: 'Anggota harus mendaftarkan wajah ulang' }], values: m, onSubmit: (v) => {
    if (Store.all('members').some((x) => x.id !== m.id && (x.username === v.username || x.email === v.email))) throw new Error('Username atau email sudah dipakai.');
    const { resetWajah, ...p } = v; if (resetWajah) Object.assign(p, { faceTemplates: [], wajah: 'belum' });
    Store.patch('members', m.id, p); toast('Data anggota disimpan.', 'ok'); render(); } });
};
actions['am.ok'] = (el) => { Store.patch('members', el.dataset.id, { status: 'aktif' }); toast('Pendaftaran disetujui.', 'ok'); render(); };
actions['am.no'] = async (el) => { if (await confirmBox('Tolak pendaftaran ini? Data pendaftar akan dihapus.', 'Tolak')) { Store.del('members', el.dataset.id); toast('Pendaftaran ditolak.'); render(); } };
actions['am.del'] = async (el) => {
  const m = Store.get('members', el.dataset.id);
  if (m.id === Auth.user.id) { toast('Anda tidak bisa menghapus akun sendiri.', 'err'); return; }
  if (await confirmBox(`Hapus ${m.nama}? Riwayat absennya ikut dihapus.`, 'Hapus')) { Store.all('attendance').filter((a) => a.memberId === m.id).forEach((a) => Store.del('attendance', a.id)); Store.del('members', m.id); toast('Anggota dihapus.'); render(); }
};

// ---------- Event ----------
const ae = { tab: 'Semua' };
const aeList = () => {
  const l = [...Store.all('events')].filter((e) => ae.tab === 'Semua' || (ae.tab === 'Draft') === !e.publish).sort((a, b) => b.mulai.localeCompare(a.mulai));
  return l.length ? l.map((e) => { const s = evStatus(e); return `<div class="li flat"><img class="th" src="${evImg(e)}" alt=""><div class="li-b"><a href="#/event/${e.id}"><b>${esc(e.judul)}</b></a><span class="mt">${fTgl(e.mulai)} • ${fJam(e.mulai)}</span><div class="chips">${chip(s, chipFor(s))}${chip(e.publish ? 'Publish' : 'Draft', e.publish ? 'blue' : 'warn')}</div></div><div class="acts">${iconBtn('ae.pub', e.id, e.publish ? 'eyeoff' : 'eye', e.publish ? 'Jadikan draft' : 'Publikasikan')}${iconBtn('ae.edit', e.id, 'edit', 'Ubah')}${iconBtn('ae.del', e.id, 'trash', 'Hapus', 'dng')}</div></div>`; }).join('') : empty('Belum ada event di kategori ini', 'calendar');
};
route('/admin/event', {
  ...A, nav: 'event', heading: 'Kelola Event', title: 'Kelola Event',
  render: () => `${head('Kelola Event', `<button class="btn sm" data-act="ae.add">${ic('plus', 16)} Tambah Event</button>`)}<div id="aetabs">${tabs(['Semua', 'Draft', 'Publish'], ae.tab, 'ae.tab')}</div><div class="rows" id="aelist">${aeList()}</div>`,
});
actions['ae.tab'] = (el) => { ae.tab = el.dataset.v; $('#aetabs').innerHTML = tabs(['Semua', 'Draft', 'Publish'], ae.tab, 'ae.tab'); $('#aelist').innerHTML = aeList(); };
const aeFields = [{ name: 'judul', label: 'Judul event', required: true }, { name: 'mulai', label: 'Mulai', type: 'datetime-local', required: true }, { name: 'selesai', label: 'Selesai', type: 'datetime-local', required: true }, { name: 'lokasi', label: 'Lokasi', required: true }, { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' }, { name: 'scene', label: 'Ilustrasi bawaan', type: 'select', options: SCENE_KEYS }, { name: 'foto', label: 'Foto sampul (opsional)', type: 'image' }, { name: 'absenVermuk', label: 'Aktifkan absen vermuk', type: 'toggle' }, { name: 'publish', label: 'Publikasikan ke publik', type: 'toggle' }];
const aeSave = (id) => (v) => {
  if (v.selesai <= v.mulai) throw new Error('Waktu selesai harus setelah waktu mulai.');
  id ? Store.patch('events', id, v) : Store.add('events', { ...v, rsvp: [] }); toast('Event disimpan.', 'ok'); render();
};
actions['ae.add'] = () => formDialog({ title: 'Tambah Event', fields: aeFields, values: { scene: 'hall', absenVermuk: true, publish: true }, onSubmit: aeSave() });
actions['ae.edit'] = (el) => { const e = Store.get('events', el.dataset.id); formDialog({ title: 'Ubah Event', fields: aeFields, values: e, onSubmit: aeSave(e.id) }); };
actions['ae.pub'] = (el) => { const e = Store.get('events', el.dataset.id); Store.patch('events', e.id, { publish: !e.publish }); toast(e.publish ? 'Event dipublikasikan.' : 'Event dijadikan draft.'); render(); };
actions['ae.del'] = async (el) => { if (await confirmBox('Hapus event ini beserta sesi absensinya?', 'Hapus')) { const id = el.dataset.id; Store.all('sessions').filter((s) => s.eventId === id).forEach((s) => { Store.all('attendance').filter((a) => a.sesiId === s.id).forEach((a) => Store.del('attendance', a.id)); Store.del('sessions', s.id); }); Store.del('events', id); toast('Event dihapus.'); render(); } };

// ---------- Absensi (sesi) ----------
const sk = { dibuka: 'blue', terjadwal: 'ok', ditutup: 'mute' };
route('/admin/absensi', {
  ...A, nav: 'absensi', heading: 'Sesi Absensi', title: 'Sesi Absensi',
  render() {
    const l = [...Store.all('sessions')].sort((a, b) => b.mulai.localeCompare(a.mulai)), n = activeMembers().length;
    return `${head('Sesi Absensi', `<button class="btn sm" data-act="ab.add">${ic('plus', 16)} Buat Sesi</button>`)}<div class="rows">${l.map((s) => `<div class="li flat col"><div class="row-sp"><div><a href="#/admin/absensi/${s.id}"><b>${esc(s.nama)}</b></a><span class="mt">${esc(Store.get('events', s.eventId)?.judul || '-')} • ${fTglS(s.mulai)} ${fJam(s.mulai)}</span></div>${chip(s.status[0].toUpperCase() + s.status.slice(1), sk[s.status])}</div><div class="row-sp"><span class="mt">${sesiHadir(s.id).length} dari ${n} hadir</span><div class="acts">${s.status !== 'dibuka' ? `<button class="btn sm" data-act="ab.open" data-id="${s.id}">${s.status === 'ditutup' ? 'Buka Ulang' : 'Buka Sesi'}</button>` : `<button class="btn sm ghost" data-act="ab.close" data-id="${s.id}">Tutup Sesi</button>`}<a class="btn sm ghost" href="#/admin/absensi/${s.id}">Detail</a>${iconBtn('ab.del', s.id, 'trash', 'Hapus', 'dng')}</div></div></div>`).join('') || empty('Belum ada sesi absensi', 'checkc')}</div>`;
  },
});
actions['ab.add'] = () => formDialog({ title: 'Buat Sesi Absensi', submit: 'Buat Sesi', fields: [{ name: 'eventId', label: 'Event', type: 'select', options: Store.all('events').map((e) => [e.id, e.judul]) }, { name: 'nama', label: 'Nama sesi', required: true }, { name: 'mulai', label: 'Mulai', type: 'datetime-local', required: true }, { name: 'selesai', label: 'Selesai', type: 'datetime-local', required: true }], onSubmit: (v) => { if (v.selesai <= v.mulai) throw new Error('Waktu selesai harus setelah waktu mulai.'); Store.add('sessions', { ...v, status: 'terjadwal' }); toast('Sesi dibuat. Buka sesi saat acara dimulai.', 'ok'); render(); } });
actions['ab.open'] = (el) => { Store.patch('sessions', el.dataset.id, { status: 'dibuka' }); toast('Sesi dibuka. Anggota bisa absen.', 'ok'); render(); };
actions['ab.close'] = async (el) => { if (await confirmBox('Tutup sesi ini? Anggota tidak bisa absen lagi.', 'Tutup Sesi')) { Store.patch('sessions', el.dataset.id, { status: 'ditutup' }); toast('Sesi ditutup.'); render(); } };
actions['ab.del'] = async (el) => { if (await confirmBox('Hapus sesi ini beserta catatan hadirnya?', 'Hapus')) { Store.all('attendance').filter((a) => a.sesiId === el.dataset.id).forEach((a) => Store.del('attendance', a.id)); Store.del('sessions', el.dataset.id); toast('Sesi dihapus.'); render(); } };
route('/admin/absensi/:id', {
  ...A, nav: 'absensi', heading: 'Detail Sesi', title: 'Detail Sesi',
  render(ctx) {
    const s = Store.get('sessions', ctx.params.id); if (!s) return empty('Sesi tidak ditemukan', 'checkc');
    const act = activeMembers(), att = Store.all('attendance').filter((a) => a.sesiId === s.id), h = att.filter((a) => a.status === 'hadir').length;
    const sel = (m, a) => `<select data-change="ab.mark" data-s="${s.id}" data-m="${m.id}" aria-label="Status ${esc(m.nama)}">${[['', 'Belum'], ['hadir', 'Hadir'], ['izin', 'Izin'], ['tidak', 'Tidak']].map(([v, l]) => `<option value="${v}" ${(a?.status || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    return `<a class="back-l" href="#/admin/absensi">${ic('back', 16)} Semua sesi</a>${head(s.nama, `<button class="btn sm ghost" data-act="ab.csv" data-id="${s.id}">${ic('download', 16)} CSV</button>`)}<p class="muted">${fTgl(s.mulai)} • ${fJam(s.mulai)} ${chip(s.status, sk[s.status])}</p><div class="count2"><div class="cnt ok">${ic('checkc', 22)}<span>Hadir</span><b>${h}</b></div><div class="cnt bad">${ic('x', 22)}<span>Belum/Tidak</span><b>${act.length - h}</b></div></div><div class="rows">${act.map((m) => { const a = att.find((x) => x.memberId === m.id); return `<div class="li flat">${avatarOf(m, 40)}<div class="li-b"><b>${esc(m.nama)}</b><span class="mt">${esc(m.bidang)}${a ? ' • ' + (a.metode === 'simulasi' ? 'simulasi (wajah belum diverifikasi)' : a.metode) : ''}</span></div>${sel(m, a)}</div>`; }).join('')}</div>`;
  },
});
actions['ab.mark'] = (el) => {
  const { s, m } = el.dataset, a = Store.all('attendance').find((x) => x.sesiId === s && x.memberId === m);
  if (!el.value) { if (a) Store.del('attendance', a.id); }
  else if (a) Store.patch('attendance', a.id, { status: el.value, metode: a.metode === 'wajah' ? 'wajah' : 'manual' });
  else Store.add('attendance', { id: Store.uid('a'), sesiId: s, memberId: m, status: el.value, waktu: nowLocal(), metode: 'manual' });
  toast('Kehadiran diperbarui.', 'ok'); render();
};
actions['ab.csv'] = (el) => {
  const s = Store.get('sessions', el.dataset.id), rows = activeMembers().map((m) => { const a = Store.all('attendance').find((x) => x.sesiId === s.id && x.memberId === m.id); return [m.nama, m.bidang, a?.status || 'belum', a?.metode || '', a?.waktu || '']; });
  download(`absensi-${s.id}.csv`, [['Nama', 'Bidang', 'Status', 'Metode', 'Waktu'], ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
};
