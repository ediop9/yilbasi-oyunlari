// Tombala'nın modelleri: 10 karakter, masa, kart, taş, torba, ağaç ve rakamlar. Hepsi hesapla üretilir, dosya yoktur.
// Gövde araçları kargasa-model.js'dendir. Renk null ise örneğin rengi (oyuncunun kart rengi) kullanılır.
import { Yapi, MAL, renkOku, GOVDE, tembel } from './kargasa-model.js';

const { govde, sort, kemer, kol, onkol, but, baldir, yuz, biyik, siper, yildizKoy } = GOVDE;
const PI = Math.PI, IKI = PI * 2;
const ALTIN = '#f2b73c', BEYAZ = '#f6f3ea', SIYAH = '#22232c';

// ---------------------------------------------------------------- karakter parçaları

const kep = (y, r, h = 0.345, mal = MAL.kurk) => y.ile(mal).loft([[h, 0.212, 0.204], [h + 0.03, 0.2, 0.192], [0.42, 0.115, 0.112], [0.437, 0.03, 0.03]], r, 32); // başın üstünü örten saç
const uzunSac = (y, r, boy = -0.2) => { y.ile(MAL.kurk).loft([[boy, 0.12, 0.045, 0, -0.17], [boy * 0.4, 0.23, 0.09, 0, -0.14], [0.1, 0.275, 0.15, 0, -0.1], [0.25, 0.272, 0.19, 0, -0.07], [0.36, 0.215, 0.185, 0, -0.03], [0.43, 0.11, 0.11, 0, -0.01]], r, 30); kep(y, r); };
const lule = (y, r, boy = 0.02) => { for (const s of [-1, 1]) y.ile(MAL.kurk).loft([[boy - 0.09, 0.025, 0.025, s * 0.25, 0.07], [boy, 0.05, 0.05, s * 0.258, 0.07], [0.14, 0.05, 0.06, s * 0.25, 0.06], [0.3, 0.05, 0.08, s * 0.2, 0.06]], r, 14); };
const dudak = (y, r = '#c9304c') => { y.ile(MAL.boya).kure(0, 0.096, 0.221, 0.046, 0.013, 0.014, r, 18, 10).kure(0, 0.082, 0.219, 0.034, 0.013, 0.014, r, 16, 10); };
const kirpik = (y) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) y.grup({ x: s * (0.112 + i * 0.017), y: 0.293 - i * 0.019, z: 0.226 - i * 0.012, rz: -s * (0.45 + i * 0.35) }, () => y.ile(MAL.deri).silindir(0, 0, 0, 0.006, 0.002, 0.042, '#1b1410', 6)); };
const yanak = (y, r = '#f0897f') => { for (const s of [-1, 1]) y.ile(MAL.ten).kure(s * 0.148, 0.135, 0.165, 0.038, 0.027, 0.02, r, 14, 10); };
const kupe = (y, f) => { for (const s of [-1, 1]) y.grup({ x: s * 0.268, y: 0.085, z: 0.02 }, () => f(y, s)); };
const gozluk = (y, r, cam = null) => { for (const s of [-1, 1]) { y.grup({ x: s * 0.088, y: 0.225, z: 0.25, rx: PI / 2 }, () => { y.ile(MAL.celik).halka(0, 0, 0, 0.082, 0.011, r, 26, 8); if (cam) y.ile(MAL.buz).silindir(0, -0.005, 0, 0.078, 0.078, 0.01, cam, 24); }); y.ile(MAL.celik).kutu(s * 0.215, 0.232, 0.13, 0.014, 0.014, 0.24, r, 0.005); } y.ile(MAL.celik).kutu(0, 0.232, 0.255, 0.03, 0.012, 0.012, r, 0.004); };
const etek = (y, r) => y.ile(MAL.kumas).yuzey(44, 12, (u, v) => { const t = (u % 1) * IKI, k = 1 - v, d = 0.17 + 0.12 * k + Math.sin(t * 9) * 0.012 * k; return [Math.cos(t) * d, 0.07 - 0.28 * k, Math.sin(t) * d * 0.94]; }, r);
const giysi = (r, ten, ek = {}) => ({
  govde(y) { govde(y, r); sort(y, ek.alt ?? SIYAH); ek.govde?.(y); },
  kol(y) { kol(y, ek.kol ?? r); }, onkol(y) { onkol(y, ek.onkol ?? ek.kol ?? r, ek.onkol === ten ? MAL.ten : MAL.kumas, ten); },
  but(y) { but(y, ek.alt ?? SIYAH); }, baldir(y) { baldir(y, ek.alt ?? SIYAH, MAL.kumas, ek.pabuc ?? '#4d2f1c'); },
});

const TEN = ['#f3c7a5', '#eeb48c', '#c98a5e', '#8f5a3c'];
export const KISILER = [
  { ad: 'Büyücü Fısfıs', ses: 0.6, ...giysi('#5b3aa8', TEN[0], { govde(y) { etek(y, '#5b3aa8'); kemer(y, '#2c1b5c'); y.ile(MAL.kumas).loft([[0.27, 0.155, 0.14], [0.3, 0.165, 0.15], [0.35, 0.09, 0.09]], null, 28); } }),
    bas(y) { yuz(y, TEN[0], { kas: '#cfd6e6', agiz: null, egim: -0.14, kapak: 0.85, burun: 1.5 }); y.ile(MAL.kurk).loft([[-0.24, 0.012, 0.012, 0.03, 0.2], [-0.13, 0.08, 0.05, 0, 0.215], [-0.02, 0.15, 0.08, 0, 0.18], [0.06, 0.18, 0.09, 0, 0.142], [0.1, 0.15, 0.06, 0, 0.13]], '#dfe5f2', 26); biyik(y, '#ffffff', 1.15);
      y.ile(MAL.kumas).yuzey(30, 24, (u, v) => { const a = (u % 1) * IKI, r = 0.236 * (1 - v) ** 0.8 + 0.004, b = Math.max(0, v - 0.5); return [Math.cos(a) * r - b * b * 0.8, 0.3 + v * 0.54 - b * b * 0.35, Math.sin(a) * r * 0.96 - b * 0.1]; }, '#5b3aa8'); siper(y, '#5b3aa8', MAL.kumas, (a, v) => { const r = 0.226 + v * 0.15; return [Math.cos(a) * r, 0.312 + Math.sin(a * 2) * 0.03 * v, Math.sin(a) * r]; });
      y.ile(MAL.kumas).loft([[0.305, 0.238, 0.23], [0.35, 0.226, 0.218]], null, 30, 2); yildizKoy(y, 0, 0.45, 0.18, 0.05, ALTIN, 0, -0.45); yildizKoy(y, 0.12, 0.57, 0.1, 0.03, ALTIN, 0.6, -0.4); } },
  { ad: 'Cadı Pırpır', ses: 1.5, ...giysi('#2b2438', TEN[0], { govde(y) { etek(y, '#2b2438'); kemer(y, '#6bbf3a'); }, onkol: null }),
    bas(y) { uzunSac(y, '#e8702a', -0.24); lule(y, '#e8702a', -0.05); yuz(y, TEN[0], { kas: '#b9501a', agiz: null, egim: 0.16, kapak: 0.95, burun: 1.25 }); kirpik(y); dudak(y, '#7a2d8f'); yanak(y); y.ile(MAL.ten).kure(0.13, 0.1, 0.197, 0.012, 0.012, 0.01, '#8a4a3a', 8, 6);
      y.ile(MAL.kumas).yuzey(28, 22, (u, v) => { const a = (u % 1) * IKI, r = 0.225 * (1 - v) ** 0.9 + 0.004, b = Math.max(0, v - 0.45); return [Math.cos(a) * r + b * b * 0.9, 0.34 + v * 0.5 - b * b * 0.4, Math.sin(a) * r * 0.96]; }, '#2b2438'); siper(y, '#2b2438', MAL.kumas, (a, v) => { const r = 0.215 + v * 0.2; return [Math.cos(a) * r, 0.35 - v * v * 0.03 + Math.sin(a * 3) * 0.02 * v, Math.sin(a) * r]; }); y.ile(MAL.kumas).loft([[0.345, 0.226, 0.218], [0.4, 0.205, 0.198]], null, 30, 2); y.ile(MAL.altin).kutu(0, 0.372, 0.212, 0.085, 0.062, 0.02, ALTIN, 0.01); } },
  { ad: 'Kraliçe Pırlanta', ses: 1.3, ...giysi(null, TEN[1], { govde(y) { etek(y, null); kemer(y, ALTIN, '#e9f4ff'); y.ile(MAL.kurk).halka(0, 0.29, 0, 0.145, 0.04, BEYAZ, 30, 10); y.ile(MAL.isik).kure(0, 0.2, 0.158, 0.026, 0.032, 0.014, '#7fd8ff', 12, 8); }, onkol: BEYAZ }),
    bas(y) { uzunSac(y, '#f3c64e', -0.05); lule(y, '#f3c64e', 0.0); yuz(y, TEN[1], { kas: '#b98a2c', agiz: null, egim: -0.1, kapak: 0.8, burun: 0.8 }); kirpik(y); dudak(y); yanak(y); kupe(y, () => y.ile(MAL.isik).kure(0, 0, 0, 0.02, 0.03, 0.02, '#7fd8ff', 10, 8));
      y.ile(MAL.altin).loft([[0.37, 0.176, 0.17], [0.38, 0.19, 0.184], [0.43, 0.19, 0.184], [0.44, 0.176, 0.17]], ALTIN, 32, 2); for (let i = 0; i < 8; i++) { const a = (i / 8) * IKI + PI / 2, x = Math.cos(a) * 0.186, z = Math.sin(a) * 0.18; y.ile(MAL.altin).silindir(x, 0.42, z, 0.04, 0.004, 0.13, ALTIN, 8); y.ile(MAL.isik).kure(x, 0.56, z, 0.018, 0.018, 0.018, i % 2 ? '#ff6d8a' : '#8fe3ff', 10, 8); } } },
  { ad: 'Kasketli Dede', ses: 0.75, ...giysi('#7d5a3a', TEN[1], { govde(y) { y.ile(MAL.kumas).loft([[0.06, 0.188, 0.172], [0.16, 0.18, 0.162], [0.27, 0.146, 0.13]], '#93a86a', 28); y.ile(MAL.altin); for (let i = 0; i < 3; i++) y.kure(0, 0.09 + i * 0.065, 0.172 - i * 0.012, 0.013, 0.013, 0.008, ALTIN, 8, 6); y.ile(MAL.kumas).halka(0, 0.32, 0, 0.115, 0.034, null, 28, 9); } }),
    bas(y) { yuz(y, TEN[1], { kas: '#f1efe8', agiz: null, egim: -0.2, kapak: 0.95, burun: 1.45 }); biyik(y, '#f4f2ec', 1.25); yanak(y); gozluk(y, '#8a6a3a'); for (const s of [-1, 1]) y.ile(MAL.kurk).kure(s * 0.225, 0.23, -0.05, 0.05, 0.075, 0.09, '#f1efe8', 14, 10);
      y.ile(MAL.kumas).loft([[0.325, 0.232, 0.225], [0.36, 0.262, 0.255, 0, 0.015], [0.41, 0.235, 0.235, 0, 0.02], [0.45, 0.12, 0.12]], '#5d6472', 32); y.grup({ y: 0.34, z: 0.19, rx: 0.2 }, () => y.kure(0, 0, 0.03, 0.17, 0.018, 0.1, '#4b515d', 24, 10)); y.kure(0, 0.462, 0, 0.025, 0.014, 0.025, '#4b515d', 10, 8); } },
  { ad: 'Örgücü Nine', ses: 1.15, ...giysi('#8b4a7a', TEN[0], { govde(y) { etek(y, '#5d3a63'); y.ile(MAL.kurk).loft([[0.14, 0.2, 0.18], [0.24, 0.185, 0.165], [0.34, 0.11, 0.105]], null, 28); y.ile(MAL.altin).kure(0, 0.24, 0.17, 0.024, 0.024, 0.012, ALTIN, 12, 8); } }),
    bas(y) { kep(y, '#d9dbe2', 0.33); y.ile(MAL.kurk).loft([[0.1, 0.262, 0.14, 0, -0.1], [0.25, 0.264, 0.18, 0, -0.075], [0.36, 0.21, 0.18, 0, -0.03], [0.42, 0.1, 0.1]], '#d9dbe2', 28); y.kure(0, 0.47, -0.05, 0.105, 0.09, 0.1, '#d9dbe2', 22, 14); for (const s of [-1, 1]) y.grup({ x: s * 0.03, y: 0.48, z: -0.03, rz: s * 0.9 }, () => y.ile(MAL.ahsap).silindir(0, -0.17, 0, 0.008, 0.008, 0.36, '#c99657', 8)); yuz(y, TEN[0], { kas: '#c9ccd4', agiz: null, egim: -0.22, kapak: 0.9, burun: 1.1 }); gozluk(y, '#c04a6a'); dudak(y, '#c75a6a'); yanak(y); kupe(y, () => y.ile(MAL.boya).kure(0, 0, 0, 0.02, 0.02, 0.02, '#fbf7ef', 10, 8)); } },
  { ad: 'Rockçı Şimşek', ses: 0.95, ...giysi('#23242e', TEN[1], { alt: '#33507d', govde(y) { y.ile(MAL.deri).yuzey(34, 12, (u, v) => { const a = PI * 0.5 + 0.5 + u * (IKI - 1), r = 0.2 - 0.07 * v ** 2.4; return [Math.cos(a) * r, 0.02 + v * 0.31, Math.sin(a) * r * 0.93]; }, '#15161d', false); y.ile(MAL.boya).grup({ y: 0.16, z: 0.175, o: 0.2 }, () => y.levha([[0.12, 0.5], [-0.24, -0.02], [-0.03, -0.02], [-0.14, -0.5], [0.24, 0.09], [0.03, 0.09]], 0.06, '#ffd23c')); } }),
    bas(y) { yuz(y, TEN[1], { kas: SIYAH, agiz: 'acik', egim: 0.2, kapak: 1.1, burun: 1 }); for (let i = 0; i < 7; i++) { const a = -0.75 + i * 0.38, z = Math.cos(a + PI / 2) * -0.2, h = 0.23 + Math.cos(a - 0.3) * 0.17; y.grup({ y: h, z: -Math.sin(a) * -0.2 * -1, rx: -a * 0.85 }, () => y.ile(MAL.kurk).silindir(0, 0, 0, 0.05, 0.004, 0.27, i % 2 ? '#ff3d8b' : '#ff74ad', 10)); void z; } kupe(y, () => y.grup({ rz: PI / 2 }, () => y.ile(MAL.celik).halka(0, 0, 0, 0.026, 0.006, '#d5dce4', 16, 6)));
      for (const s of [-1, 1]) y.ile(MAL.boya).grup({ x: s * 0.088, y: 0.228, z: 0.236, rz: s * 0.08 }, () => y.kutu(0, 0, 0, 0.15, 0.09, 0.05, '#0d0e14', 0.022, 3)); y.kutu(0, 0.245, 0.25, 0.05, 0.018, 0.02, '#0d0e14', 0.006); } },
  { ad: 'Disko Yıldız', ses: 1.4, ...giysi(null, TEN[3], { alt: '#f4f1e8', govde(y) { y.ile(MAL.altin).halka(0, 0.3, 0.02, 0.125, 0.012, ALTIN, 28, 6); yildizKoy(y, 0, 0.17, 0.17, 0.05); kemer(y, ALTIN, '#fff0b0'); }, pabuc: '#f0f0f4' }),
    bas(y) { y.ile(MAL.kurk).kaya(0, 0.3, -0.07, 0.42, 0.37, 0.31, '#3a1f16', 4, 34, 24, 0.12); yuz(y, TEN[3], { kas: '#1e100b', agiz: 'acik', egim: -0.12, kapak: 0.9, burun: 1 }); kirpik(y); for (const s of [-1, 1]) y.ile(MAL.boya).kure(s * 0.08, 0.262, 0.226, 0.062, 0.02, 0.02, '#39c6e8', 14, 8); y.grup({ y: 0.365, rx: 0.12 }, () => y.ile(MAL.kumas).loft([[-0.02, 0.236, 0.226], [0.02, 0.226, 0.216]], null, 32, 2)); kupe(y, () => y.grup({ y: -0.03, rx: 0 }, () => y.grup({ rz: PI / 2, rx: PI / 2 }, () => y.ile(MAL.altin).halka(0, 0, 0, 0.05, 0.009, ALTIN, 20, 6)))); } },
  { ad: 'Kont Dişlek', ses: 0.5, ...giysi('#1d1b26', '#d9dfe8', { govde(y) { y.ile(MAL.kumas).loft([[0.08, 0.13, 0.185], [0.2, 0.09, 0.17], [0.31, 0.05, 0.12]], BEYAZ, 24); y.ile(MAL.isik).kure(0, 0.27, 0.15, 0.024, 0.024, 0.014, '#ff3344', 12, 8); y.ile(MAL.kumas).yuzey(30, 10, (u, v) => { const a = PI * 0.5 + 0.75 + u * (IKI - 1.5), r = 0.21 - 0.02 * v + Math.max(0, v - 0.6) * 0.34; return [Math.cos(a) * r, -0.12 + v * 0.62, Math.sin(a) * r]; }, null, false); } }),
    bas(y) { yuz(y, '#d9dfe8', { kas: '#15131c', agiz: 'acik', egim: 0.3, kapak: 1.05, burun: 1.1 }); for (const s of [-1, 1]) { y.ile(MAL.boya).grup({ x: s * 0.036, y: 0.082, z: 0.232, rx: PI }, () => y.silindir(0, 0, 0, 0.012, 0.001, 0.042, '#ffffff', 8)); y.grup({ x: s * 0.262, y: 0.2, z: -0.01, rz: -s * 0.4 }, () => y.ile(MAL.ten).silindir(0, 0, 0, 0.03, 0.002, 0.09, '#c3cad6', 10)); } y.ile(MAL.deri).loft([[0.2, 0.256, 0.17, 0, -0.09], [0.3, 0.232, 0.2, 0, -0.04], [0.36, 0.2, 0.196, 0, -0.008], [0.42, 0.11, 0.11], [0.437, 0.03, 0.03]], '#15131c', 32); y.grup({ y: 0.335, z: 0.196, rx: -0.35 }, () => y.levha([[-0.075, 0.05], [0, -0.05], [0.075, 0.05]], 0.02, '#15131c')); } },
  { ad: 'Aşçı Kepçe', ses: 0.85, ...giysi(BEYAZ, TEN[2], { alt: '#5a6272', govde(y) { y.ile(MAL.kumas).halka(0, 0.325, 0.004, 0.115, 0.034, null, 28, 9).kure(0, 0.285, 0.13, 0.034, 0.04, 0.026, null, 12, 8); y.ile(MAL.boya); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) y.kure(s * 0.055, 0.07 + i * 0.07, 0.168 - i * 0.012, 0.014, 0.014, 0.01, '#d5483f', 8, 6); } }),
    bas(y) { yuz(y, TEN[2], { kas: '#2b1a12', agiz: 'gulus', egim: -0.15, kapak: 0.8, burun: 1.35 }); biyik(y, '#2b1a12', 1); yanak(y, '#d9775a'); for (const s of [-1, 1]) y.ile(MAL.kurk).kure(s * 0.226, 0.23, -0.05, 0.04, 0.08, 0.1, '#2b1a12', 14, 10); y.ile(MAL.kumas).loft([[0.32, 0.23, 0.222], [0.33, 0.236, 0.228], [0.44, 0.232, 0.224]], BEYAZ, 32, 2); for (let i = 0; i < 7; i++) { const a = (i / 7) * IKI; y.kure(Math.cos(a) * 0.16, 0.52, Math.sin(a) * 0.155, 0.125, 0.115, 0.125, BEYAZ, 18, 12); } y.kure(0, 0.58, 0, 0.17, 0.09, 0.17, BEYAZ, 20, 12); } },
  { ad: 'Uzaylı Zıpzıp', ses: 1.9, ...giysi('#c9d2e4', '#6fcf5a', { alt: '#9aa6bd', govde(y) { y.ile(MAL.celik).halka(0, 0.33, 0, 0.125, 0.026, '#c4ccd6', 28, 8); y.ile(MAL.isik).kure(0, 0.17, 0.165, 0.04, 0.04, 0.018, '#ffd23c', 16, 10); y.ile(MAL.kumas).loft([[0.08, 0.186, 0.17], [0.12, 0.186, 0.168]], null, 28, 1); } }),
    bas(y) { yuz(y, '#6fcf5a', { kas: null, agiz: 'gulus', egim: -0.1, kapak: 0.6, burun: 0, kulak: false }); y.ile(MAL.boya).kure(0, 0.345, 0.155, 0.062, 0.066, 0.052, '#fbfaf6', 20, 14).kure(0, 0.348, 0.203, 0.028, 0.032, 0.013, '#1b1410', 14, 10); for (const s of [-1, 1]) { y.grup({ x: s * 0.1, y: 0.37, rz: -s * 0.4 }, () => { y.ile(MAL.ten).silindir(0, 0, 0, 0.018, 0.012, 0.2, '#57b544', 10); y.ile(MAL.isik).kure(0, 0.225, 0, 0.042, 0.042, 0.042, '#ff7ad1', 16, 12); }); y.ile(MAL.ten).grup({ x: s * 0.27, y: 0.18, rz: -s * 1.1 }, () => y.kure(0, 0.03, 0, 0.032, 0.09, 0.03, '#57b544', 14, 10)); } for (const [a, b] of [[-0.17, 0.09], [0.18, 0.1], [0.15, 0.33]]) y.ile(MAL.ten).kure(a, b, a > 0.16 ? 0.125 : 0.14, 0.026, 0.022, 0.02, '#4da63c', 10, 8); } },
];
const PARCA = ['govde', 'bas', 'kol', 'onkol', 'but', 'baldir'];
export const KISI_PARCA = KISILER.map((k) => Object.fromEntries(PARCA.map((a) => [a, tembel((y) => k[a](y))])));

// ---------------------------------------------------------------- masa ve taşlar

export const MASA_A = 2.55, MASA_B = 2.45;
const elips = (y, l, r, mal, en = 72) => y.ile(mal).loft(l.map(([h, k, c = 0]) => [h, MASA_A * k + c, MASA_B * k + c]), r, en, 2);
export const masaAgi = tembel((y) => {
  elips(y, [[-0.2, 0.97], [-0.17, 1.0], [-0.06, 1.0], [-0.03, 0.985]], '#7b4a28', MAL.ahsap);
  elips(y, [[-0.03, 0.94], [-0.012, 0.94], [-0.002, 0.93]], '#1f6b4a', MAL.kumas);
  y.ile(MAL.altin).yuzey(90, 6, (u, v) => { const a = (u % 1) * IKI, b = (v % 1) * IKI; return [Math.cos(a) * (MASA_A * 0.945 + Math.cos(b) * 0.014), -0.012 + Math.sin(b) * 0.014, Math.sin(a) * (MASA_B * 0.945 + Math.cos(b) * 0.014)]; }, ALTIN);
  y.ile(MAL.ahsap).loft([[-1.2, 0.8, 0.7], [-1.1, 0.7, 0.6], [-0.9, 0.3, 0.3], [-0.2, 0.36, 0.36]], '#5d361b', 30);
});
export const zeminAgi = tembel((y) => { y.ile(MAL.ahsap); for (let i = 0; i < 24; i++) y.kutu(-9.2 + i * 0.8, -1.26, -1, 0.785, 0.1, 18, i % 3 ? '#6d4527' : '#7b5030', 0.01, 1); y.ile(MAL.kumas).loft([[-1.21, 4.1, 3.4], [-1.18, 4.1, 3.4]], '#8d2432', 60, 1); y.ile(MAL.kumas).loft([[-1.18, 3.7, 3.0], [-1.165, 3.7, 3.0]], '#c9a04a', 60, 1).loft([[-1.165, 3.55, 2.86], [-1.15, 3.55, 2.86]], '#7a1c2a', 60, 1); });
export const duvarAgi = tembel((y) => {
  y.ile(MAL.kumas).kutu(0, 1.6, -6, 20, 6, 0.2, '#34407a', 0.02); y.ile(MAL.ahsap).kutu(0, -0.65, -5.86, 20, 1.2, 0.12, '#5d3a22', 0.02).kutu(0, 0.0, -5.84, 20, 0.1, 0.2, '#7b5030', 0.02);
  for (const x of [-2.6, 2.6]) { y.ile(MAL.isik).kutu(x, 1.9, -5.9, 1.5, 1.9, 0.06, '#16275c', 0.02); y.ile(MAL.ahsap); for (const [a, b, w, h] of [[0, 1, 1.74, 0.14], [0, -1, 1.74, 0.14], [-0.8, 0, 0.14, 2.1], [0.8, 0, 0.14, 2.1], [0, 0, 0.07, 2], [0, 0.1, 1.6, 0.07]]) y.kutu(x + a, 1.9 + b, -5.83, w, h, 0.12, '#efe9dc', 0.02); y.ile(MAL.kar).kutu(x, 0.99, -5.76, 1.7, 0.09, 0.2, '#eef4ff', 0.04); }
});
const TELLER = ['#ff5a4a', '#ffd23c', '#4adf7a', '#4ab4ff', '#ff7ad1'];
export const agacAgi = tembel((y) => {
  y.ile(MAL.ahsap).silindir(0, -1.2, 0, 0.14, 0.12, 0.6, '#5d3a22', 12); y.ile(MAL.yaprak);
  for (let k = 0; k < 5; k++) y.yuzey(40, 8, (u, v) => { const a = (u % 1) * IKI, R = 1.15 - k * 0.2, r = R * (1 - v) * (1 + Math.sin(a * 11 + k) * 0.09); return [Math.cos(a) * r, -0.75 + k * 0.52 + v * 0.95 - (1 - v) ** 3 * 0.1, Math.sin(a) * r]; }, k % 2 ? '#2c7a3f' : '#256a37');
  y.ile(MAL.isik); for (let i = 0; i < 46; i++) { const v = i / 46, a = i * 0.72, r = 1.08 * (1 - v * 0.92); y.kure(Math.cos(a) * r, -0.68 + v * 2.55, Math.sin(a) * r, 0.05, 0.05, 0.05, TELLER[i % 5], 10, 8); }
  y.grup({ y: 2.3, o: 0.26 }, () => y.ile(MAL.isik).levha(Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + (i * PI) / 5, k = i % 2 ? 0.45 : 1; return [Math.cos(a) * k, Math.sin(a) * k]; }), 0.3, '#ffd75a', 0.15));
});
export const hediyeAgi = tembel((y) => { y.ile(MAL.boya).kutu(0, 0.25, 0, 0.6, 0.5, 0.6, null, 0.03); y.ile(MAL.altin).kutu(0, 0.25, 0, 0.12, 0.515, 0.615, ALTIN, 0.01).kutu(0, 0.25, 0, 0.615, 0.515, 0.12, ALTIN, 0.01); for (const s of [-1, 1]) y.grup({ x: s * 0.1, y: 0.56, rx: PI / 2, rz: 0 }, () => y.halka(0, 0, 0, 0.09, 0.025, ALTIN, 18, 6)); });
export const ampulAgi = tembel((y) => y.ile(MAL.isik).kure(0, 0, 0, 0.055, 0.075, 0.055, null, 12, 10));

// Kart: 9 x 3 göz, eni 1; yazı bakana doğru düzdür.
export const KART_BOY = 0.42;
export const gozYeri = (s, c) => [(c - 4) * 0.104, (s - 1) * 0.122];
export const kartAgi = tembel((y) => { y.ile(MAL.boya).kutu(0, 0.012, 0, 1, 0.024, KART_BOY, null, 0.012, 2); });
export const gozAgi = tembel((y) => { y.ile(MAL.boya).kutu(0, 0.026, 0, 0.096, 0.006, 0.112, '#fdfaf0', 0.002, 1); });
export const bosGozAgi = tembel((y) => { y.ile(MAL.boya).kutu(0, 0.025, 0, 0.096, 0.004, 0.112, 0.62, 0.002, 1); });
// Taş: üstü düz ahşap fıçı, yarıçap 1
const tas = (en, ara, boru) => tembel((y) => { y.ile(MAL.boya).loft([[-0.5, 0.9, 0.9], [-0.44, 0.98, 0.98], [0, 1.04, 1.04], [0.44, 0.98, 0.98], [0.5, 0.9, 0.9]], '#e2b878', en, ara); y.halka(0, 0.5, 0, 0.8, 0.045, null, en, boru); y.silindir(0, 0.49, 0, 0.78, 0.78, 0.02, '#fbf0d6', en); });
export const tasAgi = tas(32, 2, 6), tasKAgi = tas(14, 1, 3); // K: karttaki minik taş
export const torbaAgi = tembel((y) => { y.ile(MAL.kumas).yuzey(44, 20, (u, v) => { const a = (u % 1) * IKI, k = v < 0.72 ? Math.sin(Math.min(1, v / 0.72 * 0.82 + 0.2) * PI * 0.86) ** 0.6 * 0.42 : 0.2 + (v - 0.72) * 0.45, r = k * (1 + Math.sin(a * 9 + v * 4) * 0.05 * (v > 0.5 ? 1.6 : 0.6)); return [Math.cos(a) * r, v * 0.72, Math.sin(a) * r]; }, '#b3202f'); y.ile(MAL.altin).halka(0, 0.52, 0, 0.215, 0.022, ALTIN, 34, 8); y.ile(MAL.kumas).silindir(0, 0.6, 0, 0.24, 0.24, 0.02, '#2a070c', 26); });

// ---------------------------------------------------------------- rakamlar: boyu 1, masaya yatık ince şerit
const yay = (cx, cy, rx, ry, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * PI) / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
const ALTI = [yay(0, -0.17, 0.235, 0.24, 0, 360, 24), [[0.15, 0.42], [-0.04, 0.29], [-0.17, 0.08], [-0.235, -0.17]]];
const CIZGI = [
  [yay(0, 0, 0.25, 0.41, 0, 360, 28)], [[[-0.17, 0.24], [0.04, 0.41], [0.04, -0.42]]], [[...yay(0, 0.18, 0.225, 0.23, 170, -30, 14), [-0.24, -0.41], [0.26, -0.41]]],
  [yay(-0.01, 0.2, 0.2, 0.21, 150, -90, 16), yay(-0.01, -0.2, 0.24, 0.21, 90, -150, 18)], [[[0.1, -0.42], [0.1, 0.42], [-0.28, -0.16], [0.27, -0.16]]],
  [[[0.22, 0.41], [-0.17, 0.41], [-0.2, 0.05], ...yay(-0.01, -0.16, 0.245, 0.25, 125, -145, 18)]], ALTI, [[[-0.25, 0.41], [0.25, 0.41], [-0.08, -0.42]]],
  [yay(0, 0.21, 0.185, 0.2, 0, 360, 22), yay(0, -0.2, 0.235, 0.21, 0, 360, 24)], ALTI.map((l) => l.map(([a, b]) => [-a, -b])),
];
export const RAKAM = CIZGI.map((l) => tembel((y) => {
  y.ile(MAL.boya);
  for (const p of l) {
    const n = p.length, kapali = Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < 1e-6, K = 0.068, uc = [];
    const yon = (a, b) => { const u = b[0] - a[0], v = b[1] - a[1], k = Math.hypot(u, v) || 1; return [u / k, v / k]; };
    p.forEach((q, i) => {
      const a = i ? yon(p[i - 1], q) : kapali ? yon(p[n - 2], q) : null, b = i < n - 1 ? yon(q, p[i + 1]) : kapali ? yon(q, p[1]) : null;
      const N = a && b ? [-(a[1] + b[1]), a[0] + b[0]] : a ? [-a[1], a[0]] : [-b[1], b[0]], u = Math.hypot(...N) || 1, d = a && b ? Math.max(0.55, Math.sqrt((1 + a[0] * b[0] + a[1] * b[1]) / 2)) : 1, k = K / d / u;
      uc.push([[q[0] + N[0] * k, q[1] + N[1] * k], [q[0] - N[0] * k, q[1] - N[1] * k]].map(([x, z]) => y.kose([x, 0, -z], [0, 1, 0], [-1, 0, 0])));
    });
    for (let i = 0; i < n - 1; i++) y.i.push(uc[i][0], uc[i][1], uc[i + 1][0], uc[i][1], uc[i + 1][1], uc[i + 1][0]);
  }
}));

export const RENKLER = [['Kırmızı', '#d8323c'], ['Mavi', '#2f74d8'], ['Yeşil', '#2c9b54'], ['Turuncu', '#ec7a1c'], ['Mor', '#8045c4'], ['Pembe', '#e34f92'], ['Turkuaz', '#149c9c'], ['Hardal', '#c79312']];
export const RENK3 = RENKLER.map(([, r]) => renkOku(r));
export { Yapi };
