// Yasak Kelime: süreli kelime anlatma oyunu. 2 kişi ortak puan, 3 ve 5 kişi bireysel, 4 ve 6 kişi iki takım.
import { havuzdan, kullanildi, unvanBul } from './ortak-anlatma.js';
import { anlatmaMotoru } from './anlatma-motoru.js';

const motor = anlatmaMotoru({
  yasakli: true,
  studyo: true, // yarışma stüdyosu görünümü (css/oyunlar/yasak-kelime.css)
  deste(d, ctx, adet) {
    const { kartlar } = ctx.veri.yasakKelime;
    const bul = new Map(kartlar.map((k) => [k.id, k]));
    return havuzdan(ctx, 'kart', kartlar.map((k) => k.id), d.gorulen).slice(0, adet)
      .map((id) => ({ id, hedef: bul.get(id).hedef, yasaklar: bul.get(id).yasak }));
  },
  kullan(d, ctx, kart) { kullanildi(ctx, 'kart', ctx.veri.yasakKelime.kartlar.map((k) => k.id), kart.id); },
  // Unvan tablosu 6 tur x 60 sn içindir; başka ayarda puan ölçeklenir.
  unvan: (d, ctx, puan) => unvanBul(ctx.veri.yasakKelime.unvanlar, puan * 360000 / Math.max(1, d.turlar.length * d.sureMs)),
  rekorAnahtari: (d) => `${d.cizelge.length}x${d.sureMs / 1000}`,
  bilgi: () => null
});

export const takimAta = (n) => (n === 4 || n === 6 ? [0, 1].map((t) => Array.from({ length: n / 2 }, (_, i) => 2 * i + t)) : null);

// Kişi sayısına göre tur çizelgesi; bas: ilk sıradaki koltuk (takımda ilk takım).
export function cizelgeKur(n, kisiTur, bas) {
  const herkes = Array.from({ length: n }, (_, i) => i);
  const satir = (a, t) => ({ anlatan: a, tahminciler: [t], gozculer: herkes.filter((o) => o !== a && o !== t) });
  if (n === 2) return Array.from({ length: 2 * kisiTur }, (_, i) => satir((bas + i) % 2, (bas + i + 1) % 2));
  const kay = (l) => l.map(([a, t]) => satir((a + bas) % n, (t + bas) % n));
  if (n === 3) return kay([[0, 1], [1, 2], [2, 0], [1, 0], [2, 1], [0, 2]]);
  if (n === 5) return kay([0, 1, 2, 3, 4].flatMap((t) => [[(t + 1) % 5, (t + 4) % 5], [(t + 2) % 5, (t + 3) % 5]]));
  const takim = takimAta(n);
  const boy = n / 2;
  return Array.from({ length: n === 4 ? 8 : 6 }, (_, i) => {
    const t = (bas + i) % 2;
    const anlatan = takim[t][Math.floor(i / 2) % boy];
    return { anlatan, tahminciler: takim[t].filter((o) => o !== anlatan), gozculer: takim[1 - t].slice(), takim: t };
  });
}

export default {
  id: 'yasak-kelime',
  ad: 'Yasak Kelime',
  emoji: '🤐',
  ozet: 'Yasak kelimeleri söylemeden anlat; süre dolmadan bilsinler.',
  nasil: 'Ekrandaki kelimeyi, altındaki yasak kelimeleri ve köklerini söylemeden anlat; sıradaki tahminciler yüksek sesle bilsin. Bilinen kart +1, ağızdan kaçan yasak kelime −1, tur başına 3 pas var. Üç ve daha çok kişiyseniz oynamayanlar gözcüdür: yasak kelimeyi duyunca “YASAK!” düğmesine basar; iki kişiyseniz kartlara tur sonunda birlikte bakarsınız. Uzaktaysanız mikrofon düğmesinden sesli konuşmayı açın.',
  uzaktan: 'arama',
  sahne: 'sakin', // stüdyo kendi arka planını çizer; kar boşa çalışmasın
  enAz: 2,
  enCok: 6,
  veri: './veri/icerik-a.json',
  ayarlar: [
    { id: 'sure', ad: 'Tur süresi', secenekler: [{ deger: 0, ad: 'Önerilen' }, ...[45, 60, 90].map((s) => ({ deger: s, ad: `${s} sn` }))], varsayilan: 0 },
    { id: 'tur', ad: 'Kişi başı tur (2 kişilik oyunda)', secenekler: [1, 2, 3].map((n) => ({ deger: n, ad: `${n} tur` })), varsayilan: 3 }
  ],
  takimAta,
  yeniMac(ayarlar, ctx) {
    const n = ctx.oyuncuSayisi;
    const takimlar = takimAta(n);
    const bas = takimlar ? Math.floor(ctx.rastgele() * 2) : ctx.baslayan % n;
    return motor.yeni({
      sureMs: (ayarlar.sure || (n === 5 ? 45 : 60)) * 1000, kip: n === 2 ? 'ortak' : takimlar ? 'takim' : 'bireysel',
      takimlar, cizelge: cizelgeKur(n, ayarlar.tur, bas)
    }, ctx);
  },
  hamle: motor.hamle,
  zaman: motor.zaman,
  ayril: motor.ayril,
  gorunum: motor.gorunum,
  ciz: motor.ciz,
  kapat: motor.kapat
};
