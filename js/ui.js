import { ic } from './icons.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
export const fTgl = (iso, o = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) => new Date(iso).toLocaleDateString('id-ID', o);
export const fTglS = (iso) => fTgl(iso, { day: 'numeric', month: 'short', year: 'numeric' });
export const fJam = (iso) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const actions = {};

let tt;
export function toast(m, type = '') {
  const el = $('#toast'); el.textContent = m; el.className = 'toast show ' + type;
  clearTimeout(tt); tt = setTimeout(() => (el.className = 'toast'), 2800);
}
const dlg = () => $('#dlg');
export function dialog(html, cls = '') { const d = dlg(); d.className = cls; d.innerHTML = html; if (!d.open) d.showModal(); return d; }
export function closeDialog() { const d = dlg(); if (d.open) d.close(); }
actions['dlg.close'] = closeDialog;

export function confirmBox(msg, ok = 'Ya, lanjut') {
  return new Promise((res) => {
    const d = dialog(`<div class="dlg-body"><p class="dlg-msg">${esc(msg)}</p></div><div class="dlg-act"><button class="btn ghost" data-r="0">Batal</button><button class="btn" data-r="1">${esc(ok)}</button></div>`, 'sm');
    d.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) { closeDialog(); res(b.dataset.r === '1'); } else if (e.target === d) { closeDialog(); res(false); } };
    d.addEventListener('close', () => res(false), { once: true });
  });
}

export function readImage(file, max = 720) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = rej; img.src = url;
  });
}

const fieldHtml = (values) => (f) => {
  const v = values[f.name] ?? f.value ?? '', id = 'f_' + f.name;
  let c;
  if (f.type === 'textarea') c = `<textarea id="${id}" name="${f.name}" rows="3" placeholder="${esc(f.placeholder || '')}">${esc(v)}</textarea>`;
  else if (f.type === 'select') c = `<select id="${id}" name="${f.name}">${f.options.map((o) => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}"${String(val) === String(v) ? ' selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
  else if (f.type === 'toggle') return `<label class="row-toggle"><span>${esc(f.label)}${f.help ? `<small>${esc(f.help)}</small>` : ''}</span><span class="switch"><input type="checkbox" name="${f.name}" ${v ? 'checked' : ''}><i></i></span></label>`;
  else if (f.type === 'image') c = `<input type="file" accept="image/*" id="${id}" name="${f.name}__file"><input type="hidden" name="${f.name}__img" data-img value="${esc(v)}"><img class="img-prev" alt="Pratinjau" ${v ? `src="${esc(v)}"` : 'hidden'}>`;
  else c = `<input id="${id}" name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}" ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.step ? `step="${f.step}"` : ''} autocomplete="off">`;
  return `<div class="field"><label for="${id}">${esc(f.label)}${f.required ? ' <b class="req">*</b>' : ''}</label>${c}${f.help ? `<small>${esc(f.help)}</small>` : ''}</div>`;
};

export function formDialog({ title, fields, values = {}, submit = 'Simpan', onSubmit }) {
  const d = dialog(`<form class="dlg-form" novalidate><div class="dlg-head"><h3>${esc(title)}</h3><button type="button" class="icon-btn" data-act="dlg.close" aria-label="Tutup">${ic('x')}</button></div><div class="dlg-body">${fields.map(fieldHtml(values)).join('')}<p class="form-err" role="alert" hidden></p></div><div class="dlg-act"><button type="button" class="btn ghost" data-act="dlg.close">Batal</button><button class="btn">${esc(submit)}</button></div></form>`);
  const form = d.querySelector('form');
  form.querySelectorAll('input[type=file]').forEach((inp) => inp.addEventListener('change', async () => {
    const f = inp.files[0]; if (!f) return;
    try { const u = await readImage(f), fl = inp.closest('.field'); fl.querySelector('[data-img]').value = u; const im = fl.querySelector('.img-prev'); im.src = u; im.hidden = false; } catch { toast('Gambar tidak bisa dibaca.', 'err'); }
  }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = {}; let bad = null;
    for (const f of fields) {
      const el = f.type === 'image' ? form.elements[f.name + '__img'] : form.elements[f.name];
      let val = f.type === 'toggle' ? el.checked : f.type === 'number' ? (el.value === '' ? null : Number(el.value)) : el.value.trim();
      if (f.required && (val === '' || val === null)) { bad = `${f.label} wajib diisi.`; break; }
      if (f.type === 'number' && val !== null && ((f.min != null && val < f.min) || (f.max != null && val > f.max))) { bad = `${f.label} harus antara ${f.min ?? '-'} dan ${f.max ?? '-'}.`; break; }
      if (f.type === 'email' && val && !/^\S+@\S+\.\S+$/.test(val)) { bad = 'Format email belum benar.'; break; }
      v[f.name] = val;
    }
    const err = form.querySelector('.form-err');
    if (bad) { err.textContent = bad; err.hidden = false; return; }
    try { if ((await onSubmit(v)) !== false) closeDialog(); } catch (x) { err.textContent = x.message || 'Gagal menyimpan.'; err.hidden = false; }
  });
  form.querySelector('input,select,textarea')?.focus();
}

export function initActions() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const fn = actions[el.dataset.act];
    if (!fn) { console.warn('Aksi belum terdaftar:', el.dataset.act); return; }
    if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('input', (e) => { const el = e.target.closest('[data-input]'); if (el) actions[el.dataset.input]?.(el, e); });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el) actions[el.dataset.change]?.(el, e); });
  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-submit]'); if (f) { e.preventDefault(); actions[f.dataset.submit]?.(f, e); } });
  dlg().addEventListener('click', (e) => { if (e.target === dlg()) closeDialog(); });
  document.addEventListener('kt:error', (e) => toast(e.detail, 'err'));
}

export function lineChart(data) {
  const W = 320, Hh = 130, pl = 28, pr = 8, pt = 10, pb = 22, mx = 100, mn = 50;
  const x = (i) => pl + (i * (W - pl - pr)) / (data.length - 1), y = (v) => pt + ((mx - v) / (mx - mn)) * (Hh - pt - pb);
  const pts = data.map(([, v], i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Grafik kehadiran per bulan">${[50, 75, 100].map((g) => `<line x1="${pl}" x2="${W - pr}" y1="${y(g)}" y2="${y(g)}" stroke="#e2e8f3"/><text x="${pl - 6}" y="${y(g) + 3}" text-anchor="end">${g}</text>`).join('')}<polyline points="${pts}" fill="none" stroke="#0a58d6" stroke-width="2" stroke-linejoin="round"/>${data.map(([l, v], i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#fff" stroke="#0a58d6" stroke-width="2"><title>${l}: ${v}%</title></circle><text x="${x(i)}" y="${Hh - 6}" text-anchor="middle">${l}</text>`).join('')}</svg>`;
}

export function download(name, text, type = 'text/plain') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const nowLocal = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
