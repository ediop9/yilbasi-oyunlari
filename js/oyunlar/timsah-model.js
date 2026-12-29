// Timsah Dişçi modelleri: parlak plastik oyuncak timsah. Ağzı +z yönüne bakar; üst çene arkadaki menteşeden döner.
import { MAL, tembel } from './kargasa-model.js';

export const DIS = 13, MENTESE = [0, 0.66, -1];
const PI = Math.PI, YESIL = '#16802a', KOYU = '#0c5a1c', KIRMIZI = '#b01420';
const us = (x) => Math.sign(x) * Math.abs(x) ** 0.74;

// Çenenin üstten görünen biçimi: arkası geniş, burnu dar. a: PI/2 burun ucu.
export const hat = (a, s = 1) => { const z = 1.12 * us(Math.sin(a)) * s; return [0.98 * us(Math.cos(a)) * s * (1 - 0.15 * (z + 1)), z]; };
const katman = (y, l, renk, boy = null) => y.yuzey(56, l.length - 1, (u, v) => { const [h, s] = l[Math.round(v * (l.length - 1))], [x, z] = hat(u * PI * 2, Math.max(0.001, s)); return [x, boy ? h * boy(z) : h, z]; }, renk);

// Dişler çene boyunca eşit aralıkla dizilir.
export const DISLER = (() => {
  const l = [], N = 400, bas = -0.42, son = PI + 0.42;
  for (let i = 0; i <= N; i++) { const [x, z] = hat(bas + ((son - bas) * i) / N, 0.8), o = l.at(-1); l.push({ x, z, u: o ? o.u + Math.hypot(x - o.x, z - o.z) : 0 }); }
  return Array.from({ length: DIS }, (_, i) => { const h = (l.at(-1).u * i) / (DIS - 1), p = l.find((q) => q.u >= h - 1e-9); return { x: -p.x, z: p.z }; });
})();

export const altAgi = tembel((y) => {
  y.ile(MAL.boya);
  katman(y, [[0.1, 0], [0.1, 0.74], [0.13, 0.86], [0.22, 0.95], [0.36, 1], [0.54, 1], [0.62, 0.98], [0.655, 0.94], [0.65, 0.905], [0.6, 0.89]], YESIL);
  katman(y, [[0.5, 0.9], [0.6, 0.9], [0.615, 0.86], [0.62, 0.7], [0.585, 0.62], [0.57, 0.4], [0.57, 0]], KIRMIZI);
  y.kure(0, 0.59, -0.12, 0.34, 0.07, 0.62, '#f0707c', 24, 12);
  // gövde, kuyruk, ayaklar
  y.loft([[0.06, 0.62, 0.6, 0, -1.55], [0.25, 0.85, 0.82, 0, -1.55], [0.6, 0.84, 0.8, 0, -1.55], [0.92, 0.6, 0.58, 0, -1.55], [1.0, 0.25, 0.25, 0, -1.55]], YESIL, 34, 4);
  for (let i = 0; i < 6; i++) { const s = 1 - i * 0.15; y.kure(Math.sin(i * 0.5) * 0.35, 0.36 * s + 0.04, -2.25 - i * 0.3, 0.46 * s, 0.36 * s, 0.34, YESIL, 20, 12); y.kure(Math.sin(i * 0.5) * 0.35, 0.72 * s + 0.05, -2.25 - i * 0.3, 0.07 * s, 0.13 * s, 0.13, KOYU, 10, 8); }
  for (const s of [-1, 1]) {
    y.kure(s * 1.02, 0.2, 0.25, 0.3, 0.2, 0.34, YESIL, 20, 12);
    y.kure(s * 1.0, 0.24, -1.5, 0.34, 0.26, 0.42, YESIL, 20, 12);
    for (let i = -1; i <= 1; i++) { y.kure(s * 1.08 + i * 0.15, 0.09, 0.56 - Math.abs(i) * 0.05, 0.085, 0.085, 0.13, YESIL, 12, 8); y.kure(s * 1.08 + i * 0.15, 0.08, 0.68 - Math.abs(i) * 0.05, 0.035, 0.035, 0.06, '#f5f0dc', 8, 6); }
    y.grup({ x: s * 0.9, y: MENTESE[1], z: MENTESE[2], rz: (-s * PI) / 2 }, () => y.silindir(0, 0, 0, 0.2, 0.18, 0.12, KOYU, 26).silindir(0, 0.12, 0, 0.09, 0.07, 0.03, '#d9dde2', 18));
  }
});

// Üst çene menteşeye göre çizilir (y 0 ağız hizası, z 0 menteşe)
export const ustAgi = tembel((y) => y.grup({ z: -MENTESE[2] }, () => {
  const boy = (z) => 1 + 0.38 * Math.max(0, -z + 0.15) + 0.2 * Math.max(0, z - 0.55);
  y.ile(MAL.boya);
  katman(y, [[0, 0], [0, 0.4], [-0.005, 0.8], [0, 0.93], [0.03, 0.95]], KIRMIZI);
  katman(y, [[0.02, 0.93], [-0.01, 0.955], [-0.01, 1], [0.05, 1.03], [0.16, 1.03], [0.28, 0.98], [0.38, 0.86], [0.44, 0.66], [0.47, 0.4], [0.48, 0]], YESIL, boy);
  for (let i = 0; i < 4; i++) y.kure(0, -0.005, -0.55 + i * 0.38, 0.42 - i * 0.05, 0.022, 0.05, '#a9141f', 18, 6); // damak kıvrımları
  for (let i = 0; i < 15; i++) { const a = -0.3 + ((PI + 0.6) * i) / 14, [x, z] = hat(a, 0.985); y.grup({ x, y: 0.02, z, rx: PI }, () => y.silindir(0, 0, 0, 0.082, 0.006, 0.2, '#ffffff', 12)); }
  for (const s of [-1, 1]) { y.kure(s * 0.2, 0.55, 0.82, 0.17, 0.13, 0.17, YESIL, 18, 12); y.kure(s * 0.21, 0.6, 0.94, 0.075, 0.065, 0.05, '#0c0d0c', 14, 10); }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) y.kure(s * 0.13, 0.5 + 0.06 * Math.max(0, 1 - i), 0.42 - i * 0.24, 0.06, 0.06, 0.09, KOYU, 10, 8);
}));

// Masadaki örtü: timsah yeşil çuhadan ayrılsın
export const ortuAgi = tembel((y) => { y.ile(MAL.kumas); [[2.28, '#d8c08a'], [2.2, '#1d3a7c'], [1.98, '#d8c08a'], [1.93, '#24468f']].forEach(([r, c], i) => y.loft([[0.004 + i * 0.006, r, r, 0, -0.35], [0.01 + i * 0.006, r, r, 0, -0.35]], c, 64, 1)); });

export const disAgi = tembel((y) => y.ile(MAL.boya).loft([[-0.06, 0.1, 0.1], [0.06, 0.118, 0.112], [0.17, 0.114, 0.106], [0.235, 0.075, 0.07], [0.25, 0.03, 0.03]], null, 20, 4));
export const gozAgi = tembel((y) => { y.ile(MAL.boya).kure(0, 0, 0, 0.27, 0.27, 0.27, '#fffbe8', 26, 18).kure(0, 0, 0.13, 0.155, 0.165, 0.152, '#f2c21c', 20, 14).kure(0, 0, 0.19, 0.065, 0.13, 0.105, '#0a0a0a', 16, 12).kure(0.05, 0.07, 0.275, 0.028, 0.028, 0.02, '#ffffff', 10, 8); });
export const yuvaAgi = tembel((y) => y.ile(MAL.boya).kure(0, -0.12, -0.08, 0.33, 0.32, 0.33, YESIL, 24, 16));
// Göz kapağı: gözün üstüne oturan yarım küre, kalın kaş kenarıyla
export const kapakAgi = tembel((y) => y.ile(MAL.boya).yuzey(30, 10, (u, v) => { const a = u * PI * 2, b = (v * PI) / 2, r = 0.3; return [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r]; }, KOYU).halka(0, 0, 0, 0.295, 0.035, KOYU, 30, 10));
