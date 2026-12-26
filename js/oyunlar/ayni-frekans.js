// Aynı Frekans: ipucu veren gizli hedefi tek ipucuyla anlatır, ötekiler ibreyi çevirir. 2 kişi ortak, 3-6 kişi bireysel.
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';
import {
  anlik, beklenen, bekleyenler, bekleyisKart, bekleyisSahne, damga, dizi, dugme, durtDugme, durtuldu, enCoklar, etkinler, girsin, hamleDugme, havuzdan,
  hazirDugme, hazirKoy, hazirSil, hazirTamam, imzala, kalabalik, kopya, kucukSayac, kucukSayacDur, kucukSayacYeri, kullanildi, norm, oge, olayEkle,
  pul, rekorBak, rekorYaz, seritKoy, seritYeri, tazele, tekKalan, temizMetin, TITRE, unvanBul, yaziForm, yaziyorGoster
} from './ortak-anlatma.js';
import { botMu } from './anlatma-yazili.js';

const AYAR = {
  el: { 2: 8, 3: 6, 4: 8, 5: 5, 6: 6 }, bekleyisMs: 2000, denemeMs: 30000, ipucuMs: 75000, kapanisMs: 30000, bosMs: 90000,
  bantlar: [[18, 2], [10, 3], [4, 4]] // [uzaklık, puan], genişten dara
};
const SIK = ['kötü', 'harika', 'işi', 'değil', 'çok', 'tam', 'iyi', 'güzel', 'yapılır', 'sürer', 'yeri'].map(norm);
const YORUM = { 4: 'Tam isabet!', 3: 'Çok yakın!', 2: 'Fena değil', 0: 'Frekans kaydı' };

// ---------------------------------------------------------------- kurallar

export const puanla = (ibre, hedef) => AYAR.bantlar.reduce((p, [u, x]) => (Math.abs(ibre - hedef) <= u ? x : p), 0);

// İpucu uygunsa null, değilse gösterilecek neden.
export function ipucuDenetle(ham, sol, sag) {
  const metin = temizMetin(ham, 2, 40);
  if (!metin) return 'İpucu 2-40 karakter olmalı.';
  if (/\p{N}/u.test(metin)) return 'Sayı kullanamazsın.';
  const kelimeler = metin.split(/[^\p{L}\p{M}]+/u).map(norm).filter(Boolean);
  if (!kelimeler.length) return 'Bir kelime yaz.';
  if (kelimeler.some((k) => k.startsWith(norm('yüzde')))) return 'Yüzde kullanamazsın.';
  const uclar = `${sol} ${sag}`.split(/[^\p{L}\p{M}]+/u).map(norm).filter((k) => k.length >= 3);
  if (kelimeler.some((k) => uclar.some((u) => k === u || (!SIK.includes(u) && k.startsWith(u))))) return 'Uçtaki kelimeyi kullanamazsın.';
  return null;
}

const olcekBul = (ctx, id) => ctx.veri.ayniFrekans.olcekler.find((x) => x.id === id);

function olcekSec(d, ctx) {
  const idler = ctx.veri.ayniFrekans.olcekler.map((x) => x.id);
  d.olcek = havuzdan(ctx, 'olcek', idler, d.gorulen)[0];
  d.gorulen.push(d.olcek);
  kullanildi(ctx, 'olcek', idler, d.olcek);
}

function elAc(d, ctx) {
  const n = d.aktif.length;
  let hedef;
  do hedef = 5 + Math.floor(ctx.rastgele() * 91); while (d.hedef !== null && Math.abs(hedef - d.hedef) < 10);
  Object.assign(d, { asama: 'IPUCU', hedef, degisti: false, ipucu: null, ibre: dizi(n, null), elPuan: dizi(n, null), ilk: null, an: ctx.simdi, adim: d.adim + 1 });
  olcekSec(d, ctx);
  hazirSil(d);
  olayEkle(d, 'yeniEl', { o: d.eller[d.no] });
}

function sonraki(d, ctx) {
  d.no += 1;
  if (d.no < d.eller.length) elAc(d, ctx); else sonucKur(d, ctx);
}

function sonucKur(d, ctx) {
  const l = etkinler(d);
  const yuzde = d.kilitSay ? Math.round(100 * d.toplam / (4 * d.kilitSay)) : 0;
  d.asama = 'SONUC';
  d.adim += 1;
  d.sonuc = { yuzde, unvan: unvanBul(ctx.veri.ayniFrekans.unvanlar, yuzde, 'enAzYuzde'), rekor: null };
  if (kalabalik(d)) d.bitti = l.length < 2 ? tekKalan(d, d.puan.slice()) : { kazananlar: enCoklar(d.puan, l), puanlar: d.puan.slice() };
  else {
    if (l.length === 2) d.sonuc.rekor = rekorBak(ctx, 'puan', d.toplam);
    d.bitti = { kazananlar: [], puanlar: d.puan.slice(), ortak: true, ortakPuan: d.toplam };
  }
  olayEkle(d, 'sonuc', { rekor: !!(d.sonuc.rekor && d.sonuc.rekor.yeni) });
}

const veren = (d) => d.eller[d.no];

// Puan yalnız burada, bir kez yazılır.
function acilis(d) {
  const v = veren(d);
  const l = etkinler(d).filter((o) => o !== v && d.ibre[o] !== null);
  const p = l.map((o) => puanla(d.ibre[o], d.hedef));
  const top = p.reduce((a, b) => a + b, 0);
  l.forEach((o, i) => { d.elPuan[o] = p[i]; });
  // İpucu veren, kilitleyenlerin ortalamasını alır; iki kişide puan zaten ortaktır.
  if (kalabalik(d) && l.length) d.elPuan[v] = Math.floor(top / l.length + 0.5);
  d.puan = d.puan.map((x, o) => x + (d.elPuan[o] || 0));
  d.toplam += top;
  d.kilitSay += l.length;
  d.gecmis.push({ olcek: d.olcek, ipucu: d.ipucu, hedef: d.hedef, puan: l.length ? Math.round(top / l.length * 10) / 10 : 0 });
  d.asama = 'ACILIS';
  d.adim += 1;
  hazirSil(d);
  olayEkle(d, 'acilis', {});
}

function hepsiKilitli(d, ctx) {
  const l = beklenen(d, ctx).filter((o) => o !== veren(d));
  return d.ilk !== null && l.every((o) => d.ibre[o] !== null);
}

function bitisi(d) {
  if (d.asama === 'BEKLEYIS') return d.an + AYAR.bekleyisMs;
  if (!kalabalik(d)) return null;
  return { DENEME: d.an + AYAR.denemeMs, IPUCU: d.an + AYAR.ipucuMs, TAHMIN: d.ilk === null ? d.an + AYAR.bosMs : d.ilk + AYAR.kapanisMs }[d.asama] ?? null;
}

function ilerlet(d, ctx) {
  const doldu = bitisi(d) !== null && ctx.simdi >= bitisi(d);
  switch (d.asama) {
    case 'DENEME':
      if (!doldu && !hazirTamam(d, ctx)) return false;
      if (ctx.hafiza) ctx.hafiza.koy('denendi', true);
      sonraki(d, ctx);
      return true;
    case 'IPUCU':
      if (!doldu) return false;
      olayEkle(d, 'elGecti', { o: veren(d) });
      sonraki(d, ctx);
      return true;
    case 'TAHMIN':
      if (!doldu && !hepsiKilitli(d, ctx)) return false;
      if (d.ilk === null) { olayEkle(d, 'elGecti', { o: null }); sonraki(d, ctx); return true; }
      Object.assign(d, { asama: 'BEKLEYIS', an: ctx.simdi, adim: d.adim + 1 });
      return true;
    case 'BEKLEYIS':
      if (!doldu) return false;
      acilis(d);
      return true;
    case 'ACILIS':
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
    if ((d.asama !== 'DENEME' && d.asama !== 'ACILIS') || !hazirKoy(d, o, h, ctx)) return null;
    ilerlet(d, ctx);
    return d;
  }
  const v = d.asama === 'DENEME' ? null : veren(d);
  switch (`${d.asama}:${h.tip}`) {
    case 'IPUCU:olcekDegistir':
      if (o !== v || d.degisti) return null;
      d.degisti = true;
      olcekSec(d, ctx);
      d.adim += 1;
      olayEkle(d, 'olcekDegisti', {});
      return d;
    case 'IPUCU:ipucuGonder': {
      const s = olcekBul(ctx, d.olcek);
      if (o !== v || ipucuDenetle(h.metin, s.sol, s.sag) !== null) return null;
      Object.assign(d, { ipucu: temizMetin(h.metin, 2, 40), asama: 'TAHMIN', an: ctx.simdi, adim: d.adim + 1 });
      olayEkle(d, 'ipucu', { o });
      return d;
    }
    case 'TAHMIN:ibreKilitle':
      if (o === v || d.ibre[o] !== null || !Number.isInteger(h.deger) || h.deger < 0 || h.deger > 100) return null;
      d.ibre[o] = h.deger;
      d.ilk ??= ctx.simdi;
      olayEkle(d, 'kilit', { o });
      ilerlet(d, ctx);
      return d;
    default:
      return null;
  }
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
  d.hazir[o] = false;
  if (etkinler(d).length < 2) { sonucKur(d, ctx); return d; }
  const oynaniyor = ['IPUCU', 'TAHMIN', 'BEKLEYIS'].includes(d.asama);
  const verendi = oynaniyor && veren(d) === o;
  d.eller = d.eller.filter((x, i) => i <= d.no || x !== o);
  if (verendi) { olayEkle(d, 'elGecti', { o }); sonraki(d, ctx); return d; }
  if (oynaniyor) {
    d.ibre[o] = null;
    if (d.ibre.every((x) => x === null)) { d.ilk = null; if (d.asama === 'TAHMIN') d.an = ctx.simdi; }
  }
  ilerlet(d, ctx);
  return d;
}

function gorunum(d, o, ctx) {
  const deneme = d.asama === 'DENEME';
  const sonda = d.asama === 'SONUC';
  const acik = d.asama === 'ACILIS';
  const v = deneme || sonda ? null : veren(d);
  const g = {
    adim: d.adim, asama: d.asama, aktif: d.aktif, no: d.no, toplamEl: d.eller.length, veren: v, puan: d.puan, toplam: d.toplam,
    hazir: d.hazir, kilit: d.ibre.map((x) => x !== null), siraSende: (d.asama === 'IPUCU' && v === o) || (d.asama === 'TAHMIN' && v !== o && d.ibre[o] === null),
    olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti
  };
  if (deneme) {
    // Deneme elinde gizli bilgi yoktur: herkes hedefi görür.
    const { sol, sag, hedef, ornekIpucu } = ctx.veri.ayniFrekans.deneme;
    Object.assign(g, { olcek: { sol, sag }, hedef, ipucu: ornekIpucu });
  } else if (!sonda) {
    const { sol, sag } = olcekBul(ctx, d.olcek);
    g.olcek = { sol, sag };
    g.ipucu = d.ipucu;
    // Hedefi açılışa kadar yalnız ipucu veren görür; kilitli ibreler de yalnız sahibine ve verene gider.
    if (acik || o === v) g.hedef = d.hedef;
    g.ibre = d.ibre.map((x, i) => (acik || i === o || o === v ? x : null));
    if (d.asama === 'IPUCU' && o === v) g.degisebilir = !d.degisti;
    if (acik) g.elPuan = d.elPuan;
  } else {
    g.sonuc = d.sonuc;
    g.gecmis = d.gecmis.map((x) => ({ ...x, olcek: olcekBul(ctx, x.olcek) }));
  }
  if (bitisi(d) !== null) g.kalanMs = Math.max(0, bitisi(d) - ctx.simdi);
  return g;
}

// ---------------------------------------------------------------- kadran

const [CX, CY, R] = [160, 162, 140];
const RENK = ['#ffcf5c', '#ff8a8f', '#6fdca4', '#8fc1ff', '#cfa5ff', '#ffa65c'];

function cizim(ad, ozellik, ...cocuk) {
  const x = document.createElementNS('http://www.w3.org/2000/svg', ad);
  for (const [k, v] of Object.entries(ozellik)) x.setAttribute(k, v);
  x.append(...cocuk);
  return x;
}
const nokta = (deger, r) => { const a = Math.PI + deger / 100 * Math.PI; return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; };
const dilim = (a, b, r = R) => { const [x1, y1] = nokta(Math.max(0, a), r); const [x2, y2] = nokta(Math.min(100, b), r); return `M${CX} ${CY}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z`; };
const ibreKoy = (el, deger) => { const [x, y] = nokta(deger, R - 8); el.setAttribute('x2', x); el.setAttribute('y2', y); };

// Radyonun beş lambası: yalnız hedefi zaten gören ekranda yakınlığa göre yanar. Tahmincide hedefe dair hiçbir iz taşımaz.
const lambaSay = (uzak) => [4, 10, 18, 30, 45].filter((x) => uzak <= x).length;
function lambaYak(kap, deger, hedef) {
  const n = typeof hedef === 'number' && typeof deger === 'number' ? lambaSay(Math.abs(deger - hedef)) : 0;
  kap?.querySelectorAll('.af-lambalar i').forEach((x, i) => x.classList.toggle('yanik', i < n));
}

// s: { hedef, ibre (tek ibre), ibreler: [{o, deger}], oynar(deger) }
function kadran(g, api, s) {
  const k = cizim('svg', { viewBox: '0 0 320 182', class: 'af-kadran' }, cizim('path', { d: dilim(0, 100), class: 'af-zemin' }));
  if (typeof s.hedef === 'number') {
    AYAR.bantlar.forEach(([u, p]) => k.append(cizim('path', { d: dilim(s.hedef - u, s.hedef + u), class: `af-bant${p}` })));
    const [x, y] = nokta(s.hedef, R - 16);
    k.append(cizim('text', { x, y: y + 5, class: 'af-dort' }, '4'));
  } else {
    // Radyo skalası her elde aynıdır; hedefe dair iz taşımaz.
    const yay = (r) => { const [x1, y1] = nokta(3, r); const [x2, y2] = nokta(97, r); return cizim('path', { d: `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}`, class: 'af-yay' }); };
    k.append(cizim('path', { d: dilim(0, 100), class: 'af-kar' }), yay(100), yay(66), ...dizi(6, (i) => { const [x, y] = nokta(8 + i * 16.8, 118); return cizim('text', { x, y: y + 4, class: 'af-sayi' }, String(88 + i * 4)); }),
      ...dizi(41, (i) => { const [x1, y1] = nokta(i * 2.5, R - 2); const [x2, y2] = nokta(i * 2.5, R - (i % 4 ? 7 : 12)); return cizim('line', { x1, y1, x2, y2, class: 'af-kil' }); }));
  }
  for (let i = 0; i <= 10; i++) {
    const [x1, y1] = nokta(i * 10, R);
    const [x2, y2] = nokta(i * 10, R + (i % 5 ? 6 : 11));
    k.append(cizim('line', { x1, y1, x2, y2, class: 'af-cizgi' }));
  }
  const cizgi = (sinif, deger, renk) => { const l = cizim('line', { x1: CX, y1: CY, class: sinif }); if (renk) l.setAttribute('stroke', renk); ibreKoy(l, deger); k.append(l); return l; };
  // Her ibrenin yuvarlağı ayrı halkada: aynı değerde bile üst üste binmez.
  (s.ibreler || []).slice().sort((a, b) => a.deger - b.deger).forEach(({ o, deger }, i, l) => {
    cizgi('af-ibre-ince', deger, RENK[o]);
    const [cx, cy] = nokta(deger, l.length > 1 ? R - 6 - i * 25 : R - 10);
    k.append(cizim('g', { class: 'af-pul' }, cizim('circle', { cx, cy, r: 12, fill: RENK[o] }), cizim('text', { x: cx, y: cy + 5 }, Array.from(api.adlar[o])[0].toLocaleUpperCase('tr'))));
  });
  if (typeof s.ibre === 'number') k.ibreEl = cizgi('af-ibre', s.ibre);
  k.append(cizim('circle', { cx: CX, cy: CY, r: 15, class: 'af-gobek' }), cizim('circle', { cx: CX - 4, cy: CY - 5, r: 4, class: 'af-parlak' }), cizim('path', { d: 'M52 96A122 122 0 0 1 150 40Q88 62 66 116Z', class: 'af-cam-isik' }));
  if (s.oynar) surukle(k, g, s);
  else { k.setAttribute('role', 'img'); k.setAttribute('aria-label', `${g.olcek.sol} ile ${g.olcek.sag} arası kadran`); }
  const kap = oge('div', `af-kap ${typeof s.hedef === 'number' ? '' : 'af-arar'}`, oge('div', 'af-cam', k), oge('div', 'af-lambalar', ...dizi(5, () => oge('i', ''))),
    oge('div', 'af-uclar', oge('span', '', `◀ ${g.olcek.sol}`), oge('span', '', `${g.olcek.sag} ▶`)), oge('div', 'af-izgara'));
  if (g.asama !== 'ACILIS') lambaYak(kap, s.ibre, s.hedef);
  return kap;
}

function surukle(k, g, s) {
  k.classList.add('af-oynar');
  k.setAttribute('role', 'slider');
  k.setAttribute('tabindex', '0');
  k.setAttribute('aria-valuemin', '0');
  k.setAttribute('aria-valuemax', '100');
  k.setAttribute('aria-valuenow', s.ibre);
  k.setAttribute('aria-label', `${g.olcek.sol} ile ${g.olcek.sag} arasında ibre`);
  const oku = (e) => {
    const r = k.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 320 - CX;
    const y = CY - (e.clientY - r.top) / r.height * 182;
    // Merkeze çok yakın dokunuş yönsüzdür; ufkun altı en yakın uca gider.
    if (Math.hypot(x, y) < 12) return;
    s.oynar(y <= 0 ? (x < 0 ? 0 : 100) : (1 - Math.atan2(y, x) / Math.PI) * 100);
  };
  let basili = false;
  k.addEventListener('pointerdown', (e) => { basili = true; try { k.setPointerCapture(e.pointerId); } catch { /* yakalanamazsa da sürer */ } oku(e); });
  k.addEventListener('pointermove', (e) => { if (basili) oku(e); });
  for (const t of ['pointerup', 'pointercancel']) k.addEventListener(t, () => { basili = false; ibreKoy(k.ibreEl, yerel.deger); });
  k.addEventListener('keydown', (e) => {
    const y = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (y) { e.preventDefault(); s.oynar(yerel.deger + y); }
  });
}

// ---------------------------------------------------------------- ekran

const BOS = () => ({ adim: null, deger: 50, dokundu: false, hata: '' });
let yerel = BOS();
let canli = { adim: null, n: -1, hedef: 50, simdi: 50 }; // 2 kişide karşının canlı ibresi
let kare = 0;
let sira = Date.now(); // sayfa yenilense de büyüyerek sürer; yoksa karşı taraf yeni konumları eski sanıp atar
let sonYol = 0;
let yolSaati = 0;
let sonTik = 0;
let acSaati = 0;
let lambaSaati = 0;

// Sürüklerken ekran yeniden kurulmaz; yalnız ibre ve düğme tazelenir.
function oynat(kap, g, api, deger) {
  const ham = Math.min(100, Math.max(0, deger));
  const y = Math.round(ham);
  // İbre parmağı kesirli izler; değer tam sayıdır ve parmak kalkınca ibre ona oturur.
  ibreKoy(kap.querySelector('.af-oynar').ibreEl, ham);
  if (typeof g.hedef === 'number') lambaYak(kap, ham, g.hedef); // yalnız deneme eli: orada hedef herkese açık
  if (yerel.dokundu && y === yerel.deger) return;
  const an = performance.now();
  if (Math.floor(y / 10) !== Math.floor(yerel.deger / 10) && an - sonTik > 200) { sonTik = an; cal('tik', { guc: 0.6 }); api.titret(TITRE.dokun); }
  yerel.deger = y;
  yerel.dokundu = true;
  const k = kap.querySelector('.af-oynar');
  k.setAttribute('aria-valuenow', y);
  const b = kap.querySelector('.af-kilit');
  if (b) b.disabled = false;
  const not = kap.querySelector('.af-deneme-puan');
  if (not) { const p = puanla(y, g.hedef); not.textContent = p ? `${YORUM[p]} ${p} puan` : 'Buraya puan yok'; }
  if (g.asama === 'TAHMIN') yolla(g, api);
}

// İki kişide tek alıcı ipucu verendir, konum gider. Kalabalıkta yalnız "oynatıyor" bilgisi gider.
function yolla(g, api) {
  const cok = g.aktif.length > 2;
  const ara = cok ? 900 : 130;
  if (yolSaati) return;
  yolSaati = setTimeout(() => {
    yolSaati = 0;
    if (yerel.adim !== g.adim) return;
    sonYol = performance.now();
    anlik(api, cok ? { t: 'ibre-oynuyor' } : { t: 'ibre', d: yerel.deger, n: ++sira });
  }, Math.max(0, ara - (performance.now() - sonYol)));
}

function canliKare(kok, hedef) {
  cancelAnimationFrame(kare);
  const adim = () => {
    const k = kok.querySelector('.af-canli .af-kadran');
    if (!k || !k.ibreEl) return;
    const fark = canli.hedef - canli.simdi;
    canli.simdi = Math.abs(fark) < 0.3 ? canli.hedef : canli.simdi + fark * 0.25;
    ibreKoy(k.ibreEl, canli.simdi);
    lambaYak(kok, canli.simdi, hedef);
    if (canli.simdi !== canli.hedef) kare = requestAnimationFrame(adim);
  };
  kare = requestAnimationFrame(adim);
}

function ustCiz(g, api) {
  const no = oge('div', 'af-no', oge('b', '', `El ${g.no + 1}/${g.toplamEl}`), g.aktif.length > 2 ? kucukSayacYeri() : null);
  if (g.aktif.length > 2) return [seritYeri(), no];
  return [oge('div', 'oy-ust', no, oge('div', 'oy-kutu', oge('small', '', 'Ortak puan'), oge('span', 'af-toplam', g.toplam)))];
}

const ipucuKart = (g, api) => oge('div', 'oy-kart af-ipucu', oge('div', 'oy-not', g.veren === null ? 'Örnek ipucu' : g.veren === api.ben ? 'Senin ipucun:' : `${api.adlar[g.veren]} dedi ki:`), oge('div', 'oy-hedef', g.ipucu));

function ayarDugmeleri(kap, g, api) {
  const d = (yazi, ad, fark) => { const b = dugme(yazi, 'af-ince', () => oynat(kap, g, api, yerel.deger + fark)); b.setAttribute('aria-label', ad); return b; };
  return [d('−', 'İbreyi sola al', -1), d('+', 'İbreyi sağa al', 1)];
}

function denemeCiz(kap, g, api) {
  kap.append(oge('div', 'oy-baslik oy-iri', 'Deneme: ibreyi çevir'), ipucuKart(g, api));
  if (g.hazir[api.ben]) kap.append(kadran(g, api, { hedef: g.hedef, ibre: yerel.deger }));
  else {
    const [eksi, arti] = ayarDugmeleri(kap, g, api);
    kap.append(kadran(g, api, { hedef: g.hedef, ibre: yerel.deger, oynar: (v) => oynat(kap, g, api, v) }),
      oge('div', 'af-ayar', eksi, oge('div', 'oy-baslik af-deneme-puan', 'Renkli yere yaklaş'), arti));
  }
  kap.append(oge('div', 'oy-not', 'Gerçek elde hedefi yalnız ipucu veren görür. Bu el sayılmaz.'), g.aktif.length > 2 ? kucukSayacYeri() : '', hazirDugme(api, g, 'Anladım, başlayalım'));
}

function ipucuCiz(kap, g, api) {
  kap.append(...ustCiz(g, api));
  if (g.veren !== api.ben) {
    kap.append(oge('div', 'oy-baslik', `${api.adlar[g.veren]} ipucu düşünüyor…`), kadran(g, api, {}), oge('div', 'oy-bekle', 'İpucu gelince ibreyi sen çevireceksin.'), durtDugme(api, g.aktif.length > 2 ? 40000 : 60000));
    return;
  }
  const hata = oge('div', 'uyari oy-not af-hata', yerel.hata);
  // Karşıda bot varsa yazılan kelimeyi tanıyıp tanımadığı söylenir; kelimenin yeri söylenmez.
  const botNot = api.adlar.some((ad, o) => o !== api.ben && g.aktif[o] && botMu(ad)) ? oge('div', 'oy-not', '🤖 Bot bilinen kelimeleri anlar: tek ve yalın bir kelime yaz.') : null;
  if (botNot) {
    Promise.all([import('./botlar/ayni-frekans.js'), fetch('./veri/icerik-a.json').then((y) => y.json())]).then(([m, veri]) => {
      // Yerleri değil, yalnız bildiği kelimelerden birkaçı gösterilir.
      const l = m.kelimeleri(veri, g.olcek);
      const ornek = l.filter((_, i) => i % 2 === g.no % 2).map((x) => x.soz).join(', ');
      botNot.textContent = `🤖 Tanıdıklarımdan bazıları: ${ornek}`;
      kap.addEventListener('input', (e) => {
        const metin = e.target.value.trim();
        if (metin.length > 1) botNot.textContent = m.yeri(veri, g.olcek, metin) === null ? '🤖 Bu ölçekte bu kelimeyi tanımıyorum, kafadan atarım.' : '🤖 Bunu tanıyorum ✔';
      });
    }).catch(() => {});
  }
  kap.append(oge('div', 'oy-baslik', 'Hedefi yalnız sen görüyorsun'), kadran(g, api, { hedef: g.hedef }), oge('div', 'oy-baslik', 'Kırmızı yeri anlatan bir ipucu yaz'),
    yaziForm(api, {
      yer: 'İpucun ne?', enCok: 40, enAz: 2, ad: 'ipucu', yazi: 'Gönder',
      hamle: (metin) => {
        yerel.hata = ipucuDenetle(metin, g.olcek.sol, g.olcek.sag) || '';
        hata.textContent = yerel.hata;
        if (yerel.hata) { api.efekt.salla(hata); return null; }
        return { tip: 'ipucuGonder', metin };
      },
      ek: g.degisebilir ? hamleDugme(api, 'Başka ölçek (1)', '', { tip: 'olcekDegistir' }) : null
    }), hata, botNot ?? '', oge('div', 'oy-not', 'Sayı, uçtaki kelimeler ve “tam ortası” gibi yer tarifleri yasak.'));
}

function tahminCiz(kap, g, api) {
  kap.append(...ustCiz(g, api), ipucuKart(g, api));
  const kalan = bekleyenler({ aktif: g.aktif.map((a, o) => a && o !== g.veren) }, api, g.kilit);
  if (g.veren === api.ben) {
    const cok = g.aktif.length > 2;
    const k = kadran(g, api, { hedef: g.hedef, ibre: cok ? undefined : canli.simdi, ibreler: cok ? g.ibre.flatMap((x, o) => (x === null ? [] : [{ o, deger: x }])) : [] });
    if (!cok) { k.classList.add('af-canli'); canli.gercek = g.hedef; }
    kap.append(k, oge('div', 'oy-baslik', 'Sus, belli etme! 🤐'), oge('div', 'oy-bekle', cok ? kalan : `${api.adlar[1 - api.ben]} ibreyi çeviriyor…`));
    if (!cok) kap.append(durtDugme(api, 60000));
    return;
  }
  if (g.kilit[api.ben]) {
    kap.append(kadran(g, api, { ibre: g.ibre[api.ben] }), oge('div', 'oy-bekle', `🔒 Kilitledin. ${kalan}`));
    return;
  }
  const [eksi, arti] = ayarDugmeleri(kap, g, api);
  const b = hamleDugme(api, 'Kilitle 🔒', 'dugme-ana af-kilit', () => (yerel.dokundu ? { tip: 'ibreKilitle', deger: yerel.deger } : null), !yerel.dokundu);
  kap.append(kadran(g, api, { ibre: yerel.deger, oynar: (v) => oynat(kap, g, api, v) }), oge('div', 'af-ayar', eksi, b, arti), oge('div', 'oy-not', 'İbreyi parmağınla çevir. Kilitleyince değişmez.'));
}

const kilitleyenler = (g) => g.ibre.flatMap((x, o) => (x === null ? [] : [o])).sort((a, b) => g.elPuan[b] - g.elPuan[a]);

function acilisCiz(kap, g, api) {
  const l = kilitleyenler(g);
  const cok = g.aktif.length > 2;
  kap.append(...ustCiz(g, api), ipucuKart(g, api), kadran(g, api, cok ? { hedef: g.hedef, ibreler: l.map((o) => ({ o, deger: g.ibre[o] })) } : { hedef: g.hedef, ibre: g.ibre[l[0]] }));
  if (!cok) kap.append(oge('div', 'oy-baslik oy-iri af-yorum', `+${g.elPuan[l[0]]} ${YORUM[g.elPuan[l[0]]]}`), oge('div', 'oy-not', `Hedef ${g.hedef}, ibre ${g.ibre[l[0]]}`));
  else {
    const satir = (o, alt) => oge('div', `oy-satir ${g.elPuan[o] ? 'oy-dogru' : ''}`, pul(o, api, 'oy-pul-ufak'), oge('div', 'oy-satir-metin', o === api.ben ? 'Sen' : api.adlar[o], oge('small', '', alt)), oge('b', 'af-puan', `+${g.elPuan[o]}`));
    kap.append(oge('div', 'oy-not', `Hedef ${g.hedef}`), oge('div', 'oy-liste af-liste', ...l.map((o) => satir(o, `İbre ${g.ibre[o]} · ${YORUM[g.elPuan[o]]}`)), g.elPuan[g.veren] === null ? null : satir(g.veren, 'İpucu verdi: ortalama puan')));
  }
  const h = hazirDugme(api, g, 'Devam');
  h.classList.add('af-altta'); // liste uzunsa da kaydırmadan basılır
  kap.append(h);
}

function sonucCiz(kap, g, api) {
  const s = g.sonuc;
  kap.append(oge('div', 'oy-dev', s.unvan.emoji), oge('div', 'oy-baslik oy-iri oy-unvan', s.unvan.ad), oge('div', 'oy-buyuk-puan', `%${s.yuzde}`, oge('small', '', ' uyum')));
  if (g.aktif.length < 3) kap.append(oge('div', 'oy-baslik', `${g.toplam} / ${4 * g.toplamEl} puan`), s.rekor ? rekorYaz(s.rekor, g.toplam) : '');
  else {
    kap.append(oge('div', 'oy-liste', ...g.aktif.flatMap((a, o) => (a ? [o] : [])).sort((a, b) => g.puan[b] - g.puan[a])
      .map((o) => oge('div', `oy-satir ${g.bitti.kazananlar.includes(o) ? 'oy-dogru' : ''}`, pul(o, api), oge('div', 'oy-satir-metin', oge('b', '', o === api.ben ? 'Sen' : api.adlar[o])), oge('b', 'af-puan', g.puan[o])))));
  }
  if (g.gecmis.length) {
    kap.append(oge('div', 'oy-liste', ...g.gecmis.map((x) => oge('div', `oy-satir ${x.puan ? 'oy-dogru' : ''}`, oge('div', 'oy-satir-metin', oge('b', '', x.ipucu), oge('small', '', `${x.olcek.sol} ↔ ${x.olcek.sag} · hedef ${x.hedef}`)),
      oge('b', 'af-puan', `+${String(x.puan).replace('.', ',')}`)))));
  }
}

const CIZ = {
  DENEME: denemeCiz, IPUCU: ipucuCiz, TAHMIN: tahminCiz, ACILIS: acilisCiz, SONUC: sonucCiz,
  BEKLEYIS: (kap, g, api) => kap.append(...ustCiz(g, api), bekleyisKart(`${g.olcek.sol} ↔ ${g.olcek.sag}`, g.ipucu))
};

// once: açılış bitene dek üstte eldeki puan eklenmemiş hâl durur, sonucu önceden ele vermez.
function serit(kok, g, api, once) {
  const tahmin = g.asama === 'TAHMIN' || g.asama === 'BEKLEYIS';
  seritKoy(kok, g, api, { puan: once ? g.puan.map((x, o) => x - (g.elPuan[o] || 0)) : g.puan, sira: null, im: g.aktif.map((_, o) => (o === g.veren ? '💡' : tahmin ? (g.kilit[o] ? '🔒' : '') : g.asama === 'ACILIS' && g.hazir[o] ? '✔' : '')) });
  const t = kok.querySelector('.af-toplam');
  if (t && g.asama === 'ACILIS') t.textContent = once ? g.toplam - kilitleyenler(g).reduce((a, o) => a + g.elPuan[o], 0) : g.toplam;
}

function acilisOynat(kok, g, api) {
  const l = kilitleyenler(g);
  const o = l.includes(api.ben) ? api.ben : l[0];
  if (o === undefined) return;
  const p = g.elPuan[o];
  const k = kok.querySelector('.af-kadran');
  sahne.ibreKay(k, { ibre: g.ibre[o], hedef: g.hedef, merkezY: CY / 182, yaricap: R / CX, bantlar: [18, 10, 4], ortu: '#ffe9b6' });
  const lamba = kok.querySelectorAll('.af-lambalar i');
  clearInterval(lambaSaati);
  let n = 0;
  const kac = lambaSay(Math.abs(g.ibre[o] - g.hedef));
  setTimeout(() => { lambaSaati = setInterval(() => { if (n >= kac || !lamba[0].isConnected) clearInterval(lambaSaati); else lamba[n++].classList.add('yanik'); }, 90); }, 750);
  for (const x of kok.querySelectorAll('.af-yorum, .af-liste')) girsin(x, 'kucuk', 350, 1150);
  clearTimeout(acSaati);
  serit(kok, g, api, true);
  acSaati = setTimeout(() => {
    if (yerel.adim !== g.adim || !kok.querySelector('.af-kadran')) return;
    serit(kok, g, api, false);
    if (p === 4) { api.efekt.havaiFisek(); damga('Tam isabet!', 'oy-altin', 1200); } else if (!p) api.efekt.salla(kok.querySelector('.af-kadran'));
    if (p) sahne.puan(kok.querySelector('.af-toplam, .af-kadran'), { metin: `+${p}` });
    api.titret(p === 4 ? TITRE.zafer : p ? TITRE.dogru : TITRE.yanlis);
  }, 1200);
}

function ciz(kok, g, api) {
  if (yerel.adim !== g.adim) { document.querySelectorAll('.sh-hareket').forEach((x) => x.remove()); yerel = { ...BOS(), adim: g.adim }; /* eski aşamanın "yazıyor" balonu ipucunu örtmesin */ clearTimeout(yolSaati); yolSaati = 0; }
  if (canli.adim !== g.adim) canli = { adim: g.adim, n: -1, hedef: 50, simdi: 50 };
  // Sürüklerken başkasının kilidi ekranı yeniden kurdurmaz; kilitler şeritte ayrı tazelenir.
  const suruyor = (g.asama === 'TAHMIN' && g.veren !== api.ben && !g.kilit[api.ben]) || (g.asama === 'DENEME' && !g.hazir[api.ben]);
  tazele(kok, suruyor ? `${g.asama}:${g.adim}:${api.adlar.join('|')}` : imzala(g, api), (kap) => CIZ[g.asama](kap, g, api));
  const tahmin = g.asama === 'TAHMIN' || g.asama === 'BEKLEYIS';
  serit(kok, g, api, false);
  kucukSayac(kok, g, api);
  bekleyisSahne(g.asama === 'BEKLEYIS' ? kok.querySelector('.oy-bekleyis-kart') : null, g, api, 'Frekans aranıyor…');

  for (const x of api.yeniOlaylar(g.olaylar)) {
    if (x.tip === 'yeniEl' && g.asama === 'IPUCU') {
      girsin(kok.querySelector('.af-kap'), 'kucuk', 400);
      if (x.o === api.ben) { damga('İpucu sende 💡', 'oy-altin', 900); api.titret(TITRE.sira); }
    } else if (x.tip === 'olcekDegisti') { girsin(kok.querySelector('.af-uclar'), 'alt', 300); damga('Yeni ölçek', '', 700); }
    else if (x.tip === 'ipucu' && g.asama === 'TAHMIN') { girsin(kok.querySelector('.af-ipucu'), 'kucuk', 500); if (x.o !== api.ben) api.titret(TITRE.sira); }
    else if (x.tip === 'kilit' && tahmin) {
      const el = x.o === api.ben ? kok.querySelector('.af-kap, .oy-bekleyis-kart') : kok.querySelector(`.oy-kisi[data-o="${x.o}"]`);
      if (el) sahne.kartKilitle(el);
    } else if (x.tip === 'elGecti') damga(x.o === null ? 'Kimse kilitlemedi' : `${api.adlar[x.o]} yetişemedi`, '', 1100);
    else if (x.tip === 'acilis' && g.asama === 'ACILIS') acilisOynat(kok, g, api);
    else if (x.tip === 'sonuc') { if (x.rekor) api.efekt.havaiFisek(); girsin(kok.querySelector('.oy-unvan'), 'kucuk', 600); }
  }
}

export default {
  id: 'ayni-frekans',
  ad: 'Aynı Frekans',
  emoji: '📻',
  ozet: 'Tek ipucuyla gizli hedefi anlat, ibreyi oraya getirsinler.',
  nasil: 'İki uç arasında gizli bir hedef var ve onu yalnız ipucu veren görür. Hedefin yerini anlatan kısa bir ipucu yaz: sayı ve uçtaki kelimeler yasak. İbreyi çevirenler hedefe ne kadar yaklaşırsa o kadar puan gelir. Uzaktayken sesli arama gerekmez.',
  uzaktan: 'tam',
  sahne: 'sakin', // radyonun durduğu masa css'te
  enAz: 2,
  enCok: 6,
  veri: './veri/icerik-a.json',
  ayarlar: [],
  yeniMac(ayarlar, ctx) {
    const n = ctx.oyuncuSayisi;
    const d = {
      adim: 0, asama: 'DENEME', aktif: dizi(n, true), eller: dizi(AYAR.el[n], (i) => (ctx.baslayan + i) % n), no: -1, hedef: null, olcek: null, ipucu: null, degisti: false,
      ibre: dizi(n, null), elPuan: dizi(n, null), puan: dizi(n, 0), toplam: 0, kilitSay: 0, ilk: null, an: ctx.simdi, hazir: [], hazirAn: null,
      gecmis: [], gorulen: [], sonuc: null, olaylar: [], olayNo: 0, bitti: null
    };
    hazirSil(d);
    if (ctx.hafiza && ctx.hafiza.al('denendi')) sonraki(d, ctx);
    return d;
  },
  hamle, zaman, ayril, gorunum, ciz,
  anlik(kok, oyuncu, olay, api) {
    if (olay.t === 'durt') durtuldu(api.adlar[oyuncu], api);
    else if (olay.t === 'yaziyor') {
      if (kok.querySelector('.oy-serit')) yaziyorGoster(kok, oyuncu, api);
      else if (kok.querySelector('.af-kap')) sahne.rakipHareketi(kok.querySelector('.af-kap'), { tur: 'yaziyor', ad: api.adlar[oyuncu] });
    } else if (olay.t === 'ibre-oynuyor') {
      const p = kok.querySelector(`.oy-kisi[data-o="${oyuncu}"] .oy-pul`);
      if (p) p.animate([{ transform: 'none' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(14deg)' }, { transform: 'none' }], 450);
    } else if (olay.t === 'ibre' && kok.querySelector('.af-canli')) {
      // Sırası karışan eski konum atılır.
      if (!Number.isInteger(olay.d) || olay.d < 0 || olay.d > 100 || !Number.isInteger(olay.n) || olay.n <= canli.n) return;
      canli.n = olay.n;
      canli.hedef = olay.d;
      canliKare(kok, canli.gercek);
    }
  },
  kapat() {
    kucukSayacDur();
    bekleyisSahne(null);
    cancelAnimationFrame(kare);
    clearTimeout(yolSaati);
    clearTimeout(acSaati);
    clearInterval(lambaSaati);
    yolSaati = 0;
    yerel = BOS();
    canli = { adim: null, n: -1, hedef: 50, simdi: 50 };
  }
};
