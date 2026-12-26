// Şimşek Düello botu: bulmacayı insan süreleriyle "oynar". Derece bir kez belirlenir ve o an gelene kadar beklenir.
const SAYIM = 2100;

function oynat(t, veri, b) {
  // Yaklaşık çan eğrisi: ortalama, sapma
  const can = (ort, sap) => ort + sap * ((b.rastgele() + b.rastgele() + b.rastgele() + b.rastgele()) - 2) * 1.7;
  const sans = p => b.rastgele() < p;
  const iyi = (puanMs, sure = puanMs, ek = {}) => ({ sure, derece: { gecerli: true, neden: null, puanMs: Math.max(0, Math.round(puanMs)), dogruAdim: 0, ceza: 0, ...ek } });
  if (t.id === 'havaiFisek') {
    if (sans(0.06)) return { sure: veri.beklemeMs * 0.8, derece: { gecerli: false, neden: 'erken', puanMs: 0, dogruAdim: 0, ceza: 0 } };
    const x = Math.min(t.sinirMs, Math.max(t.enAzTepkiMs + 90, can(345, 60)));
    return iyi(x, veri.beklemeMs + x);
  }
  if (t.id === 'isikSirasi') {
    let dogru = 0;
    while (dogru < veri.dizi.length && !sans(0.02 + dogru * 0.018)) dogru++;
    const tam = dogru === veri.dizi.length, puanMs = Math.min(t.sinirMs, Math.max(300, dogru * can(560, 110)));
    return { sure: 600 + veri.dizi.length * (t.yanikMs + t.araMs) + puanMs + (tam ? 0 : 500),
      derece: { gecerli: dogru > 0, neden: tam ? null : 'yanlis', puanMs: dogru ? Math.round(puanMs) : 0, dogruAdim: dogru, ceza: 0 } };
  }
  if (t.id === 'tamZamaninda') {
    const fark = can(0, veri.hedefMs * 0.055);
    return iyi(Math.min(t.hedefSonrasiSinirMs, Math.abs(fark)), veri.hedefMs + fark);
  }
  const adim = t.id === 'sirala' ? 9 : veri.tablolar.length, [ort, sap, yanlis] = t.id === 'sirala' ? [690, 110, 0.03] : [1150, 260, 0.08];
  let sure = 0, ceza = 0;
  for (let i = 0; i < adim; i++) { sure += Math.max(250, can(ort, sap)); if (sans(yanlis)) { ceza += t.yanlisCezaMs; sure += 350; } }
  sure = Math.min(t.sinirMs, Math.round(sure));
  return iyi(sure + ceza, sure, { ceza });
}

export default function bot(g, b) {
  const { ben, bellek } = b, bekle = 1200 + b.rastgele() * 1600;
  if (g.asama === 'hazirlik') return g.katilan.includes(ben) && !g.hazir[ben] ? { h: { tip: 'hazir' }, ms: bekle } : null;
  if (g.asama === 'sonuc') return g.hazir[ben] || g.cekildi[ben] ? null : { h: { tip: 'hazir' }, ms: bekle + 1200 };
  if (g.asama !== 'oyna' || !g.bulmaca) return null;
  // Başkası bitirince görünüm değişir; aynı derece aynı anda verilsin.
  if (bellek.adim !== g.adim) {
    const { sure, derece } = oynat(g.tur, g.bulmaca.veri, b);
    bellek.adim = g.adim; bellek.derece = derece; bellek.an = Date.now() + SAYIM + sure;
  }
  return { h: { tip: 'derece', derece: bellek.derece }, ms: Math.min(60000, Math.max(50, bellek.an - Date.now())) };
}
