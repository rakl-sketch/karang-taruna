import { route, render } from '../router.js';
import { ic } from '../icons.js';
import { esc, rp, fTglS, actions, $, toast, confirmBox, formDialog, download } from '../ui.js';
import { Store, evStatus, saldo, kehadiranPct, activeMembers, sesiHadir, stokTersedia } from '../store.js';
import { Auth, ROLE_LABEL } from '../auth.js';
import { hasBackend } from '../supabase.js';
import { CONFIG } from '../config.js';
import { avatarOf, scene, SCENE_KEYS, ITEM_KEYS } from '../media.js';
import { loadModels } from '../face.js';
import { empty, chip, tabs, itemThumb } from '../components.js';
import { kasRow, loanRow } from './member.js';
import { go } from '../nav.js';

const A = { layout: 'admin', min: 'admin' };
const head = (t, r = '') => `<div class="pg-h"><h2>${esc(t)}</h2><div class="pg-a">${r}</div></div>`;
const iconBtn = (act, id, i, label, cls = '') => `<button class="icon-btn sm ${cls}" data-act="${act}" data-id="${id}" aria-label="${label}">${ic(i, 18)}</button>`;
const today = () => new Date().toISOString().slice(0, 10);

// ---------- Kas ----------
const ak = { tab: 'Semua' };
const akList = () => { const l = [...Store.all('cash')].filter((c) => ak.tab === 'Semua' || c.tipe === ak.tab.toLowerCase()).sort((a, b) => b.tanggal.localeCompare(a.tanggal)); return l.length ? l.map((c) => kasRow(c, iconBtn('ak.del', c.id, 'trash', 'Hapus transaksi', 'dng'))).join('') : empty('Belum ada transaksi', 'wallet'); };
route('/admin/kas', {
  ...A, nav: 'kas', heading: 'Manajemen Kas', title: 'Manajemen Kas',
  render() {
    const c = Store.all('cash'), inn = c.filter((x) => x.tipe === 'masuk').reduce((s, x) => s + x.jumlah, 0);
    return `${head('Manajemen Kas', `<button class="btn sm" data-act="ak.add">${ic('plus', 16)} Catat Transaksi</button>`)}<section class="saldo"><div><small>Saldo Saat Ini</small><b>${rp(saldo())}</b></div><span class="coin">${ic('coin', 34)}</span></section><div class="count2"><div class="cnt ok">${ic('up', 22)}<span>Total masuk</span><b class="sm">${rp(inn)}</b></div><div class="cnt bad">${ic('down', 22)}<span>Total keluar</span><b class="sm">${rp(inn - saldo())}</b></div></div><div id="aktabs">${tabs(['Semua', 'Masuk', 'Keluar'], ak.tab, 'ak.tab')}</div><div class="rows" id="aklist">${akList()}</div>`;
  },
});
actions['ak.tab'] = (el) => { ak.tab = el.dataset.v; $('#aktabs').innerHTML = tabs(['Semua', 'Masuk', 'Keluar'], ak.tab, 'ak.tab'); $('#aklist').innerHTML = akList(); };
actions['ak.add'] = () => formDialog({ title: 'Catat Transaksi', fields: [{ name: 'tipe', label: 'Jenis', type: 'select', options: [['masuk', 'Pemasukan'], ['keluar', 'Pengeluaran']] }, { name: 'jumlah', label: 'Jumlah (Rp)', type: 'number', min: 1, required: true }, { name: 'tanggal', label: 'Tanggal', type: 'date', required: true }, { name: 'kategori', label: 'Kategori', type: 'select', options: ['Iuran', 'Donasi', 'Operasional', 'Kegiatan', 'Lainnya'] }, { name: 'ket', label: 'Keterangan', required: true }], values: { tanggal: today() }, onSubmit: (v) => { Store.add('cash', v); toast('Transaksi dicatat.', 'ok'); render(); } });
actions['ak.del'] = async (el) => { if (await confirmBox('Hapus transaksi ini? Saldo akan berubah.', 'Hapus')) { Store.del('cash', el.dataset.id); toast('Transaksi dihapus.'); render(); } };

// ---------- Inventaris & peminjaman ----------
const ai = { tab: 'Barang' };
const lbtn = (l) => ({ menunggu: `<button class="btn sm" data-act="al.set" data-id="${l.id}" data-s="disetujui">Setujui</button><button class="btn sm ghost" data-act="al.set" data-id="${l.id}" data-s="ditolak">Tolak</button>`, disetujui: `<button class="btn sm" data-act="al.set" data-id="${l.id}" data-s="dipinjam">Serahkan</button>`, dipinjam: `<button class="btn sm" data-act="al.set" data-id="${l.id}" data-s="dikembalikan">Dikembalikan</button>` }[l.status] || '');
const aiBody = () => ai.tab === 'Barang'
  ? `<div class="rows">${Store.all('items').map((it) => `<div class="li flat"><img class="th sq" src="${itemThumb(it)}" alt=""><div class="li-b"><b>${esc(it.nama)}</b><span class="mt">${stokTersedia(it)} dari ${it.stok} ${esc(it.satuan)} tersedia • ${esc(it.lokasi)}</span>${chip(it.kondisi, it.kondisi === 'Baik' ? 'ok' : 'warn')}</div><div class="acts">${iconBtn('ai.edit', it.id, 'edit', 'Ubah')}${iconBtn('ai.del', it.id, 'trash', 'Hapus', 'dng')}</div></div>`).join('') || empty('Belum ada barang', 'box')}</div>`
  : `<div class="rows">${[...Store.all('loans')].sort((a, b) => b.mulai.localeCompare(a.mulai)).map((l) => `<div class="li-wrap">${loanRow(l, '/app/pinjam/' + l.id)}<div class="loan-a"><span class="mt">${avatarOf(Store.get('members', l.memberId), 22)} ${esc(Store.get('members', l.memberId)?.nama)} • ${esc(l.keperluan)}</span><div class="acts">${lbtn(l)}</div></div></div>`).join('') || empty('Belum ada pengajuan peminjaman', 'box')}</div>`;
route('/admin/inventaris', {
  ...A, nav: 'inv', heading: 'Inventaris & Peminjaman', title: 'Inventaris',
  render: () => `${head('Inventaris & Peminjaman', `<button class="btn sm" data-act="ai.add">${ic('plus', 16)} Tambah Barang</button>`)}<div id="aitabs">${tabs(['Barang', 'Peminjaman'], ai.tab, 'ai.tab')}</div><div id="aibody">${aiBody()}</div>`,
});
actions['ai.tab'] = (el) => { ai.tab = el.dataset.v; $('#aitabs').innerHTML = tabs(['Barang', 'Peminjaman'], ai.tab, 'ai.tab'); $('#aibody').innerHTML = aiBody(); };
const aiFields = [{ name: 'nama', label: 'Nama barang', required: true }, { name: 'stok', label: 'Jumlah total', type: 'number', min: 0, required: true }, { name: 'satuan', label: 'Satuan', required: true }, { name: 'kondisi', label: 'Kondisi', type: 'select', options: ['Baik', 'Perlu Perbaikan', 'Rusak'] }, { name: 'lokasi', label: 'Lokasi simpan' }, { name: 'ikon', label: 'Ikon bawaan', type: 'select', options: ITEM_KEYS }, { name: 'foto', label: 'Foto barang (opsional)', type: 'image' }];
actions['ai.add'] = () => formDialog({ title: 'Tambah Barang', fields: aiFields, values: { satuan: 'unit', kondisi: 'Baik', ikon: 'umum' }, onSubmit: (v) => { Store.add('items', v); toast('Barang ditambahkan.', 'ok'); render(); } });
actions['ai.edit'] = (el) => { const it = Store.get('items', el.dataset.id); formDialog({ title: 'Ubah Barang', fields: aiFields, values: it, onSubmit: (v) => { Store.patch('items', it.id, v); toast('Barang disimpan.', 'ok'); render(); } }); };
actions['ai.del'] = async (el) => { if (Store.all('loans').some((l) => l.itemId === el.dataset.id && ['menunggu', 'disetujui', 'dipinjam'].includes(l.status))) { toast('Barang masih punya peminjaman aktif.', 'err'); return; } if (await confirmBox('Hapus barang ini?', 'Hapus')) { Store.del('items', el.dataset.id); toast('Barang dihapus.'); render(); } };
actions['al.set'] = (el) => {
  const l = Store.get('loans', el.dataset.id), s = el.dataset.s, it = Store.get('items', l.itemId);
  if (s === 'disetujui' && stokTersedia(it) < l.jumlah) { toast(`Stok tersedia hanya ${stokTersedia(it)} ${it.satuan}.`, 'err'); return; }
  Store.patch('loans', l.id, { status: s }); toast('Status peminjaman: ' + s + '.', 'ok'); render();
};

// ---------- Galeri ----------
route('/admin/galeri', {
  ...A, nav: 'galeri', heading: 'Kelola Galeri', title: 'Kelola Galeri',
  render: () => `${head('Kelola Galeri', `<button class="btn sm" data-act="ag.add">${ic('upload', 16)} Unggah Foto</button>`)}<div class="gal adm-g">${[...Store.all('gallery')].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).map((g) => `<figure class="gi"><img src="${g.foto || scene(g.scene, g.v)}" alt="${esc(g.judul)}" loading="lazy"><figcaption><b>${esc(g.judul)}</b><span>${esc(g.album)} • ${g.tipe}</span></figcaption>${iconBtn('ag.del', g.id, 'trash', 'Hapus ' + esc(g.judul), 'dng glass')}</figure>`).join('') || empty('Galeri masih kosong', 'image')}</div><p class="muted s">Unggah video belum tersedia di cangkang ini; butuh Supabase Storage. Foto disimpan di browser dan diperkecil otomatis.</p>`,
});
actions['ag.add'] = () => formDialog({ title: 'Unggah Foto', submit: 'Simpan', fields: [{ name: 'judul', label: 'Judul', required: true }, { name: 'foto', label: 'Berkas foto', type: 'image', required: true }, { name: 'album', label: 'Album', required: true }, { name: 'tanggal', label: 'Tanggal', type: 'date', required: true }], values: { tanggal: today() }, onSubmit: (v) => { Store.add('gallery', { ...v, tipe: 'foto', scene: 'hall', v: 0 }); toast('Foto ditambahkan.', 'ok'); render(); } });
actions['ag.del'] = async (el) => { if (await confirmBox('Hapus item galeri ini?', 'Hapus')) { Store.del('gallery', el.dataset.id); toast('Item dihapus.'); render(); } };

// ---------- Pengumuman ----------
route('/admin/pengumuman', {
  ...A, nav: 'info', heading: 'Kelola Pengumuman', title: 'Kelola Pengumuman',
  render: () => `${head('Kelola Pengumuman', `<button class="btn sm" data-act="an.add">${ic('plus', 16)} Tambah</button>`)}<div class="rows">${[...Store.all('announcements')].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).map((n) => `<div class="li flat"><img class="th sq" src="${n.foto || scene(n.scene, 1)}" alt=""><div class="li-b"><a href="#/pengumuman/${n.id}"><b>${esc(n.judul)}</b></a><span class="mt">${fTglS(n.tanggal)}</span>${n.penting ? chip('Penting', 'warn') : ''}</div><div class="acts">${iconBtn('an.edit', n.id, 'edit', 'Ubah')}${iconBtn('an.del', n.id, 'trash', 'Hapus', 'dng')}</div></div>`).join('') || empty('Belum ada pengumuman', 'megaphone')}</div>`,
});
const anFields = [{ name: 'judul', label: 'Judul', required: true }, { name: 'isi', label: 'Isi pengumuman', type: 'textarea', required: true }, { name: 'tanggal', label: 'Tanggal', type: 'date', required: true }, { name: 'penting', label: 'Tandai penting', type: 'toggle' }, { name: 'scene', label: 'Ilustrasi bawaan', type: 'select', options: SCENE_KEYS }, { name: 'foto', label: 'Foto (opsional)', type: 'image' }];
actions['an.add'] = () => formDialog({ title: 'Tambah Pengumuman', fields: anFields, values: { tanggal: today(), scene: 'hall' }, onSubmit: (v) => { Store.add('announcements', v); toast('Pengumuman diterbitkan.', 'ok'); render(); } });
actions['an.edit'] = (el) => { const n = Store.get('announcements', el.dataset.id); formDialog({ title: 'Ubah Pengumuman', fields: anFields, values: n, onSubmit: (v) => { Store.patch('announcements', n.id, v); toast('Pengumuman disimpan.', 'ok'); render(); } }); };
actions['an.del'] = async (el) => { if (await confirmBox('Hapus pengumuman ini?', 'Hapus')) { Store.del('announcements', el.dataset.id); toast('Pengumuman dihapus.'); render(); } };

// ---------- Laporan ----------
const REPORTS = {
  anggota: ['Rekap Anggota', 'users', () => ({ cols: ['Nama', 'Bidang', 'Peran', 'Status', 'Bergabung'], rows: Store.all('members').map((m) => [m.nama, m.bidang, ROLE_LABEL[m.role], m.status, m.bergabung || '-']) })],
  kegiatan: ['Rekap Kegiatan', 'calendar', () => ({ cols: ['Event', 'Tanggal', 'Lokasi', 'Status', 'Hadir'], rows: [...Store.all('events')].sort((a, b) => a.mulai.localeCompare(b.mulai)).map((e) => { const s = Store.all('sessions').filter((x) => x.eventId === e.id); return [e.judul, fTglS(e.mulai), e.lokasi, e.publish ? evStatus(e) : 'Draft', s.length ? s.reduce((n, x) => n + sesiHadir(x.id).length, 0) : '-']; }) })],
  kehadiran: ['Rekap Kehadiran', 'checkc', () => ({ cols: ['Nama', 'Bidang', 'Hadir', 'Sesi selesai', 'Persentase'], rows: activeMembers().map((m) => { const c = Store.all('sessions').filter((s) => s.status === 'ditutup'); const h = c.filter((s) => Store.all('attendance').some((a) => a.sesiId === s.id && a.memberId === m.id && a.status === 'hadir')).length; return [m.nama, m.bidang, h, c.length, kehadiranPct(m.id) + '%']; }) })],
  kas: ['Rekap Kas', 'wallet', () => ({ cols: ['Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Jumlah'], rows: [...Store.all('cash')].sort((a, b) => a.tanggal.localeCompare(b.tanggal)).map((c) => [fTglS(c.tanggal), c.tipe === 'masuk' ? 'Masuk' : 'Keluar', c.kategori, c.ket, (c.tipe === 'masuk' ? '' : '-') + rp(c.jumlah)]).concat([['', '', '', 'Saldo akhir', rp(saldo())]]) })],
};
route('/admin/laporan', {
  ...A, nav: 'laporan', heading: 'Laporan', title: 'Laporan',
  render: () => `${head('Laporan')}<div class="rows">${Object.entries(REPORTS).map(([k, [t, i]]) => `<a class="li" href="#/admin/laporan/${k}"><span class="ni">${ic(i, 20)}</span><div class="li-b"><b>${t}</b></div>${ic('chevR', 18, 'chev')}</a>`).join('')}</div><p class="muted s">Buka laporan untuk melihat pratinjau, lalu ekspor ke PDF (lewat dialog cetak browser) atau CSV.</p>`,
});
route('/admin/laporan/:k', {
  ...A, nav: 'laporan', heading: 'Laporan', title: 'Laporan',
  render(ctx) {
    const r = REPORTS[ctx.params.k]; if (!r) return empty('Laporan tidak ditemukan', 'file');
    const d = r[2]();
    return `<div class="no-print"><a class="back-l" href="#/admin/laporan">${ic('back', 16)} Semua laporan</a>${head(r[0], `<button class="btn sm" data-act="rp.pdf">${ic('download', 16)} Export PDF</button><button class="btn sm ghost" data-act="rp.csv" data-k="${ctx.params.k}">${ic('file', 16)} CSV</button>`)}</div>
    <div class="print-area"><div class="print-h"><b>${esc(Store.settings().org.nama)} ${esc(Store.settings().org.rtrw)}</b><span>${r[0]} • dicetak ${fTglS(new Date())}</span></div><div class="table-wrap"><table class="tbl"><thead><tr>${d.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${d.rows.map((x) => `<tr>${x.map((c, i) => `<td data-label="${esc(d.cols[i])}">${esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${d.cols.length}">Tidak ada data</td></tr>`}</tbody></table></div></div>`;
  },
});
actions['rp.pdf'] = () => { toast('Di dialog cetak, pilih "Simpan sebagai PDF".'); setTimeout(() => window.print(), 400); };
actions['rp.csv'] = (el) => { const d = REPORTS[el.dataset.k][2](); download(`laporan-${el.dataset.k}.csv`, [d.cols, ...d.rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv'); };

// ---------- Pengaturan ----------
const SET = [['info', 'file', 'Informasi RT'], ['notif', 'bell', 'Notifikasi'], ['keamanan', 'lock', 'Keamanan'], ['backup', 'download', 'Backup Data'], ['tentang', 'info', 'Tentang Aplikasi']];
const setMenu = () => [...SET, ...(Auth.level >= 3 ? [['peran', 'shield', 'Peran & Akses (Super Admin)']] : [])];
route('/admin/pengaturan', {
  ...A, nav: 'set', heading: 'Pengaturan', title: 'Pengaturan',
  render: () => `${head('Pengaturan')}<div class="rows">${setMenu().map(([k, i, l]) => `<a class="li" href="#/admin/pengaturan/${k}"><span class="ni">${ic(i, 20)}</span><div class="li-b"><b>${l}</b></div>${ic('chevR', 18, 'chev')}</a>`).join('')}</div>`,
});
const tog = (g, k, l, h = '') => `<label class="row-toggle card"><span>${l}${h ? `<small>${h}</small>` : ''}</span><span class="switch"><input type="checkbox" ${Store.settings()[g][k] ? 'checked' : ''} data-change="set.tog" data-g="${g}" data-k="${k}"><i></i></span></label>`;
const SEC = {
  info() { const o = Store.settings().org, f = (n, l) => `<div class="field"><label for="o_${n}">${l}</label><input id="o_${n}" name="${n}" value="${esc(o[n])}"></div>`; return `<form data-submit="set.info" class="card pad">${f('nama', 'Nama organisasi')}${f('rtrw', 'RT / RW')}${f('alamat', 'Alamat sekretariat')}${f('kontak', 'Kontak (WhatsApp)')}${f('slogan', 'Slogan')}<button class="btn">Simpan</button></form>`; },
  notif() { return `${tog('notif', 'pengumuman', 'Pengumuman baru')}${tog('notif', 'sesi', 'Sesi absen dibuka')}${tog('notif', 'pinjam', 'Pengajuan peminjaman baru')}${tog('notif', 'pendaftaran', 'Pendaftaran anggota baru')}<p class="note">${ic('info', 18)}<span>Preferensi tersimpan, tetapi pengiriman notifikasi push butuh backend (Supabase Edge Function + Web Push) yang belum dibuat.</span></p>`; },
  keamanan() { const k = Store.settings().keamanan; return `${tog('keamanan', 'wajibWajah', 'Wajib 3 sampel wajah saat mendaftar')}${tog('keamanan', 'wajibLiveness', 'Wajib liveness (berkedip) saat absen', 'Pemeriksaan dasar, bukan anti-spoofing penuh')}<div class="card pad"><div class="field"><label for="th">Ambang kecocokan wajah (0,30 - 0,60)</label><input id="th" type="number" step="0.01" min="0.3" max="0.6" value="${k.threshold}" data-change="set.th"><small>Makin kecil makin ketat. Bawaan 0,50.</small></div><button class="btn ghost" data-act="set.model">${ic('scan', 18)} Cek model face-api.js</button></div>`; },
  backup() { return `<div class="card pad stackg"><button class="btn" data-act="set.export">${ic('download', 18)} Ekspor semua data (JSON)</button><label class="btn ghost">${ic('upload', 18)} Impor dari JSON<input type="file" accept="application/json" hidden data-change="set.import"></label><button class="btn ghost danger-t" data-act="set.reset">${ic('refresh', 18)} Reset ke data contoh</button><p class="muted s">Backup ini hanya menyalin data yang tersimpan di browser ini. Template wajah ikut terekspor; simpan berkas dengan aman.</p></div>`; },
  tentang() {
    const row = (a, b) => `<div class="kv plain"><span>${a}</span><b>${b}</b></div>`;
    return `<div class="card">${row('Versi', esc(CONFIG.VERSION))}${row('Sumber data', hasBackend ? 'Supabase (belum diuji penuh)' : 'Mode demo (browser ini)')}${row('Supabase', hasBackend ? 'Kredensial terisi' : 'Belum dikonfigurasi')}${row('Pengenalan wajah', 'face-api.js, butuh folder models/')}${row('PWA', 'serviceWorker' in navigator ? 'Didukung browser ini' : 'Tidak didukung')}</div><p class="note">${ic('info', 18)}<span>Ini cangkang UI. Fitur yang butuh backend (login nyata, sinkron antar-perangkat, penyimpanan berkas, push) baru aktif setelah Supabase dihubungkan dan skema di folder supabase/ dijalankan.</span></p>`;
  },
  peran() {
    if (Auth.level < 3) return empty('Hanya Super Admin yang dapat membuka bagian ini', 'lock');
    const M = [['Lihat halaman publik', 1, 1, 1, 1], ['Absen, kas, pinjam inventaris', 0, 1, 1, 1], ['Kelola anggota, event, absensi, kas, inventaris, konten', 0, 0, 1, 1], ['Laporan dan ekspor', 0, 0, 1, 1], ['Ubah peran akses dan pengaturan sistem', 0, 0, 0, 1]];
    return `<div class="table-wrap"><table class="tbl"><thead><tr><th>Hak akses</th><th>Publik</th><th>Anggota</th><th>Admin</th><th>Super</th></tr></thead><tbody>${M.map(([t, ...v]) => `<tr><td data-label="Hak akses">${t}</td>${v.map((x, i) => `<td data-label="${['Publik', 'Anggota', 'Admin', 'Super'][i]}">${x ? ic('check', 16) : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><h3 class="h-s">Peran akun</h3><div class="rows">${activeMembers().map((m) => `<div class="li flat">${avatarOf(m, 36)}<div class="li-b"><b>${esc(m.nama)}</b><span class="mt">${esc(m.bidang)}</span></div><select data-change="set.role" data-id="${m.id}" aria-label="Peran ${esc(m.nama)}">${Object.entries(ROLE_LABEL).map(([k, l]) => `<option value="${k}" ${m.role === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`).join('')}</div><p class="muted s">Di mode Supabase, peran harus ditegakkan oleh kebijakan RLS di database, bukan hanya di tampilan ini.</p>`;
  },
};
route('/admin/pengaturan/:s', {
  ...A, nav: 'set', heading: 'Pengaturan', title: 'Pengaturan',
  render(ctx) { const s = ctx.params.s, m = setMenu().find((x) => x[0] === s); if (!m) return empty('Menu pengaturan tidak ditemukan', 'settings'); return `<a class="back-l" href="#/admin/pengaturan">${ic('back', 16)} Pengaturan</a>${head(m[2])}${SEC[s]()}`; },
});
actions['set.info'] = (f) => { Store.setSettings('org', Object.fromEntries(new FormData(f))); toast('Informasi RT disimpan.', 'ok'); };
actions['set.tog'] = (el) => { Store.setSettings(el.dataset.g, { [el.dataset.k]: el.checked }); toast('Pengaturan disimpan.', 'ok'); };
actions['set.th'] = (el) => { const v = Number(el.value); if (!(v >= 0.3 && v <= 0.6)) { toast('Ambang harus antara 0,30 dan 0,60.', 'err'); el.value = Store.settings().keamanan.threshold; return; } Store.setSettings('keamanan', { threshold: v }); toast('Ambang disimpan.', 'ok'); };
actions['set.model'] = async () => { toast('Memeriksa model...'); const r = await loadModels(); toast(r.ok ? 'Model wajah termuat. Verifikasi wajah dapat dipakai.' : r.reason, r.ok ? 'ok' : 'err'); };
actions['set.export'] = () => download(`karang-taruna-backup-${today()}.json`, Store.exportJSON(), 'application/json');
actions['set.import'] = async (el) => { const f = el.files[0]; if (!f) return; try { Store.importJSON(await f.text()); toast('Data berhasil diimpor.', 'ok'); render(); } catch (e) { toast('Impor gagal: ' + e.message, 'err'); } };
actions['set.reset'] = async () => { if (await confirmBox('Semua perubahan lokal akan hilang dan diganti data contoh. Lanjutkan?', 'Reset')) { Store.reset(); toast('Data contoh dipulihkan.', 'ok'); render(); } };
actions['set.role'] = (el) => { if (el.dataset.id === Auth.user.id && el.value !== 'superadmin') { toast('Anda tidak bisa menurunkan peran akun sendiri.', 'err'); render(); return; } Store.patch('members', el.dataset.id, { role: el.value }); toast('Peran diperbarui.', 'ok'); };
