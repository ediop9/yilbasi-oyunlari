// Kargaşa Adası'nın modelleri: hepsi hesapla üretilir, dosya yoktur. Köşe: yer 3, normal 3, renk 3, malzeme 1.
// Renk null ise örneğin rengi (oyuncu rengi) kullanılır. Malzemeler kargasa-cizici.js gölgelendiricisiyle aynıdır; +0.5 üstüne kar yağdırır.
import { rng } from './kargasa-mini.js';
import { YER, SONRA, BUYUT } from './kargasa-kural.js';

export const MAL = { kumas: 0, celik: 1, tas: 2, ahsap: 3, kar: 4, deri: 5, altin: 6, buz: 7, kurk: 8, isik: 9, ten: 10, boya: 11, yaprak: 12, araziKar: 20, araziLav: 21, araziAda: 22 };
export const renkOku = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const birim = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const PI = Math.PI, IKI = PI * 2;
const hash = (x, y, z) => { const q = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return q - Math.floor(q); };
const gur3 = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), y3 = (t) => t * t * (3 - 2 * t), u = y3(x - a), v = y3(y - b), w = y3(z - c), k = (i, j, l) => hash(a + i, b + j, c + l), m = (p, q, t) => p + (q - p) * t; return m(m(m(k(0, 0, 0), k(1, 0, 0), u), m(k(0, 1, 0), k(1, 1, 0), u), v), m(m(k(0, 0, 1), k(1, 0, 1), u), m(k(0, 1, 1), k(1, 1, 1), u), v), w); };

export class Yapi {
  constructor() { this.v = []; this.i = []; this.m = []; this.mal = 0; }
  ile(mal) { this.mal = mal; return this; }
  grup(k, f) { this.m.push(k); f(this); this.m.pop(); return this; }
  _uygula(p, n) {
    for (let q = this.m.length - 1; q >= 0; q--) {
      const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o = 1, sx = 1 } = this.m[q];
      for (const [d, yer] of [[p, true], [n, false]]) {
        if (yer) { d[0] *= o * sx; d[1] *= o; d[2] *= o; } else d[0] *= sx;
        if (rz) { const c = Math.cos(rz), s = Math.sin(rz), a = d[0]; d[0] = a * c - d[1] * s; d[1] = a * s + d[1] * c; }
        if (rx) { const c = Math.cos(rx), s = Math.sin(rx), a = d[1]; d[1] = a * c - d[2] * s; d[2] = a * s + d[2] * c; }
        if (ry) { const c = Math.cos(ry), s = Math.sin(ry), a = d[0]; d[0] = a * c + d[2] * s; d[2] = -a * s + d[2] * c; }
        if (yer) { d[0] += x; d[1] += y; d[2] += z; }
      }
    }
  }
  kose(p, n, renk) { const a = [...p], b = [...n]; this._uygula(a, b); const r = renk === null ? [-1, 0, 0] : typeof renk === 'number' ? [-renk, 0, 0] : renk; this.v.push(...a, ...b, ...r, this.mal); return this.v.length / 10 - 1; }
  izgara(en, boy, f, renk) { // f(i, j) -> [yer, normal, renk?]
    const b = this.v.length / 10;
    for (let j = 0; j <= boy; j++) for (let i = 0; i <= en; i++) { const [p, n, r] = f(i, j); this.kose(p, n, r ?? renk); }
    for (let j = 0; j < boy; j++) for (let i = 0; i < en; i++) { const a = b + j * (en + 1) + i, c = a + en + 1; this.i.push(a, a + 1, c, a + 1, c + 1, c); }
  }
  // Normali kendiliğinden bulunan yüzey; f(u 0-1, v 0-1) -> yer. kapali: u yönünde kapanır.
  yuzey(en, boy, f, renk, kapali = true, renkF = null) {
    const r = typeof renk === 'string' ? renkOku(renk) : renk, P = [];
    for (let j = 0; j <= boy; j++) for (let i = 0; i <= en; i++) P.push(f(i / en, j / boy));
    const al = (i, j) => P[Math.max(0, Math.min(boy, j)) * (en + 1) + (kapali ? (i + en) % en : Math.max(0, Math.min(en, i)))];
    this.izgara(en, boy, (i, j) => {
      const a = al(i - 1, j), b = al(i + 1, j), c = al(i, j - 1), d = al(i, j + 1), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
      let n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]];
      if (Math.hypot(...n) < 1e-9) n = j < boy / 2 ? [0, -1, 0] : [0, 1, 0]; else n = birim(...n);
      return [P[j * (en + 1) + i], n, renkF?.(i / en, j / boy)];
    }, r);
    return this;
  }
  // Kesitlerden gövde: [y, a, b, x, z, k]; k: 1 elips, küçüldükçe köşeli. Uçlar kapanır.
  loft(l, renk, en = 22, ara = 3) {
    const g = [[l[0][0], 0.0001, 0.0001, l[0][3], l[0][4]], ...l, [l.at(-1)[0], 0.0001, 0.0001, l.at(-1)[3], l.at(-1)[4]]].map((k) => [k[0], k[1], k[2], k[3] ?? 0, k[4] ?? 0, k[5] ?? 1]);
    const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), n = g.length - 3, D = [];
    D.push(g[0]);
    for (let i = 1; i <= n; i++) for (let q = 0; q < ara; q++) { const t = q / ara, A = i > 1 ? g[i - 1] : g[i], B = g[i], C = g[i + 1], E = i < n ? g[i + 2] : C; D.push(B.map((_, m) => (m === 5 ? B[5] + (C[5] - B[5]) * t : cr(A[m], B[m], C[m], E[m], t)))); }
    D.push(g[n + 1], g[n + 2]);
    return this.yuzey(en, D.length - 1, (u, v) => { const k = D[Math.round(v * (D.length - 1))], a = u * IKI, c = Math.cos(a), s = Math.sin(a), us = (x) => Math.sign(x) * Math.abs(x) ** k[5]; return [k[3] + us(c) * Math.max(0, k[1]), k[0], k[4] + us(s) * Math.max(0, k[2])]; }, renk);
  }
  kure(x, y, z, rx, ry, rz, renk, en = 18, boy = 12) {
    const r = typeof renk === 'string' ? renkOku(renk) : renk;
    this.izgara(en, boy, (i, j) => { const a = (i / en) * IKI, b = (j / boy) * PI, d = [Math.sin(b) * Math.cos(a), -Math.cos(b), Math.sin(b) * Math.sin(a)]; return [[x + d[0] * rx, y + d[1] * ry, z + d[2] * rz], birim(d[0] / rx, d[1] / ry, d[2] / rz)]; }, r);
    return this;
  }
  kaya(x, y, z, rx, ry, rz, renk, tohum = 1, en = 26, boy = 18, sert = 0.55) { // kırıklı kaya
    return this.yuzey(en, boy, (u, v) => { const a = (u % 1) * IKI, b = v * PI, d = [Math.sin(b) * Math.cos(a), -Math.cos(b), Math.sin(b) * Math.sin(a)], q = gur3(d[0] * 1.6 + tohum * 7, d[1] * 1.6 + 5, d[2] * 1.6 + 9) * 0.6 + gur3(d[0] * 4 + tohum, d[1] * 4, d[2] * 4) * 0.4, k = 1 - sert * 0.5 + Math.round(q * 5) / 5 * sert * 0.7 + q * sert * 0.3; return [x + d[0] * rx * k, y + d[1] * ry * k, z + d[2] * rz * k]; }, renk);
  }
  kutu(x, y, z, w, h, d, renk, r = 0.02, k = 2) {
    const c = typeof renk === 'string' ? renkOku(renk) : renk, A = [], B = [];
    r = Math.min(r, w / 2, h / 2, d / 2);
    for (let q = 0; q < 4; q++) for (let i = 0; i <= k; i++) { const a = ((q + i / k) * PI) / 2; A.push([Math.cos(a), Math.sin(a), q === 0 || q === 3 ? 1 : -1, q < 2 ? 1 : -1]); }
    A.push(A[0]);
    for (let q = 0; q < 2; q++) for (let i = 0; i <= k; i++) { const b = ((q + i / k) * PI) / 2; B.push([Math.sin(b), -Math.cos(b), q ? 1 : -1]); }
    this.izgara(A.length - 1, B.length - 1, (i, j) => { const [ca, sa, ix, iz] = A[i], [sb, cb, iy] = B[j], n = [sb * ca, cb, sb * sa]; return [[x + ix * (w / 2 - r) + n[0] * r, y + iy * (h / 2 - r) + n[1] * r, z + iz * (d / 2 - r) + n[2] * r], n]; }, c);
    for (const s of [-1, 1]) { const l = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.kose([x + a * (w / 2 - r), y + s * (h / 2), z + b * (d / 2 - r)], [0, s, 0], c)); this.i.push(l[0], l[1], l[2], l[0], l[2], l[3]); }
    return this;
  }
  silindir(x, y, z, a, b, h, renk, en = 18, kapak = true) {
    const c = typeof renk === 'string' ? renkOku(renk) : renk, e = (a - b) / h, l = Math.hypot(1, e);
    this.izgara(en, 1, (i, j) => { const t = (i / en) * IKI, r = j ? b : a; return [[x + Math.cos(t) * r, y + j * h, z + Math.sin(t) * r], [Math.cos(t) / l, e / l, Math.sin(t) / l]]; }, c);
    if (kapak) for (const [r, yy, s] of [[a, y, -1], [b, y + h, 1]]) if (r > 0.001) {
      const m = this.kose([x, yy, z], [0, s, 0], c), k = [];
      for (let i = 0; i <= en; i++) { const t = (i / en) * IKI; k.push(this.kose([x + Math.cos(t) * r, yy, z + Math.sin(t) * r], [0, s, 0], c)); }
      for (let i = 0; i < en; i++) this.i.push(m, k[i], k[i + 1]);
    }
    return this;
  }
  halka(x, y, z, R, r, renk, en = 28, boy = 8, yay = 1) {
    const c = typeof renk === 'string' ? renkOku(renk) : renk;
    this.izgara(en, boy, (i, j) => { const a = (i / en) * IKI * yay, b = (j / boy) * IKI, d = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]; return [[x + Math.cos(a) * R + d[0] * r, y + d[1] * r, z + Math.sin(a) * R + d[2] * r], d]; }, c);
    return this;
  }
  // xy düzlemindeki çokgen; pah > 0 ise kenarı bıçak gibi incelir
  levha(noktalar, kalin, renk, pah = 0) {
    const c = typeof renk === 'string' ? renkOku(renk) : renk, n = noktalar.length, mx = noktalar.reduce((a, p) => a + p[0], 0) / n, my = noktalar.reduce((a, p) => a + p[1], 0) / n;
    const ic = noktalar.map(([x, y]) => [mx + (x - mx) * (1 - pah), my + (y - my) * (1 - pah)]), dk = pah ? kalin * 0.08 : kalin / 2;
    for (const s of [1, -1]) {
      const m = this.kose([mx, my, s * kalin / 2], [0, 0, s], c), k = ic.map(([x, y]) => this.kose([x, y, s * kalin / 2], [0, 0, s], c)); for (let i = 0; i < n; i++) this.i.push(m, k[i], k[(i + 1) % n]);
      if (pah) noktalar.forEach((p, i) => { const q = noktalar[(i + 1) % n], a = ic[i], b = ic[(i + 1) % n], d = birim(q[1] - p[1], p[0] - q[0], 0), N = birim(d[0] * 0.5, d[1] * 0.5, s), l = [[...a, s * kalin / 2], [...b, s * kalin / 2], [...q, s * dk], [...p, s * dk]].map((w) => this.kose(w, N, c)); this.i.push(l[0], l[1], l[2], l[0], l[2], l[3]); });
    }
    noktalar.forEach(([x, y], i) => { const [a, b] = noktalar[(i + 1) % n], d = birim(b - y, x - a, 0), k = [[x, y, 1], [a, b, 1], [a, b, -1], [x, y, -1]].map(([p, q, s]) => this.kose([p, q, s * dk], d, c)); this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); });
    return this;
  }
  bitir() { return { v: new Float32Array(this.v), i: new Uint32Array(this.i) }; }
}
const yap = (f) => { const y = new Yapi(); f(y); return y.bitir(); };
export const tembel = (f) => { let a = null; return () => (a ??= yap(f)); };
const malli = (f) => { const l = {}; return (m = 'tas') => (l[m] ??= yap((y) => { y.ile(MAL[m] ?? 0); f(y); })); };

// Renkler: sıcak, temiz, güneşli
const C = { celik: '#b9c2cc', koyu: '#4c525c', altin: '#f2b73c', bronz: '#c98a3f', deri: '#8a5530', deriK: '#4d2f1c', odun: '#a8713c', odunA: '#c99657', odunK: '#6f4626', beyaz: '#f4f1e8', krem: '#f0ddb4', lacivert: '#22335c', siyah: '#23252d', ten1: '#eeb48c', ten2: '#c98a5e', ten3: '#8f5a3c', ten4: '#f3c7a5', tas: '#b9a78c', tasK: '#8d7d68', yesil: '#3f9b3c', kir: '#e2473f', haki: '#c8ab72' };
const kilicA = (y, boy = 0.62, en = 0.03) => { y.ile(MAL.celik).yuzey(8, 16, (u, v) => { const k = v * boy + 0.05, e = en * (0.8 + v * 0.7) * (v > 0.85 ? (1 - v) / 0.15 : 1), a = (u % 1) * IKI; return [Math.cos(a) * e - v * v * 0.13, k, Math.sin(a) * 0.009]; }, '#d5dce4'); y.ile(MAL.altin).halka(0, 0.0, 0, 0.055, 0.012, C.altin, 18, 6).silindir(0, 0.035, 0, 0.05, 0.05, 0.016, C.altin, 16); y.ile(MAL.deri).silindir(0, -0.1, 0, 0.017, 0.017, 0.14, C.deriK, 10); };

// ---------------------------------------------------------------- karakterler: yuvarlak hatlı, büyük başlı, yumuşak eklemli
// Başlangıçlar: gövde kalçada, baş boyunda, kol omuzda, önkol dirsekte, bacak kalçada, baldır dizde. Yüz +z.
const govde = (y, r, mal = MAL.kumas, k = 1) => y.ile(mal).loft([[-0.1, 0.1 * k, 0.09 * k], [-0.05, 0.158 * k, 0.142 * k], [0.05, 0.182 * k, 0.166 * k], [0.16, 0.172 * k, 0.154 * k], [0.26, 0.142 * k, 0.126 * k], [0.33, 0.1 * k, 0.092 * k], [0.36, 0.06, 0.06]], r, 28);
const sort = (y, r, mal = MAL.kumas) => y.ile(mal).loft([[-0.112, 0.104, 0.096], [-0.055, 0.164, 0.148], [0.02, 0.184, 0.168], [0.045, 0.186, 0.17], [0.05, 0.17, 0.155]], r, 28);
const kemer = (y, r = C.deriK, toka = C.altin) => { y.ile(MAL.deri).loft([[0.02, 0.186, 0.17], [0.03, 0.193, 0.177], [0.062, 0.192, 0.176], [0.07, 0.184, 0.168]], r, 28, 2); if (toka) y.ile(MAL.altin).kutu(0, 0.046, 0.178, 0.07, 0.056, 0.022, toka, 0.01); };
const kol = (y, r, mal = MAL.kumas) => y.ile(mal).loft([[-0.165, 0.044, 0.044], [-0.1, 0.05, 0.05], [-0.03, 0.058, 0.058], [0.02, 0.054, 0.054], [0.045, 0.03, 0.03]], r, 16);
const el = (y, r, mal = MAL.ten) => { y.ile(mal).loft([[-0.235, 0.022, 0.03], [-0.205, 0.05, 0.056], [-0.165, 0.054, 0.058], [-0.125, 0.038, 0.04]], r, 16); y.grup({ x: 0, y: -0.165, z: 0.045, rx: -0.6 }, () => y.kure(0, 0, 0.012, 0.02, 0.022, 0.034, r, 10, 8)); };
const onkol = (y, r, mal = MAL.kumas, e = C.ten1, em = MAL.ten) => { y.ile(mal).loft([[-0.13, 0.046, 0.046], [-0.12, 0.05, 0.05], [-0.05, 0.046, 0.046], [0.02, 0.044, 0.044]], r, 16); el(y, e, em); };
const but = (y, r, mal = MAL.kumas) => y.ile(mal).loft([[-0.165, 0.058, 0.058], [-0.08, 0.068, 0.068], [0.0, 0.078, 0.078], [0.04, 0.05, 0.05]], r, 16);
const baldir = (y, r, mal = MAL.kumas, pabuc = C.deriK, taban = C.krem) => { y.ile(mal).loft([[-0.12, 0.05, 0.05], [-0.05, 0.055, 0.055], [0.025, 0.055, 0.055]], r, 16); y.ile(MAL.deri).loft([[-0.185, 0.064, 0.108, 0, 0.034, 0.85], [-0.165, 0.07, 0.115, 0, 0.035, 0.88], [-0.13, 0.066, 0.09, 0, 0.022], [-0.095, 0.058, 0.06, 0, 0.002], [-0.075, 0.06, 0.061]], pabuc, 20); y.ile(MAL.boya).loft([[-0.2, 0.068, 0.112, 0, 0.034, 0.85], [-0.182, 0.071, 0.117, 0, 0.034, 0.85]], taban, 20, 1); };
const kapakGoz = (y, x, yy, z, r, kesik, egim) => y.grup({ x, y: yy, z, rz: egim }, () => y.ile(MAL.ten).yuzey(18, 7, (u, v) => { const a = (u % 1) * IKI, b = v * kesik; return [Math.sin(b) * Math.cos(a) * 0.077, Math.cos(b) * 0.094, Math.sin(b) * Math.sin(a) * 0.066]; }, r));
// agiz: 'gulus' | 'acik' | 'duz' | null; kapak: göz kapağının inme miktarı, egim > 0 kararlı bakış
const yuz = (y, ten, { kas = '#3b2618', agiz = 'gulus', kapak = 1.05, egim = 0.12, burun = 1, kulak = true, sag = true, bakis = 0 } = {}) => {
  y.ile(MAL.ten).loft([[-0.03, 0.08, 0.08], [0.02, 0.18, 0.168], [0.1, 0.236, 0.218], [0.2, 0.246, 0.228], [0.3, 0.216, 0.204], [0.38, 0.135, 0.13], [0.415, 0.05, 0.05]], ten, 32);
  const koyu = renkOku(ten).map((v, i) => v * [0.93, 0.76, 0.7][i]);
  if (burun) y.kure(0, 0.152, 0.236, 0.036 * burun, 0.031 * burun, 0.036 * burun, koyu, 16, 12);
  if (kulak) for (const s of [-1, 1]) y.kure(s * 0.244, 0.165, -0.005, 0.03, 0.048, 0.036, koyu, 14, 10);
  for (const s of sag ? [-1, 1] : [1]) {
    y.ile(MAL.boya).kure(s * 0.08, 0.232, 0.178, 0.071, 0.087, 0.06, '#fbfaf6', 22, 16); y.kure(s * 0.069 + bakis, 0.226, 0.2285, 0.031, 0.04, 0.0145, '#1b1410', 16, 12); y.ile(MAL.isik).kure(s * 0.069 + bakis + 0.01, 0.243, 0.2415, 0.0095, 0.0115, 0.004, '#ffffff', 8, 6);
    if (kapak) kapakGoz(y, s * 0.08, 0.232, 0.178, ten, kapak, s * egim);
    if (kas) y.grup({ x: s * 0.085, y: 0.335, z: 0.196, rz: s * egim * 1.6, rx: -0.35 }, () => y.ile(MAL.kurk).kure(0, 0, 0, 0.058, 0.015, 0.018, kas, 16, 10));
  }
  y.ile(MAL.deri);
  if (agiz === 'gulus') y.grup({ y: 0.093, z: 0.216, rx: PI / 2 + 0.22 }, () => y.halka(0, 0, 0, 0.062, 0.008, '#5a2018', 20, 7, 0.5));
  if (agiz === 'acik') { y.yuzey(20, 6, (u, v) => { const t = u * PI, k = v; return [Math.cos(t) * 0.075 * k, 0.092 - Math.sin(t) * 0.062 * k, 0.2235 - Math.sin(t) * k * 0.019 - (Math.cos(t) * k) ** 2 * 0.012]; }, '#5a1512', false); y.ile(MAL.boya).kutu(0, 0.085, 0.221, 0.118, 0.018, 0.014, '#fdfcf7', 0.006); }
  if (agiz === 'duz') y.grup({ y: 0.078, z: 0.219, rz: 0.12 }, () => y.kutu(0, 0, 0, 0.075, 0.013, 0.012, '#5a2018', 0.006));
};
const biyik = (y, r, o = 1) => { for (const s of [-1, 1]) y.ile(MAL.kurk).yuzey(12, 12, (u, v) => { const a = (u % 1) * IKI, t = v * 0.13 * o, k = 0.026 * Math.sin(Math.min(1, v * 0.9 + 0.12) * PI) ** 0.7; return [s * (t + 0.002), 0.115 - v * 0.022 + v * v * 0.05 * o + Math.cos(a) * k, 0.237 - v * v * 0.05 + Math.sin(a) * k * 0.8]; }, r); };
const siper = (y, r, mal, f, en = 40, boy = 8) => y.ile(mal).yuzey(en, boy, (u, v) => f((u % 1) * IKI, v), r); // şapka kenarı: f(açı, dışa 0-1)
const yildiz = (n = 5, R = 1, r = 0.45) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + (i * PI) / n, k = i % 2 ? r : R; return [Math.cos(a) * k, Math.sin(a) * k]; });
const yildizKoy = (y, x, yy, z, o, r = C.altin, ry = 0, rx = 0) => y.grup({ x, y: yy, z, o, ry, rx }, () => y.ile(MAL.altin).levha(yildiz(), 0.35, r, 0.15));

export const GOVDE = { govde, sort, kemer, kol, onkol, but, baldir, yuz, biyik, siper, yildizKoy }; // tombala-model.js de kullanır

const SAVASCI = [
  { // Korsan
    govde(y) { govde(y, C.beyaz); for (let i = 0; i < 4; i++) y.ile(MAL.kumas).loft([[0.075 + i * 0.055, 0.1815 - i * i * 0.0036, 0.1655 - i * i * 0.0036], [0.1 + i * 0.055, 0.179 - i * i * 0.0042, 0.162 - i * i * 0.0042]], C.lacivert, 26, 1); sort(y, C.deriK); y.ile(MAL.kumas).yuzey(34, 14, (u, v) => { const a = PI * 0.5 + 0.62 + u * (IKI - 1.24), k = 1 - v, r = 0.2 - 0.075 * v ** 2.2 + k ** 3 * 0.03; return [Math.cos(a) * r, -0.17 + v * 0.5, Math.sin(a) * r * 0.93]; }, null, false); y.ile(MAL.altin); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) y.kure(s * (0.122 - i * 0.004), 0.05 + i * 0.075, 0.163 - i * 0.014, 0.014, 0.014, 0.01, C.altin, 10, 8); kemer(y); },
    bas(y) { yuz(y, C.ten1, { kas: '#2b1a12', agiz: 'acik', egim: 0.2, sag: false }); y.ile(MAL.deri).grup({ x: -0.08, y: 0.232, z: 0.2 }, () => y.kure(0, 0, 0, 0.075, 0.075, 0.042, C.siyah, 20, 12)); y.grup({ y: 0.25, rz: -0.24 }, () => y.halka(0, 0, 0, 0.238, 0.01, C.siyah, 36, 6)); y.ile(MAL.kurk).loft([[-0.075, 0.02, 0.02, 0, 0.21], [-0.02, 0.07, 0.045, 0, 0.19], [0.025, 0.1, 0.06, 0, 0.165]], '#2b1a12', 20); y.ile(MAL.deri).loft([[0.29, 0.232, 0.22], [0.36, 0.226, 0.214], [0.45, 0.19, 0.18], [0.5, 0.1, 0.1]], C.lacivert, 30); siper(y, C.lacivert, MAL.deri, (a, v) => { const kk = 0.5 + 0.5 * Math.cos(3 * (a - PI / 2)), r = 0.215 + v * (0.1 + kk * 0.07); return [Math.cos(a) * r, 0.31 + v * v * (0.2 - kk * 0.13), Math.sin(a) * r]; }, 54, 8); y.ile(MAL.altin).yuzey(54, 6, (u, v) => { const a = (u % 1) * IKI, b = (v % 1) * IKI, kk = 0.5 + 0.5 * Math.cos(3 * (a - PI / 2)), r = 0.315 + kk * 0.07 + Math.cos(b) * 0.011; return [Math.cos(a) * r, 0.51 - kk * 0.13 + Math.sin(b) * 0.011, Math.sin(a) * r]; }, C.altin); y.ile(MAL.boya).grup({ y: 0.42, z: 0.2, rx: -0.3 }, () => { y.kure(0, 0.02, 0, 0.046, 0.042, 0.022, C.beyaz, 16, 10).kutu(0, -0.024, 0.002, 0.044, 0.03, 0.024, C.beyaz, 0.01); for (const s of [-1, 1]) y.kure(s * 0.017, 0.018, 0.019, 0.011, 0.012, 0.006, C.lacivert, 8, 6); }); y.ile(MAL.altin).grup({ x: 0.255, y: 0.1, rz: PI / 2 }, () => y.halka(0, 0, 0, 0.026, 0.006, C.altin, 16, 6)); },
    kol(y) { kol(y, null); }, onkol(y) { onkol(y, null, MAL.kumas, C.ten1); y.ile(MAL.altin).halka(0, -0.12, 0, 0.05, 0.009, C.altin, 20, 6); }, but(y) { but(y, C.deriK); }, baldir(y) { baldir(y, C.siyah, MAL.deri, C.siyah, C.odun); },
  },
  { // Astronot
    govde(y) { govde(y, C.beyaz, MAL.kumas, 1.06); y.ile(MAL.kumas).loft([[0.1, 0.193, 0.176], [0.12, 0.197, 0.18], [0.15, 0.193, 0.175]], null, 28, 2); y.ile(MAL.boya).kutu(0, 0.2, 0.158, 0.15, 0.1, 0.045, '#cfd5dc', 0.02); y.ile(MAL.isik); [['#ff5a4a', -0.045], ['#ffd23c', 0], ['#4adf7a', 0.045]].forEach(([r, x]) => y.kure(x, 0.215, 0.183, 0.014, 0.014, 0.008, r, 10, 8)); y.ile(MAL.boya).kutu(0, 0.16, -0.19, 0.25, 0.3, 0.12, '#dfe4ea', 0.045, 4); y.kutu(0, 0.16, -0.255, 0.16, 0.06, 0.02, null, 0.01); y.ile(MAL.celik).halka(0, 0.335, 0, 0.13, 0.03, C.celik, 30, 10); },
    bas(y) { yuz(y, C.ten3, { agiz: 'gulus', egim: -0.14, kapak: 0.55, kulak: false }); y.ile(MAL.boya).yuzey(38, 18, (u, v) => { const a = (u % 1) * IKI, b = 0.86 + v * (PI - 0.86); return [Math.sin(b) * Math.cos(a) * 0.298, 0.195 + Math.sin(b) * Math.sin(a) * 0.285, Math.cos(b) * 0.29 + 0.0]; }, '#f6f7f9'); y.grup({ y: 0.195, z: 0.19, rx: PI / 2 }, () => y.halka(0, 0, 0, 0.226, 0.024, null, 40, 10)); y.ile(MAL.boya); for (const s of [-1, 1]) y.grup({ x: s * 0.285, y: 0.19, rz: PI / 2 }, () => y.silindir(0, -0.03, 0, 0.06, 0.06, 0.06, '#cfd5dc', 20)); y.ile(MAL.celik).silindir(0.285, 0.23, 0, 0.007, 0.005, 0.22, C.celik, 8); y.ile(MAL.isik).kure(0.285, 0.465, 0, 0.02, 0.02, 0.02, '#ff5a4a', 10, 8); },
    kol(y) { kol(y, C.beyaz); y.ile(MAL.kumas).halka(0, -0.08, 0, 0.05, 0.012, null, 20, 6); }, onkol(y) { onkol(y, C.beyaz, MAL.kumas, null, MAL.kumas); y.ile(MAL.celik).halka(0, -0.125, 0, 0.046, 0.011, C.celik, 20, 6); }, but(y) { but(y, C.beyaz); }, baldir(y) { baldir(y, C.beyaz, MAL.kumas, '#dfe4ea', null); y.ile(MAL.kumas).halka(0, -0.03, 0, 0.055, 0.012, null, 20, 6); },
  },
  { // Boksör
    govde(y) { govde(y, C.ten2, MAL.ten, 1.04); y.ile(MAL.ten); for (const s of [-1, 1]) y.kure(s * 0.062, 0.215, 0.105, 0.066, 0.05, 0.04, C.ten2, 16, 12); sort(y, null); y.ile(MAL.kumas).loft([[0.03, 0.189, 0.172], [0.045, 0.194, 0.177], [0.08, 0.191, 0.174], [0.09, 0.182, 0.165]], C.beyaz, 28, 2); yildizKoy(y, 0, 0.06, 0.18, 0.034); },
    bas(y) { yuz(y, C.ten2, { kas: '#2b1a12', agiz: 'duz', egim: 0.32, kapak: 1.2, burun: 1.15 }); y.ile(MAL.deri).yuzey(38, 14, (u, v) => { const a = PI * 0.5 + 0.02 + u * (IKI - 0.04), on = Math.max(0, Math.sin(a)) ** 3, alt = 0.05 + on * 0.275, yy = alt + v * (0.425 - alt), k = Math.max(0, Math.min(1, (yy - 0.19) / 0.245)), r = (yy < 0.19 ? 1 : Math.sqrt(1 - k * k * 0.98)); return [Math.cos(a) * 0.264 * r, yy, Math.sin(a) * 0.246 * r]; }, null, false); for (const s of [-1, 1]) y.kure(s * 0.215, 0.12, 0.1, 0.05, 0.09, 0.075, null, 16, 12); y.kutu(0, 0.352, 0.205, 0.17, 0.05, 0.035, C.beyaz, 0.016); },
    kol(y) { kol(y, C.ten2, MAL.ten); }, onkol(y) { y.ile(MAL.ten).loft([[-0.1, 0.042, 0.042], [0.02, 0.046, 0.046]], C.ten2, 14); y.ile(MAL.deri).loft([[-0.29, 0.05, 0.056], [-0.255, 0.093, 0.1], [-0.19, 0.105, 0.112], [-0.135, 0.076, 0.08], [-0.115, 0.06, 0.06]], null, 24); y.kure(0, -0.175, 0.098, 0.036, 0.062, 0.036, null, 14, 10); y.ile(MAL.kumas).loft([[-0.13, 0.062, 0.062], [-0.115, 0.067, 0.067], [-0.075, 0.062, 0.062], [-0.07, 0.05, 0.05]], C.beyaz, 20, 2); }, but(y) { but(y, null); }, baldir(y) { baldir(y, C.beyaz, MAL.kumas, null, C.beyaz); },
  },
  { // Ninja
    govde(y) { govde(y, null); y.ile(MAL.kumas); for (const s of [-1, 1]) y.yuzey(4, 12, (u, v) => { const t = v, x = s * (0.1 - t * 0.17) + (u - 0.5) * 0.05, yy = 0.33 - t * 0.25, z = 0.108 + Math.sin(t * 1.9 + 0.2) * 0.064; return [x, yy, z + 0.004]; }, C.siyah, false); sort(y, null); kemer(y, C.siyah, null); y.kure(0.05, 0.045, 0.182, 0.03, 0.024, 0.02, C.siyah, 12, 8); for (const [x, r] of [[0.035, 0.12], [0.075, 0.4]]) y.grup({ x, y: 0.03, z: 0.18, rz: r }, () => y.kutu(0, -0.075, 0, 0.034, 0.14, 0.01, C.siyah, 0.005)); y.grup({ x: 0.01, y: 0.2, z: -0.165, rz: 0.75 }, () => { y.ile(MAL.ahsap).kutu(0, 0, 0, 0.034, 0.5, 0.03, C.siyah, 0.012); y.ile(MAL.kumas).silindir(0, 0.25, 0, 0.018, 0.018, 0.12, C.beyaz, 10); }); },
    bas(y) { yuz(y, C.ten4, { kas: C.siyah, agiz: null, egim: 0.34, kapak: 1.25, burun: 0, kulak: false }); y.ile(MAL.kumas).loft([[-0.03, 0.1, 0.1], [0.02, 0.194, 0.182], [0.09, 0.247, 0.231], [0.145, 0.256, 0.239], [0.152, 0.24, 0.226]], null, 34); y.loft([[0.312, 0.215, 0.205], [0.318, 0.226, 0.214], [0.36, 0.178, 0.17], [0.41, 0.075, 0.072], [0.425, 0.02, 0.02]], null, 34); y.yuzey(26, 6, (u, v) => { const a = PI * 0.5 + 1.02 + u * (IKI - 2.04); return [Math.cos(a) * 0.256, 0.135 + v * 0.2, Math.sin(a) * 0.238]; }, null, false); y.loft([[0.318, 0.226, 0.214], [0.33, 0.232, 0.22], [0.362, 0.206, 0.196], [0.368, 0.18, 0.17]], C.siyah, 34, 2); for (const s of [0, 1]) y.yuzey(6, 12, (u, v) => [0.02 + s * 0.05 + v * 0.05 * (s ? 1 : -1), 0.345 - v * 0.13 + (u - 0.5) * 0.06 * (1 - v * 0.3), -0.2 - v * 0.2 - Math.sin(v * 5 + s * 2) * 0.02], C.siyah, false); y.kure(0.02, 0.342, -0.205, 0.035, 0.03, 0.025, C.siyah, 12, 8); },
    kol(y) { kol(y, null); }, onkol(y) { onkol(y, C.siyah, MAL.kumas, C.ten4); }, but(y) { but(y, null); }, baldir(y) { baldir(y, C.siyah, MAL.kumas, C.siyah, '#3b3e4a'); },
  },
  { // Kaşif
    govde(y) { govde(y, C.haki); sort(y, '#8f7443'); y.ile(MAL.kumas); for (const s of [-1, 1]) y.kutu(s * 0.075, 0.19, 0.137, 0.075, 0.075, 0.03, '#b89a60', 0.012).kutu(s * 0.075, 0.22, 0.15, 0.08, 0.024, 0.018, '#a88a50', 0.008); kemer(y, C.deri, C.altin); y.ile(MAL.kumas).halka(0, 0.325, 0.006, 0.112, 0.038, null, 30, 10).kure(0, 0.29, 0.135, 0.034, 0.045, 0.026, null, 14, 10); y.ile(MAL.deri).kutu(0, 0.13, -0.2, 0.26, 0.29, 0.13, null, 0.05, 4).kutu(0, 0.09, -0.275, 0.17, 0.12, 0.05, C.deri, 0.02); y.ile(MAL.kumas).grup({ y: 0.32, z: -0.2, rz: PI / 2 }, () => y.silindir(0, -0.17, 0, 0.052, 0.052, 0.34, '#7f9b58', 18)); for (const s of [-1, 1]) y.ile(MAL.deri).yuzey(4, 14, (u, v) => { const a = v * PI; return [s * 0.115 + (u - 0.5) * 0.04, 0.09 + Math.sin(a) * 0.235, Math.cos(a) * 0.158]; }, C.deri, false); },
    bas(y) { yuz(y, C.ten1, { kas: '#a3642c', agiz: null, egim: -0.12, kapak: 0.85, burun: 1.25 }); biyik(y, '#b06f33', 1.1); y.ile(MAL.kumas).loft([[0.295, 0.236, 0.226], [0.35, 0.226, 0.216], [0.43, 0.17, 0.165], [0.475, 0.07, 0.07]], C.haki, 32); y.kure(0, 0.478, 0, 0.026, 0.018, 0.026, C.deri, 12, 8); y.ile(MAL.deri).loft([[0.3, 0.238, 0.228], [0.31, 0.242, 0.232], [0.345, 0.236, 0.225], [0.35, 0.22, 0.21]], null, 32, 2); siper(y, C.haki, MAL.kumas, (a, v) => { const r = 0.225 + v * 0.12, on = Math.sin(a); return [Math.cos(a) * r, 0.31 - v * v * 0.045 - Math.abs(on) * v * 0.02, on * r * 1.04]; }); },
    kol(y) { kol(y, C.haki); }, onkol(y) { onkol(y, C.ten1, MAL.ten); y.ile(MAL.kumas).halka(0, 0.0, 0, 0.044, 0.016, C.haki, 18, 7); y.ile(MAL.deri).halka(0, -0.115, 0, 0.045, 0.01, C.deri, 18, 6); }, but(y) { but(y, '#8f7443'); }, baldir(y) { baldir(y, C.krem, MAL.kumas, C.deri, C.deriK); },
  },
  { // Sihirbaz
    govde(y) { govde(y, null); y.ile(MAL.kumas).yuzey(56, 14, (u, v) => { const t = (u % 1) * IKI, k = 1 - v, d = 0.176 + 0.085 * k ** 0.9 + Math.sin(t * 8) * 0.012 * k; return [Math.cos(t) * d, 0.07 - 0.29 * k, Math.sin(t) * d * 0.94]; }, null); y.loft([[0.27, 0.15, 0.135], [0.3, 0.158, 0.142], [0.335, 0.125, 0.115], [0.35, 0.09, 0.09]], C.lacivert, 30); y.ile(MAL.altin).halka(0, 0.287, 0, 0.15, 0.009, C.altin, 34, 6); kemer(y, C.lacivert, C.altin); for (const [a, h] of [[1.0, -0.08], [2.2, -0.1], [0.2, -0.02], [3.0, -0.04]]) yildizKoy(y, Math.cos(a) * 0.232, h, Math.sin(a) * 0.222, 0.03, C.altin, PI / 2 - a, 0.3); },
    bas(y) { yuz(y, C.ten4, { kas: '#eceae4', agiz: null, egim: -0.16, kapak: 0.9, burun: 1.5 }); y.ile(MAL.kurk).loft([[-0.17, 0.014, 0.012, 0, 0.21], [-0.1, 0.07, 0.045, 0, 0.215], [-0.02, 0.13, 0.075, 0, 0.18], [0.05, 0.17, 0.09, 0, 0.142], [0.1, 0.15, 0.06, 0, 0.13]], '#f2f0ea', 26); biyik(y, '#ffffff', 1.05); y.ile(MAL.kumas).yuzey(30, 22, (u, v) => { const a = (u % 1) * IKI, r = 0.234 * (1 - v) ** 0.86 + 0.003, b = Math.max(0, v - 0.45); return [Math.cos(a) * r + b * b * 0.55, 0.3 + v * 0.46 - b * b * 0.22 + Math.sin(v * 26) * 0.004, Math.sin(a) * r * 0.96 - b * 0.12]; }, null); siper(y, null, MAL.kumas, (a, v) => { const r = 0.226 + v * 0.13; return [Math.cos(a) * r, 0.312 - v * 0.012 + Math.sin(a * 3) * 0.022 * v, Math.sin(a) * r]; }); y.ile(MAL.kumas).loft([[0.305, 0.236, 0.228], [0.315, 0.24, 0.231], [0.355, 0.222, 0.214], [0.36, 0.2, 0.19]], C.lacivert, 32, 2); yildizKoy(y, 0, 0.44, 0.172, 0.045, C.altin, 0, -0.45); yildizKoy(y, 0.13, 0.385, 0.158, 0.026, C.altin, 0.7, -0.4); yildizKoy(y, -0.12, 0.5, 0.075, 0.024, C.altin, -0.9, -0.4); },
    kol(y) { kol(y, null); }, onkol(y) { y.ile(MAL.kumas).loft([[-0.14, 0.078, 0.082], [-0.13, 0.084, 0.088], [-0.06, 0.062, 0.064], [0.02, 0.05, 0.05]], null, 20); y.ile(MAL.altin).halka(0, -0.138, 0, 0.08, 0.008, C.altin, 24, 6); el(y, C.ten4); }, but(y) { but(y, C.lacivert); }, baldir(y) { baldir(y, C.lacivert, MAL.kumas, C.deri, C.deriK); },
  },
  { // Kovboy
    govde(y) { govde(y, null); sort(y, '#3c5f94'); y.ile(MAL.deri).yuzey(34, 12, (u, v) => { const a = PI * 0.5 + 0.72 + u * (IKI - 1.44), r = 0.197 - 0.07 * v ** 2.4; return [Math.cos(a) * r, 0.05 + v * 0.27, Math.sin(a) * r * 0.93]; }, C.deri, false); kemer(y, C.deriK, C.altin); y.ile(MAL.altin).kure(0, 0.046, 0.188, 0.045, 0.035, 0.012, C.altin, 18, 10); y.ile(MAL.kumas).yuzey(20, 8, (u, v) => { const x = (u - 0.5) * 0.24 * v; return [x, 0.335 - (1 - Math.abs(u - 0.5) * 2) * 0.13 * v - 0.012, 0.095 + v * 0.06 - Math.abs(u - 0.5) * 0.07 * v]; }, C.kir, false); y.halka(0, 0.33, 0, 0.11, 0.028, C.kir, 28, 8); yildizKoy(y, 0.118, 0.19, 0.142, 0.036, C.altin, 0.55); },
    bas(y) { yuz(y, C.ten2, { kas: '#5a3418', agiz: 'acik', egim: -0.1, kapak: 0.95, burun: 1.1 }); y.ile(MAL.kurk).loft([[0.12, 0.248, 0.15, 0, -0.085], [0.2, 0.254, 0.17, 0, -0.07], [0.3, 0.228, 0.2, 0, -0.02]], '#5a3418', 26); y.ile(MAL.deri).yuzey(34, 14, (u, v) => { const a = (u % 1) * IKI, k = v < 0.72 ? 1 - v * 0.16 : 0.885 * Math.sqrt(Math.max(0, 1 - ((v - 0.72) / 0.28) ** 2)), cok = v > 0.6 ? (v - 0.6) * 0.14 * Math.max(0, 1 - Math.abs(Math.cos(a)) * 1.7) : 0; return [Math.cos(a) * 0.232 * k, 0.3 + v * 0.24 - cok, Math.sin(a) * 0.226 * k]; }, C.odun); siper(y, C.odun, MAL.deri, (a, v) => { const r = 0.222 + v * 0.17, c = Math.cos(a); return [c * r, 0.31 + v * v * (c * c * 0.13 - (1 - c * c) * 0.03), Math.sin(a) * r * 0.98]; }, 48); y.ile(MAL.deri).loft([[0.302, 0.236, 0.23], [0.31, 0.24, 0.234], [0.34, 0.235, 0.229], [0.345, 0.22, 0.21]], null, 32, 2); },
    kol(y) { kol(y, null); }, onkol(y) { onkol(y, null, MAL.kumas, C.ten2); y.ile(MAL.deri).loft([[-0.135, 0.05, 0.05], [-0.125, 0.056, 0.056], [-0.08, 0.052, 0.052]], C.deri, 18, 2); }, but(y) { but(y, '#3c5f94'); }, baldir(y) { baldir(y, C.deri, MAL.deri, C.deri, C.deriK); yildizKoy(y, 0, -0.03, 0.058, 0.02); },
  },
  { // Robot
    govde(y) { y.ile(MAL.boya).loft([[-0.09, 0.11, 0.1, 0, 0, 0.7], [-0.05, 0.165, 0.145, 0, 0, 0.6], [0.06, 0.185, 0.16, 0, 0, 0.55], [0.22, 0.18, 0.155, 0, 0, 0.55], [0.29, 0.15, 0.13, 0, 0, 0.6], [0.31, 0.08, 0.08, 0, 0, 0.8]], null, 36); y.kutu(0, 0.13, 0.142, 0.2, 0.15, 0.05, '#e9edf2', 0.022, 3); y.ile(MAL.deri).kutu(-0.035, 0.145, 0.168, 0.09, 0.075, 0.012, '#141a22', 0.006); y.ile(MAL.isik); for (let i = 0; i < 4; i++) y.kutu(-0.065 + i * 0.02, 0.13 + [0.004, 0.012, 0.006, 0.016][i], 0.176, 0.012, 0.018 + [0.008, 0.024, 0.012, 0.03][i], 0.004, '#38e0c8', 0.002, 1); y.kure(0.055, 0.165, 0.17, 0.018, 0.018, 0.01, '#ff5a4a', 12, 8).kure(0.055, 0.115, 0.17, 0.013, 0.013, 0.009, '#ffd23c', 12, 8); y.ile(MAL.celik); for (let i = 0; i < 3; i++) y.halka(0, 0.315 + i * 0.022, 0, 0.066, 0.014, C.celik, 24, 8); y.kutu(0, 0.12, -0.16, 0.2, 0.2, 0.06, C.celik, 0.025, 3); },
    bas(y) { y.ile(MAL.boya).loft([[0.0, 0.12, 0.11, 0, 0, 0.6], [0.02, 0.2, 0.18, 0, 0, 0.5], [0.08, 0.25, 0.22, 0, 0, 0.5], [0.28, 0.25, 0.22, 0, 0, 0.5], [0.355, 0.2, 0.18, 0, 0, 0.5], [0.375, 0.1, 0.1, 0, 0, 0.6]], null, 40); y.kutu(0, 0.19, 0.2, 0.4, 0.235, 0.06, '#e9edf2', 0.028, 4); y.ile(MAL.deri).kutu(0, 0.19, 0.222, 0.345, 0.185, 0.03, '#10161e', 0.014, 3); y.ile(MAL.isik); for (const s of [-1, 1]) { y.kure(s * 0.08, 0.215, 0.234, 0.04, 0.05, 0.012, '#4af0dc', 18, 12); y.grup({ x: s * 0.25, y: 0.19, rz: PI / 2 }, () => { y.ile(MAL.celik).silindir(0, -0.035, 0, 0.055, 0.055, 0.07, C.celik, 20); y.ile(MAL.isik); }); } y.grup({ y: 0.15, z: 0.237, rx: PI / 2 }, () => y.halka(0, 0, 0, 0.034, 0.007, '#4af0dc', 16, 6, 0.5)); y.ile(MAL.celik).silindir(0, 0.36, 0, 0.012, 0.008, 0.12, C.celik, 10); y.ile(MAL.isik).kure(0, 0.5, 0, 0.034, 0.034, 0.034, '#ffb02e', 16, 12); },
    kol(y) { y.ile(MAL.boya).kure(0, 0, 0, 0.068, 0.068, 0.068, null, 18, 14); y.ile(MAL.celik); for (let i = 0; i < 5; i++) y.halka(0, -0.055 - i * 0.024, 0, 0.034, 0.013, C.celik, 18, 7); }, onkol(y) { y.ile(MAL.boya).loft([[-0.15, 0.05, 0.05], [-0.13, 0.062, 0.062], [-0.03, 0.056, 0.056], [0.01, 0.044, 0.044]], null, 20); y.ile(MAL.celik).kure(0, -0.165, 0, 0.034, 0.03, 0.034, C.celik, 14, 10); for (const s of [-1, 1]) y.grup({ x: s * 0.028, y: -0.2, rz: s * 0.25 }, () => y.kutu(0, -0.018, 0, 0.026, 0.075, 0.05, C.celik, 0.011)); }, but(y) { y.ile(MAL.celik); for (let i = 0; i < 6; i++) y.halka(0, -0.01 - i * 0.026, 0, 0.044, 0.015, C.celik, 18, 7); }, baldir(y) { y.ile(MAL.boya).loft([[-0.12, 0.066, 0.066], [-0.04, 0.06, 0.06], [0.02, 0.048, 0.048]], null, 20); y.loft([[-0.2, 0.078, 0.115, 0, 0.026, 0.6], [-0.17, 0.08, 0.117, 0, 0.026, 0.6], [-0.115, 0.06, 0.07, 0, 0.004, 0.75]], '#e9edf2', 24); },
  },
];
const PARCA = ['govde', 'bas', 'kol', 'onkol', 'but', 'baldir'];
const parcalar = SAVASCI.map((s) => Object.fromEntries(PARCA.map((a) => [a, tembel(s[a])])));

export const carp = (a, b) => { const o = new Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o; };
export const donus = (x, y, z, rx = 0, ry = 0, rz = 0, o = 1, sx = 1) => { const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), s = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz); return [(cy * cz + sy * s * sz) * o * sx, (-cy * sz + sy * s * cz) * o, sy * cx * o, x, cx * sz * o * sx, cx * cz * o, -s * o, y, (-sy * cz + cy * s * sz) * o * sx, (sy * sz + cy * s * cz) * o, cy * cx * o, z]; };
// Duruş: h koşma 0-1, faz adım açısı, an saniye, sevin, at 0-1 savurma, otur, havada. Boy ~1,3.
export function savasciCiz(S, kilik, renk, d) {
  const P = typeof kilik === 'number' ? parcalar[kilik] : kilik, o = (d.o ?? 1) * 1.1, h = d.h ?? 0, f = d.faz ?? 0, an = d.an ?? 0, s1 = Math.sin(f), nef = Math.sin(an * 2.6 + (d.kay ?? 0) * 1.7), sev = d.sevin ? 1 : 0, ot = d.otur ? 1 : 0, hav = d.havada ? 1 : 0, s = { renk, par: d.par };
  const sz = Math.sin(an * 7 + (d.kay ?? 0)), zip = Math.abs(Math.cos(f)) * 0.055 * h + sev * Math.max(0, sz) * 0.16, ez = 1 + nef * 0.012 * (1 - h) + (sev ? Math.min(0, sz) * 0.07 : 0) + (h ? Math.abs(Math.cos(f)) * 0.03 * h - 0.015 : 0);
  const kok = carp(donus(d.x, d.y, d.z, d.egX ?? 0, d.aci ?? 0, d.egZ ?? 0, o), donus(0, 0.352 + zip - ot * 0.2, 0, 0.17 * h - hav * 0.12, s1 * 0.12 * h, s1 * 0.05 * h + (1 - h) * Math.sin(an * 1.3 + (d.kay ?? 0)) * 0.025));
  const koy = (ad, m) => S.koyM(P[ad](), m, s);
  const at = d.at ?? 0, vur = at ? Math.sin(Math.min(1, at) * PI) : 0;
  const gv = carp(kok, [1 / Math.sqrt(ez), 0, 0, 0, 0, ez, 0, 0, 0, 0, 1 / Math.sqrt(ez), 0]), gd = carp(gv, donus(0, 0, 0, vur * 0.16, -vur * 0.5 - s1 * 0.16 * h, 0));
  koy('govde', gd);
  koy('bas', carp(gd, donus(0, 0.335 + nef * 0.004, 0, -0.12 * h + nef * 0.02 - sev * 0.12, Math.sin(an * 0.7 + (d.kay ?? 0) * 3) * 0.3 * (1 - h) + vur * 0.4 + s1 * 0.1 * h, Math.sin(an * 0.9 + (d.kay ?? 0)) * 0.05 * (1 - h) - s1 * 0.05 * h)));
  for (const y of [1, -1]) {
    const sal = s1 * y;
    let rx = sal * 0.95 * h - 0.06 + nef * 0.03, rz = y * (0.42 + nef * 0.03), dir = -0.35 - h * 1.05;
    if (sev) { rx = -2.75 + sz * 0.22 * y; dir = -0.3; rz = y * 0.42; }
    if (hav) { rx = -1.6 + Math.sin(an * 16) * 0.35 * y; rz = y * 0.95; dir = -0.35; }
    if (ot) { rx = -0.8; dir = -0.75; rz = y * 0.3; }
    if (at && y > 0) { rx = -2.6 + Math.min(1, at * 1.6) * 1.9; dir = -1.1 + at * 1.0; rz = 0.25; }
    const k = carp(gd, donus(y * 0.142, 0.255, 0, rx, 0, rz)), e = carp(k, donus(0, -0.15, 0, dir, 0, -y * 0.12));
    koy('kol', k); koy('onkol', e);
    let b = -sal * 0.95 * h, dz = (0.1 + Math.max(0, Math.cos(f) * y)) * 1.2 * h + 0.03, bz = y * 0.07;
    if (hav) { b = -0.5 - y * 0.35 * Math.sin(an * 12); dz = 0.8; } if (ot) { b = -1.42; dz = 0.35; bz = y * 0.22; } if (sev) { b = -Math.max(0, sz) * 0.35; dz = Math.max(0, sz) * 0.8; }
    const u = carp(kok, donus(y * 0.082, -0.03, 0, b, 0, bz)), w = carp(u, donus(0, -0.135, 0, dz, 0, -bz));
    koy('but', u); koy('baldir', w);
  }
}

// ---------------------------------------------------------------- tahta parçaları
// Sakin ahşap kare: rengi yalnız ince halka taşır, işini üstündeki eşya anlatır
export const karoAgi = tembel((y) => { y.ile(MAL.ahsap).loft([[-0.3, 0.53, 0.53], [-0.02, 0.54, 0.54], [0.03, 0.53, 0.53], [0.045, 0.5, 0.5]], '#8a633f', 36, 2); for (let i = 0; i < 6; i++) { const x = -0.415 + i * 0.166, L = Math.sqrt(0.25 - x * x) * 2 - 0.03; y.kutu(x, 0.045, 0, 0.158, 0.03, L, i % 2 ? '#b08a5e' : '#a68055', 0.008, 1); } y.ile(MAL.boya).halka(0, 0.052, 0, 0.5, 0.024, null, 40, 6); });
// Yol ayrımı: aynı kare, üstünde iki yana bakan küçük tabela
export const ayrimAgi = tembel((y) => { y.ile(MAL.ahsap).silindir(0, 0, 0, 0.028, 0.024, 0.62, C.odunK, 10); for (const s of [-1, 1]) y.grup({ y: 0.5 - (s > 0 ? 0.15 : 0), ry: s * 0.3, sx: s }, () => y.levha([[-0.06, -0.055], [0.2, -0.055], [0.28, 0], [0.2, 0.055], [-0.06, 0.055]], 0.04, C.odunA, 0.05)); });
export const basamakAgi = tembel((y) => { y.ile(MAL.ahsap).kutu(0, 0, 0, 0.3, 0.05, 0.12, C.odunA, 0.015); });
export const okAgi = tembel((y) => y.grup({ rx: -PI / 2 }, () => { y.ile(MAL.boya).levha([[0, 0.42], [0.36, 0.02], [0.15, 0.02], [0.15, -0.36], [-0.15, -0.36], [-0.15, 0.02], [-0.36, 0.02]].reverse(), 0.1, C.beyaz, 0.12); y.ile(MAL.isik).levha([[0, 0.32], [0.22, 0.07], [0.08, 0.07], [0.08, -0.29], [-0.08, -0.29], [-0.08, 0.07], [-0.22, 0.07]].reverse(), 0.12, null); }));
export const paraAgi = tembel((y) => y.grup({ rx: PI / 2 }, () => { y.ile(MAL.altin).silindir(0, -0.02, 0, 0.15, 0.15, 0.04, C.altin, 26); for (const s of [-1, 1]) y.halka(0, s * 0.02, 0, 0.135, 0.013, C.altin, 26, 6).kaya(0, s * 0.018, 0, 0.075, 0.018, 0.085, C.altin, 3, 14, 8, 0.3); }));
export const altinYiginAgi = tembel((y) => { const r = rng(4); for (const [x, z, n] of [[-0.12, -0.07, 6], [0.13, -0.04, 4], [0, 0.15, 3]]) for (let i = 0; i < n; i++) { const a = x + (r() - 0.5) * 0.02, b = z + (r() - 0.5) * 0.02; y.ile(MAL.boya).silindir(a, i * 0.045, b, 0.115, 0.115, 0.036, '#f5b52e', 18); if (i === n - 1) y.halka(a, i * 0.045 + 0.036, b, 0.103, 0.009, '#ffd36b', 20, 4), y.silindir(a, i * 0.045 + 0.034, b, 0.05, 0.05, 0.008, '#ffd36b', 5); } });
// Kazıklı çukur: kırılmış tahtaların arasında karanlık bir delik ve ucu yontulmuş bambular
export const dikenAgi = tembel((y) => {
  const r = rng(9);
  y.ile(MAL.deri).silindir(0, 0.004, 0, 0.36, 0.36, 0.012, '#1a110a', 30);
  for (let i = 0; i < 17; i++) { const a = (i / 17) * IKI + r() * 0.2, u = 0.36 + r() * 0.05; y.ile(MAL.tas).kaya(Math.cos(a) * u, 0.02, Math.sin(a) * u, 0.055 + r() * 0.035, 0.04 + r() * 0.025, 0.055 + r() * 0.03, i % 3 ? '#6b4d30' : '#83633f', i, 12, 8, 0.4); }
  for (let i = 0; i < 5; i++) y.grup({ x: Math.cos(i * 1.3 + 0.4) * 0.38, y: 0.05, z: Math.sin(i * 1.3 + 0.4) * 0.38, ry: -i * 1.3 - 0.4 + (r() - 0.5) * 0.5, rz: 0.22 + r() * 0.25 }, () => y.ile(MAL.ahsap).kutu(0, 0, 0, 0.2, 0.022, 0.085, i % 2 ? C.odunA : C.odun, 0.006));
  for (const [x, z, h] of [[0, 0, 0.4], [0.15, 0.06, 0.33], [-0.14, 0.09, 0.35], [0.05, -0.17, 0.32], [-0.12, -0.12, 0.29], [0.04, 0.2, 0.27], [0.21, -0.09, 0.25], [-0.23, -0.01, 0.24]]) y.grup({ x, z, rx: (r() - 0.5) * 0.45 + z * 0.8, rz: (r() - 0.5) * 0.45 - x * 0.8 }, () => {
    y.ile(MAL.ahsap).silindir(0, 0, 0, 0.036, 0.032, h, '#a08a4e', 10); y.halka(0, h * 0.45, 0, 0.035, 0.006, '#77652f', 10, 5);
    y.silindir(0, h, 0, 0.032, 0.002, 0.13, '#e6d6a2', 10); y.silindir(0, h + 0.075, 0, 0.0145, 0.002, 0.057, '#7c2a1c', 8);
  });
});
export const sandikAgi = tembel((y) => { y.ile(MAL.ahsap).kutu(0, 0.13, 0, 0.46, 0.25, 0.3, C.odun, 0.012); y.grup({ y: 0.255, rz: PI / 2 }, () => y.yuzey(16, 2, (u, v) => [Math.sin(u * PI) * 0.12, (0.5 - v) * 0.46, -Math.cos(u * PI) * 0.15], C.odun, false)); for (const x of [-0.17, 0, 0.17]) { y.ile(MAL.celik).kutu(x, 0.13, 0, 0.045, 0.262, 0.315, C.koyu, 0.008); y.grup({ x, y: 0.255, rz: PI / 2 }, () => y.yuzey(16, 2, (u, v) => [Math.sin(u * PI) * 0.128, (0.5 - v) * 0.045, -Math.cos(u * PI) * 0.158], C.koyu, false)); } for (const s of [-1, 1]) y.ile(MAL.celik).kutu(s * 0.228, 0.03, 0, 0.02, 0.05, 0.32, C.koyu, 0.006); y.ile(MAL.altin).kutu(0, 0.235, 0.165, 0.09, 0.1, 0.026, C.altin, 0.012); y.ile(MAL.kumas).kure(0, 0.235, 0.18, 0.012, 0.018, 0.006, '#060607', 8, 6); });
export const iksirAgi = tembel((y) => { y.ile(MAL.kurk).loft([[0, 0.08, 0.08], [0.05, 0.15, 0.15], [0.14, 0.175, 0.175], [0.22, 0.15, 0.15]], '#7a4a26', 26); y.ile(MAL.boya).halka(0, 0.22, 0, 0.142, 0.018, C.beyaz, 28, 8).silindir(0, 0.19, 0, 0.13, 0.13, 0.025, '#ff9a3c', 24); y.grup({ x: 0.05, y: 0.2, rz: -0.35 }, () => y.silindir(0, 0, 0, 0.013, 0.013, 0.3, C.kir, 10)); y.grup({ x: -0.06, y: 0.2, rz: 0.3 }, () => { y.ile(MAL.ahsap).silindir(0, 0, 0, 0.006, 0.006, 0.28, C.odunA, 6); y.ile(MAL.kumas).yuzey(24, 2, (u, v) => { const a = (u % 1) * IKI, r = (1 - v) * 0.14; return [Math.cos(a) * r, 0.22 + v * 0.07, Math.sin(a) * r]; }, null, true, (u) => (Math.floor((u % 1) * 8) % 2 ? renkOku('#ff5f7a') : renkOku('#fff2cf'))); }); });
export const runAgi = tembel((y) => { y.ile(MAL.boya).grup({ y: 0.12, rx: PI / 2 }, () => y.yuzey(28, 10, (u, v) => { const t = -PI * 0.98 + u * PI * 1.42, b = (v % 1) * IKI, R = 0.115 + Math.cos(b) * 0.042; return [Math.cos(t) * R, Math.sin(b) * 0.042, Math.sin(t) * R]; }, null, false)); y.grup({ x: 0.012, y: -0.03 }, () => y.loft([[-0.09, 0.042, 0.042], [0.02, 0.042, 0.042], [0.04, 0.03, 0.03]], null, 14)); y.kure(0.012, -0.2, 0, 0.052, 0.052, 0.052, null, 16, 12); });
export const kapiAgi = tembel((y) => { y.grup({ y: 0.75, rx: PI / 2 }, () => { y.ile(MAL.ahsap).halka(0, 0, 0, 0.48, 0.055, C.odun, 44, 10); y.ile(MAL.altin).halka(0, 0.05, 0, 0.48, 0.012, C.altin, 44, 6); for (let i = 0; i < 8; i++) y.grup({ ry: (i * PI) / 4 }, () => y.grup({ x: 0.5, rz: -PI / 2 }, () => y.ile(MAL.ahsap).loft([[0, 0.024, 0.024], [0.05, 0.034, 0.034], [0.11, 0.026, 0.026], [0.15, 0.03, 0.03]], C.odunA, 12))); }); for (const s of [-1, 1]) y.ile(MAL.ahsap).kutu(s * 0.36, 0.16, 0, 0.09, 0.36, 0.16, C.odunK, 0.02); });
export const girdapAgi = tembel((y) => { y.ile(MAL.isik); for (let k = 0; k < 5; k++) y.grup({ rz: (k * IKI) / 5 }, () => y.yuzey(4, 26, (u, v) => { const a = v * 3.4, r = 0.03 + v * 0.33, e = (u - 0.5) * 0.085 * Math.sin(v * PI * 0.94 + 0.1); return [Math.cos(a) * (r + e), Math.sin(a) * (r + e), Math.sin(v * 8 + k) * 0.03]; }, null, false)); });
export const dukkanAgi = tembel((y) => { for (const [x, z] of [[-0.42, -0.24], [0.42, -0.24], [-0.42, 0.24], [0.42, 0.24]]) y.ile(MAL.ahsap).silindir(x, 0, z, 0.03, 0.026, z < 0 ? 1.0 : 0.84, C.odun, 8); y.ile(MAL.kumas).yuzey(24, 6, (u, v) => [(u - 0.5) * 1.05, 0.86 + v * 0.18 - Math.sin(u * PI * 6) ** 2 * 0.012 - Math.sin(v * PI) * 0.035, 0.36 - v * 0.7], C.kir, false, (u) => renkOku(Math.floor(u * 7.99) % 2 ? '#fff4da' : C.kir)); y.yuzey(24, 1, (u, v) => [(u - 0.5) * 1.05, 0.86 - (1 - v) * (0.07 + Math.abs(Math.sin(u * PI * 7)) * 0.05), 0.362], '#c7b58c', false); y.ile(MAL.ahsap).kutu(0, 0.36, 0.2, 0.92, 0.05, 0.26, C.odun, 0.01).kutu(0, 0.18, 0.29, 0.88, 0.32, 0.03, '#5a3d24', 0.008); y.grup({ x: -0.27, y: 0.39, z: 0.2, o: 0.55 }, () => { y.ile(MAL.isik).kure(0, 0.14, 0, 0.12, 0.13, 0.12, '#d2342c', 16, 10); y.ile(MAL.buz).silindir(0, 0.25, 0, 0.04, 0.04, 0.12, '#dfe8ee', 12); }); y.grup({ x: 0, y: 0.42, z: 0.2, rx: -PI / 2 + 0.2, rz: 0.9, o: 0.7 }, () => kilicA(y, 0.46)); y.ile(MAL.altin).kaya(0.28, 0.4, 0.2, 0.09, 0.06, 0.08, C.altin, 3, 16, 10, 0.4); y.ile(MAL.isik).kure(0.42, 0.74, 0.3, 0.04, 0.055, 0.04, [1, 0.62, 0.22], 12, 8); });
export const kazanAgi = tembel((y) => { for (const s of [-1, 1]) y.grup({ y: 0.36, rz: s * 0.7 }, () => y.grup({ y: -0.3, sx: s }, () => kilicA(y, 0.62, 0.036))); y.ile(MAL.ahsap).grup({ y: 0.36, z: 0.05, rx: PI / 2 }, () => { y.loft([[-0.02, 0.17, 0.17], [0.02, 0.17, 0.17], [0.04, 0.12, 0.12]], C.kir, 28, 2); y.ile(MAL.altin).halka(0, 0.01, 0, 0.17, 0.018, C.altin, 32, 8).kure(0, 0.045, 0, 0.05, 0.025, 0.05, C.altin, 16, 10); }); });
// Düzenek karesi: tahta sandık üstünde kocaman kırmızı kol
export const duzenekAgi = tembel((y) => { // taş kaide, dişli çark ve ip sarılı kol
  y.ile(MAL.tas).kaya(0, 0.05, 0, 0.3, 0.12, 0.24, C.tas, 4, 26, 14, 0.3);
  for (const s of [-1, 1]) y.ile(MAL.ahsap).kutu(s * 0.13, 0.24, 0, 0.055, 0.3, 0.16, s > 0 ? C.odun : C.odunK, 0.012);
  y.grup({ y: 0.3, rz: PI / 2 }, () => { y.ile(MAL.celik).silindir(0, -0.2, 0, 0.026, 0.026, 0.4, '#4a4640', 12).silindir(0, -0.032, 0, 0.135, 0.135, 0.064, '#75695a', 26); for (let i = 0; i < 10; i++) y.grup({ ry: (i / 10) * IKI }, () => y.kutu(0.15, 0, 0, 0.055, 0.056, 0.045, '#75695a', 0.008)); });
  y.grup({ x: 0.2, y: 0.3, rx: 0.5 }, () => { y.ile(MAL.ahsap).silindir(0, -0.05, 0, 0.032, 0.025, 0.52, C.odunA, 12); y.ile(MAL.kumas); for (let i = 0; i < 6; i++) y.halka(0, 0.33 + i * 0.021, 0, 0.028, 0.011, '#cdb98a', 14, 6); y.ile(MAL.celik).kure(0, 0.48, 0, 0.034, 0.03, 0.034, '#5d5850', 14, 10); });
});
// Kapalı ara yolun bariyeri
export const bariyerAgi = tembel((y) => { // ucu sivri kütüklerden, iple bağlı barikat
  const r = rng(6);
  for (let i = 0; i < 7; i++) { const x = -0.45 + i * 0.15, h = 0.6 + r() * 0.16, k = 0.062 + r() * 0.012; y.grup({ x, y: -0.12, rz: (r() - 0.5) * 0.07, rx: (r() - 0.5) * 0.08 }, () => { y.ile(MAL.ahsap).silindir(0, 0, 0, k, k * 0.92, h, i % 2 ? C.odun : C.odunK, 12); y.silindir(0, h, 0, k * 0.92, 0.006, 0.15, C.odunA, 12); }); }
  for (const h of [0.14, 0.4]) { y.ile(MAL.ahsap).grup({ y: h, z: 0.085, rz: PI / 2 + (r() - 0.5) * 0.06 }, () => y.silindir(0, -0.54, 0, 0.036, 0.032, 1.08, C.odunA, 10)); y.ile(MAL.kumas); for (const x of [-0.45, -0.15, 0.15, 0.45]) for (const q of [-1, 1]) y.grup({ x, y: h, z: 0.075, rz: q * 0.7, rx: PI / 2 - 0.1 }, () => y.halka(0, 0, 0, 0.056, 0.013, '#cdb98a', 16, 5)); }
  for (const s of [-1, 1]) y.grup({ x: s * 0.36, y: -0.12, z: 0.42, rx: -0.75 }, () => y.ile(MAL.ahsap).silindir(0, 0, 0, 0.04, 0.034, 0.62, C.odunK, 10));
});
// Kıyı topu: namlu +z
export const kiyiTopuAgi = tembel((y) => { y.ile(MAL.ahsap).kutu(0, 0.16, -0.05, 0.34, 0.14, 0.6, C.odun, 0.025); for (const s of [-1, 1]) for (const z of [-0.24, 0.16]) y.grup({ x: s * 0.2, y: 0.1, z, rz: PI / 2 }, () => y.silindir(0, -0.035, 0, 0.1, 0.1, 0.07, C.odunK, 18)); y.grup({ y: 0.34, z: -0.05, rx: PI / 2 - 0.3 }, () => { y.ile(MAL.celik).loft([[-0.36, 0.06, 0.06], [-0.3, 0.145, 0.145], [0, 0.135, 0.135], [0.38, 0.105, 0.105], [0.42, 0.14, 0.14], [0.5, 0.14, 0.14]], '#3a3f4a', 26); y.silindir(0, 0.49, 0, 0.085, 0.085, 0.03, '#0b0c0f', 18); y.ile(MAL.altin); for (const h of [-0.12, 0.2]) y.halka(0, h, 0, 0.13, 0.016, C.altin, 24, 6); }); });
export const bayrakAgi = tembel((y) => { y.ile(MAL.ahsap).silindir(0, 0, 0, 0.032, 0.022, 1.6, C.odun, 10); y.ile(MAL.altin).kure(0, 1.62, 0, 0.045, 0.045, 0.045, C.altin, 14, 10); const F = (u, v) => [0.03 + u * 0.72, 1.1 + v * 0.44 - u * 0.03, Math.sin(u * 7) * 0.05 * u]; y.ile(MAL.kumas).yuzey(18, 8, F, null, false); y.ile(MAL.boya); for (const s of [-1, 1]) y.grup({ x: 0.38, y: 1.33, z: 0.018 + s * 0.012 }, () => { y.kure(0, 0.02, 0, 0.085, 0.078, 0.02, C.beyaz, 18, 10).kutu(0, -0.06, 0, 0.08, 0.05, 0.03, C.beyaz, 0.014); for (const q of [-1, 1]) y.kure(q * 0.032, 0.015, s * 0.018, 0.02, 0.022, 0.008, C.siyah, 10, 8); }); });
export const mangalAgi = tembel((y) => { y.ile(MAL.ahsap).silindir(0, -0.1, 0, 0.032, 0.026, 0.62, C.odun, 10); y.loft([[0.46, 0.03, 0.03], [0.5, 0.07, 0.07], [0.64, 0.1, 0.1], [0.66, 0.1, 0.1]], C.odunK, 18); for (let i = 0; i < 3; i++) y.ile(MAL.kumas).halka(0, 0.5 + i * 0.055, 0, 0.072 + i * 0.013, 0.012, C.krem, 18, 6); });
export const alevAgi = tembel((y) => y.ile(MAL.isik).loft([[0, 0.1, 0.1], [0.09, 0.14, 0.14], [0.22, 0.095, 0.095, 0.015], [0.36, 0.04, 0.04, -0.02], [0.48, 0.004, 0.004, 0.01]], null, 14));
export const kupaAgi = tembel((y) => { y.ile(MAL.altin).loft([[0, 0.17, 0.17], [0.03, 0.17, 0.17], [0.06, 0.1, 0.1], [0.12, 0.035, 0.035], [0.17, 0.055, 0.055], [0.21, 0.035, 0.035], [0.27, 0.1, 0.1], [0.36, 0.19, 0.19], [0.5, 0.215, 0.215], [0.57, 0.225, 0.225]], C.altin, 36); y.silindir(0, 0.5, 0, 0.2, 0.2, 0.074, '#8a5a14', 28); y.halka(0, 0.57, 0, 0.222, 0.016, C.altin, 36, 8); for (const s of [-1, 1]) y.grup({ x: s * 0.2, y: 0.44, rx: PI / 2 }, () => y.halka(0, 0, 0, 0.11, 0.02, C.altin, 24, 8)); yildizKoy(y, 0, 0.42, 0.205, 0.085, '#fff0b0'); });
export const kaideAgi = tembel((y) => { y.ile(MAL.boya).loft([[0, 0.42, 0.42], [0.1, 0.4, 0.4], [0.12, 0.33, 0.33], [0.3, 0.3, 0.3], [0.33, 0.36, 0.36], [0.4, 0.36, 0.36]], '#fff4da', 40, 2); y.halka(0, 0.11, 0, 0.36, 0.022, C.altin, 40, 8).halka(0, 0.33, 0, 0.345, 0.018, C.altin, 40, 8); });
export const tuzakAgi = tembel((y) => { // çelik kapan: iki dişli çene, yaylar, zincir; ortadaki basma tablası sahibinin renginde
  const PAS = '#6d5a4a', DEMIR = '#8b857b', N = 9, R = 0.29, nokta = (s, a) => [s * Math.cos(a) * R, 0.035 + Math.cos(a) * 0.13, Math.sin(a) * R];
  y.ile(MAL.celik).kutu(0, 0.018, 0, 0.055, 0.02, 0.8, PAS, 0.006).kutu(0, 0.016, 0, 0.46, 0.018, 0.05, PAS, 0.006);
  for (const s of [-1, 1]) for (let i = 0; i <= N; i++) {
    const a = -PI / 2 + (i / N) * PI, [x, h, z] = nokta(s, a);
    if (i < N) { const [p, q, t] = nokta(s, a + PI / N), u = Math.hypot(p - x, t - z); y.grup({ x: (x + p) / 2, y: (h + q) / 2, z: (z + t) / 2, ry: Math.atan2(p - x, t - z) }, () => y.grup({ rx: -Math.atan2(q - h, u) }, () => y.kutu(0, 0, 0, 0.026, 0.044, Math.hypot(u, q - h) + 0.014, DEMIR, 0.006))); }
    if (i && i < N) y.grup({ x, y: h + 0.012, z, rz: s * 0.35 }, () => y.silindir(0, 0, 0, 0.022, 0.0015, 0.105, '#b9b3a6', 6));
  }
  for (const s of [-1, 1]) { y.kure(0, 0.045, s * R, 0.036, 0.036, 0.03, PAS, 12, 8); y.grup({ y: 0.05, z: s * 0.37, rx: PI / 2 }, () => y.halka(0, 0, 0, 0.045, 0.014, DEMIR, 16, 6)); }
  y.halka(0, 0.036, 0, 0.118, 0.014, PAS, 26, 6);
  y.ile(MAL.boya).silindir(0, 0.026, 0, 0.11, 0.105, 0.018, null, 26);
  y.ile(MAL.celik); for (let i = 0; i < 5; i++) y.grup({ x: 0.27 + i * 0.05, y: 0.028, z: 0.03 + Math.sin(i * 1.4) * 0.03, ry: 0.3, rx: i % 2 ? 0 : 1.2 }, () => y.halka(0, 0, 0, 0.026, 0.008, DEMIR, 12, 5));
});
export const zarAgi = tembel((y) => {
  y.ile(MAL.deri).kutu(0, 0, 0, 1, 1, 1, '#d8cdb2', 0.13, 4);
  const N = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  const yuz = { 1: (a, b) => [a, 0.5, b], 6: (a, b) => [a, -0.5, b], 2: (a, b) => [a, b, 0.5], 5: (a, b) => [a, b, -0.5], 3: (a, b) => [0.5, a, b], 4: (a, b) => [-0.5, a, b] };
  for (const s of [1, 2, 3, 4, 5, 6]) for (const [a, b] of N[s]) { const p = yuz[s](a * 0.25, b * 0.25), e = p.findIndex((q) => Math.abs(q) === 0.5), r = [0, 1, 2].map((q) => (q === e ? 0.02 : s === 1 ? 0.14 : 0.088)); y.ile(MAL.kumas).kure(...p, ...r, s === 1 ? '#7a1414' : '#15120d', 14, 8); }
});
export const ZAR_EGIM = { 1: [0, 0], 6: [PI, 0], 2: [-PI / 2, 0], 5: [PI / 2, 0], 3: [0, PI / 2], 4: [0, -PI / 2] };

// ---- genel parçalar (malzeme adıyla)
export const topAgi = malli((y) => y.kure(0, 0, 0, 1, 1, 1, null, 26, 18));
export const kupAgi = malli((y) => y.kutu(0, 0, 0, 1, 1, 1, null, 0.03, 2));
export const diskAgi = malli((y) => y.silindir(0, -0.5, 0, 1, 1, 1, null, 48));
export const halkaAgi = malli((y) => y.halka(0, 0, 0, 1, 0.045, null, 48, 6));
export const kayaTopAgi = malli((y) => y.kaya(0, 0, 0, 1, 1, 1, null, 5, 30, 20, 0.4));
export const kivilcimAgi = malli((y) => y.kaya(0, 0, 0, 1, 1, 1, null, 2, 7, 5, 0.5));

// ---------------------------------------------------------------- eşyalar
export const baltaAgi = tembel((y) => { y.ile(MAL.kurk).kure(0, 0, 0, 0.27, 0.29, 0.27, '#6d4122', 28, 20); y.ile(MAL.deri); for (const [a, b] of [[-0.075, 0.06], [0.075, 0.06], [0, -0.055]]) y.kure(a, b, 0.25, 0.034, 0.038, 0.02, '#2a160b', 12, 8); });
export const ficiAgi = tembel((y) => { y.ile(MAL.ahsap).yuzey(36, 10, (u, v) => { const a = (u % 1) * IKI, r = 0.22 + Math.sin(v * PI) * 0.055 - (Math.abs(((u % 1) * 12) % 1 - 0.5) > 0.44 ? 0.008 : 0); return [Math.cos(a) * r, (v - 0.5) * 0.6, Math.sin(a) * r]; }, C.odun); for (const s of [-1, 1]) y.silindir(0, s * 0.27 - 0.01, 0, 0.215, 0.215, 0.02, C.odunA, 26); y.ile(MAL.celik); for (const [h, r] of [[-0.25, 0.232], [-0.11, 0.268], [0.11, 0.268], [0.25, 0.232]]) y.loft([[h - 0.022, r, r], [h + 0.022, r, r]], C.koyu, 28, 1); });
export const kancaAgi = tembel((y) => { y.ile(MAL.celik).yuzey(12, 26, (u, v) => { const a = (u % 1) * IKI, t = v * 4.1 - 1.2, r = 0.034 * (1 - Math.max(0, v - 0.55) * 1.9), R = 0.15, cx = Math.cos(t) * R, cy = Math.sin(t) * R; return [cx * (1 + Math.cos(a) * r / R), cy * (1 + Math.cos(a) * r / R) + 0.14, Math.sin(a) * r]; }, '#dfe6ee'); y.grup({ x: 0.05, y: -0.22 }, () => { y.ile(MAL.altin).loft([[0.12, 0.1, 0.1], [0.16, 0.1, 0.1], [0.2, 0.05, 0.05]], C.altin, 22, 2); y.ile(MAL.deri).loft([[-0.12, 0.13, 0.13], [0, 0.11, 0.11], [0.13, 0.085, 0.085]], C.deri, 22); }); });
export const kalkanAgi = tembel((y) => y.grup({ rx: PI / 2 }, () => y.ile(MAL.boya).yuzey(48, 14, (u, v) => { const a = (u % 1) * IKI, b = (v % 1) * IKI, R = 0.25 + Math.cos(b) * 0.095; return [Math.cos(a) * R, Math.sin(b) * 0.085, Math.sin(a) * R]; }, C.beyaz, true, (u) => (Math.floor((u % 1) * 8 + 0.5) % 2 ? renkOku(C.kir) : renkOku(C.beyaz)))));
export const simsekAgi = tembel((y) => y.ile(MAL.isik).levha([[0.12, 0.5], [-0.24, -0.02], [-0.03, -0.02], [-0.14, -0.5], [0.24, 0.09], [0.03, 0.09]], 0.06, null));
export const zincirAgi = tembel((y) => { y.grup({ rz: -0.6 }, () => { y.ile(MAL.ahsap).silindir(0, -0.45, 0, 0.026, 0.008, 0.95, C.odunA, 10); y.ile(MAL.kumas).silindir(0, -0.45, 0, 0.034, 0.03, 0.2, C.kir, 12); y.ile(MAL.celik).grup({ x: 0.05, y: -0.2, rz: PI / 2 }, () => y.silindir(0, -0.03, 0, 0.05, 0.05, 0.06, C.celik, 18)); }); y.ile(MAL.kumas).silindir(0.28, -0.1, 0, 0.004, 0.004, 0.51, C.beyaz, 5); y.ile(MAL.boya).kure(0.28, -0.06, 0, 0.034, 0.045, 0.034, C.kir, 14, 10); y.ile(MAL.celik).grup({ x: 0.255, y: -0.17, rx: PI / 2 }, () => y.halka(0, 0, 0, 0.04, 0.009, C.celik, 16, 6, 0.6)); });
export const okcukAgi = tembel((y) => { y.ile(MAL.kurk); for (let i = 0; i < 6; i++) { const v = (i + 0.5) / 6, r = 0.1 + Math.sin(v * PI * 0.88 + 0.3) * 0.16; y.halka(0, -0.22 + i * 0.085, 0, r - 0.045, 0.058, i % 2 ? '#e0a233' : '#f0bb4a', 30, 10); } y.kure(0, 0, 0, 0.16, 0.24, 0.16, '#d99a2c', 18, 12).kure(0, 0.28, 0, 0.07, 0.05, 0.07, '#e0a233', 14, 10); y.ile(MAL.deri).kure(0, -0.05, 0.235, 0.05, 0.055, 0.03, '#2a160b', 14, 10); for (const [x, yy, z] of [[0.27, 0.14, 0.14], [-0.28, 0.02, 0.16], [0.17, -0.2, 0.25]]) y.grup({ x, y: yy, z, ry: x * 4 }, () => { y.ile(MAL.boya).kure(0, 0, 0, 0.04, 0.032, 0.032, '#ffd02e', 12, 8).kure(0.012, 0, 0, 0.011, 0.034, 0.034, C.siyah, 10, 8).kure(-0.036, 0.004, 0, 0.018, 0.02, 0.02, C.siyah, 8, 6); y.kure(0, 0.04, 0.02, 0.016, 0.006, 0.03, '#eef6fb', 10, 6).kure(0, 0.04, -0.02, 0.016, 0.006, 0.03, '#eef6fb', 10, 6); }); });
export const pusulaAgi = tembel((y) => { y.ile(MAL.altin).loft([[-0.04, 0.25, 0.25], [0.02, 0.28, 0.28], [0.05, 0.26, 0.26]], C.bronz, 34); y.halka(0, 0.05, 0, 0.26, 0.022, C.altin, 36, 8); y.ile(MAL.deri).silindir(0, 0.04, 0, 0.24, 0.24, 0.015, '#cbb98f', 30); y.ile(MAL.isik).grup({ y: 0.075, rx: -PI / 2, rz: 0.5 }, () => y.levha([[0, 0.19], [0.035, 0], [0, -0.05], [-0.035, 0]].reverse(), 0.012, '#c8202c')); y.ile(MAL.celik).grup({ y: 0.075, rx: -PI / 2, rz: 0.5 + PI }, () => y.levha([[0, 0.19], [0.035, 0], [0, -0.05], [-0.035, 0]].reverse(), 0.012, C.celik)); });
export const hancerAgi = tembel((y) => { // papağan
  y.ile(MAL.kurk).loft([[-0.24, 0.05, 0.05, 0, -0.08], [-0.12, 0.12, 0.12, 0, -0.02], [0.02, 0.14, 0.135], [0.14, 0.105, 0.105, 0, 0.01], [0.24, 0.115, 0.115, 0, 0.02], [0.33, 0.06, 0.06, 0, 0.02]], C.kir, 24); for (const s of [-1, 1]) { y.grup({ x: s * 0.13, y: 0.03, z: -0.03, rz: s * 0.2, rx: 0.2 }, () => y.kure(0, -0.06, 0, 0.032, 0.16, 0.09, '#2f8cf0', 16, 12).kure(s * 0.008, 0.02, 0, 0.034, 0.07, 0.08, '#ffc22e', 14, 10)); y.ile(MAL.boya).kure(s * 0.07, 0.25, 0.085, 0.043, 0.048, 0.036, '#fbfaf6', 14, 10).kure(s * 0.072, 0.252, 0.116, 0.017, 0.021, 0.009, '#1b1410', 10, 8); y.ile(MAL.kurk); } for (let i = -1; i < 2; i++) y.grup({ x: i * 0.035, y: -0.22, z: -0.09, rx: 0.45, rz: i * 0.12 }, () => y.kure(0, -0.12, 0, 0.026, 0.15, 0.012, i ? '#2f8cf0' : C.kir, 12, 10)); y.ile(MAL.boya).yuzey(12, 10, (u, v) => { const a = (u % 1) * IKI, r = 0.052 * (1 - v) ** 0.7; return [Math.cos(a) * r, 0.215 - v * v * 0.09 + Math.sin(a) * r, 0.12 + Math.sin(v * 1.6) * 0.075]; }, '#ffb52e');
});
export const alevTopuAgi = tembel((y) => { y.ile(MAL.celik).kure(0, 0, 0, 0.24, 0.24, 0.24, '#3a3f4a', 28, 20); y.silindir(0, 0.21, 0, 0.06, 0.055, 0.06, '#3a3f4a', 14); y.ile(MAL.kumas).yuzey(8, 10, (u, v) => { const a = (u % 1) * IKI; return [Math.cos(a) * 0.012 + v * v * 0.08, 0.26 + v * 0.12, Math.sin(a) * 0.012]; }, C.krem); y.ile(MAL.isik).kaya(0.085, 0.4, 0, 0.045, 0.05, 0.045, [1, 0.6, 0.12], 3, 12, 8, 0.7); });
export const aynaAgi = tembel((y) => { y.grup({ y: 0.1, rx: PI / 2 }, () => { y.ile(MAL.altin).halka(0, 0, 0, 0.23, 0.036, C.altin, 38, 10); y.ile(MAL.isik).silindir(0, -0.012, 0, 0.21, 0.21, 0.024, '#5cc8f2', 34); }); y.ile(MAL.altin).loft([[-0.42, 0.034, 0.034], [-0.38, 0.045, 0.045], [-0.3, 0.026, 0.026], [-0.14, 0.036, 0.036]], C.altin, 16); });
export const patlayiciAgi = tembel((y) => { y.grup({ y: 0.3, o: 0.95 }, () => { y.ile(MAL.ahsap).loft([[-0.3, 0.2, 0.2], [-0.15, 0.25, 0.25], [0.15, 0.25, 0.25], [0.3, 0.2, 0.2]], C.kir, 26); y.ile(MAL.celik); for (const h of [-0.2, 0.2]) y.loft([[h - 0.025, 0.247, 0.247], [h + 0.025, 0.247, 0.247]], C.koyu, 26, 1); y.ile(MAL.boya).kure(0, 0.03, 0.245, 0.075, 0.07, 0.02, C.beyaz, 16, 10).kutu(0, -0.05, 0.248, 0.07, 0.045, 0.03, C.beyaz, 0.012); for (const s of [-1, 1]) y.kure(s * 0.028, 0.025, 0.264, 0.018, 0.02, 0.007, C.siyah, 10, 8); y.ile(MAL.kumas).silindir(0, 0.3, 0, 0.013, 0.013, 0.1, C.krem, 8); y.ile(MAL.isik).kaya(0, 0.43, 0, 0.05, 0.06, 0.05, [1, 0.6, 0.12], 3, 12, 8, 0.7); }); });
export const mucevherAgi = tembel((y) => { y.ile(MAL.buz).silindir(0, -0.26, 0, 0.001, 0.22, 0.26, null, 8, false).silindir(0, 0, 0, 0.22, 0.13, 0.1, null, 8); y.ile(MAL.isik).kure(0, -0.02, 0, 0.09, 0.1, 0.09, null, 10, 8); });
export const keseAgi = tembel((y) => { y.ile(MAL.deri).loft([[0, 0.13, 0.12], [0.06, 0.2, 0.18], [0.16, 0.19, 0.17], [0.25, 0.09, 0.08], [0.28, 0.06, 0.055], [0.34, 0.11, 0.1]], C.deri, 24); y.ile(MAL.kumas).halka(0, 0.275, 0, 0.064, 0.014, '#c7b58c', 18, 6); y.ile(MAL.altin); for (const [a, b] of [[0.24, 0.1], [-0.2, 0.17], [0.13, 0.24]]) y.silindir(a, 0, b, 0.055, 0.055, 0.016, C.altin, 14); });
export const balonAgi = tembel((y) => { y.ile(MAL.boya).loft([[-0.2, 0.03, 0.03], [-0.15, 0.09, 0.09], [0, 0.19, 0.19], [0.12, 0.17, 0.17], [0.2, 0.08, 0.08]], null, 24); y.silindir(0, -0.25, 0, 0.045, 0.02, 0.05, null, 12); });

// ---------------------------------------------------------------- doğa ve süs
const palmiye = (y, t, boy, egik) => { const r = rng(t), T = (v) => [egik * v * v, v * boy, 0]; y.ile(MAL.ahsap).yuzey(12, 30, (u, v) => { const a = (u % 1) * IKI, [x, yy] = T(v), k = 0.085 - v * 0.035 + (v < 0.08 ? (0.08 - v) * 0.6 : 0) + ((v * 15) % 1) * 0.013; return [x + Math.cos(a) * k, yy - 0.08, Math.sin(a) * k]; }, '#a37b4d'); const [tx, ty] = T(1); y.grup({ x: tx, y: ty - 0.08 }, () => { for (let i = 0; i < 9; i++) y.grup({ ry: (i / 9) * IKI + r() * 0.35 }, () => { const L = 0.78 + r() * 0.2, k0 = 0.32 + (i % 3) * 0.16; y.ile(MAL.yaprak).yuzey(8, 14, (u, v) => { const w = (u - 0.5) * 2, g = 0.15 * Math.sin(Math.min(1, v * 0.93 + 0.07) * PI) ** 0.6 * (1 - 0.22 * ((v * 14) % 2 > 1 ? Math.abs(w) : 0)), h = k0 * Math.sin(v * 1.7) - v * v * 0.62; return [v * L * (1 - v * 0.12), h - Math.abs(w) * g * 0.55, w * g]; }, i % 2 ? '#4fae3a' : '#3a9434', false); }); y.ile(MAL.kurk); for (let i = 0; i < 3; i++) y.kure(Math.cos(i * 2.1) * 0.08, -0.05, Math.sin(i * 2.1) * 0.08, 0.06, 0.065, 0.06, '#6d4122', 14, 10); }); };
export const palmiyeAgi = tembel((y) => palmiye(y, 3, 1.55, 0.35)), palmiye2Agi = tembel((y) => palmiye(y, 11, 1.2, -0.22));
export const caliAgi = tembel((y) => { y.ile(MAL.yaprak); for (let i = 0; i < 16; i++) y.grup({ ry: i * 2.4 }, () => { const e = 0.35 + (i % 4) * 0.27, L = 0.36 + (i % 3) * 0.05; y.yuzey(4, 7, (u, v) => { const w = (u - 0.5) * 2 * 0.075 * Math.sin(Math.min(1, v + 0.08) * PI * 0.95), d = v * L; return [Math.cos(e) * d, Math.sin(e) * d - v * v * 0.09, w]; }, i % 2 ? '#5cb942' : '#3f9b3c', false); }); y.ile(MAL.boya); for (const [a, b, r] of [[0.13, 0.27, '#ff5f7a'], [-0.14, 0.24, '#ffc22e'], [0.02, 0.33, '#ff5f7a']]) y.grup({ x: a, y: b, z: a * 0.8 + 0.06, o: 0.05 }, () => { for (let i = 0; i < 5; i++) y.kure(Math.cos(i * 1.257) * 0.8, 0, Math.sin(i * 1.257) * 0.8, 0.6, 0.25, 0.6, r, 8, 6); y.kure(0, 0.2, 0, 0.4, 0.3, 0.4, '#fff2a8', 8, 6); }); });
export const tropikKayaAgi = tembel((y) => { y.ile(MAL.tas).kaya(0, 0.14, 0, 0.42, 0.36, 0.38, C.tas, 1, 32, 22, 0.42).kaya(0.32, 0.04, 0.14, 0.2, 0.17, 0.2, C.tasK, 5, 20, 14, 0.42); });
export const kulubeAgi = tembel((y) => { for (const [x, z] of [[-0.4, -0.32], [0.4, -0.32], [-0.4, 0.32], [0.4, 0.32]]) y.ile(MAL.ahsap).silindir(x, -0.3, z, 0.035, 0.035, 0.95, C.odunK, 8); for (let i = 0; i < 9; i++) y.kutu(-0.4 + i * 0.1, 0.2, 0, 0.092, 0.035, 0.86, i % 2 ? C.odunA : C.odun, 0.008); for (let i = 0; i < 6; i++) { y.kutu(0, 0.27 + i * 0.075, -0.32, 0.78, 0.07, 0.03, i % 2 ? C.odunA : C.odun, 0.01); for (const s of [-1, 1]) y.kutu(s * 0.4, 0.27 + i * 0.075, 0, 0.03, 0.07, 0.64, i % 2 ? C.odun : C.odunA, 0.01).kutu(s * 0.265, 0.27 + i * 0.075, 0.32, 0.25, 0.07, 0.03, i % 2 ? C.odunA : C.odun, 0.01); } y.ile(MAL.deri).kutu(0, 0.44, 0.28, 0.3, 0.46, 0.02, '#3a2416', 0.01); y.ile(MAL.kurk); for (let k = 0; k < 4; k++) y.yuzey(48, 3, (u, v) => { const a = (u % 1) * IKI, r = 0.7 - k * 0.165 - v * 0.15 + (v < 0.1 ? Math.sin(a * 24) * 0.02 : 0); return [Math.cos(a) * r, 0.62 + k * 0.13 + v * 0.17, Math.sin(a) * r * 0.86]; }, k % 2 ? '#d8b260' : '#c79c4a'); y.kure(0, 1.18, 0, 0.09, 0.09, 0.09, '#d8b260', 14, 10); });
export const fenerKuleAgi = tembel((y) => { y.ile(MAL.tas).kaya(0, 0, 0, 0.62, 0.3, 0.6, C.tas, 3, 28, 16, 0.4); y.ile(MAL.boya).yuzey(32, 20, (u, v) => { const a = (u % 1) * IKI, r = 0.34 - v * 0.12; return [Math.cos(a) * r, 0.1 + v * 1.7, Math.sin(a) * r]; }, C.beyaz, true, (u, v) => (Math.floor(v * 5) % 2 ? renkOku(C.kir) : renkOku('#fbf7ec'))); y.silindir(0, 1.78, 0, 0.3, 0.3, 0.06, C.lacivert, 28); y.ile(MAL.isik).silindir(0, 1.84, 0, 0.15, 0.15, 0.24, [1, 0.82, 0.4], 20); y.ile(MAL.celik); for (let i = 0; i < 6; i++) y.silindir(Math.cos(i * PI / 3) * 0.18, 1.84, Math.sin(i * PI / 3) * 0.18, 0.012, 0.012, 0.24, C.koyu, 6); y.halka(0, 1.96, 0, 0.29, 0.01, C.koyu, 28, 5); y.ile(MAL.boya).loft([[2.08, 0.25, 0.25], [2.12, 0.2, 0.2], [2.25, 0.05, 0.05]], C.kir, 26); y.kure(0, 2.29, 0, 0.035, 0.035, 0.035, C.altin, 10, 8); y.ile(MAL.deri).kutu(0, 0.33, 0.325, 0.15, 0.3, 0.05, C.deriK, 0.02); });
export const iskeleAgi = tembel((y) => { for (let i = 0; i < 12; i++) y.ile(MAL.ahsap).grup({ z: -1.1 + i * 0.2, ry: (hash(i, 1, 1) - 0.5) * 0.05 }, () => y.kutu((hash(i, 2, 2) - 0.5) * 0.05, 0, 0, 1.0, 0.05, 0.18, i % 3 ? C.odun : C.odunA, 0.012)); for (const s of [-1, 1]) for (const z of [-1, 0, 1]) { y.ile(MAL.ahsap).silindir(s * 0.46, -1.2, z, 0.06, 0.055, 1.5, C.odunK, 10); y.ile(MAL.kumas).halka(s * 0.46, 0.2, z, 0.06, 0.016, C.krem, 16, 6).halka(s * 0.46, 0.225, z, 0.06, 0.016, C.krem, 16, 6); } });
export const sandalAgi = tembel((y) => { y.ile(MAL.ahsap).yuzey(26, 10, (u, v) => { const t = u * 2 - 1, a = (v - 0.5) * PI, g = 0.3 * (1 - Math.abs(t) ** 2.6), d = Math.cos(a) * 0.24 * (1 - Math.abs(t) ** 3); return [Math.sin(a) * g, 0.24 - d + Math.abs(t) ** 3 * 0.14, t * 0.75]; }, null, false); for (const z of [-0.3, 0.15]) y.kutu(0, 0.18, z, 0.5, 0.03, 0.12, C.odunA, 0.01); for (const s of [-1, 1]) y.grup({ x: s * 0.33, y: 0.22, z: 0, ry: 0.3 * s, rx: 0.12 }, () => { y.grup({ rx: PI / 2 }, () => y.silindir(0, -0.4, 0, 0.014, 0.014, 0.8, C.odunA, 8)); y.kutu(0, 0, 0.44, 0.09, 0.014, 0.2, C.odunA, 0.006); }); });
export const kampAgi = tembel((y) => { y.ile(MAL.ahsap).silindir(0, 0, 0, 0.034, 0.03, 0.85, C.odunK, 10); for (const [h, a, r] of [[0.72, 0.35, C.kir], [0.52, -0.4, '#2f8cf0'], [0.33, 0.15, '#ffc22e']]) y.grup({ y: h, ry: a }, () => y.ile(MAL.boya).levha([[-0.22, -0.07], [0.2, -0.07], [0.29, 0], [0.2, 0.07], [-0.22, 0.07]], 0.05, r, 0.05)); });
export const gemiAgi = tembel((y) => { const G = (t) => 0.62 * (1 - Math.max(0, t) ** 2.6) * (t < -0.8 ? 0.94 : 1), K = (t) => 0.52 + (t > 0 ? t * t * 0.4 : t * t * 0.34); y.ile(MAL.ahsap).yuzey(34, 14, (u, v) => { const t = u * 2 - 1, a = (v - 0.5) * PI, g = G(t), d = Math.cos(a) ** 0.7 * (0.85 - Math.max(0, t) ** 3 * 0.35); return [Math.sin(a) * g, K(t) - d, t * 1.8]; }, C.odun, false, (u, v) => (Math.abs(v - 0.5) > 0.37 ? [-1, 0, 0] : renkOku(Math.floor(v * 28) % 2 ? C.odun : '#95612f'))); y.yuzey(20, 2, (u, v) => { const t = u * 2 - 1; return [(v - 0.5) * 2 * G(t) * 0.95, K(t) - 0.16, t * 1.75]; }, C.odunA, false); y.kutu(0, 0.86, -1.5, 1.1, 0.5, 0.55, C.odun, 0.03).kutu(0, 1.13, -1.5, 1.2, 0.05, 0.65, C.odunA, 0.015); y.ile(MAL.isik); for (const x of [-0.3, 0, 0.3]) y.kutu(x, 0.88, -1.79, 0.17, 0.2, 0.02, [1, 0.72, 0.28], 0.02); for (const [z, h] of [[0.45, 2.7], [-0.65, 2.3]]) { y.ile(MAL.ahsap).silindir(0, 0.2, z, 0.05, 0.035, h, C.odunK, 10); [[0.36, 0.95, 0.72], [0.68, 0.7, 0.55]].forEach(([o, w, b]) => { const yy = 0.25 + h * o; y.ile(MAL.ahsap).grup({ y: yy + b * 0.5, z, rz: PI / 2 }, () => y.silindir(0, -w * 0.75, 0, 0.022, 0.022, w * 1.5, C.odunK, 8)); y.ile(MAL.kumas).yuzey(18, 10, (u, v) => [(u - 0.5) * w * (1.4 - v * 0.12), yy - b * 0.5 + v * b, z + 0.05 + Math.sin(v * PI) * Math.sin(u * PI) * 0.24], C.beyaz, false); }); } y.grup({ x: 0, y: 2.72, z: 0.45, o: 0.42 }, () => y.ile(MAL.kumas).yuzey(12, 6, (u, v) => [u * 1.0, v * 0.55, Math.sin(u * 6) * 0.08], C.siyah, false)); y.ile(MAL.ahsap).grup({ y: 0.95, z: 1.6, rx: 1.15 }, () => y.silindir(0, 0, 0, 0.045, 0.02, 0.95, C.odunK, 8)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) y.grup({ x: s * 0.56, y: 0.36, z: -0.8 + i * 0.45, rz: -s * PI / 2 }, () => y.ile(MAL.celik).silindir(0, 0, 0, 0.055, 0.045, 0.16, '#3a3f4a', 12)); });
export const kizakAgi = tembel((y) => { // sörf tahtası
  y.ile(MAL.boya).yuzey(28, 26, (u, v) => { const a = (u % 1) * IKI, t = v * 2 - 1, g = 0.24 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.6)); return [Math.cos(a) * g, 0.05 + Math.sin(a) * 0.028 * (g / 0.24) + (t > 0 ? t ** 3 * 0.16 : 0), t * 0.85]; }, null, true, (u, v) => { const x = Math.cos((u % 1) * IKI); return Math.abs(x) < 0.16 || Math.abs(v - 0.28) < 0.03 ? renkOku('#fff4da') : [-1, 0, 0]; });
});
export const levhaTasAgi = tembel((y) => { y.ile(MAL.tas).kutu(0, 0, 0, 1, 1, 1, C.tas, 0.045, 2); });

// Dev Ahtapot: gövde, baş ve dokunaç ayrı oynar
const AH = ['#a24fc4', '#c57ae0', '#7f38a3'];
export const devGovdeAgi = tembel((y) => { y.ile(MAL.ten).loft([[-0.4, 1.7, 1.2], [0.1, 1.45, 1.05], [0.8, 1.2, 0.95], [1.6, 1.25, 0.98], [2.4, 1.3, 1.0], [2.9, 0.9, 0.7]], AH[0], 44); for (let i = 0; i < 16; i++) { const a = PI / 2 + (hash(i, 1, 4) - 0.5) * 2.6, h = 0.3 + hash(i, 2, 4) * 2.1, r = 0.08 + hash(i, 3, 4) * 0.12; y.kure(Math.cos(a) * 1.2, h, Math.sin(a) * 0.94, r, r, 0.07, AH[1], 14, 10); } });
export const devBasAgi = tembel((y) => { y.ile(MAL.ten).loft([[-0.5, 0.75, 0.6], [-0.15, 1.12, 0.92], [0.35, 1.2, 1.0], [0.95, 1.32, 1.1, 0, -0.12], [1.6, 1.1, 0.95, 0, -0.3], [2.05, 0.6, 0.5, 0, -0.42], [2.2, 0.2, 0.2, 0, -0.46]], AH[0], 44); for (const s of [-1, 1]) { y.ile(MAL.boya).kure(s * 0.42, 0.45, 0.83, 0.36, 0.42, 0.28, '#fff8dc', 26, 18).kure(s * 0.36, 0.42, 1.075, 0.14, 0.2, 0.06, '#1b1410', 18, 12); y.ile(MAL.isik).kure(s * 0.36 + 0.05, 0.52, 1.128, 0.042, 0.05, 0.014, '#ffffff', 10, 8); y.ile(MAL.ten).grup({ x: s * 0.42, y: 0.45, z: 0.83, rz: s * 0.38 }, () => y.yuzey(20, 8, (u, v) => { const a = (u % 1) * IKI, b = v * 1.22; return [Math.sin(b) * Math.cos(a) * 0.385, Math.cos(b) * 0.45, Math.sin(b) * Math.sin(a) * 0.31]; }, AH[2])); } y.ile(MAL.deri).yuzey(24, 6, (u, v) => { const t = u * PI; return [Math.cos(t) * 0.42 * v, -0.17 + Math.sin(t) * 0.16 * v - 0.06, 0.945 - (Math.cos(t) * v) ** 2 * 0.09]; }, '#4a1030', false); y.ile(MAL.boya); for (const s of [-1, 1]) y.grup({ x: s * 0.2, y: -0.2, z: 0.95 }, () => y.silindir(0, 0, 0, 0.055, 0.004, 0.13, '#fffdf4', 8)); y.ile(MAL.ten); for (const [x, h, z, r] of [[0.75, 1.15, 0.72, 0.16], [-0.6, 1.4, 0.62, 0.2], [0.2, 1.62, 0.55, 0.13], [-0.95, 0.9, 0.55, 0.12]]) y.kure(x, h, z, r, r, 0.14, AH[1], 16, 12); });
export const devKolAgi = tembel((y) => { const yol = (v) => [0, -v * 2.5 + (v > 0.72 ? (v - 0.72) ** 2 * 5.5 : 0), Math.sin(v * 3.4) * 0.35 + (v > 0.6 ? (v - 0.6) * 1.1 : 0)], R = (v) => 0.42 * (1 - v * 0.72) * (v > 0.94 ? Math.sqrt(Math.max(0, (1 - v) / 0.06)) : 1); y.ile(MAL.ten).yuzey(22, 34, (u, v) => { const a = (u % 1) * IKI, [x, h, z] = yol(v), r = R(v); return [x + Math.cos(a) * r, h + Math.sin(a) * r * v * 0.5, z + Math.sin(a) * r]; }, AH[0]); y.kure(0, 0, 0, 0.42, 0.4, 0.42, AH[0], 24, 16); y.ile(MAL.boya); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const v = 0.16 + i * 0.088, [, h, z] = yol(v), r = R(v); y.grup({ x: s * r * 0.42, y: h, z: z + r * 0.88, rx: PI / 2, o: r * 0.75 }, () => y.halka(0, 0, 0, 0.3, 0.13, '#ffc4dd', 14, 7)); } });

// ---------------------------------------------------------------- ada
export const ADA_A = 9.3 * BUYUT[0], ADA_B = 13 * BUYUT[1];
const TEPELER = [[0, 0, 13, 48, 2.1], [-4.6, 13.5, 11, 26, 0.9], [4.6, -13, 11, 30, 1.05]]; // x, z, genişlikler, boy
const YOLLAR = SONRA.flatMap((l, a) => l.map((b) => [...YER[a], ...YER[b]]));
const yolUzak = (x, z) => { let en = 99; for (const [a, b, c, d] of YOLLAR) { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))), k = Math.hypot(x - a - u * t, z - b - v * t); if (k < en) en = k; } return en; };
const yum = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kiyiE = (x, z) => { const a = Math.atan2(z, x); return Math.hypot(x / ADA_A, z / ADA_B) * (1 - 0.02 * Math.sin(a * 5 + 1) - 0.014 * Math.sin(a * 9)); };
const hamY = (x, z, yu = null) => { // yumuşak tepeli, kumsalı denize inen ada
  const e = kiyiE(x, z), kenar = e > 0.9 ? -Math.min(3, (e - 0.9) * 4.6 + Math.max(0, e - 1) * 12) : 0, taban = TEPELER.reduce((t, [a, b, p, q, h]) => t + h * Math.exp(-((x - a) ** 2 / p + (z - b) ** 2 / q)), 0.16);
  return taban + (gur3(x * 0.6 + 3, 0, z * 0.6 + 8) - 0.35) * 0.7 * yum(0.8, 2, yu ?? yolUzak(x, z)) * yum(0.92, 0.7, e) + kenar;
};
export const KARE_YER = YER.map(([x, z]) => [x, hamY(x, z, 0) + 0.12, z]);
// Karelerin çevresi düzleştirilir ki yamaç karenin üstüne taşmasın.
export const zeminY = (x, z) => { let y = hamY(x, z); for (const [a, b, c] of KARE_YER) { const u = Math.hypot(a - x, c - z); if (u < 1.2) y += (b - 0.14 - y) * yum(1.2, 0.72, u); } return y; };
let ada = null;
export function adaAgi() {
  return (ada ??= (() => {
    const en = 120, boy = 228, W = 30, H = 60, y = new Yapi(), T = new Float32Array((en + 1) * (boy + 1)), X = (i) => (i / en - 0.5) * W, Z = (j) => (j / boy - 0.5) * H, al = (i, j) => T[Math.max(0, Math.min(boy, j)) * (en + 1) + Math.max(0, Math.min(en, i))], a = W / en, c = H / boy;
    for (let j = 0; j <= boy; j++) for (let i = 0; i <= en; i++) T[j * (en + 1) + i] = zeminY(X(i), Z(j));
    for (let j = 0; j <= boy; j++) for (let i = 0; i <= en; i++) {
      const t = al(i, j), n = birim((al(i - 1, j) - al(i + 1, j)) / (2 * a), 1, (al(i, j - 1) - al(i, j + 1)) / (2 * c)), x = X(i), z = Z(j);
      let cukur = 0; for (const [p, q] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) cukur += Math.max(0, al(i + p, j + q) - t);
      y.v.push(x, t, z, ...n, Math.max(0.5, 1 - cukur * 0.2), 0, yum(0.79, 0.68, kiyiE(x, z) + (gur3(x * 0.9, 7, z * 0.9) - 0.5) * 0.1), MAL.araziAda); // mavi kanal: çimen payı
    }
    for (let j = 0; j < boy; j++) for (let i = 0; i < en; i++) { const p = j * (en + 1) + i, q = p + en + 1; if (al(i, j) < -2.4 && al(i + 1, j + 1) < -2.4) continue; y.i.push(p, p + 1, q, p + 1, q + 1, q); }
    return y.bitir();
  })());
}
const SONRA_COK = new Set(SONRA.flatMap((l, i) => (l.length > 1 ? [YER[i].join()] : []))); // yön oku yalnız ayrımlardan çıkan yollarda
export const yolAgi = tembel((y) => { // kareleri bağlayan açık renkli yol ve yön okları
  for (const [a, b, c, d] of YOLLAR) {
    const u = c - a, v = d - b, L = Math.hypot(u, v), nx = -v / L, nz = u / L, Y = (t, w) => zeminY(a + u * t + nx * w, b + v * t + nz * w);
    y.ile(MAL.kumas).yuzey(4, 9, (p, q) => { const w = (0.5 - p) * 0.46; return [a + u * q + nx * w, Math.max(Y(q, w), Y(q, 0)) + 0.045 - (p === 0 || p === 1 ? 0.05 : 0), b + v * q + nz * w]; }, '#d9bf90', false);
    if (SONRA_COK.has(a + ',' + b)) y.grup({ x: (a + c) / 2, y: Y(0.5, 0) + 0.066, z: (b + d) / 2, ry: Math.atan2(u, v) }, () => y.grup({ rx: PI / 2 }, () => y.ile(MAL.boya).levha([[-0.1, -0.045], [0, 0.045], [0.1, -0.045], [0.1, 0.02], [0, 0.11], [-0.1, 0.02]].reverse(), 0.02, '#8a633f')));
  }
});
export const denizAgi = tembel((y) => y.izgara(60, 60, (i, j) => { const k = (t) => { const s = (t / 60 - 0.5) * 2; return s * s * s * 60 + s * 12; }; return [[k(i), 0, k(j)], [0, 1, 0]]; }, null));
export const BASAMAKLAR = [];
const SUS = { palmiye: palmiyeAgi, palmiye2: palmiye2Agi, cali: caliAgi, kaya: tropikKayaAgi, kulube: kulubeAgi, fener: fenerKuleAgi, fici: ficiAgi, sandal: sandalAgi, iskele: iskeleAgi, gemi: gemiAgi };
export const susAgi = (s) => SUS[s.tur]();
export const TOP_YER = [[0, 5.2], [-4.6, -4.8]].map(([x, z]) => [x * BUYUT[0], z * BUYUT[1]]); // kıyı topları
export const SUSLER = (() => {
  const r = rng(77), l = [];
  const ekle = (tur, x, z, o, aci, dy = -0.04) => l.push({ tur, x, z, y: zeminY(x, z) + dy, o, aci, renk: renkOku('#2f8cf0') });
  l.push({ tur: 'gemi', x: 9.4, y: -0.62, z: 23.2, o: 1.05, aci: -1.15, renk: renkOku(C.kir) }, { tur: 'iskele', x: 3.6, y: -0.12, z: 24.9, o: 1, aci: 0.25, renk: [1, 1, 1] }, { tur: 'sandal', x: -5.6, y: -0.6, z: 25, o: 1, aci: 0.9, renk: renkOku('#2fbf71') });
  const uygun = (x, z, u, m, eMax) => kiyiE(x, z) < eMax && yolUzak(x, z) > u && l.every((s) => Math.hypot(s.x - x, s.z - z) > m) && TOP_YER.every(([a, b]) => Math.hypot(a - x, b - z) > 1.5);
  for (const [tur, adet, u, m, o, eMax] of [['fener', 1, 1.35, 4, 1, 0.9], ['kulube', 4, 1.6, 6, 0.95, 0.75], ['palmiye', 13, 1.25, 2.4, 1, 0.93], ['palmiye2', 9, 1.2, 2.2, 1, 0.93], ['kaya', 7, 1.15, 2.6, 1, 0.93], ['cali', 18, 1.0, 1.5, 1, 0.76]])
    for (let k = 0, n = 0; k < 1500 && n < adet; k++) { const x = (r() - 0.5) * 18 * BUYUT[0], z = (tur === 'fener' ? -4 - r() * 8 : (r() - 0.5) * 25) * BUYUT[1]; if (uygun(x, z, u, m, eMax)) { ekle(tur, x, z, o * (0.88 + r() * 0.24), tur === 'kulube' ? (r() - 0.5) * 0.9 : r() * 6.28); n++; } }
  return l;
})();
