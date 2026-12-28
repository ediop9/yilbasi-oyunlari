// Tombala botu: boşta kalan bir karakterle kart seçer, sırası gelirse taş çeker. Gerisi kendiliğinden yürür.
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
  return g.siraSende ? { h: { tip: 'cek' }, ms: g.kalanMs + 900 } : null;
}
