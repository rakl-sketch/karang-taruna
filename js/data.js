// Data contoh (fiktif) untuk mode demo. Tanggal event dibuat relatif terhadap hari ini agar semua status terisi.
const p = (n) => String(n).padStart(2, '0');
const L = (d) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
const D = (n, hm) => { const d = new Date(); d.setDate(d.getDate() + n); const [h, m] = hm.split(':'); d.setHours(+h, +m, 0, 0); return L(d); };
const H = (n) => { const d = new Date(Date.now() + n * 36e5); d.setMinutes(0, 0, 0); return L(d); };
function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const BIDANG = ['Sekretaris', 'Bendahara', 'Humas', 'Olahraga', 'Seni & Budaya', 'Lingkungan', 'Kewirausahaan', 'Anggota'];

export function seed() {
  const named = [
    ['Raka Pratama', 'raka', 'Sekretaris', 'anggota'], ['Andi Pratama', 'andi', 'Ketua', 'admin'],
    ['Dewi Lestari', 'dewi', 'Bendahara', 'admin'], ['Hendra Wijaya', 'hendra', 'Pembina', 'superadmin'],
    ['Nadia Putri', 'nadia', 'Wakil Ketua', 'anggota'], ['Fajar Ramadhan', 'fajar', 'Humas', 'anggota'],
    ['Yoga Prasetyo', 'yoga', 'Olahraga', 'anggota'], ['Intan Permata', 'intan', 'Seni & Budaya', 'anggota'],
    ['Dimas Anggara', 'dimas', 'Lingkungan', 'anggota'], ['Galang Saputra', 'galang', 'Anggota', 'anggota'],
    ['Shofian', 'shofian', 'Anggota', 'anggota'],
  ];
  const first = ['Rizky', 'Siti', 'Budi', 'Citra', 'Eko', 'Putri', 'Bayu', 'Laras', 'Agus', 'Maya', 'Rafi', 'Tika', 'Wahyu', 'Nisa', 'Arif', 'Salsa', 'Hafiz', 'Rina', 'Joko', 'Alya', 'Teguh', 'Mira', 'Fikri', 'Dian'];
  const last = ['Maulana', 'Aisyah', 'Santoso', 'Maharani', 'Setiawan', 'Kusuma', 'Nugroho', 'Rahayu', 'Hidayat', 'Wulandari', 'Firmansyah', 'Safitri'];
  const bid = ['Anggota', 'Olahraga', 'Humas', 'Seni & Budaya', 'Lingkungan', 'Kewirausahaan', 'Anggota'];
  const members = named.map(([nama, username, bidang, role], i) => ({ id: 'm' + (i + 1), nama, username, email: `${username}@contoh.id`, hp: '', alamat: 'RT 03 / RW 09', bidang, role, status: 'aktif', wajah: 'demo', faceTemplates: [], foto: '', bergabung: '2025-0' + ((i % 9) + 1) + '-10' }));
  for (let i = 0; members.length < 48; i++) {
    const nama = `${first[i % 24]} ${last[(i * 5 + (i % 7)) % 12]}`, username = nama.toLowerCase().replace(/\s+/g, '.');
    members.push({ id: 'm' + (members.length + 1), nama, username, email: `${username}@contoh.id`, hp: '', alamat: 'RT 03 / RW 09', bidang: bid[i % 7], role: 'anggota', status: 'aktif', wajah: 'demo', faceTemplates: [], foto: '', bergabung: '2026-0' + ((i % 9) + 1) + '-15' });
  }
  [['Tegar Wicaksono', 'Olahraga'], ['Anisa Rahmawati', 'Humas'], ['Bagas Pramudya', 'Anggota']].forEach(([nama, bidang]) => {
    const username = nama.toLowerCase().replace(/\s+/g, '.');
    members.push({ id: 'm' + (members.length + 1), nama, username, email: `${username}@contoh.id`, hp: '', alamat: 'RT 03 / RW 09', bidang, role: 'anggota', status: 'menunggu', wajah: 'foto-saja', faceTemplates: [], foto: '', bergabung: D(-2, '10:00').slice(0, 10) });
  });
  members.push({ id: 'm' + (members.length + 1), nama: 'Lukman Hakim', username: 'lukman', email: 'lukman@contoh.id', hp: '', alamat: 'RT 03 / RW 09', bidang: 'Anggota', role: 'anggota', status: 'nonaktif', wajah: 'demo', faceTemplates: [], foto: '', bergabung: '2025-03-12' });

  const lorem = {
    rapat: 'Evaluasi program kerja tahun berjalan, laporan kas, dan penyusunan rencana kegiatan tahun depan. Anggota diminta membawa catatan usulan.',
    kerja: 'Membersihkan selokan dan memangkas ranting di sepanjang jalan lingkungan RT 03. Bawa sarung tangan dan alat kebersihan masing-masing.',
  };
  const events = [
    { id: 'e1', judul: 'Rapat Evaluasi Akhir Tahun', mulai: D(3, '19:00'), selesai: D(3, '21:00'), lokasi: 'Balai RT 03 / RW 09', deskripsi: lorem.rapat, scene: 'hall', absenVermuk: true, publish: true, rsvp: ['m2'] },
    { id: 'e2', judul: 'Kerja Bakti Lingkungan', mulai: D(6, '07:00'), selesai: D(6, '10:00'), lokasi: 'RT 03', deskripsi: lorem.kerja, scene: 'work', absenVermuk: true, publish: true, rsvp: [] },
    { id: 'e3', judul: 'Turnamen Futsal Antar-RT', mulai: D(21, '08:00'), selesai: D(21, '17:00'), lokasi: 'Lapangan Futsal RW 09', deskripsi: 'Pendaftaran tim dibuka lewat bidang Olahraga. Satu tim maksimal 8 pemain, warga RT 03 boleh menonton.', scene: 'sport', absenVermuk: false, publish: true, rsvp: [] },
    { id: 'e4', judul: 'Bazar Murah Warga', mulai: H(-2), selesai: H(4), lokasi: 'Halaman Balai RT', deskripsi: 'Lapak UMKM warga: sembako murah, jajanan, dan pakaian layak pakai. Hasil sewa lapak masuk kas.', scene: 'bazar', absenVermuk: true, publish: true, rsvp: ['m1', 'm3'] },
    { id: 'e5', judul: 'Rapat Lomba 17 Agustus', mulai: '2026-08-16T19:00', selesai: '2026-08-16T21:00', lokasi: 'Balai RT 03 / RW 09', deskripsi: 'Pembahasan persiapan lomba 17 Agustus tingkat RT.', scene: 'flag', absenVermuk: true, publish: true, rsvp: [] },
    { id: 'e6', judul: 'Lomba 17 Agustus Tingkat RT', mulai: '2026-08-17T07:00', selesai: '2026-08-17T13:00', lokasi: 'Lapangan RW 09', deskripsi: 'Upacara kecil, lomba anak-anak, dan tarik tambang.', scene: 'crowd', absenVermuk: true, publish: true, rsvp: [] },
    { id: 'e7', judul: 'Donor Darah Warga', mulai: '2026-10-11T08:00', selesai: '2026-10-11T12:00', lokasi: 'Balai RT 03 / RW 09', deskripsi: 'Kerja sama dengan PMI setempat.', scene: 'hall', absenVermuk: true, publish: true, rsvp: [] },
    { id: 'e8', judul: 'Rapat Bulanan November', mulai: '2026-11-14T19:00', selesai: '2026-11-14T21:00', lokasi: 'Balai RT 03 / RW 09', deskripsi: 'Rapat rutin bulanan pengurus dan anggota.', scene: 'hall', absenVermuk: true, publish: true, rsvp: [] },
    { id: 'e9', judul: 'Kerja Bakti Akhir November', mulai: '2026-11-22T07:00', selesai: '2026-11-22T10:00', lokasi: 'RT 03', deskripsi: 'Pembersihan saluran air menjelang musim hujan.', scene: 'work', absenVermuk: true, publish: true, rsvp: [] },
    { id: 'e10', judul: 'Pelatihan Media Sosial Pemuda', mulai: D(30, '13:00'), selesai: D(30, '16:00'), lokasi: 'Balai RT 03 / RW 09', deskripsi: 'Masih disusun pengurus (draft).', scene: 'crowd', absenVermuk: false, publish: false, rsvp: [] },
  ];
  const sessions = [
    { id: 's1', eventId: 'e4', nama: 'Sesi Bazar (siang)', mulai: H(-2), selesai: H(4), status: 'dibuka' },
    { id: 's2', eventId: 'e1', nama: 'Rapat Evaluasi Akhir Tahun', mulai: D(3, '19:00'), selesai: D(3, '21:00'), status: 'terjadwal' },
    { id: 's3', eventId: 'e5', nama: 'Rapat Lomba 17 Agustus', mulai: '2026-08-16T19:00', selesai: '2026-08-16T21:00', status: 'ditutup' },
    { id: 's4', eventId: 'e6', nama: 'Lomba 17 Agustus', mulai: '2026-08-17T07:00', selesai: '2026-08-17T13:00', status: 'ditutup' },
    { id: 's5', eventId: 'e7', nama: 'Donor Darah Warga', mulai: '2026-10-11T08:00', selesai: '2026-10-11T12:00', status: 'ditutup' },
    { id: 's6', eventId: 'e8', nama: 'Rapat Bulanan November', mulai: '2026-11-14T19:00', selesai: '2026-11-14T21:00', status: 'ditutup' },
    { id: 's7', eventId: 'e9', nama: 'Kerja Bakti Akhir November', mulai: '2026-11-22T07:00', selesai: '2026-11-22T10:00', status: 'ditutup' },
  ];
  const r = rng(2026), attendance = [], act = members.filter((m) => m.status === 'aktif');
  sessions.filter((s) => s.status === 'ditutup').forEach((s, si) => act.forEach((m, mi) => {
    const hadir = m.id === 'm1' ? si !== 2 : r() < 0.87;
    attendance.push({ id: `a_${s.id}_${m.id}`, sesiId: s.id, memberId: m.id, status: hadir ? 'hadir' : (r() < 0.5 ? 'izin' : 'tidak'), waktu: s.mulai, metode: 'wajah' });
  }));
  act.slice(1, 15).forEach((m) => attendance.push({ id: `a_s1_${m.id}`, sesiId: 's1', memberId: m.id, status: 'hadir', waktu: H(-1), metode: 'wajah' }));

  const officers = [
    ['m2', 'Ketua', 'Memimpin arah kegiatan dan mewakili Karang Taruna di forum RT/RW.', ['Kegiatan kepemudaan rutin', 'Kerja sama dengan pengurus RT', 'Pembinaan anggota baru']],
    ['m5', 'Wakil Ketua', 'Mendampingi ketua dan mengoordinasikan para koordinator bidang.', ['Koordinasi antarbidang', 'Penjadwalan kegiatan']],
    ['m1', 'Sekretaris', 'Mengelola surat, notulen rapat, dan arsip kegiatan.', ['Notulen dan arsip', 'Administrasi keanggotaan']],
    ['m3', 'Bendahara', 'Mencatat dan melaporkan kas Karang Taruna secara terbuka.', ['Pembukuan kas', 'Laporan bulanan']],
    ['m6', 'Koordinator Humas', 'Mengelola informasi, pengumuman, dan dokumentasi kegiatan.', ['Pengumuman warga', 'Dokumentasi foto dan video']],
    ['m7', 'Koordinator Olahraga', 'Menyusun pertandingan dan latihan rutin pemuda RT 03.', ['Turnamen futsal', 'Senam pagi bulanan']],
    ['m8', 'Koordinator Seni & Budaya', 'Menyiapkan acara seni dan peringatan hari besar.', ['Pentas seni', 'Lomba 17 Agustus']],
    ['m9', 'Koordinator Lingkungan', 'Menggerakkan kerja bakti dan pengelolaan sampah RT.', ['Kerja bakti rutin', 'Bank sampah RT']],
  ].map(([memberId, jabatan, bio, fokus], i) => ({ id: 'o' + (i + 1), memberId, jabatan, bio, fokus, periode: '2025 - 2028', urut: i + 1 }));

  const announcements = [
    { id: 'n1', judul: 'Iuran Bulanan Desember', isi: 'Iuran anggota bulan Desember dibayarkan ke bendahara paling lambat tanggal 20. Pembayaran tunai atau transfer, bukti dikirim ke bendahara.', tanggal: D(-1, '09:00').slice(0, 10), penting: true, scene: 'hall' },
    { id: 'n2', judul: 'Jadwal Rapat Pengurus', isi: 'Rapat pengurus diadakan dua pekan sekali, hari Kamis pukul 19.30 di Balai RT. Agenda dibagikan lewat grup pengurus.', tanggal: D(-4, '09:00').slice(0, 10), penting: false, scene: 'crowd' },
    { id: 'n3', judul: 'Kerja Bakti Sabtu Pagi', isi: 'Seluruh anggota diminta hadir pukul 07.00. Peralatan kebersihan dipinjam dari inventaris, ajukan lewat aplikasi.', tanggal: D(-6, '09:00').slice(0, 10), penting: false, scene: 'work' },
    { id: 'n4', judul: 'Peringatan HUT RI', isi: 'Terima kasih atas partisipasi seluruh warga dalam rangkaian lomba tingkat RT.', tanggal: '2026-08-18', penting: false, scene: 'flag' },
    { id: 'n5', judul: 'Libur Kegiatan 17 Agustus', isi: 'Kegiatan rutin Karang Taruna diliburkan pada 17 Agustus. Kegiatan berlanjut sesuai jadwal pekan berikutnya.', tanggal: '2026-08-14', penting: false, scene: 'flag' },
  ];
  const gallery = [
    ['Upacara kecil 17 Agustus', 'foto', 'flag', 0, 'Lomba 17 Agustus', '2026-08-17'], ['Tarik tambang', 'foto', 'crowd', 1, 'Lomba 17 Agustus', '2026-08-17'],
    ['Rapat persiapan lomba', 'foto', 'hall', 2, 'Rapat', '2026-08-16'], ['Donor darah', 'foto', 'hall', 3, 'Donor Darah', '2026-10-11'],
    ['Kerja bakti November', 'foto', 'work', 0, 'Kerja Bakti', '2026-11-22'], ['Warga berkumpul', 'foto', 'crowd', 2, 'Lomba 17 Agustus', '2026-08-17'],
    ['Latihan futsal', 'foto', 'sport', 1, 'Olahraga', '2026-09-05'], ['Bazar akhir pekan', 'foto', 'bazar', 0, 'Bazar', '2026-09-20'],
    ['Bendera di lapangan', 'foto', 'flag', 3, 'Lomba 17 Agustus', '2026-08-17'], ['Selokan bersih', 'foto', 'work', 2, 'Kerja Bakti', '2026-11-22'],
    ['Cuplikan lomba (contoh)', 'video', 'crowd', 0, 'Lomba 17 Agustus', '2026-08-17'], ['Kerja bakti (contoh)', 'video', 'work', 1, 'Kerja Bakti', '2026-11-22'],
  ].map(([judul, tipe, sc, v, album, tanggal], i) => ({ id: 'g' + (i + 1), judul, tipe, scene: sc, v, album, tanggal, foto: '' }));

  const cash = [
    { id: 'c1', tipe: 'masuk', jumlah: 1500000, tanggal: '2026-09-01', kategori: 'Saldo awal', ket: 'Saldo awal periode' },
    { id: 'c2', tipe: 'masuk', jumlah: 800000, tanggal: '2026-10-31', kategori: 'Iuran', ket: 'Iuran anggota Oktober' },
    { id: 'c3', tipe: 'keluar', jumlah: 250000, tanggal: '2026-11-14', kategori: 'Operasional', ket: 'Konsumsi rapat bulanan' },
    { id: 'c4', tipe: 'masuk', jumlah: 500000, tanggal: '2026-11-22', kategori: 'Donasi', ket: 'Donasi warga untuk kerja bakti' },
    { id: 'c5', tipe: 'keluar', jumlah: 100000, tanggal: '2026-12-01', kategori: 'Operasional', ket: 'Cetak spanduk acara' },
    { id: 'c6', tipe: 'masuk', jumlah: 300000, tanggal: '2026-12-05', kategori: 'Iuran', ket: 'Iuran anggota Desember (sebagian)' },
  ];
  const items = [
    { id: 'i1', nama: 'Proyektor', stok: 1, satuan: 'unit', kondisi: 'Baik', lokasi: 'Lemari sekretariat', ikon: 'proyektor' },
    { id: 'i2', nama: 'Sound System', stok: 1, satuan: 'set', kondisi: 'Baik', lokasi: 'Gudang Balai RT', ikon: 'sound' },
    { id: 'i3', nama: 'Tenda Lipat', stok: 2, satuan: 'unit', kondisi: 'Baik', lokasi: 'Gudang Balai RT', ikon: 'tenda' },
    { id: 'i4', nama: 'Kursi Lipat', stok: 40, satuan: 'buah', kondisi: 'Baik', lokasi: 'Gudang Balai RT', ikon: 'kursi' },
    { id: 'i5', nama: 'Meja Lipat', stok: 6, satuan: 'buah', kondisi: 'Perlu Perbaikan', lokasi: 'Gudang Balai RT', ikon: 'meja' },
  ];
  const loans = [
    { id: 'l1', itemId: 'i3', memberId: 'm1', jumlah: 1, mulai: D(2, '08:00').slice(0, 10), selesai: D(3, '08:00').slice(0, 10), keperluan: 'Rapat Evaluasi Akhir Tahun', catatan: '', status: 'disetujui', dibuat: D(-1, '10:00') },
    { id: 'l2', itemId: 'i2', memberId: 'm10', jumlah: 1, mulai: D(6, '08:00').slice(0, 10), selesai: D(6, '20:00').slice(0, 10), keperluan: 'Kerja Bakti Lingkungan', catatan: 'Untuk musik penyemangat', status: 'menunggu', dibuat: D(0, '07:00') },
    { id: 'l3', itemId: 'i1', memberId: 'm1', jumlah: 1, mulai: '2026-08-15', selesai: '2026-08-16', keperluan: 'Acara Lomba 17 Agustus', catatan: '', status: 'dikembalikan', dibuat: '2026-08-10T09:00' },
    { id: 'l4', itemId: 'i4', memberId: 'm11', jumlah: 20, mulai: D(-1, '08:00').slice(0, 10), selesai: D(1, '08:00').slice(0, 10), keperluan: 'Bazar Murah Warga', catatan: '', status: 'dipinjam', dibuat: D(-3, '10:00') },
  ];
  return {
    members, events, sessions, attendance, announcements, gallery, officers, cash, items, loans,
    stats: [['Jul', 78], ['Agu', 82], ['Sep', 80], ['Okt', 88], ['Nov', 84], ['Des', 87]],
    settings: {
      org: { nama: 'Karang Taruna', rtrw: 'RT 03 / RW 09', alamat: 'Balai RT 03 / RW 09', kontak: '', slogan: 'Bersama Membangun Lingkungan Lebih Baik' },
      notif: { pengumuman: true, sesi: true, pinjam: true, pendaftaran: true },
      keamanan: { wajibWajah: true, wajibLiveness: true, threshold: 0.5 },
    },
  };
}
