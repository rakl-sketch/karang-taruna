import { seed } from './data.js';
import { sb, hasBackend } from './supabase.js';

const KEY = 'kt_db_v1';
const COLS = ['members', 'events', 'sessions', 'attendance', 'announcements', 'gallery', 'officers', 'cash', 'items', 'loans'];
let db = null;

const snake = (s) => s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
const camel = (s) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const mapKeys = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [f(k), v]));
const uid = (p) => p + Math.random().toString(36).slice(2, 9);

// Penulisan ke Supabase hanya jalan bila kredensial diisi. Belum diuji terhadap proyek Supabase nyata.
async function remote(op, col, row) {
  if (!sb) return;
  try {
    const t = sb.from(col);
    const r = op === 'insert' ? await t.insert(mapKeys(row, snake)) : op === 'update' ? await t.update(mapKeys(row, snake)).eq('id', row.id) : await t.delete().eq('id', row.id);
    if (r.error) throw r.error;
  } catch (e) {
    console.error('Sinkron Supabase gagal', e);
    document.dispatchEvent(new CustomEvent('kt:error', { detail: 'Sinkron ke Supabase gagal: ' + (e.message || e) }));
  }
}

export const Store = {
  async load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
    if (!db || !db.members) { db = hasBackend ? { ...Object.fromEntries(COLS.map((c) => [c, []])), stats: [], settings: seed().settings } : seed(); this.save(); }
    if (sb) {
      await Promise.all(COLS.map(async (c) => {
        const { data, error } = await sb.from(c).select('*');
        if (!error && data) db[c] = data.map((r) => mapKeys(r, camel));
      }));
    }
  },
  save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('Penyimpanan lokal penuh', e); document.dispatchEvent(new CustomEvent('kt:error', { detail: 'Penyimpanan browser penuh. Hapus foto lama atau reset data demo.' })); } },
  all: (c) => db[c] || [],
  get: (c, id) => (db[c] || []).find((x) => x.id === id),
  add(c, o) { o.id = o.id || uid(c[0]); db[c].push(o); this.save(); remote('insert', c, o); return o; },
  patch(c, id, p) { const o = this.get(c, id); if (!o) return null; Object.assign(o, p); this.save(); remote('update', c, o); return o; },
  del(c, id) { db[c] = db[c].filter((x) => x.id !== id); this.save(); remote('delete', c, { id }); },
  settings: () => db.settings,
  setSettings(group, p) { Object.assign(db.settings[group], p); this.save(); },
  stats: () => db.stats,
  exportJSON: () => JSON.stringify(db, null, 2),
  importJSON(txt) { const d = JSON.parse(txt); if (!d.members || !d.events) throw new Error('Berkas bukan cadangan Karang Taruna'); db = d; this.save(); },
  reset() { localStorage.removeItem(KEY); db = seed(); this.save(); },
  uid,
};

// ---- Perhitungan turunan ----
export const evStatus = (e) => { const n = Date.now(); return n < +new Date(e.mulai) ? 'Akan Datang' : n <= +new Date(e.selesai) ? 'Berlangsung' : 'Selesai'; };
export const activeMembers = () => Store.all('members').filter((m) => m.status === 'aktif');
export const saldo = () => Store.all('cash').reduce((s, c) => s + (c.tipe === 'masuk' ? c.jumlah : -c.jumlah), 0);
export const sesiHadir = (id) => Store.all('attendance').filter((a) => a.sesiId === id && a.status === 'hadir');
export const sesiOpenFor = (eventId) => Store.all('sessions').find((s) => s.eventId === eventId && s.status === 'dibuka');
export const myAtt = (memberId, sesiId) => Store.all('attendance').find((a) => a.memberId === memberId && a.sesiId === sesiId);
export function kehadiranPct(memberId) {
  const closed = Store.all('sessions').filter((s) => s.status === 'ditutup');
  if (!closed.length) return 0;
  const ok = closed.filter((s) => Store.all('attendance').some((a) => a.sesiId === s.id && a.memberId === memberId && a.status === 'hadir')).length;
  return Math.round((ok / closed.length) * 100);
}
export function kehadiranAll() {
  const closed = Store.all('sessions').filter((s) => s.status === 'ditutup'), n = activeMembers().length;
  if (!closed.length || !n) return 0;
  const h = closed.reduce((s, x) => s + sesiHadir(x.id).length, 0);
  return Math.min(100, Math.round((h / (closed.length * n)) * 100));
}
export const stokTersedia = (item) => item.stok - Store.all('loans').filter((l) => l.itemId === item.id && ['disetujui', 'dipinjam'].includes(l.status)).reduce((s, l) => s + l.jumlah, 0);
