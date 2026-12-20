import { Store } from './store.js';
import { sb, hasBackend } from './supabase.js';

export const LV = { publik: 0, anggota: 1, admin: 2, superadmin: 3 };
export const ROLE_LABEL = { anggota: 'Anggota', admin: 'Admin', superadmin: 'Super Admin' };
const KEY = 'kt_session';
let sess = null;
try { sess = JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY)); } catch { /* sesi rusak diabaikan */ }

const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const setSess = (id, remember = true) => {
  sess = id ? { id } : null;
  localStorage.removeItem(KEY); sessionStorage.removeItem(KEY);
  if (id) (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(sess));
};

export const DEMO_PASSWORD = 'demo1234';
export const DEMO_ACCOUNTS = [['raka', 'Anggota'], ['andi', 'Admin'], ['hendra', 'Super Admin']];

export const Auth = {
  get user() { return sess ? Store.get('members', sess.id) || null : null; },
  get level() { const u = this.user; return u ? LV[u.role] || 0 : 0; },
  can: (min) => Auth.level >= LV[min],

  async restore() {
    if (!sb) return;
    const { data } = await sb.auth.getSession();
    const em = data?.session?.user?.email;
    const m = em && Store.all('members').find((x) => x.email === em && x.status === 'aktif');
    if (m) setSess(m.id);
  },
  async login(id, pw, remember = true) {
    id = id.trim().toLowerCase();
    if (sb) {
      const { error } = await sb.auth.signInWithPassword({ email: id, password: pw });
      if (error) throw new Error('Email atau password salah.');
      const m = Store.all('members').find((x) => x.email?.toLowerCase() === id);
      if (!m) throw new Error('Akun belum terhubung ke data anggota. Hubungi pengurus.');
      if (m.status !== 'aktif') throw new Error('Akun belum aktif atau menunggu verifikasi pengurus.');
      setSess(m.id, remember); return m;
    }
    const m = Store.all('members').find((x) => x.username === id || x.email?.toLowerCase() === id);
    const okDemo = m && !m.pwHash && pw === DEMO_PASSWORD;
    const okOwn = m && m.pwHash && (await sha(pw)) === m.pwHash;
    if (!okDemo && !okOwn) throw new Error('Username/email atau password salah.');
    if (m.status === 'menunggu') throw new Error('Pendaftaran Anda masih menunggu verifikasi pengurus.');
    if (m.status !== 'aktif') throw new Error('Akun tidak aktif. Hubungi pengurus.');
    setSess(m.id, remember); return m;
  },
  async google() {
    if (!sb) throw new Error('Login Google butuh Supabase yang terhubung. Saat ini aplikasi berjalan dalam mode demo.');
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
    if (error) throw error;
  },
  async register(f) {
    if (Store.all('members').some((m) => m.username === f.username || m.email === f.email)) throw new Error('Username atau email sudah terdaftar.');
    if (sb) { const { error } = await sb.auth.signUp({ email: f.email, password: f.password }); if (error) throw error; }
    const { password, ...rest } = f;
    return Store.add('members', { ...rest, role: 'anggota', status: 'menunggu', alamat: 'RT 03 / RW 09', bergabung: new Date().toISOString().slice(0, 10), pwHash: sb ? '' : await sha(password) });
  },
  async resetPassword(email) {
    if (!sb) throw new Error('Reset password butuh Supabase yang terhubung (mode demo tidak mengirim email).');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) throw error;
  },
  async logout() { if (sb) await sb.auth.signOut(); setSess(null); },
  backend: hasBackend,
};
