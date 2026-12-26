// Aynı Frekans botu: ipucunu ölçek sözlüğünden seçer, tahminde yazılan kelimenin sözlükteki yerine bakar. Hedefi yalnız veren görür.
import BILGI from './ayni-frekans-bilgi.js';
import { bitisik, kelimeler, uzaklik } from './ben-kimim-anla.js';

let sozluk = null;
function sozlukAl() {
  sozluk ??= new Map(BILGI.split('\n').filter(Boolean).map((s) => {
    const [id, l] = s.split('|');
    return [id, l.split(', ').map((x) => { const i = x.lastIndexOf(' '); return { soz: x.slice(0, i), yer: Number(x.slice(i + 1)) }; })];
  }));
  return sozluk;
}
const olcekId = (veri, o) => veri.ayniFrekans.olcekler.find((x) => x.sol === o.sol && x.sag === o.sag)?.id;
export const kelimeleri = (veri, olcek) => sozlukAl().get(olcekId(veri, olcek)) || [];

const COK = new Set(['cok', 'asiri', 'acayip', 'inanilmaz', 'tam', 'fazla', 'en']);
const AZ = new Set(['biraz', 'az', 'azicik', 'hafif', 'orta']);

// Yazılan ipucunun sözlükteki yeri; tanımıyorsa null.
export function yeri(veri, olcek, metin) {
  const l = kelimeleri(veri, olcek);
  const soz = kelimeler(metin).filter((k) => k !== 'bir');
  const cok = soz.some((k) => COK.has(k));
  const az = soz.some((k) => AZ.has(k));
  const asil = soz.filter((k) => !COK.has(k) && !AZ.has(k));
  const t = asil.join('');
  if (!t) return az ? 50 : null;
  const ek = (yer) => (cok ? yer + (yer > 50 ? 6 : -6) : az ? yer + (yer > 50 ? -8 : 8) : yer);
  const bul = l.find((x) => bitisik(x.soz) === t) || (t.length >= 5 && l.find((x) => uzaklik(bitisik(x.soz), t) <= 1));
  if (bul) return ek(bul.yer);
  // "sıcak kahve" ya da "köpekler" gibi: ortak kelimesi olan sözlerin ortası
  const yakin = l.filter((x) => kelimeler(x.soz).some((k) => k.length >= 3 && asil.some((a) => a === k || (k.length >= 4 && a.startsWith(k) && a.length - k.length <= 4))));
  return yakin.length ? ek(yakin.reduce((a, x) => a + x.yer, 0) / yakin.length) : null;
}

const hamle = (h, ms) => ({ h, ms: Math.round(ms) });
const sinirla = (x) => Math.max(0, Math.min(100, Math.round(x)));

export default function bot(g, b) {
  if (g.bitti) return null;
  if (g.asama === 'DENEME' || g.asama === 'ACILIS') return g.hazir[b.ben] ? null : hamle({ tip: 'hazir', deger: true }, g.asama === 'DENEME' ? 2500 : 3200);
  if (!g.siraSende) return null;
  if (b.bellek.adim === g.adim) return b.bellek.h;
  const can = () => b.rastgele() + b.rastgele() + b.rastgele() - 1.5;
  if (g.asama === 'IPUCU') {
    const l = kelimeleri(b.veri, g.olcek).slice().sort((x, y) => Math.abs(x.yer - g.hedef) - Math.abs(y.yer - g.hedef));
    if (!l.length) return null;
    const x = l.length > 1 && b.rastgele() < 0.3 && Math.abs(l[1].yer - g.hedef) < 12 ? l[1] : l[0];
    b.bellek.h = hamle({ tip: 'ipucuGonder', metin: x.soz }, 4000 + b.rastgele() * 3500);
  } else if (g.asama === 'TAHMIN') {
    const y = yeri(b.veri, g.olcek, g.ipucu);
    b.bellek.h = hamle({ tip: 'ibreKilitle', deger: sinirla(y === null ? 50 + can() * 30 : y + can() * 13) }, 3500 + b.rastgele() * 3500);
  } else return null;
  b.bellek.adim = g.adim;
  return b.bellek.h;
}
