// Ilustrasi orisinal (SVG inline) sebagai pengganti foto, logo, dan avatar. Tidak ada gambar remote.
const uri = (s) => 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
const SKY = ['#a9d4f0', '#f1cfa6', '#bcd7e8', '#cfe3f5'];

const SCENES = {
  flag: (sk) => `<rect width="320" height="200" fill="${sk}"/><rect y="150" width="320" height="50" fill="#5f9f4b"/><rect x="190" y="72" width="110" height="78" fill="#eadcbd"/><path d="M180 72h130l-65-34z" fill="#9b4a35"/><rect x="236" y="106" width="18" height="44" fill="#6b4a33"/><rect x="58" y="18" width="4" height="140" fill="#c9ccd2"/><rect x="62" y="22" width="68" height="23" fill="#e5222f"/><rect x="62" y="45" width="68" height="23" fill="#fff"/>`,
  hall: (sk) => `<rect width="320" height="200" fill="${sk}"/><rect y="152" width="320" height="48" fill="#6aa65a"/><rect x="60" y="70" width="200" height="84" fill="#efe3c8"/><path d="M48 72h224l-112-44z" fill="#a24a2f"/><rect x="146" y="108" width="28" height="46" fill="#6b4a33"/><rect x="82" y="96" width="30" height="26" fill="#9fc6e6"/><rect x="208" y="96" width="30" height="26" fill="#9fc6e6"/><circle cx="30" cy="132" r="22" fill="#3f8a45"/><circle cx="292" cy="128" r="26" fill="#3f8a45"/>`,
  work: (sk) => `<rect width="320" height="200" fill="${sk}"/><rect y="118" width="320" height="82" fill="#79ad5d"/><path d="M0 118c60-30 120-30 180-8s100 8 140-6v14H0z" fill="#5f9a48"/>${[40, 100, 160, 220, 275].map((x, i) => `<circle cx="${x}" cy="${128 + (i % 2) * 14}" r="9" fill="#e3b58c"/><rect x="${x - 10}" y="${138 + (i % 2) * 14}" width="20" height="30" rx="6" fill="${['#e5222f', '#0a58d6', '#f2b705', '#2f8f5b', '#ffffff'][i]}"/>`).join('')}`,
  sport: (sk) => `<rect width="320" height="200" fill="${sk}"/><rect y="70" width="320" height="130" fill="#3e8f55"/><rect x="30" y="96" width="260" height="84" fill="none" stroke="#fff" stroke-width="3"/><path d="M160 96v84" stroke="#fff" stroke-width="3"/><circle cx="160" cy="138" r="16" fill="none" stroke="#fff" stroke-width="3"/><circle cx="196" cy="120" r="8" fill="#fff"/>`,
  bazar: (sk) => `<rect width="320" height="200" fill="${sk}"/><rect y="150" width="320" height="50" fill="#b9ab8f"/>${[0, 1, 2].map((i) => `<path d="M${30 + i * 98} 118l36-48 36 48z" fill="${['#e5222f', '#0a58d6', '#f2b705'][i]}"/><rect x="${36 + i * 98}" y="118" width="60" height="32" fill="#f7f2e6"/><rect x="${44 + i * 98}" y="128" width="44" height="22" fill="#d9c9a4"/>`).join('')}`,
  crowd: (sk) => `<rect width="320" height="200" fill="${sk}"/><rect y="140" width="320" height="60" fill="#8a97ab"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${22 + i * 25}" cy="${112 + (i % 3) * 10}" r="10" fill="${['#e3b58c', '#c98f62', '#f2c9a5'][i % 3]}"/><rect x="${12 + i * 25}" y="${122 + (i % 3) * 10}" width="20" height="40" rx="8" fill="${['#e5222f', '#fff', '#0e2a63', '#0a58d6'][i % 4]}"/>`).join('')}`,
};

export const SCENE_KEYS = Object.keys(SCENES);
export function scene(kind = 'hall', v = 0) {
  const f = SCENES[kind] || SCENES.hall;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">${f(SKY[v % SKY.length])}</svg>`);
}

const ITEMS = {
  proyektor: '<rect x="14" y="26" width="36" height="18" rx="4"/><circle cx="38" cy="35" r="6" fill="#0e2a63"/><path d="M20 44v5M44 44v5"/>',
  sound: '<rect x="18" y="12" width="28" height="40" rx="4"/><circle cx="32" cy="24" r="5" fill="#0e2a63"/><circle cx="32" cy="40" r="8" fill="#0e2a63"/>',
  tenda: '<path d="M8 40 32 14l24 26z"/><rect x="14" y="40" width="36" height="10"/>',
  kursi: '<path d="M20 14h24v16H20zM20 30h24v6H20zM22 36v14M42 36v14" fill="none" stroke="#fff" stroke-width="3"/>',
  meja: '<rect x="10" y="22" width="44" height="8" rx="2"/><path d="M16 30v20M48 30v20" stroke="#fff" stroke-width="3"/>',
  banner: '<rect x="16" y="10" width="32" height="38" rx="2"/><path d="M32 48v10M22 58h20" stroke="#fff" stroke-width="3"/>',
  umum: '<path d="m32 10 20 11v22L32 54 12 43V21z"/>',
};
export const ITEM_KEYS = Object.keys(ITEMS);
export const itemIcon = (k) =>
  uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="#1b3a78"/><g fill="#fff">${ITEMS[k] || ITEMS.umum}</g></svg>`);

export function avatar(name = '', size = 40, cls = '', foto = '') {
  if (foto) return `<span class="av ${cls}" style="width:${size}px;height:${size}px"><img src="${foto}" alt=""></span>`;
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const skin = ['#f2c9a5', '#e0a97d', '#c98f62', '#f6d5b8'][h % 4];
  const hair = ['#1d1a1a', '#2b1f18', '#3a2a20'][h % 3];
  const shirt = ['#0e2a63', '#0a58d6', '#2c7a5b', '#8a3b3b', '#6b4fa0', '#3f4a5c'][(h >> 3) % 6];
  const bg = `hsl(${215 + (h % 30)} 60% ${88 - (h % 5)}%)`;
  return `<span class="av ${cls}" style="width:${size}px;height:${size}px"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${bg}"/><path d="M6 48c1-10 8-15 18-15s17 5 18 15z" fill="${shirt}"/><circle cx="24" cy="21" r="9" fill="${skin}"/><path d="M14.5 20c-1-8 5-12 10-12s10 3 9.5 12c-2-4-5-6-9.500-6s-8 2-10 6z" fill="${hair}"/></svg></span>`;
}
export const avatarOf = (m, size, cls) => avatar(m?.nama, size, cls, m?.foto);

// Logo resmi Karang Taruna "SAHAJA" (assets/logo.png, latar transparan).
export const logo = (s = 56) => `<img class="logo" src="assets/logo.png" width="${s}" height="${s}" alt="Logo Karang Taruna" style="object-fit:contain">`;

// Logo dengan kilau satu kali (lihat .logo-fx di css/motion.css). Dipakai di splash, login, dan layar sambutan.
export const logoAnim = (s = 56) => `<span class="logo-fx" style="--s:${s}px"><img class="logo" src="assets/logo.png" width="${s}" height="${s}" alt="Logo Karang Taruna" style="object-fit:contain"></span>`;
