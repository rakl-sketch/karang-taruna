import { ic } from './icons.js';
import { esc, fTgl, fJam, actions } from './ui.js';
import { scene, itemIcon } from './media.js';
import { evStatus } from './store.js';
import { go } from './nav.js';

export const chipFor = (s) => ({ 'Akan Datang': 'ok', Berlangsung: 'blue', Selesai: 'mute' }[s]);
export const evImg = (e) => e.foto || scene(e.scene, 0);
export const topbar = ({ title, back, right = '', big = false }) =>
  `<header class="topbar ${big ? 'big' : ''}">${back ? `<button class="icon-btn" data-act="back" data-fallback="${back}" aria-label="Kembali">${ic('back')}</button>` : ''}<h1>${esc(title)}</h1><div class="tb-right">${right}</div></header>`;
export const menuBtn = `<button class="icon-btn" data-act="menu.open" aria-label="Menu">${ic('menu')}</button>`;
export const empty = (msg, icon = 'info') => `<div class="empty">${ic(icon, 28)}<p>${esc(msg)}</p></div>`;
export const secHead = (t, link = '', href = '') => `<div class="sec-h"><h2>${esc(t)}</h2>${link ? `<a href="#${href}">${esc(link)} ${ic('chevR', 14)}</a>` : ''}</div>`;
export const chip = (t, k = 'mute') => `<span class="chip ${k}">${esc(t)}</span>`;
export const tabs = (list, cur, act) => `<div class="tabs" role="tablist">${list.map((t) => `<button role="tab" aria-selected="${t === cur}" class="tab ${t === cur ? 'on' : ''}" data-act="${act}" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;

export function evItem(e, base = '') {
  const s = evStatus(e);
  return `<a class="li ev" href="#${base}/event/${e.id}"><img class="th" src="${evImg(e)}" alt=""><div class="li-b"><b>${esc(e.judul)}</b><span class="mt">${fTgl(e.mulai)} • ${fJam(e.mulai)}</span><span class="mt">${esc(e.lokasi)}</span>${`<span class="chip ${chipFor(s)}">${s}</span>`}</div>${ic('chevR', 18, 'chev')}</a>`;
}
export const itemThumb = (it) => it.foto || itemIcon(it.ikon);

actions.back = (el) => { if (history.length > 1) history.back(); else go(el.dataset.fallback || '/'); };
