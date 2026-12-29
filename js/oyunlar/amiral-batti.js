// Amiral Battı (2-6 oyuncu). Filo yalnız sahibinin telefonunda (api.ozel) durur; kurucu bile görmez.
// Atışı, vurulan denizin telefonu `otomatik` ile yanıtlar. Filolar maç bitince açılır ve yanıtlarla karşılaştırılır.
// 2 kişi: 8x8, sırayla atış, sonar. 3-6 kişi: her turda herkes her rakibe bir atış, birlikte açılır.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, sonrakiKoltuk, tamsayi, sec } from '../cekirdek/ortak.js';
import { rastgele } from '../cekirdek/kripto.js';
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';

const UCUS_MS = 620;                                 // merminin havada kaldığı süre; sonuç ondan sonra görünür
const AC_SURESI = 10000, YANIT_SURESI = 45000, UZAK_SURESI = 20000;
const nesne = x => x !== null && typeof x === 'object' && !Array.isArray(x);

// ---- Saf deniz kuralları ----
export const hucreAdi = (h, N) => 'ABCDEFGH'[h % N] + (Math.floor(h / N) + 1);
const kareler = (bas, yatay, uzunluk, N) => Array.from({ length: uzunluk }, (_, k) => bas + k * (yatay ? 1 : N));
const sigar = (bas, yatay, uzunluk, N) => (yatay ? bas % N : Math.floor(bas / N)) + uzunluk <= N;

// Geçerliyse kare -> gemi kimliği haritası, değilse null.
export function filoHaritasi(filo, gemiler, N) {
  if (!Array.isArray(filo) || filo.length !== gemiler.length) return null;
  const harita = new Map();
  for (const g of gemiler) {
    const y = filo.filter(x => nesne(x) && x.gemiId === g.id);
    if (y.length !== 1 || !tamsayi(y[0].bas, 0, N * N - 1) || typeof y[0].yatay !== 'boolean' || !sigar(y[0].bas, y[0].yatay, g.uzunluk, N)) return null;
    for (const h of kareler(y[0].bas, y[0].yatay, g.uzunluk, N)) { if (harita.has(h)) return null; harita.set(h, g.id); }
  }
  return harita;
}

export function rastgeleFilo(gemiler, N, rast = rastgele) {
  for (;;) {
    const dolu = new Set(), filo = [];
    for (const g of [...gemiler].sort((a, b) => b.uzunluk - a.uzunluk)) {
      const yerler = [];
      for (const yatay of [true, false]) for (let bas = 0; bas < N * N; bas++) {
        if (sigar(bas, yatay, g.uzunluk, N) && kareler(bas, yatay, g.uzunluk, N).every(h => !dolu.has(h))) yerler.push({ gemiId: g.id, bas, yatay });
      }
      if (!yerler.length) break;
      const y = yerler[Math.floor(rast() * yerler.length)];
      kareler(y.bas, y.yatay, g.uzunluk, N).forEach(h => dolu.add(h));
      filo.push(y);
    }
    if (filo.length === gemiler.length) return filo;
  }
}

// Gemiyi istenen kareye koyar; taşarsa içeri kaydırır, çakışırsa null.
export function yerlestir(filo, gemi, bas, yatay, N) {
  let s = Math.floor(bas / N), k = bas % N;
  if (yatay) k = Math.min(k, N - gemi.uzunluk); else s = Math.min(s, N - gemi.uzunluk);
  const yeni = { gemiId: gemi.id, bas: s * N + k, yatay }, kalan = filo.filter(x => x.gemiId !== gemi.id);
  const dolu = new Set(kalan.flatMap(x => kareler(x.bas, x.yatay, x.uzunluk, N)));
  if (kareler(yeni.bas, yatay, gemi.uzunluk, N).some(h => dolu.has(h))) return null;
  return [...kalan, { ...yeni, uzunluk: gemi.uzunluk }];
}

export function sonarAlani(merkez, N) {
  const l = [];
  for (const s of [-1, 0, 1]) for (const k of [-1, 0, 1]) l.push(merkez + s * N + k);
  return l;
}
const iceriMerkez = (h, N) => Math.min(N - 2, Math.max(1, Math.floor(h / N))) * N + Math.min(N - 2, Math.max(1, h % N));
const merkezGecerli = (m, N) => tamsayi(m, 0, N * N - 1) && iceriMerkez(m, N) === m;

const acik = deniz => new Set(deniz.atislar.map(a => a.h));
const vurulan = deniz => new Set(deniz.atislar.filter(a => a.i).map(a => a.h));

// Savunan telefonun yanıtı; yalnız filoya ve herkese açık atışlara bağlıdır, yeniden sorulursa aynı çıkar.
export function yanitla(harita, soru, deniz, gemiler) {
  if (soru.merkez !== undefined) {
    const v = vurulan(deniz);
    return { tip: 'cevap', no: soru.no, sayi: sonarAlani(soru.merkez, soru.N).filter(h => harita.has(h) && !v.has(h)).length };
  }
  const v = vurulan(deniz), sonuc = soru.hucreler.map(h => harita.has(h));
  soru.hucreler.forEach((h, k) => { if (sonuc[k]) v.add(h); });
  const batik = new Set(deniz.batanlar.map(b => b.gemiId));
  const batanlar = gemiler.filter(g => !batik.has(g.id))
    .map(g => ({ gemiId: g.id, hucreler: [...harita].filter(([, id]) => id === g.id).map(([h]) => h) }))
    .filter(b => b.hucreler.every(h => v.has(h)));
  return { tip: 'cevap', no: soru.no, sonuc, batanlar };
}

const duz = (l, N) => {
  const s = [...l].sort((a, b) => a - b), adim = s.length > 1 ? s[1] - s[0] : 1;
  return (adim === N || (adim === 1 && Math.floor(s[0] / N) === Math.floor(s.at(-1) / N))) && s.every((h, k) => h === s[0] + k * adim);
};

// Geçerliyse ayıklanmış yanıt, değilse null.
function yanitDenetle(d, hedef, soru, h) {
  if (soru.merkez !== undefined) return tamsayi(h.sayi, 0, 9) ? { sayi: h.sayi } : null;
  const { N, gemiler } = d, deniz = d.denizler[hedef];
  if (!Array.isArray(h.sonuc) || h.sonuc.length !== soru.hucreler.length || !h.sonuc.every(x => typeof x === 'boolean')) return null;
  if (!Array.isArray(h.batanlar) || h.batanlar.length > gemiler.length) return null;
  const v = vurulan(deniz);
  soru.hucreler.forEach((x, k) => { if (h.sonuc[k]) v.add(x); });
  const kullanilan = new Set(deniz.batanlar.flatMap(b => b.hucreler)), batik = new Set(deniz.batanlar.map(b => b.gemiId)), batanlar = [];
  for (const b of h.batanlar) {
    const g = nesne(b) ? gemiler.find(x => x.id === b.gemiId) : null;
    if (!g || batik.has(g.id) || !Array.isArray(b.hucreler) || b.hucreler.length !== g.uzunluk || !b.hucreler.every(x => tamsayi(x, 0, N * N - 1) && v.has(x) && !kullanilan.has(x))
      || !duz(b.hucreler, N) || !b.hucreler.some(x => soru.hucreler.includes(x))) return null;
    batik.add(g.id);
    b.hucreler.forEach(x => kullanilan.add(x));
    batanlar.push({ gemiId: g.id, hucreler: [...b.hucreler] });
  }
  const toplam = gemiler.reduce((t, g) => t + g.uzunluk, 0);
  if (v.size > toplam || (v.size === toplam) !== (batik.size === gemiler.length)) return null;
  return { sonuc: [...h.sonuc], batanlar };
}

// Açılan filo maç boyunca verilen yanıtlarla uyuşuyor mu?
export function filoUyumlu(harita, deniz, N) {
  if (!deniz.atislar.every(a => !!a.i === harita.has(a.h))) return false;
  if (!deniz.batanlar.every(b => b.hucreler.every(h => harita.get(h) === b.gemiId))) return false;
  const v = vurulan(deniz), batik = new Set(deniz.batanlar.map(b => b.gemiId));
  for (const id of new Set(harita.values())) if (!batik.has(id) && [...harita].every(([h, g]) => g !== id || v.has(h))) return false;
  return deniz.sonarlar.every(s => {
    const once = new Set(deniz.atislar.filter(a => a.i && a.n < s.no).map(a => a.h));
    return sonarAlani(s.merkez, N).filter(h => harita.has(h) && !once.has(h)).length === s.sayi;
  });
}

// ---- Kurucudaki akış ----
const secilen = (d, kosul) => d.hal.flatMap((_, p) => (kosul(p) ? [p] : []));
const ayakta = d => secilen(d, p => d.hal[p] === 'ayakta');
const aktifMi = (d, p) => d.hal[p] === 'ayakta' && !d.uzak[p];
const toplamKare = d => d.gemiler.reduce((t, g) => t + g.uzunluk, 0);
const digeri = (d, p) => sonrakiKoltuk(p, d.hal.length, () => true);

// İsabet sayısı kazananı belirlemez; sonuç başlığında puan gibi görünmesin, denizlerin altında yazılır.
function sonlandir(d) { d.asama = 'bitti'; d.bitti = { kazananlar: d.kazananlar }; return d; }
function gecersiz(d, neden) { d.asama = 'bitti'; d.neden = neden; d.bitti = { kazananlar: [], gecersiz: true }; return d; }
const acacaklar = d => secilen(d, p => !d.gitti[p] && !d.kayip[p] && !d.filolar[p]);
function bitir(d, kazananlar, ctx) {
  d.kazananlar = kazananlar;
  d.asama = 'filoAc';
  d.bekleyen = d.sorular = null;
  d.acBitis = ctx.gercekSaat + AC_SURESI;
  return acacaklar(d).length ? d : sonlandir(d);
}

function yerlesimBak(d) {
  if (!secilen(d, p => !d.gitti[p]).every(p => d.hazir[p])) return d;
  if (d.kip === 'iki') { d.asama = 'atis'; d.sira = d.baslayan; d.no = 1; } else yeniTur(d);
  olayEkle(d, 'basla');
  return d;
}

function yanitGeldi(d, y, ctx) {                     // 2 kişi
  const b = d.bekleyen, deniz = d.denizler[b.hedef];
  d.bekleyen = null;
  d.asama = 'atis';
  const no = d.no++;
  const gec = () => { d.sira = b.hedef; d.ikinci = false; };
  if (b.merkez !== undefined) {
    deniz.sonarlar.push({ no, merkez: b.merkez, sayi: y.sayi });
    olayEkle(d, 'sonar', { atan: b.atan, hedef: b.hedef, merkez: b.merkez, sayi: y.sayi });
    gec();
    return d;
  }
  const isabet = y.sonuc[0];
  deniz.atislar.push({ h: b.hucre, i: isabet ? 1 : 0, a: b.atan, n: no });
  deniz.batanlar.push(...y.batanlar);
  if (isabet) d.isabet[b.atan]++;
  const sozler = isabet ? ctx.veri.amiralBatti.isabetSozleri.slice(0, 3) : ctx.veri.amiralBatti.iskaSozleri;
  olayEkle(d, 'atis', { atan: b.atan, hedef: b.hedef, hucre: b.hucre, isabet, batan: y.batanlar[0]?.gemiId ?? null, soz: sec(sozler, ctx) });
  const kalan = p => toplamKare(d) - vurulan(d.denizler[p]).size;
  if (kalan(b.hedef) === 0) {
    if (d.sonSans) return bitir(d, [b.atan, b.hedef].sort(), ctx);
    // Başlayan bir atış önde olduğu için diğerine son şans düşebilir.
    if (b.atan === d.baslayan && kalan(b.atan) <= 2) { d.sonSans = true; gec(); olayEkle(d, 'sonSans', { oyuncu: b.hedef }); return d; }
    return bitir(d, [b.atan], ctx);
  }
  if (d.sonSans && (!isabet || d.ikinci)) return bitir(d, [b.hedef], ctx);
  if (isabet && !d.ikinci) d.ikinci = true; else gec();
  return d;
}

function yeniTur(d) {                                // 3-6 kişi
  d.no++;
  d.asama = 'nisan';
  d.secimler = d.hal.map(() => null);
  d.sorular = null;
  d.cevaplar = d.hal.map(() => null);
  return d;
}
function nisanBak(d, ctx) {
  const l = secilen(d, p => aktifMi(d, p));
  if (d.asama !== 'nisan' || l.length < 2 || !l.every(p => d.secimler[p])) return d;
  d.sorular = d.hal.map((_, p) => (aktifMi(d, p) ? [...new Set(d.secimler.flatMap(s => (s ?? []).filter(x => x.hedef === p).map(x => x.hucre)))] : []));
  d.asama = 'cevap';
  d.cevapBas = ctx.simdi;
  return cevapBak(d, ctx);
}
const yanitBeklenen = d => secilen(d, p => aktifMi(d, p) && d.sorular[p].length > 0 && !d.cevaplar[p]);
function cevapBak(d, ctx) {
  if (d.asama !== 'cevap' || yanitBeklenen(d).length) return d;
  const batti = [];
  d.cevaplar.forEach((c, p) => {
    if (!c || d.hal[p] !== 'ayakta') return;
    d.secimler.forEach((s, atan) => {
      for (const x of s ?? []) if (x.hedef === p) {
        const i = c.sonuc[d.sorular[p].indexOf(x.hucre)] ? 1 : 0;
        d.denizler[p].atislar.push({ h: x.hucre, i, a: atan, n: d.no });
        d.isabet[atan] += i;
      }
    });
    d.denizler[p].batanlar.push(...c.batanlar);
    if (d.denizler[p].batanlar.length === d.gemiler.length) batti.push(p);
  });
  batti.forEach(p => { d.hal[p] = 'batti'; });
  olayEkle(d, 'tur', { no: d.no, batti });
  const kalan = ayakta(d);
  if (kalan.length === 1) return bitir(d, kalan, ctx);
  if (kalan.length === 0) {
    const enCok = Math.max(...batti.map(p => d.isabet[p]));
    return bitir(d, batti.filter(p => d.isabet[p] === enCok), ctx);
  }
  return yeniTur(d);
}

// Çok kişilik oyunda filosu yanıt veremeyen oyuncu "sisler içinde çekilir".
function cekil(d, p, ctx) {
  if (d.hal[p] === 'ayakta') d.hal[p] = 'cekildi';
  const kalan = ayakta(d);
  if (kalan.length === 1) return bitir(d, kalan, ctx);
  return d.asama === 'yerlestir' ? yerlesimBak(d) : d.asama === 'nisan' ? nisanBak(d, ctx) : cevapBak(d, ctx);
}

const zorunluHedefler = (d, p) => secilen(d, x => x !== p && aktifMi(d, x));

function soruSende(d, p) {
  if (d.asama !== 'cevap') return null;
  if (d.kip === 'iki') {
    const b = d.bekleyen;
    return b.hedef !== p ? null : b.merkez !== undefined ? { no: d.no, N: d.N, merkez: b.merkez } : { no: d.no, N: d.N, hucreler: [b.hucre] };
  }
  return yanitBeklenen(d).includes(p) ? { no: d.no, N: d.N, hucreler: d.sorular[p] } : null;
}

// ---- Çizim ----
let yerel = {}, saatler = [];
const sonra = (ms, is) => saatler.push(setTimeout(is, ms));
const saatleriSil = () => { saatler.forEach(clearTimeout); saatler = []; };
const yenidenCiz = () => { const s = yerel.son; if (s) modul.ciz(s.kok, s.g, s.api); };

function filom(g, api) {
  const f = yerel.filo ?? api.ozel.al('filo');
  return filoHaritasi(f, g.gemiler, g.N) ? (yerel.filo = f) : null;
}

const resim = (ad, sinif, alt = '') => e('img', { src: `./gorsel/${ad}.svg`, sinif, alt, draggable: 'false' });

// Deniz her hamlede yeniden kurulur; süren hareketler (dalga, duman, salınım) kaldığı yerden sürsün diye eksi gecikme alır.
const surdur = (el, tur, kay = 0) => { el.style.animationDelay = `${-Math.round((performance.now() + kay) % tur)}ms`; return el; };
const susle = (sinif, tur, kay) => surdur(e('i', { sinif, 'aria-hidden': 'true' }), tur, kay);
const durgun = () => document.documentElement.classList.contains('hareket-az') || matchMedia('(prefers-reduced-motion: reduce)').matches;
// Kamera sarsıntısı: güç piksel cinsinden, giderek söner.
function sars(kok, guc, ms) {
  if (durgun() || !kok.animate) return;
  const yon = [[0, 0], [-1, .6], [.9, -.8], [-.7, -.5], [.6, .7], [-.4, .3], [.2, -.2], [0, 0]];
  kok.animate(yon.map(([x, y], i) => { const g = guc * (1 - i / yon.length); return { transform: `translate(${x * g}px, ${y * g}px) rotate(${x * g / 14}deg)` }; }), { duration: ms, easing: 'linear' });
}
const alarm = kok => (kok.querySelector('.deniz-cerceve') ?? kok.querySelector('.tur-paneli .deniz'))?.classList.add('ab-alarm');

function gemiCiz(bas, yatay, uzunluk, N, sinif = '') {
  const r = resim(`gemi-${uzunluk}`, `gemi ${sinif}`), yuzde = x => `${x / N * 100}%`;
  r.style.width = yuzde(uzunluk);
  r.style.height = yuzde(1);
  r.style.top = yuzde(Math.floor(bas / N));
  r.style.left = yuzde(bas % N + (yatay ? 0 : 1));
  if (!yatay) r.style.transform = 'rotate(90deg)';
  return r;
}

// s: {N, deniz, filo, gemiler, etiketli, tikla(h), secilebilir(h), nisan, alan:[h], vurgu:Set, sinif}
function denizCiz(s) {
  const { N, deniz = { atislar: [], batanlar: [], sonarlar: [] } } = s;
  const uzunluk = id => s.gemiler.find(g => g.id === id).uzunluk;
  const son = new Map(deniz.atislar.map(a => [a.h, a.i])), batik = new Set(deniz.batanlar.flatMap(b => b.hucreler));
  const batikGemi = new Set(deniz.batanlar.map(b => b.gemiId));
  const buyuk = !!s.etiketli, su = e('div', { sinif: `deniz ${s.sinif ?? ''}` }, susle('dalga', 26000), buyuk ? susle('dalga dalga-ust', 17000) : null);
  su.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
  for (const f of s.filo ?? []) if (!batikGemi.has(f.gemiId)) su.append(gemiCiz(f.bas, f.yatay, uzunluk(f.gemiId), N, `yuzer ${f.gemiId === s.seciliGemi ? 'secili' : ''} ${f.gemiId === s.kondu ? 'kondu' : ''}`));
  for (const b of deniz.batanlar) { const l = [...b.hucreler].sort((x, y) => x - y); su.append(gemiCiz(l[0], l[1] - l[0] === 1, l.length, N, 'batmis')); }
  for (let h = 0; h < N * N; h++) {
    const acilmis = son.has(h), durum = batik.has(h) ? 'batık' : acilmis ? (son.get(h) ? 'isabet' : 'ıska') : '';
    const izin = s.tikla && (!s.secilebilir || s.secilebilir(h));
    const k = e(s.tikla ? 'button' : 'i', { 'data-h': h, sinif: `kare ${h === s.nisan ? 'nisan' : ''} ${s.alan?.includes(h) ? 'alan' : ''} ${s.vurgu?.has(h) ? 'yeni' : ''}`,
      ...(s.tikla ? { type: 'button', 'aria-label': `${hucreAdi(h, N)}${durum ? ', ' + durum : ''}`, disabled: !izin, tikla: () => s.tikla(h) } : {}) });
    if (acilmis) k.append(resim(batik.has(h) ? 'batik' : son.get(h) ? 'isabet' : 'iska', 'isaret'));
    if (buyuk && son.get(h)) {
      k.classList.add(batik.has(h) ? 'sulara' : 'yanar');
      if (batik.has(h)) k.append(susle('kabarcik', 3200, h * 733));
      else k.append(susle('kor', 1300, h * 311), susle('duman', 3600, h * 733), susle('duman', 3600, h * 733 + 1800));
    }
    su.append(k);
  }
  for (const x of deniz.sonarlar) {
    const r = e('span', { sinif: 'sonar-izi', metin: x.sayi, 'aria-label': `Sonar: ${x.sayi} kare` });
    r.style.left = `${(x.merkez % N - 1) / N * 100}%`;
    r.style.top = `${(Math.floor(x.merkez / N) - 1) / N * 100}%`;
    r.style.width = r.style.height = `${300 / N}%`;
    su.append(r);
  }
  if (!s.etiketli) return su;
  su.querySelectorAll('.yuzer:not(.kondu)').forEach((r, i) => surdur(r, 4600, i * 1370));
  return e('div', { sinif: 'deniz-cerceve' },
    e('div', { sinif: 'harfler', 'aria-hidden': 'true' }, Array.from({ length: N }, (_, k) => e('span', { metin: 'ABCDEFGH'[k] }))),
    e('div', { sinif: 'sayilar', 'aria-hidden': 'true' }, Array.from({ length: N }, (_, k) => e('span', { metin: k + 1 }))), su);
}
const kareEl = (kok, h) => kok?.querySelector(`[data-h="${h}"]`);

function siluetler(g, p, adli = false) {
  const batik = new Set(g.denizler[p].batanlar.map(b => b.gemiId));
  return e('span', { sinif: `siluetler ${adli ? 'adli' : ''}`, role: 'img', 'aria-label': `${g.gemiler.length - batik.size} gemi kaldı` },
    g.gemiler.map(x => {
      const i = e('i', { sinif: batik.has(x.id) ? 'batik' : '' });
      i.style.width = `${x.uzunluk * (adli ? 3 : 6)}px`;
      return adli ? e('span', { sinif: batik.has(x.id) ? 'batti' : '' }, i, x.ad) : i;
    }));
}

function yerlesimCiz(g, api) {
  const { N, gemiler } = g, { ben, adlar } = api;
  const bekleyenler = adlar.filter((_, i) => i !== ben && !g.hazir[i] && !g.gitti[i]);
  if (g.hazir[ben]) {
    return [e('p', { sinif: 'durum-yazi', metin: 'Filo mevzide. Düşman seni göremiyor.' }),
      denizCiz({ N, gemiler, filo: filom(g, api) ?? [], etiketli: true }),
      e('p', { sinif: 'orta soluk nabiz', metin: `${bekleyenler.join(', ')} filosunu konuşlandırıyor…` }),
      dugme('Değiştir', () => { yerel.taslak = null; api.hamle({ tip: 'yerlesimiAc' }); }, 'genis')];
  }
  const boyla = f => (f ?? []).map(x => ({ ...x, uzunluk: gemiler.find(y => y.id === x.gemiId)?.uzunluk })).filter(x => x.uzunluk);
  yerel.taslak ??= boyla(api.ozel.al('taslak'));
  const secili = gemiler.find(x => x.id === yerel.gemi) ?? gemiler.find(x => !yerel.taslak.some(t => t.gemiId === x.id)) ?? null;
  const konan = secili && yerel.taslak.find(t => t.gemiId === secili.id);
  const yatay = konan?.yatay ?? yerel.yatay ?? true;
  const uygula = (taslak, gemi = null, kondu = null) => { yerel.kondu = kondu; yerel.taslak = taslak; yerel.gemi = gemi; yerel.uyari = ''; api.ozel.koy('taslak', taslak); yenidenCiz(); };
  const sigmadi = () => {
    yerel.uyari = 'Buraya sığmıyor';
    yenidenCiz();
    api.efekt.salla(yerel.son.kok.querySelector('.gemi.secili') ?? yerel.son.kok.querySelector('.durum-yazi'));
    cal('yanlis', { guc: 0.6 });
    api.titret([20]);
  };
  const dene = (bas, yon, sonraGemi) => {
    const y = yerlestir(yerel.taslak, secili, bas, yon, N);
    if (!y) return sigmadi();
    yerel.yatay = yon;
    cal('demir');
    api.titret([15]);
    uygula(y, sonraGemi, secili.id);
  };
  const tikla = h => {
    const ustunde = yerel.taslak.find(t => kareler(t.bas, t.yatay, t.uzunluk, N).includes(h));
    if (ustunde && ustunde.gemiId !== secili?.id) { yerel.gemi = ustunde.gemiId; yerel.uyari = ''; yenidenCiz(); return; }
    if (!secili) { yerel.uyari = 'Önce bir gemi seç'; yenidenCiz(); return; }
    dene(h, yatay, konan ? secili.id : null);
  };
  const tamam = yerel.taslak.length === gemiler.length, kondu = yerel.kondu;
  yerel.kondu = null;
  return [
    e('p', { sinif: 'durum-yazi', role: 'status', metin: yerel.uyari || (secili ? `${secili.ad}: ${konan ? 'taşı ya da döndür' : 'mevzi seç, kareye dokun'}` : 'Filo hazır. Taşımak için gemiye dokun.') }),
    denizCiz({ N, gemiler, filo: yerel.taslak, seciliGemi: secili?.id, etiketli: true, tikla, kondu, sinif: 'kurulum' }),
    e('div', { sinif: 'gemi-secimi' }, gemiler.map(x => {
      const b = dugme('', () => { yerel.gemi = x.id; yerel.uyari = ''; yenidenCiz(); },
        `gemi-karti ${x.id === secili?.id ? 'secili' : ''}`, { 'aria-label': `${x.ad}, ${x.uzunluk} kare`, 'aria-pressed': String(x.id === secili?.id) });
      b.append(resim(`gemi-${x.uzunluk}`, ''), e('small', { metin: `${yerel.taslak.some(t => t.gemiId === x.id) ? '✓ ' : ''}${x.ad}` }));
      return b;
    })),
    e('div', { sinif: 'satir uclu' },
      dugme(yatay ? '⟳ Yatay' : '⟳ Dikey', () => { if (konan) dene(konan.bas, !yatay, secili.id); else { yerel.yatay = !yatay; yenidenCiz(); } }, '', { disabled: !secili, 'aria-label': 'Döndür' }),
      dugme('Rastgele', () => uygula(boyla(rastgeleFilo(gemiler, N)))),
      dugme('Temizle', () => uygula([]), '', { disabled: !yerel.taslak.length })),
    dugme('Hazırım', () => {
      const filo = yerel.taslak.map(({ gemiId, bas, yatay: y }) => ({ gemiId, bas, yatay: y }));
      if (!filoHaritasi(filo, gemiler, N)) return;
      if (api.ozel.koy('filo', filo) === false) { yerel.uyari = 'Telefon kaydedemedi, gizli sekmeyi kapatıp dene'; yenidenCiz(); return; }
      yerel.filo = filo;
      api.hamle({ tip: 'yerlestim' });
    }, 'dugme-ana genis', { disabled: !tamam }),
    bekleyenler.length < adlar.length - 1 - g.gitti.filter(Boolean).length ? e('p', { sinif: 'orta soluk kucuk', metin: `${g.hazir.filter(Boolean).length} / ${g.gitti.filter(x => !x).length} hazır` }) : null,
  ];
}

const gemiAdi = (g, id) => g.gemiler.find(x => x.id === id)?.ad ?? '';
function olayYazisi(g, o, api) {
  if (!o || o.ad === 'basla') return '';
  const kim = i => (i === api.ben ? 'Sen' : api.adlar[i]);
  if (o.ad === 'sonar') return `${kim(o.atan)} · sonar: ${o.sayi} gemi karesi`;
  if (o.ad !== 'atis') return '';
  return `${kim(o.atan)} · ${hucreAdi(o.hucre, g.N)}: ${o.batan ? `${gemiAdi(g, o.batan)} battı!` : o.soz}`;
}

function ikiCiz(g, api, yeniler) {
  const { ben, adlar } = api, rakip = sonrakiKoltuk(ben, adlar.length, () => true), { N, gemiler } = g;
  if (yerel.sira !== g.sira) { yerel.sira = g.sira; yerel.elle = null; yerel.nisan = null; yerel.sonarAcik = false; }
  const istenen = g.siraSende ? 'hedef' : 'filo';
  const vurus = yeniler.some(o => o.ad === 'atis' || o.ad === 'sonar');
  yerel.goster ??= istenen;
  // Sonuç önce atıldığı denizde görünür, sonra ekran sıradaki denize geçer. Dokunan beklemez.
  if (yerel.elle) yerel.goster = yerel.elle;
  else if (yerel.goster !== istenen) {
    if (vurus) yerel.gecis = performance.now() + 1100;
    const kalan = (yerel.gecis ?? 0) - performance.now();
    if (kalan > 0) sonra(kalan + 10, yenidenCiz); else yerel.goster = istenen;
  }
  const hedefte = yerel.goster === 'hedef', atabilir = g.siraSende && g.asama === 'atis' && hedefte;
  const acilan = acik(g.denizler[rakip]);
  if (acilan.has(yerel.nisan)) yerel.nisan = null;
  const sonarVar = g.sonar[ben] > 0 && !g.ikinci && !g.sonSans;
  const denizi = (p, ek) => denizCiz({ N, gemiler, deniz: g.denizler[p], filo: p === ben ? filom(g, api) : null, ...ek });
  const buyuk = denizi(hedefte ? rakip : ben, {
    etiketli: true, sinif: `${hedefte ? 'hedef' : ''} ${hedefte && !g.siraSende ? 'soluk-deniz' : ''}`,
    ...(hedefte ? {
      tikla: h => { if (!atabilir) return; yerel.nisan = yerel.sonarAcik ? iceriMerkez(h, N) : h; yenidenCiz(); },
      secilebilir: h => yerel.sonarAcik || !acilan.has(h),
      nisan: yerel.sonarAcik ? null : yerel.nisan, alan: yerel.sonarAcik && yerel.nisan !== null ? sonarAlani(yerel.nisan, N) : [],
    } : {}),
  });
  const cevir = () => { yerel.elle = hedefte ? 'filo' : 'hedef'; yenidenCiz(); };
  const kucuk = e('button', { type: 'button', sinif: 'kucuk-deniz', 'aria-label': hedefte ? 'Kendi filonu büyüt' : 'Hedefi büyüt', tikla: cevir }, denizi(hedefte ? ben : rakip, {}));
  const durum = g.asama === 'filoAc' ? 'Savaş bitti!' : g.asama === 'cevap' ? (g.bekleyen.atan === ben ? 'Mermi yolda…' : `${adlar[g.bekleyen.atan]} ateş açtı!`)
    : g.siraSende ? (g.sonSans ? `Son Şans! ${toplamKare(g) - vurulan(g.denizler[rakip]).size} kare kaldı.` : g.ikinci ? 'İsabet! Bir atış daha.' : yerel.sonarAcik ? 'Sonarın ortasını seç.' : 'Sıra sende. Hedef kareyi seç.')
      : `${adlar[g.sira]} ${g.sonSans ? 'son şansını kullanıyor…' : 'nişan alıyor…'}`;
  const yazi = e('p', { sinif: `durum-yazi ${g.siraSende ? 'benim-siram' : ''}`, role: 'status', metin: durum });
  if (g.asama === 'cevap') sonra(5000, () => { yazi.textContent = `${adlar[g.bekleyen.hedef]}: telefonunun yanıtı bekleniyor…`; });
  const ates = () => {
    const h = yerel.nisan;
    if (h === null || h === undefined) return;
    if (yerel.sonarAcik) { yerel.sonarAcik = false; yerel.nisan = null; api.hamle({ tip: 'sonar', merkez: h }); return; }
    const kare = kareEl(yerel.son.kok, h);
    api.titret(sahne.TITRESIM.dokun);
    if (kare) sahne.mermi(kare, { titresim: false });
    atesSesi(g, true);
    sars(yerel.son.kok, 5, 260);
    api.hamle({ tip: 'ates', hucre: h });
  };
  const secili = yerel.nisan !== null && yerel.nisan !== undefined;
  const dugmeler = !g.siraSende || !hedefte ? dugme(hedefte ? 'Filona Bak' : g.siraSende ? 'Hedefe Dön' : 'Hedef Sulara Bak', cevir, 'genis')
    : e('div', { sinif: 'satir' },
      yerel.sonarAcik ? dugme('Vazgeç', () => { yerel.sonarAcik = false; yerel.nisan = null; yenidenCiz(); })
        : dugme(`📡 Sonar (${g.sonar[ben]})`, () => { yerel.sonarAcik = true; yerel.nisan = null; yenidenCiz(); }, '', { disabled: !atabilir || !sonarVar }),
      dugme(yerel.sonarAcik ? 'Sonarı Kullan' : secili ? `Ateş! (${hucreAdi(yerel.nisan, N)})` : 'Ateş!', ates, 'dugme-ana', { disabled: !atabilir || !secili }));
  const sonOlay = [...g.olaylar].reverse().find(o => o.ad === 'atis' || o.ad === 'sonar');
  return [yazi, e('p', { sinif: 'deniz-adi', metin: hedefte ? `🎯 Hedef: ${adlar[rakip]}` : '🛡️ Senin filon' }), buyuk, dugmeler,
    e('p', { sinif: 'son-olay', metin: olayYazisi(g, sonOlay, api) }),
    e('div', { sinif: 'alt-bilgi' }, kucuk, e('div', { sinif: 'yan-bilgi' },
      e('small', { metin: `Düşman filosu: ${adlar[rakip]}` }), siluetler(g, rakip, true), e('small', { metin: 'Senin filon' }), siluetler(g, ben, true)))];
}

function sekmeler(g, api) {
  const { ben, adlar } = api;
  return e('div', { sinif: 'sekmeler' }, adlar.map((_, i) => (ben + i) % adlar.length).map(p => {
    const secim = g.kilitli[ben] ? g.secimim?.some(x => x.hedef === p) : yerel.nisanlar?.has(p);
    const isaret = g.hal[p] === 'batti' ? '💤' : g.hal[p] === 'cekildi' ? '🌫️' : !api.bagli[p] ? '📵' : p !== ben && secim ? '🎯' : g.asama === 'nisan' && g.kilitli[p] ? '✓' : '';
    return e('button', { type: 'button', 'aria-pressed': String(yerel.deniz === p), sinif: `sekme ${yerel.deniz === p ? 'secili' : ''} ${g.hal[p] === 'ayakta' ? '' : 'battigitti'}`, tikla: () => { yerel.deniz = p; yenidenCiz(); } },
      e('span', { sinif: 'sekme-ad' }, e('b', { metin: p === ben ? 'Filon' : adlar[p] }), e('span', { metin: isaret })), siluetler(g, p));
  }));
}

// Tur bitince bütün denizler küçük olarak birlikte açılır; dokununca atlanır.
function turPaneli(g, api, no) {
  const { ben, adlar } = api;
  const l = adlar.map((_, i) => (ben + i) % adlar.length).filter(p => g.denizler[p].atislar.some(a => a.n === no));
  return e('button', { type: 'button', sinif: 'tur-paneli', 'aria-label': 'Tur sonucu, geçmek için dokun', tikla: () => { yerel.panel = null; yenidenCiz(); } }, l.map(p =>
    e('span', { sinif: 'mini', 'data-deniz': p }, e('b', { metin: p === ben ? 'Senin filon' : adlar[p] }),
      denizCiz({ N: g.N, gemiler: g.gemiler, deniz: g.denizler[p], filo: p === ben ? filom(g, api) : null, vurgu: new Set(g.denizler[p].atislar.filter(a => a.n === no && (p === ben || a.a === ben)).map(a => a.h)) }))));
}

function cokCiz(g, api, yeniler) {
  const { ben, adlar } = api, { N, gemiler } = g;
  const hedefler = adlar.map((_, i) => (ben + i) % adlar.length).filter(p => p !== ben && g.hal[p] === 'ayakta' && !g.uzak[p]);
  if (yerel.turNo !== g.no) { yerel.turNo = g.no; yerel.nisanlar = new Map(); yerel.deniz = hedefler[0] ?? ben; }
  yerel.nisanlar.forEach((h, p) => { if (!hedefler.includes(p) || acik(g.denizler[p]).has(h)) yerel.nisanlar.delete(p); });
  const tur = yeniler.find(o => o.ad === 'tur');
  if (tur) { yerel.panel = { no: tur.no, bitis: performance.now() + 1900 }; }
  if (yerel.panel) {
    const kalan = yerel.panel.bitis - performance.now();
    if (kalan > 0) { sonra(kalan, () => { yerel.panel = null; yenidenCiz(); }); return [e('p', { sinif: 'durum-yazi', metin: `${yerel.panel.no}. tur` }), turPaneli(g, api, yerel.panel.no)]; }
    yerel.panel = null;
  }
  const p = yerel.deniz, atar = g.siraSende && hedefler.includes(p), acilan = acik(g.denizler[p]);
  const kendi = p === ben, secim = g.kilitli[ben] ? g.secimim?.find(x => x.hedef === p)?.hucre : yerel.nisanlar.get(p);
  const buyuk = denizCiz({ N, gemiler, deniz: g.denizler[p], filo: kendi ? filom(g, api) : null, etiketli: true, sinif: kendi ? '' : 'hedef', nisan: secim,
    ...(atar ? { secilebilir: h => !acilan.has(h), tikla: h => {
      yerel.nisanlar.set(p, h);
      cal('kilit');
      api.titret([15]);
      const kalan = hedefler.filter(x => !yerel.nisanlar.has(x));
      if (kalan.length) yerel.deniz = kalan.find(x => hedefler.indexOf(x) > hedefler.indexOf(p)) ?? kalan[0];
      yenidenCiz();
    } } : {}) });
  const kac = yerel.nisanlar.size, hazir = g.kilitli.filter((k, i) => k && g.hal[i] === 'ayakta' && !g.uzak[i]).length, toplam = g.hal.filter((x, i) => x === 'ayakta' && !g.uzak[i]).length;
  const bekleyenAd = g.yanitBekleyen.map(i => adlar[i]).join(', ');
  const durum = g.asama === 'cevap' ? 'Mermiler yolda…' : g.hal[ben] !== 'ayakta' ? 'Filon battı, denizleri gezebilirsin.' : g.kilitli[ben] ? `Toplar hazır. ${hazir} / ${toplam} hazır`
    : g.uzak[ben] ? 'Yeniden bağlandın, birazdan katılacaksın.' : toplam < 2 ? 'Diğerlerinin bağlantısı bekleniyor…' : 'Her düşmana bir hedef seç.';
  const yazi = e('p', { sinif: `durum-yazi ${g.siraSende ? 'benim-siram' : ''}`, role: 'status', metin: durum });
  if (g.asama === 'cevap') sonra(5000, () => { yazi.textContent = `Yanıtı beklenen telefon: ${bekleyenAd}`; });
  const son = g.no - (g.asama === 'filoAc' ? 0 : 1);
  const gelen = new Map();
  for (const a of g.denizler[ben].atislar) if (a.n === son && a.i) gelen.set(a.h, [...(gelen.get(a.h) ?? []), adlar[a.a]]);
  const giden = g.denizler.flatMap((x, q) => (q === ben ? [] : x.atislar.filter(a => a.n === son && a.a === ben && a.i).map(a => `${adlar[q]} ${hucreAdi(a.h, N)}`)));
  const satirlar = [
    ...(giden.length ? [`🎯 İsabetlerin: ${giden.join(', ')}`] : []),
    ...[...gelen].map(([h, kim]) => `💥 ${hucreAdi(h, N)} karende vuruldun: ${kim.join(', ')}`),
  ];
  return [yazi, sekmeler(g, api), e('p', { sinif: 'deniz-adi', metin: kendi ? '🛡️ Senin filon' : `🎯 ${adlar[p]}${g.hal[p] === 'batti' ? ' (battı)' : g.hal[p] === 'cekildi' ? ' (çekildi)' : g.uzak[p] ? ' (bağlantısı yok)' : ''}` }), buyuk,
    g.siraSende ? dugme(kac === hedefler.length ? 'Ateş!' : `${kac} / ${hedefler.length} nişan hazır`, () => {
      if (api.hamle({ tip: 'ates', atislar: [...yerel.nisanlar].map(([hedef, hucre]) => ({ hedef, hucre })) })) { api.titret(sahne.TITRESIM.dokun); sars(yerel.son.kok, 6, 300); }
    }, 'dugme-ana genis', { disabled: kac !== hedefler.length || !kac }) : null,
    son > 0 ? e('div', { sinif: 'tur-ozeti' }, satirlar.length ? satirlar.map(m => e('p', { metin: m })) : e('p', { sinif: 'soluk', metin: 'Geçen tur isabetin olmadı, sana da isabet eden olmadı.' })) : null];
}

const NEDEN = {
  uyusmuyor: 'Açılan filo maçtaki yanıtlarla uyuşmuyor, maç sayılmadı.', kayip: 'Bir telefondaki gemi kayıtları silinmiş, maç sayılmadı.',
  yanit: 'Bir telefon atışa yanıt vermedi, maç sayılmadı.',
};
function sonCiz(g, api) {
  const { ben, adlar } = api;
  return [g.neden ? e('p', { sinif: 'uyari orta', metin: NEDEN[g.neden] }) : null, e('div', { sinif: 'son-denizler' }, adlar.map((_, i) => (ben + i) % adlar.length).map(p => {
    const atis = g.denizler.reduce((t, d) => t + d.atislar.filter(a => a.a === p).length, 0), filo = g.filolar?.[p];
    return e('div', { sinif: 'mini' }, e('b', { metin: p === ben ? 'Senin filon' : adlar[p] }),
      denizCiz({ N: g.N, gemiler: g.gemiler, deniz: g.denizler[p], filo }),
      e('small', { metin: atis ? `${atis} atış, %${Math.round(100 * g.isabet[p] / atis)} isabet` : 'Hiç atış yok' }),
      filo || g.neden ? null : e('small', { sinif: 'soluk', metin: 'Filosu doğrulanamadı' }));
  }))];
}

// Top patlar, mermi havada ıslık çalar. Rakibin topu uzaktan duyulur.
function atesSesi(g, benim) {
  yerel.ucus = { no: g.no, an: performance.now() };
  if (g.kip === 'cok') for (let i = 0; i < 3; i++) cal(i ? 'uzakTop' : 'top', { gec: i * 130, pan: [0, -0.6, 0.6][i] });
  else cal(benim ? 'top' : 'uzakTop', benim ? {} : { guc: 1.5 });
  cal('islik', { guc: benim ? 0.6 : 1, sapma: 0.02 });
}
// Mermi yoldayken yeni ekran bekletilir; yanıt hemen gelse de çarpma ıslıktan sonra görünür ve duyulur.
function ucusta(g) {
  if (yerel.gorulen === undefined) { yerel.gorulen = g.olayNo; return false; }
  const vurus = g.olaylar.filter(o => o.olayNo > yerel.gorulen && (o.ad === 'atis' || o.ad === 'tur')).at(-1);
  const no = vurus ? (vurus.ad === 'tur' ? vurus.no : g.no - 1) : g.asama === 'cevap' && g.bekleyen?.merkez === undefined ? g.no : null;
  if (no !== null && yerel.ucus?.no !== no && !document.hidden) { atesSesi(g, false); yerel.ucus.no = no; }
  const kalan = vurus && yerel.ucus ? yerel.ucus.an + UCUS_MS - performance.now() : 0;
  if (kalan > 0) { sonra(kalan + 5, yenidenCiz); return true; }
  yerel.gorulen = g.olayNo;
  return false;
}

function efektler(kok, g, api, yeniler) {
  const { ben } = api, T = sahne.TITRESIM;
  const o = yeniler.at(-1);                          // birikmiş olaylardan yalnız sonuncusu oynar
  if (!o) return;
  if (o.ad === 'sonSans') {
    const b = yeniler.find(x => x.ad === 'atis');
    if (b) efektler(kok, g, api, [b]);
    if (o.oyuncu === ben) sonra(1350, () => { const y = kok.querySelector('.durum-yazi'); if (y) sahne.siraDegisti(y, { metin: 'Son Şans!', titresim: false }); });
    return;
  }
  if (o.ad === 'tur') {
    let isabet = false, benimIsabet = false;
    kok.querySelectorAll('.tur-paneli [data-deniz]').forEach(m => {
      const p = Number(m.dataset.deniz), kareler_ = new Map(g.denizler[p].atislar.filter(a => a.n === o.no && (p === ben || a.a === ben)).map(a => [a.h, a.i]));
      kareler_.forEach((i, h) => {
        const k = kareEl(m, h);
        if (k) (i ? sahne.patlama : sahne.suSicramasi)(k, { titresim: false });
        if (i && p === ben) benimIsabet = true; else if (i) isabet = true;
      });
    });
    if (benimIsabet) { alarm(kok); cal('alarm', { gec: 700 }); sars(kok, 10, 520); } else if (isabet) sars(kok, 6, 380);
    api.titret(benimIsabet || isabet ? T.isabet : T.iska);
    if (o.batti.length) sonra(650, () => {
      const m = kok.querySelector(`.tur-paneli [data-deniz="${o.batti[0]}"] .deniz`);
      if (m) sahne.damga(m, { metin: 'BATTI!', titresim: false });
      cal('batma');
      api.titret(T.batti);
      sars(kok, 11, 700);
    });
    return;
  }
  if (o.ad !== 'atis' && o.ad !== 'sonar') return;
  // Büyük denizde olay hangi denizdeyse efekt oradadır; küçük ekranda da aynı işlev çalışır.
  const buyukte = (yerel.goster === 'hedef') === (o.hedef !== ben);
  const deniz = kok.querySelector(buyukte ? '.deniz-cerceve .deniz' : '.kucuk-deniz .deniz');
  if (!deniz) return;
  if (o.ad === 'sonar') { sahne.sonar(deniz, { hucreler: sonarAlani(o.merkez, g.N).map(h => kareEl(deniz, h)), sayi: o.sayi, titresim: false }); api.titret(T.sonar); return; }
  const kare = kareEl(deniz, o.hucre);
  if (o.isabet && o.hedef === ben) { alarm(kok); cal('alarm', { gec: 700 }); }
  if (o.isabet) sars(kok, o.batan ? 12 : o.hedef === ben ? 10 : 7, o.batan ? 760 : 460);
  if (o.batan) {
    const b = g.denizler[o.hedef].batanlar.find(x => x.gemiId === o.batan);
    deniz.querySelectorAll('.gemi.batmis')[g.denizler[o.hedef].batanlar.indexOf(b)]?.classList.add('batiyor');
    sahne.batma(deniz, { hucreler: b.hucreler.map(h => kareEl(deniz, h)), metin: `${gemiAdi(g, o.batan).toLocaleUpperCase('tr')} BATTI!`, titresim: false });
    api.titret(T.batti);
  } else if (o.isabet) { sahne.patlama(kare, { izgara: deniz, titresim: false }); api.titret(T.isabet); }
  else { sahne.suSicramasi(kare, { titresim: false }); api.titret(T.iska); }
}

const modul = {
  id: 'amiral-batti', ad: 'Amiral Battı', emoji: '⚓', ozet: 'Zırhlı filonu gizle, düşman gemilerini bul ve batır.',
  nasil: n => 'Gemilerini yerleştir ve Hazırım de; yerlerini yalnız sen bilirsin. '
    + (n > 2 ? 'Her turda her rakibine bir atış seç, atışlar hep birlikte açılır. Bütün gemileri batan izleyici olur, ayakta kalan son filo kazanır.'
      : 'Sıran gelince bir kare seçip Ateş! de; isabet ettirirsen o sırada bir atış daha yaparsın. Sonar bir kez, 3x3 alanda kaç gemi karesi kaldığını söyler. Rakip filoyu önce batıran kazanır.'),
  uzaktan: 'tam', sahne: 'savas', sonBekle: 2600, veri: './veri/icerik-b.json', enAz: 2, enCok: 6, ayarlar: [],

  yeniMac(_, ctx) {
    const n = ctx.oyuncuSayisi, iki = n === 2, hepsi = ctx.veri.amiralBatti.gemiler;
    const dolu = x => Array(n).fill(x);
    return {
      kip: iki ? 'iki' : 'cok', N: iki ? 8 : n === 3 ? 7 : 6, asama: 'yerlestir', no: 0, baslayan: ctx.baslayan, sira: ctx.baslayan,
      gemiler: hepsi.filter(g => iki || g.uzunluk < 5).map(({ id, ad, uzunluk }) => ({ id, ad, uzunluk })),
      hazir: dolu(false), hal: dolu('ayakta'), uzak: dolu(false), gitti: dolu(false), kayip: dolu(false), kopuk: dolu(null),
      denizler: Array.from({ length: n }, () => ({ atislar: [], batanlar: [], sonarlar: [] })), isabet: dolu(0),
      ikinci: false, sonSans: false, sonar: dolu(ctx.veri.amiralBatti.sonarHakki), bekleyen: null,
      secimler: dolu(null), sorular: null, cevaplar: dolu(null), filolar: dolu(null), olayNo: 0, olaylar: [],
    };
  },

  hamle(d, p, h, ctx) {
    const { N } = d;
    if (h.tip === 'yerlestim' || h.tip === 'yerlesimiAc') {
      const hazir = h.tip === 'yerlestim';
      if (d.asama !== 'yerlestir' || d.hazir[p] === hazir) return null;
      d.hazir[p] = hazir;
      return yerlesimBak(d);
    }
    if (h.tip === 'filoKayip') {
      if (d.asama === 'filoAc') { d.kayip[p] = true; return acacaklar(d).length ? d : sonlandir(d); }
      if (!soruSende(d, p)) return null;
      d.kayip[p] = true;
      return d.kip === 'iki' ? gecersiz(d, 'kayip') : cekil(d, p, ctx);
    }
    if (h.tip === 'filoAc') {
      if (d.asama !== 'filoAc' || !acacaklar(d).includes(p)) return null;
      const harita = filoHaritasi(h.filo, d.gemiler, N);
      if (!harita) return gecersiz(d, 'uyusmuyor');
      d.filolar[p] = h.filo.map(({ gemiId, bas, yatay }) => ({ gemiId, bas, yatay }));
      if (!filoUyumlu(harita, d.denizler[p], N)) return gecersiz(d, 'uyusmuyor');
      return acacaklar(d).length ? d : sonlandir(d);
    }
    if (h.tip === 'cevap') {
      const soru = soruSende(d, p);
      if (!soru || h.no !== d.no) return null;
      const y = yanitDenetle(d, p, soru, h);
      if (!y) return null;
      if (d.kip === 'iki') return yanitGeldi(d, y, ctx);
      d.cevaplar[p] = y;
      return cevapBak(d, ctx);
    }
    if (d.kip === 'iki') {
      if (d.asama !== 'atis' || d.sira !== p) return null;
      const hedef = digeri(d, p);
      if (h.tip === 'ates' && tamsayi(h.hucre, 0, N * N - 1) && !acik(d.denizler[hedef]).has(h.hucre)) d.bekleyen = { atan: p, hedef, hucre: h.hucre };
      else if (h.tip === 'sonar' && merkezGecerli(h.merkez, N) && !d.ikinci && !d.sonSans && d.sonar[p] > 0) { d.sonar[p]--; d.bekleyen = { atan: p, hedef, merkez: h.merkez }; }
      else return null;
      d.asama = 'cevap';
      d.cevapBas = ctx.simdi;
      return d;
    }
    if (h.tip !== 'ates' || d.asama !== 'nisan' || !aktifMi(d, p) || d.secimler[p] || !Array.isArray(h.atislar)) return null;
    const zorunlu = zorunluHedefler(d, p), hedefler = h.atislar.map(x => (nesne(x) ? x.hedef : null));
    if (!zorunlu.length || new Set(hedefler).size !== hedefler.length || !zorunlu.every(x => hedefler.includes(x))) return null;
    if (!h.atislar.every(x => tamsayi(x?.hedef, 0, d.hal.length - 1) && x.hedef !== p && d.hal[x.hedef] === 'ayakta' && tamsayi(x.hucre, 0, N * N - 1) && !acik(d.denizler[x.hedef]).has(x.hucre))) return null;
    d.secimler[p] = h.atislar.map(({ hedef, hucre }) => ({ hedef, hucre }));
    return nisanBak(d, ctx);
  },

  zaman(d, ctx) {
    if (d.asama === 'filoAc') return ctx.gercekSaat >= d.acBitis ? sonlandir(d) : null;
    if (d.asama === 'cevap' && ctx.simdi - d.cevapBas > YANIT_SURESI) {
      if (d.kip === 'iki') return gecersiz(d, 'yanit');
      for (const p of yanitBeklenen(d)) { d.kayip[p] = true; cekil(d, p, ctx); if (d.asama !== 'cevap') break; }
      return d;
    }
    // Çok kişide kopan telefon 20 sn sonra beklenmez; tur onsuz işler, dönünce yeniden katılır.
    if (d.kip !== 'cok' || (d.asama !== 'nisan' && d.asama !== 'cevap')) return null;
    let degisti = false;
    for (const p of ayakta(d)) {
      if (!ctx.bagli[ctx.yoneten ?? 0] || ctx.bagli[p]) {
        if (d.kopuk[p] !== null) { d.kopuk[p] = null; degisti = true; }
        if (d.uzak[p] && ctx.bagli[p] && d.asama === 'nisan') { d.uzak[p] = false; degisti = true; }
      } else if (d.kopuk[p] === null) { d.kopuk[p] = ctx.gercekSaat; degisti = true; }
      else if (!d.uzak[p] && ctx.gercekSaat - d.kopuk[p] > UZAK_SURESI) { d.uzak[p] = true; degisti = true; }
    }
    if (!degisti) return null;
    return d.asama === 'nisan' ? nisanBak(d, ctx) : cevapBak(d, ctx);
  },

  ayril(d, p, ctx) {
    d.gitti[p] = true;
    if (d.asama === 'filoAc') return acacaklar(d).length ? d : sonlandir(d);
    if (d.asama === 'yerlestir' && secilen(d, x => !d.gitti[x]).length < 2) return null; // başlamamış maç sayılmaz
    if (d.hal[p] !== 'ayakta') return d;
    return cekil(d, p, ctx);
  },

  gorunum(d, p) {
    const nisanda = d.asama === 'nisan';
    return {
      kip: d.kip, N: d.N, asama: d.asama, no: d.no, gemiler: d.gemiler, hazir: d.hazir, hal: d.hal, uzak: d.uzak, gitti: d.gitti,
      adim: d.asama === 'yerlestir' ? 'yer' : d.asama === 'filoAc' || d.asama === 'bitti' ? d.asama : `${d.asama}${d.no}`,
      sira: d.sira, ikinci: d.ikinci, sonSans: d.sonSans, sonar: d.sonar, bekleyen: d.kip === 'iki' ? d.bekleyen : null,
      siraSende: d.kip === 'iki' ? (d.asama === 'atis' || d.asama === 'cevap') && d.sira === p
        : nisanda && aktifMi(d, p) && !d.secimler[p] && zorunluHedefler(d, p).length > 0,
      kilitli: d.secimler.map(Boolean), secimim: d.secimler[p], yanitBekleyen: d.kip === 'cok' && d.asama === 'cevap' ? yanitBeklenen(d) : [],
      soru: soruSende(d, p), filoIste: d.asama === 'filoAc' && acacaklar(d).includes(p),
      denizler: d.denizler, isabet: d.isabet, filolar: d.asama === 'bitti' ? d.filolar : null, neden: d.neden ?? null,
      olayNo: d.olayNo, olaylar: d.olaylar, bitti: d.bitti ?? null,
    };
  },

  ciz(kok, g, api) {
    saatleriSil();
    yerel.son = { kok, g, api };
    if (ucusta(g)) return;
    const yeniler = api.yeniOlaylar(g.olaylar);
    if (yeniler.some(o => o.ad === 'basla')) cal('duduk');
    // Son vuruş sonuç tablosundan önce görünsün.
    if (g.asama === 'bitti' && !g.neden && yeniler.some(o => o.ad === 'atis' || o.ad === 'tur')) yerel.sonBitis = performance.now() + 1900;
    const sonKalan = g.asama === 'bitti' ? (yerel.sonBitis ?? 0) - performance.now() : 0;
    if (sonKalan > 0) { sonra(sonKalan + 5, yenidenCiz); g = { ...g, asama: 'filoAc' }; }
    const icerik = g.asama === 'yerlestir' ? yerlesimCiz(g, api) : g.asama === 'bitti' ? sonCiz(g, api)
      : g.kip === 'iki' ? ikiCiz(g, api, yeniler) : cokCiz(g, api, yeniler);
    // Yeniden çizimde klavye odağı ve ekran okuyucu yeri kaybolmasın.
    const odak = kok.contains(document.activeElement) ? document.activeElement.dataset.h : undefined;
    kok.replaceChildren(...icerik.filter(Boolean));
    if (odak !== undefined) kareEl(kok.querySelector('.deniz-cerceve'), odak)?.focus({ preventScroll: true });
    if (g.asama !== 'bitti') efektler(kok, g, api, yeniler);
  },

  otomatik(g, api) {
    const is = g.filoIste ? 'ac' : g.soru ? `c${g.soru.no}` : null;
    if (!is || (yerel.yanit?.is === is && performance.now() - yerel.yanit.an < 3000)) return;
    yerel.yanit = { is, an: performance.now() };
    const filo = filom(g, api);
    if (!filo) api.hamle({ tip: 'filoKayip' });
    else if (g.filoIste) api.hamle({ tip: 'filoAc', filo });
    else api.hamle(yanitla(filoHaritasi(filo, g.gemiler, g.N), g.soru, g.denizler[api.ben], g.gemiler));
  },

  kapat() { saatleriSil(); yerel = {}; sahne.durHepsi(); },
};
export default modul;
