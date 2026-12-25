// Oyun kurallarında kullanılan küçük, saf yardımcılar.

// Bir kerelik olay kaydı; görünüme g.olaylar olarak konur, çizim api.yeniOlaylar ile okur.
export function olayEkle(d, ad, veri = {}) {
  d.olayNo = (d.olayNo ?? 0) + 1;
  d.olaylar = [...(d.olaylar ?? []), { ...veri, olayNo: d.olayNo, ad }].slice(-8);
}

// i'den sonraki, kosul(koltuk) sağlayan ilk koltuk; yoksa -1.
export function sonrakiKoltuk(i, n, kosul) {
  for (let k = 1; k <= n; k++) if (kosul((i + k) % n)) return (i + k) % n;
  return -1;
}

export const tamsayi = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
export const sec = (dizi, ctx) => dizi[Math.floor(ctx.rastgele() * dizi.length)];

// Öğenin ekran ortası (parçacık efektleri için).
export function orta(el) {
  const k = el.getBoundingClientRect();
  return [k.left + k.width / 2, k.top + k.height / 2];
}
