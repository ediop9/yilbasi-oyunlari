// Tombala botu: boşta kalan bir karakterle kart seçer, çıkan sayıyı kartında bulup taşını koyar, sırası gelirse taş çeker.
export default function bot(g, b) {
  if (g.bitti) return null;
  if (g.asama === 'sec') {
    if (g.hazir[b.ben]) return null;
    const bos = (l, n) => Array.from({ length: n }, (_, i) => i).filter((i) => !l.includes(i));
    const sec = (l) => l[Math.floor((b.bellek.zar ??= b.rastgele()) * l.length)];
    if (g.karakter[b.ben] === null) return { h: { tip: 'karakter', no: sec(bos(g.karakter, 10)) }, ms: 900 + b.ben * 250 };
    if (g.secim[b.ben] === null) return { h: { tip: 'kart', no: sec(bos(g.secim, g.kartlar.length)) }, ms: 1300 + b.ben * 250 };
    return { h: { tip: 'hazir', deger: true }, ms: 700 };
  }
  if (g.asama !== 'oyun') return null;
  // İnsan gibi: taşı biraz bakındıktan sonra koyar, arada birini gözden kaçırıp sonra fark eder.
  const unut = (b.bellek.unut ??= {}), kart = g.masa[b.ben].k.flat(), eksik = g.cekilen.filter((x) => kart.includes(x) && !g.konan[b.ben].includes(x));
  for (const x of eksik) unut[x] ??= b.rastgele() < 0.14 ? g.cekilen.length + 1 + Math.floor(b.rastgele() * 2) : 0;
  const no = eksik.find((x) => g.torbaBos || unut[x] <= g.cekilen.length);
  if (no) return { h: { tip: 'koy', no }, ms: (no === g.cekilen.at(-1) ? 1700 : 700) + b.rastgele() * 1700 };
  return g.siraSende && !g.torbaBos ? { h: { tip: 'cek' }, ms: g.kalanMs + 900 } : null;
}
