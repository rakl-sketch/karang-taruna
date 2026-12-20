import { route, render } from '../router.js';
import { ic, googleLogo } from '../icons.js';
import { esc, actions, $, toast, confirmBox, formDialog } from '../ui.js';
import { Auth, DEMO_ACCOUNTS, DEMO_PASSWORD } from '../auth.js';
import { Store } from '../store.js';
import { BIDANG } from '../data.js';
import { logoAnim } from '../media.js';
import { reg, resetReg } from '../state.js';
import { go } from '../nav.js';

const safeNext = (n) => (n && n.startsWith('/') && !n.startsWith('//') ? n : '');

route('/login', {
  layout: 'blank', title: 'Masuk',
  render(ctx) {
    if (Auth.user) { go(Auth.level >= 2 ? '/admin' : '/app', true); return ''; }
    return `<section class="auth"><button class="icon-btn back-abs" data-act="back" data-fallback="/" aria-label="Kembali">${ic('back')}</button>
    <div class="auth-h">${logoAnim(80)}<h1>Karang Taruna<br>RT 03 / RW 09</h1><p>Masuk ke akun Anda</p></div>
    <form data-submit="auth.login" data-next="${esc(safeNext(ctx.query.next))}" novalidate>
      <div class="field ico"><span>${ic('user', 18)}</span><input name="id" placeholder="Username / Email" autocomplete="username" aria-label="Username atau email"></div>
      <div class="field ico"><span>${ic('lock', 18)}</span><input name="pw" type="password" placeholder="Password" autocomplete="current-password" aria-label="Password"><button type="button" class="eye" data-act="pw.toggle" aria-label="Tampilkan password">${ic('eye', 18)}</button></div>
      <div class="row-sp"><label class="chk"><input type="checkbox" name="ingat" checked> Ingat Saya</label><button type="button" class="link-btn flat" data-act="auth.forgot">Lupa Password?</button></div>
      <p class="form-err" role="alert" hidden></p><button class="btn block" id="loginbtn">Masuk</button>
    </form>
    <div class="or"><span>atau</span></div>
    <button class="btn ghost block g" data-act="auth.google">${googleLogo} Masuk dengan Google</button>
    <p class="foot">Belum punya akun? <a href="#/daftar">Daftar</a></p>
    ${Auth.backend ? '' : `<details class="demo"><summary>Akun demo (mode lokal)</summary><p>Password semua akun demo: <code>${DEMO_PASSWORD}</code></p><div class="row2">${DEMO_ACCOUNTS.map(([u, l]) => `<button class="btn ghost sm" data-act="auth.fill" data-u="${u}">${l}</button>`).join('')}</div></details>`}</section>`;
  },
});
// Layar sambutan singkat dengan logo; dilewati bila pengguna meminta gerak dikurangi.
function welcome(m) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  const o = document.createElement('div');
  o.className = 'welcome'; o.setAttribute('role', 'status');
  o.innerHTML = `${logoAnim(120)}<p>Selamat datang, ${esc(m.nama.split(' ')[0])}</p><small>${esc(m.bidang)}</small>`;
  document.body.appendChild(o);
  return new Promise((res) => setTimeout(() => { res(); setTimeout(() => { o.classList.add('out'); setTimeout(() => o.remove(), 280); }, 380); }, 1300));
}
actions['pw.toggle'] = (el) => { const i = el.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; el.innerHTML = ic(i.type === 'password' ? 'eye' : 'eyeoff', 18); };
actions['auth.fill'] = (el) => { const f = $('form[data-submit="auth.login"]'); f.id.value = el.dataset.u; f.pw.value = DEMO_PASSWORD; };
actions['auth.login'] = async (f) => {
  const err = f.querySelector('.form-err'), btn = $('#loginbtn'), id = f.id.value.trim(), pw = f.pw.value;
  err.hidden = true;
  if (!id || !pw) { err.textContent = 'Isi username/email dan password.'; err.hidden = false; return; }
  btn.disabled = true; btn.textContent = 'Memproses...';
  try { const m = await Auth.login(id, pw, f.ingat.checked); const nx = f.dataset.next, dest = nx && !(nx.startsWith('/admin') && m.role === 'anggota') ? nx : (m.role === 'anggota' ? '/app' : '/admin'); await welcome(m); go(dest); toast(`Selamat datang, ${m.nama.split(' ')[0]}.`, 'ok'); }
  catch (e) { err.textContent = e.message; err.hidden = false; btn.disabled = false; btn.textContent = 'Masuk'; }
};
actions['auth.google'] = async () => { try { await Auth.google(); } catch (e) { toast(e.message, 'err'); } };
actions['auth.forgot'] = () => formDialog({ title: 'Lupa Password', submit: 'Kirim Tautan', fields: [{ name: 'email', label: 'Email akun', type: 'email', required: true }], onSubmit: async (v) => { await Auth.resetPassword(v.email); toast('Tautan reset dikirim bila email terdaftar.', 'ok'); } });
actions['auth.logout'] = async () => { if (await confirmBox('Keluar dari akun ini?', 'Keluar')) { await Auth.logout(); toast('Anda sudah keluar.'); go('/'); } };

// ---------- Pendaftaran ----------
route('/daftar', {
  layout: 'blank', title: 'Pendaftaran Anggota',
  render() {
    if (reg.done) return `<section class="auth done"><div class="ok-ring">${ic('check', 44)}</div><h1>Pendaftaran terkirim</h1><p>Data Anda masuk antrean verifikasi pengurus. Anda bisa masuk setelah status akun diaktifkan.</p><a class="btn block" href="#/">Kembali ke Beranda</a></section>`;
    const wajib = Store.settings().keamanan.wajibWajah, slot = (i) => { const s = reg.samples[i]; return `<button type="button" class="slot ${s ? 'has' : ''}" data-act="reg.face" aria-label="Sampel wajah ${i + 1}">${s ? `<img src="${s.thumb}" alt="Sampel wajah ${i + 1}">` : ic('plus', 22)}</button>`; };
    const fld = (n, l, t = 'text', ph = '', ac = '') => `<div class="field"><label for="r_${n}">${l}</label><input id="r_${n}" name="${n}" type="${t}" value="${esc(reg[n])}" placeholder="${ph}" autocomplete="${ac || 'off'}" data-input="reg.f"></div>`;
    return `<section class="auth reg"><header class="topbar"><button class="icon-btn" data-act="back" data-fallback="/login" aria-label="Kembali">${ic('back')}</button><h1>Pendaftaran Anggota</h1></header>
    <p class="lead">Isi data diri dan ambil 3 sampel wajah untuk verifikasi.</p>
    <form data-submit="reg.submit" novalidate>
      ${fld('nama', 'Nama Lengkap', 'text', 'Nama sesuai KTP', 'name')}
      <div class="field"><label for="r_bidang">Bidang</label><select id="r_bidang" name="bidang" data-input="reg.f">${BIDANG.map((b) => `<option ${b === reg.bidang ? 'selected' : ''}>${b}</option>`).join('')}</select></div>
      ${fld('username', 'Username', 'text', 'huruf kecil, tanpa spasi', 'username')}${fld('email', 'Email', 'email', 'nama@email.com', 'email')}${fld('hp', 'No. HP (opsional)', 'tel', '08xx-xxxx-xxxx', 'tel')}${fld('password', 'Password', 'password', 'Minimal 8 karakter', 'new-password')}
      <div class="field"><label>Ambil 3 Foto Wajah ${wajib ? '' : '<small>(opsional)</small>'}</label><div class="slots">${[0, 1, 2].map(slot).join('')}</div><small>${reg.samples.length}/3 sampel. Ketuk kotak untuk membuka kamera.</small></div>
      <label class="chk consent"><input type="checkbox" name="consent" ${reg.consent ? 'checked' : ''} data-input="reg.f"><span>Saya menyetujui penyimpanan data wajah (biometrik) untuk keperluan Karang Taruna RT 03/RW 09. <a href="#/daftar/wajah">Baca ketentuan</a></span></label>
      <p class="form-err" role="alert" ${reg.err ? '' : 'hidden'}>${esc(reg.err)}</p><button class="btn block" id="regbtn">Daftar Sekarang</button>
    </form></section>`;
  },
});
actions['reg.f'] = (el) => { reg[el.name] = el.type === 'checkbox' ? el.checked : el.value; };
actions['reg.face'] = () => { if (!reg.consent) { go('/daftar/wajah'); return; } reg.samples = []; go('/daftar/wajah'); };
actions['reg.submit'] = async () => {
  const wajib = Store.settings().keamanan.wajibWajah; reg.err = '';
  if (reg.nama.trim().length < 3) reg.err = 'Nama lengkap minimal 3 karakter.';
  else if (!/^[a-z0-9._-]{3,}$/.test(reg.username)) reg.err = 'Username minimal 3 karakter: huruf kecil, angka, titik, strip.';
  else if (!/^\S+@\S+\.\S+$/.test(reg.email)) reg.err = 'Format email belum benar.';
  else if (reg.password.length < 8) reg.err = 'Password minimal 8 karakter.';
  else if (wajib && reg.samples.length < 3) reg.err = 'Ambil 3 sampel wajah terlebih dahulu.';
  else if (reg.samples.length && !reg.consent) reg.err = 'Persetujuan biometrik wajib dicentang bila mengirim data wajah.';
  if (reg.err) { render(); $('.form-err')?.scrollIntoView({ block: 'center' }); return; }
  const btn = $('#regbtn'); btn.disabled = true; btn.textContent = 'Mengirim...';
  try {
    const tpl = reg.samples.map((s) => s.descriptor).filter(Boolean);
    await Auth.register({ nama: reg.nama.trim(), bidang: reg.bidang, username: reg.username, email: reg.email.trim().toLowerCase(), hp: reg.hp, password: reg.password, foto: reg.samples[0]?.thumb || '', faceTemplates: tpl, wajah: tpl.length >= 3 ? 'terdaftar' : reg.samples.length ? 'foto-saja' : 'belum', consentAt: reg.consent ? new Date().toISOString() : '' });
    resetReg(); reg.done = true; render();
  } catch (e) { reg.err = e.message; render(); }
};
