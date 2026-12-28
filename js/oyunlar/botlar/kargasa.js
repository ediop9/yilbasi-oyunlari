// Kargaşa Adası botu: tahtadaki kararları verir. Mini oyunlarda botu kargasa-mini.js içindeki benzetim oynatır.
import { SONRA, KUPA_FIYAT, ESYALAR, ESYA_SINIRI, CAN, KILIKLAR, ARAYOL, uzaklik, acikYollar, kurulabilir } from '../kargasa-kural.js';

export default function bot(g, b) {
  const { ben } = b, k = g.kisiler[ben], r = b.rastgele, bekle = 900 + r() * 900;
  if (g.asama === 'sec') {
    if (k.kilik !== null) return null;
    const bos = KILIKLAR.flatMap((_, i) => (g.kisiler.some((x) => x.kilik === i) ? [] : [i]));
    // İnsan önce seçebilsin diye bot biraz oyalanır.
    return { h: { tip: 'sec', kilik: bos[Math.floor(r() * bos.length)], bot: true }, ms: 1500 + r() * 2500 };
  }
  if (g.asama === 'mini-hazir') return g.hazir[ben] ? null : { h: { tip: 'hazir', cesur: r() < 0.25 }, ms: bekle + 600 };
  if (g.kim !== ben) return null;
  const mesafe = (a) => uzaklik(a, g.kupaYeri, g.bariyer), zengin = k.altin >= KUPA_FIYAT;
  if (g.asama === 'yon') {
    const l = [...acikYollar(k.yer, g.bariyer)].sort((x, y) => mesafe(x) - mesafe(y));
    return { h: { tip: 'yon', yer: zengin || r() < 0.6 ? l[0] : l[l.length - 1] }, ms: bekle };
  }
  if (g.asama === 'mekanizma') {
    const rakip = g.kisiler.flatMap((x, q) => (q === ben || x.cikti ? [] : [q])).sort((x, y) => g.kisiler[y].kupa - g.kisiler[x].kupa || g.kisiler[y].altin - g.kisiler[x].altin), kapanir = ARAYOL.filter((a) => !g.bariyer.some((x) => x.yer === a.ilk)), s = r();
    if (s < 0.25 && kapanir.length) return { h: { tip: 'mekanizma', ne: 'bariyer', yer: kapanir[Math.floor(r() * kapanir.length)].ilk }, ms: bekle + 500 };
    return { h: s < 0.55 ? { tip: 'mekanizma', ne: 'yengec' } : { tip: 'mekanizma', ne: 'top', hedef: rakip[0] }, ms: bekle + 500 };
  }
  if (g.asama === 'dukkan') {
    // Kupa parasına dokunmadan alışveriş eder.
    const i = k.esyaSayisi >= ESYA_SINIRI ? -1 : g.dukkan.findIndex((id) => { const f = ESYALAR[id].fiyat; return k.altin >= f && (k.altin - f >= KUPA_FIYAT || k.altin < 13) && r() < 0.75; });
    return { h: { tip: 'al', i }, ms: bekle + 500 };
  }
  if (g.asama !== 'karar') return null;
  if (!g.esyaKullandi) {
    const rakip = g.kisiler.flatMap((x, q) => (q === ben || x.cikti ? [] : [q])).sort((x, y) => g.kisiler[y].kupa - g.kisiler[x].kupa || g.kisiler[y].altin - g.kisiler[x].altin);
    const yakin = (q, m) => Math.min(uzaklik(k.yer, g.kisiler[q].yer), uzaklik(g.kisiler[q].yer, k.yer)) <= m;
    const kullan = (id) => {
      const lider = rakip[0], x = g.kisiler[lider];
      if (id === 'balta') { const q = rakip.find((y) => yakin(y, ESYALAR.balta.menzil)); return q === undefined ? null : { hedef: q }; }
      if (id === 'ejder') return { hedef: rakip.find((y) => g.kisiler[y].can <= 14 && !g.kisiler[y].kalkan) ?? lider };
      if (id === 'yagma') { const q = [...rakip].sort((y, z) => g.kisiler[z].altin - g.kisiler[y].altin)[0]; return g.kisiler[q].altin >= 4 ? { hedef: q } : null; }
      if (id === 'kaya') return rakip.some((q) => uzaklik(k.yer, g.kisiler[q].yer) <= 11) ? {} : null;
      if (id === 'iksir') return k.can <= CAN - 12 || k.zehir > 1 ? {} : null;
      if (id === 'kalkan') return k.kalkan ? null : {};
      if (id === 'cift') return (zengin && mesafe(k.yer) > 9) || r() < 0.35 ? {} : null;
      if (id === 'tuzak') { const l = SONRA.map((_, i) => i).filter((i) => kurulabilir(g, ben, i) && rakip.some((q) => { const u = uzaklik(g.kisiler[q].yer, i); return u >= 2 && u <= 12; })); return l.length ? { yer: l[Math.floor(r() * l.length)] } : null; }
      if (id === 'degis') return zengin && mesafe(x.yer) < mesafe(k.yer) - 3 ? { hedef: lider } : null;
      if (id === 'zincir') return k.yer !== 0 && (g.kisiler[lider].altin >= KUPA_FIYAT || r() < 0.4) ? { hedef: lider } : null;
      if (id === 'zehir') { const q = rakip.find((y) => !g.kisiler[y].zehir); return q === undefined ? null : { hedef: q }; }
      if (id === 'hirsiz') { const q = rakip.find((y) => g.kisiler[y].esyaSayisi > 0); return q === undefined ? null : { hedef: q }; }
      if (id === 'pusula') { const u = mesafe(k.yer); return zengin && u >= 1 && u <= 12 ? { sayi: u } : null; }
      return id === 'yildirim' ? {} : null;
    };
    for (let i = 0; i < g.esyalarim.length; i++) {
      const h = kullan(g.esyalarim[i]);
      if (h && (r() < 0.75 || g.esyalarim.length >= 3)) return { h: { tip: 'esya', i, ...h }, ms: bekle + 300 };
    }
  }
  // Yakındaki kupayı ya da Hayalet'i kaçırmamak için, bazen de altın için tek zar atar.
  const u = mesafe(k.yer), hy = g.hayalet ? uzaklik(k.yer, g.hayalet.yer, g.bariyer) : 99, tek = !g.sabitZar && !g.cift && ((zengin && u <= 3) || (!zengin && (hy <= 3 || r() < 0.22)));
  return { h: tek ? { tip: 'zar', tek: true } : { tip: 'zar' }, ms: bekle };
}
