// Dört sözel oyunun paylaştığı kural ve ekran yardımcıları. 2-6 oyuncu.
import { azalt } from '../cekirdek/efekt.js';
import * as sahne from '../cekirdek/sahne.js';

// ---------------------------------------------------------------- kural yardımcıları

export const kopya = (x) => JSON.parse(JSON.stringify(x));
export const dizi = (n, x) => Array.from({ length: n }, (_, i) => (typeof x === 'function' ? x(i) : x));

export function temizMetin(s, enAz, enCok) {
  if (typeof s !== 'string') return null;
  const t = s.replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim();
  return t.length >= enAz && t.length <= enCok ? t : null;
}

// "Kâğıt", "kağıt" ve "KAĞIT" aynı sayılır.
export function norm(s) {
  return String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/ı/g, 'i').replace(/[^\p{L}\p{N}]/gu, '');
}

export function unvanBul(liste, deger, alan = 'enAz') {
  let u = liste[0];
  for (const x of liste) if (x[alan] <= deger) u = x;
  return { ad: u.ad, emoji: u.emoji };
}

// Etkin (maçtan çıkmamış) oyuncular ve sıradaki etkin koltuk.
export const etkinler = (d) => d.aktif.flatMap((a, i) => (a ? [i] : []));
export const hepsiHazir = (d) => d.aktif.every((a, i) => !a || d.hazir[i]);

// 3+ kişide kopan oyuncu sayımlarda beklenmez; 2 kişide oyun ikisini de bekler.
export const beklenen = (d, ctx) => etkinler(d).filter((i) => d.aktif.length < 3 || !ctx.bagli || ctx.bagli[i]);
export const kalabalik = (d) => d.aktif.length > 2;

// "Hazırım" sayımı. 3+ kişide ilk basıştan 15 sn sonra kimse beklenmez.
const HAZIR_MS = 15000;
const HEMEN_MS = 3000;
export function hazirSil(d) { d.hazir = dizi(d.aktif.length, false); d.hazirAn = null; }
export function hazirKoy(d, o, h, ctx) {
  if (h.tip === 'hemenGec') {
    if (o !== (ctx.yoneten ?? 0) || !kalabalik(d) || !d.hazir[o] || ctx.simdi < d.hazirAn + HEMEN_MS) return false;
    d.hazirAn = ctx.simdi - HAZIR_MS;
    return true;
  }
  if (h.deger !== true || d.hazir[o]) return false;
  d.hazir[o] = true;
  if (d.hazirAn === null) d.hazirAn = ctx.simdi;
  return true;
}
export function hazirTamam(d, ctx) {
  const l = beklenen(d, ctx);
  if (l.length && l.every((i) => d.hazir[i])) return true;
  return kalabalik(d) && d.hazirAn !== null && ctx.simdi >= d.hazirAn + HAZIR_MS;
}

// Ayrılmalardan sonra tek kişi kaldıysa: puan varsa o kazanır, yoksa kazanan yoktur.
export function tekKalan(d, puanlar) {
  return { kazananlar: puanlar.some((p) => p > 0) ? etkinler(d) : [], puanlar };
}
export function sonrakiKoltuk(d, o) {
  const n = d.aktif.length;
  for (let i = 1; i <= n; i++) if (d.aktif[(o + i) % n]) return (o + i) % n;
  return o;
}
export function enCoklar(puanlar, adaylar) {
  const ust = Math.max(...adaylar.map((o) => puanlar[o]));
  return adaylar.filter((o) => puanlar[o] === ust);
}

// Kullanılmamış kartlar önce gelir; bu maçta görülenler hiç gelmez.
export function havuzdan(ctx, ad, kimlikler, gorulen) {
  const kul = new Set(ctx.hafiza ? ctx.hafiza.al(`kul:${ad}`) || [] : []);
  const uygun = kimlikler.filter((k) => !gorulen.includes(k));
  return [...ctx.karistir(uygun.filter((k) => !kul.has(k))), ...ctx.karistir(uygun.filter((k) => kul.has(k)))];
}

export function kullanildi(ctx, ad, kimlikler, kimlik) {
  if (!ctx.hafiza) return;
  const kul = new Set(ctx.hafiza.al(`kul:${ad}`) || []);
  // Havuz bitmişti: liste baştan başlar.
  if (kul.has(kimlik) || kimlikler.every((k) => kul.has(k))) kul.clear();
  kul.add(kimlik);
  ctx.hafiza.koy(`kul:${ad}`, [...kul]);
}

export function rekorBak(ctx, anahtar, puan) {
  const eski = ctx.hafiza ? ctx.hafiza.al(`rekor:${anahtar}`) : null;
  if (ctx.hafiza && (eski === null || puan > eski)) ctx.hafiza.koy(`rekor:${anahtar}`, puan);
  return { eski, yeni: eski !== null && puan > eski, esit: eski !== null && puan === eski };
}

// Olaylar bütün telefonlara gider: gizli bilgi konmaz.
export function olayEkle(d, tip, ek) {
  d.olayNo = (d.olayNo || 0) + 1;
  d.olaylar = [...(d.olaylar || []), { olayNo: d.olayNo, tip, ...ek }].slice(-10);
}

// ---------------------------------------------------------------- ekran yardımcıları

export const TITRE = {
  dokun: 15, dogru: [40, 40, 80], yanlis: 180, yasak: [80, 50, 80, 50, 80], sira: [60, 60, 60],
  sureBitti: 400, zafer: [60, 60, 60, 60, 60, 60, 250], nabiz: [50, 90, 70]
};

export function oge(etiket, sinif, ...cocuk) {
  const x = document.createElement(etiket);
  if (sinif) x.className = sinif;
  for (const c of cocuk) if (c !== null && c !== undefined && c !== false) x.append(c instanceof Node ? c : String(c));
  return x;
}

export function dugme(yazi, sinif, tikla, kapali) {
  const b = oge('button', `dugme ${sinif || ''}`.trim(), yazi);
  b.type = 'button';
  b.disabled = !!kapali;
  b.addEventListener('click', () => tikla(b));
  return b;
}

// Hamle yollayan düğme: dokununca kilitlenir, yanıt gelmezse 3 sn sonra açılır.
export function hamleDugme(api, yazi, sinif, hamle, kapali) {
  return dugme(yazi, sinif, (b) => {
    const h = typeof hamle === 'function' ? hamle() : hamle;
    if (!h) return;
    b.disabled = true;
    api.titret(TITRE.dokun);
    api.hamle(h);
    setTimeout(() => { b.disabled = false; }, 3000);
  }, kapali);
}

// Beklenen oyuncuların adları; çok kişiyse sayısı.
export function bekleyenler(g, api, yapti) {
  const l = api.adlar.filter((_, i) => (!g.aktif || g.aktif[i]) && !yapti[i] && i !== api.ben);
  if (!l.length) return '';
  return l.length <= 2 ? `${l.join(', ')} bekleniyor…` : `${l.length} kişi bekleniyor…`;
}

export function hazirDugme(api, g, yazi) {
  if (g.hazir[api.ben]) {
    const bekle = oge('div', 'oy-bekle', bekleyenler(g, api, g.hazir));
    if (api.ben !== (api.yoneten ?? 0) || g.aktif.length < 3) return bekle;
    const gec = hamleDugme(api, 'Beklemeden geç', '', { tip: 'hemenGec' });
    gec.hidden = true;
    setTimeout(() => { gec.hidden = false; }, HEMEN_MS + 200);
    return oge('div', 'oy-hazir', bekle, gec);
  }
  const l = api.adlar.filter((_, i) => g.hazir[i] && (!g.aktif || g.aktif[i]));
  return oge('div', 'oy-hazir',
    l.length ? oge('div', 'oy-not', `${l.length === 1 ? l[0] : `${l.length} kişi`} hazır, seni bekliyor`) : null,
    hamleDugme(api, yazi, 'dugme-ana', { tip: 'hazir', deger: true }));
}

export function giris(yer, enCok) {
  const i = oge('input', 'oy-giris');
  i.type = 'text';
  i.placeholder = yer;
  i.maxLength = enCok;
  i.autocomplete = 'off';
  i.spellcheck = false;
  i.setAttribute('aria-label', yer);
  return i;
}

// Yarım kalan yazıyı yalnız bu telefonda saklar.
export function taslakli(g, api, ad) {
  g.dataset.taslak = ad;
  const eski = api.ozel.al(`taslak:${ad}`);
  if (typeof eski === 'string') g.value = eski;
  g.addEventListener('input', () => api.ozel.koy(`taslak:${ad}`, g.value));
  return g;
}
export const taslakSil = (api, ad) => api.ozel.koy(`taslak:${ad}`, '');

// Kutu + gönder düğmesi. hamle(metin) -> yollanacak hamle ya da null.
export function yaziForm(api, { yer, enCok, enAz = 1, ad, yazi, sinif = 'dugme-ana', hamle, ek }) {
  const i = taslakli(giris(yer, enCok), api, ad);
  const yolla = hamleDugme(api, yazi, sinif, () => {
    const metin = i.value.trim();
    if (metin.length < enAz) { i.focus(); return null; }
    const h = hamle(metin);
    if (h) taslakSil(api, ad);
    return h;
  });
  i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); yolla.click(); } });
  yaziyor(i, api);
  const f = oge('div', 'oy-form', i, oge('div', 'oy-ikili', yolla, ek));
  f.giris = i;
  return f;
}

// Canlı eşlik: çekirdek destekliyorsa küçük, gizli bilgi taşımayan ileti yollar.
export function anlik(api, olay) { if (typeof api.anlik === 'function') api.anlik(olay); }

function yaziyor(i, api) {
  let son = -Infinity;
  i.addEventListener('input', () => {
    const an = performance.now();
    if (an - son > 1500) { son = an; anlik(api, { t: 'yaziyor' }); }
  });
}

// Yalnız imza değişince yeniden kurar; odaktaki kutu ve imleç korunur.
export function tazele(kok, imza, kur) {
  const eski = kok.firstElementChild;
  if (eski && eski.oyunImza === imza) return false;
  const odak = kok.contains(document.activeElement) ? document.activeElement : null;
  const iz = odak && odak.dataset.taslak ? [odak.dataset.taslak, odak.selectionStart, odak.selectionEnd] : null;
  const kap = oge('div', 'oy');
  kap.oyunImza = imza;
  kur(kap);
  kok.replaceChildren(kap);
  if (iz) {
    const yeni = [...kap.querySelectorAll('[data-taslak]')].find((x) => x.dataset.taslak === iz[0]);
    if (yeni) { yeni.focus({ preventScroll: true }); yeni.setSelectionRange(iz[1], iz[2]); }
  }
  return true;
}

export const imzala = (g, api, ...ek) => JSON.stringify([{ ...g, kalanMs: 0, sayimMs: 0, olaylar: 0, olayNo: 0 }, api.adlar, ek]);

export const orta = (el) => {
  if (!el) return [window.innerWidth / 2, window.innerHeight / 2];
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};

// Ekranın ortasında kısa süre beliren damga. Dokunmayı engellemez.
export function damga(yazi, sinif = '', sure = 700) {
  const d = oge('div', `oy-damga ${sinif}`, yazi);
  d.setAttribute('aria-hidden', 'true');
  document.body.appendChild(d);
  const k = azalt()
    ? [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
    : [{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.9)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.25 },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%,-80%) scale(.9)' }];
  d.animate(k, { duration: sure, easing: 'ease-out', fill: 'both' });
  setTimeout(() => d.remove(), sure);
}

export function girsin(el, yon = 'alt', sure = 260, gecikme = 0) {
  if (!el) return;
  const y = { alt: 'translateY(26px)', sag: 'translateX(50px)', sol: 'translateX(-50px)', ust: 'translateY(-70px) rotate(-6deg)', kucuk: 'scale(.6)' }[yon];
  el.animate(azalt() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: y }, { opacity: 1, transform: 'none' }],
    { duration: azalt() ? 150 : sure, delay: gecikme, easing: 'cubic-bezier(.2,.8,.3,1.2)', fill: 'backwards' });
}

export function rekorYaz(r, puan) {
  if (r.yeni) return oge('div', 'oy-rekor', '🏆 Yeni rekor!');
  if (r.esit) return oge('div', 'oy-rekor', 'Rekorla aynı!');
  return oge('div', 'oy-not', r.eski === null ? `İlk rekorunuz: ${puan}` : `Rekor: ${r.eski}`);
}

export const puanSatiri = (ad, puan, sinif = '') => oge('div', `oy-bilgi ${sinif}`, oge('span', '', ad), oge('b', '', puan));

// Oyuncu yuvarlağı: koltuk rengi + adın ilk harfi (aynı harfte ilk iki harf).
export function pul(o, api, sinif = '') {
  const ad = Array.from(api.adlar[o]);
  const ayni = api.adlar.some((x, i) => i !== o && Array.from(x)[0]?.toLocaleUpperCase('tr') === ad[0]?.toLocaleUpperCase('tr'));
  const x = oge('span', `oy-pul oy-k${o} ${sinif}`, ad[0]?.toLocaleUpperCase('tr'), ayni ? ad[1] : null);
  x.title = api.adlar[o];
  return x;
}

// 3+ kişide üstteki oyuncu şeridi. Ekranın kalanı yeniden kurulmadan her çizimde tazelenir.
// s: { puan:[n], sira, im:[n] (köşe işareti) }
export function seritKoy(kok, g, api, s = {}) {
  const yer = kok.querySelector('.oy-serit');
  if (!yer) return;
  yer.replaceChildren(...api.adlar.map((ad, o) => {
    const cikti = !g.aktif[o];
    const kopuk = !cikti && api.bagli[o] === false;
    const im = kopuk ? '⚡' : (s.im && s.im[o]) || (s.sira === o ? '▶' : '');
    const x = oge('div', `oy-kisi ${s.sira === o ? 'sirada' : ''} ${cikti ? 'cikti' : ''} ${kopuk ? 'kopuk-kisi' : ''}`,
      pul(o, api), im ? oge('i', '', im) : null, oge('small', '', o === api.ben ? 'Sen' : ad), s.puan ? oge('b', '', s.puan[o]) : null);
    x.dataset.o = o;
    return x;
  }));
}
export const seritYeri = () => oge('div', 'oy-serit');

// Biri (ya da bu telefon) koptuğunda maç saati durur; ekrandaki süreler de durur.
export const macDurdu = (api) => !api.cevrimici || api.bagli.some((b, o) => b === false && !api.ayrilan.includes(o));
// Görünüm geldiğinden beri geçen oyun süresi; duraklama sayılmaz.
export function gecenSaat(api) {
  let kay = 0;
  let dur = null;
  return () => {
    const an = performance.now();
    if (macDurdu(api)) dur ??= an;
    else if (dur !== null) { kay += an - dur; dur = null; }
    return (dur ?? an) - api.alindi - kay;
  };
}

// Süresi olan aşamalarda küçük geri sayım; yalnız yazıyı tazeler.
let kucukSaat = 0;
export function kucukSayac(kok, g, api) {
  clearInterval(kucukSaat);
  const yer = kok.querySelector('.oy-kucuk-sayac');
  if (!yer) return;
  const gecen = gecenSaat(api);
  const vur = () => {
    if (!yer.isConnected) { clearInterval(kucukSaat); return; }
    const sn = typeof g.kalanMs === 'number' ? Math.max(0, Math.ceil((g.kalanMs - gecen()) / 1000)) : null;
    const durdu = macDurdu(api);
    yer.textContent = sn === null ? '' : durdu ? '⏸' : `⏳ ${sn}`;
    yer.classList.toggle('az', sn !== null && !durdu && sn <= 5);
  };
  vur();
  if (typeof g.kalanMs === 'number') kucukSaat = setInterval(vur, 250);
}
export const kucukSayacDur = () => clearInterval(kucukSaat);
export const kucukSayacYeri = () => oge('div', 'oy-kucuk-sayac sayac');

// Uzun beklemede beliren zil. Oyunu değiştirmez.
export function durtDugme(api, beklemeMs) {
  const b = dugme('Dürt 🔔', 'oy-ufak', () => {
    anlik(api, { t: 'durt' });
    b.disabled = true;
    setTimeout(() => { b.disabled = false; }, 10000);
  });
  b.hidden = true;
  setTimeout(() => { b.hidden = false; }, beklemeMs);
  return b;
}
export function durtuldu(ad, api) {
  damga(`🔔 ${ad} seni bekliyor`, 'oy-altin', 1200);
  api.titret([90, 120, 160]);
}

export function resim(ad, sinif = '') {
  const r = oge('img', sinif);
  r.alt = '';
  r.src = `./gorsel/${ad}.svg`;
  return r;
}

// ---- Birlikte bekleyiş ve sonuç (cekirdek/sahne.js). Sonuç burada bilinmez; kurucu süre dolunca yayınlar.

export const bekleyisKart = (ust, metin, ...alt) => oge('div', 'oy-bekleyis', oge('div', 'oy-baslik', ust), oge('div', 'oy-kart oy-bekleyis-kart', oge('div', 'oy-hedef', metin)), ...alt);

let suren = null;
// Her çizimde çağrılır: el varsa sahne sürer, null ise biter. Sonuç efekti bitirmeden önce çağrılmalı.
export function bekleyisSahne(el, g, api, metin) {
  if (el) suren = sahne.bekleyis(el, { kalanMs: g.kalanMs - (performance.now() - api.alindi), metin });
  else if (suren) { suren.dur(); suren = null; }
}

// "yazıyor" balonu: 3+ kişide şeritteki yuvarlağın, 2 kişide kartın üstünde.
// Aynı anda tek balon durur; kalabalıkta üst üste binmesin.
let balon = null;
export function balonDur(o = null) {
  if (!balon || (o !== null && balon.o !== o)) return;
  balon.soz.dur?.();
  balon = null;
}
export function balonGoster(el, o, tur, api) {
  if (!el) return;
  if (balon && balon.o !== o) balonDur();
  balon = { o, soz: sahne.rakipHareketi(el, { tur, ad: api.adlar[o] }) };
}
export const yaziyorGoster = (kok, o, api) =>
  balonGoster(kok.querySelector(`.oy-kisi[data-o="${o}"]`) || kok.querySelector('.bk-onun, .oy-kart'), o, 'yaziyor', api);
