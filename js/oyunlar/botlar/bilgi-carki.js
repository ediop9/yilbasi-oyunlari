// Bilgi Çarkı botu: her soruyu bilmez; bilmediğinde kalan şıklardan birini seçer.
import { SORULAR } from '../bilgi-carki-sorular.js';

export default function bot(g, b) {
  if (g.bitti || !g.siraSende) return null;
  if (b.bellek.adim === g.adim) return b.bellek.y; // aynı adımda karar değişmez
  let y;
  if (g.asama === 'cevir') y = { h: { tip: 'cevir', guc: Math.round(b.rastgele() * 100) / 100 }, ms: 1300 + Math.round(b.rastgele() * 900) };
  else {
    const acik = [0, 1, 2, 3].filter((i) => !g.elenen.includes(i)), dogru = g.sik.indexOf(SORULAR[g.konu][g.kart[g.konu]].sik[0]);
    const no = b.rastgele() < 0.5 ? dogru : acik[Math.floor(b.rastgele() * acik.length)];
    y = { h: { tip: 'cevap', no }, ms: g.kartMs + 2600 + Math.round(b.rastgele() * 2600) };
  }
  Object.assign(b.bellek, { adim: g.adim, y });
  return y;
}
