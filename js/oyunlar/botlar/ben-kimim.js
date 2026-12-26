// Ben Kimim botu: Düello, Masa ve Hızlı Anlat. Kendi kartını bilmez; aldığı cevaplardan eler, sorulana karttan cevap verir.
import { bolum, coz, tahminDogru, tahminKarti, yanit } from './ben-kimim-anla.js';
import { hizliBot } from './anlatma-bot.js';
import { cagrisim } from './yasak-kelime.js';
import { unluSuz } from '../ben-kimim-masa.js';

const COK = 0.05; // ters cevap: karşıdaki yanılmış olabilir, aday tümden silinmez
const hamle = (h, ms) => ({ h, ms: Math.round(ms) });

// Aynı durumda aynı karar: rastgelelik bellekte tutulur, bekleyen hamle durmadan değişmez.
function kararli(b, anahtar, kur) {
  if (b.bellek.karar?.a !== anahtar) b.bellek.karar = { a: anahtar, x: kur() };
  return b.bellek.karar.x;
}

const beceri = (b) => (b.bellek.beceri ??= 0.05 + b.rastgele() * 0.6);

// Bir kartın, alınan cevaplara uygunluğu (0-1).
function agirlik(kart, bilgi) {
  let p = 1;
  for (const { c, cevap } of bilgi) {
    const x = c.cevap(kart);
    if (x === cevap) continue;
    p *= x === 'bilinmez' ? 0.5 : x === 'kismen' || cevap === 'kismen' ? 0.4 : COK;
  }
  return p;
}

function dusun(g, b) {
  const mod = g.mod.id;
  const bil = bolum(mod);
  const benim = g.gunluk.filter((x) => x.kim === b.ben);
  const bilgi = benim.filter((x) => x.tur === 'soru' && x.metin && x.cevap !== 'bilmiyorum').map((x) => ({ c: coz(mod, x.metin), cevap: x.cevap })).filter((x) => x.c);
  const sorulan = new Set(benim.filter((x) => x.tur === 'soru' && x.metin).map((x) => coz(mod, x.metin)?.id));
  const yanlis = new Set(benim.filter((x) => x.tur === 'tahmin').map((x) => tahminKarti(mod, x.metin) ?? x.metin));
  // Masada görülen ve önceki ellerde çıkan kartlar bende olamaz.
  const cikan = new Set([...(b.bellek.cikan || []), ...g.kart.filter(Boolean)]);
  // Tahtalı'da kart yalnız raftaki hayvanlardan biridir.
  const havuz = g.tahta ? bil.kart.filter((k) => g.tahta.includes(k)) : unluSuz(mod, bil.kart, g.mod.unlu);
  let aday = havuz.filter((k) => !cikan.has(k) && !yanlis.has(k)).map((kart) => ({ kart, p: agirlik(kart, bilgi) }));
  if (!aday.length) aday = havuz.map((kart) => ({ kart, p: agirlik(kart, bilgi) }));
  const t = aday.reduce((x, y) => x + y.p, 0);
  aday.forEach((x) => { x.p /= t; });
  aday.sort((x, y) => y.p - x.p);
  return { bil, aday, sorulan };
}

const ent = (p) => (p > 0 ? -p * Math.log2(p) : 0);

function soruSec({ bil, aday, sorulan }, b) {
  const l = [];
  for (const o of bil.ozellik) {
    if (sorulan.has(o.id) || o.id === 'bizim') continue;
    let [e, h, k] = [0, 0, 0];
    for (const { kart, p } of aday) { const c = o.deger.get(kart); if (c === 'evet') e += p; else if (c === 'hayir') h += p; else k += p; }
    const s = e + h;
    if (s < 0.15) continue;
    l.push({ o, puan: (ent(e / s) + ent(h / s)) * s * (1 - 0.35 * k) });
  }
  if (!l.length) return null;
  l.sort((x, y) => y.puan - x.puan);
  if (l[0].puan < 0.05) return null;
  // İnsan gibi: en iyi soruyu her zaman bulamaz.
  const havuz = l.slice(0, Math.max(1, Math.round(14 - 11 * beceri(b)))).filter((x) => x.puan > l[0].puan * 0.4);
  return havuz[Math.floor(b.rastgele() * havuz.length)].o;
}

function sira(g, b) {
  const a = `${g.elNo}:${g.turNo}:${g.gunluk.length ? g.gunluk[g.gunluk.length - 1].no : 0}`;
  return kararli(b, a, () => {
    const d = dusun(g, b);
    const [bir, iki] = d.aday;
    const kalan = g.sinir - g.turNo;
    const emin = bir.p - (iki ? iki.p : 0);
    const soru = soruSec(d, b);
    const yeter = bir.p >= 0.62 || (emin > 0.3 && bir.p > 0.45) || (kalan <= 1 && bir.p > 0.2) || (g.turNo >= 9 && bir.p > 0.33);
    if (!soru || yeter) return hamle({ tip: 'tahmin', metin: bir.kart }, 2600 + b.rastgele() * 2600);
    return hamle({ tip: 'soruYaz', metin: soru.soru }, 2400 + b.rastgele() * 2800);
  });
}

// Tahtalı: aldığı cevaplara uymayanları indirir; karşıya yalnız kalan sayı gider.
function tahtaSay(g, b) {
  if (!g.tahta || g.asama !== 'SORU' || g.kart[b.ben] !== null || !g.gunluk.some((x) => x.kim === b.ben)) return null;
  const { aday } = dusun(g, b);
  const n = aday.filter((x) => x.p > aday[0].p * 0.2).length;
  return n < g.ayakta[b.ben] ? hamle({ tip: 'tahtaSay', elNo: g.elNo, n }, 900) : null;
}

const sonTahmin = (g, b) => kararli(b, `son:${g.elNo}`, () => {
  const [bir] = dusun(g, b).aday;
  return { metin: bir.p > 0.08 ? bir.kart : '', ms: Math.round(3500 + b.rastgele() * 3500) };
});

const cevapSuresi = (metin) => 1300 + Math.min(1700, metin.length * 28);

function kartlariYaz(g, b) {
  if (g.asama !== 'EL_SONU') return;
  const c = b.bellek.cikan ||= [];
  g.kart.forEach((k) => { if (k && !c.includes(k)) c.push(k); });
}

function duello(g, b) {
  const o = 1 - b.ben;
  if (g.eliGec && g.eliGec[o] && !g.eliGec[b.ben] && (g.asama === 'SORU' || g.asama === 'SON_TAHMIN')) return hamle({ tip: 'eliGec', deger: true }, 1200);
  switch (g.asama) {
    case 'KART_KONTROL':
    case 'EL_SONU':
      return g.hazir[b.ben] ? null : hamle({ tip: 'hazir', deger: true }, g.asama === 'EL_SONU' ? 2500 : 1800);
    case 'SORU':
      if (g.sira === b.ben) return g.bekleyenSoru ? null : sira(g, b);
      // Yalnız yazılı soruya cevap verir; sesli soruyu duyamaz.
      return g.bekleyenSoru ? hamle({ tip: 'cevap', deger: yanit(g.mod.id, g.bekleyenSoru, g.kart[o]) }, cevapSuresi(g.bekleyenSoru)) : null;
    case 'BEKLEYIS':
      return g.tahmin.kararGerek ? hamle({ tip: 'karar', dogru: tahminDogru(g.mod.id, g.tahmin.metin, g.kart[g.tahmin.kim]) }, 1500) : null;
    case 'SON_TAHMIN': {
      if (g.sira !== b.ben) return null;
      const s = sonTahmin(g, b);
      return hamle(s.metin ? { tip: 'tahmin', metin: s.metin } : { tip: 'tahminYok' }, s.ms);
    }
    default:
      return null;
  }
}

function masa(g, b) {
  switch (g.asama) {
    case 'KART_KONTROL':
    case 'EL_SONU':
      return g.hazir[b.ben] ? null : hamle({ tip: 'hazir', deger: true }, 1500 + b.ben * 350);
    case 'SORU':
      if (g.sira === b.ben) return g.bekleyenSoru || g.oy ? null : sira(g, b);
      if (!g.bekleyenSoru || (g.oy && g.oy.benim !== null)) return null;
      return hamle({ tip: 'oy', deger: yanit(g.mod.id, g.bekleyenSoru, g.kart[g.sira]) }, cevapSuresi(g.bekleyenSoru) + b.ben * 250);
    case 'TAHMIN_OY':
      if (g.sira === b.ben || !g.tahmin || (g.oy && g.oy.benim !== null)) return null;
      return hamle({ tip: 'oy', deger: tahminDogru(g.mod.id, g.tahmin.metin, g.kart[g.sira]) }, 1200 + b.ben * 250);
    case 'SON_TAHMIN': {
      if (!g.yazan[b.ben] || g.yazdi[b.ben]) return null;
      const s = sonTahmin(g, b);
      return hamle({ tip: 'sonTahmin', metin: s.metin }, s.ms);
    }
    case 'SON_OY': {
      const x = g.sonlar.find((y) => y.benim === null);
      return x ? hamle({ tip: 'sonOy', hedef: x.o, deger: tahminDogru(g.mod.id, x.metin, g.kart[x.o]) }, 900) : null;
    }
    default:
      return null;
  }
}

// Hızlı Anlat'ta bütün kartların ipuçları tek listede durur.
let hizliBilgi = null;
function hizliListe(veri) {
  if (!hizliBilgi) {
    hizliBilgi = [];
    const cag = cagrisim();
    for (const m of veri.benKimim.modlar) {
      const x = bolum(m.id);
      if (x) for (const kart of x.kart) hizliBilgi.push({ hedef: kart, grup: m.id, ipucu: x.ipucu.get(kart), cag: cag.get(kart) || '', yasak: [] });
    }
  }
  return hizliBilgi;
}

export default function bot(g, b) {
  if (g.bitti) return null;
  if (g.tur === 'hizli') {
    const mod = b.veri.benKimim.modlar.find((m) => g.bilgi && `${m.emoji} ${m.ad}` === g.bilgi.mod);
    const liste = hizliListe(b.veri);
    return hizliBot(g, b, mod && !mod.kaynak ? liste.filter((x) => x.grup === mod.id) : liste);
  }
  kartlariYaz(g, b);
  return tahtaSay(g, b) ?? (g.tur === 'masa' ? masa(g, b) : duello(g, b));
}
