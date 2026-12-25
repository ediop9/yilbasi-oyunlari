// Han Hamam: 2-6 kişilik zar ve mülk oyunu.
// Bütün sayılar ve metinler veri/icerik-c.json dosyasından gelir. Veri, çizimde de gerektiği için modülle birlikte yüklenir.
import { e, dugme, pencere, onayla, bildir } from '../cekirdek/arayuz.js';
import { orta } from '../cekirdek/ortak.js';
import * as sahne from '../cekirdek/sahne.js';

const veriYaniti = await fetch('./veri/icerik-c.json');
if (!veriYaniti.ok) throw new Error('icerik-c.json yüklenemedi');
export const V = await veriYaniti.json();

// ================================================================ kurallar

const A = V.ayar;
const KARE_SAYISI = V.kareler.length;
const OLAY_SAKLA = 48;
const KART_EK_MS = 5000, ANIMASYON_EK_MS = 4000;
const kopya = (x) => JSON.parse(JSON.stringify(x));
const kartBul = (id) => V.kartlar.find((x) => x.id === id);
const kisiTablosu = (n) => V.kisiyeGore[String(n)];

const takimKareleri = (takim) => V.kareler.filter((k) => k.takim === takim).map((k) => k.no);
const evFiyati = (no) => V.takimlar.find((x) => x.id === V.kareler[no].takim)?.evFiyat ?? 0;

function takimTam(d, no) {
  const k = V.kareler[no], s = d.kareler[no].sahip;
  return k.tur === 'mulk' && s !== null && takimKareleri(k.takim).every((n) => d.kareler[n].sahip === s);
}

export const aktifler = (d) => d.oyuncular.map((_, i) => i).filter((i) => !d.oyuncular[i].elendi);
export const sonBolumMu = (d) => d.tur > d.turSayisi - kisiTablosu(d.oyuncular.length).sonBolumTurSayisi;

export function kiraHesapla(d, no) {
  const k = V.kareler[no], { sahip, seviye } = d.kareler[no];
  if (!k.kira || sahip === null) return 0;
  let kira;
  if (k.tur === 'ulasim') {
    const adet = V.kareler.filter((x) => x.tur === 'ulasim' && d.kareler[x.no].sahip === sahip).length;
    kira = k.kira[Math.max(0, adet - 1)];
  } else kira = takimTam(d, no) ? k.kira[1 + seviye] : k.kira[0];
  return sonBolumMu(d) ? kira * A.sonBolumKiraKati : kira;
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
  && d.kareler[no].seviye < A.enCokSeviye && d.oyuncular[o].para >= evFiyati(no);

export function satilabilir(d, o, no) {
  if (d.kareler[no].sahip !== o) return false;
  const k = V.kareler[no];
  return k.tur === 'ulasim' || takimKareleri(k.takim).every((n) => d.kareler[n].seviye === 0);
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
  d.bekleyen = null;
  d.asama = 'zar';
  const p = d.oyuncular[d.sira];
  if (p.mahsur && p.deneme >= A.firtinaEnCokDeneme) { p.mahsur = false; p.deneme = 0; }
}

function siraBitir(d) {
  const n = d.oyuncular.length, yer = (i) => (i - d.ilk + n) % n;
  let y = d.sira;
  do y = (y + 1) % n; while (d.oyuncular[y].elendi);
  const yeniTur = yer(y) <= yer(d.sira);
  d.sira = y;
  if (yeniTur) {
    d.tur += 1;
    if (d.tur > d.turSayisi) { bitir(d, 'sure'); return; }
    if (sonBolumMu(d) && !sonBolumMu({ ...d, tur: d.tur - 1 })) olay(d, 'sonBolum', {});
  }
  olay(d, 'sira', { o: d.sira, tur: d.tur });
  siraBaslat(d);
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
      if (p.para < k.fiyat) { insaKontrol(d); return; }
      d.asama = 'satinal';
      d.bekleyen = { tur: 'satinal', kare: no, fiyat: k.fiyat };
    } else if (sahip === o) insaKontrol(d);
    else {
      const tutar = kiraHesapla(d, no);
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
    case 'geride': paraTasi(d, null, o, gerideMi(d, o) ? kart.deger : kart.digerDeger, 'kart'); break;
    default:
  }
  insaKontrol(d);
}

function evKoy(d, no) {
  d.kareler[no].seviye += 1;
  olay(d, 'ev', { kare: no, seviye: d.kareler[no].seviye });
}

function sahiplen(d, no) {
  const o = d.sira;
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
  const kisa = ayarlar?.uzunluk === 'kisa' || (ayarlar?.uzunluk !== 'uzun' && n >= 5);
  const ilk = Number.isInteger(ctx.baslayan) && ctx.baslayan >= 0 && ctx.baslayan < n ? ctx.baslayan : Math.floor(ctx.rastgele() * n);
  const d = {
    surum: V.surum, asama: 'zar', turSayisi: kisa ? T.kisaOyunTurSayisi : T.turSayisi, tur: 1, ilk, sira: ilk,
    oyuncular: Array.from({ length: n }, (_, i) => ({
      para: A.baslangicPara + T.siraEki[(i - ilk + n) % n], poz: 0, nazar: A.nazarBaslangic, kure: 0, mahsur: false, deneme: 0,
      ikinciSans: T.ikinciSansHakki, elendi: false, ayrildi: false, elenmeNo: null,
    })),
    kareler: V.kareler.map(() => ({ sahip: null, seviye: 0 })),
    kumbara: A.kumbaraBaslangic, deste: ctx.karistir(V.kartlar.map((k) => k.id)),
    zar: null, bekleyen: null, insaSayisi: 0, olaylar: [], olayNo: 0, adim: 0, sonuc: null, bitti: null,
    sureMs: ayarlar?.sayac === 'kapali' ? 0 : T.kararSuresiSn * 1000, kararBitis: null,
  };
  return kapanis(d, ctx);
}

// Her kabul edilen değişiklikten sonra: adım numarası ve karar süresi.
function kapanis(d, ctx) {
  d.adim += 1;
  d.kararBitis = d.sureMs && !d.bitti ? ctx.simdi + d.sureMs + ANIMASYON_EK_MS + (d.asama === 'kart' ? KART_EK_MS : 0) : null;
  return d;
}

// Oyundan çıkma: "Pes et" ya da kurucunun kopan oyuncuyu çıkarması.
function cikar(d, o, neden) {
  const p = d.oyuncular[o];
  if (d.bitti) return;
  if (p.elendi) { p.ayrildi = true; return; }
  p.ayrildi = true;
  yerleriBosalt(d, o);
  ele(d, o, 'ayrildi');
  if (aktifler(d).length === 1) bitir(d, neden);
  else if (d.sira === o) siraBitir(d);
  else if (d.bekleyen?.alacakli === o) insaKontrol(d);
}

// Saf kural motoru: geçersiz hamlede null döner, girdiyi değiştirmez.
export function uygula(durum, o, h, ctx) {
  if (!h || typeof h !== 'object' || typeof h.eylem !== 'string' || durum.asama === 'bitti') return null;
  if (!Number.isInteger(o) || !durum.oyuncular[o] || durum.oyuncular[o].elendi) return null;
  const no = h.kare;
  if (no !== undefined && (!Number.isInteger(no) || no < 0 || no >= KARE_SAYISI)) return null;
  const d = kopya(durum);
  if (h.eylem === 'PES') { cikar(d, o, 'pes'); return kapanis(d, ctx); }
  if (d.sira !== o) return null;
  return isle(d, o, h.eylem, no, ctx) ? kapanis(d, ctx) : null;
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
      } else if (cift) paraTasi(d, null, o, A.ciftBonusu, 'cift');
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
    case 'satinal:GEC':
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
      paraTasi(d, o, null, evFiyati(no), 'ev');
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
  if (durum.bitti || durum.kararBitis === null || ctx.simdi < durum.kararBitis) return null;
  const o = durum.sira;
  let d = durum;
  do {
    const y = uygula(d, o, kendiliginden(d), ctx);
    if (!y) return d === durum ? null : d;
    d = y;
  } while (d.asama === 'borc' && d.sira === o);
  return d;
}

function ayril(durum, o, ctx) {
  const d = kopya(durum);
  cikar(d, o, 'ayrilma');
  return kapanis(d, ctx);
}

// Gizli tek bilgi destenin sırasıdır; görünüme konmaz.
function gorunum(d, oyuncu, ctx) {
  let bekleyen = d.bekleyen;
  if (d.asama === 'kart') {
    const { etki } = kartBul(bekleyen.kartId);
    if (etki === 'rakipten' || etki === 'rakibe') bekleyen = { ...bekleyen, hedef: rakipSec(d, d.sira, etki === 'rakipten') };
  }
  return {
    asama: d.asama, turSayisi: d.turSayisi, tur: d.tur, ilk: d.ilk, sira: d.sira, oyuncular: d.oyuncular, kareler: d.kareler,
    kumbara: d.kumbara, zar: d.zar, bekleyen, insaSayisi: d.insaSayisi, olaylar: d.olaylar, olayNo: d.olayNo,
    sonuc: d.sonuc, bitti: d.bitti, adim: String(d.adim), siraSende: !d.bitti && d.sira === oyuncu,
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
const konum = (no) => (no < 5 ? [0, no] : no < 13 ? [no - 4, 4] : no < 17 ? [8, 16 - no] : [24 - no, 0]); // satır, sütun
const resim = (ad, sinif) => e('img', { src: `${GORSEL}${ad}.svg`, alt: '', draggable: 'false', sinif });
const evResmi = (seviye) => ['', 'ev-1', 'ev-2', 'konak'][seviye];
const kareAdi = (no) => V.kareler[no].ad;
const para = (n) => e('span', { sinif: 'hh-para' }, resim('altin'), String(n));
const saatYaz = (dk) => `${String(Math.floor(dk / 60) % 24).padStart(2, '0')}:${String(dk % 60).padStart(2, '0')}`;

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
  const zarlar = [resim('zar-1', 'hh-zar'), resim('zar-6', 'hh-zar')];
  const kisiler = g.oyuncular.map((_, i) => {
    const tutar = e('b', { sinif: 'hh-tutar' }), alt = e('span', { sinif: 'hh-esya' });
    const el = e('button', { type: 'button', sinif: 'hh-kisi', tikla: () => kisiPenceresi(i) },
      resim(`rozet-${i + 1}`, 'hh-kisi-rozet'), e('span', { sinif: 'hh-kisi-yazi' }, e('span', { sinif: 'hh-kisi-ad', metin: api.adlar[i] }), tutar), alt);
    return { el, tutar, alt };
  });
  const u = {
    kok, kareler, piyonlar, zarlar, kisiler, saat: e('div', { sinif: 'hh-saat' }), tur: e('div', { sinif: 'hh-tur' }),
    kumbara: e('div', { sinif: 'hh-kumbara' }), kutu: e('div', { sinif: 'hh-kutu' }), afis: e('div', { sinif: 'hh-afis', hidden: true }),
    ileti: e('p', { sinif: 'hh-ileti', 'aria-live': 'polite' }), sure: e('span', { sinif: 'sayac hh-sure' }), dugmeler: e('div', { sinif: 'hh-dugmeler' }),
    sonuc: e('div', { sinif: 'hh-sonuc', hidden: true }),
    kuyruk: [], calisiyor: false, atla: false, uyandir: null, g: null, api, evde: null,
  };
  u.katman = e('div', { sinif: 'hh-katman' }, piyonlar);
  u.tahta = e('div', { sinif: 'hh-tahta' }, kareler.map((k) => k.el),
    e('div', { sinif: 'hh-orta' }, e('div', { sinif: 'hh-gosterge' }, u.saat, u.tur, u.kumbara), e('div', { sinif: 'hh-zarlar' }, zarlar), u.kutu, u.afis), u.katman);
  u.tahta.addEventListener('pointerdown', () => { if (u.calisiyor) { u.atla = true; u.uyandir?.(); } });
  u.panel = e('div', { sinif: 'hh-panel' }, e('div', { sinif: 'hh-ileti-satir' }, u.ileti, u.sure), u.dugmeler);
  u.kok.replaceChildren(u.sonuc, e('div', { sinif: `hh-kisiler${n === 2 ? ' hh-iki' : ''}` }, kisiler.map((k) => k.el)), u.tahta, u.panel);
  u.kok.classList.toggle('hh-kalabalik', n > 3);
  return u;
}

function ciz(kok, g, api) {
  if (E?.kok !== kok || !E.tahta.isConnected && E.g) {
    kapat();
    E = kur(kok, g, api);
  }
  const u = E, yeni = api.yeniOlaylar(g.olaylar);
  u.api = api;
  if (!u.g || document.hidden || !yeni.length) {
    if (!u.calisiyor) { tamCiz(u, g); return; }
    if (document.hidden) { u.kuyruk = []; u.atla = true; u.uyandir?.(); }
  }
  u.kuyruk.push({ g, yeni });
  if (u.kuyruk.length > 2) { u.atla = true; u.uyandir?.(); }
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
}

function piyonlariDiz(u, d) {
  const yer = new Map();
  d.oyuncular.forEach((p, i) => { if (!p.elendi) yer.set(p.poz, [...(yer.get(p.poz) ?? []), i]); });
  d.oyuncular.forEach((p, i) => { u.piyonlar[i].hidden = p.elendi; });
  for (const [no, l] of yer) {
    let [boy, yerler] = YERLESIM[l.length === 5 ? 6 : l.length];
    // Başlangıç karesinde herkes toplanır; piyonlar yukarı sıkışır, karenin adı altta okunur kalır.
    if (V.kareler[no].tur === 'baslangic' && u.tahta.clientHeight) {
      const h = u.tahta.clientHeight / 9, iki = l.length > 3, sigan = (h - 17) / (iki ? 2 : 1);
      boy = Math.max(13, Math.min(boy, sigan));
      const ust = 3 + boy / 2 - h / 2;
      if (iki && h < 50) {
        // Kısa ekranda iki sıra adı örter: hafifçe üst üste binen tek sıra.
        boy = 16;
        const ara = (u.tahta.clientWidth / 5 - 6 - boy) / (l.length - 1);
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
  st.left = `calc(${(s + 0.5) * 20}% + ${dx}px)`;
  st.top = `calc(${(r + 0.5) * (100 / 9)}% + ${dy}px)`;
  st.width = st.height = `${boy}px`;
}

function kisiCiz(u, d, i) {
  const p = d.oyuncular[i], k = u.kisiler[i];
  k.tutar.textContent = p.elendi ? (p.ayrildi ? 'ayrıldı' : 'elendi') : String(p.para);
  k.alt.replaceChildren(...Array.from({ length: p.nazar }, () => resim('nazar')), ...Array.from({ length: p.kure }, () => resim('kar-kuregi')));
  k.el.classList.toggle('hh-elendi', p.elendi);
  k.el.classList.toggle('hh-sirada', i === d.sira && !d.bitti);
  k.el.setAttribute('aria-label', `${u.api.adlar[i]}, ${p.elendi ? 'oyun dışı' : `${p.para} Altın`}`);
}

function gostergeCiz(u, d) {
  const adim = kisiTablosu(d.oyuncular.length).saatAdimiDakika;
  u.saat.textContent = d.bitti && d.sonuc?.neden === 'sure' ? '00:00' : saatYaz(24 * 60 - (d.turSayisi - Math.min(d.tur, d.turSayisi) + 1) * adim);
  u.tur.textContent = `Tur ${Math.min(d.tur, d.turSayisi)}/${d.turSayisi}`;
  u.kumbara.replaceChildren(resim('kare-kumbara'), String(d.kumbara));
  u.kok.classList.toggle('hh-son-bolum', sonBolumMu(d));
}

function tamCiz(u, g) {
  u.g = kopya(g);
  u.afis.hidden = true;
  V.kareler.forEach((k) => kareCiz(u, g, k.no));
  piyonlariDiz(u, g);
  g.oyuncular.forEach((_, i) => kisiCiz(u, g, i));
  gostergeCiz(u, g);
  if (g.zar) g.zar.forEach((z, i) => { u.zarlar[i].src = `${GORSEL}zar-${z}.svg`; });
  kararCiz(u, g);
}

// ---- Karar alanı: ortadaki kutu ve alttaki düğmeler ----
function kareKarti(g, no, baslik) {
  const k = V.kareler[no], x = g.kareler[no], takim = V.takimlar.find((t) => t.id === k.takim);
  const tepe = e('div', { sinif: 'hh-kart-tepe' }, resim(`kare-${k.simge}`), e('strong', { metin: k.ad }));
  if (takim) tepe.style.borderColor = takim.renk;
  const satir = (ad, deger, su) => e('div', { sinif: su ? 'hh-simdi' : '' }, e('span', { metin: ad }), e('b', { metin: String(deger) }));
  const l = [];
  if (k.tur === 'mulk') {
    const tam = takimTam(g, no);
    ['Kira', 'Takım tamam', ...V.seviyeAdlari.slice(1)].forEach((ad, i) => l.push(satir(ad, k.kira[i], x.sahip !== null && (tam ? i === x.seviye + 1 : i === 0))));
    l.push(satir('Ev fiyatı', takim.evFiyat));
  } else if (k.tur === 'ulasim') l.push(satir('Kira', k.kira[0]), satir('İkisi de aynı kişide', k.kira[1]));
  return e('div', { sinif: 'hh-tapu' }, baslik ? e('p', { sinif: 'hh-tapu-ust', metin: baslik }) : null, tepe, e('div', { sinif: 'hh-tablo' }, l));
}

function kartKutusu(g, u) {
  const k = kartBul(g.bekleyen.kartId), n = g.oyuncular.length, { hedef } = g.bekleyen;
  return e('div', { sinif: 'hh-surpriz' }, resim('kare-paket'), e('strong', { metin: k.baslik }), e('p', { metin: n > 2 && k.metinCok ? k.metinCok : k.metin }),
    n > 2 && hedef !== undefined ? e('p', { sinif: 'hh-hedef', metin: `Hedef: ${u.api.adlar[hedef]}` }) : null);
}

function kararCiz(u, g) {
  const { api } = u, ben = g.siraSende, ad = api.adlar[g.sira], b = g.bekleyen, p = g.oyuncular[g.sira];
  const yap = (eylem, kare) => () => {
    if (u.calisiyor || u.gonderilen === g.adim) return;
    if (api.hamle(kare === undefined ? { eylem } : { eylem, kare })) u.gonderilen = u.g.adim === g.adim ? g.adim : null;
  };
  const d = (metin, eylem, sinif = '', kapali = false, kare) => dugme(metin, yap(eylem, kare), sinif, { disabled: kapali });
  const listede = (no, eylem, sag, simge) => e('button', { type: 'button', sinif: 'dugme hh-liste-dugme', tikla: yap(eylem, no) }, resim(simge), e('span', { metin: kareAdi(no) }), e('b', { metin: sag }));
  let ileti = '', kutu = null, dugmeler = [];
  const secili = new Set();
  switch (g.asama) {
    case 'zar':
      if (p.mahsur) {
        ileti = ben ? 'Karda mahsur kaldın. Nasıl çıkacaksın?' : `${ad} karda mahsur`;
        kutu = e('div', { sinif: 'hh-surpriz' }, resim('kare-kar'), e('strong', { metin: 'Kar Fırtınası' }), e('p', { metin: `Çift atarsan kurtulursun. ${A.firtinaEnCokDeneme} denemeden sonra yol kendiliğinden açılır. (${p.deneme}/${A.firtinaEnCokDeneme})` }));
        dugmeler = [d(`${A.firtinaUcreti} Altın Öde`, 'FIRTINA_ODE', '', p.para < A.firtinaUcreti), p.kure ? d('Küreği Kullan', 'FIRTINA_KUREK') : null, d('Çift Dene', 'ZAR_AT', 'dugme-ana')];
      } else {
        ileti = ben ? 'Sıra sende!' : `${ad} zar atacak`;
        dugmeler = [d('Zar At', 'ZAR_AT', 'dugme-ana')];
      }
      break;
    case 'kart':
      ileti = ben ? 'Sürpriz sana çıktı!' : `Sürpriz: ${ad}`;
      kutu = kartKutusu(g, u);
      dugmeler = [d('Tamam', 'KART_TAMAM', 'dugme-ana')];
      break;
    case 'satinal':
      ileti = ben ? `${kareAdi(b.kare)} satılık. Alacak mısın?` : `${ad} ${kareAdi(b.kare)} için karar veriyor`;
      kutu = kareKarti(g, b.kare, 'Satılık');
      dugmeler = [d('Geç', 'GEC'), d(`Satın Al (${b.fiyat})`, 'AL', 'dugme-ana')];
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
        return listede(no, 'EV_KUR', `${V.seviyeAdlari[s]} ${evFiyati(no)}`, evResmi(s));
      });
      kutu = ben ? e('div', { sinif: 'hh-liste' }, l) : null;
      dugmeler = [d('Sırayı Bitir', 'TUR_BITIR', 'dugme-ana')];
      break;
    }
    default:
  }
  if (!ben && g.oyuncular[api.ben].elendi && !g.bitti) dugmeler = [dugme('Tezahürat 👏', () => tezahuratGonder(u, u.g.sira), 'genis hh-tezahurat')];
  else if (!ben) dugmeler = [];
  u.kareler.forEach((k, no) => k.el.classList.toggle('hh-secili', secili.has(no)));
  u.kutu.replaceChildren(...[kutu].filter(Boolean));
  u.kok.classList.toggle('hh-kutulu', !!kutu);
  u.ileti.textContent = ileti || (g.bitti ? '' : ad);
  u.dugmeler.replaceChildren(...dugmeler.filter(Boolean));
  u.panel.hidden = !!g.bitti;
  u.panel.classList.toggle('hh-bende', ben);
  if (g.kalanMs !== null && !g.bitti) api.efekt.sayac(u.sure, g.kalanMs, api.alindi, () => !api.cevrimici || api.bagli.some((b, i) => !b && !api.ayrilan.includes(i)));
  else api.efekt.sayac(u.sure, null);
  u.sure.hidden = g.kalanMs === null;
  if (u.gorulenSira !== g.sira && !g.bitti && !document.hidden) sahne.siraDegisti(u.panel, { benim: ben, titresim: false });
  u.gorulenSira = g.sira;
  sonucCiz(u, g);
}

function sonucCiz(u, g) {
  u.sonuc.hidden = !g.bitti;
  if (!g.bitti) return;
  const { adlar } = u.api, { neden, siralama, dokum } = g.sonuc, kz = g.bitti.kazananlar;
  const cikan = adlar[siralama[1]]; // maçı bitiren, en son çıkan
  const baslik = kz.length > 1 ? 'Berabere! Çarşıyı bölüşün.' : neden === 'sure' ? `Gece yarısı! Çarşının sahibi: ${adlar[kz[0]]}`
    : neden === 'iflas' ? `${cikan} iflas etti. Çarşı ${adlar[kz[0]]} oyuncusunun!` : `${cikan} oyundan çıktı. Çarşı ${adlar[kz[0]]} oyuncusunun!`;
  u.sonuc.replaceChildren(e('strong', { metin: baslik }), ...siralama.map((i, s) => e('div', { sinif: 'hh-sonuc-satir' },
    e('b', { metin: `${s + 1}.` }), resim(`rozet-${i + 1}`), e('span', { sinif: 'hh-sonuc-ad', metin: adlar[i] }),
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
    firtina: 'Zarla gelirsen bir şey olmaz. Yol kapanınca burada mahsur kalınır.',
  };
  pencere(k.ad, [
    k.fiyat ? kareKarti(g, no) : e('p', { metin: NOT[k.tur] }),
    k.fiyat ? e('p', { metin: x.sahip === null ? `Boş. Fiyatı ${k.fiyat} Altın.` : `Sahibi: ${u.api.adlar[x.sahip]}. Şu anki kira ${kiraHesapla(g, no)} Altın.` }) : null,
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
  const hizli = d.oyuncular.length > 3 && !benim;
  switch (o.tip) {
    case 'zar': {
      u.kutu.replaceChildren();
      u.kok.classList.remove('hh-kutulu');
      if (!d.oyuncular[api.ben].elendi) u.dugmeler.replaceChildren(); // izleyenin tezahürat düğmesi kalır
      u.ileti.textContent = benim ? 'Zarlar yuvarlanıyor…' : `${api.adlar[o.o]} zar attı`;
      const alan = u.zarlar[0].parentElement, yuzler = [o.a, o.b];
      u.zarlar.forEach((z, i) => { z.src = `${GORSEL}zar-${yuzler[i]}.svg`; });
      alan.classList.remove('hh-cift');
      if (benim) api.titret(30);
      await sahnele(u, sahne.zar3b, alan, { yuzler, boy: 58 }, 900);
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
      for (let k = 0; k < Math.abs(o.adim); k++) {
        no = (no + yon + KARE_SAYISI) % KARE_SAYISI;
        p.poz = no;
        if (u.atla) continue;
        piyonKoy(u, o.o, no, [0, -6], 32);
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
      if (benim) api.titret([30, 40, 30]);
      await afis(u, `${V.takimlar.find((t) => t.id === o.takim).ad} takımı tamam!`, 850);
      break;
    }
    case 'ev':
      d.kareler[o.kare].seviye = o.seviye;
      kareCiz(u, d, o.kare);
      if (d.kareler[o.kare].sahip === api.ben) api.titret(35);
      await sahnele(u, sahne.evKur, u.kareler[o.kare].el, { konak: o.seviye === A.enCokSeviye }, 500);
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
    case 'sonBolum':
      d.tur = son.tur;
      gostergeCiz(u, d);
      yerleriCiz(u, d);
      api.titret([40, 60, 40]);
      await afis(u, 'Son yarım saat! Kiralar iki katı.', 1300);
      break;
    case 'sira':
      d.sira = o.o;
      d.tur = o.tur;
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
}

export default {
  id: 'emlak', ad: V.ad, emoji: '🏘️', ozet: 'Zar at, yer al, kira topla; gece yarısı en zengin olan kazanır.',
  nasil: 'Zar at, ilerle, boş yerleri satın al; başkası aldığın yere gelirse sana kira öder. Aynı renkten iki yeri toplayınca takım olur, ev kurup kirayı büyütürsün; eksik yer rakipteyse üstüne geldiğinde iki katına devralabilirsin. Nazar Boncuğu bir kirayı yarıya indirir. Gece yarısı en zengin olan kazanır; üç ve üzeri kişide ilk iflasta ikinci bir şansın olur.',
  uzaktan: 'tam', veri: './veri/icerik-c.json', enAz: 2, enCok: 6,
  ayarlar: [
    { id: 'uzunluk', ad: 'Oyun uzunluğu', varsayilan: 'oto', secenekler: [{ deger: 'oto', ad: 'Otomatik' }, { deger: 'kisa', ad: 'Kısa' }, { deger: 'uzun', ad: 'Uzun' }] },
    { id: 'sayac', ad: 'Karar süresi (3 ve üzeri kişide)', varsayilan: 'acik', secenekler: [{ deger: 'acik', ad: 'Açık' }, { deger: 'kapali', ad: 'Kapalı' }] },
  ],
  yeniMac: yeniDurum,
  hamle: uygula,
  zaman, ayril, gorunum, ciz, anlik, kapat,
};
