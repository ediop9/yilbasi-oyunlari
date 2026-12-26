// Beni Ne Kadar Tanıyorsun?: sırayla biri konu olur, ötekiler onun cevabını tahmin eder. Tek motor, 2-6 kişi.
import * as sahne from '../cekirdek/sahne.js';
import { azalt } from '../cekirdek/efekt.js';
import {
  anlik, balonDur, balonGoster, beklenen, bekleyenler, bekleyisKart, bekleyisSahne, damga, dizi, dugme, durtDugme, durtuldu, enCoklar, etkinler, girsin, hamleDugme, havuzdan,
  hazirDugme, hazirKoy, hazirSil, hazirTamam, imzala, kalabalik, kopya, kucukSayac, kucukSayacDur, kucukSayacYeri, kullanildi, oge, olayEkle,
  pul, resim, tazele, tekKalan, TITRE, unvanBul
} from './ortak-anlatma.js';

const AYAR = {
  konuSayisi: { 2: 5, 3: 4, 4: 3, 5: 2, 6: 2 }, finalSayisi: { 2: 5, 3: 5, 4: 5, 5: 4, 6: 4 }, degistirme: 2,
  bekleyisMs: 2000, konuMs: 45000, kapanisMs: 20000, enAzMs: 5000, finalMs: 15000
};
// İki sevgiliye özel sorular 3+ kişide çıkmaz.
const CIFT_SORU = ['t24', 't25', 't61', 't62', 't64', 't66', 't67'];
const CIFT_FINAL = ['h08', 'h14', 'h21', 'h30'];

// ---------------------------------------------------------------- kurallar

const finalde = (d) => d.fno >= 0;
const konu = (d) => d.konular[d.no];
const soruBul = (ctx, id) => ctx.veri.beniTani.sorular.find((s) => s.id === id);

function kartSec(d, ctx, ad, liste, yasak) {
  const idler = liste.map((x) => x.id).filter((id) => !kalabalik(d) || !yasak.includes(id));
  const id = havuzdan(ctx, ad, idler, d.gorulen)[0];
  d.gorulen.push(id);
  kullanildi(ctx, ad, idler, id);
  return id;
}

function temizle(d, ctx) {
  const n = d.aktif.length;
  Object.assign(d, { cevap: dizi(n, null), kilit: dizi(n, false), eminim: dizi(n, false), ilk: null, konuAn: null, soruAn: ctx.simdi, bitis: null, son: null, adim: d.adim + 1 });
  hazirSil(d);
}

function soruAc(d, ctx) {
  d.asama = 'CEVAP';
  d.soru = kartSec(d, ctx, 'soru', ctx.veri.beniTani.sorular, CIFT_SORU);
  temizle(d, ctx);
  olayEkle(d, 'yeniSoru', {});
}

function sonraki(d, ctx) {
  if (!finalde(d)) {
    d.no += 1;
    d.konuGec = 0;
    if (d.no < d.konular.length) { soruAc(d, ctx); return; }
    d.fno = 0;
    d.asama = 'FINAL_GIRIS';
    temizle(d, ctx);
    olayEkle(d, 'hangimiz', {});
    return;
  }
  if (d.asama !== 'FINAL_GIRIS') d.fno += 1;
  if (d.fno >= AYAR.finalSayisi[d.aktif.length]) { sonucKur(d); return; }
  d.asama = 'FINAL';
  d.soru = kartSec(d, ctx, 'final', ctx.veri.beniTani.hangimiz, CIFT_FINAL);
  temizle(d, ctx);
  olayEkle(d, 'yeniSoru', {});
}

function bekle(d, ctx) {
  d.asama = 'BEKLEYIS';
  d.bitis = ctx.simdi + AYAR.bekleyisMs;
  d.adim += 1;
}

// Puan yalnız burada, bir kez yazılır.
function acilis(d) {
  const n = d.aktif.length;
  const artis = dizi(n, 0);
  const oyVeren = etkinler(d).filter((o) => d.cevap[o] !== null);
  d.adim += 1;
  hazirSil(d);
  if (finalde(d)) {
    const say = dizi(n, 0);
    oyVeren.forEach((o) => { say[d.cevap[o]] += 1; });
    const ust = Math.max(0, ...say);
    d.asama = 'FINAL_ACILIS';
    const tepe = ust > 1 ? enCoklar(say, dizi(n, (i) => i)) : [];
    d.oyTepe += ust;
    d.oyToplam += oyVeren.length;
    if (n === 2) { if (tepe.length) d.uyum += 1; } else oyVeren.forEach((o) => { if (tepe.includes(d.cevap[o])) artis[o] = 1; });
    d.son = { artis, tepe };
  } else {
    const k = konu(d);
    const tahminci = oyVeren.filter((o) => o !== k);
    const bilen = tahminci.filter((o) => d.cevap[o] === d.cevap[k]);
    for (const o of tahminci) {
      d.verilen[o] += 1;
      if (d.eminim[o]) d.joker[o] = false;
      if (bilen.includes(o)) { d.dogru[o] += 1; artis[o] = d.eminim[o] ? 2 : 1; }
    }
    if (kalabalik(d) && tahminci.length && bilen.length >= Math.ceil(tahminci.length / 2)) artis[k] = 1;
    d.asama = 'ACILIS';
    d.son = { artis, bilen };
    d.gecmis.push({ id: d.soru, konu: k, cevap: d.cevap[k], bilen });
  }
  d.puan = d.puan.map((p, o) => p + artis[o]);
  olayEkle(d, 'acilis', {});
}

function sonucKur(d) {
  const l = etkinler(d);
  d.asama = 'SONUC';
  d.adim += 1;
  d.bitti = l.length < 2 ? tekKalan(d, d.puan.slice()) : { kazananlar: enCoklar(d.puan, l), puanlar: d.puan.slice() };
  olayEkle(d, 'sonuc', {});
}

const hepsiKilitli = (d, ctx) => { const l = beklenen(d, ctx); return l.length > 0 && l.every((o) => d.kilit[o]); };
const kapanis = (d) => (finalde(d) ? (d.ilk === null ? null : d.ilk + AYAR.finalMs)
  : d.konuAn === null ? d.soruAn + AYAR.konuMs : Math.max(d.ilk + AYAR.kapanisMs, d.konuAn + AYAR.enAzMs));

function ilerlet(d, ctx) {
  const doldu = kalabalik(d) && kapanis(d) !== null && ctx.simdi >= kapanis(d);
  switch (d.asama) {
    case 'CEVAP':
      if (d.kilit[konu(d)]) {
        if (!doldu && !hepsiKilitli(d, ctx)) return false;
        bekle(d, ctx);
        return true;
      }
      if (!doldu) return false;
      // Konu cevap vermedi: önce yeni soru gelir, ikincide sırası atlanır.
      olayEkle(d, 'konuGec', { o: konu(d) });
      if (d.konuGec) sonraki(d, ctx); else { d.konuGec = 1; soruAc(d, ctx); }
      return true;
    case 'FINAL':
      if (!doldu && !(d.ilk !== null && hepsiKilitli(d, ctx))) return false;
      bekle(d, ctx);
      return true;
    case 'BEKLEYIS':
      if (ctx.simdi < d.bitis) return false;
      acilis(d);
      return true;
    case 'ACILIS':
    case 'FINAL_GIRIS':
    case 'FINAL_ACILIS':
      if (!hazirTamam(d, ctx)) return false;
      sonraki(d, ctx);
      return true;
    default:
      return false;
  }
}

function hamle(eski, o, h, ctx) {
  if (!eski.aktif[o] || eski.bitti) return null;
  const d = kopya(eski);
  if (h.tip === 'hazir' || h.tip === 'hemenGec') {
    if (!['ACILIS', 'FINAL_GIRIS', 'FINAL_ACILIS'].includes(d.asama) || !hazirKoy(d, o, h, ctx)) return null;
    ilerlet(d, ctx);
    return d;
  }
  if ((d.asama !== 'CEVAP' && d.asama !== 'FINAL') || d.kilit[o]) return null;
  if (h.tip === 'kilitle') {
    const son = d.asama === 'FINAL';
    if (!Number.isInteger(h.cevap) || h.cevap < 0 || h.cevap > (son ? d.aktif.length - 1 : 3) || (son && !d.aktif[h.cevap])) return null;
    d.cevap[o] = h.cevap;
    d.kilit[o] = true;
    d.ilk ??= ctx.simdi;
    if (!son) {
      if (o === konu(d)) d.konuAn = ctx.simdi;
      else d.eminim[o] = h.eminim === true && d.joker[o];
    }
    olayEkle(d, 'kilit', { o });
    ilerlet(d, ctx);
    return d;
  }
  if (h.tip === 'soruDegistir' && d.asama === 'CEVAP') {
    if (d.degistirme[o] < 1 || (kalabalik(d) && o !== konu(d))) return null;
    d.degistirme[o] -= 1;
    olayEkle(d, 'degisti', { o });
    soruAc(d, ctx);
    return d;
  }
  return null;
}

function zaman(eski, ctx) {
  if (eski.bitti) return null;
  const d = kopya(eski);
  return ilerlet(d, ctx) ? d : null;
}

function ayril(eski, o, ctx) {
  const d = kopya(eski);
  if (!d.aktif[o] || d.bitti) return d;
  d.aktif[o] = false;
  if (etkinler(d).length < 2) { sonucKur(d); return d; }
  const soruda = !finalde(d) && (d.asama === 'CEVAP' || d.asama === 'BEKLEYIS');
  const konuydu = soruda && konu(d) === o;
  d.konular = d.konular.filter((k, i) => i <= d.no || k !== o);
  d.hazir[o] = false;
  if (konuydu) { sonraki(d, ctx); return d; }
  if (d.asama === 'ACILIS' || d.asama === 'FINAL_ACILIS') { ilerlet(d, ctx); return d; }
  d.cevap[o] = null;
  d.kilit[o] = false;
  d.eminim[o] = false;
  if (finalde(d)) d.cevap.forEach((c, i) => { if (c === o) { d.cevap[i] = null; d.kilit[i] = false; } });
  if (d.asama === 'FINAL' && !d.kilit.some(Boolean)) d.ilk = null;
  ilerlet(d, ctx);
  return d;
}

function gorunum(d, o, ctx) {
  const acik = d.asama === 'ACILIS' || d.asama === 'FINAL_ACILIS';
  const son = finalde(d);
  const k = son ? null : konu(d);
  const g = {
    adim: d.adim, asama: d.asama, aktif: d.aktif, no: son ? d.fno : d.no, toplam: son ? AYAR.finalSayisi[d.aktif.length] : d.konular.length, final: son, konu: k,
    // Açılıştan önce herkes yalnız kendi cevabını ve jokerini görür.
    cevap: d.cevap.map((x, i) => (acik || i === o ? x : null)), eminim: d.eminim.map((x, i) => (acik || i === o ? x : null)),
    kilit: d.kilit, joker: d.joker[o], degistirme: kalabalik(d) && o !== k ? 0 : d.degistirme[o], siraSende: (d.asama === 'CEVAP' || d.asama === 'FINAL') && !d.kilit[o],
    hazir: d.hazir, puan: d.puan, uyum: d.uyum, olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti
  };
  if (d.asama !== 'SONUC' && d.asama !== 'FINAL_GIRIS') {
    if (son) g.soru = { metin: ctx.veri.beniTani.hangimiz.find((x) => x.id === d.soru).soru };
    else { const s = soruBul(ctx, d.soru); g.soru = { metin: o === k ? s.sen : s.o, sec: s.sec }; }
  }
  if (d.asama === 'BEKLEYIS') g.kalanMs = Math.max(0, d.bitis - ctx.simdi);
  else if (kalabalik(d) && (d.asama === 'CEVAP' || d.asama === 'FINAL') && kapanis(d) !== null) g.kalanMs = Math.max(0, kapanis(d) - ctx.simdi);
  if (acik) g.son = d.son;
  if (d.asama === 'SONUC') {
    const u = (y) => ({ yuzde: y, ...unvanBul(ctx.veri.beniTani.unvanlar, y, 'enAzYuzde') });
    const yuzde = (a, b) => (b ? Math.round(100 * a / b) : 0);
    g.sonuc = kalabalik(d)
      ? { kisi: d.puan.map((_, i) => u(yuzde(d.dogru[i], d.verilen[i]))), uyum: yuzde(d.oyTepe, d.oyToplam) }
      : { ortak: u(yuzde(d.dogru[0] + d.dogru[1] + d.uyum, d.konular.length + AYAR.finalSayisi[2])) };
    g.sonuc.gecmis = d.gecmis.map((x) => { const s = soruBul(ctx, x.id); return { metin: s.o, konu: x.konu, cevap: s.sec[x.cevap], bilen: x.bilen }; });
  }
  return g;
}

// ---------------------------------------------------------------- ekran

let kilitliler = [];
let yerel = { adim: null, secim: null, emin: false };
let ozetAcik = false;
let sonDusun = 0;

const soruYaz = (g, api, metin = g.soru.metin, k = g.konu) => (k === null ? metin : metin.split('{ad}').join(api.adlar[k]));

// Oda: oyuncular koltuklarında karşılıklı oturur, önlerinde cevap kartı durur. Kart kapalıyken içeriği bilinmez.
const HARF = ['A', 'B', 'C', 'D'];
const acikMi = (g) => g.asama === 'ACILIS' || g.asama === 'FINAL_ACILIS';

function yuzAdi(g, o) {
  if (g.asama === 'SONUC') return g.bitti.kazananlar.includes(o) ? '-mutlu' : '';
  if (!acikMi(g) || !g.son) return '';
  if (g.final) return g.aktif.length < 3 ? (g.son.tepe.length ? '-mutlu' : '-saskin') : g.son.artis[o] ? '-mutlu' : '';
  if (o === g.konu) return g.son.artis.some((x, i) => x && i !== o) ? '-mutlu' : '-saskin';
  return g.son.artis[o] ? '-mutlu' : '-saskin';
}

function cevapKarti(g, api, o) {
  if (!g.soru || g.asama === 'SONUC' || g.asama === 'FINAL_GIRIS') return null;
  if (!acikMi(g)) return g.kilit[o] || g.asama === 'BEKLEYIS' ? oge('div', 'bt-kart bt-arka', '?') : oge('div', 'bt-kart bt-bos', oge('i', ''), oge('i', ''), oge('i', ''));
  const c = g.cevap[o];
  if (c === null || c === undefined) return oge('div', 'bt-kart', '–');
  const k = g.final ? oge('div', `bt-kart oy-k${c}`, oge('span', '', api.adlar[c])) : oge('div', `bt-kart bt-h${c}`, oge('b', '', HARF[c]), g.aktif.length < 3 ? oge('span', '', g.soru.sec[c]) : null);
  if (g.eminim[o]) k.append(oge('em', '', '⭐'));
  return k;
}

function odaCiz(g, api) {
  const iki = g.aktif.length < 3;
  const sirayla = iki ? [api.ben, 1 - api.ben] : api.adlar.map((_, i) => i);
  return oge('div', `bt-oda ${iki ? 'bt-iki' : `bt-cok bt-n${g.aktif.length}`}`, ...sirayla.map((o) => {
    const x = oge('div', `bt-kisi ${!g.final && o === g.konu && g.asama !== 'SONUC' ? 'bt-konu' : ''}`, oge('div', 'bt-koltuk'), resim(`karakter-${o % 8 + 1}${yuzAdi(g, o)}`, 'bt-govde'), cevapKarti(g, api, o),
      oge('div', 'bt-isim', oge('small', '', o === api.ben ? 'Sen' : api.adlar[o]), oge('b', '', g.puan[o])), oge('i', 'bt-im', ''));
    x.dataset.o = o;
    return x;
  }));
}

// Bağlantı ve hazır işaretleri ekran yeniden kurulmadan tazelenir.
function odaTazele(kok, g, api) {
  for (const x of kok.querySelectorAll('.bt-kisi')) {
    const o = Number(x.dataset.o);
    const kopuk = g.aktif[o] && api.bagli[o] === false;
    x.classList.toggle('bt-cikti', !g.aktif[o]);
    x.classList.toggle('bt-kopuk', kopuk);
    x.querySelector('.bt-im').textContent = kopuk ? '⚡' : !g.siraSende && (acikMi(g) || g.asama === 'FINAL_GIRIS') && g.hazir[o] ? '✔' : '';
  }
}

// Bütün kartlar aynı anda döner.
function kartlariCevir(kok) {
  if (azalt()) return;
  kok.querySelectorAll('.bt-kisi').forEach((x) => {
    x.querySelector('.bt-kart')?.animate([{ transform: 'perspective(500px) translateY(0) rotateY(180deg)', filter: 'brightness(.35)' }, { transform: 'perspective(500px) translateY(-26px) rotateY(90deg)', filter: 'brightness(.5)', offset: 0.5 }, { transform: 'perspective(500px) translateY(0) rotateY(0)', filter: 'none' }],
      { duration: 620, easing: 'cubic-bezier(.4,0,.3,1.2)', fill: 'backwards' });
    x.querySelector('.bt-govde')?.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-9px) scale(1.03)' }, { transform: 'translateY(0)' }], { duration: 420, delay: 430, easing: 'ease-out', composite: 'add' });
  });
}

function ustCiz(g, api) {
  const orta = oge('div', 'bt-no', oge('b', '', g.final ? `Hangimiz? ${g.no + 1}/${g.toplam}` : `Soru ${g.no + 1}/${g.toplam}`), g.aktif.length > 2 ? kucukSayacYeri() : g.uyum ? oge('small', '', `Uyum ${g.uyum}`) : null);
  return [oge('div', 'bt-sahne', odaCiz(g, api), orta)];
}

// Şıkların dokunulduğu, içeriği olmadan ötekilere haber verilir.
function sec(api, deger, yeniden) {
  yerel.secim = deger;
  api.titret(TITRE.dokun);
  const an = performance.now();
  if (an - sonDusun > 2000) { sonDusun = an; anlik(api, { t: 'dusunuyor' }); }
  yeniden();
}

function sikCiz(g, api, yeniden) {
  const kilitli = g.kilit[api.ben] || g.asama === 'BEKLEYIS';
  const secili = kilitli ? g.cevap[api.ben] : yerel.secim;
  const bir = (yazi, i) => {
    const b = dugme('', `bt-sik ${g.final ? `bt-kisilik oy-k${i}` : `bt-h${i}`} ${secili === i ? 'secili' : ''}`, () => sec(api, i, yeniden), kilitli);
    b.append(g.final ? resim(`karakter-${i % 8 + 1}`) : oge('b', '', HARF[i]), oge('span', '', yazi));
    b.setAttribute('aria-pressed', String(secili === i));
    return b;
  };
  if (g.final) return oge('div', 'bt-adlar', ...api.adlar.flatMap((ad, i) => (g.aktif[i] ? [bir(ad, i)] : [])));
  return oge('div', 'bt-siklar', ...g.soru.sec.map(bir));
}

function cevapCiz(kap, g, api, yeniden) {
  const bana = g.konu === api.ben;
  kap.append(...ustCiz(g, api), oge('div', 'oy-kart bt-soru', oge('div', 'oy-not', g.final ? 'Aynı kişiyi seçmeye çalışın' : bana ? 'Bu soru senin hakkında' : `${api.adlar[g.konu]} ne seçer?`), oge('div', 'bt-metin', soruYaz(g, api))),
    sikCiz(g, api, yeniden));
  if (g.kilit[api.ben]) {
    kap.append(g.eminim[api.ben] ? oge('div', 'oy-rekor', '⭐ Altın joker kullandın') : '', oge('div', 'oy-bekle', `🔒 Kilitledin. ${bekleyenler(g, api, g.kilit)}`));
    if (g.aktif.length < 3) kap.append(durtDugme(api, 45000));
    return;
  }
  const alt = oge('div', 'oy-ikili bt-alt');
  if (!g.final && !bana && g.joker) {
    const j = dugme(yerel.emin ? '⭐ Doğruysa 2 puan' : 'Eminim ⭐ ×2', `bt-joker ${yerel.emin ? 'secili' : ''}`, () => { yerel.emin = !yerel.emin; api.titret(TITRE.dokun); yeniden(); });
    j.setAttribute('aria-pressed', String(yerel.emin));
    alt.append(j);
  }
  kap.append(hamleDugme(api, 'Kilitle 🔒', 'dugme-ana', () => (yerel.secim === null ? null : { tip: 'kilitle', cevap: yerel.secim, eminim: yerel.emin }), yerel.secim === null));
  if (!g.final && g.degistirme > 0) alt.append(hamleDugme(api, `Soruyu değiştir (${g.degistirme})`, 'bt-degis', { tip: 'soruDegistir' }));
  if (alt.childElementCount) kap.append(alt);
}

function acilisCiz(kap, g, api) {
  const secen = (i) => g.cevap.flatMap((c, o) => (c === i && o !== g.konu ? [oge('span', 'bt-pul', pul(o, api, 'oy-pul-ufak'), g.eminim[o] ? '⭐' : null)] : []));
  const satir = (yazi, i, dogru) => oge('div', `bt-acik ${g.final ? '' : `bt-h${i}`} ${dogru ? 'bt-dogru' : ''}`, g.final ? null : oge('b', '', HARF[i]), oge('span', 'bt-yazi', dogru ? `✔ ${yazi}` : yazi), oge('span', 'bt-pullar', ...secen(i)));
  const artis = g.son.artis;
  kap.append(...ustCiz(g, api), oge('div', 'oy-kart bt-soru', oge('div', 'bt-metin', soruYaz(g, api))));
  if (g.final) {
    kap.append(oge('div', 'bt-adlar', ...api.adlar.flatMap((ad, i) => (g.aktif[i] ? [satir(ad, i, g.son.tepe.includes(i))] : []))),
      oge('div', 'oy-baslik', g.aktif.length < 3 ? (g.son.tepe.length ? 'Aynı kişi! +1 uyum' : 'Fikir ayrılığı!') : g.son.tepe.length ? (artis[api.ben] ? 'Çoğunluğu tutturdun! +1' : 'Bu kez çoğunlukta değilsin') : 'Herkes başka dedi, puan yok'));
  } else {
    const k = g.konu;
    const ad = api.adlar[k];
    const o = 1 - k;
    kap.append(oge('div', 'bt-siklar', ...g.soru.sec.map((s, i) => satir(s, i, i === g.cevap[k]))));
    const benim = api.ben === k
      ? g.aktif.length < 3 ? (artis[o] ? `${api.adlar[o]} bildi! +${artis[o]}` : `${api.adlar[o]} bilemedi`) : artis[k] ? 'Seni iyi tanıyorlar! +1' : 'Seni pek tanıyamadılar'
      : artis[api.ben] ? `Bildin! +${artis[api.ben]}` : g.cevap[api.ben] === null ? 'Süre yetmedi' : 'Olmadı';
    kap.append(oge('div', 'oy-baslik', benim), oge('div', 'oy-not', api.ben === k ? 'Neden? Anlat bakalım 😄' : `Neden? ${ad} anlatsın 😄`));
  }
  kap.append(hazirDugme(api, g, 'Devam'));
}

function sonucCiz(kap, g, api, yeniden) {
  const s = g.sonuc;
  const l = g.aktif.flatMap((a, i) => (a ? [i] : [])).sort((a, b) => g.puan[b] - g.puan[a]);
  kap.append(oge('div', 'bt-sahne', odaCiz(g, api)));
  if (s.ortak) {
    const dolu = oge('div', 'bt-dolu');
    dolu.style.width = `${s.ortak.yuzde}%`;
    const bas = g.bitti.kazananlar.length === 1 ? `Baş Dedektif: ${api.adlar[g.bitti.kazananlar[0]]}` : 'Berabere!';
    kap.append(oge('div', 'oy-dev', s.ortak.emoji), oge('div', 'oy-baslik oy-iri oy-unvan', s.ortak.ad), oge('div', 'oy-buyuk-puan', `%${s.ortak.yuzde}`), oge('div', 'bt-termo', dolu),
      oge('div', 'oy-baslik', bas), oge('div', 'oy-not', `Hangimiz uyumu: ${g.uyum}/${AYAR.finalSayisi[2]}`));
  }
  kap.append(oge('div', 'oy-liste', ...l.map((o) => oge('div', `oy-satir ${g.bitti.kazananlar.includes(o) ? 'oy-dogru' : ''}`, pul(o, api), oge('div', 'oy-satir-metin', oge('b', '', o === api.ben ? 'Sen' : api.adlar[o]),
    s.kisi ? oge('small', '', `${s.kisi[o].emoji} ${s.kisi[o].ad} · %${s.kisi[o].yuzde} bildi`) : null), oge('b', 'bt-puan', g.puan[o])))));
  if (s.kisi) kap.append(oge('div', 'oy-not', `Grup uyumu: %${s.uyum}`));
  if (!s.gecmis.length) return;
  kap.append(dugme(ozetAcik ? 'Soruları kapat ▴' : 'Sorulara bakın ▾', 'oy-ufak', () => { ozetAcik = !ozetAcik; yeniden(); }));
  if (ozetAcik) {
    kap.append(oge('div', 'oy-liste', ...s.gecmis.map((x) => oge('div', `oy-satir ${x.bilen.length ? 'oy-dogru' : ''}`, oge('div', 'oy-satir-metin', soruYaz(g, api, x.metin, x.konu), oge('b', '', x.cevap),
      oge('small', '', x.bilen.length ? `Bilen: ${x.bilen.map((o) => api.adlar[o]).join(', ')}` : 'Bilen olmadı'))))));
  }
}

function kur(kap, g, api, yeniden) {
  if (g.asama === 'CEVAP' || g.asama === 'FINAL') cevapCiz(kap, g, api, yeniden);
  else if (g.asama === 'BEKLEYIS') kap.append(...ustCiz(g, api), bekleyisKart(soruYaz(g, api), 'Cevaplar açılıyor'));
  else if (g.asama === 'FINAL_GIRIS') {
    kap.append(oge('div', 'bt-sahne', odaCiz(g, api)), oge('div', 'oy-dev', '👉'), oge('div', 'oy-baslik oy-iri', 'Final: Hangimiz?'),
      oge('div', 'oy-not', g.aktif.length < 3 ? `${g.toplam} soru. Aynı kişiyi seçerseniz uyum puanı kazanırsınız.` : `${g.toplam} soru. En çok seçilen kişiyi seçenler +1 alır. Kendini de seçebilirsin.`), hazirDugme(api, g, 'Hazırım'));
  } else if (g.asama === 'SONUC') sonucCiz(kap, g, api, yeniden);
  else acilisCiz(kap, g, api);
}

function acilisOynat(kok, g, api) {
  kartlariCevir(kok);
  const el = kok.querySelector('.bt-soru');
  const ben = api.ben;
  const art = g.son.artis[ben];
  if (g.final) {
    if (g.aktif.length < 3 ? g.son.tepe.length : art) sahne.dogru(el, { metin: g.aktif.length < 3 ? 'AYNI KİŞİ!' : 'TUTTU!', alt: g.aktif.length < 3 ? '+1 uyum' : '+1' });
    else sahne.yanlis(el, { metin: g.aktif.length < 3 ? 'FİKİR AYRILIĞI!' : 'OLMADI!' });
    return;
  }
  const konuyum = g.konu === ben;
  if (g.aktif.length < 3) {
    const o = 1 - g.konu;
    const p = g.son.artis[o];
    if (p) sahne.dogru(el, { metin: konuyum ? 'BİLDİ!' : 'BİLDİN!', alt: p === 2 ? '⭐ Joker tuttu: +2' : '+1' });
    else sahne.yanlis(el, { metin: konuyum ? 'BİLEMEDİ!' : 'OLMADI!', alt: g.eminim[o] ? '⭐ Joker boşa gitti' : '' });
  } else if (art) sahne.dogru(el, { metin: konuyum ? 'SENİ TANIYORLAR!' : 'BİLDİN!', alt: art === 2 ? '⭐ Joker tuttu: +2' : '+1' });
  else sahne.yanlis(el, { metin: konuyum ? 'TANIYAMADILAR!' : 'OLMADI!' });
}

function ciz(kok, g, api) {
  if (yerel.adim !== g.adim) yerel = { adim: g.adim, secim: null, emin: false };
  const yeniden = () => ciz(kok, g, api);
  tazele(kok, imzala(g, api, yerel, ozetAcik), (kap) => kur(kap, g, api, yeniden));
  const bekler = g.asama === 'CEVAP' || g.asama === 'FINAL' || g.asama === 'BEKLEYIS';
  odaTazele(kok, g, api);
  kucukSayac(kok, g, api);
  kilitliler = g.asama === 'CEVAP' || g.asama === 'FINAL' ? g.kilit : g.kilit.map(() => true);
  kilitliler.forEach((x, o) => { if (x) balonDur(o); });

  for (const x of api.yeniOlaylar(g.olaylar)) {
    const ad = api.adlar[x.o];
    if (x.tip === 'yeniSoru' && (g.asama === 'CEVAP' || g.asama === 'FINAL')) {
      girsin(kok.querySelector('.bt-soru'), 'sag', 400);
      kok.querySelectorAll('.bt-sik').forEach((b, i) => girsin(b, 'alt', 240, 120 + i * 60));
      api.titret(TITRE.dokun);
    } else if (x.tip === 'kilit' && bekler) {
      const el = x.o === api.ben ? kok.querySelector('.bt-sik.secili') : kok.querySelector(`.bt-kisi[data-o="${x.o}"] .bt-kart`);
      if (el) sahne.kartKilitle(el);
    } else if (x.tip === 'degisti') damga('Soru değişti', '', 800);
    else if (x.tip === 'konuGec') damga(x.o === api.ben ? 'Süren doldu' : `${ad} yetişemedi`, '', 900);
    else if (x.tip === 'hangimiz') { damga('HANGİMİZ?', 'oy-altin', 1100); api.titret(TITRE.sira); }
    else if (x.tip === 'acilis' && g.son) acilisOynat(kok, g, api);
    else if (x.tip === 'sonuc') girsin(kok.querySelector('.oy-unvan, .oy-liste'), 'kucuk', 600);
  }
  bekleyisSahne(g.asama === 'BEKLEYIS' ? kok.querySelector('.oy-bekleyis-kart') : null, g, api, 'Nefesler tutuldu…');
}

export default {
  id: 'beni-taniyor-musun',
  ad: 'Beni Ne Kadar Tanıyorsun?',
  emoji: '🔎',
  ozet: 'Biri kendi cevabını kilitler, ötekiler onun ne seçtiğini bilir.',
  nasil: 'Her soru içinizden biri hakkında: o kendi cevabını, diğerleri onun ne seçeceğini işaretler. Herkes kilitleyince cevaplar birlikte açılır, bilen puan alır. Emin olduğun bir soruda altın jokerini kullan, puanın ikiye katlansın. Uzaktayken sesli arama gerekmez.',
  uzaktan: 'tam',
  sahne: 'sakin', // oda kendi arka planını çizer (css)
  enAz: 2,
  enCok: 6,
  veri: './veri/icerik-a.json',
  ayarlar: [],
  yeniMac(ayarlar, ctx) {
    const n = ctx.oyuncuSayisi;
    const d = {
      adim: 0, asama: 'CEVAP', aktif: dizi(n, true), konular: dizi(n * AYAR.konuSayisi[n], (i) => (ctx.baslayan + i) % n), no: -1, fno: -1, konuGec: 0, soru: null,
      joker: dizi(n, true), degistirme: dizi(n, AYAR.degistirme), puan: dizi(n, 0), dogru: dizi(n, 0), verilen: dizi(n, 0), uyum: 0, oyTepe: 0, oyToplam: 0,
      gecmis: [], gorulen: [], olaylar: [], olayNo: 0, bitti: null
    };
    sonraki(d, ctx);
    return d;
  },
  hamle, zaman, ayril, gorunum, ciz,
  anlik(kok, oyuncu, olay, api) {
    if (olay.t === 'durt') durtuldu(api.adlar[oyuncu], api);
    else if (olay.t === 'dusunuyor') {
      const el = kok.querySelector(`.bt-kisi[data-o="${oyuncu}"] .bt-kart`) || kok.querySelector('.bt-soru');
      if (kok.querySelector('.bt-sik') && !kilitliler[oyuncu]) balonGoster(el, oyuncu, 'dusunuyor', api);
    }
  },
  kapat() {
    kucukSayacDur();
    bekleyisSahne(null);
    yerel = { adim: null, secim: null, emin: false };
    ozetAcik = false;
  }
};
