// Ben Kimim?: iki kişide Düello, 3-6 kişide Masa (ben-kimim-masa.js) ve ortak motorla Hızlı Anlat.
import { cal } from '../cekirdek/ses.js';
import * as sahne from '../cekirdek/sahne.js';
import {
  bekleyisKart, damga, dizi, dugme, durtDugme, durtuldu, enCoklar, etkinler, hamleDugme, havuzdan,
  hazirDugme, hepsiHazir, imzala, kopya, kullanildi, norm, oge, olayEkle,
  sonrakiKoltuk, tekKalan, temizMetin, TITRE, unvanBul, yaziyorGoster
} from './ortak-anlatma.js';
import { anlatmaMotoru } from './anlatma-motoru.js';
import {
  agirlikliSec, CEVAP, elSatiri, ipucuYaz, kartCek, kartDagit, kayit, kendiSoru, masaAyril, masaCiz, masaGorunum, masaHamle,
  masaKapat, masaYeni, masaZaman, modBul, modGorunum, notlar, soruFormu, tahminFormu, tumKartlar, unluSuz
} from './ben-kimim-masa.js';
import {
  karakterSecici, kartDegistiBildir, kendiKartAcik, sahneAcilis, sahneBekleyis, sahneCevap, sahneCiz, sahneDagit, sahneHukum, sahneKartVer, sahneKondu, sahneYaziyor
} from './ben-kimim-sahne.js';
import { rafCiz, rafKapat, rafSahnesi, tahtaDagit, tahtaKartCek, tahtaSay, tahtaTahmin } from './ben-kimim-tahta.js';
const AYAR = { ipucuSirasi: 5, degistirme: 2, hedef: 2, hizliMs: 60000, bekleyisMs: 2800, sonHakMs: 3500 }; // tur sınırı yok: el, biri bulunca ya da iki oyuncu da "Eli geç" deyince biter

// ---------------------------------------------------------------- Hızlı Anlat

// Yerli ya da yabancı kartlar biterse öteki ünlülerle sürer.
function hizliHavuz(ctx, m, d) {
  const l = havuzdan(ctx, m.id, unluSuz(m.id, tumKartlar(m), d.unlu), d.gorulen);
  return l.length ? l : havuzdan(ctx, m.id, tumKartlar(m), d.gorulen);
}

const hizli = anlatmaMotoru({
  yasakli: false,
  nasil: 'Bilinen her kart +1. İki kişiyseniz ortak rekora, daha kalabalıksanız kendi puanınıza oynarsınız.',
  deste(d, ctx, adet) {
    const m = modBul(ctx, d.mod);
    const havuz = new Map((m.kaynak || [m.id]).map((x) => modBul(ctx, x)).map((x) => [x.id, {
      m: x, liste: hizliHavuz(ctx, x, d), kolay: new Set(x.kartlar.kolay)
    }]));
    const deste = [];
    let onceki = null;
    while (deste.length < adet) {
      let aday = [...havuz.keys()].filter((x) => havuz.get(x).liste.length);
      if (m.kaynak && deste.some((k) => k.havuz === 'ask')) aday = aday.filter((x) => x !== 'ask');
      if (!aday.length) break;
      if (aday.length > 1) aday = aday.filter((x) => x !== onceki);
      onceki = agirlikliSec(ctx, aday);
      const h = havuz.get(onceki);
      // İlk iki kart kolaydan gelir.
      const i = deste.length < 2 ? Math.max(0, h.liste.findIndex((k) => h.kolay.has(k))) : 0;
      const [kart] = h.liste.splice(i, 1);
      deste.push({ id: kart, hedef: kart, havuz: h.m.id, mod: m.kaynak ? `${h.m.emoji} ${h.m.ad}` : null });
    }
    return deste;
  },
  kullan(d, ctx, kart) { kullanildi(ctx, kart.havuz, tumKartlar(modBul(ctx, kart.havuz)), kart.id); },
  // Unvan tablosu 4 tur içindir.
  unvan: (d, ctx, puan) => unvanBul(ctx.veri.benKimim.hizliUnvanlar, puan * 4 / Math.max(1, d.turlar.length)),
  rekorAnahtari: (d) => `${d.mod}:${d.anlatim}:${d.cizelge.length}`,
  bilgi: (d) => ({ mod: d.modAdi, taklit: d.anlatim === 'taklit' || (d.anlatim === 'ikisi' && d.turNo >= d.cizelge.length / 2) })
});

// ---------------------------------------------------------------- Düello kuralları

const oyuncuSay = (d) => d.aktif.length;

function elKur(d, ctx) {
  const n = oyuncuSay(d);
  if (!(d.tahtali ? tahtaDagit(d, ctx) : kartDagit(d, ctx))) return false;
  Object.assign(d, {
    asama: 'KART_KONTROL', sira: d.baslayan, degistirme: dizi(n, AYAR.degistirme), hazir: dizi(n, false),
    turSayisi: dizi(n, 0), ipucu: dizi(n, null), bekleyenSoru: null, tahmin: null, gunluk: [], bildi: dizi(n, false),
    sonSebep: null, sonSira: [], eliGec: dizi(n, false), geri: null, gecildi: false, adim: d.adim + 1
  });
  olayEkle(d, 'dagit', {});
  return true;
}

function elSonu(d) {
  d.asama = 'EL_SONU';
  d.hazir = dizi(oyuncuSay(d), false);
  d.bekleyenSoru = null;
  d.tahmin = null;
  d.geri = null;
  if (d.gecildi) d.bildi = dizi(oyuncuSay(d), false);
  d.bildi.forEach((b, o) => { if (b) d.puan[o] += 1; });
  olayEkle(d, 'acilis', {});
}

function macSonu(d) {
  d.asama = 'MAC_SONU';
  d.bitti = { kazananlar: enCoklar(d.puan, etkinler(d)), puanlar: d.puan.slice() };
  olayEkle(d, 'macSonu', {});
}

function sonrakiEl(d, ctx) {
  const l = etkinler(d);
  const ust = Math.max(...l.map((o) => d.puan[o]));
  const hedefte = ust >= d.ayar.hedef;
  const tek = l.filter((o) => d.puan[o] === ust).length === 1;
  if (d.altinEl || (hedefte && tek) || (!hedefte && d.elNo >= 2 * d.ayar.hedef + 1)) { macSonu(d); return; }
  d.altinEl = hedefte;
  d.elNo += 1;
  d.baslayan = sonrakiKoltuk(d, d.baslayan);
  if (!elKur(d, ctx)) macSonu(d); // kartlar bitti
}

function sonHakAc(d, sebep, sirasi) {
  if (!sirasi.length) { elSonu(d); return; }
  d.asama = 'SON_TAHMIN';
  d.sonSebep = sebep;
  [d.sira, ...d.sonSira] = sirasi;
  d.geri = null;
  d.bekleyenSoru = null;
  olayEkle(d, 'sonHak', { o: d.sira });
}

const baslayandan = (d) => {
  const n = oyuncuSay(d);
  return dizi(n, (i) => (d.baslayan + i) % n).filter((o) => d.aktif[o]);
};

function siraGec(d) {
  d.sira = sonrakiKoltuk(d, d.sira);
  olayEkle(d, 'sira', { o: d.sira });
}

// Bekleyiş bitti ve karar belli: sonuç bütün telefonlarda birlikte açılır.
function hukum(d) {
  const { kim: o, metin, karar } = d.tahmin;
  kayit(d, { kim: o, tur: 'tahmin', metin, cevap: karar ? 'dogru' : 'yanlis' });
  d.tahmin = null;
  d.adim += 1;
  olayEkle(d, 'hukum', { o, dogru: karar });
  if (karar) d.bildi[o] = true;
  if (d.sonSebep) { sonHakAc(d, d.sonSebep, d.sonSira); return; }
  d.asama = 'SORU';
  d.turSayisi[o] += 1;
  if (!karar) { siraGec(d); return; }
  // Eşit hak: bu el daha az sıra kullananlar birer son tahmin yazar.
  sonHakAc(d, 'karsilik', baslayandan(d).filter((x) => x !== o && d.turSayisi[x] < d.turSayisi[o]));
}

function duelloHamle(eski, o, h, ctx) {
  if (!eski.aktif[o]) return null;
  const d = kopya(eski);
  const sirada = d.sira === o;
  const ilerle = () => { d.adim += 1; return d; };
  if (h.tip === 'tahtaSay') return tahtaSay(d, o, h);
  switch (`${d.asama}:${h.tip}`) {
    case 'KART_KONTROL:kartDegistir': {
      if (!Number.isInteger(h.kim) || h.kim === o || !d.aktif[h.kim] || d.degistirme[o] < 1 || d.hazir[o]) return null;
      const yeni = d.tahtali ? tahtaKartCek(d, ctx) : kartCek(d, ctx);
      if (yeni === null) return null;
      d.kart[h.kim] = yeni;
      d.degistirme[o] -= 1;
      d.hazir = dizi(oyuncuSay(d), false);
      olayEkle(d, 'kartDegisti', { o: h.kim });
      return ilerle();
    }
    case 'KART_KONTROL:hazir':
    case 'EL_SONU:hazir':
      if (h.deger !== true || d.hazir[o]) return null;
      d.hazir[o] = true;
      if (d.asama === 'KART_KONTROL') olayEkle(d, 'kartKondu', { o });
      hazirBak(d, ctx);
      return d;
    case 'SORU:soruYaz': {
      const metin = temizMetin(h.metin, 2, 120);
      if (!sirada || !metin) return null;
      d.bekleyenSoru = metin;
      d.geri = null;
      olayEkle(d, 'soru', { o });
      return d;
    }
    case 'SORU:cevap': {
      if (sirada || !Object.hasOwn(CEVAP, String(h.deger))) return null;
      const soran = d.sira;
      const soru = d.bekleyenSoru;
      kayit(d, { kim: soran, tur: 'soru', metin: soru, cevap: h.deger });
      olayEkle(d, 'cevap', { o: soran, deger: h.deger });
      d.bekleyenSoru = null;
      if (h.deger === 'bilmiyorum') { d.geri = null; return ilerle(); }
      d.turSayisi[soran] += 1;
      d.geri = { o, soran, soru };
      siraGec(d);
      return ilerle();
    }
    case 'SORU:geriAl':
      // Yanlış basılan cevap, başka hamle yapılmadıysa geri alınır.
      if (!d.geri || d.geri.o !== o || d.bekleyenSoru) return null;
      d.gunluk.pop();
      d.sira = d.geri.soran;
      d.turSayisi[d.sira] -= 1;
      d.bekleyenSoru = d.geri.soru;
      d.geri = null;
      olayEkle(d, 'geriAlindi', {});
      return ilerle();
    case 'SORU:ipucuAl':
      if (!sirada || d.turSayisi[o] < AYAR.ipucuSirasi || d.ipucu[o]) return null;
      d.ipucu[o] = ipucuYaz(d.kart[o]);
      kayit(d, { kim: o, tur: 'ipucu', metin: d.ipucu[o], cevap: null });
      d.turSayisi[o] += 1;
      d.geri = null;
      d.bekleyenSoru = null;
      olayEkle(d, 'ipucu', { o });
      siraGec(d);
      return ilerle();
    case 'SORU:tahmin':
    case 'SON_TAHMIN:tahmin': {
      const metin = temizMetin(h.metin, 1, 60);
      if (!sirada || !metin || !norm(metin) || (d.tahtali && !d.tahta.includes(metin))) return null;
      const oto = norm(metin) === norm(d.kart[o]);
      d.geri = null;
      d.bekleyenSoru = null;
      d.tahmin = { kim: o, metin, karar: oto ? true : d.tahtali ? false : null, sureMs: d.sonSebep ? AYAR.sonHakMs : AYAR.bekleyisMs };
      d.tahmin.bitis = ctx.simdi + d.tahmin.sureMs;
      d.asama = 'BEKLEYIS';
      olayEkle(d, 'tahmin', { o });
      return ilerle();
    }
    case 'BEKLEYIS:karar':
      if (sirada || typeof h.dogru !== 'boolean' || d.tahmin.karar !== null) return null;
      d.tahmin.karar = h.dogru;
      if (ctx.simdi >= d.tahmin.bitis) hukum(d);
      return d;
    case 'SON_TAHMIN:tahminYok':
      if (!sirada) return null;
      sonHakAc(d, d.sonSebep, d.sonSira);
      return ilerle();
    case 'SORU:eliGec':
    case 'SON_TAHMIN:eliGec':
      if (typeof h.deger !== 'boolean' || d.eliGec[o] === h.deger) return null;
      d.eliGec[o] = h.deger;
      if (!etkinler(d).every((x) => d.eliGec[x])) return d;
      d.gecildi = true;
      elSonu(d);
      return ilerle();
    default:
      return null;
  }
}

function hazirBak(d, ctx) {
  if (!hepsiHazir(d)) return;
  d.hazir = dizi(oyuncuSay(d), false);
  d.adim += 1;
  if (d.asama === 'EL_SONU') sonrakiEl(d, ctx);
  else if (d.asama === 'KART_KONTROL') { d.asama = 'SORU'; olayEkle(d, 'sira', { o: d.sira }); }
}

function duelloZaman(eski, ctx) {
  if (eski.asama !== 'BEKLEYIS' || eski.tahmin.karar === null || ctx.simdi < eski.tahmin.bitis) return null;
  const d = kopya(eski);
  hukum(d);
  return d;
}

function duelloAyril(eski, o, ctx) {
  const d = kopya(eski);
  if (!d.aktif[o] || d.bitti) return d;
  d.aktif[o] = false;
  d.adim += 1;
  d.geri = null;
  if (etkinler(d).length < 2) { d.asama = 'MAC_SONU'; d.bitti = tekKalan(d, d.puan.slice()); return d; }
  if (!d.aktif[d.baslayan]) d.baslayan = sonrakiKoltuk(d, d.baslayan);
  d.sonSira = d.sonSira.filter((x) => x !== o);
  if (d.asama === 'KART_KONTROL' || d.asama === 'EL_SONU') {
    if (d.asama === 'KART_KONTROL') d.sira = d.baslayan;
    hazirBak(d, ctx);
  } else if (d.sira === o) {
    d.tahmin = null;
    if (d.sonSebep) sonHakAc(d, d.sonSebep, d.sonSira);
    else { d.asama = 'SORU'; d.bekleyenSoru = null; siraGec(d); }
  }
  return d;
}

function duelloGorunum(d, o, ctx) {
  const acik = d.asama === 'EL_SONU' || d.asama === 'MAC_SONU';
  const g = {
    tur: 'duello', adim: d.adim, asama: d.asama, elNo: d.elNo, hedef: d.ayar.hedef, altinEl: d.altinEl, aktif: d.aktif,
    mod: modGorunum(ctx, d.mod, d.ayar.unlu),
    sira: d.sira, siraSende: d.sira === o && (d.asama === 'SORU' || d.asama === 'SON_TAHMIN'),
    // Oyuncunun kendi kartı, o bulana ya da el bitene kadar hiç gönderilmez.
    kart: d.kart.map((k, i) => (i !== o || acik || d.bildi[o] ? k : null)),
    degistirme: d.degistirme[o], hazir: d.hazir, turNo: d.turSayisi[d.sira] + 1,
    ipucu: d.ipucu[o], ipucuOlur: d.asama === 'SORU' && !d.ipucu[o] && d.turSayisi[o] >= AYAR.ipucuSirasi,
    bekleyenSoru: d.bekleyenSoru, gunluk: d.gunluk, bildi: d.bildi, sonSebep: d.sonSebep, eliGec: d.eliGec,
    geriOlur: d.asama === 'SORU' && !!d.geri && d.geri.o === o && !d.bekleyenSoru,
    gecildi: d.gecildi, puan: d.puan, olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti
  };
  if (d.tahtali) Object.assign(g, { tahta: d.tahta, ayakta: d.ayakta });
  if (d.asama === 'BEKLEYIS') {
    const t = d.tahmin;
    g.tahmin = { kim: t.kim, metin: t.metin, sureMs: t.sureMs };
    g.kalanMs = Math.max(0, t.bitis - ctx.simdi);
    // Kararın verildiğini yalnız kartı zaten gören oyuncular bilir.
    if (o !== t.kim) g.tahmin.kararGerek = t.karar === null;
  }
  return g;
}

// ---------------------------------------------------------------- Düello ekranı (iki kişi)

let sekme = null;        // notlarına bakılan oyuncu; null = ben
let tahminAcik = false;
let gecSor = false;
let sonAdim = null;
let sonCiz = null;
let secim = null;        // Tahtalı: tahmin için dokunulan hayvan

const raftanTahmin = (api, ek) => tahtaTahmin(api, secim, (metin) => ({ tip: 'tahmin', metin }), ek);

function soruCiz(kap, g, api, yeniden) {
  const ad = api.adlar[g.sira];
  const bende = g.sira === api.ben;
  kap.append(oge('div', `bk-sira ${bende ? 'sende' : ''}`, bende ? 'Sıra sende!' : `Sıra: ${ad}`, oge('small', '', ` · ${g.turNo}. tur`)));
  if (bende) {
    if (g.ipucu) kap.append(kendiSoru(g));
    if (tahminAcik && g.tahta) {
      kap.append(raftanTahmin(api, dugme('Vazgeç', '', () => { tahminAcik = false; secim = null; yeniden(); })), oge('div', 'oy-not', 'Yanlış tahmin sıranı harcar.'));
    } else if (tahminAcik) {
      const f = tahminFormu(api, dugme('Vazgeç', '', () => { tahminAcik = false; yeniden(); }));
      kap.append(f, oge('div', 'oy-not', 'Yanlış tahmin sıranı harcar.'));
      setTimeout(() => f.giris.focus(), 0);
    } else {
      if (g.bekleyenSoru) kap.append(oge('div', 'oy-bekle', 'Cevap bekleniyor…'));
      else kap.append(...soruFormu(g, api));
      kap.append(oge('div', 'oy-ikili', dugme('🎯 Ben buyum!', 'dugme-ana', () => { tahminAcik = true; yeniden(); }),
        g.ipucuOlur ? hamleDugme(api, 'İpucu al (sıranı harcar)', '', { tip: 'ipucuAl' }) : null));
    }
  } else {
    const c = (deger, sinif) => hamleDugme(api, `${CEVAP[deger][1]} ${CEVAP[deger][0]}`, sinif, { tip: 'cevap', deger });
    kap.append(oge('div', 'oy-not', g.bekleyenSoru ? `Kartı ${g.kart[g.sira]}. Cevabın?` : `${ad} soruyor…`),
      oge('div', 'oy-uclu', c('evet', 'bk-evet-d'), c('kismen', 'bk-kismen-d'), c('hayir', 'bk-hayir-d')), c('bilmiyorum', 'oy-ufak'));
  }
  if (g.geriOlur) kap.append(hamleDugme(api, '↩ Son cevabımı geri al', 'oy-ufak', { tip: 'geriAl' }));
}

function gecSatiri(g, api, yeniden) {
  if (g.eliGec[api.ben]) return hamleDugme(api, 'El geçme isteğini geri çek', 'oy-ufak', { tip: 'eliGec', deger: false });
  if (g.eliGec[1 - api.ben]) {
    return oge('div', 'kart', oge('div', 'oy-not', `${api.adlar[1 - api.ben]} bu eli puansız geçmek istiyor.`), hamleDugme(api, 'Olur, geçelim', '', { tip: 'eliGec', deger: true }));
  }
  if (!gecSor) return dugme('Eli geç', 'oy-ufak', () => { gecSor = true; yeniden(); });
  return oge('div', 'oy-ikili', hamleDugme(api, 'Puansız geç', 'dugme-tehlike', { tip: 'eliGec', deger: true }),
    dugme('Vazgeç', '', () => { gecSor = false; yeniden(); }));
}

function bekleyisCiz(kap, g, api) {
  const t = g.tahmin;
  const ben = t.kim === api.ben;
  const alt = ben ? [] : [oge('div', 'bk-dogrusu', 'Doğrusu: ', oge('b', '', g.kart[t.kim]))];
  if (t.kararGerek) {
    alt.push(oge('div', 'oy-not', 'Yazım farkı varsa doğru sayabilirsin.'), oge('div', 'oy-ikili bk-karar',
      hamleDugme(api, '✔ Doğru say', 'bk-evet-d', { tip: 'karar', dogru: true }), hamleDugme(api, '✖ Yanlış', 'bk-hayir-d', { tip: 'karar', dogru: false })));
  }
  kap.append(bekleyisKart(ben ? 'Kendini buldun mu?' : `${api.adlar[t.kim]} diyor ki: ben buyum!`, t.metin, ...alt));
}

function sonHakCiz(kap, g, api) {
  const ad = api.adlar[g.sira];
  kap.classList.add('bk-sonhak');
  if (g.sira === api.ben) {
    kap.append(oge('div', 'oy-baslik oy-iri', 'Son hakkın!'), kendiSoru(g),
      oge('div', 'oy-not', 'Kendini bulan oldu. Sen de bilirsen puan alırsın.'),
      (g.tahta ? raftanTahmin : tahminFormu)(api, hamleDugme(api, 'Bilemedim', '', { tip: 'tahminYok' })));
  } else {
    kap.append(oge('div', 'oy-bekle', g.bildi[api.ben] ? `Bildin! Şşş, ${ad} hâlâ tahmin ediyor` : `${ad} son hakkını kullanıyor`));
  }
}

const elYazisi = (g) => (g.altinEl ? '✨ Altın el' : `${g.elNo}. el · hedef ${g.hedef}`);

function duelloKur(kap, g, api, yeniden) {
  const { ben } = api;
  const o = 1 - ben;
  if (!g.tahta) kap.append(elSatiri(g, elYazisi(g)));

  if (g.asama === 'KART_KONTROL') {
    kap.append(oge('div', 'oy-not', 'Belli etme! Yan yanaysanız ekranını sakla 🙈'));
    if (g.hazir[ben]) kap.append(hazirDugme(api, g, ''));
    else {
      kap.append(hamleDugme(api, 'Kartı bırak, başlayalım', 'dugme-ana', { tip: 'hazir', deger: true }));
      if (g.degistirme > 0 && !g.tahta) kap.append(hamleDugme(api, `Bunu tanımaz, değiştir (${g.degistirme})`, 'oy-ufak', { tip: 'kartDegistir', kim: o }));
    }
    if (g.tahta) kap.append(oge('div', 'oy-not', 'Sen bu raftakilerden birisin. Soru sor, uymayanların tahtasına dokunup indir.'));
    else if (g.elNo === 1) kap.append(karakterSecici(g, api));
  } else if (g.asama === 'BEKLEYIS') bekleyisCiz(kap, g, api);
  else if (g.asama === 'SORU' || g.asama === 'SON_TAHMIN') {
    if (g.asama === 'SORU') soruCiz(kap, g, api, yeniden); else sonHakCiz(kap, g, api);
    kap.append(notlar(g, api, sekme ?? ben, (x) => { sekme = x; yeniden(); }));
    if (g.sira !== ben) kap.append(durtDugme(api, 45000));
    kap.append(gecSatiri(g, api, yeniden));
  } else {
    kap.append(oge('div', 'bk-cift', ...[ben, o].map((x) => oge('div', `oy-kart bk-acilan ${g.bildi[x] ? 'bk-bildi' : ''}`,
      oge('div', 'oy-not', x === ben ? 'Sen' : api.adlar[x]), oge('div', 'oy-hedef', x === ben ? kendiKartAcik() ?? '?' : g.kart[x]),
      oge('b', '', g.gecildi ? 'Geçildi' : g.bildi[x] ? '✔ Bildi! +1' : '✖ Bilemedi')))));
    if (g.asama === 'EL_SONU') kap.append(hazirDugme(api, g, 'Devam'), notlar(g, api, sekme ?? ben, (x) => { sekme = x; yeniden(); }));
  }
}

function duelloCiz(kok, g, api) {
  if (sonAdim !== g.adim) { sonAdim = g.adim; tahminAcik = false; gecSor = false; secim = null; }
  // Panel her görünümde yeniden kurulmaz; düğmeleri eski görünümle değil hep sonuncuyla çizer.
  sonCiz = () => duelloCiz(kok, g, api);
  const yeniden = () => sonCiz?.();
  const sonHakta = g.asama === 'SON_TAHMIN' && g.sira === api.ben;
  if (g.tahta) {
    rafCiz(g, api, { elYazi: elYazisi(g), secili: secim, acik: kendiKartAcik(), sec: tahminAcik || sonHakta ? (ad) => { secim = ad; yeniden(); } : null });
  }
  sahneCiz(kok, g, api, {
    raf: g.tahta ? rafSahnesi(g, api) : null,
    rozet: (o) => `${g.tahta && g.asama !== 'EL_SONU' ? `${g.ayakta[o]} tahta` : `${g.puan[o]} puan`}${(g.asama === 'KART_KONTROL' || g.asama === 'EL_SONU') && g.hazir[o] ? ' ✔' : ''}`,
    imza: () => imzala({ ...g, ayakta: 0 }, api, sekme, tahminAcik, gecSor, secim, kendiKartAcik()), kur: (kap) => duelloKur(kap, g, api, yeniden), ciz: duelloCiz
  });

  const form = () => kok.querySelector('.oy-form');
  let hukum = null;
  let acildi = false;
  for (const x of api.yeniOlaylar(g.olaylar)) {
    const bana = x.o === api.ben;
    const ad = api.adlar[x.o];
    if (x.tip === 'dagit') { sahneDagit(g, api); api.titret(TITRE.dokun); }
    else if (x.tip === 'kartDegisti') { sahneKartVer(x.o); kartDegistiBildir(bana, api); }
    else if (x.tip === 'kartKondu') { if (!bana) sahneKondu(g, api); }
    else if (x.tip === 'soru') { if (!bana) api.titret(TITRE.sira); }
    else if (x.tip === 'cevap') {
      sahneCevap(g, x);
      damga(`${CEVAP[x.deger][1]} ${CEVAP[x.deger][0]}`, `bk-cevap ${{ evet: 'oy-yesil', hayir: 'oy-kirmizi-zemin', kismen: 'oy-altin' }[x.deger] || ''}`, 800);
      cal(x.deger === 'evet' ? 'puan' : 'dus');
      if (bana) api.titret(x.deger === 'evet' ? TITRE.dogru : TITRE.dokun);
    } else if (x.tip === 'ipucu') damga(bana ? '💡 İpucun hazır' : `💡 ${ad} ipucu aldı`, 'oy-altin', 900);
    else if (x.tip === 'geriAlindi') damga('Cevap geri alındı', '', 700);
    else if (x.tip === 'hukum') { hukum = x; sahneHukum(x, api); }
    else if (x.tip === 'sira' && bana && !hukum && form()) sahne.siraDegisti(form(), { titresim: false });
    else if (x.tip === 'sonHak' && bana && !hukum) damga('Son hakkın!', 'oy-altin', 900);
    else if (x.tip === 'acilis') acildi = true;
  }
  // Karar verecek oyuncunun düğmeleri karanlıkta kalmasın: sahne karardan sonra başlar.
  sahneBekleyis(g.asama === 'BEKLEYIS' && !g.tahmin.kararGerek, g, api);
  sahneAcilis(g, api, hukum, acildi, (o) => g.bildi[o]);
}
// ---------------------------------------------------------------- karakterler (Düello ve Masa)

const KARAKTER = 8;
const gecerliNo = (x) => Number.isInteger(x) && x >= 1 && x <= KARAKTER;

// Önce odada daha önce seçilenler, sonra koltuğa göre; aynı karakter iki koltuğa verilmez.
function karakterAta(ctx) {
  const eski = (ctx.hafiza && ctx.hafiza.al('karakter')) || {};
  const l = dizi(ctx.oyuncuSayisi, null);
  const bos = (x) => gecerliNo(x) && !l.includes(x);
  l.forEach((_, o) => { const x = Object.hasOwn(eski, ctx.adlar[o]) ? eski[ctx.adlar[o]] : null; if (bos(x)) l[o] = x; });
  l.forEach((x, o) => { if (x === null) l[o] = bos(o + 1) ? o + 1 : dizi(KARAKTER, (i) => i + 1).find(bos); });
  return l;
}

// Yalnız kartlara bakılırken ve el arasında değişir; oyunun akışına ve "hazır" sayımına dokunmaz.
function karakterSec(eski, o, h, ctx) {
  if (!eski.aktif[o] || (eski.asama !== 'KART_KONTROL' && eski.asama !== 'EL_SONU') || !gecerliNo(h.no)) return null;
  if (eski.karakter.some((x, i) => x === h.no && (i === o || eski.aktif[i]))) return null;
  const d = kopya(eski);
  d.karakter[o] = h.no;
  if (ctx.hafiza) ctx.hafiza.koy('karakter', Object.fromEntries(d.karakter.map((x, i) => [ctx.adlar[i], x])));
  return d;
}

// ---------------------------------------------------------------- oyun

const MODLAR = [
  ['hayvanlar', '🐧 Hayvanlar'], ['meslekler', '👩‍🍳 Meslekler'], ['unluler', '🌟 Ünlüler'], ['karakterler', '🎬 Film, Dizi, Masal'],
  ['yiyecekler', '🥐 Yiyecekler'], ['esyalar', '🔑 Eşyalar'], ['yerler', '🌍 Ülke ve Şehir'], ['yilbasi', '🎄 Yılbaşı'],
  ['ask', '💘 Aşk ve İlişki'], ['karisik', '🎲 Karışık']
];
// Herkes sırayla anlatır: 2-4 kişide 2'şer, 5-6 kişide 1'er tur.
function hizliCizelge(n, bas) {
  return dizi(n > 4 ? n : 2 * n, (i) => {
    const anlatan = (bas + i) % n;
    return { anlatan, tahminciler: dizi(n, (o) => o).filter((o) => o !== anlatan), gozculer: [] };
  });
}
const TUR = {
  hizli,
  duello: { hamle: duelloHamle, zaman: duelloZaman, ayril: duelloAyril, gorunum: duelloGorunum, ciz: duelloCiz },
  masa: { hamle: masaHamle, zaman: masaZaman, ayril: masaAyril, gorunum: masaGorunum, ciz: masaCiz }
};

export default {
  id: 'ben-kimim',
  ad: 'Ben Kimim?',
  emoji: '🎭',
  ozet: 'Alnındaki kartı evet-hayır sorularıyla bul ya da hızla anlat.',
  nasil: 'Diğerlerinin kim olduğunu görürsün, kendininkini göremezsin. Sıran gelince evet-hayır sorusu sor, diğerleri cevaplasın; kim olduğunu bulunca “Ben buyum!” de. Yanlış tahmin sıranı yakar, zorlanırsan ipucu al. Uzaktaysanız soruları yazabilir ya da sesli arayabilirsiniz. Tahtalı türde herkesin önünde seçtiğin moddan 28 tahtalık bir raf durur: aldığın cevaba uymayanların tahtasına dokunup indir, sona kalan sensin. Diğerleri yalnız kaç tahtan kaldığını görür. Hızlı Anlat’ta biri kartı anlatır, diğerleri süre dolmadan bilir; “Taklit” seçilirse anlatan hiç konuşmaz, kartı yalnız hareketleriyle canlandırır.',
  uzaktan: 'tam',
  enAz: 2,
  enCok: 6,
  veri: './veri/icerik-a.json',
  ayarlar: [
    { id: 'tur', ad: 'Tür', secenekler: [{ deger: 'duello', ad: 'Soru Sor' }, { deger: 'tahta', ad: 'Tahtalı' }, { deger: 'hizli', ad: 'Hızlı Anlat 📞' }], varsayilan: 'duello' },
    { id: 'mod', ad: 'Mod', secenekler: MODLAR.map(([deger, ad]) => ({ deger, ad })), varsayilan: 'hayvanlar' },
    { id: 'unlu', ad: 'Hangi ünlüler?', secenekler: [{ deger: 'karisik', ad: '🎲 Karışık' }, { deger: 'yerli', ad: '🇹🇷 Yerli' }, { deger: 'yabanci', ad: '🌍 Yabancı' }], varsayilan: 'karisik', goster: (a) => a.mod === 'unluler' },
    { id: 'seviye', ad: 'Seviye', goster: (a) => a.tur !== 'hizli', secenekler: [{ deger: 'kolay', ad: 'Kolay' }, { deger: 'normal', ad: 'Normal' }, { deger: 'zor', ad: 'Zor' }], varsayilan: 'normal' },
    { id: 'hedef', ad: 'Kaç el?', goster: (a) => a.tur !== 'hizli', secenekler: [{ deger: 0, ad: 'Önerilen' }, ...[1, 2, 3].map((n) => ({ deger: n, ad: `${n} el` }))], varsayilan: 0 },
    { id: 'anlatim', ad: 'Kart nasıl anlatılsın? Taklit: konuşmadan, yalnız hareketle. Yan yana ya da görüntülü aramada oynanır.', goster: (a) => a.tur === 'hizli', secenekler: [{ deger: 'anlat', ad: '🗣️ Konuşarak' }, { deger: 'taklit', ad: '🤸 Taklit' }, { deger: 'ikisi', ad: 'İkisi' }], varsayilan: 'anlat' }
  ],
  yeniMac(ayarlar, ctx) {
    const m = modBul(ctx, ayarlar.mod);
    const n = ctx.oyuncuSayisi;
    const unlu = m.id === 'unluler' ? ayarlar.unlu : 'karisik';
    if (ayarlar.tur === 'hizli') {
      return hizli.yeni({
        tur: 'hizli', unlu, mod: m.id, modAdi: `${m.emoji} ${m.ad}`, anlatim: ctx.adlar.some((a) => a.endsWith('🤖')) ? 'anlat' : ayarlar.anlatim, sureMs: AYAR.hizliMs,
        cizelge: hizliCizelge(n, ctx.baslayan % n), kip: n === 2 ? 'ortak' : 'bireysel', kimBildi: n > 2
      }, ctx);
    }
    const ayar = { mod: m.id, unlu, seviye: ayarlar.seviye, hedef: ayarlar.hedef };
    const karakter = karakterAta(ctx);
    if (n > 2) return { ...masaYeni(ayar, ctx, ayarlar.tur === 'tahta'), karakter };
    const d = {
      tur: 'duello', tahtali: ayarlar.tur === 'tahta', adim: 0, ayar: { ...ayar, hedef: ayar.hedef || AYAR.hedef }, mod: null, askCikti: false, elNo: 1,
      aktif: dizi(n, true), baslayan: ctx.baslayan % n, puan: dizi(n, 0), altinEl: false, gorulen: [], olaylar: [], olayNo: 0, bitti: null
    };
    elKur(d, ctx);
    return { ...d, karakter };
  },
  hamle: (d, o, h, ctx) => (h.tip === 'karakter' && d.karakter ? karakterSec(d, o, h, ctx) : TUR[d.tur].hamle(d, o, h, ctx)),
  zaman: (d, ctx) => TUR[d.tur].zaman(d, ctx),
  ayril: (d, o, ctx) => TUR[d.tur].ayril(d, o, ctx),
  gorunum: (d, o, ctx) => ({ ...TUR[d.tur].gorunum(d, o, ctx), tur: d.tur, ...(d.karakter ? { karakter: d.karakter } : {}) }),
  ciz(kok, g, api) { TUR[g.tur].ciz(kok, g, api); },
  anlik(kok, oyuncu, olay, api) {
    if (olay.t === 'yaziyor') { if (kok.querySelector('.bk-sahne')) sahneYaziyor(oyuncu); else yaziyorGoster(kok, oyuncu, api); }
    else if (olay.t === 'durt') durtuldu(api.adlar[oyuncu], api);
  },
  kapat() {
    hizli.kapat();
    sahneBekleyis(false);
    masaKapat();
    rafKapat();
    secim = null;
    sonCiz = null;
    sekme = null;
    tahminAcik = false;
    gecSor = false;
    sonAdim = null;
  }
};
