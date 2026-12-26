// Çiz ve Tahmin Et botu. Çizerken defterindeki resmi adım adım çizer. Tahmin ederken çizimi GÖREMEZ:
// harf sayısına, ipucuna, geçen süreye ve önceki "çok yakın" yanıtlarına bakıp kelime listesinden aday söyler.
import { ARAC, PX, SINIR, yaz } from '../ciz-motoru.js';
import { CIZIMLER, RENK } from './ciz-tahmin-cizimler.js';
import { birHarfUzak } from '../ciz-tahmin.js';
import { sade } from '../uydur-bakalim.js';

const KAL = { L: 6, P: 6, S: 6, Z: 6, C: 6, A: 6, Y: 10 };

// Köşeler arasını, bir nokta farkı 31'i aşmayacak biçimde doldurur.
function yolla(noktalar) {
  const l = [noktalar[0]];
  for (const [x, y] of noktalar.slice(1)) {
    const [a, b] = l.at(-1), m = Math.ceil(Math.max(Math.abs(x - a), Math.abs(y - b)) / 28);
    for (let i = 1; i <= m; i++) l.push([Math.round(a + (x - a) * i / m), Math.round(b + (y - b) * i / m)]);
  }
  return l;
}
function egri(l, kapali) {
  const n = l.length, al = i => (kapali ? l[(i + n) % n] : l[Math.max(0, Math.min(n - 1, i))]), c = [l[0]];
  for (let i = 0; i < (kapali ? n : n - 1); i++) {
    const [p, q, r, s] = [al(i - 1), al(i), al(i + 1), al(i + 2)];
    for (let j = 1; j <= 8; j++) {
      const t = j / 8, k = (a, b, d, e) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
      c.push([k(p[0], q[0], r[0], s[0]), k(p[1], q[1], r[1], s[1])]);
    }
  }
  return c;
}

// Defterdeki yazıyı komutlara çevirir: [[araç, renk, kalınlık, p], ...]. faz: el titremesi; ortak köşeler ayrılmaz.
export function resimKur(metin, faz = 0) {
  const yer = ([x, y]) => [x + 0.7 * Math.sin(y * 0.13 + faz), y + 0.7 * Math.sin(x * 0.11 + faz * 1.7)].map(v => Math.max(0, Math.min(PX - 1, Math.round((3 + v * 0.94) * PX / 100))));
  const cikti = [];
  for (const adim of metin.split('|')) {
    const [, tip, r, k, geri] = /^([A-Z])(?: (?=[a-z]))?([a-z]?)(\d*) ?(.*)$/.exec(adim), s = geri ? geri.trim().split(/\s+/).map(Number) : [];
    const renk = RENK[r || 'k'], kal = +k || KAL[tip] || 5, nk = [];
    for (let i = 0; i + 1 < s.length; i += 2) nk.push([s[i], s[i + 1]]);
    if (tip === 'B') { cikti.push([ARAC.zemin, renk, 1, yaz(ARAC.zemin, [[0, 0]])]); continue; }
    if (tip === 'F') { cikti.push([ARAC.kova, renk, 1, yaz(ARAC.kova, [yer(nk[0])])]); continue; }
    if (tip === 'D') { const [x, y, a, b] = s; cikti.push([ARAC.doluDaire, renk, kal, yaz(ARAC.doluDaire, [yer([x - a, y - b]), yer([x + a, y + b])])]); continue; }
    if (tip === 'Q') { cikti.push([ARAC.doluKutu, renk, kal, yaz(ARAC.doluKutu, nk.map(yer))]); continue; }
    let l = nk;
    if (tip === 'P') l = [...nk, nk[0]];
    else if (tip === 'S' || tip === 'Z') l = egri(nk, tip === 'Z');
    else if (tip === 'C' || tip === 'A') {
      const [x, y, a, b, u = -90, v = 270] = s, m = 40;
      l = Array.from({ length: m + 1 }, (_, i) => { const t = (u + (v - u) * i / m) * Math.PI / 180; return [x + a * Math.cos(t), y + b * Math.sin(t)]; });
    }
    const n = yolla(l.map(yer)), arac = tip === 'Y' ? ARAC.sprey : ARAC.kalem;
    for (let i = 0; i < n.length; i += SINIR.nokta - 1) { const p = n.slice(i, i + SINIR.nokta); if (p.length > 1 || !i) cikti.push([arac, renk, kal, yaz(arac, p)]); }
  }
  return cikti;
}

function ciz(g, b) {
  const m = b.bellek, no = g.cizim.sonNo;
  if (m.elNo !== g.elNo) Object.assign(m, { elNo: g.elNo, faz: b.rastgele() * 6, hiz: 0.8 + b.rastgele() * 0.5 });
  const l = CIZIMLER[g.kelime] ? resimKur(CIZIMLER[g.kelime], m.faz) : [], c = l[no];
  if (!c) return null;
  // Önceki çizgi karşı ekranda oynayıp bitsin, sonra yenisi gelsin.
  const once = no ? l[no - 1][3].length / 2 : 0;
  return { h: { tip: 'ciz', isler: [['c', no + 1, no + 1, ...c]] }, ms: Math.round((650 + Math.min(1400, once * 14)) * m.hiz) + (no ? 0 : 900) };
}

function tahmin(g, b) {
  const m = b.bellek, denenen = m.tEl === g.elNo ? m.denenen : [];
  if (m.tEl !== g.elNo) Object.assign(m, { tEl: g.elNo, denenen, no: -1 });
  if (!g.cizim.cizgiler.length) return null;                             // boş kâğıda tahmin olmaz
  if (m.no !== g.tahminNo) {
    const uyar = k => { const s = k.split(' ').map(x => [...x].length); return s.length === g.kalip.length && s.every((x, i) => x === g.kalip[i]) && (!g.ilkHarf || [...k][0] === g.ilkHarf) && !denenen.includes(k); };
    const { kelimeler } = b.veri.cizTahmin;
    let aday = [...kelimeler.kolay, ...kelimeler.kolay, ...kelimeler.orta, ...kelimeler.zor].filter(uyar);   // kolay kelime akla önce gelir
    const yakin = g.tahminlerim.findLast(t => t.yakin);
    if (yakin) { const y = aday.filter(k => birHarfUzak(sade(k), sade(yakin.metin))); if (y.length) aday = y; }
    if (!aday.length) return null;
    m.no = g.tahminNo;
    m.soz = aday[Math.floor(b.rastgele() * aday.length)];
    m.an = Date.now() + (g.tahminNo ? 7000 : 11000) + b.rastgele() * 7000;
    denenen.push(m.soz);
  }
  return { h: { tip: 'tahmin', metin: m.soz.toLocaleLowerCase('tr') }, ms: Math.max(100, m.an - Date.now()) };
}

export default function bot(g, b) {
  if (g.asama === 'sec' && g.secenekler) {
    const i = g.secenekler.findIndex(s => CIZIMLER[s.k]), bilinen = g.secenekler.flatMap((s, j) => (CIZIMLER[s.k] ? [j] : []));
    if (b.bellek.secEl !== g.elNo) Object.assign(b.bellek, { secEl: g.elNo, sec: bilinen.length ? bilinen[Math.floor(b.rastgele() * bilinen.length)] : Math.max(0, i) });
    return { h: { tip: 'sec', i: b.bellek.sec }, ms: 2200 };
  }
  if (g.asama === 'ciz') return g.cizen === b.ben ? ciz(g, b) : g.bildim ? null : tahmin(g, b);
  if (g.asama === 'sonuc' && !g.tamam[b.ben]) return { h: { tip: 'hazir' }, ms: 3500 };
  return null;
}
