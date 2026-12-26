// Beni Tanıyor musun botu: konu kendisiyse adına bağlı, hiç değişmeyen bir kişiliği vardır (oynadıkça tanınır); başkasını tahmin ederken şansını dener.
function sayi(metin) {
  let x = 2166136261;
  for (const h of metin) x = Math.imul(x ^ h.codePointAt(0), 16777619) >>> 0;
  x ^= x >>> 15;
  return Math.imul(x, 2246822507) >>> 7;
}

const hamle = (h, ms) => ({ h, ms: Math.round(ms) });

export default function bot(g, b) {
  if (g.bitti) return null;
  if (g.asama === 'ACILIS' || g.asama === 'FINAL_GIRIS' || g.asama === 'FINAL_ACILIS') return g.hazir[b.ben] ? null : hamle({ tip: 'hazir', deger: true }, 2600);
  if ((g.asama !== 'CEVAP' && g.asama !== 'FINAL') || g.kilit[b.ben]) return null;
  // Seçtiği oyuncu bu arada ayrıldıysa yeniden seçer.
  if (b.bellek.adim !== g.adim || (g.asama === 'FINAL' && !g.aktif[b.bellek.h.h.cevap])) {
    const sec = (l) => l[Math.floor(b.rastgele() * l.length)];
    let h;
    if (g.asama === 'FINAL') h = { tip: 'kilitle', cevap: sec(g.aktif.flatMap((a, i) => (a ? [i] : []))), eminim: false };
    else if (g.konu === b.ben) h = { tip: 'kilitle', cevap: sayi(b.adlar[b.ben] + g.soru.metin) % g.soru.sec.length, eminim: false };
    else h = { tip: 'kilitle', cevap: sec(g.soru.sec.map((_, i) => i)), eminim: g.joker && b.rastgele() < 0.15 };
    b.bellek.adim = g.adim;
    b.bellek.h = hamle(h, 2500 + b.rastgele() * 3500);
  }
  return b.bellek.h;
}
