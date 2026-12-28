// Han Hamam'ın 3B modelleri: taşlar, evler, zar. Hazır model dosyası yok; hepsi burada hesaplanır.
// Ağ (mesh) biçimi: { v: Float32Array (konum 3, normal 3, renk 3, malzeme 1), i: Uint32Array }
// Malzeme: 0-1 pürüz; +2 metal; 5 ışıyan. Renk TINT ise çizim sırasında verilen renk kullanılır.

export const TASLAR = [
  { id: 'kedi', ad: 'Kedi', emoji: '🐱' }, { id: 'kopek', ad: 'Köpek', emoji: '🐶' },
  { id: 'araba', ad: 'Araba', emoji: '🚗' }, { id: 'penguen', ad: 'Penguen', emoji: '🐧' },
  { id: 'vapur', ad: 'Vapur', emoji: '⛴️' }, { id: 'caydanlik', ad: 'Çaydanlık', emoji: '🫖' },
  { id: 'sapka', ad: 'Şapka', emoji: '🎩' }, { id: 'kardanadam', ad: 'Kardan Adam', emoji: '⛄' },
];

const TINT = [-1, -1, -1];
const h2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const R = {
  krem: h2('#fff1dc'), turuncu: h2('#e8872f'), koyuTuruncu: h2('#b9591a'), pembe: h2('#f08c92'), siyah: h2('#14141c'), beyaz: h2('#f7f8fb'),
  kahve: h2('#b9763c'), koyuKahve: h2('#5f3519'), kirmizi: h2('#c81f2b'), koyuKirmizi: h2('#7e1019'), altin: h2('#f2c14e'), krom: h2('#dfe4ea'),
  cam: h2('#1a2a3a'), lacivert: h2('#1e2a47'), yesil: h2('#1f6b3a'), havuc: h2('#f27a1a'), lastik: h2('#1b1b1f'), mavi: h2('#2b6cc4'),
  sari: h2('#f5b81f'), goz: h2('#7fb93f'), kar: h2('#f4f9ff'), odun: h2('#6b4423'), duvar: h2('#f3dfb8'), isik: h2('#ffcf70'),
};

// ---------------------------------------------------------------- yontulan gövdeler (uzaklık alanı)
const TUR = { elips: 0, kapsul: 1, kutu: 2, halka: 3, silindir: 4, islev: 5 };
const elips = (c, r, renk, ek) => ({ tur: 0, c, r, renk, ...ek });
const kapsul = (a, b, r1, r2, renk, ek) => ({ tur: 1, c: a, b: [b[0] - a[0], b[1] - a[1], b[2] - a[2]], r1, r2, renk, ...ek });
const kutu = (c, h, y, renk, ek) => ({ tur: 2, c, h, y, renk, ...ek });
const halka = (c, R1, r, renk, ek) => ({ tur: 3, c, R: R1, r, renk, ...ek });
const silindir = (c, r, h, y, renk, ek) => ({ tur: 4, c, r, h, y, renk, ...ek });
const islev = (f, renk, ek) => ({ tur: TUR.islev, c: [0, 0, 0], f, renk, ...ek });

function donme([a, b, c]) { // Rz * Ry * Rx, satır düzeni
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  return [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa, sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
}

function uzak(q, x, y, z) {
  if (q.ayna && x < 0) x = -x;
  x -= q.c[0]; y -= q.c[1]; z -= q.c[2];
  if (q.don) {
    const m = q.m ??= donme(q.don), a = x, b = y;
    x = m[0] * a + m[3] * b + m[6] * z; y = m[1] * a + m[4] * b + m[7] * z; z = m[2] * a + m[5] * b + m[8] * z;
  }
  switch (q.tur) {
    case 0: {
      const [a, b, c] = q.r, k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
      return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
    }
    case 1: {
      const [a, b, c] = q.b, t = Math.max(0, Math.min(1, (x * a + y * b + z * c) / (a * a + b * b + c * c)));
      return Math.hypot(x - a * t, y - b * t, z - c * t) - (q.r1 + (q.r2 - q.r1) * t);
    }
    case 2: {
      const a = Math.abs(x) - q.h[0] + q.y, b = Math.abs(y) - q.h[1] + q.y, c = Math.abs(z) - q.h[2] + q.y;
      return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - q.y;
    }
    case 3: return Math.hypot(Math.hypot(x, z) - q.R, y) - q.r;
    case 4: {
      const a = Math.hypot(x, z) - q.r + q.y, b = Math.abs(y) - q.h + q.y;
      return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - q.y;
    }
    default: return q.f(x, y, z);
  }
}

function alan(l, x, y, z) {
  let d = 9;
  for (const q of l) {
    const u = uzak(q, x, y, z);
    if (q.kes) { d = Math.max(d, -u); continue; }
    const k = q.k ?? 0.04, h = Math.max(k - Math.abs(d - u), 0) / k;
    d = Math.min(d, u) - h * h * k * 0.25;
  }
  return d;
}

// Uzaklık alanından pürüzsüz yüzey (surface nets), sonra yüzeye oturtma ve gerçek normal.
function yont(l, alt, ust, N = 62) {
  const s = Math.max(ust[0] - alt[0], ust[1] - alt[1], ust[2] - alt[2]) / N;
  const n = [0, 1, 2].map((i) => Math.ceil((ust[i] - alt[i]) / s) + 1), [nx, ny, nz] = n; // köşe sayıları
  const D = new Float32Array(nx * ny * nz), no = (i, j, k) => i + nx * (j + ny * k), B = 4;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const orta = alan(l, alt[0] + (i + 1.5) * s, alt[1] + (j + 1.5) * s, alt[2] + (k + 1.5) * s), bos = Math.abs(orta) > s * 5.6;
    for (let c = k; c < Math.min(k + B, nz); c++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++)
      D[no(a, b, c)] = bos ? orta : alan(l, alt[0] + a * s, alt[1] + b * s, alt[2] + c * s);
  }
  const H = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  const KENAR = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], g = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0;
    for (let q = 0; q < 8; q++) { g[q] = D[no(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (g[q] < 0) m++; }
    if (!m || m === 8) continue;
    let x = 0, y = 0, z = 0, adet = 0;
    for (const [a, b] of KENAR) {
      if ((g[a] < 0) === (g[b] < 0)) continue;
      const t = g[a] / (g[a] - g[b]), al = (bit) => ((a >> bit) & 1) * (1 - t) + ((b >> bit) & 1) * t;
      x += al(0); y += al(1); z += al(2); adet++;
    }
    H[no(i, j, k)] = P.length / 3;
    P.push(alt[0] + (i + x / adet) * s, alt[1] + (j + y / adet) * s, alt[2] + (k + z / adet) * s);
  }
  const dort = (a, b, c, d) => { if (a >= 0 && b >= 0 && c >= 0 && d >= 0) I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const d = D[no(i, j, k)] < 0;
    if (d !== D[no(i + 1, j, k)] < 0) dort(H[no(i, j, k)], H[no(i, j - 1, k)], H[no(i, j - 1, k - 1)], H[no(i, j, k - 1)]);
    if (d !== D[no(i, j + 1, k)] < 0) dort(H[no(i, j, k)], H[no(i - 1, j, k)], H[no(i - 1, j, k - 1)], H[no(i, j, k - 1)]);
    if (d !== D[no(i, j, k + 1)] < 0) dort(H[no(i, j, k)], H[no(i - 1, j, k)], H[no(i - 1, j - 1, k)], H[no(i, j - 1, k)]);
  }
  const V = [], e = 0.004;
  for (let q = 0; q < P.length; q += 3) {
    let [x, y, z] = [P[q], P[q + 1], P[q + 2]], a = 0, b = 1, c = 0;
    for (let tur = 0; tur < 2; tur++) {
      a = alan(l, x + e, y, z) - alan(l, x - e, y, z); b = alan(l, x, y + e, z) - alan(l, x, y - e, z); c = alan(l, x, y, z + e) - alan(l, x, y, z - e);
      const u = Math.hypot(a, b, c) || 1;
      a /= u; b /= u; c /= u;
      if (tur) break;
      const d = Math.max(-s, Math.min(s, alan(l, x, y, z)));
      x -= a * d; y -= b * d; z -= c * d;
    }
    let en = 9, sec = l[0];
    for (const o of l) if (!o.kes) { const d = uzak(o, x, y, z); if (d < en) { en = d; sec = o; } }
    const renk = typeof sec.renk === 'function' ? sec.renk(x, y, z) : sec.renk;
    V.push(x, y, z, a, b, c, renk[0], renk[1], renk[2], renk[3] ?? sec.puruz ?? 0.42);
  }
  return { v: V, i: I };
}

// ---------------------------------------------------------------- keskin parçalar
class Parca {
  constructor(ilk) { this.v = ilk ? ilk.v : []; this.i = ilk ? ilk.i : []; }
  nokta(p, n, renk, mal) { this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], renk[0], renk[1], renk[2], mal); return this.v.length / 10 - 1; }
  kure(c, r, renk, mal = 0.2, { ayna = false, don = null } = {}) {
    if (typeof r === 'number') r = [r, r, r];
    if (ayna) this.kure([-c[0], c[1], c[2]], r, renk, mal, { don: don && [don[0], -don[1], -don[2]] });
    const m = don ? donme(don) : null, S = 16, T = 10, ilk = this.v.length / 10;
    const cevir = (x, y, z) => (m ? [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z] : [x, y, z]);
    for (let t = 0; t <= T; t++) for (let s = 0; s <= S; s++) {
      const a = (t / T) * Math.PI, b = (s / S) * Math.PI * 2, x = Math.sin(a) * Math.cos(b), y = Math.cos(a), z = Math.sin(a) * Math.sin(b);
      const k = 1 / Math.hypot(x / r[0], y / r[1], z / r[2]), p = cevir(x * r[0], y * r[1], z * r[2]);
      this.nokta([c[0] + p[0], c[1] + p[1], c[2] + p[2]], cevir((x / r[0]) * k, (y / r[1]) * k, (z / r[2]) * k), renk, mal);
    }
    for (let t = 0; t < T; t++) for (let s = 0; s < S; s++) { const a = ilk + t * (S + 1) + s, b = a + S + 1; this.i.push(a, b, a + 1, b, b + 1, a + 1); }
    return this;
  }
  // Çark gibi döndürülen kesit: [[yarıçap, yükseklik, renk?, malzeme?], ...]; eksen 'y' ya da 'x'.
  donel(kesit, renk, mal = 0.4, { c = [0, 0, 0], eksen = 'y', S = 36, yumusak = false } = {}) {
    for (let q = 0; q < kesit.length - 1; q++) {
      const [r1, y1] = kesit[q], [r2, y2, rk = renk, ml = mal] = kesit[q + 1], u = Math.hypot(r2 - r1, y2 - y1) || 1;
      const egim = (a, b) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / w, -(b[0] - a[0]) / w]; };
      let n1 = [(y2 - y1) / u, -(r2 - r1) / u], n2 = n1;
      if (yumusak && q > 0) { const o = egim(kesit[q - 1], kesit[q]); n1 = [(n1[0] + o[0]) / 2, (n1[1] + o[1]) / 2]; }
      if (yumusak && q < kesit.length - 2) { const o = egim(kesit[q + 1], kesit[q + 2]); n2 = [(n2[0] + o[0]) / 2, (n2[1] + o[1]) / 2]; }
      const ilk = this.v.length / 10;
      for (let s = 0; s <= S; s++) {
        const a = (s / S) * Math.PI * 2, C = Math.cos(a), Z = Math.sin(a);
        const yer = (r, y) => (eksen === 'y' ? [c[0] + r * C, c[1] + y, c[2] + r * Z] : [c[0] + y, c[1] + r * C, c[2] + r * Z]);
        const yon = (n) => (eksen === 'y' ? [n[0] * C, n[1], n[0] * Z] : [n[1], n[0] * C, n[0] * Z]);
        this.nokta(yer(r1, y1), yon(n1), rk, ml);
        this.nokta(yer(r2, y2), yon(n2), rk, ml);
      }
      for (let s = 0; s < S; s++) { const a = ilk + s * 2; this.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    return this;
  }
  // Düz yüz; normal, "ic" noktasından dışarı bakar.
  yuz(kose, ic, renk, mal = 0.7) {
    const [a, b, c] = kose, u = [0, 1, 2].map((q) => b[q] - a[q]), w = [0, 1, 2].map((q) => c[q] - a[q]);
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const b2 = Math.hypot(...n) || 1, yon = n[0] * (a[0] - ic[0]) + n[1] * (a[1] - ic[1]) + n[2] * (a[2] - ic[2]) < 0 ? -1 : 1;
    n = n.map((x) => (x / b2) * yon);
    const l = kose.map((p) => this.nokta(p, n, renk, mal));
    for (let q = 2; q < l.length; q++) this.i.push(l[0], l[q - 1], l[q]);
    return this;
  }
  kutu(c, h, renk, mal = 0.6) {
    const k = (x, y, z) => [c[0] + x * h[0], c[1] + y * h[1], c[2] + z * h[2]];
    for (const s of [-1, 1]) {
      this.yuz([k(s, -1, -1), k(s, 1, -1), k(s, 1, 1), k(s, -1, 1)], c, renk, mal);
      this.yuz([k(-1, s, -1), k(1, s, -1), k(1, s, 1), k(-1, s, 1)], c, renk, mal);
      this.yuz([k(-1, -1, s), k(1, -1, s), k(1, 1, s), k(-1, 1, s)], c, renk, mal);
    }
    return this;
  }
  bitir() { return { v: new Float32Array(this.v), i: new Uint32Array(this.i) }; }
}

const gozler = (p, x, y, z, r, iris) => {
  if (iris) p.kure([x, y, z], r, iris, 0.12, { ayna: true }).kure([x * 0.96, y, z + r * 0.42], [r * 0.5, r * 0.78, r * 0.68], R.siyah, 0.08, { ayna: true });
  else p.kure([x, y, z], r, R.siyah, 0.08, { ayna: true });
  for (const s of [-1, 1]) p.kure([s * x + r * 0.3, y + r * 0.42, z + r * 0.92], r * 0.24, R.beyaz, 5);
};

// ---------------------------------------------------------------- taşlar (yükseklik ~1, yüzü +z'ye bakar)
const KUR = {
  kedi() {
    const tuy = (x, y, z) => (Math.sin(y * 34 + Math.abs(x) * 9 + z * 5) > 0.55 && z < 0.14 ? R.koyuTuruncu : R.turuncu);
    const bas = (x, y, z) => (y > 0.8 && Math.abs(Math.sin(x * 42)) > 0.72 && Math.abs(x) < 0.12 && z > -0.02 ? R.koyuTuruncu : tuy(x, y * 0.6 + 0.3, z));
    const p = new Parca(yont([
      elips([0, 0.33, -0.05], [0.2, 0.3, 0.21], tuy), elips([0, 0.38, 0.07], [0.135, 0.19, 0.13], R.krem, { k: 0.07 }),
      elips([0.14, 0.17, -0.05], [0.12, 0.165, 0.19], tuy, { ayna: true, k: 0.05 }),
      kapsul([0.075, 0.32, 0.12], [0.085, 0.07, 0.17], 0.058, 0.05, R.turuncu, { ayna: true, k: 0.04 }),
      elips([0.087, 0.04, 0.205], [0.063, 0.045, 0.08], R.krem, { ayna: true, k: 0.02 }), elips([0.185, 0.04, 0.12], [0.065, 0.045, 0.1], R.krem, { ayna: true, k: 0.02 }),
      elips([0, 0.735, 0.06], [0.225, 0.185, 0.185], bas, { k: 0.09 }), elips([0.048, 0.675, 0.222], [0.062, 0.048, 0.045], R.krem, { ayna: true, k: 0.03 }),
      elips([0, 0.635, 0.2], [0.05, 0.04, 0.05], R.krem, { k: 0.03 }),
      kapsul([0.125, 0.84, 0.05], [0.178, 1.0, 0.035], 0.082, 0.014, R.turuncu, { ayna: true, k: 0.03 }),
      kapsul([0, 0.1, -0.22], [0.2, 0.07, -0.25], 0.058, 0.055, tuy, { k: 0.05 }), kapsul([0.2, 0.07, -0.25], [0.33, 0.065, -0.05], 0.055, 0.052, R.turuncu, { k: 0.03 }),
      kapsul([0.33, 0.065, -0.05], [0.29, 0.065, 0.14], 0.052, 0.042, R.koyuTuruncu, { k: 0.03 }),
    ], [-0.34, -0.03, -0.36], [0.42, 1.05, 0.34]));
    p.kure([0.143, 0.9, 0.09], [0.034, 0.075, 0.03], R.pembe, 0.5, { ayna: true, don: [-0.12, 0, -0.3] });
    gozler(p, 0.088, 0.762, 0.207, 0.043, R.goz);
    p.kure([0, 0.712, 0.262], [0.024, 0.017, 0.016], R.pembe, 0.25);
    p.donel([[0.142, -0.022], [0.166, -0.012], [0.166, 0.012], [0.142, 0.022]], R.kirmizi, 0.35, { c: [0, 0.572, 0.035], yumusak: true });
    p.kure([0, 0.535, 0.198], 0.032, R.altin, 2.2);
    return p;
  },
  kopek() {
    const post = (x, y, z) => (Math.abs(x) < 0.045 + Math.max(0, z) * 0.12 && z > 0 && y > 0.6 ? R.krem : R.kahve);
    const sirt = (x, y, z) => (z < -0.06 + Math.sin(x * 14) * 0.03 && y > 0.2 ? R.koyuKahve : R.kahve);
    const p = new Parca(yont([
      elips([0, 0.33, -0.05], [0.205, 0.29, 0.21], sirt), elips([0, 0.38, 0.08], [0.14, 0.2, 0.13], R.krem, { k: 0.07 }),
      elips([0.15, 0.17, -0.05], [0.12, 0.165, 0.19], R.kahve, { ayna: true, k: 0.05 }),
      kapsul([0.09, 0.34, 0.12], [0.1, 0.08, 0.17], 0.064, 0.056, R.kahve, { ayna: true, k: 0.04 }),
      elips([0.102, 0.045, 0.205], [0.07, 0.05, 0.085], R.krem, { ayna: true, k: 0.02 }), elips([0.2, 0.045, 0.12], [0.068, 0.05, 0.1], R.krem, { ayna: true, k: 0.02 }),
      elips([0, 0.75, 0.05], [0.2, 0.19, 0.185], post, { k: 0.09 }), elips([0, 0.68, 0.22], [0.105, 0.082, 0.13], R.krem, { k: 0.06 }),
      elips([0, 0.615, 0.2], [0.075, 0.035, 0.1], R.krem, { k: 0.02 }),
      elips([0.222, 0.7, 0.02], [0.052, 0.18, 0.105], R.koyuKahve, { ayna: true, k: 0.03, don: [0.12, 0, 0.16] }),
      kapsul([0, 0.14, -0.24], [0.03, 0.3, -0.36], 0.05, 0.036, R.kahve, { k: 0.05 }), kapsul([0.03, 0.3, -0.36], [0.05, 0.42, -0.34], 0.036, 0.024, R.krem, { k: 0.03 }),
    ], [-0.36, -0.03, -0.44], [0.36, 1.0, 0.4]));
    gozler(p, 0.08, 0.79, 0.21, 0.036);
    p.kure([0, 0.722, 0.342], [0.044, 0.033, 0.03], R.siyah, 0.12);
    p.kure([0.012, 0.6, 0.285], [0.034, 0.014, 0.06], R.pembe, 0.25, { don: [0.45, 0, 0] });
    p.donel([[0.15, -0.024], [0.176, -0.012], [0.176, 0.012], [0.15, 0.024]], R.mavi, 0.35, { c: [0, 0.572, 0.035], yumusak: true });
    p.kure([0, 0.53, 0.212], [0.036, 0.036, 0.012], R.altin, 2.2);
    return p;
  },
  araba() {
    const govde = [...R.kirmizi, 0.14], cam = [...R.cam, 0.06];
    const kabin = (x, y, z) => (y > 0.375 && y < 0.5 && !(Math.abs(z + 0.06) < 0.018 && Math.abs(x) > 0.1) && Math.abs(Math.abs(x) - 0.158) + Math.abs(Math.abs(z + 0.06) - 0.2) > 0.028 ? cam : [...R.krem, 0.2]);
    const p = new Parca(yont([
      kutu([0, 0.235, 0], [0.2, 0.105, 0.47], 0.085, govde), kutu([0, 0.31, 0.27], [0.135, 0.055, 0.19], 0.05, govde, { k: 0.06 }),
      kutu([0, 0.42, -0.06], [0.17, 0.125, 0.235], 0.075, kabin, { k: 0.03 }), kutu([0, 0.3, -0.36], [0.15, 0.05, 0.1], 0.045, govde, { k: 0.06 }),
      elips([0.19, 0.22, 0.29], [0.065, 0.125, 0.16], govde, { ayna: true, k: 0.05 }), elips([0.19, 0.22, -0.29], [0.065, 0.125, 0.165], govde, { ayna: true, k: 0.05 }),
      kapsul([0, 0.62, -0.31], [0, 0.625, 0.27], 0.085, 0.012, (x, y, z) => (Math.sin(z * 62) > 0.35 ? h2('#2c8a4c') : R.yesil), { k: 0.02, puruz: 0.8 }),
      kapsul([0, 0.615, -0.4], [0, 0.615, -0.3], 0.022, 0.022, R.odun, { k: 0.01 }),
    ], [-0.34, 0.04, -0.52], [0.34, 0.76, 0.52], 70));
    for (const z of [0.29, -0.29]) for (const s of [-1, 1]) {
      p.donel([[0, -0.045], [0.09, -0.045], [0.118, -0.03], [0.118, 0.03], [0.09, 0.045], [0, 0.045]], R.lastik, 0.75, { c: [s * 0.215, 0.118, z], eksen: 'x', S: 26 });
      p.kure([s * 0.25, 0.118, z], [0.022, 0.06, 0.06], R.krom, 2.12);
      p.donel([[0.062, 0], [0.084, 0.004], [0.084, -0.004]], R.beyaz, 0.5, { c: [s * 0.262, 0.118, z], eksen: 'x', S: 26 });
    }
    p.kure([0.135, 0.265, 0.455], [0.046, 0.046, 0.028], h2('#fff3c4'), 5, { ayna: true }).kure([0.135, 0.265, 0.445], [0.056, 0.056, 0.026], R.krom, 2.1, { ayna: true });
    p.kure([0.15, 0.26, -0.468], [0.03, 0.03, 0.018], h2('#ff4a3a'), 5, { ayna: true });
    for (const z of [0.485, -0.485]) p.kure([0, 0.16, z], [0.2, 0.026, 0.028], R.krom, 2.1);
    for (let q = 0; q < 4; q++) p.kure([0, 0.205 + q * 0.027, 0.468], [0.07, 0.007, 0.012], R.krom, 2.1);
    p.donel([[0.088, -0.007], [0.094, 0], [0.088, 0.007]], R.altin, 0.5, { c: [0, 0.62, -0.18], S: 20 });
    return p;
  },
  penguen() {
    const p = new Parca(yont([
      elips([0, 0.4, 0], [0.25, 0.36, 0.225], (x, y, z) => (z > 0.03 && (x / 0.175) ** 2 + ((y - 0.38) / 0.31) ** 2 < 1 ? R.beyaz : R.lacivert)),
      elips([0, 0.8, 0.01], [0.195, 0.18, 0.18], (x, y, z) => (z > 0.05 && ((Math.abs(x) - 0.068) / 0.078) ** 2 + ((y - 0.785) / 0.1) ** 2 < 1 ? R.beyaz : R.lacivert), { k: 0.09 }),
      elips([0.255, 0.44, 0], [0.042, 0.2, 0.1], R.lacivert, { ayna: true, k: 0.04, don: [0, 0, 0.3] }),
      elips([0.1, 0.035, 0.12], [0.085, 0.036, 0.13], R.havuc, { ayna: true, k: 0.02 }), kapsul([0, 0.1, -0.2], [0, 0.05, -0.29], 0.06, 0.02, R.lacivert, { k: 0.05 }),
      halka([0, 0.635, 0.005], 0.16, 0.047, (x, y, z) => (Math.sin(Math.atan2(z, x) * 9) > 0.2 ? R.kirmizi : R.beyaz), { k: 0.015, puruz: 0.85 }),
      kapsul([0.1, 0.62, 0.19], [0.13, 0.4, 0.235], 0.042, 0.05, (x, y) => (Math.sin(y * 70) > 0.1 ? R.kirmizi : R.beyaz), { k: 0.015, puruz: 0.85 }),
    ], [-0.37, -0.03, -0.34], [0.37, 1.02, 0.34]));
    p.kure([0, 0.765, 0.2], [0.05, 0.028, 0.075], R.havuc, 0.3);
    gozler(p, 0.068, 0.825, 0.165, 0.03);
    p.kure([0, 1.0, 0], 0.052, R.beyaz, 0.9);
    p.donel([[0.176, 0.86], [0.182, 0.9], [0.165, 0.915, R.kirmizi], [0.12, 0.965, R.kirmizi], [0.02, 0.99, R.kirmizi]], R.beyaz, 0.85, { yumusak: true });
    return p;
  },
  vapur() {
    const hat = (z, y) => 0.2 * Math.sqrt(Math.max(0.02, 1 - (z / (0.46 + y * 0.18)) ** 2)) ** 0.8;
    const p = new Parca(yont([
      islev((x, y, z) => Math.max((Math.abs(x) - hat(z, y) * (0.82 + y * 0.9)) * 0.8, Math.abs(y - 0.13) - 0.13 - z * z * 0.12, Math.abs(z) - 0.5), (x, y, z) =>
        (y > 0.225 + z * z * 0.12 ? R.beyaz : y > 0.19 + z * z * 0.12 ? R.sari : y > 0.07 ? R.siyah : R.kirmizi), { k: 0.01, puruz: 0.3 }),
      kutu([0, 0.345, -0.02], [0.145, 0.095, 0.32], 0.02, (x, y, z) => (y > 0.33 && y < 0.395 && Math.sin((Math.abs(x) > 0.13 ? z : x * 1.4) * 58) > -0.35 ? [...h2('#ffd98a'), 5] : [...R.beyaz, 0.3]), { k: 0.012 }),
      kutu([0, 0.455, -0.02], [0.165, 0.012, 0.36], 0.01, R.beyaz, { k: 0.01 }),
      kutu([0, 0.52, 0.03], [0.11, 0.065, 0.2], 0.018, (x, y, z) => (y > 0.51 && y < 0.56 && Math.sin((Math.abs(x) > 0.095 ? z : x * 1.4) * 58) > -0.35 ? [...h2('#ffd98a'), 5] : [...R.beyaz, 0.3]), { k: 0.012 }),
      kutu([0, 0.6, 0.03], [0.125, 0.01, 0.225], 0.008, h2('#c98b4a'), { k: 0.008 }), kutu([0, 0.65, 0.15], [0.075, 0.05, 0.055], 0.015, (x, y) => (y > 0.645 && y < 0.685 ? [...R.cam, 0.08] : R.beyaz), { k: 0.01 }),
      silindir([0, 0.76, -0.05], 0.068, 0.16, 0.012, (x, y) => (y > 0.86 ? R.siyah : y > 0.8 ? R.kirmizi : R.sari), { k: 0.01, don: [-0.12, 0, 0] }),
    ], [-0.3, -0.03, -0.54], [0.3, 0.98, 0.54], 76));
    p.donel([[0.012, 0], [0.008, 0.3]], R.odun, 0.5, { c: [0, 0.6, 0.24], S: 10 });
    p.yuz([[0, 0.89, 0.235], [0, 0.8, 0.235], [0, 0.845, 0.11]], [1, 0.84, 0.2], R.kirmizi, 0.7).yuz([[0, 0.89, 0.235], [0, 0.8, 0.235], [0, 0.845, 0.11]], [-1, 0.84, 0.2], R.kirmizi, 0.7);
    for (const z of [-0.18, 0.1]) for (const s of [-1, 1]) p.donel([[0.022, -0.012], [0.04, 0], [0.022, 0.012]], R.havuc, 0.5, { c: [s * 0.17, 0.3, z], eksen: 'x', S: 18 });
    return p;
  },
  caydanlik() {
    const p = new Parca(), celik = 2.16;
    p.donel([[0, 0.02], [0.2, 0.02], [0.245, 0.06], [0.262, 0.14], [0.25, 0.24], [0.2, 0.33], [0.165, 0.37], [0.165, 0.395]], R.krom, celik, { yumusak: true, S: 44 });
    p.donel([[0.15, 0.39], [0.182, 0.42], [0.2, 0.5], [0.187, 0.59], [0.14, 0.655], [0.115, 0.67]], h2('#c9303b'), 0.12, { yumusak: true, S: 44 });
    p.donel([[0.122, 0.665], [0.122, 0.685], [0.1, 0.71], [0.04, 0.735], [0.018, 0.74]], R.krom, celik, { yumusak: true });
    p.kure([0, 0.77, 0], [0.036, 0.036, 0.036], R.siyah, 0.25);
    const uc = new Parca(yont([
      kapsul([0, 0.14, 0.23], [0, 0.27, 0.37], 0.05, 0.028, R.krom, { k: 0.02 }), kapsul([0, 0.27, 0.37], [0, 0.32, 0.41], 0.028, 0.026, R.krom, { k: 0.02 }),
      kapsul([0, 0.48, 0.17], [0, 0.58, 0.29], 0.042, 0.022, h2('#c9303b'), { k: 0.02, puruz: 0.12 }), kapsul([0, 0.58, 0.29], [0, 0.61, 0.32], 0.022, 0.02, h2('#c9303b'), { k: 0.02, puruz: 0.12 }),
      kapsul([0, 0.3, -0.22], [0, 0.31, -0.36], 0.024, 0.026, R.siyah, { k: 0.02 }), kapsul([0, 0.31, -0.36], [0, 0.13, -0.37], 0.026, 0.026, R.siyah, { k: 0.02 }), kapsul([0, 0.13, -0.37], [0, 0.1, -0.24], 0.026, 0.024, R.siyah, { k: 0.02 }),
      kapsul([0, 0.6, -0.16], [0, 0.62, -0.28], 0.02, 0.022, R.siyah, { k: 0.02 }), kapsul([0, 0.62, -0.28], [0, 0.47, -0.29], 0.022, 0.022, R.siyah, { k: 0.02 }), kapsul([0, 0.47, -0.29], [0, 0.45, -0.18], 0.022, 0.02, R.siyah, { k: 0.02 }),
    ], [-0.09, 0.03, -0.43], [0.09, 0.67, 0.47], 74));
    for (let q = 9; q < uc.v.length; q += 10) if (uc.v[q - 3] > 0.8 && uc.v[q - 2] > 0.8) uc.v[q] = celik;
    const ilk = p.v.length / 10;
    for (const x of uc.v) p.v.push(x);
    for (const x of uc.i) p.i.push(x + ilk);
    for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2; p.kure([Math.cos(a) * 0.198, 0.505, Math.sin(a) * 0.198], [0.016, 0.022, 0.016], R.beyaz, 0.3); }
    return p;
  },
  sapka() {
    const p = new Parca(), kumas = 0.34, s = h2('#23232e');
    p.donel([[0.2, 0.06], [0.33, 0.045], [0.385, 0.075], [0.4, 0.105], [0.385, 0.105], [0.33, 0.075], [0.235, 0.085]], s, kumas, { yumusak: true, S: 52 });
    p.donel([[0.235, 0.08], [0.218, 0.25], [0.222, 0.5], [0.252, 0.68]], s, kumas, { yumusak: true, S: 52 });
    p.donel([[0.252, 0.68], [0.25, 0.7], [0.235, 0.71], [0, 0.7]], s, kumas, { S: 52 });
    p.donel([[0.238, 0.09], [0.24, 0.1], [0.226, 0.21], [0.222, 0.21]], R.kirmizi, 0.4, { S: 52 });
    for (const [x, d] of [[-0.05, 0.7], [0.07, -0.7]]) p.kure([x, 0.2, 0.232], [0.07, 0.024, 0.012], R.yesil, 0.35, { don: [0, 0, d] });
    p.kure([-0.012, 0.165, 0.243], 0.026, h2('#ff2f3f'), 0.1).kure([0.032, 0.172, 0.24], 0.024, h2('#ff2f3f'), 0.1).kure([0.01, 0.205, 0.238], 0.024, h2('#ff2f3f'), 0.1);
    p.donel([[0.17, 0.705], [0.12, 0.73], [0.05, 0.74], [0, 0.742]], R.kar, 0.85, { yumusak: true });
    return p;
  },
  kardanadam() {
    const kar = { k: 0.05, puruz: 0.8 };
    const p = new Parca(yont([
      elips([0, 0.2, 0], [0.265, 0.22, 0.255], R.kar, kar), elips([0, 0.5, 0], [0.2, 0.18, 0.195], R.kar, kar), elips([0, 0.76, 0], [0.155, 0.145, 0.15], R.kar, kar),
      halka([0, 0.635, 0], 0.135, 0.038, (x, y, z) => (Math.sin(Math.atan2(z, x) * 9) > 0 ? R.yesil : R.kirmizi), { k: 0.012, puruz: 0.85 }),
      kapsul([-0.08, 0.63, 0.14], [-0.11, 0.43, 0.205], 0.035, 0.042, (x, y) => (Math.sin(y * 62) > 0 ? R.yesil : R.kirmizi), { k: 0.012, puruz: 0.85 }),
      kapsul([0.17, 0.53, 0], [0.37, 0.69, 0.05], 0.017, 0.011, R.odun, { ayna: true, k: 0.01 }), kapsul([0.31, 0.64, 0.035], [0.35, 0.76, 0.03], 0.011, 0.007, R.odun, { ayna: true, k: 0.008 }),
      kapsul([0, 0.755, 0.14], [0.01, 0.74, 0.3], 0.03, 0.006, R.havuc, { k: 0.008 }),
    ], [-0.42, -0.03, -0.3], [0.42, 0.94, 0.34], 72));
    p.kure([0.055, 0.805, 0.132], 0.021, R.siyah, 0.3, { ayna: true });
    for (let q = -2; q <= 2; q++) p.kure([q * 0.03, 0.695 + q * q * 0.006, 0.142], 0.0115, R.siyah, 0.4);
    for (const y of [0.45, 0.54]) p.kure([0.01, y, 0.193], 0.022, R.siyah, 0.3);
    const s = h2('#23232e');
    p.donel([[0, 0.862], [0.185, 0.862], [0.19, 0.873], [0.185, 0.884], [0.12, 0.884]], s, 0.4).donel([[0.12, 0.884], [0.122, 0.92, R.kirmizi], [0.128, 1.03], [0.12, 1.04], [0, 1.04]], s, 0.4);
    return p;
  },
};

const bellek = new Map();
const sakla = (ad, kur) => { if (!bellek.has(ad)) bellek.set(ad, kur().bitir()); return bellek.get(ad); };
export const tasAgi = (no) => sakla(`tas-${no}`, () => {
  const p = KUR[TASLAR[no].id](); // taş, kaidenin üstünde durur
  for (let q = 1; q < p.v.length; q += 10) p.v[q] += 0.09;
  return p.donel([[0.36, 0], [0.42, 0.012], [0.43, 0.035], [0.415, 0.06], [0.38, 0.072]], TINT, 0.18, { yumusak: true, S: 48 })
    .donel([[0.38, 0.072], [0.365, 0.088]], R.altin, 2.2, { S: 48 }).donel([[0.365, 0.088], [0, 0.09]], TINT, 0.3, { S: 48 });
});

// ---------------------------------------------------------------- tahta üstü
function cati(p, x, y, z, h, kar) { // kırma çatı, üstü karlı
  const katman = (b, t, c, renk, mal) => {
    const k = [[-b, 0, -t], [b, 0, -t], [b, 0, t], [-b, 0, t]].map((q) => [x + q[0], c, z + q[2]]), tepe = [[x - b * 0.45, c + h, z], [x + b * 0.45, c + h, z]], ic = [x, c, z];
    p.yuz([k[0], k[1], tepe[1], tepe[0]], ic, renk, mal).yuz([k[3], k[2], tepe[1], tepe[0]], ic, renk, mal).yuz([k[0], k[3], tepe[0]], ic, renk, mal).yuz([k[1], k[2], tepe[1]], ic, renk, mal);
  };
  katman(kar[0], kar[1], y, h2('#b23a2e'), 0.6);
  katman(kar[0] * 0.8, kar[1] * 0.8, y + h * 0.24, R.kar, 0.8);
}
export const evAgi = () => sakla('ev', () => {
  const p = new Parca().kutu([0, 0.1, 0], [0.105, 0.1, 0.085], R.duvar).kutu([0, 0.055, 0.086], [0.022, 0.055, 0.004], R.odun);
  for (const s of [-1, 1]) p.kutu([s * 0.06, 0.115, 0.086], [0.022, 0.026, 0.004], R.isik, 5).kutu([s * 0.106, 0.115, 0], [0.004, 0.026, 0.026], R.isik, 5);
  p.kutu([0.06, 0.29, -0.03], [0.016, 0.05, 0.016], h2('#8a4a3a'));
  cati(p, 0, 0.2, 0, 0.12, [0.135, 0.115]);
  return p;
});
export const konakAgi = () => sakla('konak', () => {
  const p = new Parca().kutu([0, 0.16, 0], [0.24, 0.16, 0.1], h2('#f6e7c8')).kutu([0, 0.165, 0.115], [0.085, 0.165, 0.03], h2('#fff4dc'));
  for (const y of [0.09, 0.235]) for (const x of [-0.19, -0.125, 0.125, 0.19]) p.kutu([x, y, 0.101], [0.02, 0.034, 0.004], R.isik, 5);
  p.kutu([0, 0.06, 0.146], [0.03, 0.06, 0.004], R.koyuKirmizi).kutu([0, 0.235, 0.146], [0.045, 0.035, 0.004], R.isik, 5);
  for (const s of [-1, 1]) p.donel([[0.011, 0], [0.011, 0.31]], R.beyaz, 0.5, { c: [s * 0.07, 0, 0.158], S: 10 });
  cati(p, 0, 0.32, 0, 0.13, [0.275, 0.13]);
  cati(p, 0, 0.33, 0.1, 0.09, [0.105, 0.075]);
  p.kure([0, 0.47, 0], 0.022, R.altin, 2.2);
  return p;
});
export const bayrakAgi = () => sakla('bayrak', () => {
  const p = new Parca().donel([[0.03, 0], [0.03, 0.015], [0.009, 0.02], [0.009, 0.34]], R.krom, 2.2, { S: 12 }).kure([0, 0.35, 0], 0.017, R.altin, 2.2), l = [[0, 0.335, 0], [0, 0.215, 0], [0.17, 0.275, 0]];
  return p.yuz(l, [0, 0.27, -1], TINT, 0.6).yuz(l, [0, 0.27, 1], TINT, 0.6);
});
export const camAgi = () => sakla('cam', () => {
  const p = new Parca().donel([[0.035, 0], [0.03, 0.1]], R.odun, 0.8, { S: 10 });
  for (const [y, r, b] of [[0.08, 0.2, 0.2], [0.19, 0.155, 0.18], [0.29, 0.11, 0.17]]) p.donel([[0, y], [r, y], [r * 0.42, y + b * 0.62, R.yesil], [0, y + b, R.kar, 0.85]], h2('#134a28'), 0.75, { S: 14 });
  for (let q = 0; q < 9; q++) { const a = q * 2.4, y = 0.1 + q * 0.035, r = 0.185 - q * 0.0165; p.kure([Math.cos(a) * r, y, Math.sin(a) * r], 0.016, [R.kirmizi, R.altin, R.mavi][q % 3], 5); }
  return p.kure([0, 0.475, 0], 0.028, R.altin, 5);
});
export const desteAgi = () => sakla('deste', () => {
  const p = new Parca();
  for (let q = 0; q < 6; q++) p.kutu([(q % 2) * 0.008, 0.012 + q * 0.022, (q % 3) * 0.006], [0.26, 0.009, 0.36], q === 5 ? R.kirmizi : R.beyaz, 0.45);
  return p.kutu([0.008, 0.133, 0.012], [0.21, 0.002, 0.31], R.altin, 2.3).kutu([0.008, 0.135, 0.012], [0.195, 0.002, 0.295], R.koyuKirmizi, 0.45).kure([0.008, 0.137, 0.012], [0.09, 0.006, 0.09], R.altin, 2.25);
});
// ---- Tahtanın ortasındaki İstanbul: iki yaka, köprü, kuleler. Su ayrı çizilir. ----
export const SU_Y = 0.045;
export const sehirAgi = () => sakla('sehir', () => {
  const p = new Parca(), tas = h2('#e6d3ab'), kursun = h2('#4f86a6'), rast = (n) => { const q = Math.sin(n * 91.7) * 4375.5; return q - Math.floor(q); };
  const cim = h2('#6f9a5e'), cim2 = h2('#86ad6c'), kum = h2('#d9c08c'), yol = h2('#8d8576');
  p.kutu([0, 0.018, 0], [2.24, 0.018, 1.78], h2('#3b1d12'), 0.4);
  for (const s of [-1, 1]) p.kutu([0, 0.03, s * 1.76], [2.24, 0.03, 0.025], R.altin, 2.2).kutu([s * 2.22, 0.03, 0], [0.025, 0.03, 1.78], R.altin, 2.2);
  p.kutu([0, 0.05, -1.13], [2.19, 0.05, 0.6], cim, 0.9).kutu([0, 0.05, 1.42], [2.19, 0.05, 0.31], cim, 0.9);
  // Kıvrılan kıyı: kum, sonra çimen
  for (let q = 0; q < 8; q++) { const x = -1.92 + q * 0.55, a = -0.6 + rast(q + 2) * 0.12, b = 1.2 - rast(q + 9) * 0.1; for (const [z, r] of [[a, 0.33], [b, 0.3]]) p.donel([[r, 0], [r - 0.02, 0.066], [0, 0.068]], kum, 0.9, { c: [x + (z > 0 ? 0.1 : 0), 0, z], S: 22 }).donel([[r - 0.06, 0.05], [r - 0.09, 0.1], [0, 0.101]], cim, 0.9, { c: [x + (z > 0 ? 0.1 : 0), 0, z], S: 22 }); }
  for (const [x, z, r, h] of [[-1.72, -1.3, 0.42, 0.13], [0.72, -1.28, 0.46, 0.16], [-0.9, 1.52, 0.3, 0.07]]) p.donel([[r, 0.09], [r * 0.85, 0.09 + h * 0.6], [r * 0.5, 0.09 + h * 0.95], [0, 0.09 + h]], cim2, 0.9, { c: [x, 0, z], S: 26, yumusak: true });
  p.kutu([1.42, 0.101, -1.2], [0.09, 0.003, 0.52], yol, 0.8).kutu([1.42, 0.101, 1.45], [0.09, 0.003, 0.27], yol, 0.8).kutu([0.2, 0.102, -0.72], [1.95, 0.002, 0.035], yol, 0.8);
  const DUVAR = ['#f2b35e', '#e8735f', '#f6dc8f', '#7cc4b4', '#dd93b8', '#86a8e6', '#f7ead0'].map(h2), CATI = ['#c4452f', '#a83a2a', '#d2603a'].map(h2);
  const ev = (x, z, y, n, o = 1) => { // kırma çatılı ev: tepeden bakınca çatısıyla okunur
    const w = (0.1 + rast(n) * 0.035) * o, h = (0.09 + rast(n + 3) * 0.1) * o, d = 0.085 * o, t = y + h * 2, c = CATI[n % 3], b = [[-w - 0.02, -d - 0.02], [w + 0.02, -d - 0.02], [w + 0.02, d + 0.02], [-w - 0.02, d + 0.02]].map(([a, e]) => [x + a, t, z + e]), s = [[x - w * 0.5, t + 0.085 * o, z], [x + w * 0.5, t + 0.085 * o, z]], ic = [x, t, z];
    p.kutu([x, y + h, z], [w, h, d], DUVAR[n % 7], 0.7).yuz([b[0], b[1], s[1], s[0]], ic, c, 0.7).yuz([b[3], b[2], s[1], s[0]], ic, c, 0.7).yuz([b[0], b[3], s[0]], ic, c, 0.7).yuz([b[1], b[2], s[1]], ic, c, 0.7);
    p.kutu([x, t + 0.084 * o, z], [w * 0.52, 0.008, 0.014], R.kar, 0.85);
    for (let q = 0; q < 2; q++) for (const e of [-0.45, 0.45]) if (rast(n * 3 + q + e) > 0.2) p.kutu([x + e * w, y + h * (0.6 + q * 0.8), z + d + 0.001], [0.022 * o, 0.026 * o, 0.003], R.isik, 5);
  };
  [[-1.98, -0.92, 0], [-1.66, -0.9, 1], [-1.36, -0.96, 2], [-1.98, -1.32, 3], [-1.6, -1.42, 4], [-1.25, -1.38, 5], [0.24, -0.92, 6], [0.24, -1.4, 9], [0.95, -0.92, 10], [1.2, -1.02, 11], [1.02, -1.42, 12], [1.7, -0.94, 13], [2, -1.02, 14], [1.72, -1.38, 15], [2.02, -1.44, 17]].forEach(([x, z, n]) => ev(x, z, Math.hypot(x + 1.72, z + 1.3) < 0.34 ? 0.17 : 0.095, n));
  [[-1.95, 1.4, 20], [-1.6, 1.5, 22], [-1.25, 1.38, 23], [-0.5, 1.4, 25], [-0.16, 1.52, 26], [0.2, 1.38, 27], [0.55, 1.5, 28], [0.88, 1.38, 30], [1.18, 1.52, 31], [1.76, 1.4, 33], [2.02, 1.5, 34]].forEach(([x, z, n]) => ev(x, z, 0.095, n, 0.95));
  // Cami: büyük kubbe, yarım kubbeler, dört minare
  const cx = -0.55, cz = -1.12, cy = 0.1, m = 1.5, P = (l) => l.map(([r, y, ...k]) => [r * m, y * m, ...k]);
  p.kutu([cx, cy + 0.008, cz], [0.62, 0.01, 0.48], h2('#cdbf9f'), 0.8).kutu([cx, cy + 0.1 * m, cz], [0.27 * m, 0.1 * m, 0.18 * m], tas, 0.7).kutu([cx, cy + 0.24 * m, cz], [0.18 * m, 0.05 * m, 0.15 * m], tas, 0.7);
  p.donel(P([[0.165, 0.28], [0.165, 0.33], [0.155, 0.38], [0.12, 0.44], [0.06, 0.475], [0, 0.485]]), kursun, 0.35, { c: [cx, cy, cz], S: 30, yumusak: true }).kure([cx, cy + 0.51 * m, cz], 0.03, R.altin, 2.2);
  for (const [a, b] of [[-0.2, 0.09], [0.2, 0.09], [-0.2, -0.09], [0.2, -0.09], [0, 0.15]]) p.donel(P([[0.08, 0.19], [0.075, 0.23], [0.05, 0.262], [0, 0.274]]), kursun, 0.35, { c: [cx + a * m, cy, cz + b * m], S: 16, yumusak: true });
  for (let q = -2; q <= 2; q++) p.kutu([cx + q * 0.13, cy + 0.13, cz + 0.181 * m], [0.03, 0.06, 0.004], R.isik, 5);
  for (const [a, b] of [[-0.34, 0.2], [0.34, 0.2], [-0.34, -0.2], [0.34, -0.2]]) p.donel(P([[0.028, 0], [0.024, 0.34], [0.038, 0.35], [0.038, 0.375], [0.021, 0.38], [0.02, 0.5]]), tas, 0.6, { c: [cx + a * m, cy, cz + b * m], S: 14 }).donel(P([[0.029, 0.5], [0, 0.64]]), kursun, 0.35, { c: [cx + a * m, cy, cz + b * m], S: 14 });
  // Galata Kulesi
  const gx = 0.66, gz = -1.24, gy = 0.24;
  p.donel([[0.19, 0], [0.175, 0.5], [0.205, 0.515], [0.205, 0.55], [0.165, 0.56], [0.165, 0.66], [0.2, 0.67]], h2('#d8bd8a'), 0.75, { c: [gx, gy, gz], S: 26 }).donel([[0.21, 0.67], [0, 0.98]], h2('#3f7796'), 0.35, { c: [gx, gy, gz], S: 26 }).kure([gx, gy + 1, gz], 0.028, R.altin, 2.2);
  for (let q = 0; q < 10; q++) { const a = (q / 10) * Math.PI * 2; p.kure([gx + Math.cos(a) * 0.168, gy + 0.61, gz + Math.sin(a) * 0.168], 0.026, R.isik, 5); }
  // Kız Kulesi
  p.donel([[0.3, 0.02], [0.26, 0.085], [0, 0.09]], h2('#b7a78c'), 0.9, { c: [-1.4, 0, 0.42], S: 20 }).kutu([-1.46, 0.17, 0.42], [0.13, 0.08, 0.1], R.beyaz, 0.7);
  cati(p, -1.46, 0.25, 0.42, 0.08, [0.155, 0.125]);
  p.donel([[0.075, 0.09], [0.07, 0.44], [0.092, 0.45], [0.092, 0.475], [0.058, 0.48], [0.058, 0.55]], R.beyaz, 0.6, { c: [-1.28, 0, 0.42], S: 16 }).donel([[0.085, 0.55], [0.03, 0.62], [0, 0.72]], h2('#3f7796'), 0.35, { c: [-1.28, 0, 0.42], S: 16 }).kure([-1.28, 0.515, 0.475], 0.026, R.isik, 5);
  // Boğaz köprüsü
  const kx = 1.42, celik = h2('#d5dae3'), z0 = -0.34, z1 = 0.98, orta = (z0 + z1) / 2;
  p.kutu([kx, 0.27, orta], [0.12, 0.014, 1.02], h2('#59606d'), 0.6);
  for (let q = 0; q < 12; q++) p.kutu([kx, 0.286, z0 - 0.2 + q * 0.155], [0.006, 0.002, 0.04], R.beyaz, 0.6);
  for (const z of [z0, z1]) { for (const s of [-1, 1]) p.kutu([kx + s * 0.135, 0.36, z], [0.022, 0.36, 0.028], celik, 0.5).kure([kx + s * 0.135, 0.74, z], 0.03, R.kirmizi, 5); p.kutu([kx, 0.62, z], [0.135, 0.024, 0.022], celik, 0.5); }
  for (let q = 0; q <= 20; q++) { const t = q / 20, z = z0 + (z1 - z0) * t, y = 0.32 + 0.37 * (2 * t - 1) ** 2; for (const s of [-1, 1]) { p.kure([kx + s * 0.135, y, z], 0.019, q % 2 ? R.isik : h2('#7fd0ff'), 5); if (q % 2) p.kutu([kx + s * 0.135, (y + 0.28) / 2, z], [0.004, (y - 0.28) / 2 + 0.002, 0.004], celik, 0.5); } }
  for (const [x, z, o] of [[-2.05, -1.62, 1.1], [-1.05, -0.86, 1], [0.06, -1.6, 1.2], [0.45, -0.88, 0.9], [2.06, -0.76, 0.9], [1.24, -1.6, 1], [-0.88, 1.5, 1.3], [-0.72, 1.34, 0.9], [1.62, 1.6, 1]]) for (const [y, r] of [[0.1, 0.12], [0.18, 0.095], [0.26, 0.065]]) p.donel([[r * o, y], [r * 0.4 * o, y + 0.08 * o, h2('#2f8a4c')], [0, y + 0.12 * o, R.kar, 0.85]], h2('#1d6236'), 0.75, { c: [x, 0, z], S: 12 });
  return p;
});
export const suAgi = () => sakla('su', () => new Parca().yuz([[-2.19, 0, -0.75], [2.19, 0, -0.75], [2.19, 0, 1.25], [-2.19, 0, 1.25]], [0, -1, 0], h2('#1c6f96'), 0.12));
export const vapurcukAgi = () => sakla('vapurcuk', () => {
  const p = new Parca().kutu([0, 0.03, 0], [0.17, 0.03, 0.055], h2('#23262f'), 0.4).kutu([0, 0.066, 0], [0.18, 0.008, 0.058], h2('#b8242b'), 0.5).kutu([-0.01, 0.1, 0], [0.13, 0.028, 0.046], R.beyaz, 0.5).kutu([0, 0.142, 0], [0.09, 0.016, 0.038], R.beyaz, 0.5);
  for (let q = -3; q <= 3; q++) for (const s of [-1, 1]) p.kutu([q * 0.034 - 0.01, 0.1, s * 0.047], [0.01, 0.011, 0.002], R.isik, 5);
  return p.donel([[0.022, 0.15], [0.02, 0.21], [0.02, 0.23, h2('#23262f')]], R.sari, 0.5, { c: [-0.02, 0, 0], S: 12 });
});
export const martiAgi = () => sakla('marti', () => new Parca().kure([0, 0, 0], [0.014, 0.012, 0.035], R.beyaz, 0.7).yuz([[0, 0.004, -0.02], [0, 0.004, 0.016], [0.085, 0.03, -0.01]], [0, -1, 0], R.beyaz, 0.8).yuz([[0, 0.004, -0.02], [0, 0.004, 0.016], [-0.085, 0.03, -0.01]], [0, -1, 0], R.beyaz, 0.8));
export const karAgi = () => sakla('kar', () => new Parca().kure([0, 0, 0], 0.017, R.kar, 5));
// Karelerin üstündeki işaretler: mühür bariyeri, vitrin yıldızı, festival balonu
export const muhurAgi = () => sakla('muhur', () => {
  const p = new Parca();
  for (const s of [-1, 1]) p.kutu([s * 0.2, 0.09, 0], [0.014, 0.09, 0.014], R.beyaz, 0.6).kure([s * 0.2, 0.2, 0], 0.028, R.kirmizi, 5);
  for (let q = 0; q < 6; q++) p.kutu([-0.2 + q * 0.08, 0.13, 0], [0.04, 0.036, 0.012], q % 2 ? R.beyaz : R.kirmizi, 0.5);
  return p;
});
export const yildizAgi = () => sakla('yildiz', () => {
  const p = new Parca(), k = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.05 : 0.115; return [Math.cos(a) * r, Math.sin(a) * r, 0]; });
  k.forEach((a, i) => { const b = k[(i + 1) % 10]; for (const s of [-1, 1]) p.yuz([a, b, [0, 0, s * 0.035]], [0, 0, 0], R.isik, 5); });
  return p;
});
export const balonAgi = () => sakla('balon', () => {
  const p = new Parca();
  for (const [x, y, r] of [[-0.075, 0.3, h2('#ff5a78')], [0.07, 0.33, h2('#4cc3ff')], [0, 0.42, h2('#ffd24a')]]) p.kure([x, y, 0], [0.058, 0.07, 0.058], r, 0.2).kutu([x / 2, y / 2, 0], [0.003, y / 2, 0.003], R.beyaz, 0.8);
  return p;
});
export const halkaAgi = () => sakla('halka', () => new Parca().donel([[0.47, 0.004], [0.56, 0.004]], R.isik, 5, { S: 48 }));
export const kaideAgi = () => sakla('kaide', () => new Parca().donel([[0, -0.001], [0.66, -0.001], [0.66, -0.03], [0.72, -0.05], [0.72, -0.16], [0.8, -0.19], [0.8, -0.26]].reverse(), h2('#3b1d12'), 0.25, { S: 64 })
  .donel([[0.668, -0.028], [0.665, 0.004], [0.63, 0.006]], R.altin, 2.2, { S: 64 }));
export const cerceveAgi = (en, boy) => sakla('cerceve', () => {
  const p = new Parca(), k = 0.035;
  for (const s of [-1, 1]) p.kutu([0, 0.008, s * (boy / 2 - k / 2)], [en / 2, 0.006, k / 2], R.isik, 5).kutu([s * (en / 2 - k / 2), 0.008, 0], [k / 2, 0.006, boy / 2], R.isik, 5);
  return p;
});

// Bu dosya hem sahneye modül, hem de kendi iş parçacığına betik olur: yontma işi ekranı dondurmaz.
export const tasHazir = (no) => bellek.get(`tas-${no}`) ?? null;
const bekleyen = new Map();
let isci = null;
export function tasIste(no) {
  if (tasHazir(no)) return Promise.resolve();
  if (bekleyen.has(no)) return bekleyen.get(no).soz;
  const b = {};
  b.soz = new Promise((t) => { b.tamam = t; });
  bekleyen.set(no, b);
  const bitti = (n) => { bekleyen.get(n)?.tamam(); bekleyen.delete(n); };
  const kendin = (n) => { tasAgi(n); bitti(n); };
  try {
    if (!isci) {
      isci = new Worker(new URL('./emlak-tas.js', import.meta.url), { type: 'module' });
      isci.onmessage = ({ data }) => { bellek.set(`tas-${data.no}`, { v: data.v, i: data.i }); bitti(data.no); };
      isci.onerror = () => { isci = { postMessage: kendin }; for (const n of [...bekleyen.keys()]) kendin(n); };
    }
    isci.postMessage(no);
  } catch { isci = null; kendin(no); }
  return b.soz;
}
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope) {
  onmessage = ({ data: no }) => {
    if (!Number.isInteger(no) || !TASLAR[no]) return;
    const { v, i } = tasAgi(no);
    bellek.delete(`tas-${no}`);
    postMessage({ no, v, i }, [v.buffer, i.buffer]);
  };
}

const NOKTA = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
// Yüzler: +y 1, -y 6, +z 2, -z 5, +x 3, -x 4. Kenar uzunluğu 1.
export const ZAR_YON = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] };
export const zarAgi = () => sakla('zar', () => {
  const p = new Parca(), y = 0.13, N = 12, i = 0.5 - y;
  for (const [deger, n] of Object.entries(ZAR_YON)) {
    const u = [n[1], n[2], n[0]], w = [n[2], n[0], n[1]], ilk = p.v.length / 10;
    for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) {
      const s = a / N - 0.5, t = b / N - 0.5, q = [0, 1, 2].map((e) => n[e] * 0.5 + u[e] * s + w[e] * t), ic = q.map((x) => Math.max(-i, Math.min(i, x)));
      const f = q.map((x, e) => x - ic[e]), b2 = Math.hypot(...f), yon = f.map((x) => x / b2);
      p.nokta(ic.map((x, e) => x + yon[e] * y), yon, h2('#fff6e2'), 0.2);
    }
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const k = ilk + a * (N + 1) + b; p.i.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
    for (const [s, t] of NOKTA[deger]) {
      const r = deger === '1' ? 0.125 : 0.085, ince = 0.012;
      p.kure([0, 1, 2].map((e) => n[e] * 0.497 + (u[e] * s + w[e] * t) * 0.24), [0, 1, 2].map((e) => (n[e] ? ince : r)), deger === '1' ? R.kirmizi : R.siyah, 0.25);
    }
  }
  return p;
});
