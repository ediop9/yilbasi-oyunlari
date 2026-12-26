// Yalancı Zar botu: kendi zarlarına ve masadaki kapalı zar sayısına göre olasılık hesaplar, ara sıra blöf yapar.
const JOKERLI = 1 / 3;

// n kapalı zardan en az k tanesinin uyması olasılığı.
function enAz(k, n, p) {
  if (k <= 0) return 1;
  let t = 0, c = 1;
  for (let i = 0; i <= n; i++) {
    if (i >= k) t += c * p ** i * (1 - p) ** (n - i);
    c = c * (n - i) / (i + 1);
  }
  return t;
}

export default function bot(g, b) {
  const arasi = (x, y) => x + b.rastgele() * (y - x);
  if (g.asama === 'sonuc') return g.hazir[b.ben] ? null : { h: { tip: 'hazir' }, ms: arasi(2500, 4200) };
  if (!g.siraSende) return null;
  const benim = g.benimZarlarim, kapali = g.toplam - benim.length, son = g.iddialar.at(-1);
  const bende = yuz => benim.filter(z => z === yuz || z === 1).length;
  // İddia eden o yüzden genelde elinde tutar; bu yüzden onun iddiasına biraz daha inanılır.
  const olasilik = (adet, yuz, p = JOKERLI) => enAz(adet - bende(yuz), kapali, p);

  const secenek = [];
  for (let adet = son?.adet ?? 1; adet <= Math.min(g.toplam, (son?.adet ?? Math.ceil(g.toplam / 4)) + 2); adet++) {
    for (let yuz = 2; yuz <= 6; yuz++) if (!son || adet > son.adet || yuz > son.yuz) {
      const p = olasilik(adet, yuz);
      // Çok güvenli açılış az şey söyler; hafifçe yukarısı yeğlenir.
      secenek.push({ adet, yuz, puan: p + (1 - p) * 0.35 + (son ? 0 : adet * 0.04) + arasi(-0.07, 0.07) });
    }
  }
  secenek.sort((x, y) => y.puan - x.puan);
  const blof = secenek.length > 3 && b.rastgele() < 0.12;
  const s = secenek[blof ? 1 + Math.floor(b.rastgele() * Math.min(4, secenek.length - 1)) : 0];
  const ms = arasi(1500, 3400);
  if (son && (!s || 1 - olasilik(son.adet, son.yuz, 0.4) + arasi(-0.06, 0.06) > s.puan)) return { h: { tip: 'yalanci' }, ms };
  return { h: { tip: 'iddia', adet: s.adet, yuz: s.yuz }, ms };
}
