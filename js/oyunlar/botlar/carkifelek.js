// Çarkıfelek botu: yalnız açık harfleri görür; harfleri insan gibi sıklığa göre dener, cümlenin çoğu açılınca bilir.
import { SESLI, SESSIZ, SESLI_UCRET } from '../carkifelek.js';
import { SOZLER } from '../carkifelek-sozler.js';

const SIKLIK = [...'NRLKDMYTSBŞZGÇHĞVCPFJ'], SESLI_SIK = [...'AEİIUOÜÖ'];

export default function bot(g, b) {
  if (g.bitti) return null;
  if (g.asama === 'sonuc') return g.hazir[b.ben] ? null : { h: { tip: 'hazir' }, ms: 2600 };
  if (g.sira !== b.ben || g.asama === 'donuyor') return null;
  if (b.bellek.adim === g.adim) return b.bellek.y; // aynı adımda karar değişmez
  if (b.bellek.tur !== g.turNo) Object.assign(b.bellek, { tur: g.turNo, esik: 0.55 + b.rastgele() * 0.3 });
  const denenen = new Set(g.harf.map((x) => x.h)), harfSay = g.desen.filter((c) => c !== ' ').length, acik = g.desen.filter((c) => c && c !== ' ').length / harfSay;
  const aday = SOZLER.filter((x) => x.kat === g.kat && x.s.length === g.desen.length && [...x.s].every((c, i) => (g.desen[i] === null ? c !== ' ' && !denenen.has(c) : g.desen[i] === c)));
  const biliyor = aday.length > 0 && acik >= b.bellek.esik;
  const sec = (l, sik) => { const k = sik.filter((h) => l.includes(h) && !denenen.has(h)), iyi = k.filter((h) => aday[0]?.s.includes(h)); return iyi.length && b.rastgele() < 0.25 + acik * 0.5 ? iyi[0] : k[Math.min(k.length - 1, Math.floor(b.rastgele() ** 2 * 5))]; };
  let h;
  if (g.asama === 'harf') h = { tip: 'harf', harf: sec(SESSIZ, SIKLIK) };
  else if (biliyor) h = { tip: 'coz', metin: aday[0].s };
  else if (!g.sessizVar) h = { tip: 'harf', harf: sec(SESLI, SESLI_SIK) };
  else if (g.sesliVar && g.para[b.ben] >= SESLI_UCRET && b.rastgele() < 0.4) h = { tip: 'harf', harf: sec(SESLI, SESLI_SIK) };
  else h = { tip: 'cevir', guc: Math.round(b.rastgele() * 100) / 100 };
  b.bellek.adim = g.adim;
  return (b.bellek.y = { h, ms: 1500 + Math.round(b.rastgele() * 1300) });
}
