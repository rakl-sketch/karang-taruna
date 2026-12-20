// Struktur pengenalan wajah dengan face-api.js. Memuat pustaka dan model hanya saat dibutuhkan.
// PENTING: tanpa folder /models, fungsi di sini mengembalikan status gagal dan aplikasi TIDAK menganggap wajah terverifikasi.
import { CONFIG } from './config.js';
import { Store } from './store.js';

const LIB = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
let modelsP = null;

function loadLib() {
  if (window.faceapi) return Promise.resolve(window.faceapi);
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = LIB; s.onload = () => res(window.faceapi); s.onerror = () => rej(new Error('Pustaka face-api.js gagal dimuat (cek koneksi).')); document.head.appendChild(s); });
}
export function loadModels() {
  if (modelsP) return modelsP;
  modelsP = (async () => {
    try {
      const f = await loadLib(), u = CONFIG.FACE_MODEL_URL;
      await Promise.all([f.nets.tinyFaceDetector.loadFromUri(u), f.nets.faceLandmark68Net.loadFromUri(u), f.nets.faceRecognitionNet.loadFromUri(u)]);
      return { ok: true };
    } catch (e) { modelsP = null; return { ok: false, reason: 'Model wajah belum tersedia di folder models/ (lihat README).' }; }
  })();
  return modelsP;
}
export async function startCamera(video) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Browser ini tidak mendukung kamera (butuh HTTPS).');
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 } }, audio: false });
    video.srcObject = s; await video.play(); return s;
  } catch (e) {
    throw new Error(e.name === 'NotAllowedError' ? 'Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser.' : 'Kamera tidak ditemukan atau sedang dipakai aplikasi lain.');
  }
}
export function stopCamera(video) { video?.srcObject?.getTracks().forEach((t) => t.stop()); if (video) video.srcObject = null; }

export async function detect(video) {
  const f = window.faceapi;
  return f.detectSingleFace(video, new f.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 })).withFaceLandmarks().withFaceDescriptor();
}
export function snapshot(video, size = 160) {
  const c = document.createElement('canvas'), k = size / Math.min(video.videoWidth || size, video.videoHeight || size);
  c.width = size; c.height = size;
  const w = (video.videoWidth || size) * k, h = (video.videoHeight || size) * k;
  c.getContext('2d').drawImage(video, (size - w) / 2, (size - h) / 2, w, h);
  return c.toDataURL('image/jpeg', 0.7);
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ear = (p) => (dist(p[1], p[5]) + dist(p[2], p[4])) / (2 * dist(p[0], p[3]));

// Liveness dasar: pengguna harus berkedip sekali. Ini BUKAN perlindungan penuh terhadap foto/video palsu.
export async function livenessBlink(video, onStatus, ms = 10000) {
  const t0 = Date.now(); let state = 'open', best = null;
  while (Date.now() - t0 < ms) {
    const r = await detect(video);
    if (r) {
      best = r.descriptor;
      const e = (ear(r.landmarks.getLeftEye()) + ear(r.landmarks.getRightEye())) / 2;
      if (state === 'open' && e < 0.2) state = 'closed';
      else if (state === 'closed' && e > 0.26) return { ok: true, descriptor: best };
      onStatus?.('Berkedip sekali…');
    } else onStatus?.('Wajah tidak terdeteksi, hadapkan ke kamera');
    await new Promise((r) => setTimeout(r, 90));
  }
  return { ok: false, reason: 'Kedipan tidak terdeteksi. Coba lagi.', descriptor: best };
}
export function matchTemplates(descriptor, templates) {
  const f = window.faceapi, th = Store.settings().keamanan?.threshold ?? CONFIG.FACE_MATCH_THRESHOLD;
  const d = Math.min(...templates.map((t) => f.euclideanDistance(descriptor, Float32Array.from(t))));
  return { ok: d < th, distance: d };
}
