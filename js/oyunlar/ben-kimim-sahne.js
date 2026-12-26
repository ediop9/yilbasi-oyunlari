// Ben Kimim: Düello ve Masa'nın ortak sahnesi. Karakterlerin oturduğu masa bir kez kurulur, altındaki panel yenilenir.
// Yalnız görünümde (g) olanı çizer; kendi kartın görünüme girene kadar burada da yoktur.
import * as sahne from '../cekirdek/sahne.js';
import { masaKur as sahneMasasi } from '../cekirdek/masa.js';
import { bekleyisSahne, damga, dugme, oge, resim, tazele, TITRE } from './ortak-anlatma.js';

const KARAKTER_ADI = ['Uzun saçlı, kırmızı kazaklı', 'Sakallı, kırmızı bereli', 'Kızıl saçlı, parti şapkalı', 'Mavi ceketli, papyonlu',
  'Kıvırcık saçlı, altın atkılı', 'Sarı saçlı, yeşil kazaklı', 'Topuzlu, kulaklıklı', 'Bıyıklı, kasketli'];
const TEPKI = { evet: 'evet', hayir: 'hayir', bilmiyorum: 'bilmem' };
const BALON_MS = 3500, YAZIYOR_MS = 2600, SONUC_MS = 1700;

let s = null; // { kutu, yer, alan, masa, soz, konduEl, acik, bekliyor, saatler, son }

const sonra = (ms, is) => {
  const bu = s;
  const no = setTimeout(() => { bu.saatler.delete(no); if (s === bu) is(); }, ms);
  s.saatler.add(no);
  return no;
};
const iptal = (no) => { clearTimeout(no); s.saatler.delete(no); };

const isikta = (g) => (g.asama === 'SORU' || g.tahmin || (g.asama === 'SON_TAHMIN' && !g.yazan) ? g.sira : null);

// Masayı görünüme eşitler, alttaki paneli gerekiyorsa yeniden kurar. kur(kap) paneli doldurur.
// ust: masanın üstünde duracak öğe (Tahtalı'da raf); yan: masanın yanındaki öğe. Varsa masa sade hâlinde kalır.
export function sahneCiz(kok, g, api, { rozet, imza, kur, ciz, ust = null, yan = null }) {
  const veri = {
    oyuncular: g.aktif.flatMap((a, i) => (a ? [{
      koltuk: i, ad: api.adlar[i], karakter: g.karakter[i], bagli: api.bagli[i] !== false, kart: i === api.ben ? null : g.kart[i], rozet: rozet(i)
    }] : [])),
    ben: api.ben, sira: isikta(g), ...(ust ? { boy: 500 } : {})
  };
  if (!s) {
    const yer = oge('div', 'bk-sahne-yer');
    const alan = oge('div', 'bk-sahne-alan');
    s = { yer, alan, kutu: oge('div', 'bk-sahne', yer, alan), masa: null, soz: null, sozSaati: 0, konduEl: null, acik: null, bekliyor: false, saatler: new Set(), yazan: new Map() };
  }
  if (ust && !s.kutu.contains(ust)) { s.kutu.prepend(ust); s.yer.append(yan); s.kutu.classList.add('bt-sahne'); }
  if (s.kutu.parentNode !== kok || kok.childNodes.length !== 1) kok.replaceChildren(s.kutu);
  s.son = () => ciz(kok, g, api);
  if (s.masa) s.masa.guncelle(veri);
  else {
    const masaYeri = ust ? oge('div', 'bt-masa') : s.yer;
    if (ust) s.yer.prepend(masaYeri);
    s.masa = sahneMasasi(masaYeri, veri);
  }
  if (s.acik !== null && g.kart[api.ben] === null) { s.acik = null; s.masa.kartVer(api.ben); } // yeni el
  tazele(s.alan, imza(), kur);

  // Soru ya da tahmin balonda durur; cevaptan sonra kısa süre daha okunur.
  const metin = g.tahmin ? `Buldum: ${g.tahmin.metin}!` : g.asama === 'SORU' ? g.bekleyenSoru : null;
  const iz = metin ? `${g.sira}|${metin}` : null;
  if (iz === s.soz) return;
  s.soz = iz;
  if (iz === null) { kaldir(); return; }
  iptal(s.sozSaati);
  s.masa.konus(g.sira, metin);
  if (!g.tahmin) for (const o of digerleri(g, g.sira)) if (o !== api.ben) s.masa.dusun(o);
}

const digerleri = (g, o) => g.aktif.flatMap((a, i) => (a && i !== o ? [i] : []));

function kaldir() {
  iptal(s.sozSaati);
  s.sozSaati = sonra(BALON_MS, () => {
    s.masa.konus();
    for (let o = 0; o < 6; o++) s.masa.oy(o, null);
  });
}

export const sahneYeri = () => s && s.yer;
export const kendiKartAcik = () => (s ? s.acik : null);

export function sahneDagit(g, api) { for (const o of digerleri(g, api.ben)) s.masa.kartVer(o); }
export const sahneKartVer = (o) => s.masa.kartVer(o);
// Öteki oyuncu kartı bıraktı: kart önüne düşer, ne olduğu görünmez.
export function sahneKondu(g, api) {
  if (s.konduEl === g.elNo) return;
  s.konduEl = g.elNo;
  s.masa.kartVer(api.ben);
}

// Cevabı, soran dışındaki herkes tepkiyle verir. Oy dağılımı bilinmez; masanın ortak cevabı görünür.
export function sahneCevap(g, x) {
  const l = digerleri(g, x.o);
  if (TEPKI[x.deger]) l.forEach((o) => s.masa.oy(o, TEPKI[x.deger]));
  else l.forEach((o) => s.masa.dusun(o, false)); // "Kısmen" damgayla görünür
  if (s.soz === null) kaldir();
}

export function sahneYaziyor(o) {
  if (!s || !s.masa) return;
  iptal(s.yazan.get(o));
  s.masa.dusun(o);
  s.yazan.set(o, sonra(YAZIYOR_MS, () => s.masa.dusun(o, false)));
}

// Bekleyiş masanın üstünde yaşanır; sonuç bütün telefonlarda birlikte açılır.
export function sahneBekleyis(suruyor, g, api) { bekleyisSahne(suruyor ? s.yer : null, g, api, 'Nefesini tut…'); }

export function sahneHukum(x, api) {
  const bana = x.o === api.ben;
  const ad = api.adlar[x.o];
  if (x.dogru) sahne.dogru(s.yer, { metin: 'DOĞRU!', alt: bana ? 'Kendini buldun!' : `${ad} kendini buldu!` });
  else sahne.yanlis(s.yer, { metin: 'YANLIŞ!', alt: bana ? 'Bu sen değilsin.' : `${ad} hâlâ arıyor.` });
  sonra(700, () => { if (x.dogru) s.masa.sevin(x.o); else s.masa.uzul(x.o); });
}

// Kendi kartın görünüme girdiyse çevirir. hukum: az önce oynatılan sonuç ya da null.
export function sahneAcilis(g, api, hukum, acildi, bildi) {
  const kart = g.kart[api.ben];
  if (kart !== null && s.acik === null && !s.bekliyor) {
    const ac = () => {
      s.bekliyor = false;
      s.acik = kart;
      s.masa.kartAc(api.ben, kart);
      s.son();
    };
    if (hukum) { s.bekliyor = true; sonra(SONUC_MS, ac); } else ac();
  }
  if (acildi) {
    sonra(hukum ? SONUC_MS + 400 : 500, () => g.aktif.forEach((a, o) => {
      if (!a || (hukum && hukum.o === o)) return;
      if (bildi(o)) s.masa.sevin(o); else s.masa.uzul(o);
    }));
  }
}

// Maç başında: aynı karakteri iki kişi seçemez, seçim herkesin masasında görünür.
export function karakterSecici(g, api) {
  return oge('div', 'bk-secici', oge('div', 'oy-not', 'Karakterini seç; masada böyle görüneceksin'),
    oge('div', 'bk-karakterler', ...KARAKTER_ADI.map((ad, i) => {
      const no = i + 1;
      const kim = g.karakter.findIndex((x, o) => x === no && g.aktif[o]);
      const b = dugme('', kim === api.ben ? 'secili' : '', () => {
        api.titret(TITRE.dokun);
        api.hamle({ tip: 'karakter', no }, { kilitleme: false });
      }, kim >= 0 && kim !== api.ben);
      b.append(resim(`karakter-${no}`));
      b.setAttribute('aria-label', kim >= 0 ? `${ad} (${kim === api.ben ? 'sen' : api.adlar[kim]})` : ad);
      b.setAttribute('aria-pressed', String(kim === api.ben));
      return b;
    })));
}

export function kartDegistiBildir(bana, api) {
  if (bana) damga('Kartın değişti', '', 900);
  api.titret(TITRE.dokun);
}

export function sahneKapat() {
  if (!s) return;
  s.saatler.forEach(clearTimeout);
  s.masa?.kapat();
  s.kutu.remove();
  s = null;
}
