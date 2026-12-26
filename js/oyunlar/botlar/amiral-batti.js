// Amiral Battı botu: kendi filosunu b.ozel içinde tutar. Rakip denizde yalnız açılmış karelere bakar; kalan gemilerin
// sığabileceği yerleri sayar, isabet varsa çevresini arar.
import { filoHaritasi, rastgeleFilo, sonarAlani, yanitla } from '../amiral-batti.js';

const kareler = (bas, yatay, u, N) => Array.from({ length: u }, (_, k) => bas + k * (yatay ? 1 : N));

// Her kapalı kare için ağırlık; açık isabet varsa yalnız ondan geçen yerleşimler sayılır.
function agirliklar(deniz, gemiler, N) {
  const isabet = new Set(deniz.atislar.filter(a => a.i).map(a => a.h)), acik = new Set(deniz.atislar.map(a => a.h));
  const kapali = new Set(deniz.atislar.filter(a => !a.i).map(a => a.h)), batik = new Set(deniz.batanlar.map(x => x.gemiId));
  for (const h of deniz.batanlar.flatMap(x => x.hucreler)) { kapali.add(h); isabet.delete(h); }
  const ek = new Map();
  for (const s of deniz.sonarlar) {
    const alan = sonarAlani(s.merkez, N), kalan = s.sayi - deniz.atislar.filter(a => a.i && a.n > s.no && alan.includes(a.h)).length;
    const bos = alan.filter(h => !acik.has(h));
    for (const h of bos) if (kalan <= 0) kapali.add(h); else ek.set(h, 1 + 3 * kalan / bos.length);
  }
  const say = yalnizIsabet => {
    const w = new Map();
    for (const g of gemiler) if (!batik.has(g.id)) for (const yatay of [true, false]) for (let bas = 0; bas < N * N; bas++) {
      if ((yatay ? bas % N : Math.floor(bas / N)) + g.uzunluk > N) continue;
      const l = kareler(bas, yatay, g.uzunluk, N);
      if (l.some(h => kapali.has(h))) continue;
      const vuran = l.filter(h => isabet.has(h)).length;
      if (yalnizIsabet && !vuran) continue;
      for (const h of l) if (!acik.has(h)) w.set(h, (w.get(h) ?? 0) + (yalnizIsabet ? 6 ** vuran : 1) * (ek.get(h) ?? 1));
    }
    return w;
  };
  let w = isabet.size ? say(true) : say(false);
  if (!w.size) w = say(false);
  if (!w.size) for (let h = 0; h < N * N; h++) if (!acik.has(h)) w.set(h, 1);
  return { w, av: isabet.size > 0 };
}

function hedefSec(deniz, g, b) {
  const { w, av } = agirliklar(deniz, g.gemiler, g.N), l = [...w].sort((x, y) => y[1] - x[1]);
  // Kusursuz değil: aramada iyi karelerden biri, avda genelde en iyisi.
  const havuz = av ? (b.rastgele() < 0.82 ? l.filter(x => x[1] >= l[0][1]) : l.slice(0, 4)) : l.slice(0, Math.max(3, Math.ceil(l.length * 0.4)));
  return havuz[Math.floor(b.rastgele() * havuz.length)][0];
}

export default function bot(g, b) {
  const { ben } = b, { N, gemiler } = g, arasi = (x, y) => x + b.rastgele() * (y - x);
  if (g.asama === 'yerlestir') {
    if (g.hazir[ben]) return null;
    if (!filoHaritasi(b.ozel.al('filo'), gemiler, N)) b.ozel.koy('filo', rastgeleFilo(gemiler, N, b.rastgele));
    return { h: { tip: 'yerlestim' }, ms: 2500 };
  }
  if (g.filoIste || g.soru) {
    const filo = b.ozel.al('filo'), harita = filoHaritasi(filo, gemiler, N);
    if (!harita) return { h: { tip: 'filoKayip' }, ms: 300 };
    return { h: g.filoIste ? { tip: 'filoAc', filo } : yanitla(harita, g.soru, g.denizler[ben], gemiler), ms: 350 };
  }
  if (!g.siraSende) return null;
  if (g.kip === 'iki') {
    if (g.asama !== 'atis') return null;
    const deniz = g.denizler[1 - ben], atis = deniz.atislar.length;
    if (g.sonar[ben] > 0 && !g.ikinci && !g.sonSans && atis >= 6 && b.rastgele() < 0.3) {
      const { w, av } = agirliklar(deniz, gemiler, N);
      if (!av) {
        let en = null;
        for (let s = 1; s < N - 1; s++) for (let k = 1; k < N - 1; k++) {
          const merkez = s * N + k, x = sonarAlani(merkez, N).reduce((t, h) => t + (w.get(h) ?? 0), 0) * arasi(0.8, 1);
          if (!en || x > en.x) en = { merkez, x };
        }
        return { h: { tip: 'sonar', merkez: en.merkez }, ms: arasi(1800, 3000) };
      }
    }
    return { h: { tip: 'ates', hucre: hedefSec(deniz, g, b) }, ms: g.ikinci ? arasi(1600, 2400) : arasi(2200, 3800) };
  }
  const hedefler = g.hal.flatMap((x, p) => (p !== ben && x === 'ayakta' && !g.uzak[p] ? [p] : []));
  // Başkası ateş edince görünüm değişir; seçim aynı hedefler için bir kez yapılır.
  const anahtar = `${g.adim}:${hedefler.join()}`;
  if (b.bellek.anahtar !== anahtar) Object.assign(b.bellek, { anahtar, atislar: hedefler.map(hedef => ({ hedef, hucre: hedefSec(g.denizler[hedef], g, b) })) });
  return hedefler.length ? { h: { tip: 'ates', atislar: b.bellek.atislar }, ms: arasi(2500, 5000) } : null;
}
