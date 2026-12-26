// Çiz ve Tahmin Et: biri çizer, diğerleri canlı izleyip tahmin eder. 2-6 oyuncu.
// Çizim iki yoldan gider: anlık ileti çizginin oluşumunu gösterir (kaybolabilir); 'ciz' hamlesi kalıcıdır, son sözü o söyler.
// Bilinen sınır: kelime listesi her telefondadır, ama sıradaki kelime yalnız çizene ve bilene gider.
import { cal } from '../cekirdek/ses.js';
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, orta, tamsayi } from '../cekirdek/ortak.js';
import { kopya, dizi, temizMetin, sade, etkinler, koltukKapat, macBitir, tazeSec, sahneYoneticisi, klavyeIzle, sayacKur, saatYaz, hazirKutusu, kisiAdi } from './uydur-bakalim.js';
import { PX, ARAC, EN_KALIN, SINIR, KAGIT, yaz, oku, serbestMi, sekilMi, komutGecerli, bosCizim, doluluk, dolu, kovaDolu, isUygula, islerGecerli, boyaciKur } from './ciz-motoru.js';

// Renkler ve sözler. Çekirdek veriyi yalnız kurallara verdiği için ekran kendisi okur (dosya önbellektedir).
const R = (await (await fetch(new URL('../../veri/icerik-d.json', import.meta.url))).json()).cizTahmin;

const SURE = { sec: 12000, ciz: 90000, ilkBilis: 30000, ipucu: 25000, sonuc: 15000 };
const ZORLUK = ['kolay', 'orta', 'zor'], TAHMIN_BOYU = 40, EN_COK_TAHMIN = 80;

// ================================================================ Kurallar
export function birHarfUzak(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, x = a.length, y = b.length;
  while (i < Math.min(x, y) && a[i] === b[i]) i++;
  while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
  return x - i <= 1 && y - i <= 1;
}
const kalipCikar = k => k.split(' ').map(s => [...s].length);
const tahminciler = d => etkinler(d).filter(i => i !== d.cizen);
const bildiMi = (d, i) => d.bilenler.some(b => b.o === i);

function asamaKoy(d, ctx, asama, ms) { d.asama = asama; d.bitis = ctx.simdi + ms; }

function elAc(d, ctx) {
  const n = d.aktif.length, kelimeler = ctx.veri.cizTahmin.kelimeler;
  const secenekler = ZORLUK.map((z, i) => ({ k: tazeSec(ctx, z, kelimeler[z].filter(k => !d.kullanilan.includes(k)), 1)[0], z: i + 1 }));
  d.kullanilan.push(...secenekler.map(s => s.k));
  Object.assign(d, { cizen: d.sira[d.elNo], secenekler, kelime: null, zorluk: 0, cizim: bosCizim(), bilenler: [], tahminler: Array.from({ length: n }, () => []), tahminSay: dizi(n, 0),
    ipucu: false, elPuan: dizi(n, 0), hazir: dizi(n, false) });
  asamaKoy(d, ctx, 'sec', SURE.sec);
  olayEkle(d, 'el');
}
function kelimeSec(d, ctx, i) {
  d.kelime = d.secenekler[i].k; d.zorluk = d.secenekler[i].z;
  asamaKoy(d, ctx, 'ciz', SURE.ciz);
  olayEkle(d, 'basla');
}
function sonucAc(d, ctx) {
  if (d.bilenler.length) {
    d.elPuan[d.cizen] += d.zorluk;
    if (tahminciler(d).length > 1 && tahminciler(d).every(i => bildiMi(d, i))) d.elPuan[d.cizen] += 1;
  }
  for (const b of d.bilenler) d.elPuan[b.o] += b.puan;
  d.puan = d.puan.map((p, i) => p + d.elPuan[i]);
  asamaKoy(d, ctx, 'sonuc', SURE.sonuc);
  olayEkle(d, 'sonuc');
}
function sonraki(d, ctx) {
  if (d.elNo >= d.sira.length - 1) macBitir(d);
  else { d.elNo++; elAc(d, ctx); }
}

function tahminEt(d, o, metin, ctx) {
  const t = sade(metin), k = sade(d.kelime);
  d.tahminSay[o]++;
  if (t !== k) {
    d.tahminler[o] = [...d.tahminler[o], { metin, yakin: k.length >= 4 && birHarfUzak(t, k) }].slice(-5);
    return d;
  }
  const kalan = d.bitis - ctx.simdi, ilk = !d.bilenler.length;
  d.bilenler.push({ o, puan: (kalan >= 50000 ? 3 : kalan >= 25000 ? 2 : 1) + (ilk && tahminciler(d).length > 1 ? 1 : 0) });
  olayEkle(d, 'bildi', { k: o });
  if (tahminciler(d).every(i => bildiMi(d, i))) sonucAc(d, ctx);
  else if (ilk) d.bitis = Math.min(d.bitis, ctx.simdi + SURE.ilkBilis);
  return d;
}

function gorunum(d, o, ctx) {
  const ben = o === d.cizen, acik = d.asama === 'sonuc' || d.asama === 'bitti', bildim = bildiMi(d, o);
  const g = {
    adim: `${d.elNo}:${d.asama}`, asama: d.asama, elNo: d.elNo, toplam: d.sira.length, cizen: d.cizen, aktif: d.aktif, puan: d.puan,
    kalanMs: Math.max(0, d.bitis - ctx.simdi), olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti, bildim, cizim: d.cizim,
    tamam: d.asama === 'sonuc' ? d.hazir : acik ? [] : d.aktif.map((_, i) => bildiMi(d, i)),
    siraSende: d.asama === 'sec' && ben,
  };
  if (d.asama === 'sec') { if (ben) g.secenekler = d.secenekler; return g; }
  if (!d.kelime) return g;                                              // kelime seçilmeden biten maç
  g.kalip = kalipCikar(d.kelime);
  if (acik || ben || bildim) { g.kelime = d.kelime; g.zorluk = d.zorluk; }
  if (d.asama === 'ciz') {
    if (d.ipucu) g.ilkHarf = [...d.kelime][0];
    if (ben) g.tahminSayisi = d.tahminSay.reduce((a, b) => a + b, 0);
    else { g.tahminlerim = d.tahminler[o]; g.tahminNo = d.tahminSay[o]; }
    if (bildim) g.kazandigim = d.bilenler.find(b => b.o === o).puan;
  }
  if (acik) { g.elPuan = d.elPuan; g.bilenler = d.bilenler.map(b => b.o); }
  return g;
}

// ================================================================ Tuval
// Altta boyacının tuvali, üstte süren çizginin ucu ve şekil önizlemesi. Tek kopyadır, sahneden sahneye taşınır (bellek büyük).
let tuval = null, tuvalTek = null;
function tuvalAl() {
  tuvalTek ??= tuvalKur();
  tuvalTek.sifirla();
  return tuvalTek;
}
function tuvalKur() {
  const alt = e('canvas', { width: PX, height: PX, sinif: 'ct-kat' }), ust = e('canvas', { width: PX, height: PX, sinif: 'ct-kat', role: 'img', 'aria-label': 'Çizim' });
  const ku = ust.getContext('2d'), b = boyaciKur(alt.getContext('2d'));
  const uc = e('span', { sinif: 'ct-uc', 'aria-hidden': 'true', metin: '✏️' }), kagit = e('div', { sinif: 'ct-kagit' }, alt, ust, uc);
  let kirli = false;
  const sil = () => { if (kirli) ku.clearRect(0, 0, PX, PX); kirli = false; };
  const hazirla = c => {
    sil(); kirli = true;
    ku.strokeStyle = ku.fillStyle = '#' + (c[2] === ARAC.silgi ? b.zemin ?? KAGIT : c[3]);
    ku.lineWidth = c[4] * 2; ku.lineCap = ku.lineJoin = 'round';
    ku.globalAlpha = c[2] === ARAC.keceli ? 0.6 : 1;
    ku.beginPath();
  };
  const ucYaz = s => { uc.hidden = !s; if (s) uc.style.transform = `translate(${s[0] / PX / 0.12 * 100}%, ${s[1] / PX / 0.12 * 100 - 100}%)`; };
  ucYaz(null);
  return {
    kagit, ust, renk: b.renk, ozet: b.ozet,
    sifirla() { b.canli([]); b.goster([]); sil(); ucYaz(null); kagit.style.transform = ''; kagit.style.backgroundColor = ''; },
    goster(cizgiler) { b.goster(cizgiler); kagit.style.backgroundColor = b.zemin ? '#' + b.zemin : ''; },
    // Süren serbest çizgiler; ek: parmağın kesinleşmemiş son yeri
    canli(l, ek, kalemUcu) {
      const u = b.canli(l), c = l.at(-1)?.c;
      sil();
      if (u && c && c[2] !== ARAC.firca) {
        hazirla(c);
        ku.moveTo(u[0][0], u[0][1]); ku.lineTo(u[1][0], u[1][1]);
        if (ek) ku.lineTo(ek[0], ek[1]);
        ku.stroke();
      }
      ucYaz(kalemUcu ? l.at(-1)?.n.at(-1) : null);
    },
    sekil(c, n) {
      if (!c) { sil(); return; }
      const [[x, y], [z, w]] = n;
      hazirla(c);
      if (c[2] === ARAC.cizgi) { ku.moveTo(x, y); ku.lineTo(z, w); }
      else if (c[2] === ARAC.kutu || c[2] === ARAC.doluKutu) ku.rect(Math.min(x, z), Math.min(y, w), Math.abs(z - x), Math.abs(w - y));
      else ku.ellipse((x + z) / 2, (y + w) / 2, Math.abs(z - x) / 2, Math.abs(w - y) / 2, 0, 0, 7);
      if (c[2] >= ARAC.doluKutu) ku.fill(); else ku.stroke();
    },
  };
}

// Kâğıt kutunun içinde yakınlaşır. Tek parmak "is"e gider; ikinci parmak değince tek parmak işi iptal olur ve iki parmak yakınlaştırır, kaydırır.
function kutuKur(is) {
  const sigdir = e('button', { type: 'button', sinif: 'ct-sigdir', 'aria-label': 'Ekrana sığdır', metin: '⤢ Sığdır', hidden: true });
  const kutu = e('div', { sinif: 'ct-tuval' }, tuval.kagit, sigdir), { style } = tuval.kagit, parmaklar = new Map();
  let s = 1, x = 0, y = 0, iki = false;
  const koy = () => {
    const w = kutu.clientWidth;
    x = Math.max(w * (1 - s), Math.min(0, x)); y = Math.max(w * (1 - s), Math.min(0, y));
    style.transform = s > 1 ? `translate(${x}px, ${y}px) scale(${s})` : '';
    sigdir.hidden = s <= 1;
  };
  // Kutu içindeki (a, b) noktası yerinde kalarak ölçek m katına çıkar.
  const olcekle = (m, a, b) => {
    const yeni = Math.max(1, Math.min(8, s * m));
    if (yeni < 1.02) { s = 1; x = y = 0; } else { x = a - (a - x) * yeni / s; y = b - (b - y) * yeni / s; s = yeni; }
    koy();
  };
  const ic = o => { const k = kutu.getBoundingClientRect(); return [o.clientX - k.left, o.clientY - k.top]; };
  const ikisi = () => { const [[a, b], [c, d]] = [...parmaklar.values()]; return [(a + c) / 2, (b + d) / 2, Math.hypot(a - c, b - d) || 1]; };
  sigdir.addEventListener('pointerdown', o => o.stopPropagation());
  sigdir.addEventListener('click', () => { s = 1; x = y = 0; koy(); });
  kutu.addEventListener('pointerdown', o => {
    if (o.button) return;
    o.preventDefault();
    try { kutu.setPointerCapture(o.pointerId); } catch { /* yapay olayda olmaz */ }
    parmaklar.set(o.pointerId, ic(o));
    if (parmaklar.size === 1) { iki = false; is.basla?.(o); }
    else if (!iki) { iki = true; is.iptal?.(); }
  });
  kutu.addEventListener('pointermove', o => {
    const eski = parmaklar.get(o.pointerId);
    if (!eski) return;
    if (parmaklar.size > 1) {
      const [a, b, u] = ikisi();
      parmaklar.set(o.pointerId, ic(o));
      const [c, d, v] = ikisi();
      x += c - a; y += d - b;
      olcekle(v / u, c, d);
      return;
    }
    const yeni = ic(o);
    parmaklar.set(o.pointerId, yeni);
    if (iki) return;                                                     // iki parmaktan geriye kalan çizmez
    if (is.kaydir) { x += yeni[0] - eski[0]; y += yeni[1] - eski[1]; koy(); } else is.surdur(o);
  });
  const birak = o => { if (!parmaklar.delete(o.pointerId) || parmaklar.size || iki) return; if (o.type === 'pointerup') is.bitir?.(o); else is.kes?.(); };
  for (const a of ['pointerup', 'pointercancel', 'lostpointercapture']) kutu.addEventListener(a, birak);
  kutu.addEventListener('wheel', o => { o.preventDefault(); olcekle(o.deltaY < 0 ? 1.2 : 1 / 1.2, ...ic(o)); }, { passive: false });
  // Eski tarayıcılarda touch-action yetmez; uzun basma menüsü de çizgiyi kesmesin.
  kutu.addEventListener('touchmove', o => { if (o.cancelable) o.preventDefault(); }, { passive: false });
  kutu.addEventListener('contextmenu', o => o.preventDefault());
  return kutu;
}

// ---- Kalem kutusundaki aletler. Rengi seçili renkten alan parçalar "b" sınıfındadır.
const SVG = 'http://www.w3.org/2000/svg';
function resim(kutu, ...parca) {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', kutu); s.setAttribute('aria-hidden', 'true');
  for (const [d, renk, kenar] of parca) {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    if (renk === 'b') p.setAttribute('class', 'b'); else p.setAttribute('fill', renk);
    if (kenar) for (const [a, v] of [['stroke', kenar], ['stroke-width', 3], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) p.setAttribute(a, v);
    s.append(p);
  }
  return s;
}
const ACIK = '#ffffff66', GOLGE = '#00000033', METAL = '#c9d2e6';
const ALETLER = [
  { ad: 'Kalem', arac: ARAC.kalem, kal: 5, p: [['M10 26L20 4L30 26V64H10Z', '#f3d6a4'], ['M16.5 11L20 4L23.5 11Q20 14 16.5 11Z', 'b'], ['M10 26Q13 21 16.7 26Q20 21 23.3 26Q27 21 30 26V64H10Z', 'b'], ['M10 26Q13 21 16.7 26V64H10Z', ACIK], ['M23.3 26Q27 21 30 26V64H23.3Z', GOLGE]] },
  { ad: 'Keçeli kalem', arac: ARAC.keceli, kal: 18, p: [['M14 16L16 6L26 3V16Z', 'b'], ['M11 16H29L31 30H9Z', '#e9edf8'], ['M8 30H32V64H8Z', 'b'], ['M8 30H14V64H8Z', ACIK], ['M27 30H32V64H27Z', GOLGE]] },
  { ad: 'Fırça', arac: ARAC.firca, kal: 13, p: [['M20 2Q31 16 27 28H13Q9 16 20 2Z', '#6a4327'], ['M20 2Q29 13 27 20Q20 24 13 20Q11 13 20 2Z', 'b'], ['M13 28H27L26 44H14Z', METAL], ['M13 32H27M13.5 38H26.5', 'none', '#8d99b8'], ['M14 44H26L25 64H15Z', '#b5452f']] },
  { ad: 'Sprey', arac: ARAC.sprey, kal: 14, p: [['M15 8H25V17H15Z', '#e9edf8'], ['M10 24Q10 17 16 17H24Q30 17 30 24Z', METAL], ['M8 24H32V64H8Z', 'b'], ['M8 24H13V64H8Z', ACIK], ['M28 24H32V64H28Z', GOLGE], ['M4 7h.1M9 4h.1M9 12h.1M4 15h.1', 'none', '#ffd25c']] },
  { ad: 'Silgi', arac: ARAC.silgi, kal: 22, p: [['M8 18Q8 8 18 8H22Q32 8 32 18V32H8Z', '#ff9db0'], ['M8 18Q8 8 18 8V32H8Z', '#ffc4cf'], ['M7 32H33V64H7Z', '#3a55b0'], ['M7 40H33V46H7Z', '#fff']] },
  { ad: 'Boya kovası', arac: ARAC.kova, p: [['M8 24Q20 2 32 24', 'none', '#8d99b8'], ['M5 26H35L31 64H9Z', METAL], ['M5 26H12L15 64H9Z', '#fff'], ['M4 26Q20 16 36 26Q36 32 31 31V44Q28 49 25 44V33Q20 35 15 33V38Q12 42 9 38V31Q4 32 4 26Z', 'b']] },
  { ad: 'Arka planı boya', arac: ARAC.zemin, p: [['M4 6H32V22H4Z', 'b'], ['M4 6H32V11H4Z', ACIK], ['M32 12H37V29H20V36', 'none', '#8d99b8'], ['M16 36H24V64H16Z', '#b5452f'], ['M16 36H19V64H16Z', '#ff9d7a']] },
  { ad: 'Şekiller', arac: ARAC.cizgi, kal: 5, p: [['M6 58V16L32 58Z', '#ffd25ccc', '#c27a1a'], ['M13 51V36L22 51Z', '#1b2a5c'], ['M20 12A8 8 0 1 0 36 12A8 8 0 1 0 20 12Z', 'b']] },
];
const SEKIL = 7;                                                         // ALETLER içindeki yeri
const SEKILLER = [[ARAC.cizgi, 'Düz çizgi', 'M5 27L27 5'], [ARAC.kutu, 'Dikdörtgen', 'M5 8H27V24H5Z'], [ARAC.daire, 'Daire', 'M4 16A12 10 0 1 0 28 16A12 10 0 1 0 4 16Z'],
  [ARAC.doluKutu, 'Dolu dikdörtgen', 'M5 8H27V24H5Z'], [ARAC.doluDaire, 'Dolu daire', 'M4 16A12 10 0 1 0 28 16A12 10 0 1 0 4 16Z']];

// ================================================================ Ekran
const S = sahneYoneticisi();
const rastSoz = l => l[Math.floor(Math.random() * l.length)];            // yalnız süs
let kalem = null, izle = null, saat = null;

function ustKart(g) {
  S.kelime = e('div', { sinif: 'ct-kelime' });
  return e('div', { sinif: 'ct-ust' }, e('span', { sinif: 'ct-el', metin: `${g.elNo + 1} / ${g.toplam}` }), S.kelime, S.saat = sayacKur());
}
const saatKur = (g, api) => saatYaz(S.saat, g, api);

function secSahnesi(g, api) {
  const ben = g.cizen === api.ben;
  const kartlar = ben ? g.secenekler.map((s, i) => {
    const b = dugme('', () => { b.classList.add('ct-sec-tamam'); S.api.hamle({ tip: 'sec', i }); }, 'ct-kart');
    b.append(e('span', { metin: s.k }), e('small', { metin: `${'★'.repeat(s.z)} ${s.z} puan` }));
    b.style.animationDelay = `${i * 80}ms`;
    return b;
  }) : dizi(3, 0).map((_, i) => { const k = e('div', { sinif: 'ct-kart ct-kapali', 'aria-hidden': 'true', metin: '?' }); k.style.animationDelay = `${i * 180}ms`; return k; });
  return {
    el: e('div', { sinif: 'ct-sahne' }, ustKart(g), e('div', { sinif: 'ct-masa ct-masa-sec' }, e('h2', { sinif: 'orta', metin: ben ? 'Ne çizeceksin?' : `${api.adlar[g.cizen]} kelime seçiyor…` }), e('div', { sinif: 'ct-kartlar' }, kartlar),
      e('p', { sinif: 'orta', metin: ben ? 'Zor kelime daha çok puan verir, ama kimse bilmezse hiç alamazsın.' : 'Çizim birazdan burada canlanacak. İki parmağınla yakınlaşabilirsin.' }))),
    yenile: saatKur,
  };
}

function kelimeYaz(g) {
  const w = S.kelime;
  if (g.kelime) { w.replaceChildren(e('b', { metin: g.kelime }), g.asama === 'ciz' && g.cizen === S.api.ben ? e('small', { metin: g.tahminSayisi ? `${g.tahminSayisi} tahmin geldi` : 'Harf ve rakam yazmak yok' }) : ''); return; }
  w.replaceChildren(...g.kalip.map((n, i) => e('span', { sinif: 'ct-soz', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, j) => e('i', { metin: !i && !j && g.ilkHarf ? g.ilkHarf : '' })))),
    e('small', { metin: `${g.kalip.join('+')} harf` }));
}

// ---- Çizen
// Biten komutlar kuyruğa girer; aynı anda yalnız bir paket yoldadır ve görünümdeki sonNo onu onaylar.
// Kuyruk api.ozel'de de durur: sayfa yenilense bile biten çizgi kaybolmaz.
const alet = { no: 0, sekil: ARAC.cizgi, renk: R.renkler[0].kod.slice(1), kal: ALETLER.map(a => a.kal ?? 1) };
function kalemKur(g, api) {
  const ad = `kuyruk:${g.elNo}`, eski = api.ozel.al(ad);
  const kl = { kuyruk: Array.isArray(eski) ? eski : [], sonNo: 0, jest: 0, ucan: 0, sonPaket: -1e9, suren: null, sonAnlik: 0, geriler: [], temizlenen: null };
  kl.buda = c => { kl.kuyruk = kl.kuyruk.filter(is => is[1] > c.sonNo); };
  kl.cizim = () => kl.kuyruk.reduce(isUygula, { sonNo: S.g.cizim.sonNo, cizgiler: [...S.g.cizim.cizgiler] });
  kl.sakla = () => S.api.ozel.koy(ad, kl.kuyruk);
  kl.goster = () => { const c = kl.cizim(); tuval.goster(c.cizgiler); if (kl.suren) kl.canli(); kl.durum?.(c); };
  kl.buda(g.cizim);
  kl.sonNo = Math.max(g.cizim.sonNo, kl.kuyruk.at(-1)?.[1] ?? 0);
  kl.jest = Math.max(0, ...g.cizim.cizgiler.map(c => c[1]), ...kl.kuyruk.map(i => (i[0] === 'c' ? i[2] : 0)));
  kl.ekle = (...isler) => { kl.kuyruk.push(...isler); kl.sakla(); kl.goster(); kl.pompala(); };
  // Yeni komut gelince yineleme geçmişi düşer.
  kl.unut = () => { kl.geriler = []; kl.temizlenen = null; };
  kl.komut = (arac, n, jest = ++kl.jest) => { kl.unut(); kl.ekle(['c', ++kl.sonNo, jest, arac, alet.renk, alet.kal[alet.no], yaz(arac, n)]); };
  const yeniden = l => kl.ekle(...l.map(c => ['c', ++kl.sonNo, ...c.slice(1)]));
  kl.geri = () => {
    const l = kl.cizim().cizgiler;
    if (kl.temizlenen && !l.length) { const t = kl.temizlenen; kl.temizlenen = null; yeniden(t); return; }
    if (!l.length) return;
    kl.geriler.push(l.filter(c => c[1] === l.at(-1)[1]));
    kl.ekle(['g', ++kl.sonNo]);
  };
  kl.yinele = () => { const t = kl.geriler.pop(); if (t) yeniden(t); };
  kl.temizle = () => { kl.temizlenen = kl.cizim().cizgiler; kl.geriler = []; kl.ekle(['t', ++kl.sonNo]); };
  kl.canli = () => { const s = kl.suren; if (s) tuval.canli([{ c: baslik(kl), n: s.noktalar }], s.ham.length > 1 ? s.ham.at(-1) : null); };
  kl.pompala = () => {
    if (kalem !== kl || S.g?.asama !== 'ciz' || !kl.kuyruk.length) return;
    const an = performance.now(), n = S.g.aktif.filter(Boolean).length;
    if (kl.ucan > S.g.cizim.sonNo && an - kl.sonPaket < 6000) return;     // önceki paket yolda
    if (an - kl.sonPaket < Math.max(600, JSON.stringify(S.g.cizim).length * (n - 1) / 50)) return;
    const isler = [];
    let boy = 0;
    for (const is of kl.kuyruk) {
      boy += is[6]?.length ?? 0;
      if (isler.length === SINIR.is || boy > SINIR.paket) break;
      isler.push(is);
    }
    kl.ucan = isler.at(-1)[1]; kl.sonPaket = an;
    S.api.hamle({ tip: 'ciz', isler }, { kilitleme: false });
  };
  return kl;
}

const baslik = kl => [kl.suren.no, kl.jest, kl.suren.arac, alet.renk, alet.kal[alet.no], yaz(kl.suren.arac, kl.suren.noktalar.slice(0, 1))];
const surenKomut = kl => [...baslik(kl).slice(0, 5), yaz(kl.suren.arac, kl.suren.noktalar)];
const cizgiAc = (kl, arac, nokta, ham = [nokta]) => { kl.suren = { arac, no: ++kl.sonNo, noktalar: [nokta], ham }; };
function cizgiKapat(kl) {
  if (!kl.suren) return;
  const c = surenKomut(kl);
  kl.suren = null;
  if (kalem !== kl) return;                                                // el bu arada bitti
  S.api.anlik({ t: 'c', c });
  tuval.canli([]);
  kl.unut();
  kl.ekle(['c', ...c]);
}
function noktaKoy(kl, n) {
  if (kl.suren.noktalar.length >= SINIR.nokta) { const { ham, arac, noktalar } = kl.suren; cizgiKapat(kl); cizgiAc(kl, arac, noktalar.at(-1), ham); }
  kl.suren.noktalar.push(n);
}
// Hızlı çizgide örnekler seyrektir; aralarını düz değil eğri doldururuz ki köşelenmesin. Eğri bir sonraki örneği de
// bilmek istediğinden bir örnek geriden gelir; en uçtaki parça ekranda düz gösterilir, parmak kalkınca tamamlanır.
function noktaEkle(kl, x, y, enAz) {
  const h = kl.suren.ham, [a, b] = h.at(-1);
  if (Math.hypot(x - a, y - b) < enAz) return;
  h.push([x, y]);
  if (h.length > 2) egri(kl, h.at(-4) ?? h.at(-3), h.at(-3), h.at(-2), h.at(-1));
  if (h.length > 4) h.shift();
}
function sonParca(kl) {
  const h = kl.suren?.ham;
  if (h?.length > 1) egri(kl, h.at(-3) ?? h.at(-2), h.at(-2), h.at(-1), h.at(-1));
}
function egri(kl, p0, p1, p2, p3) {
  const boy = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  const teget = (u, v) => { const t = [(v[0] - u[0]) / 2, (v[1] - u[1]) / 2], k = Math.min(1, boy / (Math.hypot(...t) || 1)); return [t[0] * k, t[1] * k]; };
  const m1 = teget(p0, p2), m2 = teget(p1, p3), adim = Math.max(1, Math.ceil(boy / 26));
  for (let i = 1; i <= adim; i++) {
    const t = i / adim, t2 = t * t, t3 = t2 * t;
    const n = [0, 1].map(j => Math.max(0, Math.min(PX - 1, Math.round((2 * t3 - 3 * t2 + 1) * p1[j] + (t3 - 2 * t2 + t) * m1[j] + (3 * t2 - 2 * t3) * p2[j] + (t3 - t2) * m2[j]))));
    // Eğri iki örnek arasında hızlanabilir; fark sığmazsa araya nokta girer.
    for (;;) {
      const son = kl.suren.noktalar.at(-1), dx = n[0] - son[0], dy = n[1] - son[1], m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 31);
      if (!m) break;
      noktaKoy(kl, m === 1 ? n : [son[0] + Math.round(dx / m), son[1] + Math.round(dy / m)]);
    }
  }
}

function cizenSahnesi(g, api) {
  tuval = tuvalAl();
  const kl = kalem = kalemKur(g, api);
  const ilet = e('p', { sinif: 'ct-ilet', role: 'status' });
  let iletSaati = 0, sekilBas = null, sonYer = null, dokunus = null, basim = 0, oynama = 0;
  const soyle = m => { ilet.textContent = m; ilet.classList.add('ct-gorun'); clearTimeout(iletSaati); iletSaati = setTimeout(() => ilet.classList.remove('ct-gorun'), 1800); };
  const yer = o => { const k = tuval.ust.getBoundingClientRect(), s = v => Math.max(0, Math.min(PX - 1, Math.floor(v * PX))); return [s((o.clientX - k.left) / k.width), s((o.clientY - k.top) / k.height)]; };
  const enAz = () => 2.4 * PX / tuval.ust.getBoundingClientRect().width;  // yakınlaşınca ince ayrıntı artar
  const arac = () => (alet.no === SEKIL ? alet.sekil : ALETLER[alet.no].arac);
  // İlk anda beklenir: ikinci parmak gelirse karşı tarafta boşuna leke görünmesin.
  const anlikYolla = c => { const an = performance.now(); if (an - kl.sonAnlik >= 125 && an - basim > 110) { kl.sonAnlik = an; S.api.anlik({ t: 'c', c: c() }); } };
  // Sprey parmak dururken de püskürür.
  const puskurt = () => {
    const z = setInterval(() => {
      if (kalem !== kl || kl.suren?.arac !== ARAC.sprey) { clearInterval(z); return; }
      const an = performance.now();
      if (an - basim < 120 || an - oynama < 45) return;
      noktaKoy(kl, kl.suren.noktalar.at(-1));
      kl.canli();
      anlikYolla(() => surenKomut(kl));
    }, 45);
  };
  const iptal = () => {
    if (kl.suren) { S.api.anlik({ t: 'i', no: kl.suren.no }); kl.sonNo = kl.suren.no - 1; kl.suren = null; tuval.canli([]); }
    if (sekilBas) { sekilBas = null; tuval.sekil(null); S.api.anlik({ t: 'i', no: kl.sonNo + 1 }); }
    dokunus = null;
  };
  const kutu = kutuKur({
    basla(o) {
      if (kalem !== kl) return;
      cekmece.hidden = true;
      if (dolu(kl.cizim())) { soyle('Boya bitti: geri al ya da temizle.'); S.api.efekt.salla(kutu); return; }
      const a = arac(), n = yer(o);
      basim = oynama = performance.now();
      if (a === ARAC.kova) { dokunus = [n, o.clientX, o.clientY]; return; }
      kl.jest++;
      if (sekilMi(a)) { sekilBas = sonYer = n; return; }
      cizgiAc(kl, a, n);
      kl.canli();
      if (a === ARAC.sprey) puskurt();
    },
    surdur(o) {
      if (kalem !== kl) return;
      if (sekilBas) {
        sonYer = yer(o);
        const c = [kl.sonNo + 1, kl.jest, arac(), alet.renk, alet.kal[SEKIL]];
        tuval.sekil(c, [sekilBas, sonYer]);
        anlikYolla(() => [...c, yaz(c[2], [sekilBas, sonYer])]);
        return;
      }
      if (!kl.suren) return;
      oynama = performance.now();
      const l = o.getCoalescedEvents?.() ?? [], az = enAz();
      for (const x of l.length ? l : [o]) noktaEkle(kl, ...yer(x), az);
      kl.canli();
      anlikYolla(() => surenKomut(kl));
    },
    bitir(o) {
      if (kalem !== kl) return;
      if (dokunus) {
        const [n, a, b] = dokunus;
        dokunus = null;
        if (Math.hypot(o.clientX - a, o.clientY - b) > 14) return;
        if (kovaDolu(kl.cizim())) { soyle('Kovadaki boya bitti.'); return; }
        S.api.titret(15);
        kl.komut(ARAC.kova, [n]);
      } else if (sekilBas) {
        const b = sekilBas;
        sekilBas = null;
        tuval.sekil(null);
        if (Math.hypot(sonYer[0] - b[0], sonYer[1] - b[1]) > 8) kl.komut(arac(), [b, sonYer], kl.jest);
        else S.api.anlik({ t: 'i', no: kl.sonNo + 1 });
      } else { sonParca(kl); cizgiKapat(kl); }
    },
    kes() { if (kl.suren) { sonParca(kl); cizgiKapat(kl); } else iptal(); },
    iptal,
  });
  kutu.classList.add('ct-cizilir');
  kutu.append(ilet);

  const aletler = ALETLER.map((a, i) => e('button', { type: 'button', sinif: 'ct-alet', 'aria-label': a.ad, tikla: () => {
    if (kl.suren || sekilBas) return;
    S.api.titret(8);
    if (a.arac === ARAC.zemin) { cekmece.hidden = true; if (!dolu(kl.cizim())) kl.komut(ARAC.zemin, [[0, 0]]); return; }
    cekmece.hidden = i !== SEKIL || (alet.no === SEKIL && !cekmece.hidden);
    if (alet.no !== i && i !== SEKIL) soyle(a.arac === ARAC.kova ? 'Kova: kapalı bir alana dokun' : a.ad);
    alet.no = i;
    boya();
  } }, resim('0 0 40 64', ...a.p)));
  const cekmece = e('div', { sinif: 'ct-cekmece', role: 'group', 'aria-label': 'Şekil seç', hidden: true }, SEKILLER.map(([a, ad, d]) => {
    const b = e('button', { type: 'button', sinif: 'ct-sekil', 'aria-label': ad, tikla: () => { alet.sekil = a; cekmece.hidden = true; soyle(ad); boya(); } }, resim('0 0 32 32', [d, a >= ARAC.doluKutu ? '#fff3dc' : 'none', '#fff3dc']));
    b.dataset.a = a;
    return b;
  }));
  const ozel = e('input', { type: 'color', 'aria-label': 'Özel renk', value: '#' + alet.renk }), ozelKap = e('label', { sinif: 'ct-renk ct-ozel' }, ozel);
  const renkler = R.renkler.map(r => {
    const b = e('button', { type: 'button', sinif: 'ct-renk', 'aria-label': r.ad, tikla: () => { alet.renk = r.kod.slice(1); boya(); } });
    b.style.setProperty('--c', r.kod);
    b.dataset.r = r.kod.slice(1);
    return b;
  });
  ozel.addEventListener('input', () => { if (/^#[0-9a-f]{6}$/i.test(ozel.value)) { alet.renk = ozel.value.slice(1).toLowerCase(); boya(); } });
  const kalin = e('input', { type: 'range', min: 1, max: EN_KALIN, sinif: 'ct-kalin', 'aria-label': 'Kalınlık' }), ornek = e('i');
  kalin.addEventListener('input', () => { alet.kal[alet.no] = Math.max(1, Math.min(EN_KALIN, Math.round(+kalin.value) || 1)); boya(); });
  const aracKur = (ad, im, is) => e('button', { type: 'button', sinif: 'ct-arac', 'aria-label': ad, metin: im, tikla: () => { if (!kl.suren && !sekilBas) is(); } });
  const geri = aracKur('Geri al', '↶', () => kl.geri()), yinele = aracKur('Yinele', '↷', () => kl.yinele());
  let emin = false;
  const eminDegil = () => { emin = false; temizle.textContent = 'Sil'; temizle.classList.remove('ct-emin'); };
  const temizle = aracKur('Hepsini temizle', 'Sil', () => {
    if (!emin) { emin = true; temizle.textContent = 'Emin?'; temizle.classList.add('ct-emin'); S.sonra(2500, eminDegil); return; }
    eminDegil();
    kl.temizle();
    soyle('Temizlendi. ↶ ile geri gelir.');
  });
  const kap = e('div', { sinif: 'ct-kutu' }, cekmece, e('div', { sinif: 'ct-aletler' }, aletler), e('div', { sinif: 'ct-renkler' }, ozelKap, renkler),
    e('div', { sinif: 'ct-araclar' }, e('span', { sinif: 'ct-ornek', 'aria-hidden': 'true' }, ornek), kalin, geri, yinele, temizle));
  function boya() {
    kap.style.setProperty('--r', '#' + alet.renk);
    aletler.forEach((b, i) => { b.classList.toggle('secili', i === alet.no); b.setAttribute('aria-pressed', i === alet.no); });
    for (const b of renkler) { b.classList.toggle('secili', b.dataset.r === alet.renk); b.setAttribute('aria-pressed', b.dataset.r === alet.renk); }
    ozelKap.classList.toggle('secili', !renkler.some(b => b.dataset.r === alet.renk));
    for (const b of cekmece.children) b.classList.toggle('secili', +b.dataset.a === alet.sekil);
    ozel.value = '#' + alet.renk;
    kalin.disabled = ALETLER[alet.no].arac === ARAC.kova;
    kalin.value = alet.kal[alet.no];
    ornek.style.width = ornek.style.height = `${Math.max(3, Math.min(30, alet.kal[alet.no] * 0.65))}px`;
  }
  boya();
  let uyarildi = false;
  kl.durum = c => {
    geri.disabled = !c.cizgiler.length && !kl.temizlenen?.length;
    yinele.disabled = !kl.geriler.length;
    temizle.disabled = !c.cizgiler.length;
    if (Math.max(doluluk(c) / SINIR.harf, c.cizgiler.length / SINIR.komut) > 0.88 && !uyarildi) { uyarildi = true; soyle('Boya azalıyor…'); }
  };
  return {
    el: e('div', { sinif: 'ct-sahne' }, ustKart(g), e('div', { sinif: 'ct-masa' }, kutu, kap)),
    yenile(y, a) { kl.buda(y.cizim); kl.sakla(); kelimeYaz(y); kl.goster(); saatKur(y, a); },
  };
}

// ---- İzleyen: gelen çizgi parça parça değil, akarak görünür.
function izleKur() {
  const iz = { canli: new Map(), oynayan: [], kare: 0, ilk: true, gorulen: new Set(), son: null };
  const iste = () => { iz.kare ||= requestAnimationFrame(iz.ak); };
  iz.al = c => {
    if (!komutGecerli(c) || c[2] > ARAC.doluDaire || c[0] <= S.g.cizim.sonNo || c[0] > S.g.cizim.sonNo + 400) return;
    const x = iz.canli.get(c[0]), n = oku(c[2], c[5]), uzar = x && serbestMi(c[2]) && x.c[2] === c[2] && String(x.n[0]) === String(n[0]);
    if (uzar ? x.n.length >= n.length : !x && iz.canli.size > 60) return;
    iz.canli.set(c[0], { c, n, gorunen: uzar ? x.gorunen : 1 });
    iste();
  };
  iz.iptal = no => { if (iz.canli.delete(no)) iste(); };
  // Taban, oynatılan ilk komuta kadar; üstünde oynayan (ya da canlı gelen) çizgiler.
  const goster = () => {
    const { cizgiler } = iz.son, o = iz.oynayan[0];
    tuval.goster(o ? cizgiler.slice(0, cizgiler.findIndex(c => c[0] === o.c[0])) : cizgiler);
    const l = (o ? [o] : [...iz.canli.values()]).sort((a, b) => a.c[0] - b.c[0]), sekiller = l.filter(x => sekilMi(x.c[2]));
    tuval.canli(l.filter(x => serbestMi(x.c[2])).map(x => ({ c: x.c, n: x.n.slice(0, x.gorunen) })), null, true);
    if (sekiller.length) tuval.sekil(sekiller.at(-1).c, sekiller.at(-1).n);
  };
  iz.ak = () => {
    iz.kare = 0;
    if (izle !== iz || !iz.son) return;
    let suruyor = false;
    const o = iz.oynayan[0];
    if (o) {
      suruyor = true;
      if (o.gorunen >= o.n.length) iz.oynayan.shift();
      else o.gorunen = Math.min(o.n.length, o.gorunen + Math.max(1, Math.ceil(o.n.length / o.kare)));
    } else for (const x of iz.canli.values()) {
      const kalan = x.n.length - x.gorunen;
      if (kalan > 0) { x.gorunen += Math.ceil(kalan / 7); suruyor = true; }
    }
    goster();
    if (suruyor) iste();
  };
  iz.yenile = cizim => {
    const yeni = cizim.cizgiler.filter(c => !iz.gorulen.has(c[0]));
    for (const c of yeni) iz.gorulen.add(c[0]);
    iz.oynayan = iz.oynayan.filter(o => cizim.cizgiler.some(c => c[0] === o.c[0]));
    // Canlı izlenmemiş yeni çizgi, çiziliyormuş gibi oynatılır. İlk açılışta ve toplu gelişte oynatılmaz.
    if (iz.ilk || yeni.length > 6) iz.oynayan = [];
    else for (const c of yeni) {
      const x = iz.canli.get(c[0]);
      if (!serbestMi(c[2]) || (x && x.gorunen >= x.n.length * 0.6)) continue;
      const n = oku(c[2], c[5]);
      if (n.length > 3) iz.oynayan.push({ c, n, gorunen: Math.min(x?.gorunen ?? 1, n.length), kare: x ? 12 : Math.min(60, 14 + n.length / 2) / Math.max(1, iz.oynayan.length) });
    }
    iz.ilk = false;
    for (const no of [...iz.canli.keys()]) if (no <= cizim.sonNo) iz.canli.delete(no);
    iz.son = cizim;
    goster();
    if (iz.oynayan.length) iste();
  };
  return iz;
}

function izleSahnesi(g) {
  tuval = tuvalAl();
  izle = izleKur();
  const kutu = e('input', { type: 'text', maxlength: TAHMIN_BOYU, autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'send', placeholder: 'Tahminin…', 'aria-label': 'Tahminin' });
  let sonGonderme = 0, gorulenNo = g.tahminNo;
  const gonder = () => {
    const metin = temizMetin(kutu.value, TAHMIN_BOYU), an = performance.now();
    if (!sade(metin) || an - sonGonderme < 500 || S.g.bildim) return;
    sonGonderme = an;
    kutu.value = '';
    S.api.hamle({ tip: 'tahmin', metin }, { kilitleme: false });
  };
  kutu.addEventListener('input', () => S.yaziyorum());
  kutu.addEventListener('keydown', o => { if (o.key === 'Enter' && !o.isComposing) { o.preventDefault(); gonder(); } });
  const yolla = dugme('Gönder', gonder, 'dugme-ana');
  yolla.addEventListener('pointerdown', o => o.preventDefault());         // klavye kapanmasın
  const form = e('div', { sinif: 'ct-form' }, kutu, yolla), yanlislar = e('div', { sinif: 'ct-yanlislar', 'aria-live': 'polite' });
  const bildin = e('p', { sinif: 'orta ct-bildin' });
  const sahne = e('div', { sinif: 'ct-sahne ct-izleyen' }, ustKart(g), e('div', { sinif: 'ct-masa' }, kutuKur({ kaydir: true }), form, yanlislar, bildin, e('div', { sinif: 'ct-sus', 'aria-hidden': 'true' }, [2, 0, 4, 1].map(i => resim('0 0 40 64', ...ALETLER[i].p)))));
  klavyeIzle(S, sahne);                                                   // klavye açılınca tuval küçülür, kaybolmaz

  return {
    el: sahne,
    yenile(y, a) {
      kelimeYaz(y);
      izle.yenile(y.cizim);
      saatKur(y, a);
      form.hidden = yanlislar.hidden = y.bildim;
      if (y.bildim && document.activeElement === kutu) kutu.blur();        // klavye kapansın
      bildin.hidden = !y.bildim;
      if (y.bildim && !bildin.textContent) bildin.textContent = `${rastSoz(R.dogruSozler)} +${y.kazandigim}`;
      const yeni = y.tahminNo > gorulenNo ? y.tahminlerim.at(-1) : null;
      gorulenNo = y.tahminNo;
      yanlislar.replaceChildren(...[...y.tahminlerim].reverse().map((t, i) => e('span', { sinif: 'ct-yanlis' + (t.yakin ? ' ct-yakin' : '') + (yeni && !i ? ' ct-yeni' : ''), metin: (t.yakin ? '🔥 ' : '') + t.metin })));
      if (yeni && !y.bildim) {
        kutu.placeholder = yeni.yakin ? rastSoz(R.yakinSozler) : 'Tahminin…';
        if (yeni.yakin) { cal('yanlis', { guc: 0.5 }); a.titret(40); a.efekt.salla(form); }
      }
    },
  };
}

function sonucSahnesi(g, api, canli) {
  if (!g.kelime || !g.elPuan) return { el: e('div', { sinif: 'ct-sahne' }) };
  tuval = tuvalAl();
  tuval.goster(g.cizim.cizgiler);
  const bilindi = g.bilenler.length > 0;
  const harfler = [...g.kelime].map((h, i) => { const s = e('span', { metin: h === ' ' ? '\u00a0' : h }); if (canli) { s.classList.add('ct-don'); s.style.animationDelay = `${i * 60}ms`; } return s; });
  const cerceve = e('div', { sinif: 'ct-cerceve' + (bilindi ? '' : ' ct-yamuk') + (canli ? ' ct-canli' : '') }, kutuKur({ kaydir: true }), e('p', { sinif: 'ct-etiket', metin: g.cizen === api.ben ? 'Ressam: sen' : `Ressam: ${api.adlar[g.cizen]}` }));
  const hazir = g.asama === 'bitti' ? null : hazirKutusu(S);
  return {
    el: e('div', { sinif: 'ct-sahne' }, e('h2', { sinif: 'orta ct-acilan', 'aria-label': g.kelime }, harfler), cerceve,
      e('p', { sinif: 'orta', metin: bilindi ? `🎯 Bilen: ${g.bilenler.map(i => kisiAdi(api, i)).join(', ')}` : rastSoz(R.sureSozler) }),
      e('div', { sinif: 'ct-puanlar' }, g.elPuan.flatMap((p, i) => (p ? [e('span', { sinif: 'rozet', metin: `${kisiAdi(api, i)} +${p}` })] : []))), hazir?.el),
    yenile(y, a) { hazir?.yenile(y, a); },
  };
}

export default {
  id: 'ciz-tahmin', ad: 'Çiz ve Tahmin Et', emoji: '🎨', ozet: 'Biri çizer, diğerleri kelimeyi bulur.',
  nasil: n => 'Sırası gelen üç kelimeden birini seçip çizer, harf yazmak yasaktır. Diğerleri çizimi canlı izler ve istediği kadar tahmin yazar; erken bilen daha çok puan alır. Çizen, kelimesi bilinirse zorluğu kadar puan alır.'
    + (n > 2 ? ' İlk bilene +1, herkes bilirse çizene +1 verilir.' : ''),
  uzaktan: 'tam', veri: './veri/icerik-d.json', enAz: 2, enCok: 6,
  ayarlar: [{ id: 'tur', ad: 'Kişi başı çizim', varsayilan: 0, secenekler: [{ deger: 0, ad: 'Otomatik' }, { deger: 1, ad: '1' }, { deger: 2, ad: '2' }, { deger: 3, ad: '3' }] }],

  yeniMac(ayarlar, ctx) {
    const n = ctx.oyuncuSayisi, tur = ayarlar.tur || (n === 2 ? 3 : n <= 4 ? 2 : 1), bas = tamsayi(ctx.baslayan, 0, n - 1) ? ctx.baslayan : 0;
    const d = { elNo: 0, sira: Array.from({ length: n * tur }, (_, i) => (bas + i) % n), kullanilan: [], aktif: dizi(n, true), puan: dizi(n, 0), olaylar: [], olayNo: 0, bitti: null };
    elAc(d, ctx);
    return d;
  },

  hamle(d0, o, h, ctx) {
    const d = kopya(d0);
    if (!d.aktif[o]) return null;
    if (h.tip === 'sec' && d.asama === 'sec' && o === d.cizen && tamsayi(h.i, 0, 2)) { kelimeSec(d, ctx, h.i); return d; }
    if (h.tip === 'ciz' && d.asama === 'ciz' && o === d.cizen) {
      if (!islerGecerli(h.isler, d.cizim.sonNo)) return null;
      h.isler.reduce(isUygula, d.cizim);
      return d;
    }
    if (h.tip === 'tahmin' && d.asama === 'ciz' && o !== d.cizen && !bildiMi(d, o) && d.tahminSay[o] < EN_COK_TAHMIN) {
      const m = temizMetin(h.metin, TAHMIN_BOYU);
      return sade(m) ? tahminEt(d, o, m, ctx) : null;
    }
    if (h.tip === 'hazir' && d.asama === 'sonuc' && !d.hazir[o]) {
      d.hazir[o] = true;
      if (etkinler(d).every(i => d.hazir[i])) sonraki(d, ctx);
      return d;
    }
    return null;
  },

  zaman(d0, ctx) {
    if (d0.bitti) return null;
    const ipucu = d0.asama === 'ciz' && !d0.ipucu && d0.bitis - ctx.simdi <= SURE.ipucu;
    if (ctx.simdi < d0.bitis && !ipucu) return null;
    const d = kopya(d0);
    if (ipucu) d.ipucu = true;
    if (ctx.simdi < d.bitis) return d;
    if (d.asama === 'sec') kelimeSec(d, ctx, 0);
    else if (d.asama === 'ciz') sonucAc(d, ctx);
    else if (d.asama === 'sonuc') sonraki(d, ctx);
    return d;
  },

  ayril(d0, o, ctx) {
    const d = kopya(d0);
    if (koltukKapat(d, o)) return d;
    const cizdigi = d.cizen === o && (d.asama === 'sec' || d.asama === 'ciz');
    d.sira = d.sira.filter((x, i) => i <= d.elNo || x !== o);
    if (cizdigi) sonraki(d, ctx);                                          // yarım el puansız geçer
    else if (d.asama === 'ciz' && tahminciler(d).every(i => bildiMi(d, i))) sonucAc(d, ctx);
    else if (d.asama === 'sonuc' && etkinler(d).every(i => d.hazir[i])) sonraki(d, ctx);
    return d;
  },

  gorunum,

  ciz(kok, g, api) {
    const olaylar = api.yeniOlaylar(g.olaylar), oldu = ad => olaylar.some(o => o.ad === ad);
    const anahtar = `${g.elNo}:${g.asama}`, onceki = kok.querySelector('.ct-tuval')?.getBoundingClientRect();
    const degisti = S.anahtar !== anahtar || S.kok !== kok;
    if (degisti) tuval = kalem = izle = null;
    S.ciz(kok, g, api, anahtar, () => (g.asama === 'sec' ? secSahnesi(g, api) : g.asama === 'ciz' ? (g.cizen === api.ben ? cizenSahnesi(g, api) : izleSahnesi(g)) : sonucSahnesi(g, api, oldu('sonuc'))));
    if (degisti) {
      scrollTo(0, 0);
      clearInterval(saat);
      saat = kalem ? setInterval(() => kalem?.pompala(), 150) : null;
    }
    if (oldu('basla')) { cal('sira'); api.titret(30); }
    for (const o of olaylar) {
      if (o.ad !== 'bildi') continue;
      if (onceki?.width) api.efekt.paraUcur(onceki.left + onceki.width / 2, onceki.top + onceki.height / 2, ...orta(S.serit.cipler[o.k].el), 10);
      if (o.k === api.ben || g.cizen === api.ben) api.titret([60, 40, 60]);
    }
    if (oldu('sonuc') && !g.bilenler?.length) { cal('zil'); api.titret(80); }
  },

  anlik(kok, oyuncu, olay) {
    if (S.kok !== kok || S.g?.asama !== 'ciz') return;
    if (olay.t === 'c' && oyuncu === S.g.cizen) izle?.al(olay.c);
    else if (olay.t === 'i' && oyuncu === S.g.cizen) izle?.iptal(olay.no);
    else if (olay.t === 'y') S.serit.yaziyor(oyuncu);
  },
  kapat() { clearInterval(saat); S.kapat(); tuvalTek?.sifirla(); tuval = kalem = izle = saat = null; },
};
