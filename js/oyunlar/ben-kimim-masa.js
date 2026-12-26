// Ben Kimim: iki türün paylaştığı kart yardımcıları ve 3-6 kişilik "Masa" türü.
import { cal } from '../cekirdek/ses.js';
import * as sahne from '../cekirdek/sahne.js';
import {
  beklenen, bekleyisKart, damga, dizi, dugme, durtDugme, enCoklar, etkinler, girsin, hamleDugme, havuzdan, hazirDugme,
  hazirKoy, hazirSil, hazirTamam, imzala, kopya, kucukSayac, kucukSayacDur, kucukSayacYeri, kullanildi, norm, oge, olayEkle,
  pul, resim, sonrakiKoltuk, tekKalan, temizMetin, TITRE, yaziForm
} from './ortak-anlatma.js';
import {
  karakterSecici, kartDegistiBildir, kendiKartAcik, sahneAcilis, sahneBekleyis, sahneCevap, sahneCiz, sahneDagit, sahneHukum, sahneKapat, sahneKartVer, sahneKondu
} from './ben-kimim-sahne.js';
import { rafCiz, rafKapat, rafSahnesi, tahtaDagit, tahtaSay, tahtaTahmin } from './ben-kimim-tahta.js';
import { botMu } from './anlatma-yazili.js';
// ---------------------------------------------------------------- kartlar

const SEVIYE = { kolay: ['kolay'], normal: ['kolay', 'orta'], zor: ['orta', 'zor'] };
export const CEVAP = { evet: ['Evet', '✔'], hayir: ['Hayır', '✖'], kismen: ['Kısmen', '≈'], bilmiyorum: ['Bilmiyorum', '?'] };

export const modBul = (ctx, id) => ctx.veri.benKimim.modlar.find((m) => m.id === id);
export const tumKartlar = (m) => [...m.kartlar.kolay, ...m.kartlar.orta, ...m.kartlar.zor];

// Ünlüler seçilince yerli ya da yabancı diye daraltılır.
const YABANCI = new Set('Lionel Messi|Albert Einstein|Leonardo da Vinci|William Shakespeare|Leonardo DiCaprio|Tom Hanks|Adele|Beyoncé|Roger Federer|Pelé|Elvis Presley|Freddie Mercury|Emma Watson|Neil Armstrong|Marie Curie|Nikola Tesla|Isaac Newton|Wolfgang Amadeus Mozart|Vincent van Gogh|Frida Kahlo|Audrey Hepburn|Usain Bolt|Rafael Nadal|Jules Verne|Ludwig van Beethoven|Galileo Galilei|Serena Williams|Thomas Edison'.split('|'));
const unluSecili = (id, unlu) => id === 'unluler' && (unlu === 'yerli' || unlu === 'yabanci');
export const unluSuz = (id, l, unlu) => (unluSecili(id, unlu) ? l.filter((k) => YABANCI.has(k) === (unlu === 'yabanci')) : l);

// Karışık'ta "ask" modunun ağırlığı 1, ötekilerin 2.
export function agirlikliSec(ctx, idler) {
  const a = idler.map((x) => (x === 'ask' ? 1 : 2));
  let r = ctx.rastgele() * a.reduce((x, y) => x + y, 0);
  return idler.find((_, i) => { r -= a[i]; return r < 0; }) || idler[idler.length - 1];
}

export function kartCek(d, ctx) {
  const m = modBul(ctx, d.mod);
  const kart = havuzdan(ctx, m.id, unluSuz(m.id, m.kartlar[d.zorluk], d.ayar.unlu), d.gorulen)[0];
  if (kart === undefined) return null;
  d.gorulen.push(kart);
  kullanildi(ctx, m.id, tumKartlar(m), kart);
  return kart;
}

// Yeni elin modunu, zorluğunu ve kartlarını seçer; kart yetmiyorsa false.
export function kartDagit(d, ctx) {
  const secilen = modBul(ctx, d.ayar.mod);
  const kalan = (m, z) => unluSuz(m.id, m.kartlar[z], d.ayar.unlu).filter((k) => !d.gorulen.includes(k)).length;
  const yeten = (m, l) => l.filter((z) => kalan(m, z) >= etkinler(d).length);
  // Daraltılmış ünlülerde seçilen seviye yetmezse öteki seviyelere geçilir.
  const uygunZ = (m) => { const l = yeten(m, SEVIYE[d.ayar.seviye]); return l.length || !unluSecili(m.id, d.ayar.unlu) ? l : yeten(m, SEVIYE.normal.concat('zor')); };
  let aday = (secilen.kaynak || [secilen.id]).filter((x) => uygunZ(modBul(ctx, x)).length && !(secilen.kaynak && x === 'ask' && d.askCikti));
  if (aday.length > 1) aday = aday.filter((x) => x !== d.mod);
  if (!aday.length) return false;
  d.mod = agirlikliSec(ctx, aday);
  if (d.mod === 'ask') d.askCikti = true;
  const m = modBul(ctx, d.mod);
  const zorluklar = uygunZ(m);
  let r = ctx.rastgele() * zorluklar.reduce((t, z) => t + kalan(m, z), 0);
  d.zorluk = zorluklar.find((z) => { r -= kalan(m, z); return r < 0; }) || zorluklar[0];
  d.kart = d.aktif.map((a) => (a ? kartCek(d, ctx) : null));
  return true;
}

export const modGorunum = (ctx, id, unlu) => {
  const m = modBul(ctx, id);
  const g = { id: m.id, ad: m.ad, emoji: m.emoji, baslik: m.soruBasligi, ornekler: m.ornekSorular };
  if (!unluSecili(id, unlu)) return g;
  return { ...g, unlu, ad: unlu === 'yerli' ? 'Yerli Ünlüler' : 'Yabancı Ünlüler', ornekler: g.ornekler.filter((x) => x !== 'Türk müyüm?') };
};

const GUNLUK = 80;
export function kayit(d, satir) {
  d.gunlukNo = (d.gunlukNo || 0) + 1;
  d.gunluk = [...d.gunluk, { no: d.gunlukNo, ...satir }].slice(-GUNLUK);
}

export function ipucuYaz(kart) {
  let ilk = true;
  return kart.split(' ').map((kelime) => Array.from(kelime).map((h) => {
    if (!/[\p{L}\p{N}]/u.test(h)) return h;
    if (ilk) { ilk = false; return h.toLocaleUpperCase('tr'); }
    return '_';
  }).join(' ')).join('   ');
}

// ---------------------------------------------------------------- ortak ekran parçaları

export const modYazi = (g) => oge('div', 'oy-not bk-mod', resim(`mod-${g.mod.id}`), g.mod.ad);

// Masanın altındaki tek satırlık bilgi: mod ve el.
export const elSatiri = (g, yazi) => oge('div', 'bk-el', modYazi(g), oge('b', '', yazi));
export const kendiSoru = (g) => oge('div', 'bk-kendim', oge('b', '', g.mod.baslik), g.ipucu ? oge('div', 'bk-ipucu-metin', g.ipucu) : null);
// kim: notları gösterilen oyuncu; sec(o) sekmeyi değiştirir.
export function notlar(g, api, kim, sec) {
  const s = g.gunluk.filter((x) => x.kim === kim).reverse();
  const l = g.kart.flatMap((_, i) => (i !== api.ben && g.aktif[i] ? [i] : []));
  const sekmeD = (o, ad) => dugme(ad, kim === o ? 'secili' : '', () => sec(o));
  return oge('div', 'bk-notlar kart',
    oge('div', 'oy-sec bk-sekme', sekmeD(api.ben, 'Benim ipuçlarım'), ...l.map((o) => sekmeD(o, api.adlar[o]))),
    ...(s.length ? s.map((x) => {
      const [ad, im] = x.tur === 'soru' ? CEVAP[x.cevap] : x.tur === 'ipucu' ? ['İpucu', '💡'] : x.cevap === 'dogru' ? ['Doğru', '✔'] : ['Yanlış', '✖'];
      const metin = x.tur === 'soru' ? x.metin || '(sesli soru)' : x.tur === 'tahmin' ? `Tahmin: ${x.metin}` : x.metin;
      return oge('div', `bk-not bk-${x.cevap || 'ipucu'}`, oge('span', '', metin), oge('b', '', `${im} ${ad}`));
    }) : [oge('div', 'oy-not', 'Henüz not yok.')]));
}

export const tahminFormu = (api, ek) => yaziForm(api, {
  yer: 'Ben kimim? Tahminini yaz', enCok: 60, ad: 'tahmin', yazi: 'Ben buyum!', hamle: (metin) => ({ tip: 'tahmin', metin }), ek
});

// Karşıda bot varsa soru anlama bölümü yüklenir; yalnız soru metnine bakar, karttan ipucu vermez.
let anlama = null;
let oneriKaydir = 0;
function anlamaAl(bitti) {
  if (anlama && anlama.coz) return anlama;
  anlama ??= import('./botlar/ben-kimim-anla.js').then((m) => { anlama = m; }, () => { anlama = null; });
  anlama.then?.(bitti);
  return null;
}

export function soruFormu(g, api) {
  const botVar = api.adlar.some((ad, o) => o !== api.ben && (!g.aktif || g.aktif[o]) && botMu(ad));
  const f = yaziForm(api, { yer: `${g.mod.baslik} Sor ya da yaz`, enCok: 120, enAz: 2, ad: 'soru', yazi: 'Sor', sinif: '', hamle: (metin) => ({ tip: 'soruYaz', metin }) });
  f.classList.add('bk-soru-form');
  const oneri = oge('div', 'bk-oneri');
  const not = botVar ? oge('div', 'oy-not bk-botnot') : null;
  const notYaz = () => {
    if (!not) return;
    const m = anlama && anlama.coz ? anlama : null;
    const metin = f.giris.value.trim();
    not.textContent = !m || metin.length < 4 ? 'Bot sesini duyamaz, sorunu yaz.' : m.anlar(g.mod.id, metin) ? '🤖 Bu soruyu anlıyorum ✔' : '🤖 Bunu anlamadım, “Bilmiyorum” derim. Başka türlü sor.';
  };
  const oneriKur = () => {
    const m = botVar ? anlamaAl(() => { if (anlama) { oneriKur(); notYaz(); } }) : null;
    const ek = m ? m.oneriler(g.mod.id).filter((o) => !g.mod.ornekler.includes(o)) : [];
    const sorulan = m ? g.gunluk.filter((x) => x.kim === api.ben && x.tur === 'soru' && x.metin).map((x) => m.coz(g.mod.id, x.metin)?.id) : [];
    const l = [...g.mod.ornekler, ...ek].filter((o) => !m || (m.oneriOlur(g.mod.id, o) && !sorulan.includes(m.coz(g.mod.id, o).id)));
    const adet = botVar ? 5 : l.length;
    const bas = l.length ? oneriKaydir % l.length : 0;
    oneri.replaceChildren(...[...l.slice(bas), ...l.slice(0, bas)].slice(0, adet).map((o) => dugme(o, '', () => {
      f.giris.value = o;
      api.ozel.koy('taslak:soru', o);
      notYaz();
    })), ek.length ? dugme('Başka öneri ↻', '', () => { oneriKaydir = bas + adet; oneriKur(); oneri.scrollLeft = 0; }) : '');
  };
  f.giris.addEventListener('input', notYaz);
  oneriKur();
  notYaz();
  return [f, not ?? '', oneri];
}

// ---------------------------------------------------------------- Masa kuralları

const AYAR = {
  kontrolMs: 20000, siraMs: 45000, oyMs: 8000, bekleyisMs: 2500, kararMs: 1200, sonTahminMs: 30000, sonOyMs: 15000, degisim: 2,
  sinir: { 3: 12, 4: 10, 5: 9, 6: 8 }, ipucuTuru: { 3: 5, 4: 4, 5: 4, 6: 4 }, el: { 3: 2, 4: 2, 5: 1, 6: 1 }
};

const kisiSay = (d) => d.aktif.length;
const ariyor = (d, o) => d.aktif[o] && d.bulduTur[o] === null;

export function masaYeni(ayar, ctx, tahtali = false) {
  const n = ctx.oyuncuSayisi;
  const d = {
    tur: 'masa', tahtali, adim: 0, ayar, mod: null, askCikti: false, elNo: 1, elSayisi: ayar.hedef || AYAR.el[n], aktif: dizi(n, true),
    baslayan: ctx.baslayan % n, puan: dizi(n, 0), gorulen: [], hazir: [], hazirAn: null, bitis: null, olaylar: [], olayNo: 0, bitti: null
  };
  elKur(d, ctx);
  return d;
}

function elKur(d, ctx) {
  if (!(d.tahtali ? tahtaDagit(d, ctx) : kartDagit(d, ctx))) return false;
  const n = kisiSay(d);
  Object.assign(d, {
    asama: 'KART_KONTROL', bitis: ctx.simdi + AYAR.kontrolMs, elKisi: etkinler(d).length, sira: d.baslayan, turNo: 1, turdaOynayan: dizi(n, false),
    degisim: dizi(n, 0), surum: dizi(n, 0), ipucu: dizi(n, null), bulduTur: dizi(n, null), sonBuldu: dizi(n, false), elPuan: dizi(n, 0),
    bekleyenSoru: null, oylama: null, tahmin: null, sonTahmin: dizi(n, null), sonOylar: dizi(n, () => dizi(n, null)), gunluk: [], adim: d.adim + 1
  });
  hazirSil(d);
  olayEkle(d, 'dagit', {});
  return true;
}

function siraAc(d, ctx) {
  Object.assign(d, { asama: 'SORU', bitis: ctx.simdi + AYAR.siraMs, bekleyenSoru: null, oylama: null, tahmin: null, adim: d.adim + 1 });
}

// Turda henüz oynamamış, kendini arayan sıradaki koltuk; yoksa null.
function siradaki(d, bas) {
  const n = kisiSay(d);
  for (let i = 0; i < n; i++) if (ariyor(d, (bas + i) % n) && !d.turdaOynayan[(bas + i) % n]) return (bas + i) % n;
  return null;
}

function siraBitti(d, ctx) {
  d.turdaOynayan[d.sira] = true;
  let k = siradaki(d, d.sira + 1);
  if (k === null) {
    // Tur tamam: el bitti mi?
    const arayan = etkinler(d).filter((o) => ariyor(d, o));
    if (!arayan.length) { elSonu(d); return; }
    if (arayan.length === 1 || d.turNo >= AYAR.sinir[kisiSay(d)]) { sonTahminAc(d, ctx); return; }
    d.turNo += 1;
    d.turdaOynayan = dizi(kisiSay(d), false);
    k = siradaki(d, d.baslayan);
  }
  d.sira = k;
  siraAc(d, ctx);
  olayEkle(d, 'sira', { o: k });
}

function sonTahminAc(d, ctx) {
  Object.assign(d, { asama: 'SON_TAHMIN', bitis: ctx.simdi + AYAR.sonTahminMs, bekleyenSoru: null, oylama: null, tahmin: null, adim: d.adim + 1 });
  olayEkle(d, 'sonHak', {});
}

function elSonu(d) {
  d.asama = 'EL_SONU';
  d.bitis = null;
  d.tahmin = null;
  d.adim += 1;
  hazirSil(d);
  // Aynı turda bulanlar aynı puanı alır; son tahminde bilen 1 alır.
  d.elPuan = d.bulduTur.map((t, o) => (t !== null ? d.elKisi - d.bulduTur.filter((x) => x !== null && x < t).length : d.sonBuldu[o] ? 1 : 0));
  d.puan = d.puan.map((p, o) => p + d.elPuan[o]);
  olayEkle(d, 'acilis', {});
}

function macSonu(d) {
  const l = etkinler(d);
  d.asama = 'MAC_SONU';
  d.bitis = null;
  d.tahmin = null;
  d.oylama = null;
  d.adim += 1;
  d.bitti = l.length < 2 ? tekKalan(d, d.puan.slice()) : { kazananlar: enCoklar(d.puan, l), puanlar: d.puan.slice() };
}

// Oylama sonucu; henüz belli değilse undefined. "Bilmiyorum" çekimserdir.
export function oyBak(d, ctx) {
  const { oylar, ilk } = d.oylama;
  const secmen = beklenen(d, ctx).filter((i) => i !== d.sira);
  const verilen = oylar.filter((x, i) => x !== null && d.aktif[i]);
  if (!secmen.length || !verilen.length) return undefined;
  const say = new Map();
  for (const x of verilen) if (x !== 'bilmiyorum') say.set(x, (say.get(x) || 0) + 1);
  const cekimser = verilen.length - [...say.values()].reduce((a, b) => a + b, 0);
  const esik = Math.floor((secmen.length - cekimser) / 2) + 1;
  for (const [x, k] of say) if (k >= esik) return x;
  if (!secmen.every((i) => oylar[i] !== null) && ctx.simdi < ilk + AYAR.oyMs) return undefined;
  if (!say.size) return 'bilmiyorum';
  const ust = Math.max(...say.values());
  const l = [...say].filter(([, k]) => k === ust);
  return l.length === 1 ? l[0][0] : d.oylama.tur === 'cevap' ? 'kismen' : true;
}

function cevapla(d, ctx, deger) {
  kayit(d, { kim: d.sira, tur: 'soru', metin: d.bekleyenSoru, cevap: deger });
  olayEkle(d, 'cevap', { o: d.sira, deger });
  if (deger === 'bilmiyorum') siraAc(d, ctx); // aynı kişi yeniden sorar
  else siraBitti(d, ctx);
}

// Tahminde bekleyiş hep tahmin anından sayılır; oylamadan gelindiyse adım değişmez ki tahmin eden farkı görmesin.
function bekle(d, ctx, dogru) {
  const oydan = d.asama === 'TAHMIN_OY';
  const bitis = !d.tahmin ? ctx.simdi + AYAR.bekleyisMs : oydan ? Math.max(d.tahmin.enAz, ctx.simdi + AYAR.kararMs) : d.tahmin.enAz;
  Object.assign(d, { asama: 'BEKLEYIS', bitis, oylama: null, adim: d.adim + (oydan ? 0 : 1) });
  if (d.tahmin) d.tahmin.dogru = dogru;
}

function hukum(d, ctx) {
  if (!d.tahmin) { elSonu(d); return; } // son tahminler birlikte açılır
  const { metin, dogru } = d.tahmin;
  const o = d.sira;
  kayit(d, { kim: o, tur: 'tahmin', metin, cevap: dogru ? 'dogru' : 'yanlis' });
  olayEkle(d, 'hukum', { o, dogru });
  if (dogru) d.bulduTur[o] = d.turNo;
  siraBitti(d, ctx);
}

const birebir = (d, o) => !!d.sonTahmin[o] && norm(d.sonTahmin[o]) === norm(d.kart[o]);

// Birebir doğru tahmin de oylanır: oylama hiç açılmasaydı yazan sonucu önceden anlardı.
function sonOyTamam(d, ctx) {
  const l = beklenen(d, ctx);
  return etkinler(d).every((o) => !d.sonTahmin[o] || l.every((x) => x === o || d.sonOylar[o][x] !== null));
}

function sonOySay(d, ctx) {
  for (const o of etkinler(d)) {
    if (!d.sonTahmin[o]) continue;
    const oy = d.sonOylar[o].filter((x, i) => x !== null && d.aktif[i] && i !== o);
    const evet = oy.filter(Boolean).length;
    d.sonBuldu[o] = birebir(d, o) || (oy.length > 0 && evet * 2 >= oy.length);
  }
  bekle(d, ctx);
}

// Süre ya da sayım tamamsa bir adım ilerletir.
function ilerlet(d, ctx) {
  const doldu = d.bitis !== null && ctx.simdi >= d.bitis;
  switch (d.asama) {
    case 'KART_KONTROL':
      if (!doldu && !hazirTamam(d, ctx)) return false;
      if (!d.aktif[d.sira]) d.sira = sonrakiKoltuk(d, d.sira);
      siraAc(d, ctx);
      olayEkle(d, 'sira', { o: d.sira });
      return true;
    case 'SORU': {
      if (d.oylama) {
        const s = oyBak(d, ctx);
        if (s === undefined) return false;
        cevapla(d, ctx, s);
        return true;
      }
      if (!doldu) return false;
      olayEkle(d, 'sureDoldu', { o: d.sira });
      siraBitti(d, ctx);
      return true;
    }
    case 'TAHMIN_OY': {
      const s = oyBak(d, ctx);
      if (s === undefined) return false;
      bekle(d, ctx, s);
      return true;
    }
    case 'BEKLEYIS':
      if (!doldu) return false;
      hukum(d, ctx);
      return true;
    case 'SON_TAHMIN':
      if (!doldu && !beklenen(d, ctx).every((o) => !ariyor(d, o) || d.sonTahmin[o] !== null)) return false;
      if (d.tahtali) { sonOySay(d, ctx); return true; } // raftan seçildi: yazım farkı olmaz, oylanmaz
      Object.assign(d, { asama: 'SON_OY', bitis: ctx.simdi + AYAR.sonOyMs, adim: d.adim + 1 });
      if (sonOyTamam(d, ctx)) sonOySay(d, ctx);
      return true;
    case 'SON_OY':
      if (!doldu && !sonOyTamam(d, ctx)) return false;
      sonOySay(d, ctx);
      return true;
    case 'EL_SONU':
      if (!hazirTamam(d, ctx)) return false;
      if (d.elNo >= d.elSayisi) { macSonu(d); return true; }
      d.baslayan = sonrakiKoltuk(d, d.baslayan);
      if (elKur(d, ctx)) d.elNo += 1; else macSonu(d); // kartlar bitti
      return true;
    default:
      return false;
  }
}

export function masaHamle(eski, o, h, ctx) {
  if (!eski.aktif[o]) return null;
  const d = kopya(eski);
  const sirada = d.sira === o;
  const bitir = () => { ilerlet(d, ctx); return d; };
  if (h.tip === 'tahtaSay') return tahtaSay(d, o, h);
  if (h.tip === 'hazir' || h.tip === 'hemenGec') {
    if ((d.asama !== 'KART_KONTROL' && d.asama !== 'EL_SONU') || !hazirKoy(d, o, h, ctx)) return null;
    if (h.tip === 'hazir' && d.asama === 'KART_KONTROL') olayEkle(d, 'kartKondu', { o });
    return bitir();
  }
  switch (`${d.asama}:${h.tip}`) {
    case 'KART_KONTROL:kartDegistir': {
      // Sürüm denetimi: iki kişi aynı karta aynı anda basarsa tek değişim harcanır.
      if (d.tahtali || !Number.isInteger(h.hedef) || h.hedef === o || !d.aktif[h.hedef] || h.surum !== d.surum[h.hedef] || d.degisim[h.hedef] >= AYAR.degisim) return null;
      const yeni = kartCek(d, ctx);
      if (yeni === null) return null;
      d.kart[h.hedef] = yeni;
      d.surum[h.hedef] += 1;
      d.degisim[h.hedef] += 1;
      olayEkle(d, 'kartDegisti', { o: h.hedef });
      return d;
    }
    case 'SORU:soruYaz': {
      const metin = temizMetin(h.metin, 2, 120);
      if (!sirada || d.oylama || !metin) return null;
      d.bekleyenSoru = metin;
      olayEkle(d, 'soru', { o });
      return d;
    }
    case 'SORU:oy':
    case 'TAHMIN_OY:oy': {
      const cevap = d.asama === 'SORU';
      if (sirada || (cevap ? !Object.hasOwn(CEVAP, String(h.deger)) : typeof h.deger !== 'boolean')) return null;
      d.oylama ??= { tur: 'cevap', oylar: dizi(kisiSay(d), null), ilk: null };
      if (d.oylama.oylar[o] === h.deger) return null;
      d.oylama.oylar[o] = h.deger;
      d.oylama.ilk ??= ctx.simdi;
      return bitir();
    }
    case 'SORU:tahmin': {
      const metin = temizMetin(h.metin, 1, 60);
      if (!sirada || d.oylama || !metin || !norm(metin) || (d.tahtali && !d.tahta.includes(metin))) return null;
      d.tahmin = { metin, dogru: null, enAz: ctx.simdi + AYAR.bekleyisMs };
      d.bekleyenSoru = null;
      olayEkle(d, 'tahmin', { o });
      if (norm(metin) === norm(d.kart[o])) { bekle(d, ctx, true); return d; }
      if (d.tahtali) { bekle(d, ctx, false); return d; }
      Object.assign(d, { asama: 'TAHMIN_OY', bitis: null, oylama: { tur: 'tahmin', oylar: dizi(kisiSay(d), null), ilk: null }, adim: d.adim + 1 });
      return d;
    }
    case 'SORU:ipucuAl':
      if (!sirada || d.oylama || d.ipucu[o] || d.turNo < AYAR.ipucuTuru[kisiSay(d)]) return null;
      d.ipucu[o] = ipucuYaz(d.kart[o]);
      kayit(d, { kim: o, tur: 'ipucu', metin: d.ipucu[o], cevap: null });
      olayEkle(d, 'ipucu', { o });
      if (kisiSay(d) === 3) siraBitti(d, ctx);
      return d;
    case 'SON_TAHMIN:sonTahmin': {
      const metin = h.metin === '' ? '' : temizMetin(h.metin, 1, 60);
      if (!ariyor(d, o) || d.sonTahmin[o] !== null || metin === null || (d.tahtali && metin && !d.tahta.includes(metin))) return null;
      d.sonTahmin[o] = metin;
      return bitir();
    }
    case 'SON_OY:sonOy':
      if (!Number.isInteger(h.hedef) || h.hedef === o || !d.sonTahmin[h.hedef] || !d.aktif[h.hedef] || typeof h.deger !== 'boolean' || d.sonOylar[h.hedef][o] === h.deger) return null;
      d.sonOylar[h.hedef][o] = h.deger;
      return bitir();
    default:
      return null;
  }
}

export function masaZaman(eski, ctx) {
  if (eski.bitti) return null;
  const d = kopya(eski);
  return ilerlet(d, ctx) ? d : null;
}

export function masaAyril(eski, o, ctx) {
  const d = kopya(eski);
  if (!d.aktif[o] || d.bitti) return d;
  d.aktif[o] = false;
  d.hazir[o] = false;
  if (d.oylama) {
    d.oylama.oylar[o] = null;
    if (d.oylama.oylar.every((x) => x === null)) { if (d.asama === 'SORU') d.oylama = null; else d.oylama.ilk = null; }
  }
  if (!d.aktif[d.baslayan]) d.baslayan = sonrakiKoltuk(d, d.baslayan);
  if (etkinler(d).length < 2) { macSonu(d); return d; }
  const kendiSirasi = d.asama === 'SORU' || d.asama === 'TAHMIN_OY' || (d.asama === 'BEKLEYIS' && d.tahmin);
  if (d.sira === o && kendiSirasi) siraBitti(d, ctx);
  else {
    // Tek oyu veren ayrıldıysa süre durmuştu; sıradakine yeniden süre verilir.
    if (d.asama === 'SORU' && !d.oylama && d.bitis <= ctx.simdi) d.bitis = ctx.simdi + AYAR.siraMs;
    ilerlet(d, ctx);
  }
  return d;
}

export function masaGorunum(d, o, ctx) {
  const acik = d.asama === 'EL_SONU' || d.asama === 'MAC_SONU';
  // Tahmin eden, masanın oylayıp oylamadığını bilmez: iki durumda da aynı aşamayı görür.
  const gizliOy = d.asama === 'TAHMIN_OY' && d.sira === o;
  const oylayan = d.oylama ? beklenen(d, ctx).filter((i) => i !== d.sira) : [];
  const g = {
    tur: 'masa', adim: d.adim, asama: gizliOy ? 'BEKLEYIS' : d.asama, elNo: d.elNo, elSayisi: d.elSayisi, aktif: d.aktif, mod: modGorunum(ctx, d.mod, d.ayar.unlu), sira: d.sira,
    siraSende: d.sira === o && d.asama === 'SORU' && !d.oylama,
    // Kendi kartın, sen bulana ya da el bitene kadar hiç gönderilmez.
    kart: d.kart.map((k, i) => (i !== o || acik || d.bulduTur[o] !== null ? k : null)),
    hazir: d.hazir, turNo: d.turNo, sinir: AYAR.sinir[kisiSay(d)], ipucu: d.ipucu[o],
    ipucuOlur: d.asama === 'SORU' && !d.ipucu[o] && d.turNo >= AYAR.ipucuTuru[kisiSay(d)], ipucuYakar: kisiSay(d) === 3,
    bekleyenSoru: d.bekleyenSoru, gunluk: d.gunluk, bildi: d.bulduTur.map((t) => t !== null), puan: d.puan,
    // Oy dağılımı kimseye gitmez, yalnız sayısı.
    oy: d.oylama && !gizliOy ? { benim: d.oylama.oylar[o], sayi: oylayan.filter((i) => d.oylama.oylar[i] !== null).length, toplam: oylayan.length } : null,
    olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti
  };
  if (d.bitis !== null && !d.oylama) g.kalanMs = Math.max(0, d.bitis - ctx.simdi);
  if (d.tahmin && d.sira === o) g.kalanMs = Math.max(0, d.tahmin.enAz - ctx.simdi);
  if (d.tahtali) Object.assign(g, { tahta: d.tahta, ayakta: d.ayakta });
  if (d.asama === 'KART_KONTROL') {
    g.surum = d.surum;
    g.degisim = d.degisim.map((x) => AYAR.degisim - x);
  }
  if (d.asama === 'SORU') {
    const oynayan = d.turdaOynayan.map((x, i) => x || i === d.sira);
    g.sonraki = siradaki({ ...d, turdaOynayan: oynayan }, d.sira + 1) ?? siradaki({ ...d, turdaOynayan: dizi(kisiSay(d), false) }, d.baslayan);
  }
  if (d.tahmin) g.tahmin = { metin: d.tahmin.metin };
  if (d.asama === 'SON_TAHMIN') {
    g.yazan = d.aktif.map((_, i) => ariyor(d, i));
    g.yazdi = d.sonTahmin.map((x) => x !== null);
  }
  if (d.asama === 'SON_OY') g.sonlar = etkinler(d).filter((i) => i !== o && d.sonTahmin[i]).map((i) => ({ o: i, metin: d.sonTahmin[i], benim: d.sonOylar[i][o] }));
  if (acik) { g.elPuan = d.elPuan; g.bulduTur = d.bulduTur; g.sonBuldu = d.sonBuldu; }
  return g;
}

// ---------------------------------------------------------------- Masa ekranı

let sekme = null;
let tahminAcik = false;
let sonAdim = null;
let sonCiz = null;
let secim = null;        // Tahtalı: tahmin için dokunulan hayvan

const otekiler = (g, api) => g.kart.flatMap((_, i) => (i !== api.ben && g.aktif[i] ? [i] : []));

const oyDugme = (g, api, yazi, sinif, deger) => dugme(yazi, `${sinif} ${g.oy && g.oy.benim === deger ? 'secili' : ''}`, () => {
  api.titret(TITRE.dokun);
  api.hamle({ tip: 'oy', deger }, { kilitleme: false });
});
const oySayisi = (g) => oge('div', 'oy-not', g.oy && g.oy.sayi ? `${g.oy.sayi}/${g.oy.toplam} oy` : 'Cevabı herkes oylar');

function soruCiz(kap, g, api, yeniden) {
  const ad = api.adlar[g.sira];
  const bende = g.sira === api.ben;
  kap.append(oge('div', `bk-sira ${bende ? 'sende' : ''}`, bende ? 'Sıra sende!' : `Sıra: ${ad}`, oge('small', '', ` · tur ${g.turNo}/${g.sinir} `), kucukSayacYeri()));
  if (g.bildi[api.ben]) kap.append(oge('div', 'oy-not', 'Kendini buldun! 🎉 Oy vermeye devam.'));
  else if (!bende && g.sonraki === api.ben) kap.append(oge('div', 'oy-not bk-hazirlan', 'Hazırlan, sıra sana geliyor'));
  if (bende) {
    if (g.ipucu) kap.append(kendiSoru(g));
    if (g.oy) kap.append(oge('div', 'oy-bekle', `Oylar geliyor… ${g.oy.sayi}/${g.oy.toplam}`));
    else if (tahminAcik && g.tahta) {
      kap.append(tahtaTahmin(api, secim, (metin) => ({ tip: 'tahmin', metin }), dugme('Vazgeç', '', () => { tahminAcik = false; secim = null; yeniden(); })),
        oge('div', 'oy-not', 'Yanlış tahmin sıranı harcar.'));
    } else if (tahminAcik) {
      const f = tahminFormu(api, dugme('Vazgeç', '', () => { tahminAcik = false; yeniden(); }));
      kap.append(f, oge('div', 'oy-not', 'Yanlış tahmin sıranı harcar.'));
      setTimeout(() => f.giris.focus(), 0);
    } else {
      if (g.bekleyenSoru) kap.append(oge('div', 'oy-bekle', 'Cevap bekleniyor…'));
      else kap.append(...soruFormu(g, api));
      kap.append(oge('div', 'oy-ikili', dugme('🎯 Ben buyum!', 'dugme-ana', () => { tahminAcik = true; yeniden(); }),
        g.ipucuOlur ? hamleDugme(api, g.ipucuYakar ? 'İpucu al (sıranı harcar)' : 'İpucu al', '', { tip: 'ipucuAl' }) : null));
    }
  } else {
    const c = (deger, sinif) => oyDugme(g, api, `${CEVAP[deger][1]} ${CEVAP[deger][0]}`, sinif, deger);
    kap.append(oge('div', 'oy-not', g.bekleyenSoru ? `Kartı ${g.kart[g.sira]}. Cevabın?` : `${ad} soruyor…`),
      oge('div', 'bk-oylar', c('evet', 'bk-evet-d'), c('hayir', 'bk-hayir-d'), c('kismen', 'bk-kismen-d'), c('bilmiyorum', '')), oySayisi(g));
  }
}

function bekleyisCiz(kap, g, api) {
  if (!g.tahmin) { kap.append(bekleyisKart('Son tahminler açılıyor', 'Kim bildi?')); return; }
  const ben = g.sira === api.ben;
  const alt = ben ? [oge('div', 'oy-not', 'Sonuç birazdan açılıyor…')] : [oge('div', 'bk-dogrusu', 'Doğrusu: ', oge('b', '', g.kart[g.sira]))];
  if (g.asama === 'TAHMIN_OY') {
    alt.push(oge('div', 'oy-not', 'Yazım farkı varsa doğru sayabilirsin.'), oge('div', 'oy-ikili bk-karar',
      oyDugme(g, api, '✔ Doğru say', 'bk-evet-d', true), oyDugme(g, api, '✖ Yanlış', 'bk-hayir-d', false)), oySayisi(g));
  }
  kap.append(bekleyisKart(ben ? 'Kendini buldun mu?' : `${api.adlar[g.sira]} diyor ki: ben buyum!`, g.tahmin.metin, ...alt));
}

function sonTahminCiz(kap, g, api) {
  kap.append(oge('div', 'oy-baslik oy-iri', 'Son tahmin!'), kucukSayacYeri());
  if (g.yazan[api.ben] && !g.yazdi[api.ben]) {
    kap.classList.add('bk-sonhak');
    const bilemedim = hamleDugme(api, 'Bilemedim', '', { tip: 'sonTahmin', metin: '' });
    kap.append(kendiSoru(g), oge('div', 'oy-not', `Kendini bulamayan herkes aynı anda ${g.tahta ? 'seçiyor' : 'yazıyor'}. Bilirsen 1 puan.`),
      g.tahta ? tahtaTahmin(api, secim, (metin) => ({ tip: 'sonTahmin', metin }), bilemedim) : yaziForm(api, { yer: 'Ben kimim? Son tahminin', enCok: 60, ad: 'tahmin', yazi: 'Tahminim bu', hamle: (metin) => ({ tip: 'sonTahmin', metin }), ek: bilemedim }));
  } else {
    const l = api.adlar.filter((_, i) => g.yazan[i] && !g.yazdi[i]);
    kap.append(oge('div', 'oy-bekle', l.length ? `Son tahminini ${g.tahta ? 'seçiyor' : 'yazıyor'}: ${l.join(', ')}` : 'Tahminler toplandı…'));
  }
}

function sonOyCiz(kap, g, api) {
  kap.append(oge('div', 'oy-baslik oy-iri', 'Son tahminler'), kucukSayacYeri());
  if (!g.sonlar.length) { kap.append(oge('div', 'oy-bekle', 'Masa karar veriyor…')); return; }
  kap.append(oge('div', 'oy-not', 'Doğru sayılacakları işaretle.'));
  for (const s of g.sonlar) {
    const d = (yazi, sinif, deger) => dugme(yazi, `${sinif} ${s.benim === deger ? 'secili' : ''}`, () => api.hamle({ tip: 'sonOy', hedef: s.o, deger }, { kilitleme: false }));
    kap.append(oge('div', 'kart bk-son-oy', oge('div', '', pul(s.o, api, 'oy-pul-ufak'), ` ${api.adlar[s.o]}: `, oge('b', '', s.metin)), oge('div', 'oy-not', `Doğrusu: ${g.kart[s.o]}`),
      oge('div', 'oy-ikili', d('✔ Doğru say', 'bk-evet-d', true), d('✖ Yanlış', 'bk-hayir-d', false))));
  }
}

function sonucCiz(kap, g, api) {
  const mac = g.asama === 'MAC_SONU';
  const p = mac ? g.puan : g.elPuan;
  const l = g.aktif.flatMap((a, i) => (a ? [i] : [])).sort((a, b) => p[b] - p[a]);
  kap.append(oge('div', 'oy-liste', ...l.map((o) => oge('div', `oy-satir bk-acilan ${o === api.ben ? 'benim' : ''} ${g.elPuan[o] ? 'oy-dogru' : ''}`, pul(o, api), oge('div', 'oy-satir-metin', oge('b', '', o === api.ben ? kendiKartAcik() ?? '?' : g.kart[o]),
    oge('small', '', `${o === api.ben ? 'Sen' : api.adlar[o]} · ${g.bulduTur[o] !== null ? `${g.bulduTur[o]}. turda buldu` : g.sonBuldu[o] ? 'son tahminde bildi' : 'bulamadı'}${mac || g.elSayisi < 2 ? '' : ` · toplam ${g.puan[o]}`}`)),
  oge('b', 'bk-puan', mac ? g.puan[o] : `+${g.elPuan[o]}`)))));
  if (!mac) kap.append(hazirDugme(api, g, g.elNo < g.elSayisi ? 'Sonraki el' : 'Sonucu gör'));
}

function panelKur(kap, g, api, yeniden) {
  if (!g.tahta) kap.append(elSatiri(g, `${g.elNo}/${g.elSayisi}. el`));
  if (g.asama === 'KART_KONTROL') {
    kap.append(oge('div', 'oy-not', 'Belli etme! Yan yanaysanız ekranını sakla 🙈'), kucukSayacYeri(), hazirDugme(api, g, 'Kartları bırak, başlayalım'));
    if (g.tahta) kap.append(oge('div', 'oy-not', 'Sen bu raftakilerden birisin. Soru sor, uymayanların tahtasına dokunup indir.'));
    else if (g.elNo === 1) kap.append(karakterSecici(g, api));
    if (!g.hazir[api.ben] && !g.tahta) {
      kap.append(oge('div', 'oy-not', 'Kartını tanımayacak biri varsa değiştir:'), oge('div', 'bk-izgara', ...otekiler(g, api).map((o) =>
        hamleDugme(api, g.degisim[o] ? `${api.adlar[o]} (${g.degisim[o]})` : `${api.adlar[o]}: hak bitti`, 'oy-ufak', { tip: 'kartDegistir', hedef: o, surum: g.surum[o] }, !g.degisim[o]))));
    }  } else if (g.asama === 'BEKLEYIS' || g.asama === 'TAHMIN_OY') bekleyisCiz(kap, g, api);
  else if (g.asama === 'SORU') {
    soruCiz(kap, g, api, yeniden);
    kap.append(notlar(g, api, sekme === null || !g.aktif[sekme] ? api.ben : sekme, (o) => { sekme = o; yeniden(); }));
    if (g.sira !== api.ben && !g.oy) kap.append(durtDugme(api, 25000));
  } else if (g.asama === 'SON_TAHMIN') sonTahminCiz(kap, g, api);
  else if (g.asama === 'SON_OY') sonOyCiz(kap, g, api);
  else sonucCiz(kap, g, api);
}

const rozet = (g) => (o) => {
  const im = g.asama === 'KART_KONTROL' || g.asama === 'EL_SONU' ? (g.hazir[o] ? '✔' : '')
    : g.asama === 'SON_TAHMIN' ? (g.yazan[o] ? (g.yazdi[o] ? '🔒' : '✏️') : '') : g.bildi[o] ? '🎉' : '';
  if (g.tahta && g.asama !== 'EL_SONU') return `${g.ayakta[o]}${g.aktif.length > 3 ? '' : ' tahta'} ${im}`.trim();
  // Kalabalık masada arka sıranın ikinci satırı kartların altında kalır: yalnız işaret, puanlar el sonunda.
  return (g.aktif.filter(Boolean).length > 4 ? im : `${g.puan[o]} puan ${im}`).trim();
};

export function masaCiz(kok, g, api) {
  if (sonAdim !== g.adim) { sonAdim = g.adim; tahminAcik = false; secim = null; }
  // Panel her görünümde yeniden kurulmaz; düğmeleri eski görünümle değil hep sonuncuyla çizer.
  sonCiz = () => masaCiz(kok, g, api);
  const yeniden = () => sonCiz?.();
  if (g.tahta) {
    const sec = tahminAcik || (g.asama === 'SON_TAHMIN' && g.yazan[api.ben] && !g.yazdi[api.ben]);
    rafCiz(g, api, { elYazi: `${g.elNo}/${g.elSayisi}. el`, secili: secim, acik: kendiKartAcik(), sec: sec ? (ad) => { secim = ad; yeniden(); } : null });
  }
  sahneCiz(kok, g, api, { raf: g.tahta ? rafSahnesi(g, api) : null, rozet: rozet(g), imza: () => imzala({ ...g, ayakta: 0 }, api, sekme, tahminAcik, secim, kendiKartAcik()), kur: (kap) => panelKur(kap, g, api, yeniden), ciz: masaCiz });
  kucukSayac(kok, g, api);

  const form = () => kok.querySelector('.oy-form');
  let hukum = null;
  let acildi = false;
  for (const x of api.yeniOlaylar(g.olaylar)) {
    const bana = x.o === api.ben;
    const ad = api.adlar[x.o];
    if (x.tip === 'dagit') { sahneDagit(g, api); api.titret(TITRE.dokun); }
    else if (x.tip === 'kartDegisti') { sahneKartVer(x.o); kartDegistiBildir(bana, api); }
    else if (x.tip === 'kartKondu') { if (!bana) sahneKondu(g, api); }
    else if (x.tip === 'soru') { if (!bana) api.titret(TITRE.dokun); }
    else if (x.tip === 'cevap') {
      sahneCevap(g, x);
      damga(`${CEVAP[x.deger][1]} ${CEVAP[x.deger][0]}`, `bk-cevap ${{ evet: 'oy-yesil', hayir: 'oy-kirmizi-zemin', kismen: 'oy-altin' }[x.deger] || ''}`, 800);
      cal(x.deger === 'evet' ? 'puan' : 'dus');
      if (bana) api.titret(x.deger === 'evet' ? TITRE.dogru : TITRE.dokun);
    } else if (x.tip === 'ipucu') damga(bana ? '💡 İpucun hazır' : `💡 ${ad} ipucu aldı`, 'oy-altin', 900);
    else if (x.tip === 'sureDoldu') damga(bana ? 'Süren doldu' : `${ad}: süre doldu`, '', 900);
    else if (x.tip === 'tahmin' && !bana) api.titret(TITRE.sira);
    else if (x.tip === 'hukum') { hukum = x; sahneHukum(x, api); }
    else if (x.tip === 'sira' && bana && !hukum && form()) sahne.siraDegisti(form(), { titresim: false });
    else if (x.tip === 'sonHak' && !hukum) damga('Son tahmin!', 'oy-altin', 900);
    else if (x.tip === 'acilis') {
      acildi = true;
      kok.querySelectorAll('.bk-acilan').forEach((k, i) => girsin(k, 'alt', 260, i * 90));
    }
  }
  sahneBekleyis(g.asama === 'BEKLEYIS', g, api);
  sahneAcilis(g, api, hukum, acildi, (o) => g.elPuan[o] > 0);
}
export function masaKapat() {
  kucukSayacDur();
  sahneKapat();
  rafKapat();
  sonCiz = null;
  secim = null;
  sekme = null;
  tahminAcik = false;
  sonAdim = null;
}
