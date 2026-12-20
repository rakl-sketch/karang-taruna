import { route, render } from '../router.js';
import { ic } from '../icons.js';
import { esc, actions, $, toast, nowLocal, fTgl, fJam } from '../ui.js';
import { Store, myAtt } from '../store.js';
import { Auth } from '../auth.js';
import { CONFIG } from '../config.js';
import { reg } from '../state.js';
import { go } from '../nav.js';
import { loadModels, startCamera, stopCamera, detect, snapshot, livenessBlink, matchTemplates } from '../face.js';
import { avatarOf } from '../media.js';

const cam = { mode: '', samples: [], models: null, ready: false, busy: false, sesi: null };
const STEPS = ['Hadap lurus ke kamera', 'Putar wajah sedikit ke kiri', 'Putar wajah sedikit ke kanan'];
const setStat = (t, k = 'warn') => { const e = $('#camstat'); if (e) { e.textContent = t; e.className = 'chip cam-chip ' + k; } };

const CONSENT = `<ul class="bul plain"><li>${ic('check', 16)}Data yang diambil: 3 foto wajah dan, bila model tersedia, template numerik wajah (128 angka) untuk mencocokkan saat absen.</li><li>${ic('check', 16)}Tujuan: hanya untuk verifikasi absensi anggota Karang Taruna RT 03/RW 09.</li><li>${ic('check', 16)}Siapa yang mengakses: pengurus berwenang. Data tidak dibagikan ke pihak lain.</li><li>${ic('check', 16)}Anda dapat meminta penghapusan data wajah kapan saja lewat pengurus atau menu Profil.</li><li>${ic('info', 16)}Mode demo menyimpan data di browser ini saja. Penyimpanan aman butuh Supabase dengan RLS (lihat README).</li></ul>`;

function camView({ title, hint, enroll }) {
  return `<section class="cam"><header class="cam-top"><button class="icon-btn" data-act="cam.back" aria-label="Kembali">${ic('back')}</button><p id="camhint">${esc(hint)}</p></header>
  <div class="cam-view"><video id="camvideo" playsinline muted aria-label="Pratinjau kamera"></video><div class="frame" aria-hidden="true"></div><span class="chip cam-chip warn" id="camstat" role="status">Menyiapkan kamera...</span></div>
  <div class="cam-bottom">${enroll ? `<div class="dots" aria-hidden="true">${[0, 1, 2].map((i) => `<i id="dot${i}"></i>`).join('')}</div><p class="step" id="camstep">${STEPS[0]}</p>` : `<p class="step" id="camstep">Tekan tombol lalu berkedip sekali</p>`}
  <button class="shutter" id="shutter" data-act="cam.shot" aria-label="${enroll ? 'Ambil sampel' : 'Verifikasi wajah'}" disabled></button>
  ${!enroll && CONFIG.ALLOW_SIMULATED_ATTENDANCE ? `<button class="link-btn" data-act="cam.sim">Catat absen simulasi (tanpa verifikasi wajah)</button>` : ''}</div></section>`;
}
async function camInit() {
  cam.ready = false; setStat('Memuat model wajah...');
  cam.models = await loadModels();
  try { await startCamera($('#camvideo')); cam.ready = true; } catch (e) { setStat(e.message, 'err'); return; }
  const en = cam.mode !== 'verify';
  if (cam.models.ok) setStat('Kamera siap, hadapkan wajah', 'ok'); else setStat(en ? 'Model wajah tidak ada: hanya foto yang disimpan' : 'Model wajah tidak ada: verifikasi tidak tersedia', 'warn');
  const b = $('#shutter'); if (b && (cam.models.ok || en)) b.disabled = false;
}
const camStop = () => { stopCamera($('#camvideo')); cam.ready = false; };

// ----- Persetujuan + ambil 3 sampel (pendaftaran dan pembaruan profil) -----
const enrollRoute = (mode, min) => ({
  layout: 'blank', title: 'Sampel Wajah', min,
  render() {
    cam.mode = mode; cam.samples = [];
    const consented = mode === 'update' || reg.consent;
    if (!consented) return `<section class="auth"><header class="topbar"><button class="icon-btn" data-act="back" data-fallback="/daftar" aria-label="Kembali">${ic('back')}</button><h1>Persetujuan Biometrik</h1></header><div class="consent-box">${CONSENT}</div><label class="chk consent"><input type="checkbox" id="cons"><span>Saya menyetujui pengambilan dan penyimpanan data wajah sesuai ketentuan di atas.</span></label><button class="btn block" data-act="cons.go">Setuju dan Mulai Ambil 3 Sampel</button></section>`;
    return camView({ title: 'Sampel wajah', hint: 'Ambil 3 sampel wajah. Pastikan cahaya cukup dan wajah tidak tertutup.', enroll: true });
  },
  mount() { if ($('#camvideo')) camInit(); },
  unmount: camStop,
});
route('/daftar/wajah', enrollRoute('register'));
route('/app/profil/wajah', enrollRoute('update', 'anggota'));
actions['cons.go'] = () => {
  if (!$('#cons').checked) { toast('Centang persetujuan terlebih dahulu.', 'err'); return; }
  reg.consent = true; render();
};
actions['cam.back'] = () => history.length > 1 ? history.back() : go('/');

actions['cam.shot'] = async () => {
  if (cam.busy || !cam.ready) return; cam.busy = true; const v = $('#camvideo'), btn = $('#shutter'); btn.disabled = true;
  try {
    if (cam.mode === 'verify') return await verify(v);
    let desc = null;
    if (cam.models.ok) { setStat('Mendeteksi wajah...'); const r = await detect(v); if (!r) { setStat('Wajah tidak terdeteksi, coba lagi', 'err'); return; } desc = Array.from(r.descriptor); }
    cam.samples.push({ thumb: snapshot(v), descriptor: desc });
    const n = cam.samples.length; $('#dot' + (n - 1))?.classList.add('on'); setStat(`Sampel ${n}/3 tersimpan`, 'ok');
    if (n < 3) { $('#camstep').textContent = STEPS[n]; return; }
    if (cam.mode === 'register') { reg.samples = cam.samples; toast(cam.models.ok ? '3 sampel wajah siap.' : '3 foto siap (tanpa template wajah).', 'ok'); go('/daftar', true); }
    else {
      const tpl = cam.samples.map((s) => s.descriptor).filter(Boolean);
      Store.patch('members', Auth.user.id, { foto: cam.samples[0].thumb, faceTemplates: tpl, wajah: tpl.length >= 3 ? 'terdaftar' : 'foto-saja', consentAt: new Date().toISOString() });
      toast(tpl.length >= 3 ? 'Data wajah diperbarui.' : 'Foto diperbarui, tapi template wajah belum terbentuk.', tpl.length >= 3 ? 'ok' : 'err'); go('/app/profil', true);
    }
  } catch (e) { console.error(e); setStat('Terjadi kesalahan saat memproses wajah', 'err'); }
  finally { cam.busy = false; if ($('#shutter')) $('#shutter').disabled = false; }
};

// ----- Absen dengan verifikasi wajah -----
route('/app/absen/:id', {
  layout: 'blank', title: 'Absen Vermuk', min: 'anggota',
  render(ctx) {
    cam.mode = 'verify'; cam.sesi = Store.get('sessions', ctx.params.id);
    const u = Auth.user, s = cam.sesi;
    if (!s || s.status !== 'dibuka') return `<section class="auth done"><div class="ok-ring warn">${ic('clock', 40)}</div><h1>Sesi absen tidak dibuka</h1><p>Sesi ini belum dibuka atau sudah ditutup oleh pengurus.</p><a class="btn block" href="#/app">Kembali</a></section>`;
    if (myAtt(u.id, s.id)) { go('/app/absen/hasil/' + s.id, true); return ''; }
    return camView({ title: 'Absen', hint: 'Arahkan wajah ke kamera dan lakukan liveness', enroll: false });
  },
  mount() { if ($('#camvideo')) camInit(); },
  unmount: camStop,
});
function record(metode, jarak = null) {
  const u = Auth.user, s = cam.sesi;
  if (!myAtt(u.id, s.id)) Store.add('attendance', { id: Store.uid('a'), sesiId: s.id, memberId: u.id, status: 'hadir', waktu: nowLocal(), metode, jarak });
  go('/app/absen/hasil/' + s.id, true);
}
async function verify(v) {
  const u = Auth.user;
  if (!cam.models.ok) { setStat('Model wajah tidak tersedia. Verifikasi tidak bisa dilakukan.', 'err'); return; }
  if (!u.faceTemplates?.length) { setStat('Template wajah Anda belum terdaftar', 'err'); $('#camstep').innerHTML = '<a href="#/app/profil/wajah">Daftarkan data wajah di Profil</a>'; return; }
  const need = Store.settings().keamanan.wajibLiveness;
  let desc;
  if (need) { const r = await livenessBlink(v, (t) => setStat(t, 'warn')); if (!r.ok) { setStat(r.reason, 'err'); return; } desc = r.descriptor; }
  else { setStat('Mencocokkan wajah...'); const r = await detect(v); if (!r) { setStat('Wajah tidak terdeteksi', 'err'); return; } desc = r.descriptor; }
  const m = matchTemplates(desc, u.faceTemplates);
  if (!m.ok) { setStat('Wajah tidak cocok dengan data Anda. Coba lagi.', 'err'); return; }
  record('wajah', Number(m.distance.toFixed(3)));
}
actions['cam.sim'] = () => { if (CONFIG.ALLOW_SIMULATED_ATTENDANCE) record('simulasi'); };

route('/app/absen/hasil/:id', {
  layout: 'blank', title: 'Hasil Absen', min: 'anggota',
  render(ctx) {
    const s = Store.get('sessions', ctx.params.id), u = Auth.user, a = s && myAtt(u.id, s.id), e = s && Store.get('events', s.eventId);
    if (!a) return `<section class="auth done"><div class="ok-ring warn">${ic('info', 40)}</div><h1>Belum ada catatan absen</h1><a class="btn block" href="#/app">Kembali</a></section>`;
    const sim = a.metode !== 'wajah';
    return `<section class="auth done"><header class="topbar"><button class="icon-btn" data-act="back" data-fallback="/app" aria-label="Kembali">${ic('back')}</button></header>
    <div class="ok-ring ${sim ? 'warn' : ''}">${ic(sim ? 'info' : 'check', 48)}</div><h1>${sim ? 'Absen Tercatat (Simulasi)' : 'Absen Berhasil!'}</h1>
    <p class="who"><b>${esc(u.nama)}</b><span>(${esc(u.bidang)})</span></p>
    ${sim ? '<p class="note warn">Wajah belum diverifikasi. Catatan ini hanya untuk menguji tampilan dan ditandai sebagai simulasi di daftar hadir.</p>' : '<p class="note ok">Wajah terverifikasi dan kedipan terdeteksi.</p>'}
    <p class="sesi">Sesi: ${esc(s.nama)}<br>${fTgl(a.waktu, { day: 'numeric', month: 'short', year: 'numeric' })} • ${fJam(a.waktu)}</p>
    <a class="btn block" href="#/app">OK</a><a class="link-btn" href="#/app/sesi/${s.id}">Lihat daftar hadir</a></section>`;
  },
});
