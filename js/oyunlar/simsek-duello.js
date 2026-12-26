// Şimşek Düello (2-6 oyuncu). Herkes aynı bulmacayı kendi telefonunda çözer; süre performance.now() tabanında o telefonda
// ölçülür, telefonların saatleri karşılaştırılmaz. Dereceler tur bitene kadar yalnız kurucuda durur, kimseye gösterilmez.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, tamsayi, sec } from '../cekirdek/ortak.js';
import * as sahne from '../cekirdek/sahne.js';

const SAYIM_ADIM = 700, YENIDEN_SURESI = 60000, SONUC_SURESI = 15000, EN_COK_UZATMA = 3;
const nesne = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const sayi = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b;

// ---- "Farklıyı Bul" çizimleri ----
// Emoji her telefonda başka çizilir ve zorluğu değiştirirdi; bu çiftler kodla çizildiği için herkeste aynıdır.
const ayna = x => `<g transform="matrix(-1 0 0 1 48 0)">${x}</g>`;
const yildiz = (n, r, ic) => Array.from({ length: n * 2 }, (_, i) => {
  const a = i * Math.PI / n - Math.PI / 2, u = i % 2 ? ic : r;
  return `${(24 + Math.cos(a) * u).toFixed(1)},${(24 + Math.sin(a) * u).toFixed(1)}`;
}).join(' ');
const kolu = '<path d="M24 24V4M24 11l-6-5M24 11l6-5"/>';
const karTanesi = don => `<g fill="none" stroke="#1f6fc4" stroke-width="3.6" stroke-linecap="round" transform="rotate(${don} 24 24)">${[0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a} 24 24)">${kolu}</g>`).join('')}</g>`;
const cam = susu => `<path fill="#7a4a25" d="M20 38h8v7h-8z"/><path fill="#1d8a4e" d="M24 3l10 13h-5l9 11h-6l10 12H6l10-12h-6l9-11h-5z"/>${susu ? '<path fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" d="M18.5 14.5l9 3M15 25l16 4M12 35l23 2"/>' : ''}<path fill="#ffc93c" d="M24 1l2 4 4 .5-3 3 .8 4L24 10.5l-3.8 2 .8-4-3-3 4-.5z"/>`;
const kardan = sapka => `<g fill="#fff" stroke="#42599c" stroke-width="2"><circle cx="24" cy="35" r="11"/><circle cx="24" cy="19" r="8"/></g><path fill="#f07b22" d="M24 19l9 2-9 2z"/><circle cx="21" cy="17" r="1.5" fill="#14224d"/><circle cx="27" cy="17" r="1.5" fill="#14224d"/>${sapka}`;
const hediye = fiyonk => `<path fill="#d9303b" d="M7 23h34v22H7z"/><path fill="#a81d29" d="M5 17h38v8H5z"/><path fill="#ffc93c" d="M21 17h6v28h-6z"/>${fiyonk}`;
const can = '<path fill="#d98e04" d="M24 5c10 0 12 9 12 17 0 7 2 9 5 12H7c3-3 5-5 5-12 0-8 2-17 12-17z"/><circle cx="33" cy="39" r="5.5" fill="#8a4b08"/>';
const baston = '<g fill="none" stroke-width="8"><path stroke="#d9303b" stroke-linecap="round" d="M31 43V16a9 9 0 0 0-18 0v3"/><path stroke="#fff" stroke-dasharray="5 7" d="M31 40V16a9 9 0 0 0-18 0v3"/></g>';
const mum = ust => `<path fill="#c43d8c" d="M16 21h16v23H16z"/><path fill="#fff" opacity=".6" d="M16 27l16-5v5l-16 5zM16 37l16-5v5l-16 5z"/><path stroke="#14224d" stroke-width="2" d="M24 21v-4"/>${ust}`;
const sus = serit => `<path fill="#8a6b1f" d="M20 3h8v7h-8z"/><circle cx="24" cy="27" r="18" fill="#7a3fc0"/><path fill="#ffd45c" d="${serit}"/>`;
const eldiven = '<path fill="#1f8f8a" d="M14 34V15a9 9 0 0 1 18 0v6l5-4c5-3 9 3 5 7l-9 10z"/><path fill="#fff" stroke="#1f8f8a" stroke-width="2" d="M12 34h22v9H12z"/>';
const corap = '<path fill="#d9303b" d="M13 11h15v16l11 6c6 4 3 12-4 12h-9c-9 0-13-5-13-12z"/><path fill="#fff" stroke="#a81d29" stroke-width="2" d="M11 4h19v9H11z"/>';
const ay = '<path fill="#3b4fb5" d="M31 5a20 20 0 1 0 0 38 21 21 0 0 1 0-38z"/>';
const ev = '<path fill="#8a4b2c" d="M32 6h6v14h-6z"/><path fill="#b8562f" d="M10 23h28v21H10z"/><path fill="#42599c" d="M24 6l20 19H4z"/><path fill="#ffd45c" d="M19 30h10v14H19z"/>';
const fincan = '<path fill="none" stroke="#1d8a4e" stroke-width="5" d="M31 22h5a6 6 0 0 1 0 13h-5"/><path fill="#1d8a4e" d="M8 17h24v20q0 6-6 6H14q-6 0-6-6z"/><path stroke="#42599c" stroke-width="3" stroke-linecap="round" d="M15 12V6M25 12V6"/>';
export const CIFTLER = [
  [cam(true), cam(false)],
  [kardan('<path fill="#14224d" d="M13 10h22v4H13zM17 1h14v10H17z"/>'), kardan('<path fill="#d9303b" d="M15 14c0-8 4-11 9-11s9 3 9 11z"/><circle cx="24" cy="4" r="3.5" fill="#1d8a4e"/>')],
  [hediye('<path fill="none" stroke="#d98e04" stroke-width="4" d="M24 17C10 17 9 5 15 5s9 12 9 12 3-12 9-12 5 12-9 12z"/>'), hediye('<path fill="none" stroke="#d98e04" stroke-width="4" stroke-linecap="round" d="M24 16L12 5M24 16L36 5"/>')],
  [can, ayna(can)],
  [karTanesi(0), karTanesi(30)],
  [baston, ayna(baston)],
  [mum('<path fill="#f07b22" d="M24 2c7 8 6 15 0 15s-7-7 0-15z"/>'), mum('<path fill="none" stroke="#7b86a8" stroke-width="3" stroke-linecap="round" d="M24 14c-6-4 5-6 0-11"/>')],
  [`<polygon fill="#d98e04" points="${yildiz(5, 22, 9)}"/>`, `<polygon fill="#d98e04" points="${yildiz(6, 22, 11)}"/>`],
  [sus('M8 19h32v5H8zM8 30h32v5H8z'), sus('M16 11h5v32h-5zM27 11h5v32h-5z')],
  [eldiven, ayna(eldiven)],
  [corap, ayna(corap)],
  [ay, ayna(ay)],
  [ev, ayna(ev)],
  [fincan, ayna(fincan)],
];
function ciftCiz(cift, hangi) {
  const b = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true">${CIFTLER[cift][hangi]}</svg>`, 'image/svg+xml');
  return document.importNode(b.documentElement, true);
}

// ---- Saf kurallar ----
export function planYap(turler, turSayisi, ctx) {
  const ek = ctx.karistir([...turler]).slice(0, turSayisi - turler.length);
  for (;;) {
    const l = ctx.karistir([...turler, ...ek]);
    if (l.every((t, i) => !i || t !== l[i - 1])) return l;
  }
}

export function bulmacaUret(t, { sonTur, kullanilan = [] }, ctx) {
  const arasi = (a, b) => a + Math.floor(ctx.rastgele() * (b - a + 1));
  if (t.id === 'havaiFisek') return { beklemeMs: arasi(...t.beklemeMs) };
  if (t.id === 'farkliyiBul') {
    return { tablolar: ctx.karistir([...CIFTLER.keys()]).slice(0, t.tabloSayisi)
      .map(cift => ({ cift, farkli: arasi(0, 1), yer: arasi(0, t.simgeSayisi - 1) })) };
  }
  if (t.id === 'sirala') {
    for (;;) {
      const dizilim = ctx.karistir([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      if (dizilim.some((x, i) => x !== i + 1)) return { dizilim };
    }
  }
  if (t.id === 'isikSirasi') {
    for (;;) {
      const dizi = [];
      while (dizi.length < (sonTur ? t.sonTurUzunlugu : t.uzunluk)) { const x = arasi(0, t.isikSayisi - 1); if (x !== dizi.at(-1)) dizi.push(x); }
      if (new Set(dizi).size >= 3) return { dizi };
    }
  }
  const kalan = t.hedefSaniye.filter(x => !kullanilan.includes(x * 1000));
  return { hedefMs: sec(kalan.length ? kalan : t.hedefSaniye, ctx) * 1000 };
}

// Telefonun yolladığı derece; sınır dışındaysa null.
export function dereceDenetle(t, veri, h) {
  if (!nesne(h)) return null;
  const { gecerli, neden, puanMs, dogruAdim = 0, ceza = 0 } = h;
  if (typeof gecerli !== 'boolean' || ![null, 'erken', 'sure', 'yanlis'].includes(neden)) return null;
  if (t.id === 'isikSirasi') {
    if (!tamsayi(dogruAdim, 0, veri.dizi.length) || gecerli !== dogruAdim > 0 || (neden === null) !== (dogruAdim === veri.dizi.length) || neden === 'erken') return null;
    return !gecerli ? { gecerli, neden, puanMs: 0, dogruAdim, ceza: 0 } : sayi(puanMs, 0, t.sinirMs) ? { gecerli, neden, puanMs, dogruAdim, ceza: 0 } : null;
  }
  if (!gecerli) return neden === 'sure' || (neden === 'erken' && t.id === 'havaiFisek') ? { gecerli, neden, puanMs: 0, dogruAdim: 0, ceza: 0 } : null;
  if (neden !== null) return null;
  const tamam = t.id === 'havaiFisek' ? sayi(puanMs, t.enAzTepkiMs, t.sinirMs)
    : t.id === 'tamZamaninda' ? sayi(puanMs, 0, Math.max(t.hedefSonrasiSinirMs, veri.hedefMs))
      : tamsayi(ceza, 0, 100000) && ceza % t.yanlisCezaMs === 0 && sayi(puanMs - ceza, 0, t.sinirMs);
  return tamam ? { gecerli, neden, puanMs, dogruAdim: 0, ceza: t.yanlisCezaMs ? ceza : 0 } : null;
}

// Eşit sayılan koltukların grupları, en iyiden kötüye. Pay, komşuya değil grubun en iyisine göre ölçülür.
export function grupla(dereceler, beraberlikMs) {
  const l = dereceler.flatMap((x, p) => (x?.gecerli ? [{ p, ...x }] : [])).sort((a, b) => b.dogruAdim - a.dogruAdim || a.puanMs - b.puanMs);
  const gruplar = [];
  let bas = null;
  for (const x of l) {
    if (bas && x.dogruAdim === bas.dogruAdim && x.puanMs - bas.puanMs <= beraberlikMs + 1e-6) gruplar.at(-1).push(x.p);
    else { bas = x; gruplar.push([x.p]); }
  }
  return gruplar;
}
export function turPuanlari(gruplar, n, kat) {
  const tablo = n === 2 ? [1, 0] : n === 3 ? [2, 1, 0] : [3, 2, 1, 0, 0, 0], puan = Array(n).fill(0);
  let sira = 0;
  for (const gr of gruplar) { gr.forEach(p => { puan[p] = tablo[sira] * kat; }); sira += gr.length; }
  return puan;
}

// ---- Kurucudaki akış ----
// Yalnız kurucuda işleyen geçen süre; uyuyup uyanan telefonda sıçramaz. Yenilemede baştan sayar, zararsızdır.
let olcer = { adim: null, gecen: 0, son: 0 };
const adimi = d => `${d.turNo}:${d.uzatma}:${d.deneme}:${d.asama}`;
const kalanlar = d => d.puan.flatMap((_, p) => (d.cekildi[p] ? [] : [p]));
const katilanlar = d => (d.uzatmada ?? d.puan.map((_, p) => p)).filter(p => !d.cekildi[p]);
const turu = (d, ctx) => ctx.veri.simsekDuello.turler.find(t => t.id === (d.uzatma ? 'havaiFisek' : d.plan[d.turNo - 1]));
const bos = (d, x) => d.puan.map(() => x);
const gecersizDerece = neden => ({ gecerli: false, neden, puanMs: 0, dogruAdim: 0, ceza: 0 });

function hazirliga(d, yarida = false) {
  d.asama = 'hazirlik'; d.yarida = yarida; d.bulmaca = null; d.yenidenAcik = false;
  d.hazir = bos(d, false); d.derece = bos(d, null);
  return d;
}
function yeniTur(d) { d.deneme = 1; d.ara = bos(d, 0); return hazirliga(d); }
function yinele(d) { d.deneme++; return hazirliga(d, true); }
function bitir(d, kazananlar) { d.asama = 'bitti'; d.bulmaca = null; d.bitti = { kazananlar, puanlar: [...d.puan] }; return d; }

function hazirlikBak(d, ctx) {
  const l = katilanlar(d), n = d.puan.length, beklenen = n === 2 ? l : l.filter(p => ctx.bagli[p]);
  if (beklenen.length < 2 || !beklenen.every(p => d.hazir[p])) return null;
  const t = turu(d, ctx);
  d.bulmaca = { tur: t.id, veri: bulmacaUret(t, { sonTur: !d.uzatma && d.turNo === d.plan.length, kullanilan: d.hedefler }, ctx) };
  if (d.bulmaca.veri.hedefMs) d.hedefler.push(d.bulmaca.veri.hedefMs);
  d.asama = 'oyna';
  for (const p of l) if (!beklenen.includes(p)) d.derece[p] = gecersizDerece('kopuk');
  return d;
}

function dereceBak(d, ctx) {
  const l = katilanlar(d);
  if (!l.every(p => d.derece[p])) return d;
  const t = turu(d, ctx), v = ctx.veri.simsekDuello, son = !d.uzatma && d.turNo === d.plan.length;
  const gruplar = grupla(d.derece, t.beraberlikMs), puanlar = d.uzatma ? bos(d, 0) : turPuanlari(gruplar, d.puan.length, son ? v.sonTurPuani : 1);
  puanlar.forEach((x, p) => { d.puan[p] += x; });
  d.turlar.push({ turNo: d.turNo, uzatma: d.uzatma, tur: t.id, veri: d.bulmaca.veri.dizi ? { adim: d.bulmaca.veri.dizi.length } : null, derece: d.derece, gruplar, puanlar });
  if (d.uzatma && gruplar.length) d.uzatmada = gruplar[0];
  d.asama = 'sonuc';
  d.hazir = bos(d, false);
  olayEkle(d, 'sonuc', { ilk: gruplar[0] ?? [] });
  return d;
}

function lider(d) {
  const l = d.uzatma ? katilanlar(d) : kalanlar(d), enCok = Math.max(...l.map(p => d.puan[p]));
  return d.uzatma ? l : l.filter(p => d.puan[p] === enCok);
}
function ilerle(d) {
  if (!d.uzatma && d.turNo < d.plan.length) { d.turNo++; return yeniTur(d); }
  const l = lider(d);
  if (l.length === 1 || d.uzatma >= EN_COK_UZATMA) return bitir(d, l);
  d.uzatma++;
  d.uzatmada = l;
  return yeniTur(d);
}
const sonucHazir = (d, ctx) => kalanlar(d).filter(p => ctx.bagli[p]).every(p => d.hazir[p]) && d.hazir.some(Boolean);

function araVer(d, p, ctx) {
  if (d.puan.length === 2 && d.ara[p]++ === 0) return yinele(d);
  d.derece[p] = gecersizDerece('ara');
  return dereceBak(d, ctx);
}
function turSiniri(t, veri) {
  const ek = t.id === 'havaiFisek' ? veri.beklemeMs + t.sinirMs : t.id === 'isikSirasi' ? veri.dizi.length * (t.yanikMs + t.araMs) + 600 + t.sinirMs
    : t.id === 'tamZamaninda' ? veri.hedefMs + t.hedefSonrasiSinirMs : t.sinirMs;
  return 3 * SAYIM_ADIM + ek;
}

// ---- Ölçüm (yalnız bu telefon) ----
let yerel = {};
const yenidenCiz = () => { const s = yerel.son; if (s) modul.ciz(s.kok, s.g, s.api); };
const kayitAl = (api, adim) => { const k = yerel.kayit ?? api.ozel.al('olcum'); return k?.adim === adim ? k : null; };
const kayitKoy = (api, k) => { yerel.kayit = k; api.ozel.koy('olcum', k); };
const sn = (ms, h = 2) => (ms / 1000).toFixed(h).replace('.', ',') + ' sn';
const AMPULLER = [['⭐', 'altın'], ['❄️', 'mavi'], ['🔔', 'turuncu'], ['🎁', 'kırmızı'], ['🎄', 'yeşil']];

function olayAni(o) {
  const simdi = performance.now();
  return o.timeStamp > 0 && o.timeStamp <= simdi + 1 && simdi - o.timeStamp < 1000 ? o.timeStamp : simdi;
}

function olcumBirak() {
  const o = yerel.olcum;
  if (!o) return;
  yerel.olcum = null;
  o.canli = false;
  o.saatler.forEach(clearTimeout);
  document.removeEventListener('visibilitychange', o.gorunurluk);
  o.el.remove();
  sahne.olcumBitir();
}

function olcumKur(kok, g, api) {
  const o = { adim: g.adim, canli: true, basladi: false, saatler: [], el: e('div', { sinif: 'sd-olcum', 'data-sahne': g.tur.id }) };
  const sonra = (ms, is) => { const s = setTimeout(() => { if (o.canli) is(); }, ms); o.saatler.push(s); return s; };
  // Uyaran ekrana gerçekten çizildikten sonraki kare anı.
  const cizilince = is => requestAnimationFrame(() => requestAnimationFrame(t => { if (o.canli) is(t); }));
  const kapa = kayit => { kayitKoy(api, { adim: o.adim, ...kayit }); olcumBirak(); yenidenCiz(); yolla(); };
  const bitti = (neden, puanMs = 0, ek = {}) => {
    if (o.canli) kapa({ derece: { gecerli: ek.dogruAdim !== undefined ? ek.dogruAdim > 0 : neden === null, neden, puanMs: Math.max(0, puanMs), dogruAdim: 0, ceza: 0, ...ek } });
  };
  const basla = () => {
    o.el.replaceChildren();
    sahne.durHepsi();
    sahne.olcumBasla();
    o.basladi = true;
    kayitKoy(api, { adim: o.adim });                  // yenilenirse "yarıda kaldı" bilinsin
    OYNAT[g.bulmaca.tur]({ alan: o.el, t: g.tur, veri: g.bulmaca.veri, sonra, cizilince, bitti });
  };
  const say = () => {
    o.el.replaceChildren(e('p', { sinif: 'sd-yonerge', metin: g.tur.yonerge }), e('div', { sinif: 'sd-sayim' }));
    sahne.geriSayim(o.el.lastChild, { adimMs: SAYIM_ADIM, titresim: false });
    sonra(3 * SAYIM_ADIM, basla);
  };
  o.gorunurluk = () => {
    if (!o.canli) return;
    if (o.basladi) { if (document.hidden) kapa({ ara: true }); return; }
    o.saatler.forEach(clearTimeout);                  // sayım sırasında çıkıldıysa dönünce baştan sayılır
    if (!document.hidden) say();
  };
  document.addEventListener('visibilitychange', o.gorunurluk);
  o.el.addEventListener('contextmenu', x => x.preventDefault());
  yerel.olcum = o;
  kok.replaceChildren(o.el);
  if (!document.hidden) say();
}

const dokun = (el, is) => el.addEventListener('pointerdown', o => { if (o.isPrimary) { o.preventDefault(); is(olayAni(o)); } });
function yanlisGoster(el, sonra, ceza) {
  el.classList.remove('sd-yanlis');
  void el.offsetWidth;
  el.classList.add('sd-yanlis');
  if (ceza) { const c = e('span', { sinif: 'sd-ceza', metin: '+1 sn' }); el.append(c); sonra(600, () => c.remove()); }
}
const gosterge = (yazi, ek = '') => e('p', { sinif: `sd-gosterge ${ek}`, metin: yazi });

const OYNAT = {
  havaiFisek({ alan, t, veri, sonra, cizilince, bitti }) {
    let patladi = false, bas = null;
    alan.append(e('div', { sinif: 'sd-gok' }, e('span', { sinif: 'sd-fisek', 'aria-hidden': 'true' }), e('strong', { sinif: 'sd-buyuk', metin: 'Bekle…' })));
    dokun(alan, an => {
      if (!patladi || bas === null || an - bas < t.enAzTepkiMs) return bitti('erken');
      if (an - bas > t.sinirMs) return bitti('sure');
      bitti(null, an - bas);
    });
    sonra(veri.beklemeMs, () => {
      patladi = true;
      alan.classList.add('sd-patladi');
      alan.querySelector('.sd-buyuk').textContent = 'DOKUN!';
      cizilince(an => { bas = an; sonra(t.sinirMs, () => bitti('sure')); });
    });
  },

  farkliyiBul({ alan, t, veri, sonra, cizilince, bitti }) {
    let no = 0, bas = null, ceza = 0;
    const tablo = () => {
      const { cift, farkli, yer } = veri.tablolar[no], kap = e('div', { sinif: 'sd-tablo sd-dort' });
      for (let i = 0; i < t.simgeSayisi; i++) {
        const k = e('button', { type: 'button', sinif: 'sd-kare', 'aria-label': `${i + 1}. simge` }, ciftCiz(cift, i === yer ? farkli : 1 - farkli));
        dokun(k, an => {
          if (bas === null) return;
          if (an - bas > t.sinirMs) return bitti('sure');
          if (i !== yer) { ceza += t.yanlisCezaMs; yanlisGoster(k, sonra, true); return; }
          if (++no === veri.tablolar.length) bitti(null, an - bas + ceza, { ceza }); else tablo();
        });
        kap.append(k);
      }
      alan.replaceChildren(gosterge(`Farklı olanı bul · ${no + 1} / ${veri.tablolar.length}`), kap);
    };
    tablo();
    cizilince(an => { bas = an; sonra(t.sinirMs, () => bitti('sure')); });
  },

  sirala({ alan, t, veri, sonra, cizilince, bitti }) {
    let sirada = 1, bas = null, ceza = 0;
    const kap = e('div', { sinif: 'sd-tablo sd-uc' });
    for (const x of veri.dizilim) {
      const k = e('button', { type: 'button', sinif: 'sd-kare sd-sayi' }, e('span', { metin: x }));
      dokun(k, an => {
        if (bas === null || x < sirada) return;
        if (an - bas > t.sinirMs) return bitti('sure');
        if (x !== sirada) { ceza += t.yanlisCezaMs; yanlisGoster(k, sonra, true); return; }
        k.classList.add('sd-sonmus');
        if (++sirada > 9) bitti(null, an - bas + ceza, { ceza });
      });
      kap.append(k);
    }
    alan.append(gosterge('1’den 9’a sırayla dokun'), kap);
    cizilince(an => { bas = an; sonra(t.sinirMs, () => bitti('sure')); });
  },

  isikSirasi({ alan, t, veri, sonra, cizilince, bitti }) {
    let dogru = 0, son = 0, bas = null;
    const yazi = gosterge('İzle…', 'sd-iri'), kap = e('div', { sinif: 'sd-isiklar' });
    const isik = AMPULLER.slice(0, t.isikSayisi).map(([simge, renk], i) => {
      const k = e('button', { type: 'button', sinif: `sd-isik sd-isik-${i}`, 'aria-label': renk }, e('span', { metin: simge }));
      dokun(k, an => {
        if (bas === null) return;
        if (an - bas > t.sinirMs) return bitti(...zamanDoldu());
        if (veri.dizi[dogru] !== i) return bitti('yanlis', son, { dogruAdim: dogru });
        son = an - bas;
        k.classList.add('sd-yanik');
        sonra(120, () => k.classList.remove('sd-yanik'));
        yazi.textContent = `Sıra sende! ${dogru + 1} / ${veri.dizi.length}`;
        if (++dogru === veri.dizi.length) bitti(null, son, { dogruAdim: dogru });
      });
      kap.append(k);
      return k;
    });
    const zamanDoldu = () => ['sure', son, { dogruAdim: dogru }];
    alan.append(yazi, kap);
    const goster = n => {
      if (n === veri.dizi.length) {
        yazi.textContent = `Sıra sende! 0 / ${veri.dizi.length}`;
        alan.classList.add('sd-acik');
        cizilince(an => { bas = an; sonra(t.sinirMs, () => bitti(...zamanDoldu())); });
        return;
      }
      isik[veri.dizi[n]].classList.add('sd-yanik');
      sonra(t.yanikMs, () => { isik[veri.dizi[n]].classList.remove('sd-yanik'); sonra(t.araMs, () => goster(n + 1)); });
    };
    sonra(600, () => goster(0));
  },

  tamZamaninda({ alan, t, veri, sonra, cizilince, bitti }) {
    let bas = null;
    const sayac = e('strong', { sinif: 'sd-buyuk sd-sayac', metin: '0,0' }), dur = e('button', { type: 'button', sinif: 'sd-dur', metin: 'Dur' });
    dur.classList.add('sd-kapali');
    alan.append(gosterge(`Hedef: tam ${veri.hedefMs / 1000} saniye`, 'sd-iri'), sayac, dur);
    dokun(dur, an => { if (bas !== null && an - bas >= t.gorunenMs) bitti(null, Math.abs(an - bas - veri.hedefMs)); });
    cizilince(an => {
      bas = an;
      const yaz = () => {
        const gecen = performance.now() - bas;
        if (!alan.isConnected) return;
        if (gecen >= t.gorunenMs) { sayac.textContent = '?'; dur.classList.remove('sd-kapali'); return; }
        sayac.textContent = (Math.max(0, gecen) / 1000).toFixed(1).replace('.', ',');
        sonra(50, yaz);
      };
      yaz();
      sonra(veri.hedefMs + t.hedefSonrasiSinirMs, () => bitti('sure'));
    });
  },
};

// Kayıtlı dereceyi kurucuya iletir; onay gelene kadar her görünümde yeniden denenir.
function yolla() {
  const { g, api } = yerel.oto ?? {};
  if (!g || yerel.son?.g.adim !== g.adim || g.asama !== 'oyna' || !g.bulmaca || yerel.olcum) return;
  const k = kayitAl(api, g.adim);
  if (!k || (yerel.giden?.adim === g.adim && performance.now() - yerel.giden.an < 3000)) return;
  yerel.giden = { adim: g.adim, an: performance.now() };
  api.hamle(k.derece ? { tip: 'derece', derece: k.derece } : { tip: 'ara' });
}

// ---- Ekranlar ----
const NEDEN = { erken: 'Erken dokundu!', sure: 'Süre doldu', ara: 'Yarıda bıraktı', kopuk: 'Bağlantısı koptu', yanlis: 'Yanlış ışık' };
const NEDEN_BEN = { ...NEDEN, erken: 'Erken dokundun!', ara: 'Yarıda kaldı', kopuk: 'Bağlantın koptu' };
function dereceYaz(x, tur, adimSayisi, ben) {
  if (!x) return 'Oynamadı';
  if (!x.gecerli) return (ben ? NEDEN_BEN : NEDEN)[x.neden] ?? 'Geçersiz';
  if (tur === 'isikSirasi') return `${x.dogruAdim}/${adimSayisi} · ${sn(x.puanMs)}`;
  if (tur === 'tamZamaninda') return `${sn(x.puanMs)} ${ben ? 'şaştın' : 'şaştı'}`;
  return sn(x.puanMs, tur === 'havaiFisek' ? 3 : 2) + (x.ceza ? ` (+${x.ceza / 1000} ceza)` : '');
}
const adlar_ = (l, api) => l.map(p => (p === api.ben ? 'sen' : api.adlar[p])).join(', ');

// Tur ampulleri: kazandığın tur yanar, sıradaki tur çerçevelidir.
function ampuller(g, api) {
  const normal = g.turlar.filter(x => !x.uzatma);
  const l = Array.from({ length: g.turSayisi }, (_, i) => {
    const t = normal[i], bende = t?.gruplar[0]?.includes(api.ben);
    return e('i', { sinif: `sd-ampul sd-renk-${i % 5} ${bende ? 'yanik' : t ? 'sonuk' : ''} ${!g.uzatma && i + 1 === g.turNo && !t ? 'simdi' : ''}` });
  });
  return e('div', { sinif: 'sd-dizi', role: 'img', 'aria-label': `Kazandığın turlar: ${normal.filter(x => x.gruplar[0]?.includes(api.ben)).length} / ${normal.length}` }, l);
}
function puanTablosu(g, api) {
  const sira = api.adlar.map((ad, p) => ({ ad, p })).sort((a, b) => g.puan[b.p] - g.puan[a.p] || a.p - b.p);
  return e('div', { sinif: `sd-puanlar ${sira.length === 2 ? 'sd-iki' : ''}` }, sira.map(({ ad, p }) => e('span', { sinif: `sd-puan ${p === api.ben ? 'ben' : ''} ${g.cekildi[p] ? 'soluk' : ''}` },
    e('b', { metin: p === api.ben ? 'Sen' : ad }), e('strong', { metin: g.puan[p] }))));
}

// Basınca düğme hemen kalkar; aynı tur için ikinci hamle kuyruğa girmez.
const hazirMi = (g, api) => g.hazir[api.ben] || yerel.hazirAdim === g.adim;
function hazirDe(api) {
  const { adim } = yerel.son.g;
  if (yerel.hazirAdim !== adim && api.hamle({ tip: 'hazir' }) !== false) { yerel.hazirAdim = adim; yenidenCiz(); }
}

function hazirlikCiz(g, api) {
  const oynar = g.katilan.includes(api.ben), bekle = g.katilan.filter(p => !g.hazir[p] && p !== api.ben);
  return [ampuller(g, api),
    e('div', { sinif: 'kart sd-tur-kart sd-tabela' },
      e('span', { sinif: 'sd-tur-no', metin: g.uzatma ? `Uzatma ${g.uzatma}` : `Tur ${g.turNo} / ${g.turSayisi}` }),
      neon(g.tur.id, 'sd-tur-simge'), e('h2', { sinif: 'baslik', metin: g.tur.ad }),
      e('p', { sinif: 'orta', metin: g.tur.yonerge }),
      g.uzatma ? e('p', { sinif: 'orta', metin: 'Eşitlik! Bu dokunuş kazananı belirler.' }) : g.turNo === g.turSayisi ? e('p', { sinif: 'rozet sd-son', metin: api.oyuncuSayisi === 2 ? `SON TUR: ${g.sonTurPuani} PUAN` : 'SON TUR: PUANLAR İKİ KATI' }) : null,
      g.yarida ? e('p', { sinif: 'uyari orta', metin: 'Tur yarıda kaldı, yeni bulmacayla yeniden oynanıyor.' }) : null),
    puanTablosu(g, api),
    !oynar ? e('p', { sinif: 'orta', metin: `Uzatmayı oynayanlar: ${adlar_(g.katilan, api)}` })
      : hazirMi(g, api) ? e('p', { sinif: 'orta soluk nabiz', role: 'status', metin: bekle.length ? `${adlar_(bekle, api)} hazırlanıyor…` : 'Başlıyor…' })
        : dugme('Hazırım', () => hazirDe(api), 'dugme-ana genis sd-hazir')];
}

function bekleCiz(g, api) {
  const kayit = kayitAl(api, g.adim), derece = g.derecem ?? kayit?.derece, oynar = g.katilan.includes(api.ben);
  const biten = g.katilan.filter(p => g.bitirdi[p]).length, kalan = g.katilan.filter(p => !g.bitirdi[p] && p !== api.ben);
  return [ampuller(g, api), e('div', { sinif: 'kart sd-tur-kart' },
    neon(g.tur.id, 'sd-tur-simge'),
    e('h2', { sinif: 'baslik', metin: !oynar ? 'Uzatma oynanıyor' : derece ? 'Bitti!' : 'Tur yarıda kaldı' }),
    derece ? e('p', { sinif: 'sd-derecem', metin: dereceYaz(derece, g.tur.id, g.adimSayisi, true) }) : null,
    e('p', { sinif: 'orta soluk', role: 'status', metin: api.oyuncuSayisi === 2 ? (kalan.length ? `${api.adlar[kalan[0]]} bekleniyor…` : 'Sonuç geliyor…') : `${biten} / ${g.katilan.length} tamamladı` })),
  g.yenidenOlur ? dugme('Turu Yeniden Oyna', () => api.hamle({ tip: 'yenidenOyna' }), 'genis') : null];
}

function sonucCiz(g, api) {
  const { ben, adlar } = api, son = g.turlar.at(-1), ilk = son.gruplar[0] ?? [], n = adlar.length, sirali = son.gruplar.flat();
  const hepsi = [...sirali, ...g.katilanOnce.filter(p => !sirali.includes(p))], enIyi = son.derece[ilk[0]], pay = son.puanlar[ben];
  const baslik = !ilk.length ? 'Bu tur kimseye puan yok' : ilk.includes(ben) ? (ilk.length > 1 ? (n === 2 ? 'Berabere!' : 'Birinciliği paylaştın!') : g.uzatma ? 'Uzatmayı kazandın!' : 'Turu kazandın!')
    : ilk.length > 1 ? `Birinciliği paylaştılar: ${adlar_(ilk, api)}` : `${adlar[ilk[0]]} kazandı`;
  let sira = 0;
  const no = new Map(son.gruplar.flatMap(gr => { const s = sira + 1; sira += gr.length; return gr.map(p => [p, s]); }));
  const satir = p => {
    const x = son.derece[p], cubuk = e('i', { sinif: 'sd-cubuk' });
    const oran = !x?.gecerli ? 0 : son.tur === 'isikSirasi' ? x.dogruAdim / son.veri.adim : Math.min(1, (enIyi.puanMs + 50) / (x.puanMs + 50));
    cubuk.style.width = `${Math.round(oran * 100)}%`;
    return e('li', { sinif: `${ilk.includes(p) ? 'ilk' : ''} ${p === ben ? 'ben' : ''}`, 'data-p': p }, cubuk,
      e('span', { sinif: 'sd-no', metin: ilk.includes(p) ? '⚡' : no.get(p) ?? '–' }), e('b', { metin: p === ben ? 'Sen' : adlar[p] }),
      e('span', { sinif: 'sd-derece', metin: dereceYaz(x, son.tur, son.veri?.adim, p === ben) }), g.uzatma ? null : e('strong', { sinif: 'sd-arti', metin: `+${son.puanlar[p]}` }));
  };
  const bekleyen = adlar.filter((_, p) => !g.cekildi[p] && !g.hazir[p] && p !== ben);
  return [ampuller(g, api), e('h2', { sinif: 'baslik orta', role: 'status', metin: baslik + (pay && ilk.includes(ben) ? ` +${pay}` : '') }),
    e('p', { sinif: 'sd-tur-adi' }, neon(son.tur, 'sd-kucuk-simge'), g.tur.ad), e('ol', { sinif: 'sd-sonuc' }, hepsi.map(satir)), puanTablosu(g, api),
    hazirMi(g, api) ? e('p', { sinif: 'orta soluk nabiz', metin: bekleyen.length ? `${bekleyen.join(', ')} bekleniyor…` : 'Devam ediliyor…' })
      : dugme(g.sonMu ? 'Sonucu Gör' : g.turNo === g.turSayisi ? 'Devam' : 'Sonraki Tur', () => hazirDe(api), 'dugme-ana genis')];
}

function bittiCiz(g, api) {
  const { adlar, ben } = api;
  let hizli = null;
  for (const t of g.turlar) if (t.tur === 'havaiFisek') t.derece.forEach((x, p) => { if (x?.gecerli && (!hizli || x.puanMs < hizli.ms)) hizli = { p, ms: x.puanMs }; });
  return [ampuller(g, api), hizli ? e('p', { sinif: 'kart orta', metin: `⚡ En hızlı dokunuş: ${hizli.p === ben ? 'Sen' : adlar[hizli.p]}, ${sn(hizli.ms, 3)}` }) : null,
    e('ul', { sinif: 'sd-ozet' }, g.turlar.map(t => e('li', {}, e('span', { metin: t.uzatma ? `U${t.uzatma}` : t.turNo }), e('span', { sinif: 'sd-tur-adi' }, neon(t.tur, 'sd-kucuk-simge'), g.turAdlari[t.tur]),
      e('b', { metin: t.gruplar[0] ? t.gruplar[0].map(p => (p === ben ? 'Sen' : adlar[p])).join(', ') : 'Kimse' }))))];
}
const NEON = { havaiFisek: 'fisek', farkliyiBul: 'bul', sirala: 'sirala', isikSirasi: 'isik', tamZamaninda: 'saat' };
const neon = (tur, sinif) => e('img', { sinif, src: `./gorsel/neon-${NEON[tur]}.svg`, alt: '', draggable: 'false' });
// Sahnenin sabit parçaları: ışık huzmeleri ve perspektif zemin. Ölçüm sırasında ekranda değildir.
const dekor = () => e('div', { sinif: 'sd-dekor', 'aria-hidden': 'true' }, e('i', { sinif: 'sd-huzme' }), e('i', { sinif: 'sd-huzme sd-sag' }), e('i', { sinif: 'sd-zemin' }));

const modul = {
  id: 'simsek-duello', ad: 'Şimşek Düello', emoji: '⚡', ozet: 'Yedi hızlı turda refleksini ve dikkatini yarıştır.',
  nasil: n => 'Yedi kısa tur oynanır: havai fişeğe dokunma, farklıyı bulma, sayı sıralama, ışık dizisi ve tam zamanında durma. '
    + 'Herkes aynı bulmacayı kendi telefonunda çözer; süreyi telefonun ölçer, internet hızın sonucu etkilemez. '
    + (n > 2 ? `Her turda ilk sıradakiler puan alır (${n === 3 ? '2-1' : '3-2-1'}), son tur iki katıdır. Tur sürerken uygulamadan çıkan o turda puan alamaz.`
      : 'Turu kazanan 1 puan alır, son tur 2 puandır. Çok yakın dereceler berabere sayılır. Eşit biterse havai fişek uzatması oynanır.'),
  uzaktan: 'tam', veri: './veri/icerik-b.json', enAz: 2, enCok: 6, ayarlar: [],

  yeniMac(_, ctx) {
    const v = ctx.veri.simsekDuello, dolu = x => Array(ctx.oyuncuSayisi).fill(x);
    olcer = { adim: null, gecen: 0, son: 0 };
    return yeniTur({ plan: planYap(v.turler.map(t => t.id), v.turSayisi, ctx), turNo: 1, uzatma: 0, uzatmada: null, deneme: 1, hedefler: [],
      puan: dolu(0), cekildi: dolu(false), turlar: [], olayNo: 0, olaylar: [] });
  },

  hamle(d, p, h, ctx) {
    if (d.cekildi[p] || d.asama === 'bitti') return null;
    if (h.tip === 'hazir') {
      if (d.hazir[p] || (d.asama !== 'sonuc' && (d.asama !== 'hazirlik' || !katilanlar(d).includes(p)))) return null;
      d.hazir[p] = true;
      if (d.asama === 'hazirlik') return hazirlikBak(d, ctx) ?? d;
      return sonucHazir(d, ctx) ? ilerle(d) : d;
    }
    if (d.asama !== 'oyna' || !katilanlar(d).includes(p)) return null;
    if (h.tip === 'yenidenOyna') return d.yenidenAcik && d.derece[p] ? yinele(d) : null;
    if (d.derece[p]) return null;
    if (h.tip === 'ara') return araVer(d, p, ctx);
    if (h.tip !== 'derece') return null;
    const x = dereceDenetle(turu(d, ctx), d.bulmaca.veri, h.derece);
    if (!x) return araVer(d, p, ctx);
    d.derece[p] = x;
    return dereceBak(d, ctx);
  },

  zaman(d, ctx) {
    const adim = adimi(d), simdi = ctx.gercekSaat;
    if (olcer.adim !== adim) olcer = { adim, gecen: 0, son: simdi };
    olcer.gecen += Math.max(0, Math.min(2000, simdi - olcer.son));
    olcer.son = simdi;
    if (d.asama === 'hazirlik') return d.puan.length > 2 ? hazirlikBak(d, ctx) : null;
    if (d.asama === 'sonuc') return olcer.gecen > SONUC_SURESI || sonucHazir(d, ctx) ? ilerle(d) : null;
    if (d.asama !== 'oyna') return null;
    if (d.puan.length === 2) {
      if (d.yenidenAcik || olcer.gecen < YENIDEN_SURESI || !d.derece.some(Boolean)) return null;
      d.yenidenAcik = true;
      return d;
    }
    // Kopan ya da yanıtsız kalan telefon turu kilitlemez; geç gelen derecesi yok sayılır.
    const sinir = turSiniri(turu(d, ctx), d.bulmaca.veri), eksik = katilanlar(d).filter(p => !d.derece[p] && olcer.gecen > sinir + (ctx.bagli[p] ? 20000 : 5000));
    if (!eksik.length) return null;
    eksik.forEach(p => { d.derece[p] = gecersizDerece('kopuk'); });
    return dereceBak(d, ctx);
  },

  ayril(d, p, ctx) {
    if (d.asama === 'bitti') return d;
    d.cekildi[p] = true;
    const l = kalanlar(d);
    if (l.length < 2) return d.turlar.length ? bitir(d, l) : null;  // hiç tur bitmediyse maç sayılmaz
    if (d.uzatma && katilanlar(d).length < 2) return bitir(d, katilanlar(d));
    if (d.asama === 'hazirlik') return hazirlikBak(d, ctx) ?? d;
    if (d.asama === 'oyna') return dereceBak(d, ctx);
    return sonucHazir(d, ctx) ? ilerle(d) : d;
  },

  gorunum(d, p, ctx) {
    const v = ctx.veri.simsekDuello, t = turu(d, ctx), katilan = katilanlar(d), oyna = d.asama === 'oyna', acik = d.asama === 'sonuc' || d.asama === 'bitti';
    return {
      asama: d.asama, adim: adimi(d), turNo: d.turNo, turSayisi: d.plan.length, sonTurPuani: v.sonTurPuani, uzatma: d.uzatma, yarida: !!d.yarida,
      tur: t, turAdlari: acik ? Object.fromEntries(v.turler.map(x => [x.id, x.ad])) : null, hazir: d.hazir, puan: d.puan, cekildi: d.cekildi,
      katilan, katilanOnce: acik ? d.turlar.at(-1)?.derece.flatMap((x, i) => (x ? [i] : [])) ?? [] : [],
      bitirdi: d.derece.map(Boolean), derecem: oyna ? d.derece[p] : null, adimSayisi: oyna ? d.bulmaca.veri.dizi?.length ?? 0 : 0,
      bulmaca: oyna && katilan.includes(p) && !d.derece[p] ? d.bulmaca : null, yenidenOlur: !!d.yenidenAcik && !!d.derece[p],
      sonMu: d.asama === 'sonuc' && (d.uzatma > 0 || d.turNo === d.plan.length) && (lider(d).length === 1 || d.uzatma >= EN_COK_UZATMA),
      turlar: d.turlar, siraSende: d.asama === 'hazirlik' && katilan.includes(p) && !d.hazir[p] && katilan.every(q => q === p || d.hazir[q]),
      olayNo: d.olayNo, olaylar: d.olaylar, bitti: d.bitti ?? null,
    };
  },

  ciz(kok, g, api) {
    yerel.son = { kok, g, api };
    const olculecek = g.asama === 'oyna' && g.bulmaca && !kayitAl(api, g.adim);
    if (yerel.olcum && (yerel.olcum.adim !== g.adim || !g.bulmaca)) olcumBirak();
    if (yerel.olcum) return;                          // ölçüm sürerken ekrana dokunulmaz
    if (olculecek) { olcumKur(kok, g, api); return; }
    const yeniler = api.yeniOlaylar(g.olaylar);
    const l = g.asama === 'hazirlik' ? hazirlikCiz(g, api) : g.asama === 'oyna' ? bekleCiz(g, api) : g.asama === 'sonuc' ? sonucCiz(g, api) : bittiCiz(g, api);
    kok.dataset.sahne = g.asama === 'bitti' ? 'final' : (g.asama === 'sonuc' ? g.turlar.at(-1).tur : g.tur.id);
    if (yerel.yanan !== g.adim && g.asama === 'hazirlik') { yerel.yanan = g.adim; kok.classList.add('sd-yaniyor'); setTimeout(() => kok.classList.remove('sd-yaniyor'), 1200); }
    kok.replaceChildren(dekor(), ...l.filter(Boolean));
    const o = g.asama === 'sonuc' && yeniler.find(x => x.ad === 'sonuc');
    if (!o) return;
    kok.querySelector('.sd-sonuc')?.classList.add('sd-yeni');
    const satir = kok.querySelector('.sd-sonuc li.ilk'), bende = o.ilk.includes(api.ben), T = sahne.TITRESIM;
    if (satir) sahne.simsek(satir, { titresim: false });
    api.titret(bende ? T.dogru : T.iska);
  },

  otomatik(g, api) { yerel.oto = { g, api }; yolla(); },

  kapat() { olcumBirak(); yerel = {}; sahne.olcumBitir(); sahne.durHepsi(); },
};
export default modul;
