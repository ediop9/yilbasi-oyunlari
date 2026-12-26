// Yalancı Zar (2-6 oyuncu). Başkasının zarı ancak sonuç açılınca görünüme girer.
// 2 kişide klasik kural; 3-6 kişide ilk zarı biten maçı bitirir, en çok zarı kalan kazanır.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, sonrakiKoltuk, tamsayi, sec, orta } from '../cekirdek/ortak.js';
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';

const BEKLEYIS = 1800, SONUC_SURESI = 15000;
const COK_ZAR = { normal: { 3: 5, 4: 4, 5: 3, 6: 3 }, hizli: { 3: 3, 4: 3, 5: 2, 6: 2 } };

// Bu ele katılanlar: uzatmada yalnız eşitler, yoksa oyundaki herkes.
const katilir = (d, i) => d.oyunda[i] && (d.uzatma ? d.uzatma.includes(i) : d.zarSayisi[i] > 0);
const toplam = d => d.zarSayisi.reduce((t, x, i) => t + (katilir(d, i) ? x : 0), 0);
const sonraki = (d, i) => sonrakiKoltuk(i, d.zarSayisi.length, k => katilir(d, k));

export function iddiaGecerli(yeni, son, enCok) {
  return tamsayi(yeni.adet, 1, enCok) && tamsayi(yeni.yuz, 2, 6)
    && (!son || yeni.adet > son.adet || (yeni.adet === son.adet && yeni.yuz > son.yuz));
}
export const say = (zarlar, yuz) => zarlar.flat().filter(z => z === yuz || z === 1).length;

function yeniEl(d, baslayan, ctx) {
  d.elNo++;
  d.iddiaNo = 0;
  d.asama = 'iddia';
  d.zarlar = d.zarSayisi.map((s, i) => (katilir(d, i)
    ? Array.from({ length: s }, () => 1 + Math.floor(ctx.rastgele() * 6)).sort((a, b) => b - a) : []));
  d.iddialar = [];
  d.sonuc = null;
  d.hazir = d.zarSayisi.map(() => false);
  d.sira = d.baslatan = katilir(d, baslayan) ? baslayan : sonraki(d, baslayan);
  olayEkle(d, 'yeniEl');
  return d;
}

function bitir(d, kazananlar) { d.bitti = { kazananlar, puanlar: [...d.zarSayisi] }; return d; }

function sonuclandir(d, ctx) {
  const iddia = d.iddialar.at(-1), sayi = say(d.zarlar, iddia.yuz), dogru = sayi >= iddia.adet;
  const kaybeden = dogru ? d.sira : iddia.oyuncu;
  let mucize = false, elendi = false;
  const uzatmadan = !!d.uzatma;
  d.sonrakiBaslayan = kaybeden;
  if (uzatmadan) {                                  // uzatmada zar kaybedilmez, uzatmadan çıkılır
    d.uzatma = d.uzatma.filter(i => i !== kaybeden);
    d.sonrakiBaslayan = sonraki(d, kaybeden);
    if (d.uzatma.length === 1) bitir(d, [...d.uzatma]);
  } else {
    d.zarSayisi[kaybeden]--;
    if (d.kip === 'iki') {
      // Yılbaşı Mucizesi: tek zara düşenin rakibinde en az 3 zar varsa bir zar geri gelir.
      mucize = d.zarSayisi[kaybeden] === 1 && !d.mucize[kaybeden] && d.zarSayisi.some((z, i) => i !== kaybeden && z >= 3);
      if (mucize) { d.zarSayisi[kaybeden]++; d.mucize[kaybeden] = true; }
    }
    if (d.zarSayisi[kaybeden] === 0) {
      elendi = true;
      const enCok = Math.max(...d.zarSayisi.filter((_, i) => d.oyunda[i]));
      const ilkler = d.zarSayisi.flatMap((z, i) => (d.oyunda[i] && z === enCok ? [i] : []));
      if (ilkler.length === 1) bitir(d, ilkler);
      else { d.uzatma = ilkler; d.sonrakiBaslayan = sonraki(d, kaybeden); }
    }
  }
  d.asama = 'sonuc';
  d.bitis = ctx.simdi + SONUC_SURESI;
  d.sonuc = { itirazEden: d.sira, iddia, sayi, dogru, kaybeden, mucize, elendi, uzatmadan, zarlar: d.zarlar,
    soz: sec(dogru ? ctx.veri.yalanciZar.dogruymusSozleri : ctx.veri.yalanciZar.yakalandiSozleri, ctx) };
  d.hazir = d.zarSayisi.map(() => false);
  olayEkle(d, 'acilis', { kaybeden, mucize });
  return d;
}

const hepsiHazir = (d, ctx) => d.oyunda.every((o, i) => !o || d.hazir[i] || !ctx.bagli[i]);

// ---- Çizim ----
// yuz 0: kapalı zar
function zarCiz(yuz, sinif = '') {
  if (!yuz) return e('span', { sinif: `zar kapali ${sinif}`, role: 'img', 'aria-label': 'kapalı zar', metin: '❄️' });
  return e('img', { sinif: `zar ${yuz === 1 ? 'joker' : ''} ${sinif}`, src: `./gorsel/zar-${yuz}.svg`, alt: yuz === 1 ? '1 (joker)' : String(yuz), draggable: 'false' });
}

let yerel = {};
let saatler = [];
const sonra = (ms, is) => saatler.push(setTimeout(is, ms));

// ---- Deri kap ve zar hareketleri: yalnız süs, hamleyi bekletmez ----
const azHareket = () => document.documentElement.classList.contains('hareket-az');
const oynat = (el, kareler, secenek) => (el && !azHareket() ? el.animate(kareler, secenek) : null);
const kapResmi = (sinif = '') => e('img', { sinif: `kap ${sinif}`, src: './gorsel/zar-kabi.svg', alt: '', draggable: 'false' });
const SALLA = [0, -13, 11, -10, 12, -7, 0].map((a, n) => ({ transform: `translate(${a * .7}px, ${n % 2 ? -7 : 0}px) rotate(${a}deg)` }));
const kapSalla = koltuk => oynat(koltuk?.querySelector('.kap'), SALLA, { duration: 560, easing: 'ease-in-out' });
const zarHopla = alan => [...alan.children].forEach((z, n) => oynat(z, [{ transform: 'none' },
  { transform: `translateY(-13px) rotate(${n % 2 ? 16 : -16}deg)`, offset: .4 }, { transform: 'translateY(2px) rotate(0)', offset: .8 }, { transform: 'none' }], { duration: 380, delay: n * 35 }));

// Kendi zarların: kap sallanır, devrilir, zarlar masaya yuvarlanır.
function zarAt(koltuk, yuzler, api) {
  const alan = koltuk.querySelector('.zarlar'), ilk = alan.firstElementChild;
  if (!ilk) return;
  cal('zarSalla');
  api.titret(sahne.TITRESIM.zarSalla);
  if (azHareket()) return;
  const kap = kapResmi('atan');
  koltuk.append(kap);
  [...alan.children].forEach(z => oynat(z, [{ opacity: 0 }, { opacity: 0 }], 600));
  const son = SALLA.map((x, n) => ({ ...x, opacity: 1, offset: n * .1 }));
  oynat(kap, [...son, { transform: 'translate(-34px, -14px) rotate(-104deg)', opacity: 1, offset: .82 }, { transform: 'translate(-70px, -30px) rotate(-120deg)', opacity: 0 }], { duration: 860, fill: 'both' })
    .finished.then(() => kap.remove(), () => {});
  sonra(560, () => sahne.zar3b(alan, { yuzler, boy: ilk.offsetWidth, titresim: false }));
}

// Rakibin kabı kalkar, zarları o anda görünür.
function kapKaldir(koltuk, gecikme, sayilan) {
  const alan = koltuk.querySelector('.zarlar'), kap = kapResmi();
  if (!alan.children.length) return;
  if (!azHareket()) {
    alan.parentElement.append(kap);
    [...alan.children].forEach(z => oynat(z, [{ opacity: 0 }, { opacity: 0 }], gecikme + 190));
    oynat(kap, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(3px) scale(1.06, .94)', opacity: 1, offset: .22 }, { transform: 'translateY(-46px) rotate(19deg)', opacity: 1, offset: .7 },
      { transform: 'translateY(-64px) rotate(27deg)', opacity: 0 }], { duration: 520, delay: gecikme, easing: 'ease-in-out', fill: 'both' }).finished.then(() => kap.remove(), () => {});
  }
  sonra(gecikme + 180, () => sahne.zarAc(alan, { sayilan, titresim: false }));
}

function secici(g, api) {
  const son = g.iddialar.at(-1);
  if (yerel.adim !== g.adim) {
    yerel.adim = g.adim;
    yerel.secim = !son ? { adet: 1, yuz: 2 } : son.yuz < 6 ? { adet: son.adet, yuz: son.yuz + 1 } : { adet: son.adet + 1, yuz: 2 };
  }
  const kutu = e('div', { sinif: 'zar-secici' });
  const kapali = son && son.adet === g.toplam && son.yuz === 6;
  const enAz = !son ? 1 : son.yuz === 6 ? son.adet + 1 : son.adet;
  const kur = () => {
    const s = yerel.secim;
    const degis = fark => {
      s.adet = Math.max(enAz, Math.min(g.toplam, s.adet + fark));
      if (!iddiaGecerli(s, son, g.toplam)) s.yuz = [2, 3, 4, 5, 6].find(yuz => iddiaGecerli({ adet: s.adet, yuz }, son, g.toplam)) ?? s.yuz;
      kur();
    };
    kutu.replaceChildren(...(kapali ? [e('p', { sinif: 'orta', metin: 'İddia daha fazla büyüyemez.' })] : [
      e('div', { sinif: 'satir adet-satiri' },
        dugme('−', () => degis(-1), '', { 'aria-label': 'Adedi azalt', disabled: s.adet <= enAz }),
        e('p', { sinif: 'adet' }, e('b', { metin: s.adet }), ' tane'),
        dugme('+', () => degis(1), '', { 'aria-label': 'Adedi artır', disabled: s.adet >= g.toplam })),
      e('div', { sinif: 'yuzler' }, [2, 3, 4, 5, 6].map(yuz => {
        const b = dugme('', () => { s.yuz = yuz; kur(); }, 'yuz' + (s.yuz === yuz ? ' secili' : ''),
          { 'aria-label': `Yüz ${yuz}`, 'aria-pressed': String(s.yuz === yuz), disabled: !iddiaGecerli({ adet: s.adet, yuz }, son, g.toplam) });
        b.append(zarCiz(yuz, 'mini'));
        return b;
      }))]),
    e('div', { sinif: 'satir' }, ...[
      son ? dugme('Yalancı!', () => api.hamle({ tip: 'yalanci' }), 'dugme-tehlike') : null,
      kapali ? null : dugme(`İddia Et: ${s.adet} tane ${s.yuz}`, () => api.hamle({ tip: 'iddia', adet: s.adet, yuz: s.yuz }), 'dugme-ana', { disabled: !iddiaGecerli(s, son, g.toplam) }),
    ].filter(Boolean)));
  };
  kur();
  return kutu;
}

function koltukCiz(i, g, api) {
  const acik = g.sonuc?.zarlar[i], s = g.sonuc;
  const katilan = g.katilan[i], n = g.zarSayisi[i];
  const zarlar = acik ? acik.map(z => zarCiz(z, z === 1 || z === s.iddia.yuz ? 'sayilan' : 'acik'))
    : Array.from({ length: katilan ? n : 0 }, () => zarCiz(0));
  const durum = api.ayrilan.includes(i) ? 'ayrıldı' : !api.bagli[i] ? '📵' : !katilan && !s ? 'izliyor' : `${n} zar`;
  const zanli = g.asama === 'bekleyis' && g.iddialar.at(-1)?.oyuncu === i;
  return e('div', { sinif: `koltuk ${g.sira === i && g.asama === 'iddia' ? 'sirasi' : ''} ${zanli ? 'zanli' : ''} ${katilan || acik?.length ? '' : 'elendi'}`, 'data-koltuk': i },
    e('div', { sinif: 'koltuk-ad' }, e('b', { metin: api.adlar[i] }), e('small', { metin: durum }),
      g.asama === 'sonuc' && !g.bitti && g.hazir[i] ? e('small', { metin: '✓' }) : null),
    e('div', { sinif: `kap-yeri ${acik || i === api.ben ? '' : 'kapali-el'}` }, e('div', { sinif: 'zarlar' }, zarlar), acik || i === api.ben || !katilan ? null : kapResmi()));
}

const zarYeri = (kok, i) => kok.querySelector(`[data-koltuk="${i}"] .zarlar`);

export default {
  id: 'yalanci-zar', ad: 'Yalancı Zar', emoji: '🎲', ozet: 'Zarını gizle, iddianı büyüt, blöfü yakala.',
  nasil: n => 'Herkes zar atar ama yalnızca kendi zarlarını görür. Sırayla masadaki bütün zarlar için iddia söyleyin, örneğin “en az 3 tane 5”; 1’ler joker sayılır. '
    + 'Her iddia öncekinden büyük olmalı; inanmıyorsan “Yalancı!” de, haksız çıkan bir zar kaybeder. '
    + (n > 2 ? 'Birinin zarı bitince maç biter, en çok zarı kalan kazanır; eşitler son kapışma yapar.' : 'Zarı biten kaybeder.'),
  uzaktan: 'tam', veri: './veri/icerik-b.json', enAz: 2, enCok: 6, sonBekle: 2200,
  ayarlar: [{ id: 'mod', ad: 'Maç uzunluğu', secenekler: [{ deger: 'normal', ad: 'Normal' }, { deger: 'hizli', ad: 'Hızlı' }], varsayilan: 'normal' }],

  yeniMac(ayarlar, ctx) {
    const n = ctx.oyuncuSayisi, mod = ayarlar.mod === 'hizli' ? 'hizli' : 'normal';
    const adet = n === 2 ? ctx.veri.yalanciZar.baslangicZari[mod] : COK_ZAR[mod][n];
    return yeniEl({ kip: n === 2 ? 'iki' : 'cok', elNo: 0, zarSayisi: Array(n).fill(adet), oyunda: Array(n).fill(true),
      mucize: Array(n).fill(false), uzatma: null, olayNo: 0, olaylar: [] }, ctx.baslayan, ctx);
  },

  hamle(d, oyuncu, h, ctx) {
    if (!d.oyunda[oyuncu]) return null;
    if (h.tip === 'hazir') {
      if (d.asama !== 'sonuc' || d.hazir[oyuncu]) return null;
      d.hazir[oyuncu] = true;
      return hepsiHazir(d, ctx) ? yeniEl(d, d.sonrakiBaslayan, ctx) : d;
    }
    if (d.asama !== 'iddia' || d.sira !== oyuncu) return null;
    const son = d.iddialar.at(-1);
    if (h.tip === 'iddia') {
      if (!iddiaGecerli(h, son, toplam(d))) return null;
      d.iddialar.push({ oyuncu, adet: h.adet, yuz: h.yuz });
      d.iddiaNo++;
      d.sira = sonraki(d, oyuncu);
      olayEkle(d, 'iddia', { oyuncu });
      return d;
    }
    if (h.tip === 'yalanci' && son) {
      d.asama = 'bekleyis';
      d.bitis = ctx.simdi + BEKLEYIS;
      olayEkle(d, 'yalanci', { oyuncu });
      return d;
    }
    return null;
  },

  zaman(d, ctx) {
    if (d.asama === 'bekleyis') return ctx.simdi >= d.bitis ? sonuclandir(d, ctx) : null;
    if (d.asama === 'sonuc' && (ctx.simdi >= d.bitis || (d.hazir.some(Boolean) && hepsiHazir(d, ctx)))) return yeniEl(d, d.sonrakiBaslayan, ctx);
    return null;
  },

  ayril(d, oyuncu, ctx) {
    d.oyunda[oyuncu] = false;
    d.zarSayisi[oyuncu] = 0;
    if (d.uzatma) d.uzatma = d.uzatma.filter(i => i !== oyuncu);
    const kalan = d.oyunda.flatMap((o, i) => (o ? [i] : []));
    if (kalan.length === 1) return bitir(d, kalan);
    if (d.uzatma?.length === 1) return bitir(d, [...d.uzatma]);
    if (d.asama === 'sonuc') return d;              // zaman() gerekirse ilerletir
    return yeniEl(d, d.baslatan, ctx);              // el iptal, kimse zar kaybetmez
  },

  gorunum(d, oyuncu, ctx) {
    const sozler = ctx.veri.yalanciZar.bekleyenSozler;
    return {
      kip: d.kip, asama: d.asama, elNo: d.elNo, sira: d.sira, siraSende: d.asama === 'iddia' && d.sira === oyuncu,
      adim: d.asama === 'sonuc' ? `${d.elNo}:son` : `${d.elNo}:${d.iddiaNo}:${d.asama}`,
      zarSayisi: d.zarSayisi, katilan: d.zarSayisi.map((_, i) => katilir(d, i)), toplam: toplam(d), uzatma: d.uzatma,
      benimZarlarim: d.zarlar[oyuncu], iddialar: d.iddialar.slice(-4), sonuc: d.asama === 'sonuc' ? d.sonuc : null,
      kalanMs: d.asama === 'iddia' ? null : Math.max(0, d.bitis - ctx.simdi),
      hazir: d.hazir, olayNo: d.olayNo, olaylar: d.olaylar,
      // İlk söz "Rakibin…" diye başlar; ad zaten yanında yazdığı için atlanır.
      soz: sozler[1 + (d.elNo * 3 + d.iddiaNo) % Math.max(1, sozler.length - 1)] ?? '',
      bitti: d.bitti ?? null,
    };
  },

  ciz(kok, g, api) {
    saatler.forEach(clearTimeout);
    saatler = [];
    const { ben, adlar } = api, son = g.iddialar.at(-1), s = g.sonuc;
    const digerleri = adlar.map((_, i) => (ben + i) % adlar.length).slice(1);
    const oyunda = g.katilan[ben];
    const masa = e('div', { sinif: `masa ${digerleri.length > 1 ? 'coklu' : ''} ${digerleri.length > 2 ? 'kalabalik' : ''} ${g.asama === 'bekleyis' ? 'gerilim' : ''}` },
      e('div', { sinif: 'lamba', 'aria-hidden': 'true' }),
      e('div', { sinif: 'rakipler' }, digerleri.map(i => koltukCiz(i, g, api))));

    const alan = e('div', { sinif: 'orta-alan' }), mum = () => e('img', { sinif: 'mum', src: './gorsel/mum.svg', alt: '', draggable: 'false' });
    const ekle = (...x) => alan.append(...x.filter(Boolean));
    if (g.uzatma && g.uzatma.length > 1) ekle(e('p', { sinif: 'rozet', metin: `⚔️ Son kapışma: ${g.uzatma.map(i => adlar[i]).join(' - ')}` }));
    if (s) {
      ekle(e('p', { sinif: 'damga ' + (s.dogru ? 'dogru' : 'yanlis'), metin: s.soz }),
        e('p', { metin: `${adlar[s.iddia.oyuncu]}: en az ${s.iddia.adet} tane ${s.iddia.yuz}` }),
        e('p', { sinif: 'sonuc-sayi', metin: `${s.sayi} bulundu, ${s.iddia.adet} gerekiyordu` }),
        e('p', { sinif: 'kayip' }, e('b', { metin: adlar[s.kaybeden] }), s.uzatmadan ? ' kapışmadan çıktı.' : s.elendi ? ' son zarını kaybetti.' : ' bir zar kaybetti.'),
        s.mucize ? e('p', { sinif: 'rozet mucize', metin: '🎄 Yılbaşı Mucizesi: bir zar geri geldi!' }) : null);
    } else if (g.asama === 'bekleyis') {
      ekle(e('p', { sinif: 'damga yanlis', metin: 'Yalancı!' }), e('p', { metin: `${adlar[g.sira]} inanmadı. Zarlar açılıyor…` }),
        e('p', { sinif: 'soluk', metin: `${adlar[son.oyuncu]}: en az ${son.adet} tane ${son.yuz}` }));
    } else {
      ekle(e('div', { sinif: 'tahta-sira' }, mum(), son
        ? e('div', { sinif: 'balon' }, e('small', { metin: adlar[son.oyuncu] }), e('p', {}, 'en az ', e('b', { metin: son.adet }), ' tane ', zarCiz(son.yuz, 'mini')),
          g.iddialar.length > 1 ? e('span', { sinif: 'eski-iddia', metin: g.iddialar.slice(0, -1).map(i => `${adlar[i.oyuncu]}:\u00a0${i.adet}\u00a0tane\u00a0${i.yuz}`).join('\u00a0· ') }) : null)
        : e('div', { sinif: 'balon bos' }, e('p', { metin: g.siraSende ? 'İlk iddia senin' : `İlk iddia: ${adlar[g.sira]}` })), mum()),
      e('p', { sinif: 'soluk kucuk', metin: `${g.elNo}. el · Masada ${g.toplam} zar · ★ joker, her sayı olur` }));
    }
    masa.append(alan);

    const benim = koltukCiz(ben, g, api);
    benim.classList.add('benim');
    if (!s) {
      const z = benim.querySelector('.zarlar');
      z.replaceChildren(...g.benimZarlarim.map(x => zarCiz(x, 'acik')));
      if (oyunda) z.addEventListener('pointerdown', () => { zarHopla(z); cal('zar', { guc: 0.4 }); api.titret(sahne.TITRESIM.dokun); api.anlik({ t: 'salla' }); });
    }
    masa.append(benim);

    let alt = null;
    if (!g.bitti && s) {
      const hazir = g.hazir.filter(Boolean).length, kisi = adlar.length - api.ayrilan.length;
      alt = g.hazir[ben] ? e('p', { sinif: 'orta soluk nabiz', metin: `${hazir} / ${kisi} hazır` })
        : dugme('Sonraki El', () => api.hamle({ tip: 'hazir' }), 'dugme-ana genis');
    } else if (!g.bitti && !oyunda) alt = e('p', { sinif: 'orta soluk', metin: 'Bu eli izliyorsun.' });
    else if (g.siraSende && !g.bitti) alt = secici(g, api);
    else if (g.asama === 'iddia' && !g.bitti) alt = e('p', { sinif: 'orta soluk nabiz', metin: `Sıra: ${adlar[g.sira]}. ${g.soz}` });
    kok.replaceChildren(...[masa, alt].filter(Boolean));

    for (const o of api.yeniOlaylar(g.olaylar)) {
      if (o.ad === 'yeniEl') {
        if (oyunda) zarAt(benim, g.benimZarlarim, api);
        masa.querySelectorAll('.rakipler .koltuk').forEach(kapSalla);
      } else if (o.ad === 'iddia') masa.querySelector('.balon')?.classList.add('cikti');
      else if (o.ad === 'yalanci') { api.efekt.salla(masa); masa.querySelector('.damga')?.classList.add('iner'); cal('damga'); api.titret([80, 40, 120]); }
      else if (o.ad === 'acilis' && s) {
        // Kaplar sırayla kalkar; hüküm ancak son kap açılınca okunur.
        const acilanlar = [...masa.querySelectorAll('.koltuk')].filter(k => k.querySelector('.zarlar').children.length);
        const adim = Math.min(260, 900 / acilanlar.length), hukum = acilanlar.length * adim + 420;
        masa.classList.add('acilis');
        masa.style.setProperty('--hukum', `${hukum}ms`);
        acilanlar.forEach((k, sira) => {
          const sayilan = [...k.querySelector('.zarlar').children].flatMap((x, no) => (x.classList.contains('sayilan') ? [no] : []));
          if (k === benim) sonra(sira * adim, () => sahne.zarAc(k.querySelector('.zarlar'), { sayilan, titresim: false })); else kapKaldir(k, sira * adim, sayilan);
          sonra(sira * adim + 200, () => api.titret([15]));
        });
        sonra(hukum, () => api.titret(s.dogru ? [40, 40, 40] : [90]));
        sonra(hukum + 250, () => {
          const yer = zarYeri(kok, o.kaybeden) ?? masa, [x, y] = orta(yer);
          sahne.zarKaybi(yer.lastElementChild ?? yer, o.kaybeden === ben ? {} : { titresim: false });
          if (o.mucize) sonra(450, () => {
            api.efekt.parcacik(x, y, { adet: 20, renk: '#ffcf5c', sekil: 'yildiz', boy: 7 });
            if (o.kaybeden === ben) api.titret([30, 40, 60]);
          });
        });
      }
    }
  },

  anlik(kok, oyuncu, olay) { if (olay.t === 'salla') kapSalla(kok.querySelector(`[data-koltuk="${Number(oyuncu)}"]`)); },
  kapat() { saatler.forEach(clearTimeout); saatler = []; yerel = {}; },
};
