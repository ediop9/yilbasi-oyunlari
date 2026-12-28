// Tombala (2-6 oyuncu): 3B masa, 25 renkli kart, 90 taş. Taş çekilince kartlara kendiliğinden konur, oyuncular izler.
// Kurallar kurucudadır; torbada kalan taşların sırası hiçbir görünüme konmaz.
import { e, dugme, pencere } from '../cekirdek/arayuz.js';
import { olayEkle, sonrakiKoltuk, tamsayi } from '../cekirdek/ortak.js';
import { cal, seslimi } from '../cekirdek/ses.js';
import { ciziciKur, HAVA } from './kargasa-cizici.js';
import { savasciCiz, donus, carp } from './kargasa-model.js';
import * as M from './tombala-model.js';

const KART = 25, HIZ = { yavas: 6500, normal: 4600, hizli: 3200 }, KUTLAMA = 4200, FINAL = 8000, KISI = M.KISILER.length;
export const CINKO = ['1. ÇİNKO!', '2. ÇİNKO!', 'TOMBALA!'];

// ---------------------------------------------------------------- kurallar

// Kart: 3 satır, 9 sütun; her satırda 5 sayı, her sütunda en az 1. Boş göz 0.
export function kartUret(ctx) {
  let satir;
  do satir = [0, 1, 2].map(() => ctx.karistir([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5)); while (new Set(satir.flat()).size < 9);
  const k = [0, 1, 2].map(() => Array(9).fill(0));
  for (let c = 0; c < 9; c++) {
    const bas = c ? c * 10 : 1, adet = c === 0 ? 9 : c === 8 ? 11 : 10, yer = [0, 1, 2].filter((s) => satir[s].includes(c));
    const l = ctx.karistir(Array.from({ length: adet }, (_, i) => bas + i)).slice(0, yer.length).sort((a, b) => a - b);
    yer.forEach((s, i) => { k[s][c] = l[i]; });
  }
  return k;
}
export const doluSatir = (kart, cekilen) => kart.filter((s) => s.every((x) => !x || cekilen.includes(x))).length;

const oyundakiler = (d) => d.oyunda.flatMap((o, i) => (o ? [i] : []));
const siradaki = (d, i) => sonrakiKoltuk(i, d.oyunda.length, (k) => d.oyunda[k]);
const hepsiHazir = (d) => d.oyunda.every((o, i) => !o || d.hazir[i]);

function basla(d, ctx) {
  d.asama = 'oyun';
  d.bitis = ctx.simdi + 3500;
  olayEkle(d, 'basladi');
  return d;
}

function cek(d, ctx) {
  const no = d.torba.pop();
  if (!no) return bitir(d, ctx);
  d.cekilen.push(no);
  olayEkle(d, 'tas', { no });
  const l = oyundakiler(d), sayi = l.map((i) => doluSatir(d.kartlar[d.secim[i]].k, d.cekilen));
  const asama = d.kazanan.findIndex((x) => !x), yeni = l.filter((_, j) => sayi[j] > asama);
  d.bitis = ctx.simdi + d.sure;
  d.sira = siradaki(d, d.sira);
  if (yeni.length) {
    d.kazanan[asama] = yeni;
    olayEkle(d, 'cinko', { no: asama, kim: yeni });
    d.bitis += KUTLAMA;
    if (asama === 2) { d.asama = 'final'; d.bitis = ctx.simdi + FINAL; tabloYaz(d, ctx); }
  }
  return d;
}

// Oda boyunca süren skor tablosu: kim kaç tombala, kaç çinko yaptı.
function tabloYaz(d, ctx) {
  const t = { ...(ctx.hafiza?.al('tablo') ?? {}) };
  oyundakiler(d).forEach((i) => {
    const x = { mac: 0, c1: 0, c2: 0, t: 0, ...(Object.hasOwn(t, ctx.adlar[i]) ? t[ctx.adlar[i]] : {}) };
    x.mac++;
    ['c1', 'c2', 't'].forEach((a, j) => { if (d.kazanan[j]?.includes(i)) x[a]++; });
    t[ctx.adlar[i]] = x;
  });
  ctx.hafiza?.koy('tablo', t);
  d.tablo = t;
}

function bitir(d) {
  const puan = d.oyunda.map((_, i) => d.kazanan.reduce((t, l, j) => t + (l?.includes(i) ? j + 1 : 0), 0));
  d.bitti = { kazananlar: d.kazanan[2] ?? oyundakiler(d), puanlar: puan };
  return d;
}

// ---------------------------------------------------------------- yazı ve ses

const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
export const sayiYaz = (n) => `${ON[Math.floor(n / 10)]} ${BIR[n % 10]}`.trim();

// Telefonun kendi (çevrimdışı) Türkçe sesi varsa okur; metin hiçbir yere gönderilmez.
function soyle(metin, { ton = 1, hiz = 1 } = {}) {
  if (!Y?.sesli || !seslimi() || !('speechSynthesis' in window)) return;
  const ses = speechSynthesis.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith('tr'));
  if (!ses) return;
  const s = new SpeechSynthesisUtterance(metin);
  Object.assign(s, { voice: ses, lang: ses.lang, pitch: ton, rate: hiz });
  speechSynthesis.speak(s);
}

// ---------------------------------------------------------------- 3B sahne

const GECE = { ...HAVA.kar, ust: [0.42, 0.38, 0.46], alt: [0.2, 0.14, 0.1], gunes: [1.9, 1.6, 1.25], sis: [0.05, 0.05, 0.11], gokA: [0.03, 0.03, 0.08], gokB: [0.12, 0.1, 0.18], yildiz: 0, ton: [1.03, 1, 0.98], poz: 0.95, esik: 1.35 };
const FOV = 0.7, TAN = Math.tan(FOV / 2);
// Oturma açıları arka ortadan ölçülür; masanın bize bakan yanı boştur, böylece kendi karakterin de görünür.
const ACI = { 2: [-62, 62], 3: [-84, 0, 84], 4: [-95, -33, 33, 95], 5: [-100, -52, 0, 52, 100], 6: [-103, -63, -21, 21, 63, 103] };
const KART_EN = { 2: 2.1, 3: 1.75, 4: 1.62, 5: 1.24, 6: 1.12 };
const yum = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const karis = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

let Y = null; // ekran: tuval, çizici, süren taş

const yerler = (n, ben) => Array.from({ length: n }, (_, i) => {
  const a = (ACI[n][(i - ben + n) % n] * Math.PI) / 180, s = Math.sin(a), c = -Math.cos(a), k = n === 2 ? 0.58 : 0.61;
  return { x: s * M.MASA_A * 1.1, z: c * M.MASA_B * 1.14, aci: Math.atan2(-s * 0.75, -c * 0.4 + 1.1), kx: s * M.MASA_A * k, kz: c * M.MASA_B * k + (n === 2 ? 0.45 : 0.1) };
});

function sayiCiz(S, ust, no, boy, renk, dz = 0) {
  const l = [...String(no)].map(Number), ara = 0.6 * boy;
  l.forEach((r, i) => S.koyM(M.RAKAM[r](), carp(ust, donus((i - (l.length - 1) / 2) * ara, 0, dz, 0, 0, 0, boy)), { renk }));
}
function tasCiz(S, m, no, renk, ag = M.tasAgi) {
  S.koyM(ag(), m, { renk });
  sayiCiz(S, carp(m, donus(0, 0.516, 0)), no, 0.92, [0.1, 0.06, 0.05]);
}

const TASMA = 650, TUTMA = 1750, INIS = 2350; // çekilen taş: yükselir, gösterilir, kartlara iner
const inen = (no, an) => { const t = Y.tas; return !t || t.no !== no || an - t.bas >= INIS; };

function kamera(an) {
  const oran = Math.min(1.15, Y.S.oran), u = Math.max(8.4, 3.42 / (TAN * oran));
  const genel = { goz: [0, u * 0.8, u * 0.62], hedef: [0, 0.1, -0.4] };
  let hedef = genel;
  if (Y.zum !== null && Y.yer[Y.zum]) { const p = Y.yer[Y.zum], q = (KART_EN[Y.n] * 0.62) / (TAN * oran); hedef = { goz: [p.kx, q * 0.94, p.kz + q * 0.36], hedef: [p.kx, 0, p.kz] }; }
  if (!Y.kam) Y.kam = hedef;
  const k = 1 - Math.exp(-Y.dt / 170);
  Y.kam = { goz: karis(Y.kam.goz, hedef.goz, k), hedef: karis(Y.kam.hedef, hedef.hedef, k) };
  const sal = Y.zum === null ? Math.sin(an / 5200) * 0.22 : 0;
  return { ...Y.kam, goz: [Y.kam.goz[0] + sal, Y.kam.goz[1], Y.kam.goz[2]] };
}

function kare() {
  if (!Y) return;
  Y.istek = 0;
  if (document.hidden || !Y.kok.isConnected) return;
  const an = performance.now(), { S, g, api } = Y;
  Y.dt = Math.min(100, an - Y.son);
  Y.son = an;
  Y.istek = requestAnimationFrame(kare);
  const k = kamera(an);
  if (!S.basla({ ...k, fov: FOV, hava: GECE, golge: { x: 0, z: 0, r: 4.6 }, sis: [20, 60] })) return;
  const sn = an / 1000;
  S.koy(M.zeminAgi(), 0, 0, 0); S.koy(M.duvarAgi(), 0, 0, 0.6); S.koy(M.masaAgi(), 0, 0, 0);
  S.koy(M.agacAgi(), -3.5, 0, -4.1, { o: 1.05 }); S.koy(M.agacAgi(), 3.9, 0, -4.5, { o: 0.85, aci: 1 });
  [[-2.5, -3.2, 1.1, 1], [-4.3, -2.9, 0.9, 3], [3.0, -3.7, 1, 7]].forEach(([x, z, o, r], i) => S.koy(M.hediyeAgi(), x, -1.18, z, { o, aci: i * 0.7 + 0.3, renk: M.RENK3[r] }));
  for (let i = 0; i < 17; i++) { const t = i / 16, yan = Math.sin(sn * 2.4 + i * 1.9) > -0.2; S.koy(M.ampulAgi(), -5 + t * 10, 3.35 - Math.sin(t * Math.PI * 3) ** 2 * 0.45, -5.1, { renk: M.RENK3[i % 6].map((x) => x * (yan ? 1 : 0.25)) }); }
  S.isik(0, 2.6, 0.2, 6, [1.5, 1.1, 0.7]); S.isik(-3.4, 1, -3.4, 4, [1.2, 0.6, 0.35]); S.isik(3.6, 1, -3.8, 4, [0.4, 0.7, 1.2]);

  const tas = Y.tas && an - Y.tas.bas < INIS ? Y.tas : null;
  const cekilen = g.cekilen ?? [];
  for (let i = 0; i < Y.n; i++) {
    const p = Y.yer[i], kisi = g.karakter[i], kart = g.masa[i], renk = kart ? M.RENK3[kart.r] : [0.55, 0.58, 0.68];
    const sevin = Y.sevin?.kim.includes(i) && an < Y.sevin.son;
    if (kisi !== null && g.oyunda[i]) savasciCiz(S, M.KISI_PARCA[kisi], renk, { x: p.x, y: sevin ? -0.42 : -0.5, z: p.z, aci: p.aci, an: sn, kay: i * 1.7, o: 1.32, sevin, otur: !sevin });
    if (!kart) continue;
    const en = KART_EN[Y.n], ust = donus(p.kx, 0, p.kz, 0, 0, 0, en);
    S.koyM(M.kartAgi(), ust, { renk });
    kart.k.forEach((s, r) => s.forEach((no, c) => {
      const [x, z] = M.gozYeri(r, c);
      if (!no) { S.koyM(M.bosGozAgi(), carp(ust, donus(x, 0, z)), { renk }); return; }
      S.koyM(M.gozAgi(), carp(ust, donus(x, 0, z)));
      if (cekilen.includes(no) && inen(no, an)) tasCiz(S, carp(ust, donus(x, 0.052, z, 0, 0, 0, 0.046)), no, renk, M.tasKAgi);
      else sayiCiz(S, carp(ust, donus(x, 0.031, z)), no, 0.068, [0.09, 0.08, 0.13]);
      // Çekilen taş bu kartta varsa ona uçar.
      if (tas?.no === no && an - tas.bas > TUTMA) {
        const t = yum((an - tas.bas - TUTMA) / (INIS - TUTMA)), a = [0, 1.5, 1.1], b = [p.kx + x * en, 0.052 * en, p.kz + z * en], q = karis(a, b, t);
        tasCiz(S, donus(q[0], q[1] + Math.sin(t * Math.PI) * 0.5, q[2], 0.85 * (1 - t), 0, 0, 0.34 + (0.046 * en - 0.34) * t), no, renk);
        tas.kondu = true;
      }
    }));
  }
  const salla = tas && an - tas.bas < TASMA ? Math.sin((an - tas.bas) / 34) * 0.09 : 0, tz = 1.05;
  S.koy(M.torbaAgi(), 0, 0, tz, { egZ: salla, o: 0.86 });
  if (tas && (an - tas.bas <= TUTMA || !tas.kondu)) {
    const t = yum((an - tas.bas) / TASMA), d = an - tas.bas > TUTMA ? yum((an - tas.bas - TUTMA) / (INIS - TUTMA)) : 0, q = karis([0, 0.45, tz], [0, 1.5, 1.1], t);
    tasCiz(S, donus(q[0] + d * 0.62, q[1] - d * 1.42, q[2] + d * 0.45, 0.85 * t * (1 - d), (1 - t) * 7, 0, (0.12 + 0.22 * t) * (1 - d * 0.6)), tas.no, [0.75, 0.2, 0.2]);
  }
  // Son çekilenler torbanın iki yanında durur
  cekilen.filter((no) => inen(no, an)).slice(-4).reverse().forEach((no, i) => tasCiz(S, donus((i % 2 ? -1 : 1) * (0.56 + Math.floor(i / 2) * 0.31), 0.068, tz + 0.42 + Math.floor(i / 2) * 0.05, 0, 0, 0, 0.135), no, [0.75, 0.2, 0.2]));
  S.bitir();
  etiketle(api);
}

function etiketle(api) {
  const w = Y.tuval.clientWidth;
  Y.etiket.forEach((el, i) => {
    const p = Y.yer[i], [x, y, on] = Y.S.ekrana(p.x, 1.28, p.z);
    el.style.left = `${Math.max(36, Math.min(w - 36, x))}px`;
    el.style.top = `${Math.max(16, y)}px`;
    el.hidden = !on || Y.zum !== null || !Y.g.oyunda[i];
    const b = Y.balon[i];
    if (!b.hidden) { const [a, c] = Y.zum === null ? [x, y] : [w / 2, 70]; const y2 = b.offsetWidth / 2 + 8; b.style.left = `${Math.max(y2, Math.min(w - y2, a))}px`; b.style.top = `${Math.max(66, c) + (Y.sevin?.kim.indexOf(i) ?? 0) * 58}px`; }
  });
  void api;
}
const dongu = () => { if (Y?.S && !Y.istek) { Y.son = performance.now(); Y.istek = requestAnimationFrame(kare); } };

const resimler = [];
function kisiResmi(i) {
  if (!resimler[i] && Y.S) {
    const tuval = Y.S.resim(110, 120, { goz: [0.25, 1.35, 2.6], hedef: [0, 1.08, 0], fov: 0.42, hava: HAVA.gunduz, golge: { x: 0, z: 0, r: 2 } }, (S) => savasciCiz(S, M.KISI_PARCA[i], M.RENK3[i % 8], { x: 0, y: 0, z: 0, aci: 0.1, an: 0.6, kay: 0, o: 1.1 }));
    resimler[i] = tuval.toDataURL('image/webp', 0.85);
  }
  return resimler[i] ? e('img', { src: resimler[i], alt: '', draggable: 'false' }) : e('span', { sinif: 'tm-emoji', metin: '🙂' });
}

// ---------------------------------------------------------------- kart, tablo ve paneller

function kartHtml(kart, cekilen = [], sinif = '', gizle = null) {
  return e('div', { sinif: `tm-kart r${kart.r} ${sinif}` }, kart.k.flatMap((s) => {
    const dolu = s.every((x) => !x || (cekilen.includes(x) && x !== gizle));
    return s.map((no) => e('span', { sinif: `${no ? '' : 'bos'} ${no && cekilen.includes(no) && no !== gizle ? 'tasli' : ''} ${dolu ? 'cinko' : ''}`, 'data-no': no, metin: no || '' }));
  }));
}

function tabloHtml(g, api) {
  const t = g.tablo ?? {}, l = [...new Set([...api.adlar, ...Object.keys(t)])].map((ad) => ({ ad, mac: 0, c1: 0, c2: 0, t: 0, ...(Object.hasOwn(t, ad) ? t[ad] : {}) })).sort((a, b) => b.t - a.t || b.c2 - a.c2 || b.c1 - a.c1);
  return e('div', { sinif: 'tm-tablo' }, ['Oyuncu', 'Tombala', '2. çinko', '1. çinko', 'Oyun'].map((x) => e('b', { metin: x })), l.flatMap((x, i) => [e('span', { metin: `${i === 0 && x.t ? '👑 ' : ''}${x.ad}` }), ...[x.t, x.c2, x.c1, x.mac].map((s) => e('span', { metin: s }))]));
}
function tabloAc(g, api) {
  pencere('🏆 Skor tablosu', [tabloHtml(g, api), e('p', { sinif: 'soluk kucuk', metin: 'Bu oda açık kaldıkça bütün tombala oyunları toplanır.' })]);
}
function taslarAc(g) {
  pencere(`Çıkan taşlar: ${g.cekilen.length}/90`, [e('div', { sinif: 'tm-taslar' }, Array.from({ length: 90 }, (_, i) => e('span', { sinif: g.cekilen.includes(i + 1) ? 'cikti' : '', metin: i + 1 })))]);
}

function secPaneli(g, api) {
  const { ben } = api, hazir = g.hazir[ben], alan = (l, no) => l.findIndex((x, i) => x === no && g.oyunda[i]);
  const kaydi = Y.panel.querySelector('.tm-kisiler')?.scrollLeft ?? 0;
  const kisiler = e('div', { sinif: 'tm-kisiler' }, M.KISILER.map((k, i) => {
    const kim = alan(g.karakter, i), b = e('button', { type: 'button', sinif: `tm-kisi ${kim === ben ? 'secili' : ''}`, disabled: hazir || (kim >= 0 && kim !== ben), 'aria-pressed': String(kim === ben), tikla: () => api.hamle({ tip: 'karakter', no: i }) }, kisiResmi(i), e('small', { metin: kim >= 0 && kim !== ben ? api.adlar[kim] : k.ad }));
    return b;
  }));
  const kartlar = e('div', { sinif: 'tm-kartlar' }, g.kartlar.map((k, i) => {
    const kim = alan(g.secim, i);
    return e('button', { type: 'button', sinif: `tm-sec ${kim === ben ? 'secili' : ''}`, disabled: hazir || (kim >= 0 && kim !== ben), 'aria-label': `${i + 1} numaralı ${M.RENKLER[k.r][0]} kart`, 'aria-pressed': String(kim === ben), tikla: () => api.hamle({ tip: 'kart', no: i }) },
      kartHtml(k, [], 'kucuk-kart'), e('small', { metin: kim >= 0 ? (kim === ben ? '✓ Senin kartın' : `🔒 ${api.adlar[kim]}`) : `Kart ${i + 1}` }));
  }));
  const tamam = g.karakter[ben] !== null && g.secim[ben] !== null, bekleyen = api.adlar.filter((_, i) => g.oyunda[i] && !g.hazir[i]);
  Y.panel.replaceChildren(e('p', { sinif: 'baslik kucuk-baslik', metin: 'Karakterini seç' }), kisiler, e('p', { sinif: 'baslik kucuk-baslik', metin: 'Kartını seç' }), kartlar,
    e('div', { sinif: 'tm-alt' }, hazir ? dugme(`Bekleniyor: ${bekleyen.join(', ')} · Değiştir`, () => api.hamle({ tip: 'hazir', deger: false }), 'genis')
      : dugme(tamam ? '✓ Hazırım' : 'Karakter ve kart seç', () => api.hamle({ tip: 'hazir', deger: true }), 'dugme-ana genis', { disabled: !tamam })));
  kisiler.scrollLeft = kaydi;
}

function oyunPaneli(g, api) {
  const { ben } = api, an = performance.now(), bekleyen = Y.tas && an - Y.tas.bas < INIS ? Y.tas.no : null;
  const cikan = g.cekilen.filter((x) => x !== bekleyen), son = cikan.slice(-6).reverse();
  // Rozet, taş karta inmeden çıkmaz.
  const cinko = g.kazanan.map((l, j) => (l && doluSatir(g.masa[l[0]].k, cikan) > j ? e('span', { sinif: 'rozet tm-rozet', metin: `${['1. çinko', '2. çinko', 'Tombala'][j]}: ${l.map((i) => (i === ben ? 'Sen' : api.adlar[i])).join(', ')}` }) : null)).filter(Boolean);
  const kontrol = e('div', { sinif: 'satir tm-kontrol' }, dugme('🔢 Taşlar', () => taslarAc(g)), dugme('🏆 Skor', () => tabloAc(g, api)),
    g.cekis === 'oto' && g.asama === 'oyun' ? dugme(g.mola ? '▶️ Devam' : '⏸ Mola', () => api.hamle({ tip: 'mola', deger: !g.mola }), g.mola ? 'dugme-ana' : '') : null,
    dugme(Y.sesli ? '🔊' : '🔇', () => { Y.sesli = !Y.sesli; api.kalici.koy('sesli', Y.sesli); if (!Y.sesli) window.speechSynthesis?.cancel(); panel(); }, 'tm-ses', { 'aria-label': Y.sesli ? 'Sayıları okumayı kapat' : 'Sayıları sesli oku', 'aria-pressed': String(Y.sesli) }));
  const cekme = g.cekis === 'sira' && g.asama === 'oyun' ? (g.sira === ben ? dugme('🎒 Torbadan taş çek', () => api.hamle({ tip: 'cek' }), 'dugme-ana genis', { disabled: !g.cekilir && an - Y.alindi < g.kalanMs }) : e('p', { sinif: 'orta soluk', metin: `Taşı ${api.adlar[g.sira]} çekecek` })) : null;
  const kart = kartHtml(g.masa[ben], g.cekilen, 'benim', bekleyen);
  if (Y.sonKonan) kart.querySelector(`[data-no="${Y.sonKonan}"]`)?.classList.add('yeni');
  Y.sonKonan = null;
  Y.panel.replaceChildren(...[g.bitti && Object.keys(g.tablo ?? {}).length ? e('div', { sinif: 'kart' }, e('p', { sinif: 'baslik kucuk-baslik', metin: '🏆 Skor tablosu' }), tabloHtml(g, api)) : null, e('div', { sinif: 'tm-son' }, e('small', { metin: `${cikan.length}/90` }), son.length ? son.map((no, i) => e('span', { sinif: i ? '' : 'ilk', metin: no })) : e('small', { metin: 'Taşlar karıştırılıyor…' })),
    cinko.length ? e('div', { sinif: 'tm-cinkolar' }, cinko) : null, kart, g.mola ? e('p', { sinif: 'orta nabiz', metin: '⏸ Mola verildi, taş çekilmiyor' }) : null, cekme, kontrol].filter(Boolean));
}
function panel() {
  if (!Y) return;
  if (Y.g.asama === 'sec') secPaneli(Y.g, Y.api); else oyunPaneli(Y.g, Y.api);
}

function kur(kok, g, api) {
  const n = api.oyuncuSayisi, tuval = e('canvas', { sinif: 'tm-tuval', 'aria-label': 'Tombala masası' });
  Y = { kok, g, api, n, tuval, S: null, yer: yerler(n, api.ben), zum: null, kam: null, tas: null, sevin: null, istek: 0, son: 0, dt: 16, alindi: performance.now(), sesli: api.kalici.al('sesli') !== false, saat: [], sonKonan: null };
  Y.etiket = api.adlar.map((ad, i) => e('button', { type: 'button', sinif: 'tm-ad', tikla: () => yakinlas(i) }));
  Y.balon = api.adlar.map(() => e('div', { sinif: 'tm-balon', hidden: true }));
  Y.geri = dugme('↩ Masaya dön', () => yakinlas(null), 'tm-geri', { hidden: true });
  Y.buyuk = e('div', { sinif: 'tm-buyuk', 'aria-live': 'polite', hidden: true });
  Y.diger = e('div', { sinif: 'tm-diger', hidden: true });
  Y.sahne = e('div', { sinif: 'tm-sahne' }, tuval, Y.etiket, Y.balon, Y.buyuk, Y.geri, Y.diger);
  Y.panel = e('div', { sinif: 'tm-panel' });
  kok.replaceChildren(Y.sahne, Y.panel);
  try { Y.S = ciziciKur(tuval); } catch (h) { console.warn('3B açılamadı', h); }
  if (!Y.S) { tuval.hidden = true; Y.diger.hidden = false; }
  // Bir karta dokununca yaklaşılır, yeniden dokununca masaya dönülür.
  tuval.addEventListener('click', (o) => {
    if (Y.zum !== null) { yakinlas(null); return; }
    const k = tuval.getBoundingClientRect(), x = o.clientX - k.left, y = o.clientY - k.top;
    const [en, i] = Y.yer.map((p, j) => { const [a, b] = Y.S.ekrana(p.kx, 0, p.kz); return [Y.g.masa[j] ? Math.hypot(a - x, b - y) : 1e9, j]; }).sort((a, b) => a[0] - b[0])[0];
    if (en < 60) yakinlas(i);
  });
  Y.gorundu = () => { if (!document.hidden) dongu(); };
  document.addEventListener('visibilitychange', Y.gorundu);
  window.speechSynthesis?.getVoices();
}
function yakinlas(i) { Y.zum = i !== null && Y.g.masa[i] ? i : null; Y.geri.hidden = Y.zum === null; }
const sonra = (ms, is) => { const y = Y; Y.saat.push(setTimeout(() => { if (Y === y) is(); }, ms)); };

function tasGeldi(no, api) {
  Y.tas = { no, bas: performance.now() };
  cal('zarSalla', { guc: 0.7 });
  sonra(TASMA, () => {
    cal('tik');
    Y.buyuk.replaceChildren(e('b', { metin: no }), e('span', { metin: sayiYaz(no) }));
    Y.buyuk.hidden = false;
    soyle(sayiYaz(no));
  });
  sonra(INIS, () => {
    Y.buyuk.hidden = true;
    const bende = Y.g.masa[api.ben]?.k.flat().includes(no);
    if (bende) { cal('konma'); api.titret([30]); Y.sonKonan = no; } else cal('konma', { guc: 0.35 });
    panel();
    etiketYaz();
  });
}

function cinkoGeldi(o, api) {
  sonra(INIS + 250, () => {
    const yazi = CINKO[o.no], y = Y.S ? Y.tuval.getBoundingClientRect() : Y.kok.getBoundingClientRect();
    Y.sevin = { kim: o.kim, son: performance.now() + (o.no === 2 ? 60000 : 3600) };
    if (o.no === 2) yakinlas(null);
    o.kim.forEach((i, j) => {
      const b = Y.balon[i];
      b.replaceChildren(e('b', { metin: yazi }), e('small', { metin: i === api.ben ? 'Sen yaptın!' : api.adlar[i] }));
      b.className = `tm-balon ${o.no === 2 ? 'tombala' : ''}`;
      b.hidden = false;
      if (!Y.S) { b.style.left = '50%'; b.style.top = `${70 + j * 60}px`; }
      soyle(['Birinci çinko!', 'İkinci çinko!', 'Tombala!'][o.no], { ton: M.KISILER[Y.g.karakter[i]]?.ses ?? 1, hiz: 1.05 });
      sonra(o.no === 2 ? 5200 : 3400, () => { b.hidden = true; });
    });
    cal(o.no === 2 ? 'zafer' : 'puan');
    if (o.no !== 2) cal('davul', { guc: 0.6 });
    api.titret(o.kim.includes(api.ben) ? [60, 40, 60, 40, 140] : [40]);
    api.efekt.salla(Y.sahne);
    api.efekt.parcacik(y.left + y.width / 2, y.top + y.height * 0.4, { adet: 26, renk: '#ffcf5c', sekil: 'yildiz', boy: 8 });
    if (o.no === 2) { api.efekt.konfeti(); sonra(900, () => api.efekt.havaiFisek()); }
    panel();
  });
}

function etiketYaz() {
  const { g, api } = Y, bekleyen = Y.tas && performance.now() - Y.tas.bas < INIS - 30 ? Y.tas.no : null, cik = (g.cekilen ?? []).filter((x) => x !== bekleyen);
  Y.etiket.forEach((el, i) => {
    const kart = g.masa[i], kalan = kart ? kart.k.flat().filter((x) => x && !cik.includes(x)).length : null;
    const ek = g.asama === 'sec' ? (g.hazir[i] ? '✓' : '…') : kalan === null ? '' : kalan ? `${kalan} kaldı` : '🏆';
    el.replaceChildren(e('b', { metin: i === api.ben ? 'Sen' : api.adlar[i] }), e('small', { metin: api.bagli[i] ? ek : '📵' }));
    el.classList.toggle('az', kalan !== null && kalan <= 3 && g.asama !== 'sec');
    el.classList.toggle('sirada', g.cekis === 'sira' && g.asama === 'oyun' && g.sira === i);
  });
  if (!Y.S) Y.diger.replaceChildren(...g.masa.flatMap((k, i) => (k && i !== api.ben ? [e('div', {}, e('small', { metin: api.adlar[i] }), kartHtml(k, cik, 'kucuk-kart'))] : [])));
}

export default {
  id: 'tombala', ad: 'Tombala', emoji: '🎱', ozet: 'Karakterini ve kartını seç, taşları izle, tombala yap!',
  nasil: 'Herkes bir karakter ve 25 karttan birini seçer. Torbadan 1 ile 90 arası taşlar rastgele çıkar; sayı kartında varsa taş üstüne kendiliğinden konur, sen yalnız izlersin. Bir sırayı ilk dolduran 1. çinko, iki sırayı ilk dolduran 2. çinko, bütün kartı ilk dolduran tombala yapar ve kazanır. Bir kartı yakından görmek için masada o karta ya da oyuncunun adına dokun.',
  uzaktan: 'tam', veri: null, enAz: 2, enCok: 6, sonBekle: 300,
  ayarlar: [
    { id: 'cekis', ad: 'Taşı kim çeksin?', secenekler: [{ deger: 'oto', ad: '✨ Kendiliğinden' }, { deger: 'sira', ad: '🎒 Sırayla biz' }], varsayilan: 'oto' },
    { id: 'hiz', ad: 'Taşların çıkış hızı', goster: (a) => a.cekis !== 'sira', secenekler: [{ deger: 'yavas', ad: 'Yavaş' }, { deger: 'normal', ad: 'Normal' }, { deger: 'hizli', ad: 'Hızlı' }], varsayilan: 'normal' },
  ],

  yeniMac(a, ctx) {
    const n = ctx.oyuncuSayisi, renk = ctx.karistir([0, 1, 2, 3, 4, 5, 6, 7]), eski = ctx.hafiza?.al('karakter') ?? {}, karakter = Array(n).fill(null);
    ctx.adlar.forEach((ad, i) => { const x = Object.hasOwn(eski, ad) ? eski[ad] : null; if (tamsayi(x, 0, KISI - 1) && !karakter.includes(x)) karakter[i] = x; });
    return {
      asama: 'sec', cekis: a.cekis === 'sira' ? 'sira' : 'oto', sure: HIZ[a.hiz] ?? HIZ.normal, kartlar: Array.from({ length: KART }, (_, i) => ({ k: kartUret(ctx), r: renk[i % 8] })),
      secim: Array(n).fill(null), karakter, hazir: Array(n).fill(false), oyunda: Array(n).fill(true), torba: ctx.karistir(Array.from({ length: 90 }, (_, i) => i + 1)), cekilen: [],
      kazanan: [null, null, null], sira: ctx.baslayan % n, bitis: 0, mola: false, tablo: ctx.hafiza?.al('tablo') ?? {}, olayNo: 0, olaylar: [], bitti: null,
    };
  },

  hamle(d, o, h, ctx) {
    if (!d.oyunda[o] || d.bitti) return null;
    if (d.asama === 'sec') {
      const alinmis = (l) => l.some((x, i) => x === h.no && d.oyunda[i]);
      if (h.tip === 'hazir') {
        if (typeof h.deger !== 'boolean' || d.hazir[o] === h.deger || d.secim[o] === null || d.karakter[o] === null) return null;
        d.hazir[o] = h.deger;
        return hepsiHazir(d) ? basla(d, ctx) : d;
      }
      if (d.hazir[o]) return null;
      if (h.tip === 'kart' && tamsayi(h.no, 0, KART - 1) && !alinmis(d.secim)) { d.secim[o] = h.no; return d; }
      if (h.tip === 'karakter' && tamsayi(h.no, 0, KISI - 1) && !alinmis(d.karakter)) {
        d.karakter[o] = h.no;
        ctx.hafiza?.koy('karakter', { ...(ctx.hafiza.al('karakter') ?? {}), [ctx.adlar[o]]: h.no });
        return d;
      }
      return null;
    }
    if (d.asama !== 'oyun') return null;
    if (h.tip === 'mola' && d.cekis === 'oto' && typeof h.deger === 'boolean' && h.deger !== d.mola) { d.mola = h.deger; if (!h.deger) d.bitis = Math.max(d.bitis, ctx.simdi + 1200); return d; }
    if (h.tip === 'cek' && d.cekis === 'sira' && d.sira === o && ctx.simdi >= d.bitis - 400) { cek(d, ctx); d.bitis = Math.min(d.bitis, ctx.simdi + (d.asama === 'final' ? FINAL : d.olaylar.at(-1).ad === 'cinko' ? INIS + KUTLAMA : INIS + 200)); return d; }
    return null;
  },

  zaman(d, ctx) {
    if (d.bitti || ctx.simdi < d.bitis) return null;
    if (d.asama === 'final') return bitir(d);
    return d.asama === 'oyun' && d.cekis === 'oto' && !d.mola ? cek(d, ctx) : null;
  },

  ayril(d, o, ctx) {
    d.oyunda[o] = false;
    if (oyundakiler(d).length < 2) { d.bitti = { kazananlar: oyundakiler(d), puanlar: d.oyunda.map(() => 0) }; return d; }
    if (d.sira === o) d.sira = siradaki(d, o);
    return d.asama === 'sec' && hepsiHazir(d) ? basla(d, ctx) : d;
  },

  gorunum(d, o, ctx) {
    const sec = d.asama === 'sec';
    return {
      asama: d.asama, adim: `${d.asama}:${d.cekis === 'sira' ? d.cekilen.length : ''}`, cekis: d.cekis, sira: d.sira, siraSende: !d.bitti && d.asama === 'oyun' && d.cekis === 'sira' && d.sira === o,
      kartlar: sec ? d.kartlar : null, secim: d.secim, masa: d.secim.map((i) => (i === null ? null : d.kartlar[i])), karakter: d.karakter, hazir: d.hazir, oyunda: d.oyunda,
      cekilen: d.cekilen, kazanan: d.kazanan, mola: d.mola, tablo: d.tablo, kalanMs: Math.max(0, d.bitis - ctx.simdi), cekilir: ctx.simdi >= d.bitis - 400, olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti,
    };
  },

  ciz(kok, g, api) {
    if (!Y || Y.kok !== kok || !Y.sahne.isConnected) { if (Y) this.kapat(); kur(kok, g, api); }
    const once = Y.g.asama;
    Object.assign(Y, { g, api, alindi: performance.now() });
    kok.classList.toggle('tm-secim', g.asama === 'sec');
    kok.classList.toggle('tm-sirali', g.cekis === 'sira');
    if (once === 'sec' && g.asama !== 'sec') yakinlas(null);
    const yeni = api.yeniOlaylar(g.olaylar), tas = yeni.filter((x) => x.ad === 'tas').at(-1);
    for (const o of yeni) {
      if (o.ad === 'tas' && o === tas) tasGeldi(o.no, api);
      else if (o.ad === 'cinko') cinkoGeldi(o, api);
      else if (o.ad === 'basladi') cal('davul');
    }
    panel();
    etiketYaz();
    clearTimeout(Y.cekSaat);
    if (g.siraSende && !g.cekilir) Y.cekSaat = setTimeout(() => panel(), g.kalanMs + 30);
    dongu();
  },

  kapat() {
    if (!Y) return;
    cancelAnimationFrame(Y.istek);
    Y.saat.forEach(clearTimeout);
    clearTimeout(Y.cekSaat);
    document.removeEventListener('visibilitychange', Y.gorundu);
    window.speechSynthesis?.cancel();
    Y.S?.kapat();
    Y = null;
  },
};
