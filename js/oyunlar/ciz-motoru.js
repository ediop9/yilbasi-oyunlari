// Çiz ve Tahmin Et'in çizim motoru: komut biçimi, komutların doğrulanması ve komutları piksele çeviren boyacı.
// Çizim resim olarak değil komut listesi olarak gider. Boyacı her telefonda birebir aynı pikseli üretir: sabit 1024x1024 tuval,
// kenar yumuşatma yok, yalnız + - * / ve karekök (sin, cos, hypot telefona göre değişebilir), sprey tohumlu. Doldurma bu yüzden güvenlidir.
export const PX = 1024;
export const ARAC = { kalem: 0, keceli: 1, firca: 2, sprey: 3, silgi: 4, cizgi: 5, kutu: 6, daire: 7, doluKutu: 8, doluDaire: 9, kova: 10, zemin: 11 };
export const EN_KALIN = 48;                                              // kalınlık birimi: 2 tuval pikseli (çap)
export const SINIR = { komut: 400, harf: 16000, nokta: 230, is: 30, paket: 4000, kova: 60 };
export const KAGIT = 'fffdf6';

// ================================================================ Yazım
// Komut: [no, jest, araç, renk 'rrggbb', kalınlık, p]. Bir parmak hareketi (jest) birden çok komuta bölünebilir; geri al hepsini alır.
// p: ilk nokta 4 karakter (x, y ikişer). Serbest çizgide sonrakiler 2 karakterlik fark (-32..31); şekillerde ikinci köşe yine 4 karakter.
const A64 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';
const DEGER = new Map([...A64].map((h, i) => [h, i]));
const SERBEST = /^[0-9A-Za-z_-]{4}(?:[0-9A-Za-z_-]{2}){0,229}$/, KOSE = /^[0-9A-Za-z_-]{8}$/, TEK = /^[0-9A-Za-z_-]{4}$/;
export const serbestMi = a => a <= ARAC.silgi, sekilMi = a => a >= ARAC.cizgi && a <= ARAC.doluDaire;
const tam = v => A64[v >> 6] + A64[v & 63];

export function yaz(arac, noktalar) {
  if (!serbestMi(arac)) return noktalar.map(([x, y]) => tam(x) + tam(y)).join('');
  let [x, y] = noktalar[0], s = tam(x) + tam(y);
  for (const [a, b] of noktalar.slice(1)) { s += A64[a - x + 32] + A64[b - y + 32]; x = a; y = b; }
  return s;
}
// Bozuksa null.
export function oku(arac, p) {
  if (typeof p !== 'string' || p.length > 4 + 2 * (SINIR.nokta - 1) || !(serbestMi(arac) ? SERBEST : sekilMi(arac) ? KOSE : TEK).test(p)) return null;
  const v = i => DEGER.get(p[i]), l = [];
  let x = v(0) * 64 + v(1), y = v(2) * 64 + v(3);
  if (x >= PX || y >= PX) return null;
  l.push([x, y]);
  if (sekilMi(arac)) {
    x = v(4) * 64 + v(5); y = v(6) * 64 + v(7);
    if (x >= PX || y >= PX) return null;
    l.push([x, y]);
  } else for (let i = 4; i < p.length; i += 2) {
    x += v(i) - 32; y += v(i + 1) - 32;
    if (x < 0 || x >= PX || y < 0 || y >= PX) return null;
    l.push([x, y]);
  }
  return l;
}
const tamMi = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
export const komutGecerli = c => Array.isArray(c) && c.length === 6 && tamMi(c[0], 1, 99999) && tamMi(c[1], 0, 99999) && tamMi(c[2], 0, 11)
  && typeof c[3] === 'string' && /^[0-9a-f]{6}$/.test(c[3]) && tamMi(c[4], 1, EN_KALIN) && oku(c[2], c[5]) !== null;

// ================================================================ Çizim durumu
export const bosCizim = () => ({ sonNo: 0, cizgiler: [] });
export const doluluk = c => c.cizgiler.reduce((t, x) => t + x[5].length, 0);
export const dolu = (c, ek = 0) => c.cizgiler.length >= SINIR.komut || doluluk(c) + ek > SINIR.harf;
export const kovaDolu = c => c.cizgiler.filter(x => x[2] === ARAC.kova).length >= SINIR.kova;
// Bir işi çizime uygular: ['c', ...komut], ['g', no] geri al, ['t', no] temizle. Kurucu da çizen de bunu kullanır, sonuç hep aynıdır.
// Sığmayan komut atılır ama no ilerler.
export function isUygula(c, is) {
  if (is[0] === 'c') { if (!dolu(c, is[6].length) && !(is[3] === ARAC.kova && kovaDolu(c))) c.cizgiler.push(is.slice(1)); }
  else if (is[0] === 't') c.cizgiler = [];
  else { const j = c.cizgiler.at(-1)?.[1]; while (c.cizgiler.length && c.cizgiler.at(-1)[1] === j) c.cizgiler.pop(); }
  c.sonNo = is[1];
  return c;
}
export function islerGecerli(isler, sonNo) {
  if (!Array.isArray(isler) || !isler.length || isler.length > SINIR.is) return false;
  let boy = 0;
  return isler.every((is, i) => {
    if (!Array.isArray(is) || is[1] !== sonNo + 1 + i) return false;
    if (is[0] === 'g' || is[0] === 't') return is.length === 2;
    if (is[0] !== 'c' || is.length !== 7 || !komutGecerli(is.slice(1))) return false;
    boy += is[6].length;
    return boy <= SINIR.paket;
  });
}

// ================================================================ Boyacı
const renkSayi = r => (0xff000000 | (parseInt(r.slice(4, 6), 16) << 16) | (parseInt(r.slice(2, 4), 16) << 8) | parseInt(r.slice(0, 2), 16)) >>> 0;
const DISK = new Map();                                                  // yarıçap -> satır yarı genişlikleri
function disk(r) {
  let d = DISK.get(r);
  if (!d) { d = Int16Array.from({ length: 2 * r + 1 }, (_, i) => Math.floor(Math.sqrt(r * r + r - (i - r) * (i - r)))); DISK.set(r, d); }
  return d;
}
function tohum(p, arac) { let h = 2166136261 ^ arac; for (let i = 0; i < Math.min(4, p.length); i++) h = Math.imul(h ^ p.charCodeAt(i), 16777619); return h >>> 0 || 1; }

const kirliBos = () => [PX, PX, -1, -1];
function kirlet(k, x0, y0, x1, y1) { if (x0 < k[0]) k[0] = x0; if (y0 < k[1]) k[1] = y0; if (x1 > k[2]) k[2] = x1; if (y1 > k[3]) k[3] = y1; }

// Bir katman: b piksel dizisi (0 = boş kâğıt), zemin rengi, keçelinin aynı jestte üst üste binip koyulaşmasını önleyen maske.
const katmanKur = b => ({ b, zemin: null, maske: null, damga: 0, jest: -1, kirli: kirliBos() });

function noktaBas(k, x, y, r, renk) {
  const d = disk(r), { b } = k;
  for (let i = -r; i <= r; i++) {
    const sy = y + i;
    if (sy < 0 || sy >= PX) continue;
    const g = d[i + r], a = sy * PX + Math.max(0, x - g), z = sy * PX + Math.min(PX - 1, x + g);
    if (g > 12) b.fill(renk, a, z + 1); else for (let j = a; j <= z; j++) b[j] = renk;
  }
  kirlet(k.kirli, x - r, y - r, x + r, y + r);
}
// Keçeli: mürekkep gibi alttakini gösterir. Açık zeminde çarpar, koyu zeminde karışır.
function keceliBas(k, x, y, r, renk) {
  const d = disk(r), { b, maske, damga } = k, bos = renkSayi(k.zemin ?? KAGIT);
  const R = renk & 255, G = (renk >> 8) & 255, B = (renk >> 16) & 255;
  for (let i = -r; i <= r; i++) {
    const sy = y + i;
    if (sy < 0 || sy >= PX) continue;
    const g = d[i + r], z = sy * PX + Math.min(PX - 1, x + g);
    for (let j = sy * PX + Math.max(0, x - g); j <= z; j++) {
      if (maske[j] === damga) continue;
      maske[j] = damga;
      const v = b[j] || bos, p = v & 255, q = (v >> 8) & 255, s = (v >> 16) & 255, acik = p + q + s > 270;
      const n = (alt, m) => (acik ? (alt * 60 + Math.floor(alt * m / 255) * 196) >> 8 : (alt * 150 + m * 106) >> 8);
      b[j] = (0xff000000 | (n(s, B) << 16) | (n(q, G) << 8) | n(p, R)) >>> 0;
    }
  }
  kirlet(k.kirli, x - r, y - r, x + r, y + r);
}

// Serbest çizgiyi nokta nokta işler; canlı çizim yalnız yeni gelen noktaları ekler. son() kalan ucu tamamlar.
function firca(k, c) {
  const [, jest, arac, rk, kal, p] = c, r = arac === ARAC.sprey ? kal * 2 + 14 : kal, renk = arac === ARAC.silgi ? 0 : renkSayi(rk);
  let t = tohum(p, arac), n = 0, a = null, b = null, yer = null;
  const rast = m => { t ^= t << 13; t ^= t >>> 17; t ^= t << 5; t >>>= 0; return t % m; };
  if (arac === ARAC.keceli && k.jest !== jest) { k.maske ??= new Uint16Array(PX * PX); k.damga++; }
  k.jest = jest;
  let killar = null;
  if (arac === ARAC.firca) {
    // Fırça kılları parmak hareketi boyunca yerini korur: kuru fırça izi bundan çıkar.
    t = tohum(String(jest), 7);
    killar = Array.from({ length: 5 + Math.floor(r * 1.3) }, () => { let x, y; do { x = rast(2 * r + 1) - r; y = rast(2 * r + 1) - r; } while (x * x + y * y > r * r); return [x, y, r > 8 ? 1 + rast(3) : 1]; });
  }
  const ara = Math.max(1, r >> 2);
  const bas = (x, y) => {
    x = Math.round(x); y = Math.round(y);
    if (arac === ARAC.keceli) keceliBas(k, x, y, r, renk);
    else if (killar) { noktaBas(k, x, y, Math.max(1, Math.floor(r * 0.25)), renk); for (const [i, j, g] of killar) noktaBas(k, x + i, y + j, g, renk); }
    else noktaBas(k, x, y, r, renk);
  };
  const yuru = (x, y) => {
    const dx = x - yer[0], dy = y - yer[1], adim = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / (killar ? Math.min(ara, 3) : ara)));
    for (let i = 1; i <= adim; i++) bas(yer[0] + dx * i / adim, yer[1] + dy * i / adim);
    yer = [x, y];
  };
  const pusku = (x, y) => {
    const [ox, oy] = a ?? [x, y];
    for (let i = 0; i < 12 + r; i++) {
      let u, v;
      do { u = rast(2 * r + 1) - r; v = rast(2 * r + 1) - r; } while (u * u + v * v > r * r);
      const m = rast(9) / 8, px = Math.round(ox + (x - ox) * m) + u, py = Math.round(oy + (y - oy) * m) + v;
      noktaBas(k, px, py, 1, renk);
    }
  };
  return {
    ekle([x, y]) {
      n++;
      if (arac === ARAC.sprey) { pusku(x, y); a = [x, y]; return; }
      if (!yer) { yer = [x, y]; bas(x, y); b = [x, y]; return; }
      if (n > 2) {                                                        // b denetim noktası, uç iki noktanın ortası
        const u = (b[0] + x) / 2, v = (b[1] + y) / 2, [sx, sy] = yer;
        const m = Math.max(1, Math.ceil((Math.abs(b[0] - sx) + Math.abs(b[1] - sy) + Math.abs(u - b[0]) + Math.abs(v - b[1])) / 8));
        for (let i = 1; i <= m; i++) { const q = i / m, w = 1 - q; yuru(w * w * sx + 2 * w * q * b[0] + q * q * u, w * w * sy + 2 * w * q * b[1] + q * q * v); }
      }
      b = [x, y];
    },
    son() { if (arac !== ARAC.sprey && b && (b[0] !== yer[0] || b[1] !== yer[1])) yuru(b[0], b[1]); },
    // Süren çizginin henüz kesinleşmemiş ucu: [nereden, nereye]
    get uc() { return arac === ARAC.sprey || !b ? null : [yer, b]; },
  };
}

// Çemberin dörtte biri, sin/cos olmadan: ((1-t²)/(1+t²), 2t/(1+t²))
const CEYREK = Array.from({ length: 24 }, (_, i) => { const t = i / 24, b = 1 + t * t; return [(1 - t * t) / b, 2 * t / b]; });
const CEMBER = [...CEYREK, ...CEYREK.map(([x, y]) => [-y, x]), ...CEYREK.map(([x, y]) => [-x, -y]), ...CEYREK.map(([x, y]) => [y, -x])];

function sekil(k, c) {
  const [, , arac, rk, r] = c, [[x0, y0], [x1, y1]] = oku(arac, c[5]), renk = renkSayi(rk);
  const hat = l => {
    for (let i = 1; i < l.length; i++) {
      const [ax, ay] = l[i - 1], dx = l[i][0] - ax, dy = l[i][1] - ay, adim = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / Math.max(1, r >> 2)));
      for (let j = 0; j <= adim; j++) noktaBas(k, Math.round(ax + dx * j / adim), Math.round(ay + dy * j / adim), r, renk);
    }
  };
  const sol = Math.min(x0, x1), sag = Math.max(x0, x1), ust = Math.min(y0, y1), alt = Math.max(y0, y1), mx = (sol + sag) / 2, my = (ust + alt) / 2, a = (sag - sol) / 2, b = (alt - ust) / 2;
  if (arac === ARAC.cizgi) hat([[x0, y0], [x1, y1]]);
  else if (arac === ARAC.kutu) hat([[sol, ust], [sag, ust], [sag, alt], [sol, alt], [sol, ust]]);
  else if (arac === ARAC.daire) { const l = CEMBER.map(([u, v]) => [mx + a * u, my + b * v]); hat([...l, l[0]]); }
  else {
    for (let y = ust; y <= alt; y++) {
      let g = a;
      if (arac === ARAC.doluDaire) { const v = b ? (y - my) / b : 0; g = a * Math.sqrt(Math.max(0, 1 - v * v)); }
      k.b.fill(renk, y * PX + Math.ceil(mx - g), y * PX + Math.floor(mx + g) + 1);
    }
    kirlet(k.kirli, sol, ust, sag, alt);
  }
}

// Dokunulan noktayla aynı renkteki bitişik alan. Kenar yumuşatma olmadığından çizgiye tam dayanır.
function doldur(k, x, y, renk) {
  const { b } = k, hedef = b[y * PX + x];
  if (hedef === renk) return;
  const yigin = [y * PX + x];
  while (yigin.length) {
    let i = yigin.pop();
    if (b[i] !== hedef) continue;
    const sy = i - i % PX, son = sy + PX;
    while (i > sy && b[i - 1] === hedef) i--;
    const bas = i;
    let u = false, v = false;
    for (; i < son && b[i] === hedef; i++) {
      b[i] = renk;
      if (sy > 0) { const q = b[i - PX] === hedef; if (q && !u) yigin.push(i - PX); u = q; }
      if (son < PX * PX) { const q = b[i + PX] === hedef; if (q && !v) yigin.push(i + PX); v = q; }
    }
    kirlet(k.kirli, bas - sy, sy / PX, i - 1 - sy, sy / PX);
  }
}

function uygula(k, c) {
  const arac = c[2];
  if (serbestMi(arac)) { const f = firca(k, c); for (const n of oku(arac, c[5])) f.ekle(n); f.son(); return; }
  k.jest = c[1];
  if (sekilMi(arac)) sekil(k, c);
  else if (arac === ARAC.kova) { const [[x, y]] = oku(arac, c[5]); doldur(k, x, y, renkSayi(c[3])); }
  else k.zemin = c[3];
}

// Kalıcı komutlar "taban"da, süren çizgiler onun üstünde "ekran"da durur. Tuvale yalnız değişen dikdörtgen basılır.
export function boyaciKur(ctx) {
  const resim = ctx.createImageData(PX, PX), taban = katmanKur(new Uint32Array(PX * PX)), ekran = katmanKur(new Uint32Array(resim.data.buffer));
  let cizilen = [], anlar = [], canlilar = [], farkli = kirliBos();           // farkli: ekranın tabandan ayrıldığı yer
  const adi = x => x.c.slice(0, 5) + ':' + x.n[0];
  const birles = (a, b) => { if (b[2] >= 0) kirlet(a, ...b); };
  function bas(k) {
    const x = Math.max(0, k[0]), y = Math.max(0, k[1]), w = Math.min(PX - 1, k[2]) - x + 1, h = Math.min(PX - 1, k[3]) - y + 1;
    if (w > 0 && h > 0) ctx.putImageData(resim, 0, 0, x, y, w, h);
  }
  function esitle(k) {
    const x = Math.max(0, k[0]), z = Math.min(PX, k[2] + 1);
    if (z <= x) return;
    for (let y = Math.max(0, k[1]); y <= Math.min(PX - 1, k[3]); y++) ekran.b.set(taban.b.subarray(y * PX + x, y * PX + z), y * PX + x);
  }
  function geriSar(n) {
    // n: korunacak komut sayısı. Yakın bir ara kopyadan sürer, baştan çizmez.
    while (anlar.length && anlar.at(-1).n > n) anlar.pop();
    const an = anlar.at(-1);
    if (an) taban.b.set(an.b); else taban.b.fill(0);
    taban.zemin = an?.zemin ?? null; taban.jest = -1;
    cizilen = cizilen.slice(0, an?.n ?? 0);
    kirlet(taban.kirli, 0, 0, PX - 1, PX - 1);
  }
  return {
    get zemin() { return taban.zemin; },
    renk(x, y) { const v = ekran.b[y * PX + x]; return v ? [v & 255, (v >> 8) & 255, (v >> 16) & 255].map(s => s.toString(16).padStart(2, '0')).join('') : taban.zemin ?? KAGIT; },
    ozet() { let h = 2166136261; for (let i = 0; i < taban.b.length; i++) h = Math.imul(h ^ taban.b[i], 16777619); return (h >>> 0) + ':' + taban.zemin; },
    goster(cizgiler) {
      let n = 0;
      while (n < cizilen.length && n < cizgiler.length && cizilen[n] === cizgiler[n][0]) n++;
      const degisti = n !== cizilen.length || cizgiler.length !== n;
      if (!degisti && !canlilar.length) return;
      taban.kirli = kirliBos();
      if (n < cizilen.length) geriSar(n);
      for (const c of cizgiler.slice(cizilen.length)) {
        if (cizilen.length - (anlar.at(-1)?.n ?? 0) >= 12 && c[1] !== taban.jest) {
          const eski = anlar.length >= 4 ? anlar.shift() : null, b = eski?.b ?? new Uint32Array(PX * PX);
          b.set(taban.b);
          anlar.push({ n: cizilen.length, b, zemin: taban.zemin });
        }
        uygula(taban, c);
        cizilen.push(c[0]);
      }
      const k = kirliBos(); birles(k, taban.kirli); birles(k, farkli);
      esitle(k); bas(k);
      farkli = kirliBos(); canlilar = [];
      ekran.zemin = taban.zemin; ekran.jest = -1;
    },
    // l: süren serbest çizgiler [{ c: komut başlığı, n: noktalar }]. Yalnız yeni noktalar işlenir; liste geriye giderse baştan çizilir.
    canli(l) {
      const surer = canlilar.length <= l.length && canlilar.every((x, i) => x.ad === adi(l[i]) && x.i <= l[i].n.length && (i === l.length - 1 || i === canlilar.length - 1 || x.i === l[i].n.length));
      ekran.kirli = kirliBos();
      if (!surer) { esitle(farkli); birles(ekran.kirli, farkli); canlilar = []; ekran.zemin = taban.zemin; ekran.jest = -1; }
      const once = kirliBos(); birles(once, ekran.kirli);
      ekran.kirli = kirliBos();
      l.forEach(({ c, n }, j) => {
        const x = canlilar[j] ??= { ad: adi(l[j]), i: 0, f: firca(ekran, c) };
        while (x.i < n.length) x.f.ekle(n[x.i++]);
        if (j < l.length - 1 && !x.bitti) { x.f.son(); x.bitti = true; }
      });
      farkli = surer ? farkli : kirliBos();
      birles(farkli, ekran.kirli); birles(once, ekran.kirli);
      bas(once);
      return canlilar.at(-1)?.f.uc ?? null;
    },
  };
}
