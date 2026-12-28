// Han Hamam: 2-6 kişilik zar ve mülk oyunu.
// Bütün sayılar ve metinler veri/icerik-c.json dosyasından gelir. Veri, çizimde de gerektiği için modülle birlikte yüklenir.
import { e, dugme, pencere, onayla, bildir } from '../cekirdek/arayuz.js';
import { orta } from '../cekirdek/ortak.js';
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';
import { TASLAR, tasIste } from './emlak-tas.js';
import { sahne3Kur, konum, SUTUN, SATIR } from './emlak-3b.js';

const veriYaniti = await fetch('./veri/icerik-c.json');
if (!veriYaniti.ok) throw new Error('icerik-c.json yüklenemedi');
export const V = await veriYaniti.json();

// ================================================================ kurallar

const A = V.ayar;
const KARE_SAYISI = V.kareler.length;
const OLAY_SAKLA = 48;
const KART_EK_MS = 5000, ANIMASYON_EK_MS = 5000, TAS_EK_MS = 25000, TAKAS_EK_MS = 15000;
const TEKLIF_HAKKI = 2; // bir sırada yapılabilecek takas teklifi
const kopya = (x) => JSON.parse(JSON.stringify(x));
const kartBul = (id) => V.kartlar.find((x) => x.id === id);
const kisiTablosu = (n) => V.kisiyeGore[String(n)];

const takimKareleri = (takim) => V.kareler.filter((k) => k.takim === takim).map((k) => k.no);
const evFiyati = (no) => V.takimlar.find((x) => x.id === V.kareler[no].takim)?.evFiyat ?? 0;

// Elde saklanan kozlar: zardan önce, sırada en çok bir tane oynanır. yer: 'rakip' | 'benim' | 'her' | 'sayi'
export const KOZLAR = {
  taksi: { ad: 'Taksi', simge: '🚕', anlat: 'Zar atmak yerine istediğin kareye git.', yer: 'her' },
  ugur: { ad: 'Uğurlu Zar', simge: '🍀', anlat: 'Zarların toplamını sen seç (2-12).', yer: 'sayi' },
  zabita: { ad: 'Zabıta', simge: '🚧', anlat: 'Rakibinin bir yerini 3 tur mühürle: kira alamaz.', yer: 'rakip' },
  vitrin: { ad: 'Işıklı Vitrin', simge: '✨', anlat: 'Kendi bir yerinin kirası 3 tur iki katı.', yer: 'benim' },
};
export const KOZ_SINIRI = 3;
const KOZ_SURE = 3, KOZ_DOLU_PARA = 50, OLAY_ARALIK = 3, IHALE_ADIM = 10, IHALE_EK_MS = 6000;
// Her 3 turda bir değişen şehir olayları
export const SEHIR = {
  festival: { ad: 'Sokak Festivali', simge: '🎉', anlat: (t) => `${t} kiraları iki katı` },
  kar: { ad: 'Kar Tatili', simge: '❄️', anlat: () => 'Bütün kiralar yarıya indi' },
  lodos: { ad: 'Lodos', simge: '🌊', anlat: () => 'Seferler iptal: ulaşım hatları kira alamaz' },
  tesvik: { ad: 'İmar Teşviki', simge: '🏗️', anlat: () => 'Ev kurmak yarı fiyatına' },
  ikramiye: { ad: 'Yılbaşı İkramiyesi', simge: '🎁', anlat: () => 'Herkese 80, en geridekine 200 Altın', anlik: true },
  koz: { ad: 'Yılbaşı Pazarı', simge: '🎪', anlat: () => 'Herkese bir koz kartı', anlik: true },
};
export const olayMetni = (o) => SEHIR[o.id].anlat(V.takimlar.find((t) => t.id === o.takim)?.ad ?? '');
export const evBedeli = (d, no) => Math.round(evFiyati(no) * (d.sehirOlay?.id === 'tesvik' ? 0.5 : 1));
export const muhurlu = (d, no) => (d.kapali?.[no] ?? 0) > d.tur;
export const isikli = (d, no) => (d.parlak?.[no] ?? 0) > d.tur;

function takimTam(d, no) {
  const k = V.kareler[no], s = d.kareler[no].sahip;
  return k.tur === 'mulk' && s !== null && takimKareleri(k.takim).every((n) => d.kareler[n].sahip === s);
}

export const aktifler = (d) => d.oyuncular.map((_, i) => i).filter((i) => !d.oyuncular[i].elendi);
// Tur sınırı yoktur, maç iflasla biter. Kiralar her zamTuru turda bir artar ki oyun sonsuza uzamasın.
export const kiraKati = (d) => 1 + A.zamOrani * Math.floor((d.tur - 1) / kisiTablosu(d.oyuncular.length).zamTuru);
const katYaz = (d) => String(kiraKati(d)).replace('.', ',');

export function kiraHesapla(d, no) {
  const k = V.kareler[no], { sahip, seviye } = d.kareler[no];
  if (!k.kira || sahip === null) return 0;
  let kira;
  if (k.tur === 'ulasim') {
    const adet = V.kareler.filter((x) => x.tur === 'ulasim' && d.kareler[x.no].sahip === sahip).length;
    kira = k.kira[Math.max(0, adet - 1)];
  } else kira = takimTam(d, no) ? k.kira[1 + seviye] : k.kira[0];
  if (muhurlu(d, no)) return 0;
  const so = d.sehirOlay;
  if (so?.id === 'lodos' && k.tur === 'ulasim') return 0;
  return Math.round(kira * kiraKati(d) * (isikli(d, no) ? 2 : 1) * (so?.id === 'kar' ? 0.5 : so?.id === 'festival' && k.takim === so.takim ? 2 : 1));
}

// Servetin parçaları: { para, yerler, evler, toplam }
export function servetDokumu(d, o) {
  let yerler = 0, evler = 0;
  d.kareler.forEach((k, no) => {
    if (k.sahip !== o) return;
    yerler += V.kareler[no].fiyat;
    evler += k.seviye * evFiyati(no);
  });
  const { para } = d.oyuncular[o];
  return { para, yerler, evler, toplam: para + yerler + evler };
}
const servet = (d, o) => servetDokumu(d, o).toplam;

const yerSatisi = (no) => Math.floor(V.kareler[no].fiyat * A.satisOrani);
const evSatisi = (no) => Math.floor(evFiyati(no) * A.satisOrani);
export function likit(d, o) {
  let t = d.oyuncular[o].para;
  d.kareler.forEach((k, no) => { if (k.sahip === o) t += yerSatisi(no) + k.seviye * evSatisi(no); });
  return t;
}

// Ortalamanın altındaki geridedir; iki kişide "rakipten az" ile aynıdır.
export function gerideMi(d, o) {
  const a = aktifler(d);
  return servet(d, o) * a.length < a.reduce((t, i) => t + servet(d, i), 0);
}

// Eşitlikte sırası en yakın olan seçilir.
export function rakipSec(d, o, enZengin) {
  const n = d.oyuncular.length;
  let b = -1;
  for (let k = 1; k < n; k++) {
    const i = (o + k) % n;
    if (d.oyuncular[i].elendi) continue;
    if (b < 0 || (enZengin ? servet(d, i) > servet(d, b) : servet(d, i) < servet(d, b))) b = i;
  }
  return b;
}

export const kurulabilir = (d, o, no) => V.kareler[no].tur === 'mulk' && d.kareler[no].sahip === o && takimTam(d, no)
  && d.kareler[no].seviye < A.enCokSeviye && d.oyuncular[o].para >= evBedeli(d, no);

export function satilabilir(d, o, no) {
  if (d.kareler[no].sahip !== o) return false;
  const k = V.kareler[no];
  return k.tur === 'ulasim' || takimKareleri(k.takim).every((n) => d.kareler[n].seviye === 0);
}

export const tasNo = (d, i) => (d.oyuncular[i].tas === undefined ? i : d.oyuncular[i].tas); // taşsız eski kayıtta koltuk sırası

// Geçerli bir takas mı? t: { kime, ver: [kare], al: [kare], para } (para > 0: teklif eden öder)
export function takasGecerli(d, kimden, t) {
  if (!Number.isInteger(t.kime) || t.kime === kimden || !d.oyuncular[t.kime] || d.oyuncular[t.kime].elendi || !Number.isInteger(t.para)) return false;
  const yerler = (l, sahip) => Array.isArray(l) && l.length <= 6 && new Set(l).size === l.length
    && l.every((no) => Number.isInteger(no) && no >= 0 && no < KARE_SAYISI && satilabilir(d, sahip, no));
  if (!yerler(t.ver, kimden) || !yerler(t.al, t.kime) || !(t.ver.length + t.al.length)) return false;
  return t.para >= 0 ? d.oyuncular[kimden].para >= t.para : d.oyuncular[t.kime].para >= -t.para;
}

function olay(d, tip, ek) {
  d.olayNo += 1;
  d.olaylar.push({ ...ek, olayNo: d.olayNo, tip });
  if (d.olaylar.length > OLAY_SAKLA) d.olaylar.splice(0, d.olaylar.length - OLAY_SAKLA);
}

// kimden / kime: koltuk, null (banka) ya da "kumbara"
function paraTasi(d, kimden, kime, tutar, neden) {
  if (tutar <= 0) return;
  if (kimden === 'kumbara') d.kumbara -= tutar;
  else if (kimden !== null) d.oyuncular[kimden].para -= tutar;
  if (kime === 'kumbara') d.kumbara += tutar;
  else if (kime !== null) d.oyuncular[kime].para += tutar;
  olay(d, 'para', { kimden, kime, tutar, neden });
}

function bitir(d, neden) {
  const dokum = d.oyuncular.map((p, i) => (p.elendi ? { para: 0, yerler: 0, evler: 0, toplam: 0 } : servetDokumu(d, i)));
  const sirala = (a, b) => dokum[b].toplam - dokum[a].toplam || dokum[b].para - dokum[a].para;
  const a = aktifler(d).sort((x, y) => sirala(x, y) || x - y);
  const kazananlar = a.filter((i) => sirala(a[0], i) === 0);
  const elenenler = d.oyuncular.map((_, i) => i).filter((i) => d.oyuncular[i].elendi)
    .sort((x, y) => d.oyuncular[y].elenmeNo - d.oyuncular[x].elenmeNo);
  d.asama = 'bitti';
  d.bekleyen = null;
  d.sonuc = { neden, siralama: [...a, ...elenenler], dokum };
  d.bitti = { kazananlar, puanlar: dokum.map((x) => x.toplam) };
  olay(d, 'bitti', {});
}

function siraBaslat(d) {
  d.insaSayisi = 0;
  d.kozOynandi = false;
  d.teklifHak = TEKLIF_HAKKI;
  d.bekleyen = null;
  d.asama = 'zar';
  const p = d.oyuncular[d.sira];
  if (p.mahsur && p.deneme >= A.firtinaEnCokDeneme) { p.mahsur = false; p.deneme = 0; }
}

function siraBitir(d) {
  const n = d.oyuncular.length, yer = (i) => (i - d.ilk + n) % n, simdiki = d.oyuncular[d.sira];
  if (d.tekrar && !simdiki.elendi && !simdiki.mahsur) { // çift atan bir daha atar
    d.tekrar = false;
    const hak = d.teklifHak, koz = d.kozOynandi;
    siraBaslat(d);
    d.teklifHak = hak; d.kozOynandi = koz;
    olay(d, 'tekrar', { o: d.sira });
    return;
  }
  d.tekrar = false; d.ciftSayi = 0;
  let y = d.sira;
  do y = (y + 1) % n; while (d.oyuncular[y].elendi);
  const yeniTur = yer(y) <= yer(d.sira);
  d.sira = y;
  if (yeniTur) {
    d.tur += 1;
    if (kiraKati(d) > kiraKati({ ...d, tur: d.tur - 1 })) olay(d, 'zam', {});
    if (d.sehirOlay && d.sehirOlay.bitis <= d.tur) d.sehirOlay = null;
    if ((d.tur - 1) % OLAY_ARALIK === 0) sehirOlayi(d);
  }
  olay(d, 'sira', { o: d.sira, tur: d.tur });
  siraBaslat(d);
}

// Olay sırası maç başında karılır; ekrana yalnız başlamış olay gider.
function sehirOlayi(d) {
  const l = d.sehirDeste;
  if (!l?.length) return;
  const x = l.shift();
  l.push(x);
  olay(d, 'sehir', { id: x.id, takim: x.takim });
  if (!SEHIR[x.id].anlik) { d.sehirOlay = { ...x, bitis: d.tur + OLAY_ARALIK }; return; }
  const a = aktifler(d);
  if (x.id === 'koz') for (const i of a) kozVer(d, i, x.kozlar[i % x.kozlar.length]);
  if (x.id === 'ikramiye') { const son = a.reduce((b, i) => (servet(d, i) < servet(d, b) ? i : b), a[0]); for (const i of a) paraTasi(d, null, i, i === son ? 200 : 80, 'ikramiye'); }
}

function kozVer(d, o, koz) {
  const p = d.oyuncular[o];
  if (p.koz.length >= KOZ_SINIRI) { paraTasi(d, null, o, KOZ_DOLU_PARA, 'kart'); return; }
  p.koz.push(koz);
  olay(d, 'koz', { o, koz });
}

function kozOyna(d, o, h, ctx) {
  const p = d.oyuncular[o], i = p.koz.indexOf(h.koz), no = h.kare, k = KOZLAR[h.koz];
  if (i < 0 || !k || d.kozOynandi || p.mahsur) return false;
  if (k.yer === 'sayi' ? !Number.isInteger(h.sayi) || h.sayi < 2 || h.sayi > 12 : no === undefined) return false;
  if (h.koz === 'taksi' && no === p.poz) return false;
  if (h.koz === 'zabita' && !(d.kareler[no].sahip !== null && d.kareler[no].sahip !== o && !muhurlu(d, no))) return false;
  if (h.koz === 'vitrin' && !(d.kareler[no].sahip === o && !isikli(d, no))) return false;
  p.koz.splice(i, 1);
  d.kozOynandi = true;
  olay(d, 'kozOyna', { o, koz: h.koz, kare: no ?? null, sayi: h.sayi ?? null });
  if (h.koz === 'zabita') d.kapali[no] = d.tur + KOZ_SURE;
  if (h.koz === 'vitrin') d.parlak[no] = d.tur + KOZ_SURE;
  if (h.koz === 'taksi') { yuru(d, (no - p.poz + KARE_SAYISI) % KARE_SAYISI); karedeIsle(d, ctx, false); }
  if (h.koz === 'ugur') {
    let a = Math.floor(h.sayi / 2), b = h.sayi - a;
    if (a === b && a > 1 && b < 6) { a -= 1; b += 1; }
    d.zar = [a, b];
    olay(d, 'zar', { o, a, b });
    yuru(d, h.sayi);
    karedeIsle(d, ctx, false);
  }
  return true;
}

// ---- Açık artırma: alınmayan yer herkese açılır. Süre yoksa herkes karar verene kadar bekler. ----
export const enAzTeklif = (b) => (b.kimde === null ? b.taban : b.teklif + IHALE_ADIM);
function ihaleAc(d, no) {
  const cekilen = [], taban = Math.ceil((V.kareler[no].fiyat * 0.5) / 10) * 10;
  d.asama = 'ihale';
  d.bekleyen = { tur: 'ihale', kare: no, taban, teklif: 0, kimde: null, cekilen };
  if (aktifler(d).filter((i) => d.oyuncular[i].para >= taban).length === 0) { insaKontrol(d); return; }
  olay(d, 'ihale', { kare: no });
  ihaleBak(d);
}
function ihaleBak(d) {
  const b = d.bekleyen;
  for (const i of aktifler(d)) if (i !== b.kimde && !b.cekilen.includes(i) && d.oyuncular[i].para < enAzTeklif(b)) b.cekilen.push(i);
  if (aktifler(d).some((i) => i !== b.kimde && !b.cekilen.includes(i))) return;
  const { kimde, teklif, kare } = b;
  olay(d, 'ihaleBitti', { o: kimde, kare, teklif });
  if (kimde !== null) { paraTasi(d, kimde, null, teklif, 'satinal'); sahiplen(d, kare, kimde); }
  insaKontrol(d);
}
function ihaleHamle(d, o, h) {
  const b = d.bekleyen;
  if (o === b.kimde || b.cekilen.includes(o)) return false;
  if (h.eylem === 'CEKIL') b.cekilen.push(o);
  else if (h.eylem === 'ARTIR' && Number.isInteger(h.tutar) && h.tutar % IHALE_ADIM === 0 && h.tutar >= enAzTeklif(b) && h.tutar <= d.oyuncular[o].para) {
    b.teklif = h.tutar;
    b.kimde = o;
    olay(d, 'artir', { o, tutar: h.tutar });
  } else return false;
  ihaleBak(d);
  return true;
}

function insaKontrol(d) {
  d.bekleyen = null;
  if (d.insaSayisi < A.turdaEnCokEv && V.kareler.some((k) => kurulabilir(d, d.sira, k.no))) d.asama = 'insa';
  else siraBitir(d);
}

function yerleriBosalt(d, o) {
  for (const k of d.kareler) if (k.sahip === o) { k.sahip = null; k.seviye = 0; }
  d.oyuncular[o].para = 0;
}

function ele(d, o, tip) {
  const p = d.oyuncular[o];
  p.elendi = true;
  p.elenmeNo = d.oyuncular.filter((x) => x.elendi).length;
  olay(d, tip, { o });
}

function iflas(d, alacakli) {
  const o = d.sira, p = d.oyuncular[o];
  if (alacakli !== null) paraTasi(d, null, alacakli, likit(d, o), 'iflas');
  olay(d, 'iflas', { o });
  yerleriBosalt(d, o);
  if (p.ikinciSans > 0) {
    p.ikinciSans -= 1;
    olay(d, 'ikinciSans', { o });
    paraTasi(d, null, o, V.ikinciSansPara, 'ikinciSans');
  } else {
    ele(d, o, 'elendi');
    if (aktifler(d).length === 1) { bitir(d, 'iflas'); return; }
  }
  siraBitir(d);
}

function odemeSonrasi(d, kaynak, no, alacakli) {
  const o = d.sira, k = V.kareler[no];
  if (kaynak === 'kira' && k.tur === 'mulk') {
    const bedel = k.fiyat * A.devralmaKati;
    if (takimKareleri(k.takim).every((n) => n === no || d.kareler[n].sahip === o) && d.oyuncular[o].para >= bedel) {
      d.asama = 'devral';
      d.bekleyen = { tur: 'devral', kare: no, bedel, alacakli };
      return;
    }
  }
  insaKontrol(d);
}

function ode(d, tutar, alacakli, kaynak, no) {
  const o = d.sira;
  if (d.oyuncular[o].para >= tutar) {
    paraTasi(d, o, alacakli === null ? 'kumbara' : alacakli, tutar, kaynak);
    odemeSonrasi(d, kaynak, no, alacakli);
  } else if (likit(d, o) >= tutar) {
    d.asama = 'borc';
    d.bekleyen = { tur: 'borc', tutar, alacakli, kaynak, kare: no };
  } else iflas(d, alacakli);
}

function firtinayaTasi(d) {
  const p = d.oyuncular[d.sira], bas = p.poz;
  p.poz = A.firtinaKaresi;
  p.mahsur = true;
  p.deneme = 0;
  d.tekrar = false;
  olay(d, 'tasin', { o: d.sira, bas, hedef: p.poz });
}

function yuru(d, adim) {
  const o = d.sira, p = d.oyuncular[o], ham = p.poz + adim;
  olay(d, 'yuru', { o, bas: p.poz, adim });
  p.poz = ((ham % KARE_SAYISI) + KARE_SAYISI) % KARE_SAYISI;
  if (adim > 0 && ham >= KARE_SAYISI) paraTasi(d, null, o, A.baslangicMaasi + (gerideMi(d, o) ? A.gerideMaasEki : 0), 'maas');
}

function karedeIsle(d, ctx, karttan) {
  const o = d.sira, p = d.oyuncular[o], no = p.poz, k = V.kareler[no];
  d.bekleyen = null;
  if (k.tur === 'mulk' || k.tur === 'ulasim') {
    const { sahip } = d.kareler[no];
    if (sahip === null) {
      if (p.para < k.fiyat) { ihaleAc(d, no); return; }
      d.asama = 'satinal';
      d.bekleyen = { tur: 'satinal', kare: no, fiyat: k.fiyat };
    } else if (sahip === o) insaKontrol(d);
    else {
      const tutar = kiraHesapla(d, no);
      if (!tutar) { olay(d, 'bedava', { o }); insaKontrol(d); return; }
      if (p.nazar < 1) { ode(d, tutar, sahip, 'kira', no); return; }
      const yari = Math.ceil(tutar / 2), l = likit(d, o);
      d.asama = 'kira';
      d.bekleyen = { tur: 'kira', kare: no, tutar, yari, alacakli: sahip, tamIflas: l < tutar, yariIflas: l < yari };
    }
  } else if (k.tur === 'kart' && !karttan) {
    if (!d.deste.length) d.deste = ctx.karistir(V.kartlar.map((x) => x.id));
    const kartId = d.deste.shift();
    d.asama = 'kart';
    d.bekleyen = { tur: 'kart', kartId };
    olay(d, 'kart', { id: kartId });
  } else if (k.tur === 'vergi') ode(d, k.tutar, null, 'fatura', no);
  else {
    if (k.tur === 'kumbara') paraTasi(d, 'kumbara', o, d.kumbara, 'kumbara');
    if (k.tur === 'yolkapali') firtinayaTasi(d);
    if (k.tur === 'firtina') kozVer(d, o, Object.keys(KOZLAR)[Math.floor(ctx.rastgele() * 4)]); // kar molası
    insaKontrol(d);
  }
}

function kartUygula(d, ctx) {
  const o = d.sira, p = d.oyuncular[o], kart = kartBul(d.bekleyen.kartId);
  d.bekleyen = null;
  const hareket = (adim) => { yuru(d, adim); karedeIsle(d, ctx, true); };
  switch (kart.etki) {
    case 'para':
      if (kart.deger < 0) { ode(d, -kart.deger, null, 'kart', p.poz); return; }
      paraTasi(d, null, o, kart.deger, 'kart');
      break;
    case 'rakipten': {
      const r = rakipSec(d, o, true);
      paraTasi(d, r, o, Math.min(kart.deger, d.oyuncular[r].para), 'kart');
      break;
    }
    case 'rakibe': ode(d, kart.deger, rakipSec(d, o, false), 'kart', p.poz); return;
    case 'git': hareket(((kart.hedef - p.poz + KARE_SAYISI) % KARE_SAYISI) || KARE_SAYISI); return;
    case 'ilerle': hareket(kart.deger); return;
    case 'firtina': firtinayaTasi(d); break;
    case 'nazar':
      if (p.nazar < A.nazarEnCok) { p.nazar += 1; olay(d, 'esya', { o, ne: 'nazar', adet: p.nazar }); }
      else paraTasi(d, null, o, A.nazarFazlasiPara, 'kart');
      break;
    case 'kure':
      if (p.kure < A.kureEnCok) { p.kure += 1; olay(d, 'esya', { o, ne: 'kure', adet: p.kure }); }
      else paraTasi(d, null, o, A.kureFazlasiPara, 'kart');
      break;
    case 'bakim': {
      const toplam = d.kareler.reduce((t, k) => t + (k.sahip === o ? k.seviye : 0), 0);
      if (toplam) { ode(d, toplam * kart.deger, null, 'kart', p.poz); return; }
      break;
    }
    case 'bedavaEv': {
      const aday = V.kareler.filter((k) => d.kareler[k.no].sahip === o && takimTam(d, k.no) && d.kareler[k.no].seviye < A.enCokSeviye)
        .sort((a, b) => a.fiyat - b.fiyat)[0];
      if (aday) evKoy(d, aday.no);
      else paraTasi(d, null, o, kart.deger, 'kart');
      break;
    }
    case 'koz': kozVer(d, o, kart.koz); break;
    case 'geride': paraTasi(d, null, o, gerideMi(d, o) ? kart.deger : kart.digerDeger, 'kart'); break;
    default:
  }
  insaKontrol(d);
}

function evKoy(d, no) {
  d.kareler[no].seviye += 1;
  olay(d, 'ev', { kare: no, seviye: d.kareler[no].seviye });
}

function sahiplen(d, no, o = d.sira) {
  d.kareler[no].sahip = o;
  olay(d, 'al', { o, kare: no });
  if (takimTam(d, no)) olay(d, 'takim', { o, takim: V.kareler[no].takim });
}

function borcKapat(d) {
  const b = d.bekleyen;
  if (d.oyuncular[d.sira].para < b.tutar) return;
  d.bekleyen = null;
  ode(d, b.tutar, b.alacakli, b.kaynak, b.kare);
}

export function yeniDurum(ayarlar, ctx) {
  const n = ctx.oyuncuSayisi, T = kisiTablosu(n);
  const ilk = Number.isInteger(ctx.baslayan) && ctx.baslayan >= 0 && ctx.baslayan < n ? ctx.baslayan : Math.floor(ctx.rastgele() * n);
  const d = {
    surum: V.surum, asama: 'tas', tur: 1, ilk, sira: ilk, kapali: {}, parlak: {}, sehirOlay: null, tekrar: false, ciftSayi: 0, kozOynandi: false,
    sehirDeste: ctx.karistir([...ctx.karistir(V.takimlar.map((t) => t.id)).slice(0, 3).map((takim) => ({ id: 'festival', takim })), { id: 'kar' }, { id: 'lodos' }, { id: 'tesvik' }, { id: 'tesvik' }, { id: 'ikramiye' }, { id: 'koz' }].map((x) => ({ ...x, kozlar: ctx.karistir(Object.keys(KOZLAR)) }))),
    oyuncular: Array.from({ length: n }, (_, i) => ({
      para: A.baslangicPara + T.siraEki[(i - ilk + n) % n], poz: 0, nazar: A.nazarBaslangic, kure: 0, mahsur: false, deneme: 0,
      ikinciSans: T.ikinciSansHakki, elendi: false, ayrildi: false, elenmeNo: null, tas: null, koz: [Object.keys(KOZLAR)[Math.floor(ctx.rastgele() * 4)]],
    })),
    kareler: V.kareler.map(() => ({ sahip: null, seviye: 0 })),
    kumbara: A.kumbaraBaslangic, deste: ctx.karistir(V.kartlar.map((k) => k.id)),
    zar: null, bekleyen: null, insaSayisi: 0, teklifHak: TEKLIF_HAKKI, olaylar: [], olayNo: 0, adim: 0, sonuc: null, bitti: null,
    sureMs: ayarlar?.sayac === 'kapali' ? 0 : T.kararSuresiSn * 1000, kararBitis: null,
  };
  return kapanis(d, ctx);
}

// Her kabul edilen değişiklikten sonra: adım numarası ve karar süresi.
function kapanis(d, ctx) {
  d.adim += 1;
  d.kararBitis = d.sureMs && !d.bitti ? ctx.simdi + d.sureMs + ANIMASYON_EK_MS + ({ kart: KART_EK_MS, tas: TAS_EK_MS, takas: TAKAS_EK_MS, ihale: IHALE_EK_MS - d.sureMs }[d.asama] ?? 0) : null;
  return d;
}

// Herkes taşını seçtiyse maç başlar.
function tasKontrol(d) {
  if (aktifler(d).some((i) => d.oyuncular[i].tas === null)) return;
  if (d.oyuncular[d.sira].elendi) d.sira = aktifler(d)[0];
  siraBaslat(d);
  olay(d, 'sira', { o: d.sira, tur: d.tur });
}

// Oyundan çıkma: "Pes et" ya da kurucunun kopan oyuncuyu çıkarması.
function cikar(d, o, neden) {
  const p = d.oyuncular[o];
  if (d.bitti) return;
  if (p.elendi) { p.ayrildi = true; return; }
  p.ayrildi = true;
  yerleriBosalt(d, o);
  ele(d, o, 'ayrildi');
  if (d.asama === 'takas' && d.bekleyen.kime === o) { d.asama = 'zar'; d.bekleyen = null; }
  if (aktifler(d).length === 1) bitir(d, neden);
  else if (d.asama === 'tas') tasKontrol(d);
  else if (d.sira === o) siraBitir(d);
  else if (d.asama === 'ihale') {
    const b = d.bekleyen;
    if (b.kimde === o) Object.assign(b, { kimde: null, teklif: 0, cekilen: [] });
    ihaleBak(d);
  }
  else if (d.bekleyen?.alacakli === o) insaKontrol(d);
}

// Güncellemeden önce, eski tahtada başlamış maç sürdürülemez.
const eskiMi = (d) => d.kareler.length !== KARE_SAYISI;

// Önceki sürümde başlamış maçta yeni alanlar bulunmaz.
function tamamla(d) {
  d.kapali ??= {};
  d.parlak ??= {};
  for (const p of d.oyuncular) p.koz ??= [];
  return d;
}

// Saf kural motoru: geçersiz hamlede null döner, girdiyi değiştirmez.
export function uygula(durum, o, h, ctx) {
  if (!h || typeof h !== 'object' || typeof h.eylem !== 'string' || durum.asama === 'bitti' || eskiMi(durum)) return null;
  if (!Number.isInteger(o) || !durum.oyuncular[o] || durum.oyuncular[o].elendi) return null;
  const no = h.kare;
  if (no !== undefined && (!Number.isInteger(no) || no < 0 || no >= KARE_SAYISI)) return null;
  const d = tamamla(kopya(durum));
  if (h.eylem === 'PES') { cikar(d, o, 'pes'); return kapanis(d, ctx); }
  if (d.asama === 'tas') {
    if (h.eylem !== 'TAS' || !Number.isInteger(h.tas) || !TASLAR[h.tas] || d.oyuncular.some((p) => !p.elendi && p.tas === h.tas)) return null;
    d.oyuncular[o].tas = h.tas;
    olay(d, 'tas', { o, tas: h.tas });
    tasKontrol(d);
    return kapanis(d, ctx);
  }
  if (d.asama === 'takas') return takasYanit(d, o, h.eylem) ? kapanis(d, ctx) : null;
  if (d.asama === 'ihale') return ihaleHamle(d, o, h) ? kapanis(d, ctx) : null;
  if (d.sira !== o) return null;
  if (h.eylem === 'KOZ') return d.asama === 'zar' && kozOyna(d, o, h, ctx) ? kapanis(d, ctx) : null;
  if (h.eylem === 'TEKLIF') {
    const t = { kime: h.kime, ver: h.ver, al: h.al, para: h.para };
    if (d.asama !== 'zar' || !(d.teklifHak > 0) || !takasGecerli(d, o, t)) return null;
    d.teklifHak -= 1;
    d.asama = 'takas';
    d.bekleyen = { tur: 'takas', kimden: o, kime: t.kime, ver: [...t.ver], al: [...t.al], para: t.para };
    olay(d, 'teklif', { o, kime: t.kime });
    return kapanis(d, ctx);
  }
  return isle(d, o, h.eylem, no, ctx) ? kapanis(d, ctx) : null;
}

function takasYanit(d, o, eylem) {
  const b = d.bekleyen;
  if (eylem === 'TAKAS_IPTAL' ? o !== b.kimden : o !== b.kime || (eylem !== 'TAKAS_KABUL' && eylem !== 'TAKAS_RED')) return false;
  d.asama = 'zar';
  d.bekleyen = null;
  olay(d, 'takas', { o: b.kime, kimden: b.kimden, sonuc: { TAKAS_KABUL: 'kabul', TAKAS_RED: 'red', TAKAS_IPTAL: 'iptal' }[eylem] });
  if (eylem !== 'TAKAS_KABUL') return true;
  if (b.para > 0) paraTasi(d, b.kimden, b.kime, b.para, 'takas');
  else paraTasi(d, b.kime, b.kimden, -b.para, 'takas');
  for (const [l, yeni] of [[b.ver, b.kime], [b.al, b.kimden]]) for (const no of l) sahiplen(d, no, yeni);
  return true;
}

function isle(d, o, eylem, no, ctx) {
  const p = d.oyuncular[o], b = d.bekleyen;
  switch (`${d.asama}:${eylem}`) {
    case 'zar:ZAR_AT': {
      const at = () => Math.min(5, Math.floor(ctx.rastgele() * 6)) + 1;
      const z = [at(), at()], cift = z[0] === z[1];
      d.zar = z;
      olay(d, 'zar', { o, a: z[0], b: z[1] });
      if (p.mahsur) {
        if (!cift) { p.deneme += 1; insaKontrol(d); return true; }
        p.mahsur = false;
        p.deneme = 0;
      } else if (cift) {
        paraTasi(d, null, o, A.ciftBonusu, 'cift');
        d.ciftSayi = (d.ciftSayi ?? 0) + 1;
        d.tekrar = d.ciftSayi < 3; // en çok iki kez üst üste
      }
      yuru(d, z[0] + z[1]);
      karedeIsle(d, ctx, false);
      return true;
    }
    case 'zar:FIRTINA_ODE':
      if (!p.mahsur || p.para < A.firtinaUcreti) return false;
      paraTasi(d, o, 'kumbara', A.firtinaUcreti, 'firtina');
      p.mahsur = false;
      p.deneme = 0;
      return true;
    case 'zar:FIRTINA_KUREK':
      if (!p.mahsur || p.kure < 1) return false;
      p.kure -= 1;
      p.mahsur = false;
      p.deneme = 0;
      olay(d, 'esya', { o, ne: 'kure', adet: p.kure });
      return true;
    case 'kart:KART_TAMAM': kartUygula(d, ctx); return true;
    case 'satinal:AL':
      if (p.para < b.fiyat) return false;
      paraTasi(d, o, null, b.fiyat, 'satinal');
      sahiplen(d, b.kare);
      insaKontrol(d);
      return true;
    case 'devral:DEVRAL':
      if (p.para < b.bedel) return false;
      paraTasi(d, o, b.alacakli, b.bedel, 'devral');
      sahiplen(d, b.kare);
      insaKontrol(d);
      return true;
    case 'satinal:GEC': ihaleAc(d, b.kare); return true;
    case 'devral:GEC': insaKontrol(d); return true;
    case 'kira:KIRA_ODE': ode(d, b.tutar, b.alacakli, 'kira', b.kare); return true;
    case 'kira:NAZAR':
      if (p.nazar < 1) return false;
      p.nazar -= 1;
      olay(d, 'nazar', { o, adet: p.nazar });
      ode(d, b.yari, b.alacakli, 'kira', b.kare);
      return true;
    case 'borc:EV_SAT':
      if (no === undefined || d.kareler[no].sahip !== o || d.kareler[no].seviye < 1) return false;
      d.kareler[no].seviye -= 1;
      olay(d, 'sat', { kare: no, seviye: d.kareler[no].seviye, neyi: 'ev' });
      paraTasi(d, null, o, evSatisi(no), 'satis');
      borcKapat(d);
      return true;
    case 'borc:MULK_SAT':
      if (no === undefined || !satilabilir(d, o, no)) return false;
      d.kareler[no].sahip = null;
      olay(d, 'sat', { kare: no, seviye: 0, neyi: 'yer' });
      paraTasi(d, null, o, yerSatisi(no), 'satis');
      borcKapat(d);
      return true;
    case 'insa:EV_KUR':
      if (no === undefined || d.insaSayisi >= A.turdaEnCokEv || !kurulabilir(d, o, no)) return false;
      paraTasi(d, o, null, evBedeli(d, no), 'ev');
      d.insaSayisi += 1;
      evKoy(d, no);
      insaKontrol(d);
      return true;
    case 'insa:TUR_BITIR': siraBitir(d); return true;
    default: return false;
  }
}

// Süre dolunca yapılacak hamle.
export function kendiliginden(d) {
  const b = d.bekleyen, o = d.sira;
  switch (d.asama) {
    case 'zar': return { eylem: 'ZAR_AT' };
    case 'kart': return { eylem: 'KART_TAMAM' };
    case 'satinal': case 'devral': return { eylem: 'GEC' };
    case 'kira': return { eylem: b.tamIflas && !b.yariIflas ? 'NAZAR' : 'KIRA_ODE' };
    case 'insa': return { eylem: 'TUR_BITIR' };
    case 'borc': {
      const benim = V.kareler.map((k) => k.no).filter((no) => d.kareler[no].sahip === o);
      const ucuz = (l, f) => l.sort((x, y) => f(x) - f(y))[0];
      const fiyat = (no) => V.kareler[no].fiyat;
      const mulk = ucuz(benim.filter((no) => V.kareler[no].tur === 'mulk' && !takimTam(d, no)), fiyat);
      const ulasim = benim.find((no) => V.kareler[no].tur === 'ulasim');
      const ev = ucuz(benim.filter((no) => d.kareler[no].seviye > 0), evFiyati);
      if (mulk === undefined && ulasim === undefined && ev !== undefined) return { eylem: 'EV_SAT', kare: ev };
      return { eylem: 'MULK_SAT', kare: mulk ?? ulasim ?? ucuz(benim, fiyat) };
    }
    default: return null;
  }
}

function zaman(durum, ctx) {
  if (durum.bitti || eskiMi(durum) || durum.kararBitis === null || ctx.simdi < durum.kararBitis) return null;
  let o = durum.sira, d = durum;
  if (d.asama === 'takas') return uygula(d, d.bekleyen.kime, { eylem: 'TAKAS_RED' }, ctx);
  if (d.asama === 'ihale') { // süre doldu: susanlar çekilir
    while (d.asama === 'ihale') { const b = d.bekleyen; d = uygula(d, aktifler(d).find((i) => i !== b.kimde && !b.cekilen.includes(i)), { eylem: 'CEKIL' }, ctx); }
    return d;
  }
  if (d.asama === 'tas') {
    while (d.asama === 'tas') {
      o = aktifler(d).find((i) => d.oyuncular[i].tas === null);
      const bos = TASLAR.map((_, i) => i).filter((i) => !d.oyuncular.some((p) => !p.elendi && p.tas === i));
      d = uygula(d, o, { eylem: 'TAS', tas: bos[Math.floor(ctx.rastgele() * bos.length)] }, ctx);
    }
    return d;
  }
  do {
    const y = uygula(d, o, kendiliginden(d), ctx);
    if (!y) return d === durum ? null : d;
    d = y;
  } while (d.asama === 'borc' && d.sira === o);
  return d;
}

function ayril(durum, o, ctx) {
  if (eskiMi(durum)) return durum;
  const d = tamamla(kopya(durum));
  cikar(d, o, 'ayrilma');
  return kapanis(d, ctx);
}

// Gizli tek bilgi destenin sırasıdır; görünüme konmaz.
function gorunum(d, oyuncu, ctx) {
  if (eskiMi(d)) return { eski: true, asama: 'eski', adim: 'eski', olaylar: [], olayNo: 0, bitti: null, siraSende: false, kalanMs: null };
  let bekleyen = d.bekleyen;
  if (d.asama === 'kart') {
    const { etki } = kartBul(bekleyen.kartId);
    if (etki === 'rakipten' || etki === 'rakibe') bekleyen = { ...bekleyen, hedef: rakipSec(d, d.sira, etki === 'rakipten') };
  }
  return {
    asama: d.asama, tur: d.tur, ilk: d.ilk, sira: d.sira, oyuncular: d.oyuncular, kareler: d.kareler,
    kumbara: d.kumbara, zar: d.zar, bekleyen, insaSayisi: d.insaSayisi, teklifHak: d.teklifHak ?? 0, olaylar: d.olaylar, olayNo: d.olayNo,
    kapali: d.kapali ?? {}, parlak: d.parlak ?? {}, sehirOlay: d.sehirOlay ?? null, tekrar: !!d.tekrar, kozOynandi: !!d.kozOynandi,
    sonuc: d.sonuc, bitti: d.bitti, adim: String(d.adim),
    siraSende: !d.bitti && (d.asama === 'tas' ? !d.oyuncular[oyuncu]?.elendi && d.oyuncular[oyuncu]?.tas === null : d.asama === 'ihale' ? !d.oyuncular[oyuncu]?.elendi && d.bekleyen.kimde !== oyuncu && !d.bekleyen.cekilen.includes(oyuncu) : (d.asama === 'takas' ? d.bekleyen.kime : d.sira) === oyuncu),
    kalanMs: d.kararBitis === null ? null : Math.max(0, d.kararBitis - ctx.simdi),
  };
}

// ================================================================ ekran

const GORSEL = './gorsel/';
const SEKIL = V.piyonlar;
const YERLESIM = {
  1: [32, [[0, -6]]], 2: [27, [[-15, -6], [15, -6]]], 3: [22, [[-21, -6], [0, -6], [21, -6]]],
  4: [21, [[-12, -13], [12, -13], [-12, 9], [12, 9]]],
  6: [20, [[-21, -12], [0, -12], [21, -12], [-21, 10], [0, 10], [21, 10]]],
};

const resim = (ad, sinif) => e('img', { src: `${GORSEL}${ad}.svg`, alt: '', draggable: 'false', sinif });
const evResmi = (seviye) => ['', 'ev-1', 'ev-2', 'konak'][seviye];
const kareAdi = (no) => V.kareler[no].ad;
const para = (n) => e('span', { sinif: 'hh-para' }, resim('altin'), String(n));

let E = null; // o an çizili ekran

function kur(kok, g, api) {
  const n = g.oyuncular.length;
  const kareler = V.kareler.map((k) => {
    const serit = e('span', { sinif: 'hh-serit' });
    const alt = e('span', { sinif: 'hh-fiyat' });
    const rozet = e('img', { alt: '', sinif: 'hh-rozet', hidden: true });
    const ev = e('img', { alt: '', sinif: 'hh-ev', hidden: true });
    const el = e('button', { type: 'button', sinif: `hh-kare hh-${k.tur}`, 'aria-label': k.ad, tikla: () => kareyeDokun(k.no) },
      serit, resim(`kare-${k.simge}`, 'hh-simge'), e('span', { sinif: 'hh-ad', metin: k.kisa }), alt, rozet, ev);
    const [r, s] = konum(k.no);
    el.style.gridArea = `${r + 1} / ${s + 1}`;
    if (k.takim) serit.style.background = V.takimlar.find((t) => t.id === k.takim).renk;
    else serit.hidden = true;
    return { el, alt, rozet, ev };
  });
  const piyonlar = g.oyuncular.map((_, i) => e('span', { sinif: 'hh-piyon' + (i === api.ben ? ' hh-benim' : '') }, resim(`piyon-${i + 1}`)));
  g.oyuncular.forEach((_, i) => piyonlar[i].append(e('span', { sinif: 'hh-piyon-tas' })));
  const zarlar = [resim('zar-1', 'hh-zar'), resim('zar-6', 'hh-zar')];
  const kisiler = g.oyuncular.map((_, i) => {
    const tutar = e('b', { sinif: 'hh-tutar' }), servetYazi = e('small', { sinif: 'hh-servet' }), alt = e('span', { sinif: 'hh-esya' }), rozet = resim(`rozet-${i + 1}`, 'hh-kisi-rozet');
    const el = e('button', { type: 'button', sinif: 'hh-kisi', tikla: () => kisiPenceresi(i) },
      rozet, e('span', { sinif: 'hh-kisi-yazi' }, e('span', { sinif: 'hh-kisi-ad', metin: api.adlar[i] }), e('span', { sinif: 'hh-tutar-satir' }, tutar, servetYazi)), alt);
    el.style.setProperty('--renk', SEKIL[i].renk);
    return { el, tutar, servetYazi, rozet, alt };
  });
  const u = {
    kok, kareler, piyonlar, zarlar, kisiler, zam: e('div', { sinif: 'hh-zam' }),
    sehir: e('button', { type: 'button', sinif: 'hh-sehir', hidden: true, tikla: () => { const o = E?.g?.sehirOlay; if (o) bildir(`${SEHIR[o.id].ad}: ${olayMetni(o)}.`); } }),
    kumbara: e('div', { sinif: 'hh-kumbara' }), kutu: e('div', { sinif: 'hh-kutu' }), afis: e('div', { sinif: 'hh-afis', hidden: true }),
    ileti: e('p', { sinif: 'hh-ileti', 'aria-live': 'polite' }), sure: e('span', { sinif: 'sayac hh-sure' }), dugmeler: e('div', { sinif: 'hh-dugmeler' }),
    sonuc: e('div', { sinif: 'hh-sonuc', hidden: true }),
    kuyruk: [], calisiyor: false, atla: false, uyandir: null, g: null, api, resimler: new Map(), onTas: null, secim: e('div', { sinif: 'hh-secim', hidden: true }), s3: null,
  };
  try {
    u.s3 = sahne3Kur({
      V, oyuncular: n, renkler: SEKIL.slice(0, n).map((s) => s.renk), azalt: () => sade(u),
      yerlesti(kareYerleri, tasYerleri, ortaKutu) {
        kareYerleri.forEach(([x0, y0, x1, y1], no) => { const st = kareler[no].el.style; st.left = `${x0}px`; st.top = `${y0}px`; st.width = `${x1 - x0}px`; st.height = `${y1 - y0}px`; });
        tasYerleri.forEach(([x, y], i) => { piyonlar[i].style.left = `${x}px`; piyonlar[i].style.top = `${y}px`; });
        if (ortaKutu) { const st = u.orta.style, w = Math.min(250, ortaKutu.w); st.left = `${ortaKutu.x + (ortaKutu.w - w) / 2}px`; st.top = `${ortaKutu.y}px`; st.width = `${w}px`; st.height = `${ortaKutu.h}px`; if (u.buyutec) u.buyutec.style.top = `${ortaKutu.y + ortaKutu.h - 54}px`; }
      },
    });
  } catch (h) { console.error('3B sahne açılamadı, düz tahtayla sürüyor', h); }
  u.gosterge = e('div', { sinif: 'hh-gosterge' }, u.zam, u.sehir, u.kumbara);
  u.orta = e('div', { sinif: 'hh-orta' }, u.s3 ? null : u.gosterge, e('div', { sinif: 'hh-zarlar' }, zarlar), u.kutu, u.afis);
  u.katman = e('div', { sinif: 'hh-katman' }, piyonlar);
  u.tahta = e('div', { sinif: 'hh-tahta' }, u.s3?.tuval, kareler.map((k) => k.el), u.orta, u.katman);
  if (u.s3) cevirmeBagla(u);
  else u.tahta.addEventListener('pointerdown', () => atlat(u));
  u.panel = e('div', { sinif: 'hh-panel' }, e('div', { sinif: 'hh-ileti-satir' }, u.ileti, u.sure), u.secim, u.dugmeler);
  u.kok.replaceChildren(...[u.sonuc, e('div', { sinif: `hh-kisiler${n === 2 ? ' hh-iki' : ''}` }, kisiler.map((k) => k.el)), u.s3 ? u.gosterge : null, u.tahta, u.panel].filter(Boolean));
  u.kok.classList.toggle('hh-kalabalik', n > 3);
  u.kok.classList.toggle('hh-3b', !!u.s3);
  return u;
}

function atlat(u) {
  if (!u.calisiyor) return;
  u.atla = true;
  u.s3?.atla();
  u.uyandir?.();
}

// Tahtayı parmakla sağa sola çevirme; sürükleme kareye dokunma sayılmaz.
function cevirmeBagla(u) {
  let cevrildi = false, k = 1;
  const t = u.tahta, parmak = new Map();
  const buyut = (yeni) => { k = yeni; u.buyutec.textContent = k > 1.05 ? '⤢' : '🔍'; u.buyutec.setAttribute('aria-label', k > 1.05 ? 'Bütün tahtayı göster' : 'Taşıma yaklaş'); };
  u.buyutec = e('button', { type: 'button', sinif: 'hh-buyutec', tikla: () => buyut(u.s3.tasaBak(u.api.ben)) });
  buyut(1);
  t.append(u.buyutec);
  t.addEventListener('pointerdown', (o) => { if (!parmak.size) cevrildi = false; if (parmak.size < 2) parmak.set(o.pointerId, [o.clientX, o.clientY]); });
  t.addEventListener('pointermove', (o) => {
    const p = parmak.get(o.pointerId);
    if (!p || u.kok.classList.contains('hh-secimde')) return;
    const dx = o.clientX - p[0], dy = o.clientY - p[1];
    if (parmak.size === 1 && !cevrildi && Math.hypot(dx, dy) < 9) return;
    cevrildi = true;
    if (parmak.size === 2) {
      const [a, b] = parmak.values(), once = Math.hypot(a[0] - b[0], a[1] - b[1]), oteki = p === a ? b : a;
      buyut(u.s3.yakinlas(Math.hypot(o.clientX - oteki[0], o.clientY - oteki[1]) / Math.max(20, once), dx / 2, dy / 2));
    } else if (k > 1.05) u.s3.yakinlas(1, dx, dy);
    else u.s3.cevir(dx);
    parmak.set(o.pointerId, [o.clientX, o.clientY]);
  });
  for (const ad of ['pointerup', 'pointercancel', 'pointerleave']) t.addEventListener(ad, (o) => { if (parmak.delete(o.pointerId) && ad === 'pointerup' && !cevrildi) atlat(u); });
  t.addEventListener('click', (o) => { if (cevrildi) { o.stopPropagation(); cevrildi = false; } }, true);
}

// Taşın küçük 3B resmi hazırsa adresi, değilse boş; hazır olunca "sonra" çağrılır.
function tasResmi(u, tas, renk, sonra) {
  if (!u.s3) return '';
  const ad = `${tas}|${renk}`;
  if (!u.resimler.get(ad)) {
    const r = u.s3.kucukResim(tas, renk);
    if (r) u.resimler.set(ad, r);
    else tasIste(tas).then(() => setTimeout(() => { if (E === u && u.s3.kucukResim(tas, renk)) sonra(); }));
  }
  return u.resimler.get(ad) ?? '';
}

function ciz(kok, g, api) {
  if (g.eski) {
    kapat();
    kok.replaceChildren(e('div', { sinif: 'kart' }, e('p', { metin: 'Han Hamam’ın tahtası yenilendi: artık İstanbul semtlerinde oynanıyor. Bu maç eski tahtada başlamıştı, sürdürülemiyor. Menüden bitirip yeni maç başlatın.' })));
    return;
  }
  if (E?.kok !== kok || !E.tahta.isConnected && E.g) {
    kapat();
    E = kur(kok, g, api);
  }
  const u = E, yeni = api.yeniOlaylar(g.olaylar);
  u.api = api;
  if (!u.g || document.hidden || !yeni.length) {
    if (!u.calisiyor) { tamCiz(u, g); return; }
    if (document.hidden) { u.kuyruk = []; atlat(u); }
  }
  u.kuyruk.push({ g, yeni });
  if (u.kuyruk.length > 2) atlat(u);
  if (!u.calisiyor) kuyrukIsle(u);
}

async function kuyrukIsle(u) {
  u.calisiyor = true;
  u.kok.classList.add('hh-oynuyor');
  while (u.kuyruk.length && E === u) {
    const { g, yeni } = u.kuyruk.shift();
    u.atla = u.kuyruk.length > 1 || document.hidden;
    try { for (const o of yeni) { if (E !== u) return; await oynat(u, o, g); } } catch (h) { console.error('Han Hamam efekti', h); }
    if (E !== u) return;
    if (!u.kuyruk.length) u.calisiyor = false;
    tamCiz(u, g);
  }
  u.calisiyor = false;
  u.kok.classList.remove('hh-oynuyor');
}

const sade = (u) => !!u.api.efekt.azalt?.();
function bekle(u, ms) {
  if (u.atla || E !== u) return Promise.resolve();
  return new Promise((t) => {
    const z = setTimeout(son, sade(u) ? Math.min(ms, 150) : ms);
    function son() { clearTimeout(z); u.uyandir = null; t(); }
    u.uyandir = son;
  });
}
function canlan(u, el, kareler, sure, ek) {
  if (u.atla || sade(u)) return;
  el.animate(kareler, { duration: sure, easing: 'ease-out', ...ek });
}

// ---- Tek tek parçalar ----
function kareCiz(u, d, no) {
  const k = V.kareler[no], x = d.kareler[no], p = u.kareler[no];
  p.rozet.hidden = x.sahip === null;
  p.el.style.borderColor = x.sahip === null ? '' : SEKIL[x.sahip].renk;
  if (x.sahip !== null) p.rozet.src = `${GORSEL}rozet-${x.sahip + 1}.svg`;
  p.ev.hidden = !x.seviye;
  if (x.seviye) p.ev.src = `${GORSEL}${evResmi(x.seviye)}.svg`;
  p.alt.textContent = !k.fiyat ? (k.tur === 'vergi' ? `-${k.tutar}` : k.tur === 'kumbara' ? String(d.kumbara) : k.tur === 'baslangic' ? `+${A.baslangicMaasi}` : '')
    : x.sahip === null ? String(k.fiyat) : `kira ${kiraHesapla(d, no)}`;
  p.el.classList.toggle('hh-sahipli', x.sahip !== null);
  if (u.s3) {
    if (!u.yuzD) queueMicrotask(() => { const s = u.yuzD; u.yuzD = null; if (E === u) yuzVer(u, s); });
    u.yuzD = d;
  }
}
function yuzVer(u, d) { // 3B tahtanın yazıları, sahip renkleri ve evleri
  u.s3.kareleriVer(V.kareler.map((k, no) => ({
    yazi: k.tur === 'kumbara' ? '' : u.kareler[no].alt.textContent, renk: d.kareler[no].sahip === null ? null : SEKIL[d.kareler[no].sahip].renk, seviye: d.kareler[no].seviye,
    isaret: muhurlu(d, no) ? 'muhur' : isikli(d, no) ? 'isik' : d.sehirOlay?.id === 'festival' && d.sehirOlay.takim === k.takim ? 'festival' : null,
  })));
  u.s3.hava(d.sehirOlay?.id ?? null);
}

function piyonlariDiz(u, d) {
  const yer = new Map();
  d.oyuncular.forEach((p, i) => { if (!p.elendi) yer.set(p.poz, [...(yer.get(p.poz) ?? []), i]); });
  d.oyuncular.forEach((p, i) => { u.piyonlar[i].hidden = p.elendi; const t = tasNo(d, i); u.piyonlar[i].lastChild.textContent = t === null ? '' : TASLAR[t].emoji; });
  if (u.s3) {
    d.oyuncular.forEach((_, i) => u.s3.tasVer(i, tasNo(d, i)));
    u.s3.diz(yer, d.oyuncular.map((_, i) => i).filter((i) => d.oyuncular[i].elendi));
    u.s3.siradaki(d.bitti || d.asama === 'tas' ? -1 : d.sira);
    return;
  }
  for (const [no, l] of yer) {
    let [boy, yerler] = YERLESIM[l.length === 5 ? 6 : l.length];
    // Başlangıç karesinde herkes toplanır; piyonlar yukarı sıkışır, karenin adı altta okunur kalır.
    if (V.kareler[no].tur === 'baslangic' && u.tahta.clientHeight) {
      const h = u.tahta.clientHeight / SATIR, iki = l.length > 3, sigan = (h - 15) / (iki ? 2 : 1);
      boy = Math.max(13, Math.min(boy, sigan));
      const ust = 3 + boy / 2 - h / 2;
      if (iki && h < 50) {
        // Kısa ekranda iki sıra adı örter: hafifçe üst üste binen tek sıra.
        boy = 16;
        const ara = (u.tahta.clientWidth / SUTUN - 4 - boy) / (l.length - 1);
        yerler = l.map((_, s) => [(s - (l.length - 1) / 2) * ara, 4 + boy / 2 - h / 2]);
      } else yerler = yerler.map(([dx], s) => [dx, iki && s >= yerler.length / 2 ? ust + boy : ust]);
    }
    l.forEach((i, s) => piyonKoy(u, i, no, yerler[s], boy));
  }
  u.piyonlar.forEach((p, i) => p.classList.toggle('hh-sirada', i === d.sira && !d.bitti));
  V.kareler.forEach((k, no) => { if (k.tur === 'baslangic') u.kareler[no].el.classList.toggle('hh-dolu', yer.has(no)); });
}
function piyonKoy(u, i, no, [dx, dy], boy) {
  const [r, s] = konum(no), st = u.piyonlar[i].style;
  st.left = `calc(${(s + 0.5) * (100 / SUTUN)}% + ${dx * 0.75}px)`;
  st.top = `calc(${(r + 0.5) * (100 / SATIR)}% + ${dy}px)`;
  st.width = st.height = `${boy}px`;
}

function kisiCiz(u, d, i) {
  const p = d.oyuncular[i], k = u.kisiler[i];
  k.tutar.textContent = p.elendi ? (p.ayrildi ? 'ayrıldı' : 'elendi') : String(p.para);
  const s = servet(d, i);
  k.servetYazi.textContent = p.elendi ? '' : `servet ${s < 10000 ? s : `${Math.floor(s / 1000)}B`}`; // dar kutuya sığsın; tamı kişi penceresinde
  const tas = tasNo(d, i), kucuk = tas === null ? '' : tasResmi(u, tas, SEKIL[i].renk, () => kisiCiz(u, u.g, i));
  k.rozet.classList.toggle('hh-tasli', !!kucuk);
  if (kucuk) k.rozet.src = kucuk;
  k.alt.replaceChildren(...Array.from({ length: p.nazar }, () => resim('nazar')), ...Array.from({ length: p.kure }, () => resim('kar-kuregi')), ...(!p.elendi && (p.koz ?? []).length ? [e('span', { sinif: 'hh-koz-say', metin: `🃏${p.koz.length}` })] : []));
  k.el.classList.toggle('hh-elendi', p.elendi);
  k.el.classList.toggle('hh-sirada', i === d.sira && !d.bitti);
  k.el.setAttribute('aria-label', `${u.api.adlar[i]}, ${p.elendi ? 'oyun dışı' : `${p.para} Altın`}`);
}

function gostergeCiz(u, d) {
  u.zam.textContent = `Kiralar ×${katYaz(d)}`;
  u.kumbara.replaceChildren(resim('kare-kumbara'), String(d.kumbara));
  const o = d.sehirOlay;
  u.sehir.hidden = !o;
  if (o) u.sehir.replaceChildren(`${SEHIR[o.id].simge} ${o.id === 'festival' ? V.takimlar.find((t) => t.id === o.takim).ad : SEHIR[o.id].ad}`, e('b', { metin: `${Math.max(1, o.bitis - d.tur)} tur` }));
  u.kok.classList.toggle('hh-son-bolum', kiraKati(d) >= 2);
}

function tamCiz(u, g) {
  u.g = kopya(g);
  u.afis.hidden = true;
  V.kareler.forEach((k) => kareCiz(u, g, k.no));
  piyonlariDiz(u, g);
  g.oyuncular.forEach((_, i) => kisiCiz(u, g, i));
  gostergeCiz(u, g);
  if (g.zar) g.zar.forEach((z, i) => { u.zarlar[i].src = `${GORSEL}zar-${z}.svg`; });
  if (g.zar) u.s3?.zarKoy(g.zar);
  u.s3?.izle(null);
  kararCiz(u, g);
}

// ---- Karar alanı: ortadaki kutu ve alttaki düğmeler ----
function kareKarti(g, no, baslik) {
  const k = V.kareler[no], x = g.kareler[no], takim = V.takimlar.find((t) => t.id === k.takim);
  const tepe = e('div', { sinif: 'hh-kart-tepe' }, resim(`kare-${k.simge}`), e('strong', { metin: k.ad }));
  if (takim) tepe.style.borderColor = takim.renk;
  const takimda = takim && baslik ? takimKareleri(k.takim).filter((n) => g.kareler[n].sahip === (x.sahip ?? g.sira)).length : 0;
  const satir = (ad, deger, su) => e('div', { sinif: su ? 'hh-simdi' : '' }, e('span', { metin: ad }), e('b', { metin: String(deger) }));
  const l = [];
  if (k.tur === 'mulk') {
    const tam = takimTam(g, no);
    ['Kira', 'Takım tamam', ...V.seviyeAdlari.slice(1)].forEach((ad, i) => l.push(satir(ad, k.kira[i], x.sahip !== null && (tam ? i === x.seviye + 1 : i === 0))));
    l.push(satir('Ev fiyatı', takim.evFiyat));
    if (baslik) l.push(e('div', { sinif: 'hh-takim-durum' }, e('span', { metin: `${takim.ad} takımı` }), e('b', { metin: `${takimda}/${takimKareleri(k.takim).length}` })), e('p', { sinif: 'hh-takim-yerler', metin: takimKareleri(k.takim).filter((n) => n !== no).map((n) => `${V.kareler[n].kisa}: ${g.kareler[n].sahip === null ? 'boş' : E.api.adlar[g.kareler[n].sahip]}`).join(' · ') }));
  } else if (k.tur === 'ulasim') {
    const adet = x.sahip === null ? 0 : V.kareler.filter((q) => q.tur === 'ulasim' && g.kareler[q.no].sahip === x.sahip).length;
    k.kira.forEach((kira, i) => l.push(satir(i ? `${i + 1} hat aynı kişide` : 'Kira (tek hat)', kira, adet === i + 1)));
  }
  return e('div', { sinif: 'hh-tapu' }, baslik ? e('p', { sinif: 'hh-tapu-ust', metin: baslik }) : null, tepe, e('div', { sinif: 'hh-tablo' }, l));
}

function kartKutusu(g, u) {
  const k = kartBul(g.bekleyen.kartId), n = g.oyuncular.length, { hedef } = g.bekleyen;
  return e('div', { sinif: 'hh-surpriz' }, resim('kare-paket'), e('strong', { metin: k.baslik }), e('p', { metin: n > 2 && k.metinCok ? k.metinCok : k.metin }),
    n > 2 && hedef !== undefined ? e('p', { sinif: 'hh-hedef', metin: `Hedef: ${u.api.adlar[hedef]}` }) : null);
}

// ---- Taş seçme ----
let sonTas = null;
try { sonTas = Number(localStorage.getItem('yo:emlak-tas') ?? NaN); } catch { /* kayıt kapalı */ }
function secimKapat(u) {
  if (u.secim.hidden) return;
  u.secim.hidden = true;
  u.kok.classList.remove('hh-secimde');
  u.s3?.vitrinAc(null);
}
function tasSecimi(u, g, gonder) {
  const { ben, adlar } = u.api, benim = g.oyuncular[ben].tas, renk = SEKIL[ben].renk;
  const alan = (t) => g.oyuncular.findIndex((p, i) => i !== ben && !p.elendi && p.tas === t);
  if (!TASLAR[u.onTas] || alan(u.onTas) >= 0) u.onTas = [benim, sonTas, ...TASLAR.keys()].find((t) => TASLAR[t] && alan(t) < 0);
  const ciz2 = () => { if (E === u && u.g?.asama === 'tas') kararCiz(u, u.g); };
  if (!u.secim.childElementCount) {
    TASLAR.forEach((t, i) => u.secim.append(e('button', { type: 'button', sinif: 'hh-tas', tikla: () => { u.onTas = i; u.api.titret(12); ciz2(); } }, e('span', { sinif: 'hh-tas-resim' }), e('span', { sinif: 'hh-tas-ad' }))));
  }
  TASLAR.forEach((t, i) => {
    const el = u.secim.children[i], kim = alan(i), [yer, ad] = el.children, src = tasResmi(u, i, kim >= 0 ? SEKIL[kim].renk : renk, ciz2);
    if (src && yer.firstChild?.src !== src) yer.replaceChildren(e('img', { src, alt: '', draggable: 'false' }));
    else if (!src && !yer.firstChild) yer.textContent = t.emoji;
    ad.textContent = kim >= 0 ? adlar[kim] : t.ad;
    el.disabled = kim >= 0;
    el.setAttribute('aria-pressed', String(i === u.onTas));
    el.setAttribute('aria-label', kim >= 0 ? `${t.ad}, ${adlar[kim]} seçti` : t.ad);
  });
  u.secim.hidden = false;
  u.kok.classList.add('hh-secimde');
  u.s3?.vitrinAc(u.onTas, renk);
  const tas = u.onTas;
  return dugme(benim === tas ? `${TASLAR[tas].ad} senin ✓` : `${TASLAR[tas].ad} ile Oyna`, () => { sonTas = tas; try { localStorage.setItem('yo:emlak-tas', String(tas)); } catch { /* kayıt kapalı */ } gonder({ eylem: 'TAS', tas }); }, 'dugme-ana', { disabled: benim === tas });
}

// ---- Takas ----
const altin = (n) => `${n} Altın`;
function takasSonrasi(g, t) { // takas olursa kim hangi takımı tamamlar
  const kareler = g.kareler.map((k) => ({ ...k })), l = [];
  t.ver.forEach((no) => { kareler[no].sahip = t.kime; });
  t.al.forEach((no) => { kareler[no].sahip = t.kimden; });
  for (const no of [...t.ver, ...t.al]) if (takimTam({ kareler }, no)) l.push({ kim: kareler[no].sahip, takim: V.takimlar.find((x) => x.id === V.kareler[no].takim).ad });
  return l.filter((x, i) => l.findIndex((y) => y.takim === x.takim) === i);
}
const takasNotu = (u, g, t) => takasSonrasi(g, t).map(({ kim, takim }) => e('p', { sinif: 'hh-takas-not', metin: kim === u.api.ben ? `✨ ${takim} takımını tamamlarsın!` : `⚠️ ${u.api.adlar[kim]} ${takim} takımını tamamlar.` }));
function yerCipi(no, ek = {}, etiket = 'div') {
  const k = V.kareler[no], el = e(etiket, { sinif: 'hh-cip', ...ek }, resim(`kare-${k.simge}`), e('span', { metin: k.ad }), etiket === 'button' ? e('b', { metin: String(k.fiyat) }) : null);
  el.style.setProperty('--takim', V.takimlar.find((t) => t.id === k.takim)?.renk ?? '#8fa3b8');
  return el;
}
function takasKutusu(u, g) {
  const b = g.bekleyen, { adlar } = u.api;
  const yan = (kim, l, para2) => e('div', { sinif: 'hh-takas-yan' }, e('strong', { metin: `${adlar[kim]} veriyor` }), l.map((no) => yerCipi(no)), para2 > 0 ? e('div', { sinif: 'hh-cip hh-cip-para' }, resim('altin'), e('span', { metin: altin(para2) })) : null, !l.length && para2 <= 0 ? e('span', { sinif: 'hh-cip', metin: 'Hiçbir şey' }) : null);
  return e('div', { sinif: 'hh-takas' }, yan(b.kimden, b.ver, b.para), e('div', { sinif: 'hh-takas-ok', metin: '⇅' }), yan(b.kime, b.al, -b.para), takasNotu(u, g, b));
}
const takasOlur = (g, i) => g.teklifHak > 0 && V.kareler.some((k) => g.kareler[k.no].sahip !== null && satilabilir(g, g.kareler[k.no].sahip, k.no)) && !g.oyuncular[i].elendi;
function takasPenceresi(u, g, gonder) {
  const { ben, adlar } = u.api, rakipler = aktifler(g).filter((i) => i !== ben), govde = e('div', { sinif: 'hh-takas-kur' });
  const yerleri = (i) => V.kareler.filter((k) => satilabilir(g, i, k.no)).map((k) => k.no), s = { kime: rakipler[0], ver: [], al: [], para: 0 };
  // Takımımı tamamlayacak yer varsa hazır öneriyle açılır.
  for (const i of rakipler) {
    const no = yerleri(i).find((q) => V.kareler[q].takim && takimKareleri(V.kareler[q].takim).every((x) => x === q || g.kareler[x].sahip === ben));
    if (no !== undefined) { Object.assign(s, { kime: i, al: [no], para: Math.min(Math.floor(g.oyuncular[ben].para / 10) * 10, Math.round(V.kareler[no].fiyat * 0.15) * 10) }); break; }
  }
  const p = pencere('Takas Teklifi', (kapa) => {
    const tazele = () => {
      const cok = Math.floor(g.oyuncular[ben].para / 10) * 10, az = -Math.floor(g.oyuncular[s.kime].para / 10) * 10, t = { ...s, kimden: ben };
      const liste = (baslik, i, l) => e('section', {}, e('h3', { metin: baslik }), yerleri(i).length ? e('div', { sinif: 'hh-cipler' }, yerleri(i).map((no) => yerCipi(no, {
        type: 'button', 'aria-pressed': String(l.includes(no)), tikla: () => { if (l.includes(no)) l.splice(l.indexOf(no), 1); else if (l.length < 6) l.push(no); tazele(); },
      }, 'button'))) : e('p', { sinif: 'soluk kucuk', metin: 'Takas edilebilecek yeri yok.' }));
      const yazi = e('strong', {}), kaydir = e('input', { type: 'range', min: az, max: cok, step: 10, 'aria-label': 'Üstüne para' });
      const paraYaz = () => { yazi.textContent = s.para > 0 ? `Üstüne ${altin(s.para)} veriyorsun` : s.para < 0 ? `Üstüne ${altin(-s.para)} istiyorsun` : 'Para yok'; kaydir.value = s.para; };
      const oynat2 = (x) => { s.para = Math.max(az, Math.min(cok, x)); paraYaz(); };
      kaydir.addEventListener('input', () => oynat2(Number(kaydir.value)));
      paraYaz();
      govde.replaceChildren(...[
        rakipler.length > 1 ? e('div', { sinif: 'hh-cipler' }, rakipler.map((i) => e('button', { type: 'button', sinif: 'hh-cip', 'aria-pressed': String(i === s.kime), metin: adlar[i], tikla: () => { Object.assign(s, { kime: i, al: [], para: 0 }); tazele(); } }))) : null,
        liste(`${adlar[s.kime]} oyuncusundan istediğin`, s.kime, s.al), liste('Karşılığında verdiğin', ben, s.ver),
        e('section', { sinif: 'hh-takas-para' }, yazi, e('div', {}, dugme('−', () => oynat2(s.para - 10)), kaydir, dugme('+', () => oynat2(s.para + 10)))),
        ...takasNotu(u, g, t),
        dugme('Teklif Et', () => {
          if (!takasGecerli(g, ben, s)) { bildir('Önce en az bir yer seç.'); return; }
          kapa();
          if (!gonder({ eylem: 'TEKLIF', kime: s.kime, ver: s.ver, al: s.al, para: s.para })) bildir('Oyun az önce değişti; bir daha dene.');
        }, 'genis dugme-ana', { disabled: !(s.ver.length + s.al.length) }),
      ].filter(Boolean));
    };
    tazele();
    return [govde];
  }, { kapatYazi: 'Vazgeç' });
  p.classList.add('hh-takas-pencere');
}

// ---- Kozlar ----
function kozPenceresi(u, g, gonder) {
  const { ben } = u.api, p = g.oyuncular[ben];
  const uygun = (id, no) => { const s = g.kareler[no].sahip; return id === 'taksi' ? no !== p.poz : id === 'zabita' ? s !== null && s !== ben && !muhurlu(g, no) : s === ben && !isikli(g, no); };
  const w = pencere('Kozların', (kapa) => {
    const govde = e('div', { sinif: 'hh-kozlar' });
    const oyna = (h) => { kapa(); if (!gonder({ eylem: 'KOZ', ...h })) bildir('Oyun az önce değişti; bir daha dene.'); };
    const sec = (id) => {
      const k = KOZLAR[id], bas = e('div', { sinif: 'hh-koz-bas' }, e('b', { metin: `${k.simge} ${k.ad}` }), e('span', { metin: k.yer === 'sayi' ? 'Toplam kaç gelsin?' : 'Hangi kare?' }));
      if (k.yer === 'sayi') {
        govde.replaceChildren(bas, e('div', { sinif: 'hh-sayilar' }, Array.from({ length: 11 }, (_, i) => { const s = i + 2, no = (p.poz + s) % KARE_SAYISI; return e('button', { type: 'button', sinif: 'hh-sayi', tikla: () => oyna({ koz: id, sayi: s }) }, e('b', { metin: String(s) }), resim(`kare-${V.kareler[no].simge}`), e('small', { metin: V.kareler[no].kisa })); })));
        return;
      }
      const l = V.kareler.map((q) => q.no).filter((no) => uygun(id, no)).sort((a, b) => (id === 'taksi' ? a - b : kiraHesapla(g, b) - kiraHesapla(g, a)));
      govde.replaceChildren(bas, l.length ? e('div', { sinif: 'hh-cipler' }, l.map((no) => {
        const { sahip } = g.kareler[no], c = yerCipi(no, { type: 'button', tikla: () => oyna({ koz: id, kare: no }) }, 'button');
        c.lastChild.textContent = sahip !== null ? `kira ${kiraHesapla(g, no)}` : V.kareler[no].fiyat ? `boş ${V.kareler[no].fiyat}` : '';
        return c;
      })) : e('p', { sinif: 'soluk', metin: 'Şu an oynanabilecek yer yok.' }));
    };
    govde.replaceChildren(...p.koz.map((id) => e('button', { type: 'button', sinif: `hh-koz hh-koz-${id}`, tikla: () => sec(id) }, e('span', { sinif: 'hh-koz-simge', metin: KOZLAR[id].simge }), e('span', {}, e('b', { metin: KOZLAR[id].ad }), e('small', { metin: KOZLAR[id].anlat })))));
    return [govde];
  }, { kapatYazi: 'Vazgeç' });
  w.classList.add('hh-koz-pencere');
}

function kararCiz(u, g) {
  const { api } = u, ben = g.siraSende, ad = api.adlar[g.sira], b = g.bekleyen, p = g.oyuncular[g.sira];
  const gonder = (h) => {
    if (u.calisiyor || u.gonderilen === g.adim || u.g.adim !== g.adim) return false;
    const oldu = api.hamle(h);
    if (oldu) u.gonderilen = u.g.adim === g.adim ? g.adim : null;
    return oldu;
  };
  const yap = (eylem, kare) => () => gonder(kare === undefined ? { eylem } : { eylem, kare });
  if (g.asama !== 'tas') secimKapat(u);
  const d = (metin, eylem, sinif = '', kapali = false, kare) => dugme(metin, yap(eylem, kare), sinif, { disabled: kapali });
  const listede = (no, eylem, sag, simge) => e('button', { type: 'button', sinif: 'dugme hh-liste-dugme', tikla: yap(eylem, no) }, resim(simge), e('span', { metin: kareAdi(no) }), e('b', { metin: sag }));
  let ileti = '', kutu = null, dugmeler = [];
  const secili = new Set();
  switch (g.asama) {
    case 'tas': {
      const secmeyen = aktifler(g).filter((i) => g.oyuncular[i].tas === null && i !== api.ben).map((i) => api.adlar[i]);
      ileti = ben ? 'Taşını seç, tahtada onunla gezeceksin' : `${secmeyen.join(', ')} taşını seçiyor…`;
      if (!g.oyuncular[api.ben].elendi) dugmeler = [tasSecimi(u, g, gonder)];
      break;
    }
    case 'takas': {
      const kime = api.adlar[b.kime], teklifci = b.kimden === api.ben;
      ileti = ben ? `${ad} takas teklif ediyor. Var mısın?` : teklifci ? `${kime} teklifini düşünüyor…` : `${ad} ile ${kime} pazarlıkta`;
      kutu = takasKutusu(u, g);
      dugmeler = ben ? [d('Reddet', 'TAKAS_RED'), d('Kabul Et', 'TAKAS_KABUL', 'dugme-ana')] : [];
      if (teklifci) dugmeler = [d('Teklifi Geri Çek', 'TAKAS_IPTAL')];
      [...b.ver, ...b.al].forEach((no) => secili.add(no));
      break;
    }
    case 'zar':
      if (p.mahsur) {
        ileti = ben ? 'Karda mahsur kaldın. Nasıl çıkacaksın?' : `${ad} karda mahsur`;
        kutu = e('div', { sinif: 'hh-surpriz' }, resim('kare-kar'), e('strong', { metin: 'Kar Fırtınası' }), e('p', { metin: `Çift atarsan kurtulursun. ${A.firtinaEnCokDeneme} denemeden sonra yol kendiliğinden açılır. (${p.deneme}/${A.firtinaEnCokDeneme})` }));
        dugmeler = [d(`${A.firtinaUcreti} Altın Öde`, 'FIRTINA_ODE', '', p.para < A.firtinaUcreti), p.kure ? d('Küreği Kullan', 'FIRTINA_KUREK') : null, d('Çift Dene', 'ZAR_AT', 'dugme-ana')];
      } else {
        ileti = ben ? 'Sıra sende!' : `${ad} zar atacak`;
        if (ben && g.tekrar === false && u.tekrarAdim === g.adim) ileti = 'Çift attın, bir daha at!';
        dugmeler = [ben && p.koz?.length && !g.kozOynandi ? dugme(`🃏 Koz ${p.koz.length}`, () => { if (!u.calisiyor && u.g.adim === g.adim) kozPenceresi(u, g, gonder); }, 'hh-dar') : null, ben && takasOlur(g, api.ben) ? dugme('🤝 Takas', () => { if (!u.calisiyor && u.g.adim === g.adim) takasPenceresi(u, g, gonder); }, 'hh-dar') : null, d('Zar At', 'ZAR_AT', 'dugme-ana')];
      }
      break;
    case 'ihale': {
      const az = enAzTeklif(b), cebim = g.oyuncular[api.ben].para, lider = b.kimde === null ? '' : b.kimde === api.ben ? 'Sende' : api.adlar[b.kimde], cok = Math.min(az + 40, Math.floor(cebim / 10) * 10);
      ileti = ben ? `Açık artırma: ${b.kimde === null ? 'ilk teklifi sen ver' : `${lider} ${b.teklif} dedi`}` : b.kimde === api.ben ? `Teklifin önde: ${b.teklif}. Rakipler düşünüyor…` : 'Açık artırmadan çekildin';
      kutu = e('div', { sinif: 'hh-ihale' }, e('div', { sinif: 'hh-ihale-tepe' }, e('span', { metin: lider ? `🔨 ${lider}` : '🔨 Teklif bekleniyor' }), e('b', { metin: b.teklif ? altin(b.teklif) : `en az ${b.taban}` })), kareKarti(g, b.kare, `Etiket fiyatı ${V.kareler[b.kare].fiyat}`));
      dugmeler = ben ? [d('Çekil', 'CEKIL'), dugme(String(az), () => gonder({ eylem: 'ARTIR', tutar: az }), 'dugme-ana'), cok > az ? dugme(String(cok), () => gonder({ eylem: 'ARTIR', tutar: cok }), 'dugme-ana') : null] : [];
      secili.add(b.kare);
      break;
    }
    case 'kart':
      ileti = ben ? 'Sürpriz sana çıktı!' : `Sürpriz: ${ad}`;
      kutu = kartKutusu(g, u);
      dugmeler = [d('Tamam', 'KART_TAMAM', 'dugme-ana')];
      break;
    case 'satinal':
      ileti = ben ? `${kareAdi(b.kare)} satılık. Alacak mısın?` : `${ad} ${kareAdi(b.kare)} için karar veriyor`;
      kutu = kareKarti(g, b.kare, 'Satılık');
      dugmeler = [d('Artırmaya Bırak', 'GEC'), d(`Satın Al (${b.fiyat})`, 'AL', 'dugme-ana')];
      secili.add(b.kare);
      break;
    case 'kira':
      ileti = !ben ? 'Kira yolda!' : b.yariIflas ? 'Bu kira seni batırıyor.' : b.tamIflas ? 'Tamamını ödersen iflas edersin!'
        : p.para < b.tutar ? `Kira: ${b.tutar}. Tamamı için satış yapman gerekecek.` : `Kira: ${b.tutar}`;
      kutu = kareKarti(g, b.kare, `Sahibi: ${api.adlar[b.alacakli]}`);
      dugmeler = [d(`Boncuk Kullan (${b.yari})`, 'NAZAR', b.tamIflas ? 'dugme-ana' : ''), d(`Kirayı Öde (${b.tutar})`, 'KIRA_ODE', b.tamIflas ? '' : 'dugme-ana')];
      secili.add(b.kare);
      break;
    case 'devral':
      ileti = ben ? 'Takımı tamamla!' : `${ad} ${api.adlar[b.alacakli]} oyuncusunun yerine göz dikti`;
      kutu = kareKarti(g, b.kare, `${api.adlar[b.alacakli]} reddedemez`);
      dugmeler = [d('Gerek Yok', 'GEC'), d(`Devral (${b.bedel})`, 'DEVRAL', 'dugme-ana')];
      secili.add(b.kare);
      break;
    case 'borc': {
      ileti = ben ? `${b.tutar - p.para} Altın eksik. Satacaklarını seç.` : `${ad} borcunu denkleştiriyor`;
      const l = [];
      V.kareler.forEach(({ no }) => {
        if (g.kareler[no].sahip !== g.sira) return;
        if (g.kareler[no].seviye) l.push(listede(no, 'EV_SAT', `ev +${evSatisi(no)}`, evResmi(g.kareler[no].seviye)));
        else if (satilabilir(g, g.sira, no)) l.push(listede(no, 'MULK_SAT', `yer +${yerSatisi(no)}`, `kare-${V.kareler[no].simge}`));
      });
      kutu = ben ? e('div', { sinif: 'hh-liste' }, l) : null;
      break;
    }
    case 'insa': {
      ileti = ben ? `Ev kurabilirsin (kalan hak ${A.turdaEnCokEv - g.insaSayisi})` : `${ad} inşaatta`;
      const l = V.kareler.filter((k) => kurulabilir(g, g.sira, k.no)).map(({ no }) => {
        secili.add(no);
        const s = g.kareler[no].seviye + 1;
        return listede(no, 'EV_KUR', `${V.seviyeAdlari[s]} ${evBedeli(g, no)}`, evResmi(s));
      });
      kutu = ben ? e('div', { sinif: 'hh-liste' }, l) : null;
      dugmeler = [d('Sırayı Bitir', 'TUR_BITIR', 'dugme-ana')];
      break;
    }
    default:
  }
  if (g.asama === 'tas' || g.asama === 'takas' || (g.asama === 'ihale' && !g.oyuncular[api.ben].elendi)) { /* sırası olmayan da oynar */ } else if (!ben && g.oyuncular[api.ben].elendi && !g.bitti) dugmeler = [dugme('Tezahürat 👏', () => tezahuratGonder(u, u.g.sira), 'genis hh-tezahurat')];
  else if (!ben) dugmeler = [];
  u.kareler.forEach((k, no) => k.el.classList.toggle('hh-secili', secili.has(no)));
  u.s3?.sec([...secili]);
  const sirasi = g.asama === 'takas' ? `takas${b.kime}` : g.asama === 'ihale' ? u.gorulenSira : g.sira;
  u.kutu.replaceChildren(...[kutu].filter(Boolean));
  u.kok.classList.toggle('hh-kutulu', !!kutu);
  u.ileti.textContent = ileti || (g.bitti ? '' : ad);
  u.dugmeler.replaceChildren(...dugmeler.filter(Boolean));
  u.panel.hidden = !!g.bitti;
  u.panel.classList.toggle('hh-bende', ben);
  if (g.kalanMs !== null && !g.bitti) api.efekt.sayac(u.sure, g.kalanMs, api.alindi, () => !api.cevrimici || api.bagli.some((b, i) => !b && !api.ayrilan.includes(i)));
  else api.efekt.sayac(u.sure, null);
  u.sure.hidden = g.kalanMs === null;
  if (u.gorulenSira !== sirasi && !g.bitti && g.asama !== 'tas' && !document.hidden) sahne.siraDegisti(u.panel, { benim: ben, titresim: false });
  u.gorulenSira = sirasi;
  sonucCiz(u, g);
}

function sonucCiz(u, g) {
  u.sonuc.hidden = !g.bitti;
  if (!g.bitti) return;
  if (u.s3) { // kazananın taşı kürsüde döner
    const k = g.bitti.kazananlar[0];
    u.kok.classList.add('hh-secimde');
    u.s3.vitrinAc(tasNo(g, k) ?? k, SEKIL[k].renk);
  }
  const { adlar } = u.api, { neden, siralama, dokum } = g.sonuc, kz = g.bitti.kazananlar;
  const cikan = adlar[siralama[1]]; // maçı bitiren, en son çıkan
  const baslik = kz.length > 1 ? 'Berabere! İstanbul’u bölüşün.' : neden === 'iflas' ? `${cikan} iflas etti. İstanbul ${adlar[kz[0]]} oyuncusunun!` : `${cikan} oyundan çıktı. İstanbul ${adlar[kz[0]]} oyuncusunun!`;
  u.sonuc.replaceChildren(e('strong', { metin: baslik }), ...siralama.map((i, s) => e('div', { sinif: 'hh-sonuc-satir' },
    e('b', { metin: `${s + 1}.` }), e('img', { src: tasResmi(u, tasNo(g, i) ?? i, SEKIL[i].renk, () => {}) || `${GORSEL}rozet-${i + 1}.svg`, alt: '', draggable: 'false' }), e('span', { sinif: 'hh-sonuc-ad', metin: adlar[i] }),
    e('span', { sinif: 'soluk kucuk', metin: g.oyuncular[i].elendi ? (g.oyuncular[i].ayrildi ? 'ayrıldı' : 'elendi') : `para ${dokum[i].para} · yer ${dokum[i].yerler} · ev ${dokum[i].evler}` }),
    e('b', { sinif: 'sayac', metin: String(dokum[i].toplam) }))));
}

// ---- Dokunma ----
function kareyeDokun(no) {
  const u = E;
  if (!u?.g || u.calisiyor) return;
  const g = u.g, k = V.kareler[no], x = g.kareler[no];
  const icinde = V.kareler.length && g.oyuncular.map((p, i) => (!p.elendi && p.poz === no ? u.api.adlar[i] : null)).filter(Boolean);
  const NOT = {
    baslangic: `Buradan geçince ${A.baslangicMaasi} Altın maaş alırsın; servetin geride kaldıysa ${A.gerideMaasEki} daha.`,
    kart: 'Bir sürpriz kartı çekilir; iyi de çıkabilir, kötü de.', vergi: `Mahalle kumbarasına ${k.tutar} Altın ödenir.`,
    kumbara: `Kumbarada biriken ${g.kumbara} Altın buraya gelenin olur.`, yolkapali: 'Buraya gelen Kar Fırtınası karesine taşınır ve mahsur kalır.',
    firtina: 'Zarla gelirsen sıcak bir mola: bir koz kartı alırsın. Yol kapanınca burada mahsur kalınır.',
  };
  pencere(k.ad, [
    k.fiyat ? kareKarti(g, no) : e('p', { metin: NOT[k.tur] }),
    k.fiyat ? e('p', { metin: x.sahip === null ? `Boş. Fiyatı ${k.fiyat} Altın.` : `Sahibi: ${u.api.adlar[x.sahip]}. Şu anki kira ${kiraHesapla(g, no)} Altın.` }) : null,
    k.fiyat && muhurlu(g, no) ? e('p', { metin: `🚧 Zabıta mühürledi: ${g.kapali[no] - g.tur} tur kira alamaz.` }) : null,
    k.fiyat && isikli(g, no) ? e('p', { metin: `✨ Işıklı vitrin: ${g.parlak[no] - g.tur} tur kirası iki katı.` }) : null,
    k.takim ? e('p', { sinif: 'soluk', metin: `Takım: ${takimKareleri(k.takim).map(kareAdi).join(' + ')}` }) : null,
    icinde.length ? e('p', { sinif: 'soluk', metin: `Burada: ${icinde.join(', ')}` }) : null,
  ]);
}

function kisiPenceresi(i) {
  const u = E;
  if (!u?.g) return;
  const { g, api } = u, p = g.oyuncular[i], s = servetDokumu(g, i);
  const yerler = V.kareler.filter((k) => g.kareler[k.no].sahip === i);
  pencere(api.adlar[i], (kapa) => [
    p.elendi ? e('p', { metin: 'Oyun dışı.' }) : e('p', { metin: `Servet ${s.toplam} Altın: para ${s.para}, yerler ${s.yerler}, evler ${s.evler}.` }),
    p.elendi ? null : e('p', { sinif: 'soluk', metin: `Nazar Boncuğu ${p.nazar}, Kar Küreği ${p.kure}${p.ikinciSans ? ', ikinci şansı duruyor' : ''}.` }),
    p.elendi || !p.koz?.length ? null : e('p', { sinif: 'soluk', metin: `Kozları: ${p.koz.map((k) => `${KOZLAR[k].simge} ${KOZLAR[k].ad}`).join(', ')}.` }),
    e('div', { sinif: 'hh-yerler' }, yerler.map((k) => e('div', {}, resim(`kare-${k.simge}`), e('span', { metin: k.ad }), e('b', { metin: `kira ${kiraHesapla(g, k.no)}` })))),
    i === api.ben && !p.elendi && !g.bitti ? dugme('Pes Et', async () => {
      kapa();
      const soru = aktifler(g).length === 2 ? 'Pes edersen rakibin kazanır. Emin misin?' : 'Pes edersen yerlerin boşa çıkar. Emin misin?';
      if (await onayla(soru, 'Pes Et') && !E?.api.hamle({ eylem: 'PES' })) bildir('Oyun az önce değişti; bir daha dene.');
    }, 'genis dugme-tehlike') : null,
  ]);
}

let sonTezahurat = 0;
function tezahuratGonder(u, k) {
  if (performance.now() - sonTezahurat < 2000) return;
  sonTezahurat = performance.now();
  u.api.anlik({ t: 'tezahurat', k });
  tezahuratCiz(u, k);
}
function tezahuratCiz(u, k) {
  const [x, y] = orta(u.piyonlar[k]);
  u.api.efekt.parcacik(x, y, { adet: 16, sekil: 'yildiz', boy: 7 });
}
function anlik(kok, oyuncu, o) {
  if (E?.kok !== kok || o?.t !== 'tezahurat' || !E.g?.oyuncular[oyuncu]?.elendi) return;
  if (Number.isInteger(o.k) && E.g.oyuncular[o.k] && !E.g.oyuncular[o.k].elendi) tezahuratCiz(E, o.k);
}

// ---- Olay efektleri: u.g ekranda görünen ara durumdur ve olaylarla birlikte ilerler ----
async function afis(u, metin, sure, sinif = '') {
  if (u.atla) return;
  u.afis.className = `hh-afis ${sinif}`;
  u.afis.textContent = metin;
  u.afis.hidden = false;
  canlan(u, u.afis, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)' }], 320);
  await bekle(u, sure);
  u.afis.hidden = true;
}

function paraNoktasi(u, kim) {
  if (kim === 'kumbara') return u.kareler[V.kareler.find((k) => k.tur === 'kumbara').no].el;
  return kim === null ? u.zarlar[0].parentElement : u.kisiler[kim].tutar;
}

// Sahne efektini başlatır; dokunulursa ya da hamleler birikirse efekt son hâline atlar.
async function sahnele(u, efekt, el, secenek, ms) {
  if (u.atla) return;
  const s = efekt(el, { ...secenek, titresim: false });
  await bekle(u, ms);
  if (u.atla) s.dur?.();
}

async function oynat(u, o, son) {
  const d = u.g, { api } = u, benim = o.o === api.ben;
  const hizli = d.oyuncular.length > 3 && !benim, { s3 } = u;
  switch (o.tip) {
    case 'tas':
      d.oyuncular[o.o].tas = o.tas;
      kisiCiz(u, d, o.o);
      canlan(u, u.kisiler[o.o].rozet, [{ transform: 'scale(1.9) rotate(-12deg)' }, { transform: 'scale(1)' }], 420);
      if (benim) api.titret(25);
      break;
    case 'teklif':
      secimKapat(u);
      if (o.kime === api.ben) { cal('sira'); api.titret([30, 50, 30]); }
      await afis(u, `🤝 ${api.adlar[o.o]} takas istiyor`, 750);
      break;
    case 'takas':
      u.kutu.replaceChildren();
      u.kok.classList.remove('hh-kutulu');
      if (o.sonuc === 'kabul') {
        if (!u.atla) for (const i of [o.o, o.kimden]) { const [x, y] = orta(u.kisiler[i].el); api.efekt.parcacik(x, y, { adet: 14, sekil: 'yildiz', renk: SEKIL[i].renk }); }
        cal('kasa');
        api.titret([25, 40, 25]);
        await afis(u, '🤝 Anlaşma tamam!', 700);
      } else await afis(u, o.sonuc === 'red' ? `${api.adlar[o.o]} teklifi reddetti` : 'Teklif geri çekildi', 700, 'hh-kirmizi');
      break;
    case 'zar': {
      u.kutu.replaceChildren();
      u.kok.classList.remove('hh-kutulu');
      if (!d.oyuncular[api.ben].elendi) u.dugmeler.replaceChildren(); // izleyenin tezahürat düğmesi kalır
      u.ileti.textContent = benim ? 'Zarlar yuvarlanıyor…' : `${api.adlar[o.o]} zar attı`;
      const alan = u.zarlar[0].parentElement, yuzler = [o.a, o.b];
      u.zarlar.forEach((z, i) => { z.src = `${GORSEL}zar-${yuzler[i]}.svg`; });
      alan.classList.remove('hh-cift');
      if (benim) api.titret(30);
      if (s3) {
        s3.izle(null);
        s3.zarAt(yuzler, 1050);
        if (!u.atla) cal('zar');
        if (u.atla) s3.atla();
        setTimeout(() => { if (benim && !u.atla) api.titret([12, 60, 10]); }, 380);
        await bekle(u, 1120);
        u.ileti.textContent = `${o.a} + ${o.b} = ${o.a + o.b}`;
        if (o.a === o.b && !u.atla) { const [x, y] = orta(alan); api.efekt.parcacik(x, y, { adet: 22, sekil: 'yildiz', renk: '#ffcf5c' }); }
      } else await sahnele(u, sahne.zar3b, alan, { yuzler, boy: 58 }, 900);
      alan.classList.toggle('hh-cift', o.a === o.b);
      if (d.oyuncular[o.o].mahsur) await afis(u, o.a === o.b ? 'Çift! Yol açıldı.' : 'Çift gelmedi.', 700);
      else await bekle(u, 260);
      break;
    }
    case 'yuru': {
      const p = d.oyuncular[o.o], yon = Math.sign(o.adim), adimMs = hizli ? 85 : 125;
      let no = o.bas;
      const hizliYol = Math.abs(o.adim) > 12 ? 60 : adimMs;
      p.mahsur = false;
      if (s3) {
        const ms = Math.abs(o.adim) > 12 ? 110 : hizli ? 150 : 215;
        if (!u.atla && !sade(u)) { s3.izle(o.o); await bekle(u, hizli ? 120 : 260); }
        for (let k = 0; k < Math.abs(o.adim); k++) {
          no = (no + yon + KARE_SAYISI) % KARE_SAYISI;
          p.poz = no;
          if (u.atla || sade(u)) continue;
          s3.adim(o.o, no, ms);
          cal('adim', { gec: ms * 0.8, hiz: 1 + k * 0.03, sapma: 0.02 });
          await bekle(u, ms);
          if (benim && !u.atla) api.titret(6);
        }
        if (u.atla) s3.atla();
        else if (!sade(u)) {
          const [x, y] = s3.tasYeri(o.o);
          cal('konma');
          api.efekt.parcacik(x, y + 14, { adet: 12, renkler: [SEKIL[o.o].renk, '#ffffff'], hiz: 130, boy: 5 });
          if (benim) api.titret(22);
          await bekle(u, hizli ? 160 : 420);
        }
        s3.izle(null);
        piyonlariDiz(u, d);
        await bekle(u, 200);
        break;
      }
      for (let k = 0; k < Math.abs(o.adim); k++) {
        no = (no + yon + KARE_SAYISI) % KARE_SAYISI;
        p.poz = no;
        if (u.atla) continue;
        piyonKoy(u, o.o, no, [0, -6], 32);
        cal('adim', { hiz: 1 + k * 0.03, sapma: 0.02 });
        if (!sade(u)) {
          canlan(u, u.piyonlar[o.o].firstChild, [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px) scale(1.08)' }, { transform: 'translateY(0)' }], hizliYol);
          canlan(u, u.kareler[no].el, [{ filter: 'brightness(1.7)' }, { filter: 'brightness(1)' }], 420);
          await bekle(u, hizliYol);
        }
      }
      piyonlariDiz(u, d);
      if (benim) api.titret(15);
      await bekle(u, 120);
      break;
    }
    case 'tasin':
      d.oyuncular[o.o].poz = o.hedef;
      d.oyuncular[o.o].mahsur = true;
      if (!u.atla) {
        const [x, y] = orta(u.piyonlar[o.o]);
        api.efekt.parcacik(x, y, { adet: 30, renkler: ['#ffffff', '#cfe4ff'], hiz: 220 });
        api.efekt.salla(u.tahta, 4);
      }
      piyonlariDiz(u, d);
      if (!u.atla) cal('ruzgar');
      if (benim) api.titret([40, 40, 40]);
      await afis(u, 'Kar Fırtınası!', 700, 'hh-buz');
      break;
    case 'para': {
      await sahnele(u, sahne.paraUc, paraNoktasi(u, o.kimden), { hedef: paraNoktasi(u, o.kime), tutar: o.tutar, adet: Math.min(10, 4 + Math.floor(o.tutar / 60)) }, hizli ? 380 : 480);
      for (const [kim, isaret] of [[o.kimden, -1], [o.kime, 1]]) {
        if (kim === 'kumbara') { d.kumbara = Math.max(0, d.kumbara + isaret * o.tutar); gostergeCiz(u, d); kareCiz(u, d, V.kareler.find((k) => k.tur === 'kumbara').no); }
        else if (kim !== null) {
          d.oyuncular[kim].para = Math.max(0, d.oyuncular[kim].para + isaret * o.tutar);
          kisiCiz(u, d, kim);
          canlan(u, u.kisiler[kim].tutar, [{ color: isaret > 0 ? '#7ff0b4' : '#ff8c8c', transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 500);
          if (kim === api.ben && isaret > 0) api.titret(20);
        }
      }
      if (o.neden === 'kira' && o.tutar >= 300 && !u.atla) {
        api.efekt.salla(u.tahta, 4);
        if (o.kimden === api.ben) api.titret(60);
      }
      const METIN = { maas: `Maaş +${o.tutar}`, cift: `Çift! +${o.tutar}`, kumbara: `Kumbara senin! +${o.tutar}`, kira: `Kira ${o.tutar}`, fatura: `Fatura ${o.tutar}` };
      if (METIN[o.neden]) await afis(u, o.neden === 'kumbara' && o.kime !== api.ben ? `Kumbara ${api.adlar[o.kime]} oyuncusunun! +${o.tutar}` : METIN[o.neden], hizli ? 350 : 520);
      break;
    }
    case 'kart': {
      if (u.atla) break;
      u.kutu.replaceChildren(kartKutusu({ ...son, bekleyen: { kartId: o.id } }, u));
      u.kok.classList.add('hh-kutulu');
      api.efekt.cevir(u.kutu.firstChild);
      await bekle(u, 480);
      break;
    }
    case 'al':
      d.kareler[o.kare].sahip = o.o;
      u.kutu.replaceChildren();
      yerleriCiz(u, d);
      if (!u.atla) cal('kasa');
      canlan(u, u.kareler[o.kare].rozet, [{ transform: 'scale(3.4) rotate(-30deg)', opacity: 0 }, { transform: 'scale(.85)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], 340);
      if (benim) api.titret(25);
      await bekle(u, 300);
      break;
    case 'takim': {
      const l = takimKareleri(o.takim);
      for (const no of l) {
        canlan(u, u.kareler[no].el, [{ boxShadow: '0 0 0 0 #ffcf5c' }, { boxShadow: '0 0 0 5px #ffcf5c, 0 0 24px 8px #ffcf5c' }, { boxShadow: '0 0 0 0 #ffcf5c' }], 900);
        if (!u.atla) { const [x, y] = orta(u.kareler[no].el); api.efekt.parcacik(x, y, { adet: 16, sekil: 'yildiz', renk: '#ffcf5c' }); }
      }
      if (!u.atla) cal('dogru');
      if (benim) api.titret([30, 40, 30]);
      await afis(u, `${V.takimlar.find((t) => t.id === o.takim).ad} takımı tamam!`, 850);
      break;
    }
    case 'ev':
      d.kareler[o.kare].seviye = o.seviye;
      kareCiz(u, d, o.kare);
      if (d.kareler[o.kare].sahip === api.ben) api.titret(35);
      if (s3) {
        if (!u.atla) cal('ev');
        await bekle(u, 330);
        if (!u.atla) { const [x, y] = orta(u.kareler[o.kare].el); api.efekt.parcacik(x, y, { adet: o.seviye === A.enCokSeviye ? 34 : 18, renkler: ['#ffffff', '#ffe1a0'], hiz: 170 }); api.efekt.salla(u.tahta, 3); }
        await bekle(u, 380);
      } else await sahnele(u, sahne.evKur, u.kareler[o.kare].el, { konak: o.seviye === A.enCokSeviye }, 500);
      break;
    case 'sat':
      d.kareler[o.kare].seviye = o.seviye;
      if (o.neyi === 'yer') d.kareler[o.kare].sahip = null;
      yerleriCiz(u, d);
      await bekle(u, 120);
      break;
    case 'nazar':
      d.oyuncular[o.o].nazar = o.adet;
      kisiCiz(u, d, o.o);
      if (benim) api.titret(20);
      if (!u.atla) cal('puan');
      await afis(u, 'Nazar Boncuğu: kira yarıya indi!', 650, 'hh-mavi');
      break;
    case 'esya':
      d.oyuncular[o.o][o.ne] = o.adet;
      if (o.ne === 'kure') d.oyuncular[o.o].mahsur = false;
      kisiCiz(u, d, o.o);
      canlan(u, u.kisiler[o.o].alt, [{ transform: 'scale(1.8)' }, { transform: 'scale(1)' }], 400);
      await bekle(u, 250);
      break;
    case 'iflas':
      if (benim) api.titret(120);
      for (const k of V.kareler) if (d.kareler[k.no].sahip === o.o) d.kareler[k.no] = { sahip: null, seviye: 0 };
      d.oyuncular[o.o].para = 0;
      yerleriCiz(u, d);
      kisiCiz(u, d, o.o);
      await sahnele(u, sahne.iflas, u.tahta, { metin: 'İFLAS' }, 1500);
      break;
    case 'ikinciSans':
      d.oyuncular[o.o].ikinciSans = 0;
      await afis(u, `İkinci şans! ${api.adlar[o.o]} ${V.ikinciSansPara} Altınla yeniden başlıyor.`, 1100);
      break;
    case 'elendi':
    case 'ayrildi':
      Object.assign(d.oyuncular[o.o], { elendi: true, ayrildi: o.tip === 'ayrildi', para: 0 });
      for (const k of d.kareler) if (k.sahip === o.o) { k.sahip = null; k.seviye = 0; }
      yerleriCiz(u, d);
      kisiCiz(u, d, o.o);
      piyonlariDiz(u, d);
      await afis(u, `${api.adlar[o.o]} ${o.tip === 'elendi' ? 'elendi' : 'ayrıldı'}. Yerleri boşa çıktı.`, 1000, 'hh-kirmizi');
      break;
    case 'koz':
      d.oyuncular[o.o].koz.push(o.koz);
      kisiCiz(u, d, o.o);
      if (!u.atla) { cal('puan'); const [x, y] = orta(u.kisiler[o.o].el); api.efekt.parcacik(x, y, { adet: 10, sekil: 'yildiz', renk: '#ffcf5c' }); }
      if (benim) await afis(u, `${KOZLAR[o.koz].simge} ${KOZLAR[o.koz].ad} kozu senin!`, 800);
      else await bekle(u, 220);
      break;
    case 'kozOyna': {
      const l = d.oyuncular[o.o].koz, i = l.indexOf(o.koz);
      if (i >= 0) l.splice(i, 1);
      kisiCiz(u, d, o.o);
      if (o.koz === 'zabita') d.kapali[o.kare] = son.kapali[o.kare];
      if (o.koz === 'vitrin') d.parlak[o.kare] = son.parlak[o.kare];
      if (!u.atla) cal(o.koz === 'zabita' ? 'damga' : 'sira');
      if (benim || d.kareler[o.kare]?.sahip === api.ben) api.titret([30, 40, 30]);
      yerleriCiz(u, d);
      if (o.kare !== null && o.koz !== 'taksi' && !u.atla) { const [x, y] = orta(u.kareler[o.kare].el); api.efekt.parcacik(x, y, { adet: 20, sekil: o.koz === 'vitrin' ? 'yildiz' : undefined, renk: o.koz === 'vitrin' ? '#ffcf5c' : '#ff6b6b' }); }
      await afis(u, `${KOZLAR[o.koz].simge} ${benim ? 'Sen' : api.adlar[o.o]}: ${o.koz === 'taksi' ? `Taksiyle ${kareAdi(o.kare)}!` : o.koz === 'ugur' ? `Uğurlu Zar, ${o.sayi}!` : o.koz === 'zabita' ? `${kareAdi(o.kare)} mühürlendi!` : `${kareAdi(o.kare)} ışıl ışıl!`}`, 1000, o.koz === 'zabita' ? 'hh-kirmizi' : '');
      break;
    }
    case 'tekrar':
      if (!u.atla) cal('dogru');
      u.tekrarAdim = son.adim;
      if (benim) api.titret([20, 30, 20]);
      await afis(u, `🎲 Çift geldi, ${benim ? 'bir daha at' : `${api.adlar[o.o]} bir daha atıyor`}!`, 650);
      break;
    case 'bedava':
      await afis(u, benim ? 'Şanslısın: bugün kira yok!' : `${api.adlar[o.o]} kira ödemedi`, 700, 'hh-mavi');
      break;
    case 'sehir': {
      const x = { id: o.id, takim: o.takim };
      d.tur = son.tur;
      d.sehirOlay = SEHIR[o.id].anlik ? null : son.sehirOlay;
      gostergeCiz(u, d);
      yerleriCiz(u, d);
      if (!u.atla) cal(o.id === 'lodos' || o.id === 'kar' ? 'ruzgar' : 'dogru');
      api.titret([25, 40, 25]);
      if (o.id === 'festival' && !u.atla) for (const no of takimKareleri(o.takim)) { const [a, b] = orta(u.kareler[no].el); api.efekt.parcacik(a, b, { adet: 16, sekil: 'yildiz' }); }
      await afis(u, `${SEHIR[o.id].simge} ${SEHIR[o.id].ad}: ${olayMetni(x)}`, 1700, o.id === 'kar' || o.id === 'lodos' ? 'hh-mavi' : '');
      break;
    }
    case 'ihale':
      if (!u.atla) cal('damga');
      api.titret([20, 30, 20]);
      await afis(u, `🔨 ${kareAdi(o.kare)} açık artırmada!`, 800);
      break;
    case 'artir':
      if (!u.atla) cal('para');
      if (!benim) api.titret(15);
      await afis(u, `${benim ? 'Sen' : api.adlar[o.o]}: ${altin(o.tutar)}!`, 420);
      break;
    case 'ihaleBitti':
      u.kutu.replaceChildren();
      u.kok.classList.remove('hh-kutulu');
      if (!u.atla) cal('damga');
      await afis(u, o.o === null ? 'Alıcı çıkmadı' : `🔨 Satıldı! ${benim ? 'Senin' : api.adlar[o.o]}: ${o.teklif}`, 900);
      break;
    case 'zam':
      d.tur = son.tur;
      gostergeCiz(u, d);
      yerleriCiz(u, d);
      api.titret([40, 60, 40]);
      if (!u.atla) cal('kasa');
      await afis(u, `Kiralara zam! Artık ×${katYaz(d)}`, 1100);
      break;
    case 'sira':
      if (d.asama === 'tas') { d.asama = 'zar'; secimKapat(u); }
      d.sira = o.o;
      d.tur = o.tur;
      if (d.sehirOlay && d.sehirOlay.bitis <= d.tur) { d.sehirOlay = null; yerleriCiz(u, d); }
      gostergeCiz(u, d);
      piyonlariDiz(u, d);
      d.oyuncular.forEach((_, i) => kisiCiz(u, d, i));
      break;
    default:
  }
}
const yerleriCiz = (u, d) => V.kareler.forEach((k) => kareCiz(u, d, k.no));

function kapat() {
  const u = E;
  E = null;
  if (!u) return;
  u.atla = true;
  u.kuyruk = [];
  u.uyandir?.();
  u.s3?.kapat();
}

export default {
  id: 'emlak', ad: V.ad, emoji: '🏘️', ozet: 'İstanbul semtlerinde zar at, yer al, kira topla; rakiplerini iflas ettiren kazanır.',
  nasil: 'Önce taşını seç: kedi, köpek, araba… Sonra zar at, ilerle, boş yerleri satın al; başkası aldığın yere gelirse sana kira öder. Semtler pahalandıkça kiralar büyür: Esenler ucuz, Bebek ateş pahası. Aynı renkteki semtleri toplayınca takım olur, ev kurup kirayı büyütürsün; eksik yer rakipteyse üstüne geldiğinde iki katına devralabilir ya da zar atmadan önce takas teklif edebilirsin. Alınmayan yer açık artırmaya çıkar. Elindeki koz kartlarını (Taksi, Uğurlu Zar, Zabıta, Işıklı Vitrin) zardan önce oynayabilirsin; çift atan bir daha atar. Her üç turda bir şehirde yeni bir olay başlar. Nazar Boncuğu bir kirayı yarıya indirir. Tur sınırı yoktur: herkes iflas edip tek kişi kalana kadar sürer, bu yüzden kiralara ara ara zam gelir. Üç ve üzeri kişide ilk iflasta ikinci bir şansın olur.',
  uzaktan: 'tam', veri: './veri/icerik-c.json', enAz: 2, enCok: 6,
  ayarlar: [
    { id: 'sayac', ad: 'Karar süresi (3 ve üzeri kişide)', varsayilan: 'acik', secenekler: [{ deger: 'acik', ad: 'Açık' }, { deger: 'kapali', ad: 'Kapalı' }] },
  ],
  yeniMac: yeniDurum,
  hamle: uygula,
  zaman, ayril, gorunum, ciz, anlik, kapat,
};
