// Gizli Teklif (2-6 oyuncu). Kilitli kartın değeri ve gelecek ödüller açılana kadar hiçbir görünüme girmez.
import { e, dugme, pencere } from '../cekirdek/arayuz.js';
import { olayEkle, sonrakiKoltuk, orta } from '../cekirdek/ortak.js';
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';

const TUR = 9, ACILIS_SURESI = 20000, KISI_SURESI = 20000;
const kalanlar = d => d.oyunda.flatMap((o, i) => (o ? [i] : []));
const kuponListesi = (d, veri) => veri.gizliTeklif[d.tur === 'cift' ? 'kuponlar' : 'arkadasKuponlari'] ?? [];
const kuponBul = (d, id, veri) => kuponListesi(d, veri).find(k => k.id === id);

// Aynı sayılar birbirini götürür; kalan tek kartların en büyüğü alır. null: oynamayan. Kazanan yoksa null.
export function tekEnBuyuk(kartlar) {
  const tek = kartlar.filter((k, _, l) => k !== null && l.filter(x => x === k).length === 1);
  return tek.length ? kartlar.indexOf(Math.max(...tek)) : null;
}

export function birinciler(d) {
  const l = kalanlar(d);
  if (d.oyunda.length === 2) { const en = Math.max(...l.map(i => d.puan[i])); return l.filter(i => d.puan[i] === en); }
  const anahtar = i => d.puan[i] * 1e6 + d.kazanilanTur[i] * 1e3 + d.enBuyukMasa[i];
  const en = Math.max(...l.map(anahtar));
  return l.filter(i => anahtar(i) === en);
}

function bitir(d) {
  d.asama = 'bitti';
  d.bitti = { kazananlar: birinciler(d), puanlar: [...d.puan] };
  return d;
}

function yeniTur(d, ctx) {
  d.turNo++;
  d.asama = 'secim';
  d.secim = d.oyunda.map(() => null);
  d.son = null;
  d.masa.push({ puan: d.odul[d.turNo - 1], kupon: d.kuponYeri[d.turNo] ?? null });
  olayEkle(d, 'odul');
  if (d.turNo < TUR) return d;
  for (const i of kalanlar(d)) d.secim[i] = d.eller[i][0]; // son kartta seçim yok
  return ac(d, ctx);
}

function ac(d, ctx) {
  const kartlar = d.secim.map((k, i) => (d.oyunda[i] ? k : null));
  const kazanan = tekEnBuyuk(kartlar), toplam = d.masa.reduce((t, m) => t + m.puan, 0);
  const kuponlar = d.masa.filter(m => m.kupon).map(m => m.kupon);
  kartlar.forEach((k, i) => { if (k !== null) d.eller[i] = d.eller[i].filter(x => x !== k); });
  const sonTur = d.turNo === TUR;
  if (kazanan !== null) {
    d.puan[kazanan] += toplam;
    d.kazanilanTur[kazanan]++;
    d.enBuyukMasa[kazanan] = Math.max(d.enBuyukMasa[kazanan], toplam);
  }
  if (kazanan !== null || sonTur) {
    for (const id of kuponlar) d.kuponlar.push({ id, isteyen: kazanan, yapan: null, durum: 'bekliyor' });
    d.masa = [];
  }
  d.son = { kartlar, kazanan, toplam, kuponVar: kuponlar.length > 0 && (kazanan !== null || sonTur), yandi: kazanan === null && sonTur };
  d.gecmis.push({ kartlar, kazanan, toplam });
  d.asama = 'acilis';
  d.hazir = d.oyunda.map(() => false);
  d.bitis = ctx.simdi + ACILIS_SURESI;
  olayEkle(d, 'acilis', { kazanan, toplam });
  return d;
}

const adaylar = (d, isteyen) => {
  const l = kalanlar(d).filter(i => i !== isteyen), baska = l.filter(i => i !== d.sonYapan);
  return baska.length ? baska : l;
};

function ilerle(d, ctx) {
  const k = d.kuponlar.find(x => x.durum === 'bekliyor');
  if (!k) return d.turNo >= TUR ? bitir(d) : yeniTur(d, ctx);
  if (k.isteyen !== null && k.yapan === null) {
    const l = kalanlar(d).filter(i => i !== k.isteyen);
    if (l.length > 1) { d.asama = 'kuponKisi'; d.bitis = ctx.simdi + KISI_SURESI; return d; }
    k.yapan = l[0];
  }
  d.asama = 'kupon';
  olayEkle(d, 'kupon');
  return d;
}

function kisiKoy(d, k, kisi) {
  k.yapan = d.sonYapan = kisi;
  d.asama = 'kupon';
  olayEkle(d, 'kupon');
  return d;
}

const hepsiKilitli = d => kalanlar(d).every(i => d.secim[i] !== null);
const hepsiHazir = (d, ctx) => kalanlar(d).every(i => d.hazir[i] || !ctx.bagli[i]);
const suAnki = d => d.kuponlar.findIndex(k => k.durum === 'bekliyor');

function kuponYazi(k, isteyen, ctx) {
  const ad = isteyen === null ? 'kazanan' : ctx.adlar[isteyen];
  const m = k.metin.replaceAll('{isteyen}', ad);
  return { emoji: k.emoji, arama: !!k.arama, metin: isteyen === null && k.metin.startsWith('{isteyen}') ? m[0].toLocaleUpperCase('tr') + m.slice(1) : m };
}

// ---- Çizim ----
let yerel = {}, saatler = [];
const sonra = (ms, is) => saatler.push(setTimeout(is, ms));

// Kart değeri arttıkça çerçevesi bronzdan gümüşe, altına döner.
const deger = sayi => `gt-d${sayi > 6 ? 3 : sayi > 3 ? 2 : 1}`;
const kart = (sayi, sinif = '') => e('div', { sinif: `gt-kart ${deger(sayi)} ${sinif}` }, e('b', { metin: sayi }), e('span', { 'aria-hidden': 'true', metin: sayi }));

// ---- Zarf, mühür, tokmak: yalnız süs, hamleyi bekletmez ----
const ACILIS_BEKLEME = 620;                        // zarflar titrer, sonra hepsi aynı anda açılır
const azHareket = () => document.documentElement.classList.contains('hareket-az');
const cizim = (ad, sinif) => e('img', { sinif, src: `./gorsel/${ad}.svg`, alt: '', draggable: 'false' });
function suslu(kap, ad, sinif, kareler, secenek) {
  if (!kap || azHareket()) return null;
  const r = cizim(ad, sinif);
  kap.append(r);
  const a = r.animate(kareler, { fill: 'both', ...secenek });
  a.finished.then(() => r.remove(), () => {});
  return a;
}
const muhurle = yuva => {
  suslu(yuva, 'muhur', 'gt-muhur-buyuk', [{ opacity: 0, transform: 'scale(3.4) rotate(-40deg)' }, { opacity: 1, transform: 'scale(.86) rotate(6deg)', offset: .5, easing: 'ease-out' },
    { opacity: 1, transform: 'scale(1)', offset: .8 }, { opacity: 0, transform: 'scale(.7)' }], { duration: 620, easing: 'cubic-bezier(.6, 0, .9, .5)' });
  if (!azHareket()) yuva.animate([{ transform: 'none' }, { transform: 'scale(.9)' }, { transform: 'none' }], { duration: 220, delay: 290 });
};
// Kapalı zarflar kartların üstünde gerilimle titrer.
function zarflarTitrer(kartlar) {
  if (azHareket()) return 0;
  kartlar.forEach((k, i) => suslu(k, 'zarf', 'gt-zarf', Array.from({ length: 11 }, (_, n) => ({ transform: `translate(${n % 2 ? 1.6 : -1.6}px, ${n % 3 - 1}px) rotate(${(n % 2 ? 1 : -1) * n * .22}deg) scale(${1 + n * .008})` })), { duration: ACILIS_BEKLEME + 40, delay: i % 2 * 12 }));
  return ACILIS_BEKLEME;
}
// Ödül, kürsüden kazananın yerine uçar.
function odulUcur(kok, hedef) {
  const kaynak = kok.querySelector('.gt-odul') ?? kok, [x0, y0] = orta(kaynak), [x1, y1] = orta(hedef);
  suslu(document.body, 'odul-sandik', 'gt-ucan', [{ opacity: 0, transform: `translate(${x0 - 60}px, ${y0 - 58}px) scale(.5)` }, { opacity: 1, transform: `translate(${x0 - 60}px, ${y0 - 78}px) scale(1.15)`, offset: .35, easing: 'cubic-bezier(.6, 0, .8, .4)' },
    { opacity: 1, transform: `translate(${x1 - 60}px, ${y1 - 58}px) scale(.42) rotate(8deg)`, offset: .92 }, { opacity: 0, transform: `translate(${x1 - 60}px, ${y1 - 58}px) scale(.2)` }], { duration: 880 });
}
const tokmakVur = kok => suslu(kok.querySelector('.gt-odul') ?? kok.querySelector('.gt-sonuc'), 'tokmak', 'gt-tokmak', [{ opacity: 0, transform: 'rotate(58deg)' }, { opacity: 1, transform: 'rotate(64deg)', offset: .3, easing: 'cubic-bezier(.7, 0, 1, .6)' },
  { opacity: 1, transform: 'rotate(-6deg)', offset: .52 }, { opacity: 1, transform: 'rotate(10deg)', offset: .64 }, { opacity: 1, transform: 'rotate(-4deg)', offset: .74 }, { opacity: 0, transform: 'rotate(0)' }], { duration: 760 });
const bilet = (k, ek) => e('div', { sinif: 'bilet' }, e('span', { sinif: 'bilet-simge', 'aria-hidden': 'true', metin: k.emoji }), e('p', { metin: k.metin }), ek ? e('small', { metin: ek }) : null);
const yerBul = (kok, i) => kok.querySelector(`[data-koltuk="${i}"]`);

// Cüzdan yalnız bu telefonda durur.
function cuzdanEkle(g, api) {
  const l = api.kalici.al('cuzdan') ?? [];
  let yeni = false;
  for (const k of g.kuponlar) {
    const id = `${g.macNo}:${k.no}`;
    if (k.durum !== 'sonra' || l.some(x => x.id === id)) continue;
    l.push({ id, emoji: k.emoji, metin: k.metin, isteyen: k.isteyen === null ? null : api.adlar[k.isteyen], yapan: k.yapan === null ? null : api.adlar[k.yapan], tarih: Date.now(), yapildi: false });
    yeni = true;
  }
  if (yeni) api.kalici.koy('cuzdan', l.slice(-60));
}
function cuzdanAc(api) {
  const govde = e('div', { sinif: 'oda-govde oyun-gizli-teklif' });
  const kur = () => {
    const l = api.kalici.al('cuzdan') ?? [];
    govde.replaceChildren(...(l.length ? l.toReversed().map(k => {
      const b = bilet(k, `${k.yapan ? `${k.yapan} yapacak · ` : 'Birlikte · '}${new Date(k.tarih).toLocaleDateString('tr-TR')}`);
      b.classList.toggle('yapildi', k.yapildi);
      b.append(dugme(k.yapildi ? 'Yapıldı ✓' : 'Yapıldı', () => { const y = api.kalici.al('cuzdan') ?? []; const x = y.find(z => z.id === k.id); if (x) { x.yapildi = !x.yapildi; api.kalici.koy('cuzdan', y); kur(); } }, 'kucuk-dugme'));
      return b;
    }) : [e('p', { metin: 'Sonraya bırakılan kuponlar burada birikir.' })]));
  };
  kur();
  pencere('Kupon Cüzdanı', [govde]);
}
const kalanKartlar = (g, api) => pencere('Kalan kartlar', api.adlar.map((ad, i) => e('p', { metin: `${ad}: ${g.eller[i].join(' ') || 'kart kalmadı'}` })));

function koltukCiz(i, g, api) {
  const s = g.son;
  let yuva;
  if (s) yuva = s.kartlar[i] === null ? e('div', { sinif: 'gt-kart bos' })
    : kart(s.kartlar[i], s.kazanan === i ? 'kazanan' : s.kartlar.filter(x => x === s.kartlar[i]).length > 1 ? 'goturulen' : 'solgun');
  else if (i === api.ben && g.secimim !== null) yuva = kart(g.secimim, 'kilitli');
  else yuva = e('div', { sinif: 'gt-kart ' + (g.secti[i] ? 'arka' : 'bos') });
  const durum = api.ayrilan.includes(i) ? 'ayrıldı' : !api.bagli[i] ? '📵' : g.asama === 'secim' ? (g.secti[i] ? 'seçti ✓' : 'seçiyor…') : g.asama === 'acilis' && g.hazir[i] ? 'hazır ✓' : '';
  return e('button', { type: 'button', sinif: 'gt-koltuk' + (i === api.ben ? ' benim' : ''), 'data-koltuk': i, 'aria-label': `${api.adlar[i]}, ${g.puan[i]} puan. Kalan kartları göster`, tikla: () => kalanKartlar(g, api) },
    e('span', { sinif: 'gt-ad', metin: api.adlar[i] }), e('b', { sinif: 'gt-puan', metin: g.puan[i] }), yuva, e('small', { metin: durum || '\u00a0' }));
}

function sonucYazi(g, api) {
  const s = g.son, oynanan = s.kartlar.filter(k => k !== null);
  const esler = [...new Set(oynanan.filter((k, _, l) => l.filter(x => x === k).length > 1))];
  const yok = esler.length && api.adlar.length > 2 ? esler.map(k => `${oynanan.filter(x => x === k).join(' ve ')} birbirini götürdü.`).join(' ') + ' ' : '';
  if (s.kazanan === null) return `${yok || 'Eşit! '}${s.yandi ? `${s.toplam} puan yandı.` : `${s.toplam} puan masada kaldı.`}`;
  return yok + (s.kazanan === api.ben ? `${s.kartlar[api.ben]} ile ödül senin! +${s.toplam}` : `${api.adlar[s.kazanan]} ${s.kartlar[s.kazanan]} ile aldı! +${s.toplam}`);
}

function el(g, api) {
  if (yerel.turNo !== g.turNo || yerel.macNo !== g.macNo) yerel = { turNo: g.turNo, macNo: g.macNo, secili: null };
  const kutu = e('div', { sinif: 'gt-alt' });
  const kur = () => {
    kutu.replaceChildren(
      e('div', { sinif: 'gt-el' }, g.eller[api.ben].map(k => e('button', { type: 'button', sinif: `gt-kart ${deger(k)}${yerel.secili === k ? ' secili' : ''}`, 'aria-pressed': String(yerel.secili === k), 'aria-label': `Kart ${k}`,
        tikla: () => { yerel.secili = k; api.anlik({ t: 'dusun' }); kur(); } }, e('b', { metin: k }), e('span', { 'aria-hidden': 'true', metin: k })))),
      dugme(yerel.secili === null ? 'Bir kart seç' : `Kilitle: ${yerel.secili}`, () => api.hamle({ tip: 'kilitle', kart: yerel.secili }), 'dugme-ana genis', { disabled: yerel.secili === null }));
  };
  kur();
  return kutu;
}

function kuponEkrani(g, api) {
  const k = g.kupon, { ben, adlar } = api, karar = x => () => api.hamle({ tip: 'karar', karar: x });
  const ortak = k.isteyen === null, isteyen = k.isteyen === ben, yapan = k.yapan === ben;
  const arama = k.arama && g.yer === 'uzaktan' ? '📞 Arama gerekir' : null;
  if (g.asama === 'kuponKisi') return [bilet(k, arama), isteyen
    ? e('div', { sinif: 'gt-alt' }, e('p', { sinif: 'orta', metin: 'Bu görevi kim yapsın?' }), e('div', { sinif: 'satir gt-kisiler' }, g.adaylar.map(i => dugme(adlar[i], () => api.hamle({ tip: 'kisi', kisi: i }), 'dugme-ana'))))
    : e('p', { sinif: 'orta soluk nabiz', metin: `${adlar[k.isteyen]} görevi kimin yapacağını seçiyor…` })];
  const baslik = ortak ? 'Ortak kupon: bunu birlikte yapın' : yapan ? 'Bu görev senin!' : isteyen ? `${adlar[k.yapan]} senin için yapacak` : `Görev: ${adlar[k.yapan]}`;
  return [e('h2', { sinif: 'orta', metin: baslik }), bilet(k, arama), e('div', { sinif: 'gt-alt' },
    ortak || isteyen ? dugme(ortak ? 'Yaptık' : 'Yapıldı', karar('yapildi'), 'dugme-ana genis') : null,
    ortak || isteyen || yapan ? dugme('Sonraya Bırak', karar('sonra'), 'genis') : e('p', { sinif: 'orta soluk nabiz', metin: 'Gösteri zamanı!' }),
    yapan ? e('p', { sinif: 'orta soluk kucuk', metin: `Bitirince ${adlar[k.isteyen]} “Yapıldı” diyecek.` }) : null,
    yapan && g.pas[ben] > 0 ? dugme(`Pas Hakkımı Kullan (${g.pas[ben]})`, karar('pas'), 'genis') : null)];
}

export default {
  id: 'gizli-teklif', ad: 'Gizli Teklif', emoji: '🎁', ozet: 'Kartını gizle, ödülü kap, eğlenceli kuponlar kazan.',
  nasil: n => 'Herkeste 1’den 9’a kartlar var. Her turda bir ödül açılır; herkes gizlice bir kart kilitler ve kartlar aynı anda döner. '
    + (n > 2 ? 'Aynı sayılar birbirini götürür, kalan en büyük kart ödülü alır; kimse alamazsa ödül sonraki tura kalır. ' : 'Büyük kart ödülü alır, eşitlikte ödül sonraki tura kalır. ')
    + 'Her kart bir kez oynanır. Kuponlu ödülü alan, bir başkasından küçük bir görev ister.',
  uzaktan: 'tam', veri: './veri/icerik-b.json', enAz: 2, enCok: 6, sonBekle: 500,
  ayarlar: [
    { id: 'yer', ad: 'Neredesiniz?', secenekler: [{ deger: 'uzaktan', ad: 'Uzaktayız' }, { deger: 'yan-yana', ad: 'Yan yanayız' }], varsayilan: 'uzaktan' },
    { id: 'tur', ad: 'Kuponlar (Çift yalnız 2 kişide)', secenekler: [{ deger: 'arkadas', ad: 'Arkadaş' }, { deger: 'cift', ad: 'Çift' }], varsayilan: 'arkadas' },
  ],

  yeniMac(ayarlar, ctx) {
    const n = ctx.oyuncuSayisi, v = ctx.veri.gizliTeklif, bos = x => Array(n).fill(x);
    const d = {
      macNo: Math.floor(ctx.rastgele() * 1e12).toString(36), yer: ayarlar.yer === 'yan-yana' ? 'yan-yana' : 'uzaktan', tur: n === 2 && ayarlar.tur === 'cift' ? 'cift' : 'arkadas',
      turNo: 0, asama: 'secim', odul: ctx.karistir(v.oduller), kuponYeri: {}, masa: [], eller: bos(0).map(() => [...v.kartlar]), secim: bos(null),
      puan: bos(0), kazanilanTur: bos(0), enBuyukMasa: bos(0), pas: bos(v.pasHakki ?? 1), oyunda: bos(true), hazir: bos(false),
      kuponlar: [], sonYapan: null, son: null, gecmis: [], bitis: 0, olayNo: 0, olaylar: [],
    };
    const uygun = kuponListesi(d, ctx.veri).filter(k => k.yer === 'her-yerde' || k.yer === d.yer).map(k => k.id);
    const adet = Math.min(v.kuponSayisi ?? 3, 3, uygun.length);
    let gorulen = ctx.hafiza.al('gorulen:' + d.tur) ?? [], havuz = uygun.filter(id => !gorulen.includes(id));
    if (havuz.length < adet) { gorulen = []; havuz = uygun; }
    const secilen = ctx.karistir(havuz).slice(0, adet);
    ctx.hafiza.koy('gorulen:' + d.tur, [...gorulen, ...secilen]);
    secilen.forEach((id, i) => { d.kuponYeri[i * 3 + 1 + Math.floor(ctx.rastgele() * 3)] = id; });
    return yeniTur(d, ctx);
  },

  hamle(d, oyuncu, h, ctx) {
    if (!d.oyunda[oyuncu]) return null;
    if (h.tip === 'kilitle') {
      if (d.asama !== 'secim' || d.secim[oyuncu] !== null || !d.eller[oyuncu].includes(h.kart)) return null;
      d.secim[oyuncu] = h.kart;
      olayEkle(d, 'kilit', { oyuncu });
      return hepsiKilitli(d) ? ac(d, ctx) : d;
    }
    if (h.tip === 'hazir') {
      if (d.asama !== 'acilis' || d.hazir[oyuncu]) return null;
      d.hazir[oyuncu] = true;
      return hepsiHazir(d, ctx) ? ilerle(d, ctx) : d;
    }
    const k = d.kuponlar[suAnki(d)];
    if (!k) return null;
    if (h.tip === 'kisi') return d.asama === 'kuponKisi' && k.isteyen === oyuncu && adaylar(d, oyuncu).includes(h.kisi) ? kisiKoy(d, k, h.kisi) : null;
    if (h.tip !== 'karar' || d.asama !== 'kupon') return null;
    const ortak = k.isteyen === null, isteyen = k.isteyen === oyuncu, yapan = k.yapan === oyuncu;
    if (h.karar === 'yapildi' ? !(ortak || isteyen) : h.karar === 'sonra' ? !(ortak || isteyen || yapan) : !(h.karar === 'pas' && yapan && d.pas[oyuncu] > 0)) return null;
    if (h.karar === 'pas') { d.pas[oyuncu]--; olayEkle(d, 'pas'); }
    k.durum = h.karar;
    return ilerle(d, ctx);
  },

  zaman(d, ctx) {
    if (d.asama === 'acilis' && (ctx.simdi >= d.bitis || (d.hazir.some(Boolean) && hepsiHazir(d, ctx)))) return ilerle(d, ctx);
    if (d.asama === 'kuponKisi' && ctx.simdi >= d.bitis) {
      const k = d.kuponlar[suAnki(d)], l = adaylar(d, k.isteyen);
      return kisiKoy(d, k, l.find(i => !d.kuponlar.some(x => x.yapan === i)) ?? sonrakiKoltuk(k.isteyen, d.oyunda.length, i => l.includes(i)));
    }
    return null;
  },

  ayril(d, oyuncu, ctx) {
    d.oyunda[oyuncu] = false;
    d.secim[oyuncu] = null;
    if (kalanlar(d).length < 2) return bitir(d);
    let iptal = false;
    for (const k of d.kuponlar) if (k.durum === 'bekliyor' && (k.isteyen === oyuncu || k.yapan === oyuncu)) { k.durum = 'iptal'; iptal = true; }
    if (d.asama === 'secim' && hepsiKilitli(d)) return ac(d, ctx);
    if (d.asama === 'kuponKisi' || (d.asama === 'kupon' && iptal)) return ilerle(d, ctx);
    return d;
  },

  gorunum(d, oyuncu, ctx) {
    const no = suAnki(d), gorunen = (x, i) => ({ ...kuponYazi(kuponBul(d, x.id, ctx.veri), x.isteyen, ctx), no: i, isteyen: x.isteyen, yapan: x.yapan, durum: x.durum });
    const kuponda = d.asama === 'kupon' || d.asama === 'kuponKisi';
    return {
      macNo: d.macNo, yer: d.yer, turNo: d.turNo, asama: d.asama, adim: `${d.turNo}:${d.asama}${kuponda ? ':' + no : ''}`,
      siraSende: (d.asama === 'secim' && d.secim[oyuncu] === null) || (d.asama === 'kuponKisi' && d.kuponlar[no].isteyen === oyuncu),
      masa: d.masa.map(m => ({ puan: m.puan, kupon: m.kupon ? kuponYazi(kuponBul(d, m.kupon, ctx.veri), null, ctx) : null })),
      eller: d.eller, puan: d.puan, pas: d.pas, hazir: d.hazir,
      secti: d.secim.map(k => k !== null), secimim: d.secim[oyuncu], son: d.asama === 'secim' ? null : d.son,
      // Bekleyen kuponlar açılışta "kupon var" diye duyurulur; sırası gelince metni görünür.
      kuponlar: d.kuponlar.filter(k => k.durum !== 'bekliyor' && k.durum !== 'iptal').map(k => gorunen(k, d.kuponlar.indexOf(k))),
      kupon: kuponda ? gorunen(d.kuponlar[no], no) : null, adaylar: d.asama === 'kuponKisi' && d.kuponlar[no].isteyen === oyuncu ? adaylar(d, oyuncu) : [],
      gecmis: d.bitti ? d.gecmis : [], olayNo: d.olayNo, olaylar: d.olaylar, bitti: d.bitti ?? null,
    };
  },

  ciz(kok, g, api) {
    saatler.forEach(clearTimeout);
    saatler = [];
    const { ben, adlar } = api, n = adlar.length, oyunda = !api.ayrilan.includes(ben);
    cuzdanEkle(g, api);
    const cuzdan = (api.kalici.al('cuzdan') ?? []).filter(k => !k.yapildi).length;
    const koltuklar = e('div', { sinif: `gt-koltuklar gt-n${n}` }, adlar.map((_, i) => (ben + i) % n).map(i => koltukCiz(i, g, api)));
    const toplam = g.masa.reduce((t, m) => t + m.puan, 0);
    const parcalar = [];
    if (g.bitti) {
      parcalar.push(koltuklar,
        g.kuponlar.length ? e('div', { sinif: 'kart' }, e('p', { sinif: 'soluk', metin: 'Bu maçın kuponları' }), g.kuponlar.map(k => bilet(k, `${k.yapan === null ? 'Birlikte' : adlar[k.yapan]} · ${{ yapildi: 'yapıldı', pas: 'pas geçildi', sonra: 'cüzdanda' }[k.durum]}`))) : null,
        e('div', { sinif: 'kart gt-gecmis' }, g.gecmis.map((t, i) => e('p', { metin: `${i + 1}. tur, ${t.toplam} puan: ${t.kartlar.flatMap((k, j) => (k === null ? [] : [`${adlar[j]}\u00a0${k}`])).join('\u00a0· ')}. ${t.kazanan === null ? 'Kimse alamadı.' : `${adlar[t.kazanan]} aldı.`}` }))));
    } else {
      parcalar.push(e('div', { sinif: 'gt-ust' }, e('span', { sinif: 'rozet', metin: `Tur ${g.turNo}/${TUR}` }),
        e('button', { type: 'button', sinif: 'rozet gt-cuzdan', metin: `🎫 Cüzdan${cuzdan ? ` (${cuzdan})` : ''}`, tikla: () => cuzdanAc(api) })), koltuklar);
      if (g.asama === 'secim' || (g.asama === 'acilis' && g.masa.length)) {
        parcalar.push(e('div', { sinif: 'gt-odul' }, e('div', { sinif: 'gt-kutular' }, g.masa.map(m => e('div', { sinif: 'gt-kutu', 'aria-label': `${m.puan} puanlık ödül` }, e('b', { metin: m.puan })))),
          e('p', { sinif: 'gt-odul-yazi', metin: g.masa.length > 1 ? `Masada birikti: ${toplam} puan` : 'Bu turun ödülü' })));
        parcalar.push(...g.masa.filter(m => m.kupon).map(m => bilet(m.kupon, 'Bu ödülle bir kupon var')));
      }
      if (g.asama === 'secim') parcalar.push(!oyunda ? null : g.secimim === null ? el(g, api)
        : e('p', { sinif: 'orta soluk nabiz', metin: `Kartın kilitli. Bekleniyor: ${adlar.filter((_, i) => !g.secti[i] && !api.ayrilan.includes(i)).join(', ')}` }));
      else if (g.asama === 'acilis') parcalar.push(
        e('div', { sinif: 'gt-sonuc' + (g.son.kazanan === ben ? ' benim' : '') }, g.turNo === TUR ? e('p', { sinif: 'rozet', metin: 'Son kartlar!' }) : null, e('p', { metin: sonucYazi(g, api) }), g.son.kuponVar ? e('p', { sinif: 'rozet', metin: '🎫 Kupon kazanıldı!' }) : null),
        g.hazir[ben] ? e('p', { sinif: 'orta soluk nabiz', metin: `Bekleniyor: ${adlar.filter((_, i) => !g.hazir[i] && !api.ayrilan.includes(i)).join(', ')}` }) : dugme('Devam', () => api.hamle({ tip: 'hazir' }), 'dugme-ana genis'));
      else parcalar.push(...kuponEkrani(g, api));
    }
    kok.replaceChildren(...parcalar.filter(Boolean));

    for (const o of api.yeniOlaylar(g.olaylar)) {
      if (o.ad === 'odul') kok.querySelector('.gt-kutu:last-child')?.classList.add('indi');
      else if (o.ad === 'kilit' && !g.son) {
        const yuva = yerBul(kok, o.oyuncu)?.querySelector('.gt-kart');
        if (yuva && o.oyuncu === ben) { muhurle(yuva); cal('damga', { gec: 230, guc: 0.6 }); api.titret([20, 230, 45]); } else if (yuva) sahne.kartDustu(yuva, { titresim: false });
      } else if (o.ad === 'acilis' && g.son) {
        const kartlar = [...koltuklar.querySelectorAll('.gt-kart:not(.bos)')], bekle = zarflarTitrer(kartlar);
        const alan = o.kazanan === null ? koltuklar : yerBul(kok, o.kazanan), puani = o.kazanan === null ? null : alan.querySelector('.gt-puan');
        kok.classList.add('gt-aciliyor');
        if (puani) puani.textContent = g.puan[o.kazanan] - o.toplam;       // yeni puan ancak tokmakla yazılır
        api.titret([12, 60, 12, 60, 12, 60, 12]);
        sonra(bekle, () => { sahne.kartlariAc(koltuklar, { kartlar }); tokmakVur(kok); if (puani) odulUcur(kok, alan); });
        sonra(bekle + 560, () => {
          if (puani) puani.textContent = g.puan[o.kazanan];
          if (o.kazanan === null) { sahne.damga(alan, { metin: 'Eşit!', ton: 'sari' }); return; }
          const yazi = alan.querySelector('.gt-puan'), [x, y] = orta(yazi);
          sahne.puan(yazi, { metin: `+${o.toplam}`, titresim: false });
          api.efekt.parcacik(x, y, { adet: 25, renk: '#ffcf5c', sekil: 'yildiz', boy: 6 });
          if (o.kazanan === ben) api.titret(sahne.TITRESIM.odul);
        });
      } else if (o.ad === 'kupon' && g.asama === 'kupon') {
        const b = kok.querySelector('.bilet');
        if (b) { b.classList.add('acilir'); const [x, y] = orta(b); api.efekt.parcacik(x, y, { adet: 12, renk: '#ffcf5c', sekil: 'yildiz', boy: 8 }); api.titret(sahne.TITRESIM.odul); }
      } else if (o.ad === 'pas') sahne.damga(koltuklar, { metin: 'Pas!', ton: 'sari' });
    }
  },

  anlik(kok, oyuncu, olay, api) {
    const y = yerBul(kok, oyuncu);
    if (olay.t === 'dusun' && y && !kok.classList.contains('gt-aciliyor')) sahne.rakipHareketi(y, { tur: 'dusunuyor', ad: api.adlar[oyuncu], titresim: false });
  },
  kapat() { saatler.forEach(clearTimeout); saatler = []; yerel = {}; },
};
