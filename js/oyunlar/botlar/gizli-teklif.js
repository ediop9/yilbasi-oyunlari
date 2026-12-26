// Gizli Teklif botu: masadaki ödül ne kadar değerliyse elindeki o kadar büyük kartı verir, biraz da şaşırtır.
export default function bot(g, b) {
  const { ben } = b, arasi = (x, y) => x + b.rastgele() * (y - x);
  if (g.asama === 'secim') {
    if (g.secimim !== null) return null;
    const el = [...g.eller[ben]].sort((x, y) => x - y), masa = g.masa.reduce((t, m) => t + m.puan, 0);
    if (!el.length) return null;
    // Başkası kilitleyince görünüm değişir; aynı tur için seçim bir kez yapılır.
    if (b.bellek.adim !== g.adim) {
      const oduller = b.veri.gizliTeklif.oduller, oran = oduller.filter(x => x < masa).length / Math.max(1, oduller.length - 1);
      let i = Math.round(Math.min(1, oran) * (el.length - 1) + arasi(-1.6, 1.6));
      i = Math.max(0, Math.min(el.length - 1, i));
      // Elindeki kartı kimse geçemiyor ve eşitleyemiyorsa büyük ödülde onu kullanır.
      const rakip = Math.max(0, ...g.eller.filter((_, k) => k !== ben && !b.ayrilan.includes(k)).flat());
      if (oran > 0.6 && el.at(-1) > rakip && b.rastgele() < 0.7) i = el.findIndex(k => k > rakip);
      Object.assign(b.bellek, { adim: g.adim, kart: el[i] });
      b.anlik({ t: 'dusun' });
    }
    return { h: { tip: 'kilitle', kart: b.bellek.kart }, ms: arasi(1400, 4000) };
  }
  if (g.asama === 'acilis') return g.hazir[ben] ? null : { h: { tip: 'hazir' }, ms: arasi(1800, 3200) };
  const k = g.kupon;
  if (!k) return null;
  if (g.asama === 'kuponKisi') return k.isteyen === ben && g.adaylar.length ? { h: { tip: 'kisi', kisi: g.adaylar[Math.floor(b.rastgele() * g.adaylar.length)] }, ms: 1800 } : null;
  if (g.asama !== 'kupon' || k.isteyen === null) return null;   // ortak kupona insan karar verir
  // Bot görevi yapamaz: pas hakkı varsa kullanır, yoksa cüzdana bırakır. Kendi istediği görevde oyuncuya zaman tanır.
  if (k.yapan === ben) return { h: { tip: 'karar', karar: g.pas[ben] > 0 ? 'pas' : 'sonra' }, ms: 4000 };
  if (k.isteyen === ben) return { h: { tip: 'karar', karar: 'yapildi' }, ms: 15000 };
  return null;
}
