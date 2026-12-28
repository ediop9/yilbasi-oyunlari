// Kargaşa Adası'nın yalnız mini oyunlarda kullanılan modelleri: güverte, iskele karosu, sandık, dev dalga, deniz uçağı, dev palmiye...
// Güneşli korsan adası: yuvarlak hatlar, canlı ve sade renkler.
import { Yapi, MAL, renkOku } from './kargasa-model.js';

const PI = Math.PI, IKI = PI * 2, NUL = [-1, 0, 0];
const yap = (f) => { const y = new Yapi(); f(y); return y.bitir(); };
const tembel = (f) => { let a = null; return () => (a ??= yap(f)); };
const hash = (x, y = 0) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
const yum = (t) => t * t * (3 - 2 * t);
const gur = (a, b, P) => { const i = Math.floor(a), j = Math.floor(b), u = yum(a - i), v = yum(b - j), k = (x, y) => hash(((x % P) + P) % P, y); return (k(i, j) * (1 - u) + k(i + 1, j) * u) * (1 - v) + (k(i, j + 1) * (1 - u) + k(i + 1, j + 1) * u) * v; };
const ton = (r, k) => renkOku(r).map((x) => x * k);
const C = { odun: '#b57a42', odunA: '#cf9a5c', odunK: '#7a4a26', kum: '#f0d79a', kayaA: '#c4ab8a', yaprak: '#3fae4a', yaprakA: '#7ccf4c', krem: '#fff3dc', kirmizi: '#e8443a', sari: '#ffc83a', celik: '#aab4c0', koyu: '#3a4250', altin: '#f2b83c', halat: '#e2c894' };

// ---------------------------------------------------------------- arena
export const guverteAgi = tembel((y) => { // yarıçap 1: yan yana tahtalardan yuvarlak güverte
  const N = 15, e = 2 / N;
  for (let i = 0; i < N; i++) { const x = -1 + (i + 0.5) * e, b = Math.sqrt(Math.max(0.02, 1 - Math.min(1, Math.abs(x) + e * 0.32) ** 2)), orta = (hash(i, 3) - 0.5) * b; [[-b, orta], [orta, b]].forEach(([a, c], q) => y.ile(MAL.ahsap).kutu(x, -0.03, (a + c) / 2, e - 0.008, 0.06, c - a - 0.008, ton(C.odunA, 0.88 + hash(i, q + 5) * 0.22), 0.008)); }
  y.silindir(0, -0.16, 0, 0.97, 0.97, 0.1, C.odunK, 48);
});
export const kenarAgi = tembel((y) => { y.ile(MAL.ahsap).halka(0, -0.05, 0, 1.0, 0.04, C.odun, 64, 8); y.ile(MAL.kumas).halka(0, 0.0, 0, 1.0, 0.016, C.halat, 64, 6); });
export const kumAdaAgi = tembel((y) => y.ile(MAL.kar).yuzey(64, 16, (u, v) => { const a = u * IKI, r = 1 - v, n = 1 + (gur(u * 9, 1, 9) - 0.5) * 0.05 * r; return [Math.cos(a) * r * n, (1 - r ** 3.2) * 0.34 - 0.2, Math.sin(a) * r * n]; }, C.kum));
export const kopukAgi = tembel((y) => y.ile(MAL.boya).yuzey(72, 3, (u, v) => { const a = u * IKI, r = (1.02 - v * 0.028) * (1 + (gur(u * 18, 4, 18) - 0.5) * 0.035); return [Math.cos(a) * r, Math.sin(v * PI) * 0.015, Math.sin(a) * r]; }, '#ffffff'));
export const bulutAgi = tembel((y) => { y.ile(MAL.boya); for (const [x, yy, z, r] of [[0, 0, 0, 1], [0.95, -0.15, 0.1, 0.72], [-0.95, -0.12, 0, 0.78], [0.45, 0.42, -0.1, 0.72], [-0.4, 0.35, 0.1, 0.62], [1.6, -0.3, 0, 0.45], [-1.6, -0.3, 0.1, 0.5]]) y.kure(x, yy, z, r, r * 0.72, r * 0.8, '#ffffff', 18, 12); });
export const flamaAgi = tembel((y) => { const R = ['#e8443a', '#ffc83a', '#37b6e0', '#5bc24c', '#ff8a3c']; y.ile(MAL.kumas).yuzey(6, 30, (u, v) => { const a = u * IKI; return [v * 4 - 2, -Math.sin(v * PI) * 0.42 + Math.sin(a) * 0.013, Math.cos(a) * 0.013]; }, C.halat); for (let i = 0; i < 10; i++) { const t = (i + 0.5) / 10; y.grup({ x: t * 4 - 2, y: -Math.sin(t * PI) * 0.42, rx: (hash(i) - 0.5) * 0.5 }, () => y.levha([[-0.13, 0], [0, -0.32], [0.13, 0]], 0.012, R[i % 5])); } });
export const direkAgi = tembel((y) => y.ile(MAL.ahsap).silindir(0, 0, 0, 0.12, 0.11, 1, C.odun, 16));
export const kazikAgi = tembel((y) => { y.ile(MAL.ahsap).silindir(0, -2, 0, 0.13, 0.12, 2.45, C.odunK, 14).silindir(0, 0.43, 0, 0.13, 0.1, 0.05, C.odunA, 14); y.ile(MAL.kumas); for (let i = 0; i < 3; i++) y.halka(0, 0.18 + i * 0.045, 0, 0.13, 0.024, C.halat, 16, 6); });
export const yarimAgi = tembel((y) => y.ile(MAL.boya).yuzey(30, 6, (u, v) => { const a = -PI / 2 + u * PI; return [Math.cos(a) * (1 - v), 0, Math.sin(a) * (1 - v)]; }, null, false)); // x > 0 yarım daire
export const samandiraAgi = tembel((y) => { y.ile(MAL.boya).loft([[-0.2, 0.34, 0.34], [0, 0.42, 0.42], [0.16, 0.4, 0.4], [0.3, 0.24, 0.24]], C.kirmizi, 24).loft([[0.3, 0.23, 0.23], [0.55, 0.17, 0.17]], C.krem, 20, 2).loft([[0.55, 0.17, 0.17], [0.8, 0.11, 0.11]], C.kirmizi, 20, 2).kure(0, 0.86, 0, 0.09, 0.09, 0.09, C.sari, 12, 8); });

// ---------------------------------------------------------------- oyun parçaları
export const karoIskeleAgi = tembel((y) => { for (let i = 0; i < 4; i++) y.ile(MAL.ahsap).kutu(-0.366 + i * 0.244, -0.05, 0, 0.228, 0.1, 0.975, 0.86 + hash(i, 2) * 0.24, 0.02); for (const z of [-0.3, 0.3]) y.kutu(0, -0.14, z, 0.94, 0.1, 0.12, 0.5, 0.02); y.ile(MAL.celik); for (let i = 0; i < 4; i++) for (const z of [-0.3, 0.3]) y.kure(-0.366 + i * 0.244, 0.0, z, 0.022, 0.012, 0.022, C.koyu, 8, 5); });
export const cevizAgi = tembel((y) => { y.ile(MAL.kurk).kure(0, 0, 0, 1, 0.95, 1, '#8a5832', 26, 18); y.ile(MAL.boya); for (const a of [0, 2.1, 4.2]) y.kure(Math.cos(a) * 0.28, 0.2 + Math.sin(a) * 0.26, 0.9, 0.12, 0.13, 0.08, '#2c1a0e', 12, 8); });
export const milAgi = tembel((y) => { y.ile(MAL.ahsap).loft([[0, 0.6, 0.6], [0.1, 0.6, 0.6], [0.16, 0.42, 0.42], [0.5, 0.33, 0.33], [0.78, 0.44, 0.44], [0.9, 0.44, 0.44]], C.odun, 32, 3); y.ile(MAL.altin).halka(0, 0.14, 0, 0.5, 0.04, C.altin, 32, 8).halka(0, 0.72, 0, 0.42, 0.035, C.altin, 32, 8); y.ile(MAL.boya).kure(0, 0.98, 0, 0.27, 0.22, 0.27, C.kirmizi, 24, 14); });
export const serenAgi = tembel((y) => y.grup({ rz: -PI / 2 }, () => { // x yönünde 4,1: kırmızı beyaz çizgili direk
  for (let i = 0; i < 9; i++) { const r = 0.185 - i * 0.004; y.ile(MAL.boya).silindir(0, 0.3 + i * 0.4, 0, r, r - 0.004, 0.4, i % 2 ? C.krem : C.kirmizi, 24, false); }
  y.ile(MAL.altin).halka(0, 0.34, 0, 0.19, 0.035, C.altin, 24, 8).halka(0, 3.86, 0, 0.16, 0.035, C.altin, 24, 8); y.ile(MAL.boya).kure(0, 3.96, 0, 0.23, 0.2, 0.23, C.sari, 24, 14);
}));
export const dalgaAgi = tembel((y) => { // x boyunca uzanan kıvrık dev dalga; önü -z
  y.ile(MAL.boya).yuzey(44, 18, (u, v) => { const x = (0.5 - u) * 13, b = Math.max(0, v - 0.2) * 3.4; return v < 0.2 ? [x, v * 3 - 0.2, 1.9 - v * 2] : [x, 0.4 + Math.sin(b) * 1.55 + b * 0.1, 1.5 - (1 - Math.cos(b)) * 1.05]; }, '#1fa3bd', false, (u, v) => (v > 0.62 && v < 0.7 ? renkOku('#8fe3ea') : null));
  for (let i = 0; i < 34; i++) { const x = (i / 33 - 0.5) * 13; y.kure(x, 1.75 + hash(i) * 0.3, -0.35 - hash(i, 2) * 0.35, 0.26 + hash(i, 4) * 0.16, 0.22, 0.26, '#ffffff', 12, 8).kure(x + 0.2, 0.02, -0.3 - hash(i, 7) * 0.5, 0.3 + hash(i, 5) * 0.2, 0.2, 0.3, '#ffffff', 12, 8); }
});
export const yuzgecAgi = tembel((y) => y.ile(MAL.boya).yuzey(16, 12, (u, v) => { const a = u * IKI, c = 0.42 * (1 - v) ** 0.75; return [Math.cos(a) * 0.07 * (1 - v * 0.8), -0.1 + v * 0.8, Math.sin(a) * c + v * v * 0.4]; }, '#5f7486'));
export const sandikKutuAgi = tembel((y) => { // birim sandık
  y.ile(MAL.ahsap).kutu(0, 0, 0, 0.95, 0.95, 0.95, null, 0.02);
  for (const a of [-1, 1]) for (const b of [-1, 1]) y.kutu(a * 0.45, b * 0.43, 0, 0.1, 0.14, 1, 0.62, 0.015, 1).kutu(0, b * 0.43, a * 0.45, 1, 0.14, 0.1, 0.62, 0.015, 1).kutu(a * 0.45, 0, b * 0.45, 0.1, 0.9, 0.1, 0.62, 0.015, 1);
});
export const duvarAgi = tembel((y) => { y.ile(MAL.tas).kutu(0, 0.34, 0, 1, 0.68, 1, C.kayaA, 0.07, 2).kutu(0, 0.7, 0, 0.94, 0.12, 0.94, '#e6d0a8', 0.05, 2); });
export const buyukKaroAgi = tembel((y) => { y.ile(MAL.boya).kutu(0, -0.17, 0, 0.98, 0.34, 0.98, 0.62, 0.07, 3).kutu(0, -0.01, 0, 0.9, 0.06, 0.9, null, 0.03, 2); });
const yildizN = (n, R, r) => Array.from({ length: n * 2 }, (_, i) => { const a = (i * PI) / n + PI / 2, u = i % 2 ? r : R; return [Math.cos(a) * u, Math.sin(a) * u]; });
// RENK.SIMGE sırasıyla: kalp, daire, yıldız, üçgen, baklava. Yerde yatar.
export const SIMGELER = [
  () => Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * IKI; return [-0.026 * 16 * Math.sin(t) ** 3, 0.026 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + 0.05]; }),
  () => Array.from({ length: 36 }, (_, i) => [Math.cos((i / 36) * IKI) * 0.36, Math.sin((i / 36) * IKI) * 0.36]), () => yildizN(5, 0.46, 0.2), () => [[0, 0.44], [-0.44, -0.33], [0.44, -0.33]], () => [[0, 0.46], [-0.34, 0], [0, -0.46], [0.34, 0]],
].map((f) => tembel((y) => y.grup({ rx: -PI / 2 }, () => y.ile(MAL.boya).levha(f(), 0.06, null))));
export const camLevhaAgi = tembel((y) => { y.ile(MAL.buz).kutu(0, 0, 0, 0.94, 1, 0.94, null, 0.03); y.ile(MAL.ahsap); for (const s of [-1, 1]) y.kutu(s * 0.475, 0, 0, 0.06, 1.5, 1, C.odunA, 0.02).kutu(0, 0, s * 0.475, 1, 1.5, 0.06, C.odunA, 0.02); });
export const camKirikAgi = tembel((y) => y.ile(MAL.buz).levha([[-0.4, -0.3], [0.1, -0.45], [0.42, 0.05], [0.05, 0.4], [-0.3, 0.2]], 0.07, null));
export const kumTorbaAgi = tembel((y) => { for (const [n, r, h, d] of [[7, 0.72, 0.12, 0], [6, 0.6, 0.35, 0.4], [4, 0.36, 0.57, 0.1]]) for (let i = 0; i < n; i++) { const a = (i / n) * IKI + d, k = 0.9 + hash(i, n) * 0.2; y.grup({ x: Math.cos(a) * r, y: h, z: Math.sin(a) * r, ry: PI / 2 - a }, () => y.ile(MAL.kumas).loft([[-0.12, 0.2, 0.12, 0, 0, 0.7], [-0.05, 0.3, 0.2, 0, 0, 0.7], [0.06, 0.3, 0.2, 0, 0, 0.7], [0.13, 0.2, 0.12, 0, 0, 0.7]], ton('#e9cf9a', k), 20, 2).kutu(0.31, 0, 0, 0.06, 0.09, 0.12, ton('#c9a566', k), 0.02)); } y.ile(MAL.kumas).silindir(0, 0, 0, 0.62, 0.45, 0.5, '#c4a468', 20); });

// ---------------------------------------------------------------- boya topu, hedef, fıçı kapağı, kanca
export const hedefAgi = tembel((y) => y.grup({ rx: PI / 2 }, () => { y.ile(MAL.ahsap).silindir(0, -0.26, 0, 1.2, 1.2, 0.24, C.odun, 48); y.ile(MAL.boya).halka(0, -0.02, 0, 1.17, 0.075, C.krem, 48, 10); [[1.1, C.krem], [0.75, '#37a7e0'], [0.42, C.kirmizi], [0.18, C.sari]].forEach(([r, c], i) => y.silindir(0, -0.02, 0, r, r, 0.02 + i * 0.012, c, 48)); y.halka(0, 0.004, 0, 0.92, 0.012, '#37a7e0', 48, 5); }));
export const salAgi = tembel((y) => { for (let i = 0; i < 7; i++) y.grup({ x: (i - 3) * 0.34, z: 1.1, rx: -PI / 2 }, () => y.ile(MAL.ahsap).silindir(0, 0, 0, 0.17, 0.17, 2.2, ton(C.odun, 0.85 + hash(i) * 0.3), 14)); y.kutu(0, 0.2, 0.7, 2.5, 0.09, 0.16, C.odunA, 0.03).kutu(0, 0.2, -0.7, 2.5, 0.09, 0.16, C.odunA, 0.03); });
export const topNamluAgi = tembel((y) => y.grup({ rx: -PI / 2 }, () => { y.ile(MAL.boya).loft([[-0.5, 0.05, 0.05], [-0.44, 0.2, 0.2], [-0.2, 0.27, 0.27], [0.4, 0.22, 0.22], [1.0, 0.18, 0.18], [1.12, 0.24, 0.24], [1.24, 0.24, 0.24]], '#39465c', 30, 3).kure(0, -0.56, 0, 0.09, 0.09, 0.09, '#39465c', 14, 10); y.ile(MAL.altin); for (const [h, r] of [[-0.12, 0.272], [0.42, 0.226], [1.18, 0.245]]) y.halka(0, h, 0, r, 0.022, C.altin, 32, 8); y.ile(MAL.boya).silindir(0, 1.2, 0, 0.17, 0.17, 0.05, '#0c0e14', 24); }));
export const topAyakAgi = tembel((y) => { for (const s of [-1, 1]) { y.ile(MAL.ahsap).kutu(s * 0.33, -0.22, 0.1, 0.12, 0.42, 1.1, C.odun, 0.05); for (const z of [-0.3, 0.5]) y.grup({ x: s * 0.42, y: -0.42, z, rz: PI / 2 }, () => { y.ile(MAL.ahsap).silindir(0, -0.05, 0, 0.19, 0.19, 0.1, C.odunK, 24); y.ile(MAL.altin).silindir(0, -0.07, 0, 0.06, 0.06, 0.14, C.altin, 14); }); } });
export const lekeAgi = tembel((y) => { y.ile(MAL.boya).levha(Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * IKI, r = 0.62 + Math.sin(a * 5) * 0.2 + Math.sin(a * 3 + 1) * 0.16; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0.06, null); for (const [a, r, o] of [[0.6, 1.1, 0.13], [2.3, 1.2, 0.1], [4.4, 1.05, 0.15]]) y.kure(Math.cos(a) * r, Math.sin(a) * r, 0, o, o, 0.04, null, 12, 6); });
export const ficiKapakAgi = tembel((y) => y.grup({ rx: PI / 2 }, () => { y.ile(MAL.ahsap).loft([[-0.95, 1.36, 1.36], [-0.45, 1.5, 1.5], [0, 1.46, 1.46]], C.odun, 56, 3); y.ile(MAL.celik).loft([[-0.2, 1.5, 1.5], [-0.12, 1.52, 1.52], [-0.02, 1.5, 1.5]], '#5a6678', 56, 2); y.ile(MAL.ahsap); for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.3, b = Math.sqrt(Math.max(0.09, 1.96 - (Math.abs(x) + 0.12) ** 2)); y.kutu(x, 0.02, 0, 0.285, 0.05, b * 2, ton(C.odunA, 0.88 + hash(i, 4) * 0.22), 0.015); } y.ile(MAL.boya).silindir(0, 0.03, 0, 0.58, 0.58, 0.025, C.krem, 40).silindir(0, 0.03, 0, 0.44, 0.44, 0.035, C.kirmizi, 40); y.ile(MAL.altin).loft([[0.05, 0.2, 0.2], [0.11, 0.17, 0.17], [0.14, 0.08, 0.08]], C.altin, 24); }));
export const kancaSapAgi = tembel((y) => { // ucu +y: renkli saplı gemici kancası
  y.ile(MAL.celik).silindir(0, 0.1, 0, 0.032, 0.026, 0.2, '#c3ccd8', 12).silindir(0, 0.3, 0, 0.026, 0.002, 0.16, '#dfe6ee', 12).yuzey(9, 14, (u, v) => { const a = u * IKI, t = v * 2.3, r = 0.022 * (1 - v * 0.9); return [Math.sin(t) * 0.09 + Math.cos(a) * r, 0.16 - (1 - Math.cos(t)) * 0.07 + Math.cos(a) * r * 0.4, Math.sin(a) * r]; }, '#c3ccd8');
  y.ile(MAL.altin).loft([[0.05, 0.05, 0.05], [0.08, 0.07, 0.07], [0.11, 0.045, 0.045]], C.altin, 18, 2); y.ile(MAL.boya).loft([[-0.3, 0.05, 0.05], [-0.2, 0.062, 0.062], [-0.05, 0.05, 0.05], [0.06, 0.045, 0.045]], null, 18).kure(0, -0.33, 0, 0.075, 0.07, 0.075, null, 16, 10);
});
export const govdeAgi = tembel((y) => { for (let i = 0; i < 16; i++) y.ile(MAL.ahsap).loft([[i * 0.5, 0.33, 0.33], [i * 0.5 + 0.38, 0.4, 0.4], [i * 0.5 + 0.47, 0.41, 0.41], [i * 0.5 + 0.5, 0.35, 0.35]], ton('#c08a52', 0.9 + (i % 2) * 0.16), 24, 2); }); // 8 boyunda palmiye gövdesi, üst üste dizilir
// Yükseğe Zıpla: üstü y=0, yarı eni 1 (ox ile daralır)
const tahtalar = (y, n, renk, bosluk, egri) => { for (let i = 0; i < n; i++) y.ile(MAL.ahsap).grup({ x: -1 + (i + 0.5) * (2 / n), y: -0.07 - hash(i, 3) * egri, ry: (hash(i, 5) - 0.5) * egri * 2, rz: (hash(i, 7) - 0.5) * egri * 2.5 }, () => y.kutu(0, 0, (hash(i, 9) - 0.5) * 0.08, 2 / n - bosluk, 0.13, 1, ton(renk, 0.88 + hash(i, 11) * 0.24), 0.02)); };
export const katAgi = tembel((y) => { // iki kirişe çakılı tahtalar, önünde yapraklar
  tahtalar(y, 6, C.odunA, 0.02, 0.015); for (const z of [-0.32, 0.32]) y.ile(MAL.ahsap).kutu(0, -0.19, z, 1.86, 0.11, 0.13, C.odunK, 0.02);
  y.ile(MAL.yaprak); for (let i = 0; i < 9; i++) y.grup({ x: -0.88 + i * 0.22, y: -0.12, z: 0.46, ry: (hash(i, 2) - 0.5) * 0.9 }, () => y.yuzey(6, 7, (u, v) => { const g = Math.sin(v * PI * 0.9 + 0.2) * 0.11; return [(u - 0.5) * 2 * g, 0.03 - v * v * (0.3 + hash(i, 4) * 0.12), v * 0.16]; }, i % 2 ? C.yaprak : C.yaprakA, false));
});
export const catlakAgi = tembel((y) => { // boz, eğri büğrü, aralıklı tahtalar
  tahtalar(y, 5, '#8d8478', 0.09, 0.09); y.ile(MAL.kumas); for (const x of [-0.55, 0.5]) y.grup({ x, y: -0.08, rz: PI / 2 }, () => y.halka(0, 0, 0, 0.1, 0.02, C.halat, 14, 6));
  y.ile(MAL.boya); for (const [x, z, a] of [[-0.3, 0.1, 0.6], [-0.12, -0.12, -0.7], [0.1, 0.12, 0.7], [0.3, -0.08, -0.6]]) y.grup({ x, y: 0.004, z, ry: a }, () => y.kutu(0, 0, 0, 0.32, 0.012, 0.035, '#2c2119', 0.004));
});
export const davulAgi = tembel((y) => { // fırlatan davul
  y.ile(MAL.boya).loft([[-0.5, 0.4, 0.4], [-0.3, 0.5, 0.5], [-0.06, 0.52, 0.52]], C.kirmizi, 36, 2); y.ile(MAL.deri).silindir(0, -0.06, 0, 0.53, 0.52, 0.06, C.krem, 36);
  y.ile(MAL.altin).halka(0, -0.05, 0, 0.53, 0.03, C.altin, 36, 8).halka(0, -0.48, 0, 0.42, 0.03, C.altin, 36, 8);
  y.ile(MAL.kumas); for (let i = 0; i < 12; i++) { const a = (i / 12) * IKI; y.grup({ x: Math.cos(a) * 0.5, y: -0.46, z: Math.sin(a) * 0.5, ry: -a, rx: i % 2 ? 0.28 : -0.28, rz: -0.12 }, () => y.silindir(0, 0, 0, 0.013, 0.013, 0.42, C.krem, 6)); }
});
export const metreAgi = tembel((y) => { y.ile(MAL.boya).kutu(0, 0, 0, 1.8, 0.16, 0.06, C.kirmizi, 0.03).kutu(0, 0, 0.02, 1.8, 0.05, 0.06, C.krem, 0.02); });

// ---------------------------------------------------------------- deniz uçağı (burnu -z, kanat açıklığı 3,5; üst kanatlı, şamandıralı)
const KANAT = (y, acik, veter, x0, y0, z0, kalin, dihedral, serit, renk) => y.ile(MAL.boya).yuzey(26, 34, (u, v) => {
  const s = v * 2 - 1, a = (u % 1) * IKI, c = veter * Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 4)) * (1 - 0.12 * Math.abs(s)), p = Math.cos(a), k = Math.sin(a) * kalin * c * (0.62 - 0.38 * p);
  return [x0 + s * acik, y0 + Math.abs(s) * dihedral + k, z0 + p * c * 0.5 + Math.abs(s) * 0.03];
}, renk, true, (u, v) => { const s = Math.abs(v * 2 - 1); return serit.some(([a, b]) => s > a && s < b) ? NUL : null; });
const ucakYap = (GV, KN, KP) => tembel((y) => {
  y.ile(MAL.boya).grup({ rx: -PI / 2 }, () => {
    y.loft([[-1.5, 0.03, 0.06, 0, 0.12], [-1.15, 0.1, 0.15, 0, 0.08], [-0.6, 0.2, 0.25, 0, 0.03], [0, 0.29, 0.32], [0.55, 0.32, 0.33], [0.85, 0.31, 0.31]], GV, 34, 4);
    y.loft([[0.8, 0.325, 0.325], [0.9, 0.345, 0.345], [1.1, 0.33, 0.33], [1.18, 0.25, 0.25]], KP, 34, 3).loft([[-0.95, 0.142, 0.195, 0, 0.06], [-0.85, 0.163, 0.212, 0, 0.05], [-0.7, 0.188, 0.236, 0, 0.038]], KP, 34, 3); // motor kaportası, kuyruk bandı
    y.loft([[1.1, 0.13, 0.13], [1.22, 0.12, 0.12], [1.36, 0.06, 0.06], [1.41, 0.01, 0.01]], C.sari, 24, 3).silindir(0, 1.13, 0, 0.24, 0.24, 0.045, C.koyu, 28);
  });
  for (const s of [-1, 1]) y.kutu(s * 0.305, 0, -0.02, 0.05, 0.075, 1.2, KP, 0.02); // yan şerit
  KANAT(y, 1.75, 0.74, 0, 0.42, -0.24, 0.15, 0.1, [[0.45, 0.58], [0.9, 1.01]], KN); KANAT(y, 0.66, 0.4, 0, 0.16, 1.24, 0.13, 0.02, [[0.72, 1.01]], KN);
  y.ile(MAL.boya).yuzey(18, 14, (u, v) => { const a = u * IKI, c = 0.5 * (1 - v ** 2.4 * 0.6), p = Math.cos(a); return [-Math.sin(a) * 0.04 * (1 - v * 0.5), 0.12 + v * 0.58, 1.24 + p * c * 0.5 + v * 0.12]; }, KN, true, (u, v) => (v > 0.45 ? NUL : null));
  y.ile(MAL.buz).kure(0, 0.26, 0.22, 0.2, 0.2, 0.36, '#5fc0e0', 26, 16); // kokpit camı
  for (const s of [-1, 1]) {
    y.ile(MAL.celik); for (const z of [-0.42, 0.02]) y.grup({ x: s * 0.27, y: -0.12, z, rz: s * -0.86 }, () => y.silindir(0, 0, 0, 0.02, 0.02, 0.76, C.celik, 8)); for (const z of [-0.5, 0.25]) y.grup({ x: s * 0.2, y: -0.2, z, rz: s * 0.55 + PI }, () => y.silindir(0, 0, 0, 0.024, 0.024, 0.42, C.celik, 8));
    y.ile(MAL.boya).grup({ x: s * 0.44, y: -0.6, rx: -PI / 2 }, () => y.loft([[-0.75, 0.03, 0.05, 0, 0.04], [-0.4, 0.1, 0.1], [0.3, 0.135, 0.125], [0.75, 0.1, 0.09, 0, 0.03], [0.95, 0.03, 0.03, 0, 0.07]], null, 22)); // şamandıralar
    y.ile(MAL.celik).grup({ x: s * 0.72, y: 0.43, z: -0.6, rx: -PI / 2 }, () => y.silindir(0, -0.1, 0, 0.045, 0.036, 0.34, C.koyu, 12));
    y.ile(MAL.boya).grup({ x: s * 1.24, y: 0.535, z: -0.24 }, () => y.silindir(0, 0, 0, 0.17, 0.17, 0.012, '#ffffff', 26).grup({ y: 0.02, rx: -PI / 2 }, () => y.levha(yildizN(5, 0.15, 0.065), 0.012, C.kirmizi)));
  }
});
export const ucakAgi = ucakYap(null, C.krem, C.krem);          // oyuncu: gövde oyuncu renginde
export const dusmanUcakAgi = ucakYap('#3b3550', '#544c70', null); // düşman: koyu gövde, kırmızı şeritler
export const pervaneAgi = tembel((y) => { for (let i = 0; i < 3; i++) y.grup({ rz: (i * IKI) / 3 }, () => y.ile(MAL.boya).yuzey(10, 10, (u, v) => { const a = u * IKI, c = 0.075 * Math.sin(Math.min(1, v * 1.1 + 0.2) * PI * 0.88) + 0.012, b = 0.9 - v * 0.5; return [Math.cos(a) * c * Math.cos(b), 0.08 + v * 0.55, Math.cos(a) * c * Math.sin(b) + Math.sin(a) * 0.012]; }, C.koyu, true, (u, v) => (v > 0.8 ? renkOku(C.sari) : null))); });
const yesilTepe = (y, x, yy, z, r, h, t) => { y.ile(MAL.yaprak).kaya(x, yy, z, r, h, r, C.yaprak, t, 22, 14, 0.3); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t; y.kaya(x + Math.cos(a) * r * 0.7, yy + h * 0.25, z + Math.sin(a) * r * 0.7, r * 0.38, h * 0.6, r * 0.38, i % 2 ? C.yaprakA : C.yaprak, i + t, 12, 8, 0.3); } };
const KATMAN = renkOku('#b08c66'), katli = (n, k) => (u, v) => (Math.floor(v * n + gur(u * k, 2, k) * 0.8) % 3 === 0 ? KATMAN : null);
export const kayaDirekAgi = tembel((y) => { y.ile(MAL.tas).yuzey(32, 26, (u, v) => { const a = (u % 1) * IKI, r = 0.86 + (gur(u * 7, v * 9, 7) - 0.5) * 0.3 + Math.max(0, 0.1 - v) * 3.4 - v * 0.08 + (v > 0.98 ? -0.6 : 0); return [Math.cos(a) * r, v * 8.2, Math.sin(a) * r]; }, C.kayaA, true, katli(13, 5)); yesilTepe(y, 0, 8.1, 0, 1.0, 0.55, 2); }); // yarıçap ~0,85
export const kemerAgi = tembel((y) => { y.ile(MAL.tas).yuzey(24, 40, (u, v) => { const a = -(u % 1) * IKI, t = v * PI, r = 1.25 + (gur(u * 6, v * 14, 6) - 0.5) * 0.9 + Math.abs(Math.cos(t)) ** 4 * 0.8, R = 6.6 + Math.cos(a) * r; return [Math.cos(t) * R, Math.sin(t) * R * 1.12 - 1.3, Math.sin(a) * r * 1.15]; }, C.kayaA, true, katli(21, 6)); for (let i = 0; i < 5; i++) { const t = PI * (0.3 + i * 0.1); yesilTepe(y, Math.cos(t) * 7.6, Math.sin(t) * 8.5 - 1.3, 0, 1.0, 0.45, i + 1); } });
export const adacikAgi = tembel((y) => { y.ile(MAL.kar).yuzey(40, 10, (u, v) => { const a = u * IKI, r = (1 - v) * (2.9 + gur(u * 7, 2, 7) * 0.9); return [Math.cos(a) * r, (1 - (1 - v) ** 3) * 0.55 - 0.3, Math.sin(a) * r]; }, C.kum); y.ile(MAL.tas).yuzey(30, 20, (u, v) => { const a = (u % 1) * IKI, r = (1.75 + (gur(u * 6, v * 6, 6) - 0.5) * 0.8) * (1 - v ** 3 * 0.75); return [Math.cos(a) * r, v * 3.6, Math.sin(a) * r]; }, C.kayaA, true, katli(7, 5)); yesilTepe(y, 0, 3.4, 0, 1.5, 0.75, 3); yesilTepe(y, 1.6, 0.4, 0.9, 0.55, 0.45, 5); });
export const mayinAgi = tembel((y) => { // kırmızı balona asılı dikenli mayın
  y.ile(MAL.boya).kure(0, 0, 0, 0.3, 0.3, 0.3, '#2f3440', 24, 16); for (let i = 0; i < 14; i++) { const b = Math.acos(1 - (2 * (i + 0.5)) / 14); y.grup({ ry: i * 2.4 }, () => y.grup({ rz: b }, () => y.silindir(0, 0.27, 0, 0.045, 0.012, 0.13, C.kirmizi, 10))); }
  for (const s of [-1, 1]) y.kure(s * 0.1, 0.05, 0.27, 0.06, 0.07, 0.04, '#ffffff', 12, 8).kure(s * 0.09, 0.04, 0.305, 0.028, 0.032, 0.02, '#101218', 8, 6);
  y.ile(MAL.kumas).silindir(0, 0.3, 0, 0.01, 0.01, 0.4, C.halat, 6); y.ile(MAL.boya).kure(0, 0.98, 0, 0.3, 0.34, 0.3, C.kirmizi, 24, 16);
});
export const ucusHalkaAgi = tembel((y) => y.grup({ rx: PI / 2 }, () => { for (let i = 0; i < 16; i++) y.grup({ ry: (i * PI) / 8 }, () => y.ile(MAL.boya).yuzey(6, 10, (u, v) => { const a = u * PI / 8, b = v * IKI, d = 1 + Math.cos(b) * 0.1; return [Math.cos(a) * d, Math.sin(b) * 0.1, Math.sin(a) * d]; }, i % 2 ? '#ffffff' : C.sari, false)); y.ile(MAL.isik).halka(0, 0, 0, 0.88, 0.02, [1, 0.72, 0.2], 48, 6); }));
export const canSandikAgi = tembel((y) => { y.ile(MAL.boya).kutu(0, 0, 0, 0.6, 0.5, 0.5, '#ffffff', 0.1, 3).kutu(0, 0, 0, 0.36, 0.12, 0.53, C.kirmizi, 0.03).kutu(0, 0, 0, 0.12, 0.36, 0.53, C.kirmizi, 0.03); });
