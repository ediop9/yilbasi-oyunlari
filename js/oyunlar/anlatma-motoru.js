// Yasak Kelime ile Ben Kimim "Hızlı Anlat" için ortak, süreli anlatma motoru.
// Kişi sayısını bilmez: çizelgedeki satırı oynatır { anlatan, tahminciler, gozculer }.
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';
import { azalt } from '../cekirdek/efekt.js';
import {
  bekleyisKart, bekleyisSahne, damga, dizi, dugme, enCoklar, etkinler, girsin, hamleDugme, hazirDugme, hazirKoy, hazirSil,
  hazirTamam, hepsiHazir, imzala, kalabalik, kopya, kucukSayac, kucukSayacDur, kucukSayacYeri, oge, olayEkle, orta, puanSatiri,
  gecenSaat, macDurdu, norm, rekorBak, rekorYaz, resim, seritKoy, seritYeri, tazele, tekKalan, temizMetin, TITRE
} from './ortak-anlatma.js';
import { botMu, yasakSoz, yaziBolumu, yaziliMi } from './anlatma-yazili.js';

const AYAR = {
  sayimMs: 3500, payMs: 700, kartErkenMs: 500, pas: 3, deste: 40, erkenKart: 2, ciftDokunmaMs: 250,
  gecYasakMs: 2500, incelemeMs: 20000, otoBaslaMs: 15000, uzatmaMs: 30000, bekleyisMs: 3000, gozcuPayMs: 700
};

// s: { yasakli, nasil, deste(d, ctx, adet) -> [{id, hedef, yasaklar, mod}], kullan(d, ctx, kart),
//      unvan(d, ctx, puan), rekorAnahtari(d), bilgi(d), studyo (yalnız görünüm: deste, kum saati, sahnedeki karakter) }
// Puan kipi (d.kip): 'ortak' (2 kişi), 'bireysel' ya da 'takim'.
export function anlatmaMotoru(s) {
  const V = ['dogru', 'pas', ...(s.yasakli ? ['yasak'] : [])];
  const satir = (d) => d.cizelge[d.turNo];
  const etkin = (k) => (k.silindi ? 'silindi' : k.itiraz ? 'yasak' : k.sonuc);
  const say = (liste, e) => liste.filter((k) => etkin(k) === e).length;
  const turPuani = (liste) => Math.max(0, say(liste, 'dogru') - say(liste, 'yasak'));

  // ek: { sureMs, cizelge, kip, takimlar, kimBildi, ... }
  function yeni(ek, ctx) {
    const n = ctx.oyuncuSayisi;
    const d = {
      takimlar: null, kimBildi: false, ...ek, asama: 'TUR_HAZIR', turNo: 0, aktif: dizi(n, true), hazir: [], hazirAn: null, asamaAn: 0,
      baslangic: 0, bitis: 0, kartAcik: false, deste: [], desteBitti: false, kartNo: 0, pasKaldi: AYAR.pas, oynanan: [], yarimKart: null,
      itirazKaldi: 1, turlar: [], erken: [], degisim: 0, gorulen: [], onden: [], uzatma: false, kisaldi: false, yarida: false,
      olaylar: [], olayNo: 0, sonuc: null, bitti: null
    };
    turAc(d, ctx);
    return d;
  }

  // Anlatana önden giden kartlar da görülmüş sayılır; sonra ancak başka kart kalmazsa çıkar.
  function ondekileriYak(d) {
    if (d.asama === 'TUR' && d.kartAcik) for (const k of d.deste.slice(d.kartNo + 1, d.kartNo + 3)) d.onden.push(k.id);
  }
  function desteKur(d, ctx) {
    const l = s.deste({ ...d, gorulen: [...d.gorulen, ...d.onden] }, ctx, AYAR.deste);
    const eldeki = new Set(l.map((k) => k.id));
    return l.length < AYAR.deste ? [...l, ...s.deste(d, ctx, AYAR.deste).filter((k) => !eldeki.has(k.id) && d.onden.includes(k.id))] : l;
  }

  function turAc(d, ctx) {
    ondekileriYak(d);
    Object.assign(d, { asama: 'TUR_HAZIR', asamaAn: ctx.simdi, deste: [], oynanan: [], yarimKart: null, kartAcik: false, yazi: [] });
    hazirSil(d);
    olayEkle(d, 'turHazir', {});
  }

  function turBaslat(d, ctx) {
    Object.assign(d, {
      deste: desteKur(d, ctx), kartNo: 0, pasKaldi: AYAR.pas, itirazKaldi: 1, degisim: 0, erken: [],
      baslangic: ctx.simdi + AYAR.sayimMs, asama: 'TUR'
    });
    d.bitis = d.baslangic + (satir(d).sureMs || d.sureMs);
    hazirSil(d);
    kartAl(d, ctx);
    olayEkle(d, 'sayim', {});
    if (!d.deste.length) inceleme(d, ctx);
  }

  function inceleme(d, ctx) {
    ondekileriYak(d);
    d.yarimKart = d.deste[d.kartNo] || null;
    d.desteBitti = !d.yarimKart;
    d.asama = 'INCELEME';
    d.asamaAn = ctx.simdi;
    d.erken = [];
    hazirSil(d);
    olayEkle(d, 'sureBitti', {});
  }

  function kartAl(d, ctx) {
    const k = d.deste[d.kartNo];
    d.yazi = [];
    if (k) { d.gorulen.push(k.id); s.kullan(d, ctx, k); }
  }

  function kartGec(d, ctx, sonuc, { bilen = null, basan = null } = {}) {
    const k = d.deste[d.kartNo];
    if (!k || (sonuc === 'pas' && d.pasKaldi < 1)) return false;
    if (sonuc === 'pas') d.pasKaldi -= 1;
    d.oynanan.push({ hedef: k.hedef, yasaklar: k.yasaklar || [], sonuc, bilen, basan, itiraz: false, silindi: false, kapanis: ctx.simdi });
    d.kartNo += 1;
    olayEkle(d, 'kart', { sonuc, bilen });
    let seri = 0;
    while (seri < d.oynanan.length && d.oynanan[d.oynanan.length - 1 - seri].sonuc === 'dogru') seri += 1;
    if (seri && seri % 3 === 0) olayEkle(d, 'seri', {});
    kartAl(d, ctx);
    return true;
  }

  // Tur puanı bir kez, inceleme kapanırken yazılır.
  function turYaz(d) {
    const r = satir(d);
    const puan = turPuani(d.oynanan);
    const kazanc = dizi(d.aktif.length, 0);
    kazanc[r.anlatan] = puan;
    if (d.kimBildi) d.oynanan.forEach((k) => { if (etkin(k) === 'dogru' && k.bilen !== null) kazanc[k.bilen] += 1; });
    else if (d.kip === 'bireysel') r.tahminciler.forEach((o) => { kazanc[o] = puan; });
    d.turlar.push({ anlatan: r.anlatan, puan, kazanc, katilan: [r.anlatan, ...r.tahminciler], takim: r.takim ?? null });
  }

  const takimPuani = (turlar) => [0, 1].map((t) => turlar.reduce((x, y) => x + (y.takim === t ? y.puan : 0), 0));
  function puanlar(d, turlar = d.turlar) {
    if (d.kip === 'takim') {
      const p = takimPuani(turlar);
      return d.aktif.map((_, o) => p[d.takimlar[0].includes(o) ? 0 : 1]);
    }
    return d.aktif.map((_, o) => turlar.reduce((x, y) => x + y.kazanc[o], 0));
  }

  function sonucKur(d, ctx) {
    const l = etkinler(d);
    // Takım yarıda kaldıysa iki takımın da oynadığı son eşit tur sayısı geçerlidir.
    const turlar = d.yarida ? d.turlar.slice(0, d.turlar.length - d.turlar.length % 2) : d.turlar;
    const p = puanlar(d, turlar);
    const toplam = turlar.reduce((t, x) => t + x.puan, 0);
    const anlatma = d.aktif.map((_, o) => turlar.filter((x) => x.anlatan === o));
    const ort = anlatma.map((x) => (x.length ? x.reduce((t, y) => t + y.puan, 0) / x.length : -1));
    d.asama = 'SONUC';
    d.sonuc = { toplam, puan: p, enIyi: turlar.length ? enCoklar(ort, l).filter((o) => ort[o] > 0) : [], unvan: null, rekor: null, takim: null, oynadi: null };
    if (d.kip === 'ortak') {
      d.sonuc.unvan = s.unvan(d, ctx, toplam);
      d.sonuc.rekor = d.kisaldi ? null : rekorBak(ctx, s.rekorAnahtari(d), toplam);
      d.bitti = { kazananlar: [], puanlar: p, ortak: true, ortakPuan: toplam };
    } else if (d.kip === 'takim') {
      const t = takimPuani(turlar);
      d.sonuc.takim = t;
      d.bitti = { kazananlar: l.filter((o) => t[0] === t[1] || d.takimlar[t[0] > t[1] ? 0 : 1].includes(o)), puanlar: p };
      if (d.yarida && !turlar.length) d.bitti = { kazananlar: [], puanlar: p, gecersiz: true };
    } else if (l.length < 2) d.bitti = tekKalan(d, p);
    else {
      // Biri ayrıldıysa tur sayıları eşit değildir: tur başına ortalama sıralar.
      const oynadi = d.aktif.map((_, o) => turlar.filter((x) => x.katilan.includes(o)).length);
      if (d.kisaldi) d.sonuc.oynadi = oynadi;
      const aday = l.filter((o) => oynadi[o]);
      const olcut = p.map((x, o) => (d.kisaldi ? x / Math.max(1, oynadi[o]) : x));
      d.bitti = { kazananlar: aday.length ? enCoklar(olcut, aday) : [], puanlar: p };
    }
    olayEkle(d, 'sonuc', { rekor: !!(d.sonuc.rekor && d.sonuc.rekor.yeni) });
  }

  function bitir(d, ctx) {
    if (d.kip !== 'takim' || d.yarida) { sonucKur(d, ctx); return; }
    d.asama = 'BEKLEYIS';
    d.bitis = ctx.simdi + AYAR.bekleyisMs;
  }

  function uzatmaEkle(d) {
    const ilk = d.cizelge[0].takim;
    for (const t of [ilk, 1 - ilk]) {
      const uye = d.takimlar[t].filter((o) => d.aktif[o]);
      const anlattigi = (o) => d.turlar.filter((x) => x.anlatan === o).length;
      const anlatan = uye.slice().sort((a, b) => anlattigi(a) - anlattigi(b))[0];
      d.cizelge.push({ anlatan, tahminciler: uye.filter((o) => o !== anlatan), gozculer: d.takimlar[1 - t].filter((o) => d.aktif[o]), takim: t, sureMs: AYAR.uzatmaMs });
    }
    d.uzatma = true;
    olayEkle(d, 'uzatma', {});
  }

  function sonrakiTur(d, ctx) {
    d.turNo += 1;
    const kartYok = d.desteBitti && !d.oynanan.length;
    if (d.turNo >= d.cizelge.length && d.kip === 'takim' && !d.uzatma && !kartYok) {
      const [a, b] = takimPuani(d.turlar);
      if (a === b) uzatmaEkle(d);
    }
    if (d.turNo >= d.cizelge.length || etkinler(d).length < 2 || kartYok) bitir(d, ctx);
    else turAc(d, ctx);
  }

  function turHazirMi(d, ctx) {
    if (!kalabalik(d)) return hepsiHazir(d);
    const r = satir(d);
    if (d.hazir[r.anlatan] && r.tahminciler.some((o) => d.hazir[o])) return true;
    const bas = d.turNo === 0 ? d.hazirAn : d.asamaAn; // ilk turda önce birinin hazır demesi beklenir
    return bas !== null && ctx.simdi >= bas + AYAR.otoBaslaMs;
  }

  // Süre ya da sayım tamamsa aşamayı ilerletir.
  function ilerlet(d, ctx) {
    if (d.asama === 'TUR_HAZIR' && turHazirMi(d, ctx)) turBaslat(d, ctx);
    else if (d.asama === 'INCELEME' && (hazirTamam(d, ctx) || (kalabalik(d) && ctx.simdi >= d.asamaAn + AYAR.incelemeMs))) {
      turYaz(d);
      sonrakiTur(d, ctx);
    } else if (d.asama === 'BEKLEYIS' && ctx.simdi >= d.bitis) sonucKur(d, ctx);
    else return false;
    return true;
  }

  function kartHamlesi(d, o, h, ctx) {
    const r = satir(d);
    if (d.asama !== 'TUR' || o !== r.anlatan || h.turNo !== d.turNo || !Number.isInteger(h.kartNo) || !V.includes(h.sonuc)) return null;
    if (ctx.simdi < d.baslangic || ctx.simdi > d.bitis + AYAR.payMs) return null;
    const bilen = d.kimBildi && h.sonuc === 'dogru' ? h.bilen : null;
    if (bilen !== null && !r.tahminciler.includes(bilen)) return null;
    if (h.kartNo > d.kartNo && h.kartNo <= d.kartNo + AYAR.erkenKart) {
      // Yolda sırası karışan hamle: eksik olan gelene dek kısa süre bekler.
      if (d.erken.some((x) => x.kartNo === h.kartNo)) return null;
      d.erken.push({ kartNo: h.kartNo, sonuc: h.sonuc, bilen, an: ctx.simdi });
      return d;
    }
    if (h.kartNo !== d.kartNo || !kartGec(d, ctx, h.sonuc, { bilen })) return null;
    for (;;) {
      const i = d.erken.findIndex((x) => x.kartNo === d.kartNo);
      if (i < 0) break;
      const [x] = d.erken.splice(i, 1);
      if (!kartGec(d, ctx, x.sonuc, { bilen: x.bilen })) break;
    }
    if (!d.deste[d.kartNo]) inceleme(d, ctx);
    return d;
  }

  // Yazılı ipucu ve tahmin (karşıda bot varken). Birebir doğru tahmin kartı kendiliğinden kapatır.
  function yaziHamlesi(d, o, h, ctx) {
    const r = satir(d);
    const k = d.deste[d.kartNo];
    const ipucu = h.tip === 'yaziIpucu';
    const metin = temizMetin(h.metin, ipucu ? 2 : 1, ipucu ? 60 : 40);
    if (d.asama !== 'TUR' || !k || !metin || h.turNo !== d.turNo || h.kartNo !== d.kartNo || (ipucu ? o !== r.anlatan : !r.tahminciler.includes(o))) return null;
    if (ctx.simdi < d.baslangic || ctx.simdi > d.bitis + AYAR.payMs || (ipucu ? yasakSoz(metin, k.hedef, k.yasaklar || []) : !norm(metin))) return null;
    if (!ipucu && norm(metin) === norm(k.hedef)) {
      kartGec(d, ctx, 'dogru', { bilen: d.kimBildi ? o : null });
      if (!d.deste[d.kartNo]) inceleme(d, ctx);
      return d;
    }
    d.yazi = [...(d.yazi || []), { o, tur: ipucu ? 'ipucu' : 'tahmin', metin }].slice(-14);
    return d;
  }

  // Gözcünün düğmesi: geçerli kartı ya da az önce kapanan bir önceki kartı yakar.
  function yasakBas(d, o, h, ctx) {
    if (!s.yasakli || d.asama !== 'TUR' || !satir(d).gozculer.includes(o) || h.turNo !== d.turNo || !Number.isInteger(h.kartNo)) return null;
    if (ctx.simdi < d.baslangic || ctx.simdi > d.bitis + AYAR.payMs) return null;
    if (h.kartNo === d.kartNo) {
      if (!kartGec(d, ctx, 'yasak', { basan: o })) return null;
      if (!d.deste[d.kartNo]) inceleme(d, ctx);
      return d;
    }
    const k = d.oynanan[h.kartNo];
    if (h.kartNo !== d.kartNo - 1 || !k || k.sonuc === 'yasak' || ctx.simdi - k.kapanis > AYAR.gecYasakMs) return null;
    k.sonuc = 'yasak';
    k.basan = o;
    k.bilen = null;
    olayEkle(d, 'kart', { sonuc: 'yasak', bilen: null });
    return d;
  }

  function incelemeHamlesi(d, o, h) {
    const r = satir(d);
    const k = Number.isInteger(h.i) ? d.oynanan[h.i] : null;
    if (!k) return null;
    const gozculu = r.gozculer.length > 0;
    if (h.tip === 'itiraz') {
      if (!s.yasakli || gozculu || !r.tahminciler.includes(o) || typeof h.deger !== 'boolean' || k.itiraz === h.deger) return null;
      k.itiraz = h.deger;
      if (h.deger) olayEkle(d, 'itiraz', { i: h.i });
    } else if (h.tip === 'soylemedim' || h.tip === 'yanlisBastim') {
      // Gözcünün yasağı 0'a döner: anlatan tarafın tur başına bir hakkı, basanın sınırsız hakkı var.
      if (k.basan === null || k.silindi) return null;
      if (h.tip === 'yanlisBastim') { if (k.basan !== o) return null; } else {
        if (d.itirazKaldi < 1 || (o !== r.anlatan && !r.tahminciler.includes(o))) return null;
        d.itirazKaldi -= 1;
      }
      k.silindi = true;
      olayEkle(d, 'silindi', { i: h.i });
    } else {
      if (h.tip !== 'sonucDuzelt' || o !== r.anlatan || !V.includes(h.sonuc) || k.basan !== null) return null;
      const bilen = d.kimBildi && h.sonuc === 'dogru' ? h.bilen : null;
      if (bilen !== null && !r.tahminciler.includes(bilen)) return null;
      if (k.sonuc === h.sonuc && k.bilen === bilen) return null;
      if (h.sonuc === 'pas' && d.oynanan.filter((x) => x.sonuc === 'pas').length >= AYAR.pas) return null;
      k.sonuc = h.sonuc;
      k.bilen = bilen;
    }
    if (!kalabalik(d)) { hazirSil(d); d.degisim += 1; }
    return d;
  }

  function hamle(eski, o, h, ctx) {
    if (!eski.aktif[o]) return null;
    const d = kopya(eski);
    if (h.tip === 'hazir' || h.tip === 'hemenGec') {
      if (d.asama !== 'TUR_HAZIR' && d.asama !== 'INCELEME') return null;
      if (d.asama === 'TUR_HAZIR' && h.tip === 'hemenGec') return null;
      if (!hazirKoy(d, o, h, ctx)) return null;
      ilerlet(d, ctx);
      return d;
    }
    if (h.tip === 'kartSonuc') return kartHamlesi(d, o, h, ctx);
    if (h.tip === 'yaziIpucu' || h.tip === 'yaziTahmin') return yaziHamlesi(d, o, h, ctx);
    if (h.tip === 'yasakBas') return yasakBas(d, o, h, ctx);
    return d.asama === 'INCELEME' ? incelemeHamlesi(d, o, h) : null;
  }

  function zaman(eski, ctx) {
    if (eski.bitti) return null;
    const d = kopya(eski);
    if (d.asama !== 'TUR') return ilerlet(d, ctx) ? d : null;
    if (ctx.simdi > d.bitis + AYAR.payMs) { inceleme(d, ctx); return d; }
    if (!d.kartAcik && ctx.simdi >= d.baslangic - AYAR.kartErkenMs) { d.kartAcik = true; return d; }
    if (d.erken.some((x) => ctx.simdi - x.an > 1000)) { d.erken = []; return d; }
    return null;
  }

  function ayril(eski, o, ctx) {
    const d = kopya(eski);
    if (!d.aktif[o] || d.bitti) return d;
    d.aktif[o] = false;
    d.hazir[o] = false;
    d.kisaldi = true;
    const simdiki = satir(d);
    const oynaniyor = d.asama === 'TUR_HAZIR' || d.asama === 'TUR';
    const eksik = (r) => r.anlatan === o || !r.tahminciler.length;
    for (const r of d.cizelge) {
      r.tahminciler = r.tahminciler.filter((x) => x !== o);
      r.gozculer = r.gozculer.filter((x) => x !== o);
    }
    if (d.kip === 'takim') {
      if (d.asama === 'BEKLEYIS') return d;
      const t = d.takimlar[0].includes(o) ? 0 : 1;
      const uye = d.takimlar[t].filter((x) => d.aktif[x]);
      if (uye.length < 2) {
        if (d.asama === 'INCELEME') turYaz(d);
        d.yarida = true;
        bitir(d, ctx);
        return d;
      }
      // Ayrılanın anlatacağı turları takım arkadaşları sırayla devralır.
      let i = 0;
      d.cizelge.forEach((r, no) => {
        if (r.anlatan !== o || no < d.turNo || (no === d.turNo && !oynaniyor)) return;
        r.anlatan = uye[i++ % uye.length];
        r.tahminciler = uye.filter((x) => x !== r.anlatan);
        if (no === d.turNo) turAc(d, ctx);
      });
      return d;
    }
    if (etkinler(d).length < 2) {
      if (d.asama === 'INCELEME') turYaz(d);
      sonucKur(d, ctx);
      return d;
    }
    d.cizelge = d.cizelge.filter((r, no) => no <= d.turNo || !eksik(r));
    if (oynaniyor && eksik(simdiki)) {
      d.cizelge.splice(d.turNo, 1);
      d.turNo -= 1;
      sonrakiTur(d, ctx);
    } else ilerlet(d, ctx);
    return d;
  }

  function gorunum(d, o, ctx) {
    const r = satir(d) || d.cizelge[d.cizelge.length - 1] || { anlatan: 0, tahminciler: [], gozculer: [] };
    const rol = r.anlatan === o ? 'anlat' : r.gozculer.includes(o) ? 'gozcu' : 'tahmin';
    const g = {
      adim: `${d.turNo}:${d.asama}:${d.degisim}`, asama: d.asama, turNo: d.turNo, toplamTur: d.cizelge.length, sureMs: r.sureMs || d.sureMs,
      kip: d.kip, kimBildi: d.kimBildi, takimlar: d.takimlar, uzatma: d.uzatma, rol, anlatan: r.anlatan, tahminciler: r.tahminciler, gozculer: r.gozculer,
      aktif: d.aktif, hazir: d.hazir, puanlar: d.asama === 'BEKLEYIS' ? null : puanlar(d), bilgi: s.bilgi(d), olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti
    };
    if (d.asama === 'TUR') {
      g.sayimMs = Math.max(0, d.baslangic - ctx.simdi);
      g.kalanMs = Math.max(0, d.bitis - ctx.simdi);
      g.kartNo = d.kartNo;
      g.pasKaldi = d.pasKaldi;
      g.puan = turPuani(d.oynanan);
      g.sonuclar = d.oynanan.map((k) => k.sonuc);
      g.yazi = d.yazi || [];
      // Kartı anlatan (sonraki ikisiyle) ve gözcü (yalnız geçerliyi) görür; tahminciye izi bile gitmez.
      if (rol !== 'tahmin' && d.kartAcik) {
        g.kartlar = d.deste.slice(d.kartNo, d.kartNo + (rol === 'anlat' ? 3 : 1))
          .map((k) => ({ hedef: k.hedef, yasaklar: k.yasaklar || [], mod: k.mod || null }));
      }
    }
    if (d.asama === 'INCELEME') {
      g.oynanan = d.oynanan.map(({ kapanis, ...k }) => k);
      g.yarimKart = d.yarimKart ? { hedef: d.yarimKart.hedef } : null;
      g.puan = turPuani(d.oynanan);
      g.itirazKaldi = d.itirazKaldi;
      if (kalabalik(d)) g.kalanMs = Math.max(0, d.asamaAn + AYAR.incelemeMs - ctx.simdi);
    }
    if (d.asama === 'BEKLEYIS') g.kalanMs = Math.max(0, d.bitis - ctx.simdi);
    if (d.asama === 'SONUC') g.sonuc = d.sonuc;
    return g;
  }

  // ---------------------------------------------------------------- ekran

  let saat = 0;         // geri sayım zamanlayıcısı
  let onde = null;      // anlatan misafirde onayı beklenen kartlar { turNo, kartNo, puan, pas, an }
  let sonDokunus = 0;
  let sonCizim = null;
  let sayimTur = null;  // 3-2-1 sahnesi başlatılan tur
  let sayimSaati = 0;
  let kartAn = { no: '', an: 0 }; // gözcü ekranında geçerli kartın belirdiği an

  const SIMGE = { dogru: '✔', pas: '➜', yasak: '✖', silindi: '○' };
  const SONUC_AD = { dogru: 'Doğru', pas: 'Pas', yasak: 'Yasak' };
  const cok = (g) => g.aktif.length > 2;
  const adlar = (l, api) => l.map((o) => api.adlar[o]).join(', ');

  function skor(g, api) {
    if (!cok(g)) return '';
    if (g.kip !== 'takim') return seritYeri();
    const p = g.takimlar.map((t) => g.puanlar[t[0]]);
    return oge('div', 'oy-takimlar', ...g.takimlar.map((t, i) => oge('div', `oy-takim oy-takim${i} ${t.includes(api.ben) ? 'benim' : ''}`,
      oge('b', '', p[i]), oge('small', '', t.map((o) => (o === api.ben ? 'Sen' : api.adlar[o])).join(', ')))));
  }

  // ---- stüdyo görünümü (s.studyo): yalnız çizim, kural ve görünüm bilgisi değişmez
  function kumSaati() {
    const x = oge('div', 'yk-kum');
    x.setAttribute('aria-hidden', 'true');
    x.innerHTML = '<svg viewBox="0 0 60 84"><defs><clipPath id="yk-u"><path d="M12 10h36c0 18-6 24-15 31h-6C18 34 12 28 12 10z"/></clipPath><clipPath id="yk-a"><path d="M27 43h6c9 7 15 13 15 31H12c0-18 6-24 15-31z"/></clipPath></defs>'
      + '<path d="M12 10h36c0 18-6 24-14 32 8 8 14 14 14 32H12c0-18 6-24 14-32C18 34 12 28 12 10z" fill="#e8f6ff" fill-opacity=".16"/><g clip-path="url(#yk-u)"><path class="yk-ust" d="M8 14h44v28H8z" fill="#ffcf5c"/></g><g clip-path="url(#yk-a)"><path class="yk-alt" d="M8 74V58q22-22 44 0v16z" fill="#ffb93a"/></g>'
      + '<path class="yk-akan" d="M30 40v33" stroke="#ffcf5c" stroke-width="2" stroke-dasharray="3 3"/><path d="M12 10h36c0 18-6 24-14 32 8 8 14 14 14 32H12c0-18 6-24 14-32C18 34 12 28 12 10z" fill="none" stroke="#dff1ff" stroke-width="2" stroke-opacity=".85"/><path d="M17 15c0 11 3 16 7 20" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>'
      + '<path d="M6 4h48v7H6zM6 73h48v7H6z" fill="#c98a3a"/><path d="M6 4h48v2.500H6zM6 73h48v2.500H6z" fill="#ffe0a0"/></svg>';
    return x;
  }
  const kisiResmi = (o, ek = '') => resim(`karakter-${o % 8 + 1}${ek}`, 'yk-kisi');
  // Karakter kürsüde, ışığın altında. ses: ağzından yayılan dalgalar.
  const kursu = (o, api, yazi, ses) => oge('div', `yk-kursu ${ses ? 'yk-konusur' : ''}`, oge('div', 'yk-huzme'), kisiResmi(o), ses ? oge('div', 'yk-ses', oge('i', ''), oge('i', ''), oge('i', '')) : null,
    oge('div', 'yk-masa', oge('b', '', o === api.ben ? 'Sen' : api.adlar[o]), yazi ? oge('small', '', yazi) : null));

  // Kapanan kart destenin üstünden savrulur; oyun beklemez.
  function kartUcur(kart, sonuc) {
    if (!s.studyo || !kart || azalt() || !kart.isConnected) return;
    const r = kart.getBoundingClientRect();
    const kap = oge('div', `oyun-yasak-kelime yk-ucan yk-${sonuc}`, kart.cloneNode(true), oge('div', 'yk-kase', { dogru: 'BİLDİ', pas: 'PAS', yasak: 'YASAK' }[sonuc]));
    Object.assign(kap.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    kap.setAttribute('aria-hidden', 'true');
    document.body.append(kap);
    const son = { dogru: 'translate(105%,-46%) rotate(24deg)', pas: 'translate(-112%,8%) rotate(-16deg)', yasak: 'translate(0,120%) rotate(9deg) scale(.9)' }[sonuc];
    kap.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.35 }, { transform: son, opacity: 0.2 }], { duration: 520, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' });
    setTimeout(() => kap.remove(), 520);
  }

  function ust(g, puan) {
    if (s.studyo) {
      return oge('div', 'oy-ust yk-tabela', oge('div', 'oy-kutu', oge('small', '', 'Tur'), `${g.turNo + 1}/${g.toplamTur}`), oge('div', 'yk-orta', kumSaati(), oge('div', 'oy-sayac sayac')),
        oge('div', 'oy-kutu', oge('small', '', 'Bu tur'), oge('span', 'oy-tur-puan', puan)));
    }
    return oge('div', 'oy-ust', oge('div', 'oy-kutu', oge('small', '', 'Tur'), `${g.turNo + 1}/${g.toplamTur}`),
      oge('div', 'oy-sayac sayac'), oge('div', 'oy-kutu', oge('small', '', 'Bu tur'), oge('span', 'oy-tur-puan', puan)));
  }

  function bas(g, api, kay, sonuc, bilen) {
    const an = performance.now();
    if (an - sonDokunus < AYAR.ciftDokunmaMs) return;
    sonDokunus = an;
    const kartNo = g.kartNo + kay;
    if (sonCizim) kartUcur(sonCizim.kok.querySelector('.oy-anlat'), sonuc);
    if (api.ben !== (api.yoneten ?? 0)) {
      const e = onde || { puan: 0, pas: 0 };
      onde = {
        turNo: g.turNo, kartNo: kartNo + 1, an, pas: e.pas + (sonuc === 'pas' ? 1 : 0),
        puan: e.puan + (sonuc === 'dogru' ? 1 : sonuc === 'yasak' ? -1 : 0)
      };
    }
    api.hamle({ tip: 'kartSonuc', turNo: g.turNo, kartNo, sonuc, ...(bilen === undefined ? {} : { bilen }) }, { kilitleme: false });
    if (api.ben !== (api.yoneten ?? 0) && sonCizim) {
      ciz(sonCizim.kok, sonCizim.g, sonCizim.api);
      girsin(sonCizim.kok.querySelector('.oy-anlat'), 'sag', 180);
    }
  }

  function kartYuzu(k) {
    if (s.studyo) {
      const kart = k ? oge('div', 'oy-kart oy-anlat', oge('div', 'yk-bas', oge('small', '', 'ANLAT'), oge('div', 'oy-hedef', k.hedef)), oge('div', 'yk-liste', oge('small', '', 'SÖYLEMEK YASAK'), ...k.yasaklar.map((y) => oge('span', '', y))))
        : oge('div', 'oy-kart oy-anlat yk-sirt', oge('div', 'oy-hedef', '?'), oge('div', 'oy-not', 'Kart geliyor…'));
      return oge('div', 'yk-deste', kart);
    }
    if (!k) return oge('div', 'oy-kart oy-anlat', oge('div', 'oy-hedef', 'Kart geliyor…'));
    return oge('div', 'oy-kart oy-anlat', oge('div', 'oy-hedef', k.hedef), k.mod ? oge('div', 'oy-not', k.mod) : null,
      k.yasaklar.length ? oge('div', 'oy-yasaklar', ...k.yasaklar.map((y) => oge('span', '', y))) : null);
  }

  function turCiz(kap, g, api) {
    const kay = onde ? onde.kartNo - g.kartNo : 0;
    const pas = g.pasKaldi - (onde ? onde.pas : 0);
    const k = g.kartlar ? g.kartlar[kay] : null;
    kap.append(ust(g, Math.max(0, g.puan + (onde ? onde.puan : 0))));
    if (g.rol === 'anlat') {
      const d = (yazi, sinif, sonuc, kapali, bilen) => dugme(yazi, `oy-serbest ${sinif}`, () => bas(g, api, kay, sonuc, bilen), !k || kapali);
      const pasD = d(`Pas (${pas})`, '', 'pas', pas < 1);
      const yazili = yaziliMi(g, api.adlar);
      kap.append(kartYuzu(k));
      if (yazili) {
        kap.classList.add('ay-yazili');
        kap.append(...yaziBolumu(g, api, k, g.kartNo + kay, (el) => { girsin(el, 'kucuk'); api.titret(TITRE.yasak); }));
      }
      // Dinleyenlerin hepsi botsa doğruyu ve yasağı oyun kendisi denetler.
      if (yazili && g.tahminciler.every((o) => botMu(api.adlar[o]))) kap.append(pasD);
      else if (g.kimBildi) {
        kap.append( oge('div', 'oy-baslik oy-alta', 'Kim bildi?'),
          oge('div', 'oy-adlar', ...g.tahminciler.map((o) => d(api.adlar[o], 'oy-ad-dugme', 'dogru', false, o)), pasD));
      } else {
        kap.append(oge('div', 'oy-anlat-dugme', d('Doğru ✔', 'oy-dogru-dugme', 'dogru'),
          oge('div', 'oy-ikili', pasD, s.yasakli ? d('Yasak ✖', 'dugme-tehlike', 'yasak') : null)));
      }
    } else if (g.rol === 'gozcu') {
      const no = `${g.turNo}:${g.kartNo}`;
      if (kartAn.no !== no) kartAn = { no, an: performance.now() };
      kap.append(oge('div', 'oy-not', `👀 ${api.adlar[g.anlatan]} anlatıyor. Ekranını sakla 🙈`), kartYuzu(k),
        dugme('YASAK!', 'dugme-tehlike oy-serbest oy-yasak-bas oy-alta', () => {
          const an = performance.now();
          if (an - sonDokunus < 400) return;
          sonDokunus = an;
          // Kart yeni değiştiyse basış bir önceki karta sayılır.
          const son = g.sonuclar[g.sonuclar.length - 1];
          const onceki = an - kartAn.an < AYAR.gozcuPayMs && (son === 'dogru' || son === 'pas');
          api.titret(TITRE.dokun);
          api.hamle({ tip: 'yasakBas', turNo: g.turNo, kartNo: g.kartNo - (onceki ? 1 : 0) }, { kilitleme: false });
        }, !k));
    } else if (botMu(api.adlar[g.anlatan])) {
      // Bot konuşamaz: ipuçları yazılı gelir, tahmin de yazılır.
      kap.classList.add('ay-yazili');
      kap.append(s.studyo ? kursu(g.anlatan, api, 'anlatıyor', true) : '', oge('div', 'oy-baslik oy-iri', `Kart ${g.kartNo + 1}`), ...yaziBolumu(g, api, null, g.kartNo),
        oge('div', 'oy-izler', ...g.sonuclar.map((x) => oge('span', `oy-iz oy-${x}`, SIMGE[x]))), oge('div', 'oy-not', `Kalan pas: ${g.pasKaldi}`), skor(g, api));
    } else if (s.studyo) {
      kap.append(kursu(g.anlatan, api, 'anlatıyor', true), oge('div', 'yk-kulak', oge('div', 'oy-baslik oy-iri', 'Tahminini yüksek sesle söyle!'), oge('div', 'oy-not', `Kart ${g.kartNo + 1}`)),
        oge('div', 'yk-panel', oge('div', 'oy-izler', ...g.sonuclar.map((x) => oge('span', `oy-iz oy-${x}`, SIMGE[x])), g.sonuclar.length ? null : oge('span', 'oy-not', 'Bilinen kartlar burada yanar')),
          oge('div', 'yk-paslar', 'Pas', ...dizi(AYAR.pas, (i) => oge('i', i < g.pasKaldi ? 'dolu' : '')))), skor(g, api));
    } else {
      kap.append(oge('div', 'oy-kart oy-kapali', oge('div', 'oy-dev', '👂'), oge('div', 'oy-baslik oy-iri', 'Tahminini yüksek sesle söyle!'),
        oge('div', 'oy-not', `${api.adlar[g.anlatan]} ${g.bilgi && g.bilgi.taklit ? 'taklit ediyor' : 'anlatıyor'} · Kart ${g.kartNo + 1}`)),
      oge('div', 'oy-izler', ...g.sonuclar.map((x) => oge('span', `oy-iz oy-${x}`, SIMGE[x]))),
      oge('div', 'oy-not', `Kalan pas: ${g.pasKaldi}`), skor(g, api));
    }
  }


  // 3-2-1, süre ve sıfırda kilitleme; hepsi görünümün geldiği andan sayılır.
  function saatKur(kap, g, api) {
    clearInterval(saat);
    const sayac = kap.querySelector('.oy-sayac');
    const kum = kap.querySelector('.yk-kum');
    const kalanSayim = g.sayimMs - (performance.now() - api.alindi);
    if (kalanSayim > 0 && sayimTur !== g.turNo) {
      sayimTur = g.turNo;
      const n = Math.min(3, Math.floor(kalanSayim / 1000));
      if (n) sayimSaati = setTimeout(() => sahne.geriSayim(document.body, { adimlar: ['3', '2', '1'].slice(3 - n) }), kalanSayim - n * 1000);
    }
    let basladi = false;
    let sonSn = null;
    const saatOku = gecenSaat(api);
    const vur = () => {
      if (!sayac.isConnected) { clearInterval(saat); return; }
      const gecen = saatOku();
      const sayim = g.sayimMs - gecen;
      if (sayim > 0) { sayac.textContent = macDurdu(api) ? '⏸' : String(Math.round(g.sureMs / 1000)); return; }
      if (kum) { kum.classList.toggle('akiyor', !macDurdu(api)); kum.style.setProperty('--k', String(Math.max(0, Math.min(1, (g.kalanMs - gecen) / g.sureMs)))); }
      if (!basladi) { basladi = true; api.efekt.sayac(sayac, g.kalanMs - gecen, performance.now(), () => macDurdu(api)); }
      const kalan = g.kalanMs - gecen;
      const sn = Math.ceil(kalan / 1000);
      if (sn !== sonSn) { sonSn = sn; if (sn > 0 && sn <= 3) api.titret(TITRE.dokun); }
      kap.classList.toggle('oy-az', kalan <= 10000);
      if (kalan <= 0) {
        clearInterval(saat);
        for (const b of kap.querySelectorAll('button')) b.disabled = true;
      }
    };
    vur();
    saat = setInterval(vur, 100);
  }

  function satirDugmeleri(g, api, k, i, pasDolu) {
    const ben = g.rol === 'anlat';
    if (k.basan !== null) {
      if (k.silindi) return null;
      if (k.basan === api.ben) return hamleDugme(api, 'Yanlış bastım', '', { tip: 'yanlisBastim', i });
      return g.rol !== 'gozcu' && g.itirazKaldi > 0 ? hamleDugme(api, 'Söylemedim!', '', { tip: 'soylemedim', i }) : null;
    }
    const sec = (yazi, sonuc, bilen) => {
      const secili = k.sonuc === sonuc && (bilen === undefined || k.bilen === bilen);
      const b = hamleDugme(api, yazi, secili ? 'secili' : '', { tip: 'sonucDuzelt', i, sonuc, ...(bilen === undefined ? {} : { bilen }) },
        secili || (sonuc === 'pas' && pasDolu));
      b.setAttribute('aria-label', `${k.hedef}: ${bilen === undefined ? SONUC_AD[sonuc] : api.adlar[bilen]}`);
      return b;
    };
    if (ben && g.kimBildi) return oge('div', 'oy-sec oy-kim', ...g.tahminciler.map((o) => sec(api.adlar[o].slice(0, 8), 'dogru', o)), sec(SIMGE.pas, 'pas'));
    if (ben) return oge('div', 'oy-sec', ...V.map((x) => sec(SIMGE[x], x)));
    if (s.yasakli && !g.gozculer.length && g.rol === 'tahmin') {
      return hamleDugme(api, k.itiraz ? 'Geri al' : 'Söyledin!', k.itiraz ? '' : 'dugme-tehlike', { tip: 'itiraz', i, deger: !k.itiraz });
    }
    return null;
  }

  function incelemeCiz(kap, g, api) {
    const pasDolu = g.oynanan.filter((x) => x.sonuc === 'pas').length >= AYAR.pas;
    const ad = api.adlar[g.anlatan];
    const aciklama = g.gozculer.length ? (g.rol === 'gozcu' ? 'Yanlış bastıysan düzeltebilirsin.' : g.itirazKaldi ? 'Yasak kelimeyi söylemediyseniz bir itiraz hakkınız var.' : 'İtiraz hakkınızı kullandınız.')
      : g.rol === 'anlat' ? 'Yanlış bastıysan düzeltebilirsin.' : s.yasakli ? 'Yasak kelime duyduysan "Söyledin!" düğmesine bas.' : `${ad} yanlış bastıysa düzeltebilir.`;
    kap.append(skor(g, api), oge('div', 'oy-baslik oy-iri', `Kartlara bakın · +${g.puan}`), cok(g) ? kucukSayacYeri() : '', oge('div', 'oy-not', aciklama));
    const l = oge('div', 'oy-liste');
    g.oynanan.forEach((k, i) => {
      const e = etkin(k);
      const not = k.silindi ? 'Sayılmadı' : k.itiraz ? 'Yasak kelime söylendi' : k.basan !== null ? `YASAK! ${api.adlar[k.basan]} bastı` : k.bilen !== null ? `Bilen: ${api.adlar[k.bilen]}` : null;
      l.append(oge('div', `oy-satir oy-${e} ${g.kimBildi && g.rol === 'anlat' ? 'oy-satir-dik' : ''}`, oge('div', 'oy-satir-metin', oge('b', '', `${SIMGE[e]} ${k.hedef}`),
        k.yasaklar.length ? oge('small', '', k.yasaklar.join(', ')) : null, not ? oge('small', e === 'yasak' ? 'oy-kirmizi' : '', not) : null),
      satirDugmeleri(g, api, k, i, pasDolu)));
    });
    l.append(g.yarimKart ? oge('div', 'oy-satir', oge('div', 'oy-satir-metin', oge('b', '', g.yarimKart.hedef), oge('small', '', 'Süre yetmedi')))
      : oge('div', 'oy-not', 'Kartlar bitti!'));
    kap.append(l, hazirDugme(api, g, 'Tamam'));
  }

  function bekleyisCiz(kap) {
    kap.append(resim('kupa', 'oy-kupa'), bekleyisKart('Puanlar toplandı', 'Kazanan takım…'));
  }

  function sonucCiz(kap, g, api) {
    const r = g.sonuc;
    const l = g.aktif.flatMap((a, i) => (a ? [i] : []));
    if (g.kip === 'ortak') {
      kap.append(oge('div', 'oy-dev', r.unvan.emoji), oge('div', 'oy-baslik oy-iri oy-unvan', r.unvan.ad),
        oge('div', 'oy-buyuk-puan', r.toplam, oge('small', '', ' puan')), r.rekor ? rekorYaz(r.rekor, r.toplam) : '',
        oge('div', 'kart oy-tablo', oge('div', 'oy-not', 'Anlatırken kazandırılan'), ...l.map((o) => puanSatiri(api.adlar[o], `+${r.puan[o]}`, o === api.ben ? 'ben' : ''))));
    } else {
      kap.append(g.kip === 'takim' ? skor(g, api) : '');
      if (g.bitti.gecersiz) kap.append(oge('div', 'oy-not', 'Takımları yeniden kurun.'));
      else if (g.kip === 'takim' && r.takim[0] === r.takim[1]) kap.append(oge('div', 'oy-baslik oy-iri', 'Eşitlik bozulmadı: hepiniz kazandınız!'));
      if (g.kip === 'bireysel') {
        const olcut = (o) => (r.oynadi ? r.puan[o] / Math.max(1, r.oynadi[o]) : r.puan[o]);
        kap.append(oge('div', 'kart oy-tablo', r.oynadi ? oge('div', 'oy-not', 'Biri ayrıldığı için tur başına ortalamaya bakıldı.') : null,
          ...l.slice().sort((a, b) => olcut(b) - olcut(a)).map((o) => puanSatiri(api.adlar[o], r.oynadi ? `${r.puan[o]} puan · ${r.oynadi[o]} tur` : r.puan[o], o === api.ben ? 'ben' : ''))));
      }
    }
    if (r.enIyi.length) kap.append(oge('div', 'oy-baslik', r.enIyi.length === l.length ? 'En iyi anlatıcı: hepiniz!' : `En iyi anlatıcı: ${adlar(r.enIyi, api)}`));
  }

  function hazirCiz(kap, g, api) {
    const taklit = !!(g.bilgi && g.bilgi.taklit);
    const ad = api.adlar[g.anlatan];
    const fiil = taklit ? 'taklit edecek' : 'anlatacak';
    const [im, bas1, not] = g.rol === 'anlat'
      ? [taklit ? '🤸' : '🗣️', taklit ? 'Sen taklit ediyorsun!' : 'Sen anlatıyorsun!', taklit ? 'Ses çıkarmak ve konuşmak yasak.'
        : s.yasakli ? `Kelimeyi, yasakları ve köklerini söyleme.${g.gozculer.length ? '' : ' Kaçırırsan "Yasak" düğmesine bas.'}` : 'Kelimeyi, kökünü ve parçalarını söyleme.']
      : botMu(ad) && g.rol === 'tahmin' ? ['👂', 'Bot anlatacak, sen bileceksin', 'İpuçları ekrana yazılır. Aklına geleni yaz.']
      : g.rol === 'gozcu' ? ['👀', 'Sen gözcüsün!', 'Yasak kelimeyi duyunca "YASAK!" düğmesine bas.']
        : ['👂', cok(g) ? 'Sen tahmin ediyorsun!' : `${ad} ${fiil}, sen bileceksin`, 'Aklına geleni yüksek sesle söyle.'];
    kap.append(skor(g, api),
      oge('div', 'oy-not', `${g.uzatma ? 'Uzatma! ' : ''}Tur ${g.turNo + 1}/${g.toplamTur}${g.bilgi && g.bilgi.mod ? ` · ${g.bilgi.mod}` : ''}`),
      s.studyo ? kursu(g.anlatan, api, g.rol === 'anlat' ? 'bu tur sen anlatıyorsun' : fiil) : oge('div', 'oy-dev', im), oge('div', 'oy-baslik oy-iri', bas1),
      cok(g) ? oge('div', 'oy-baslik', `${ad} ${fiil} → ${g.tahminciler.length > 2 ? 'herkes bilecek' : `${adlar(g.tahminciler, api)} bilecek`}`) : '',
      oge('div', 'oy-not', g.rol === 'anlat' && yaziliMi(g, api.adlar) ? 'Bot sesini duyamaz: ipuçlarını yaz, o da yazarak tahmin etsin.' : not), g.rol !== 'tahmin' ? oge('div', 'oy-not', 'Yan yanaysanız ekranını sakla 🙈') : '');
    if (g.turNo === 0) {
      if (taklit) {
        kap.append(oge('div', 'kart', oge('div', 'oy-baslik', '🤸 Taklit nasıl oynanır?'),
          oge('div', 'oy-not', `1. Kart yalnız ${g.rol === 'anlat' ? 'senin' : `${ad} adlı oyuncunun`} ekranında açılır.`),
          oge('div', 'oy-not', '2. O kişi hiç konuşmadan, ses çıkarmadan, yalnız hareketle kartı canlandırır. Kart “Penguen” ise penguen gibi yürür.'),
          oge('div', 'oy-not', '3. Diğerleri ne olduğunu yüksek sesle tahmin eder.'),
          oge('div', 'oy-not', `4. Bilen olunca taklit eden ${g.kimBildi ? 'bilenin adına' : '“Doğru”ya'}, zor gelirse “Pas”a basar ve yeni kart gelir.`)));
      }
      kap.append(s.nasil ? oge('div', 'oy-not', s.nasil) : '', oge('div', 'oy-uyari', taklit ? '📹 Yan yana değilseniz önce görüntülü arayın; birbirinizi görmeniz gerekir.'
        : '🎙️ Uzaktaysanız yukarıdaki mikrofon düğmesinden konuşmayı açın.'));
    }
    kap.append(g.rol === 'gozcu' ? oge('div', 'oy-bekle', 'Anlatan ve tahminci hazırlanıyor…')
      : cok(g) && g.hazir[api.ben] ? oge('div', 'oy-bekle', 'Hazırsın, birazdan başlıyor…') : hazirDugme(api, g, 'Hazırım'));
  }

  const CIZ = { TUR_HAZIR: hazirCiz, TUR: turCiz, INCELEME: incelemeCiz, BEKLEYIS: bekleyisCiz, SONUC: sonucCiz };

  function ciz(kok, g, api) {
    const once = sonCizim && sonCizim.g;
    if (once && g.rol === 'gozcu' && g.asama === 'TUR' && once.asama === 'TUR' && once.turNo === g.turNo && g.kartNo > once.kartNo) kartUcur(kok.querySelector('.oy-anlat'), g.sonuclar[g.sonuclar.length - 1]);
    sonCizim = { kok, g, api };
    if (onde && (g.asama !== 'TUR' || onde.turNo !== g.turNo || g.kartNo >= onde.kartNo || performance.now() - onde.an > 3000)) onde = null;
    tazele(kok, imzala(g, api, onde && [onde.kartNo, onde.puan, onde.pas]), (kap) => CIZ[g.asama](kap, g, api));
    const tur = g.asama === 'TUR';
    seritKoy(kok, g, api, {
      puan: g.puanlar, sira: g.asama === 'SONUC' ? null : g.anlatan,
      im: g.asama === 'INCELEME' ? g.hazir.map((x) => (x ? '✔' : '')) : g.asama === 'SONUC' ? [] : g.aktif.map((_, o) => (g.gozculer.includes(o) ? '👀' : ''))
    });
    if (tur) saatKur(kok.firstElementChild, g, api);
    else { clearInterval(saat); saat = 0; }
    if (g.asama === 'INCELEME') kucukSayac(kok, g, api); else kucukSayacDur();
    bekleyisSahne(g.asama === 'BEKLEYIS' ? kok.querySelector('.oy-bekleyis-kart') : null, g, api, 'Kim kazandı?');
    if (g.asama === 'TUR_HAZIR') sayimTur = null;

    const anlatan = g.rol === 'anlat';
    for (const x of api.yeniOlaylar(g.olaylar)) {
      const kart = kok.querySelector('.oy-kart');
      if (x.tip === 'kart' && tur) {
        if (x.sonuc === 'dogru') {
          if (g.rol === 'tahmin') damga(x.bilen === null ? '✔' : x.bilen === api.ben ? '✔ +1' : `✔ ${api.adlar[x.bilen]}`, 'oy-yesil', 500);
          sahne.puan(kok.querySelector('.oy-tur-puan'), { metin: '+1' });
          api.efekt.parcacik(...orta(kart), { adet: 12, sekil: 'yildiz', renk: '#4cc38a', boy: 8, hiz: 220 });
          cal('dogru');
          api.titret(TITRE.dogru);
        } else if (x.sonuc === 'yasak') {
          damga('YASAK!', 'oy-kirmizi-zemin', 450);
          cal('yanlis');
          api.titret(TITRE.yasak);
        } else if (g.rol === 'tahmin') damga('Pas', '', 400);
        if ((anlatan && api.ben === (api.yoneten ?? 0)) || g.rol === 'gozcu') girsin(kart, 'sag', 180);
      } else if (x.tip === 'seri' && tur) damga('Yakıyorsunuz! 🔥', 'oy-altin', 700);
      else if (x.tip === 'sureBitti') {
        damga('Süre doldu!', 'oy-altin', 900);
        cal('zil');
        api.titret(TITRE.sureBitti);
        kok.querySelectorAll('.oy-satir').forEach((r, i) => girsin(r, 'alt', 220, Math.min(i * 70, 480)));
      } else if (x.tip === 'itiraz' || x.tip === 'silindi') {
        const r = kok.querySelectorAll('.oy-satir')[x.i];
        if (r) api.efekt.salla(r);
        api.titret(anlatan && x.tip === 'itiraz' ? TITRE.yasak : TITRE.dokun);
      } else if (x.tip === 'uzatma') damga('Eşitlik! Uzatma turu', 'oy-altin', 1400);
      else if (x.tip === 'turHazir') { girsin(kok.querySelector('.oy-dev'), 'kucuk', 400); if (anlatan) api.titret(TITRE.sira); }
      else if (x.tip === 'sonuc') {
        if (x.rekor) api.efekt.havaiFisek();
        girsin(kok.querySelector('.oy-unvan, .oy-tablo, .oy-takimlar'), 'kucuk', 600);
      }
    }
  }

  function kapat() {
    clearInterval(saat);
    saat = 0;
    onde = null;
    sonCizim = null;
    sayimTur = null;
    clearTimeout(sayimSaati);
    kucukSayacDur();
    bekleyisSahne(null);
  }

  return { yeni, hamle, zaman, ayril, gorunum, ciz, kapat };
}
