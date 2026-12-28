// Adam Asmaca (2-6 oyuncu): kapaklı harf tahtası. Kelimeyi soran kişi ya da uygulama seçer; süre sınırı yoktur.
// Kelime yalnız sorana ve tur bitince herkese gönderilir.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, sonrakiKoltuk, orta } from '../cekirdek/ortak.js';
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';

export const ALFABE = [...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'];
const HARF = new Set(ALFABE), ASILDI_PUAN = 5, COZ_EK = 2, EN_UZUN = 28, EN_UZUN_SOZ = 13;
const MODLAR = ['hayvanlar', 'meslekler', 'unluler', 'karakterler', 'yiyecekler', 'esyalar', 'yerler', 'yilbasi'];

// Büyük harfe çevirir, şapkaları atar, boşlukları toplar. Tahtada olmayan işaret varsa null.
export function kelimeDuzelt(x) {
  if (typeof x !== 'string' || x.length > 60) return null;
  const k = x.toLocaleUpperCase('tr-TR').replace(/Â/g, 'A').replace(/Î/g, 'İ').replace(/Û/g, 'U').replace(/['’\-.]/g, ' ').replace(/\s+/g, ' ').trim();
  const harf = [...k].filter((c) => c !== ' ');
  if (harf.length < 3 || k.length > EN_UZUN || !harf.every((c) => HARF.has(c)) || k.split(' ').some((s) => s.length > EN_UZUN_SOZ)) return null;
  return k;
}

let kelimeler = null;
export function kelimeListesi(veri) {
  return (kelimeler ??= veri.benKimim.modlar.filter((m) => MODLAR.includes(m.id)).flatMap((m) =>
    Object.values(m.kartlar).flat().map((x) => ({ k: kelimeDuzelt(x), kat: `${m.emoji} ${m.ad}` })).filter((x) => x.k)));
}

// ---------------------------------------------------------------- kurallar

const harfler = (d) => new Set([...d.kelime].filter((c) => c !== ' '));
const yanlisSay = (d) => { const h = harfler(d); return d.harf.filter((x) => !h.has(x)).length + d.yanlisCoz; };
const kapaliSay = (d) => [...d.kelime].filter((c) => c !== ' ' && !d.harf.includes(c)).length;
const tahminci = (d, i) => d.oyunda[i] && i !== d.soran;
const sonraki = (d, i) => sonrakiKoltuk(i, d.oyunda.length, (k) => tahminci(d, k));

function oneriSec(d, ctx, adet) {
  const l = ctx.karistir(kelimeListesi(ctx.veri).filter((x) => !d.cikan.includes(x.k)));
  return l.slice(0, adet);
}

function turKur(d, ctx) {
  d.turNo++;
  Object.assign(d, { kelime: null, kat: '', harf: [], yanlisCoz: 0, bulan: null, asildi: false, hazir: d.oyunda.map(() => false), oneri: [] });
  const bas = sonrakiKoltuk((d.baslayan + d.turNo - 2 + d.oyunda.length) % d.oyunda.length, d.oyunda.length, (k) => d.oyunda[k]);
  if (d.kip === 'hazir') {
    const [x] = oneriSec(d, ctx, 1);
    d.soran = -1;
    d.sira = bas;
    return kelimeKoy(d, x.k, x.kat);
  }
  d.soran = bas;
  d.sira = sonraki(d, bas);
  d.asama = 'sec';
  d.oneri = oneriSec(d, ctx, 3);
  olayEkle(d, 'yeniTur');
  return d;
}

function kelimeKoy(d, kelime, kat) {
  d.kelime = kelime;
  d.kat = kat;
  d.asama = 'tahmin';
  d.cikan = [...d.cikan, kelime].slice(-120);
  olayEkle(d, 'basladi');
  return d;
}

function turSonu(d) {
  d.asama = 'sonuc';
  if (d.asildi && d.soran >= 0) d.puan[d.soran] += ASILDI_PUAN;
  olayEkle(d, 'turSonu', { bulan: d.bulan });
  return d;
}

function yanlisOldu(d) {
  if (yanlisSay(d) >= d.hak) { d.asildi = true; return turSonu(d); }
  d.sira = sonraki(d, d.sira);
  return d;
}

function macBitir(d) {
  const l = d.oyunda.flatMap((o, i) => (o ? [i] : [])), en = Math.max(...l.map((i) => d.puan[i]));
  d.bitti = { kazananlar: l.filter((i) => d.puan[i] === en), puanlar: [...d.puan] };
  return d;
}

const ilerle = (d, ctx) => (d.turNo >= d.toplam ? macBitir(d) : turKur(d, ctx));
const hepsiHazir = (d, ctx) => d.oyunda.every((o, i) => !o || d.hazir[i] || !ctx.bagli[i]);

// ---------------------------------------------------------------- çizim

const NS = 'http://www.w3.org/2000/svg';
function s(etiket, oz, ...cocuk) {
  const el = document.createElementNS(NS, etiket);
  for (const [a, x] of Object.entries(oz)) el.setAttribute(a, x);
  el.append(...cocuk);
  return el;
}
const yol = (d, sinif) => s('path', { d, class: sinif });
// Çizim sırası: önce darağacı, sonra adam. Hak azsa baştaki parçalar hazır gelir.
const PARCALAR = [
  () => [yol('M22 188 H128', 'aa-odun kalin')],
  () => [yol('M46 188 V22', 'aa-odun kalin'), yol('M46 160 L72 188 M46 160 L20 188', 'aa-odun')],
  () => [yol('M40 24 H142', 'aa-odun kalin'), yol('M46 56 L78 24', 'aa-odun')],
  () => [yol('M128 26 V50', 'aa-ip')],
  () => [s('circle', { cx: 128, cy: 68, r: 18, class: 'aa-ten' }), yol('M109 62 Q126 36 146 58 L156 74', 'aa-bere'), yol('M108 63 Q128 53 148 63', 'aa-bere-kenar'), s('circle', { cx: 157, cy: 77, r: 5, class: 'aa-pon' }),
    s('g', { class: 'aa-goz-acik' }, s('circle', { cx: 121, cy: 70, r: 2.4 }), s('circle', { cx: 135, cy: 70, r: 2.4 }), yol('M121 79 Q128 75 135 79', 'aa-agiz')),
    s('g', { class: 'aa-goz-x' }, yol('M118 67 l6 6 m0 -6 l-6 6 M132 67 l6 6 m0 -6 l-6 6', 'aa-agiz'), yol('M121 81 Q128 76 135 81', 'aa-agiz')),
    s('g', { class: 'aa-goz-mutlu' }, yol('M117 71 q4 -5 8 0 M131 71 q4 -5 8 0 M119 76 Q128 86 137 76', 'aa-agiz'))],
  () => [s('rect', { x: 113, y: 88, width: 30, height: 42, rx: 12, class: 'aa-kazak' }), yol('M114 104 H142 M114 113 H142', 'aa-cizgi'), yol('M116 89 Q128 97 140 89', 'aa-atki')],
  () => [yol('M116 95 Q102 104 99 120', 'aa-uzuv'), s('circle', { cx: 99, cy: 122, r: 5, class: 'aa-ten' })],
  () => [yol('M140 95 Q154 104 157 120', 'aa-uzuv'), s('circle', { cx: 157, cy: 122, r: 5, class: 'aa-ten' })],
  () => [yol('M121 127 L116 158', 'aa-bacak'), yol('M117 160 h-9', 'aa-bot')],
  () => [yol('M135 127 L140 158', 'aa-bacak'), yol('M139 160 h9', 'aa-bot')],
];
const IP = 3; // bu parçadan sonrası sallanır

function adamCiz(g) {
  const kurtuldu = g.asama === 'sonuc' && !g.asildi, gorunen = kurtuldu ? PARCALAR.length : PARCALAR.length - g.hak + g.yanlis, agac = s('g', {}), adam = s('g', { class: 'aa-adam' });
  PARCALAR.forEach((f, i) => { if (i < gorunen) (i < IP ? agac : adam).append(s('g', { class: i === gorunen - 1 && g.yanlis && !kurtuldu ? 'aa-yeni' : '' }, ...f())); });
  return s('svg', { viewBox: '10 10 160 184', class: `aa-svg ${g.asildi ? 'asildi' : kurtuldu ? 'kurtuldu' : ''}`, role: 'img', 'aria-label': `${g.hak - g.yanlis} hak kaldı` }, agac, adam);
}

function kelimeCiz(g) {
  const sozler = [[]];
  g.desen.forEach((c, i) => { if (c === ' ') sozler.push([]); else sozler.at(-1).push([c, i]); });
  const kutu = e('div', { sinif: 'aa-kelime', 'aria-label': g.desen.map((c) => c ?? 'boş').join(' ') },
    sozler.map((l) => e('div', { sinif: 'aa-soz' }, l.map(([c, i]) => e('span', { sinif: `aa-yuva ${c ? 'dolu' : ''} ${g.kacan?.includes(i) ? 'kacan' : ''}`, 'data-harf': c ?? '', metin: c ?? '' })))));
  kutu.style.setProperty('--uz', Math.max(6, ...sozler.map((l) => l.length)));
  return kutu;
}

let yerel = { kapali: new Map() };
let saatler = [];
const sonra = (ms, is) => saatler.push(setTimeout(is, ms));

// Harf tahtası: açık kapak önde yatar, basılınca kalkıp harfi örter.
function rafKur(sec) {
  const goz = ALFABE.map((h) => e('button', { type: 'button', sinif: 'aa-goz', 'data-h': h, 'aria-label': h, tikla: () => sec(h) },
    e('span', { sinif: 'aa-harf', metin: h }), e('span', { sinif: 'aa-kapak' }, e('i', { metin: h }))));
  goz.push(e('span', { sinif: 'aa-goz bos' }, e('span', { sinif: 'aa-harf', metin: '🎄' }), e('span', { sinif: 'aa-kapak' })));
  return e('div', { sinif: 'aa-masa' }, e('div', { sinif: 'aa-raf' }, goz));
}

function rafGuncelle(raf, g, acik) {
  raf.classList.toggle('kilitli', !acik);
  for (const b of raf.querySelectorAll('[data-h]')) {
    const h = b.dataset.h, d = g.harf.find((x) => x.h === h);
    b.classList.toggle('kapandi', !!d);
    b.classList.toggle('var', !!d?.var);
    b.disabled = !!d || !acik;
  }
}

function kelimeFormu(g, api) {
  const giris = e('input', { type: 'text', maxlength: 40, placeholder: 'Kelime ya da kısa söz', 'aria-label': 'Kelime', autocomplete: 'off' });
  const ipucu = e('input', { type: 'text', maxlength: 30, placeholder: 'İpucu (isteğe bağlı): film, yemek…', 'aria-label': 'İpucu', autocomplete: 'off' });
  const uyari = e('p', { sinif: 'uyari', role: 'status' });
  giris.value = yerel.yazi ?? '';
  ipucu.value = yerel.ipucu ?? '';
  giris.addEventListener('input', () => { yerel.yazi = giris.value; uyari.textContent = ''; });
  ipucu.addEventListener('input', () => { yerel.ipucu = ipucu.value; });
  const yolla = () => {
    if (!kelimeDuzelt(giris.value)) { uyari.textContent = `Yalnız Türkçe harf kullan; en az 3 harf, her sözcük en çok ${EN_UZUN_SOZ} harf olsun.`; return; }
    api.hamle({ tip: 'kelime', kelime: giris.value, ipucu: ipucu.value.trim() });
  };
  giris.addEventListener('keydown', (o) => { if (o.key === 'Enter') yolla(); });
  return e('div', { sinif: 'kart' }, e('p', { sinif: 'baslik', metin: 'Kelimeyi sen seçiyorsun' }), e('p', { sinif: 'soluk', metin: 'Diğerleri görmesin 🙈 Asılırlarsa sen 5 puan alırsın.' }),
    giris, ipucu, uyari, dugme('Bu kelimeyi sor', yolla, 'dugme-ana genis'),
    e('p', { sinif: 'soluk kucuk', metin: 'Ya da hazır kelimelerden birine dokun:' }),
    e('div', { sinif: 'aa-oneri' }, g.oneri.map((x, i) => { const b = dugme('', () => api.hamle({ tip: 'oneri', no: i })); b.append(e('b', { metin: x.k }), e('small', { metin: x.kat })); return b; })),
    dugme('🎲 Başka kelimeler', () => api.hamle({ tip: 'yenile' }), 'genis'));
}

function cozFormu(g, api, ciz) {
  const giris = e('input', { type: 'text', maxlength: 40, placeholder: 'Tahminin', 'aria-label': 'Kelime tahmini', autocomplete: 'off' });
  const yolla = () => { if (kelimeDuzelt(giris.value)) { yerel.coz = false; api.hamle({ tip: 'coz', metin: giris.value }); } else giris.focus(); };
  giris.addEventListener('keydown', (o) => { if (o.key === 'Enter') yolla(); });
  if (yerel.cozOdak) { yerel.cozOdak = false; sonra(0, () => giris.focus()); }
  return e('div', { sinif: 'kart' }, giris, e('div', { sinif: 'satir' }, dugme('Vazgeç', () => { yerel.coz = false; ciz(); }), dugme('Tahmin et', yolla, 'dugme-ana')),
    e('p', { sinif: 'soluk kucuk', metin: 'Yanlış tahmin bir hak götürür ve sıra geçer.' }));
}

export default {
  id: 'adam-asmaca', ad: 'Adam Asmaca', emoji: '🔤', ozet: 'Kapakları kapat, harfleri bul, adamı kurtar.',
  nasil: 'Sırası gelen, tahtadan bir harfin kapağını kapatır. Harf kelimede varsa yerine yazılır ve sen devam edersin; yoksa adamın bir parçası çizilir ve sıra geçer. Bulduğun her harf 1 puan, kelimenin tamamını bilmek ek puan getirir. Haklar biterse adam asılır ve kelimeyi soran 5 puan alır.',
  uzaktan: 'tam', veri: './veri/icerik-a.json', enAz: 2, enCok: 6, sonBekle: 1200,
  ayarlar: [
    { id: 'kip', ad: 'Kelimeyi kim seçsin?', secenekler: [{ deger: 'oyuncu', ad: '✍️ Sırayla biz' }, { deger: 'hazir', ad: '🎲 Uygulama' }], varsayilan: 'oyuncu' },
    { id: 'hak', ad: 'Yanlış hakkı', secenekler: [{ deger: 10, ad: '10 (rahat)' }, { deger: 8, ad: '8' }, { deger: 6, ad: '6 (zor)' }], varsayilan: 8 },
    { id: 'tur', ad: 'Kişi başına kelime', secenekler: [1, 2, 3, 5].map((n) => ({ deger: n, ad: String(n) })), varsayilan: 2 },
  ],

  yeniMac(a, ctx) {
    const n = ctx.oyuncuSayisi;
    return turKur({ kip: a.kip === 'hazir' ? 'hazir' : 'oyuncu', hak: [6, 8, 10].includes(a.hak) ? a.hak : 8, toplam: n * ([1, 2, 3, 5].includes(a.tur) ? a.tur : 2), turNo: 0, baslayan: ctx.baslayan % n,
      oyunda: Array(n).fill(true), puan: Array(n).fill(0), cikan: [], olayNo: 0, olaylar: [], bitti: null }, ctx);
  },

  hamle(d, o, h, ctx) {
    if (!d.oyunda[o] || d.bitti) return null;
    if (d.asama === 'sec') {
      if (o !== d.soran) return null;
      if (h.tip === 'yenile') { d.oneri = oneriSec(d, ctx, 3); return d; }
      if (h.tip === 'oneri') { const x = Number.isInteger(h.no) ? d.oneri[h.no] : null; return x ? kelimeKoy(d, x.k, x.kat) : null; }
      const k = h.tip === 'kelime' ? kelimeDuzelt(h.kelime) : null;
      return k ? kelimeKoy(d, k, typeof h.ipucu === 'string' ? h.ipucu.slice(0, 30) : '') : null;
    }
    if (d.asama === 'sonuc') {
      if (h.tip !== 'hazir' || d.hazir[o]) return null;
      d.hazir[o] = true;
      return hepsiHazir(d, ctx) ? ilerle(d, ctx) : d;
    }
    if (d.sira !== o) return null;
    if (h.tip === 'harf') {
      if (!HARF.has(h.harf) || d.harf.includes(h.harf)) return null;
      const adet = [...d.kelime].filter((c) => c === h.harf).length;
      d.harf.push(h.harf);
      d.puan[o] += adet;
      olayEkle(d, 'harf', { o, harf: h.harf, adet });
      if (!adet) return yanlisOldu(d);
      if (!kapaliSay(d)) { d.bulan = o; d.puan[o] += COZ_EK; return turSonu(d); }
      return d;
    }
    if (h.tip === 'coz') {
      const k = kelimeDuzelt(h.metin);
      if (!k) return null;
      if (k === d.kelime) { d.puan[o] += kapaliSay(d) + COZ_EK; d.bulan = o; return turSonu(d); }
      d.yanlisCoz++;
      olayEkle(d, 'yanlisCoz', { o, metin: k });
      return yanlisOldu(d);
    }
    return null;
  },

  zaman(d, ctx) { return !d.bitti && d.asama === 'sonuc' && d.hazir.some(Boolean) && hepsiHazir(d, ctx) ? ilerle(d, ctx) : null; },

  ayril(d, o, ctx) {
    d.oyunda[o] = false;
    const kalan = d.oyunda.filter(Boolean).length;
    if (kalan < 2) return macBitir(d);
    if (d.asama === 'sonuc') return d;
    if (o === d.soran) { d.turNo--; return turKur(d, ctx); }
    if (d.sira === o) d.sira = sonraki(d, o);
    return d;
  },

  gorunum(d, o) {
    const bitti = d.asama === 'sonuc', bilir = bitti || o === d.soran, h = d.kelime ? harfler(d) : new Set(), l = d.kelime ? [...d.kelime] : [];
    return {
      asama: d.asama, adim: `${d.turNo}:${d.asama}:${d.harf.length}:${d.yanlisCoz}:${d.sira}`, turNo: d.turNo, toplam: d.toplam, kip: d.kip, soran: d.soran, sira: d.sira,
      siraSende: !d.bitti && ((d.asama === 'tahmin' && d.sira === o) || (d.asama === 'sec' && d.soran === o)),
      desen: l.map((c) => (c === ' ' || bitti || d.harf.includes(c) ? c : null)), kacan: bitti ? l.flatMap((c, i) => (c !== ' ' && !d.harf.includes(c) ? [i] : [])) : [],
      kelime: bilir ? d.kelime : null, kat: d.kat, harf: d.harf.map((x) => ({ h: x, var: h.has(x) })), hak: d.hak, yanlis: d.kelime ? Math.min(d.hak, yanlisSay(d)) : 0,
      oneri: o === d.soran && d.asama === 'sec' ? d.oneri : [], bulan: d.bulan, asildi: d.asildi, puan: d.puan, hazir: d.hazir, oyunda: d.oyunda,
      olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti,
    };
  },

  ciz(kok, g, api) {
    const { ben, adlar } = api, ad = (i) => (i === ben ? 'Sen' : adlar[i]), yeniden = () => this.ciz(kok, g, api);
    if (yerel.tur !== g.turNo) yerel = { tur: g.turNo, raf: null };
    const skor = e('div', { sinif: 'aa-skor' }, adlar.map((a, i) => e('span', { sinif: `${g.asama === 'tahmin' && g.sira === i ? 'sirada' : ''} ${g.oyunda[i] ? '' : 'yok'}` }, i === g.soran ? '✍️ ' : '', a, ' ', e('b', { metin: g.puan[i] }))));
    const ust = e('p', { sinif: 'soluk kucuk orta', metin: `Kelime ${g.turNo}/${g.toplam}${g.kat ? ` · İpucu: ${g.kat}` : ''}` });
    const parca = [skor, ust];
    if (g.asama === 'sec') {
      if (g.soran === ben) {
        // Öneri yenilenince yazılan kaybolmasın diye değerler yerelde durur.
        const iz = JSON.stringify([g.oneri, g.puan, g.oyunda]);
        if (yerel.secIz === iz && kok.querySelector('.aa-oneri')) return; // yazarken form yeniden kurulmasın
        yerel.secIz = iz;
        parca.push(kelimeFormu(g, api));
      } else parca.push(e('div', { sinif: 'kart orta' }, e('div', { sinif: 'amblem', metin: '✍️' }), e('p', { sinif: 'nabiz', metin: `${adlar[g.soran]} kelimeyi seçiyor…` })));
      kok.replaceChildren(...parca);
      for (const _ of api.yeniOlaylar(g.olaylar)) cal('kart');
      return;
    }
    const kalan = g.hak - g.yanlis;
    const pano = e('div', { sinif: 'aa-pano' }, e('div', { sinif: 'aa-cizim' }, adamCiz(g), e('span', { sinif: `aa-kalan ${kalan <= 2 ? 'az' : ''}`, metin: g.asama === 'sonuc' ? '' : `${kalan} hak` })), kelimeCiz(g));
    parca.push(pano);
    const oynar = g.asama === 'tahmin' && g.sira === ben && !g.bitti;
    if (g.asama === 'tahmin') {
      const yeniRaf = !yerel.raf;
      yerel.raf ??= rafKur((h) => yerel.sec?.(h));
      yerel.sec = (h) => { if (oynar) api.hamle({ tip: 'harf', harf: h }); };
      if (oynar && yerel.coz) parca.push(cozFormu(g, api, yeniden));
      parca.push(e('div', { sinif: 'aa-durum' }, e('p', { sinif: oynar ? 'aa-sende' : 'soluk', metin: oynar ? 'Sıra sende: bir kapak kapat' : g.soran === ben ? `Kelimen: ${g.kelime} · ${adlar[g.sira]} arıyor` : `Sıra: ${adlar[g.sira]}` }),
        oynar && !yerel.coz ? dugme('💡 Biliyorum!', () => { yerel.coz = yerel.cozOdak = true; yeniden(); }) : null), yerel.raf);
      kok.replaceChildren(...parca);
      if (yeniRaf) rafGuncelle(yerel.raf, g, oynar); else requestAnimationFrame(() => yerel.raf && rafGuncelle(yerel.raf, g, oynar));
    } else {
      yerel.raf = null;
      const kim = g.bulan;
      parca.push(e('div', { sinif: 'kart orta' }, e('p', { sinif: 'baslik', metin: g.asildi ? 'Adam asıldı!' : `${kim === ben ? 'Buldun' : `${adlar[kim]} buldu`}! Adam kurtuldu 🎉` }),
        e('p', {}, 'Kelime: ', e('b', { sinif: 'aa-cevap', metin: g.kelime })), g.asildi && g.soran >= 0 ? e('p', { sinif: 'soluk', metin: `${ad(g.soran)}: +${ASILDI_PUAN} puan` }) : null));
      if (!g.bitti) parca.push(g.hazir[ben] ? e('p', { sinif: 'orta soluk nabiz', metin: 'Diğerleri bekleniyor…' }) : dugme(g.turNo >= g.toplam ? 'Sonucu gör' : 'Sıradaki kelime', () => api.hamle({ tip: 'hazir' }), 'dugme-ana genis'));
      kok.replaceChildren(...parca);
    }
    for (const o of api.yeniOlaylar(g.olaylar)) {
      if (o.ad === 'harf') {
        cal('devril');
        sonra(260, () => cal(o.adet ? 'puan' : 'yanlis', { guc: 0.8 }));
        api.titret(o.adet ? [20, 30, 20] : [90]);
        if (o.adet) kok.querySelectorAll('.aa-yuva').forEach((y) => { if (y.dataset.harf === o.harf) { y.classList.add('acildi'); api.efekt.parcacik(...orta(y), { adet: 8, renk: '#ffcf5c', sekil: 'yildiz', boy: 6 }); } });
        else api.efekt.salla(kok.querySelector('.aa-cizim'));
      } else if (o.ad === 'yanlisCoz') { cal('yanlis'); sahne.damga(pano, { metin: `${o.metin} değil!`, renk: 'kirmizi' }); }
      else if (o.ad === 'turSonu') { cal(o.bulan === null ? 'dus' : 'dogru', { gec: 350 }); if (o.bulan !== null) sonra(350, () => api.efekt.konfeti()); }
      else if (o.ad === 'basladi') cal('kart');
    }
  },

  kapat() { saatler.forEach(clearTimeout); saatler = []; yerel = {}; },
};
