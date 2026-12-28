// Adam Asmaca botu: yalnız açık harfleri görür, uyan kelimelerde en sık geçen harfi dener.
import { kelimeListesi } from '../adam-asmaca.js';

const SIKLIK = [...'AEİNRLIKDMYTUSBOÜŞZGÇHĞVCÖPFJ'];

export default function bot(g, b) {
  if (g.bitti) return null;
  if (g.asama === 'sec') return g.soran === b.ben ? { h: { tip: 'oneri', no: 0 }, ms: 2200 } : null;
  if (g.asama === 'sonuc') return g.hazir[b.ben] ? null : { h: { tip: 'hazir' }, ms: 2200 };
  if (g.sira !== b.ben) return null;
  if (b.bellek.adim === g.adim) return b.bellek.y; // aynı adımda karar değişmez
  const denenen = new Set(g.harf.map((x) => x.h));
  const uyar = (k) => { const l = [...k]; return l.length === g.desen.length && l.every((c, i) => (g.desen[i] === null ? c !== ' ' && !denenen.has(c) : g.desen[i] === c)); };
  const hepsi = kelimeListesi(b.veri).filter((x) => uyar(x.k)), ayni = hepsi.filter((x) => x.kat === g.kat), aday = ayni.length ? ayni : hepsi;
  const kapali = g.desen.filter((c) => c === null).length;
  let h;
  if (aday.length === 1 && kapali > 1 && g.harf.length > 3 && b.bellek.coz !== aday[0].k) { b.bellek.coz = aday[0].k; h = { tip: 'coz', metin: aday[0].k }; }
  else {
    const say = new Map();
    for (const x of aday) for (const c of new Set(x.k)) if (c !== ' ' && !denenen.has(c)) say.set(c, (say.get(c) ?? 0) + 1);
    const l = say.size ? [...say].sort((x, y) => y[1] - x[1]).map((x) => x[0]) : SIKLIK.filter((c) => !denenen.has(c));
    h = { tip: 'harf', harf: l[Math.min(l.length - 1, Math.floor(b.rastgele() ** 2 * 5))] }; // insan gibi: hep en iyisini bulmaz
  }
  b.bellek.adim = g.adim;
  return (b.bellek.y = { h, ms: 1500 + Math.round(b.rastgele() * 1500) });
}
