// Çiz ve Tahmin Et: biri çizer, diğerleri canlı izleyip tahmin eder. 2-6 oyuncu.
// Çizim iki yoldan gider: anlık ileti çizginin oluşumunu gösterir (kaybolabilir); 'ciz' hamlesi kalıcıdır, son sözü o söyler.
// Bilinen sınır: kelime listesi her telefondadır, ama sıradaki kelime yalnız çizene ve bilene gider.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, orta, tamsayi } from '../cekirdek/ortak.js';
import { kopya, dizi, temizMetin, sade, etkinler, koltukKapat, macBitir, tazeSec, sahneYoneticisi, klavyeIzle, sayacKur, saatYaz, hazirKutusu, kisiAdi } from './uydur-bakalim.js';

// Renkler ve sözler. Çekirdek veriyi yalnız kurallara verdiği için ekran kendisi okur (dosya önbellektedir).
const R = (await (await fetch(new URL('../../veri/icerik-d.json', import.meta.url))).json()).cizTahmin;

const SURE = { sec: 12000, ciz: 75000, ilkBilis: 30000, ipucu: 25000, sonuc: 15000 };
const ZORLUK = ['kolay', 'orta', 'zor'], TAHMIN_BOYU = 40, EN_COK_TAHMIN = 80;
export const SINIR = { cizgi: 250, harf: 7000, nokta: 120, is: 30, paket: 4000 };

// ================================================================ Çizgi yazımı
// Izgara 0-255. İlk nokta 4 onaltılık karakter; sonrakiler 2 karakterlik fark (-32..31).
const A64 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';
const P_DUZENI = /^[0-9a-f]{4}(?:[0-9A-Za-z_-]{2}){0,119}$/;
const onalti = x => x.toString(16).padStart(2, '0');
export function yaz(noktalar) {
  let [x, y] = noktalar[0], s = onalti(x) + onalti(y);
  for (const [a, b] of noktalar.slice(1)) { s += A64[a - x + 32] + A64[b - y + 32]; x = a; y = b; }
  return s;
}
// Bozuksa null.
export function oku(p) {
  if (typeof p !== 'string' || p.length > 4 + 2 * (SINIR.nokta - 1) || !P_DUZENI.test(p)) return null;
  let x = parseInt(p.slice(0, 2), 16), y = parseInt(p.slice(2, 4), 16);
  const l = [[x, y]];
  for (let i = 4; i < p.length; i += 2) {
    x += A64.indexOf(p[i]) - 32; y += A64.indexOf(p[i + 1]) - 32;
    if (x < 0 || x > 255 || y < 0 || y > 255) return null;
    l.push([x, y]);
  }
  return l;
}
const cizgiGecerli = c => tamsayi(c[0], 1, 99999) && tamsayi(c[1], 0, 9999) && tamsayi(c[2], 0, 7) && tamsayi(c[3], 0, 2) && oku(c[4]) !== null;

const bosCizim = () => ({ sonNo: 0, cizgiler: [] });                    // çizgi: [no, jest, renk, kalınlık, p]
const doluluk = c => c.cizgiler.reduce((t, x) => t + x[4].length, 0);
const dolu = (c, ek = 0) => c.cizgiler.length >= SINIR.cizgi || doluluk(c) + ek > SINIR.harf;
// Bir işi çizime uygular. Kurucu da çizen de aynı işlevi kullanır, sonuç hep aynıdır. Sığmayan çizgi atılır ama no ilerler.
export function isUygula(c, is) {
  if (is[0] === 'c') { if (!dolu(c, is[5].length)) c.cizgiler.push(is.slice(1)); }
  else if (is[0] === 't') c.cizgiler = [];
  else { const j = c.cizgiler.at(-1)?.[1]; while (c.cizgiler.length && c.cizgiler.at(-1)[1] === j) c.cizgiler.pop(); }
  c.sonNo = is[1];
  return c;
}
function islerGecerli(isler, sonNo) {
  if (!Array.isArray(isler) || !isler.length || isler.length > SINIR.is) return false;
  let boy = 0;
  return isler.every((is, i) => {
    if (!Array.isArray(is) || is[1] !== sonNo + 1 + i) return false;
    if (is[0] === 'g' || is[0] === 't') return is.length === 2;
    if (is[0] !== 'c' || is.length !== 6 || !cizgiGecerli(is.slice(1))) return false;
    boy += is[5].length;
    return boy <= SINIR.paket;
  });
}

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
const PX = 768, OLCEK = PX / 256;

function cizgiCiz(k, c, noktalar = oku(c[4])) {
  if (!noktalar?.length) return;
  const q = v => (v + 0.5) * OLCEK;
  k.strokeStyle = k.fillStyle = R.renkler[c[2]].kod;
  k.lineWidth = R.kalinliklar[c[3]] * OLCEK;
  k.lineCap = k.lineJoin = 'round';
  k.beginPath();
  if (noktalar.length === 1) { k.arc(q(noktalar[0][0]), q(noktalar[0][1]), k.lineWidth / 2, 0, 7); k.fill(); return; }
  k.moveTo(q(noktalar[0][0]), q(noktalar[0][1]));
  for (let i = 1; i < noktalar.length - 1; i++) {
    const [x, y] = noktalar[i], [a, b] = noktalar[i + 1];
    k.quadraticCurveTo(q(x), q(y), q((x + a) / 2), q((y + b) / 2));
  }
  k.lineTo(q(noktalar.at(-1)[0]), q(noktalar.at(-1)[1]));
  k.stroke();
}

// Altta kalıcı çizgiler, üstte süren çizgi. goster() yalnız değişeni çizer.
export function tuvalKur() {
  const alt = e('canvas', { width: PX, height: PX, sinif: 'ct-kat' }), ust = e('canvas', { width: PX, height: PX, sinif: 'ct-kat', role: 'img', 'aria-label': 'Çizim' });
  const ka = alt.getContext('2d'), ku = ust.getContext('2d');
  const uc = e('span', { sinif: 'ct-uc', 'aria-hidden': 'true', metin: '✏️' });
  uc.hidden = true;
  let cizilen = [];
  return {
    el: e('div', { sinif: 'ct-tuval' }, alt, ust, uc), ust, alt,
    goster(cizgiler) {
      const ayni = cizilen.length <= cizgiler.length && cizilen.every((no, i) => cizgiler[i][0] === no);
      if (!ayni) { ka.clearRect(0, 0, PX, PX); cizilen = []; }
      for (const c of cizgiler.slice(cizilen.length)) cizgiCiz(ka, c);
      cizilen = cizgiler.map(c => c[0]);
    },
    // l: [[çizgi, noktalar]]
    gecici(l, ucGoster) {
      ku.clearRect(0, 0, PX, PX);
      for (const [c, n] of l) cizgiCiz(ku, c, n);
      const s = ucGoster && l.at(-1)?.[1].at(-1);
      uc.hidden = !s;
      if (s) uc.style.transform = `translate(${s[0] / 256 / 0.12 * 100}%, ${s[1] / 256 / 0.12 * 100 - 100}%)`;
    },
  };
}

// ================================================================ Ekran
const S = sahneYoneticisi();
const rastSoz = l => l[Math.floor(Math.random() * l.length)];            // yalnız süs
let tuval = null, kalem = null, izle = null, saat = null;

function ustKart(g) {
  S.kelime = e('div', { sinif: 'ct-kelime' });
  return e('div', { sinif: 'kart ct-ust' }, e('span', { sinif: 'rozet', metin: `${g.elNo + 1} / ${g.toplam}` }), S.kelime, S.saat = sayacKur());
}
const saatKur = (g, api) => saatYaz(S.saat, g, api);

function secSahnesi(g, api) {
  const ben = g.cizen === api.ben;
  const kartlar = ben ? g.secenekler.map((s, i) => {
    const b = dugme('', () => { b.classList.add('ct-sec-tamam'); S.api.hamle({ tip: 'sec', i }); }, 'ct-kart');
    b.append(e('span', { metin: s.k }), e('small', { metin: `${s.z} puan` }));
    b.style.animationDelay = `${i * 80}ms`;
    return b;
  }) : dizi(3, 0).map((_, i) => { const k = e('div', { sinif: 'ct-kart ct-kapali', 'aria-hidden': 'true', metin: '❔' }); k.style.animationDelay = `${i * 180}ms`; return k; });
  return {
    el: e('div', { sinif: 'ct-sahne' }, ustKart(g), e('h2', { sinif: 'orta', metin: ben ? 'Ne çizeceksin?' : `${api.adlar[g.cizen]} kelime seçiyor…` }), e('div', { sinif: 'ct-kartlar' }, kartlar),
      e('p', { sinif: 'soluk orta', metin: ben ? 'Zor kelime daha çok puan verir, ama kimse bilmezse hiç alamazsın.' : 'Çizim birazdan burada canlanacak.' })),
    yenile: saatKur,
  };
}

function kelimeYaz(g) {
  const w = S.kelime;
  if (g.kelime) { w.textContent = g.kelime; return; }
  w.replaceChildren(...g.kalip.map((n, i) => e('span', { sinif: 'ct-soz', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, j) => e('i', { metin: !i && !j && g.ilkHarf ? g.ilkHarf : '' })))),
    e('small', { metin: `${g.kalip.join('+')} harf` }));
}

// ---- Çizen
// Biten çizgiler kuyruğa girer; aynı anda yalnız bir paket yoldadır ve görünümdeki sonNo onu onaylar.
// Kuyruk api.ozel'de de durur: sayfa yenilense bile biten çizgi kaybolmaz.
function kalemKur(g, api) {
  const ad = `kuyruk:${g.elNo}`, eski = api.ozel.al(ad);
  const kl = { kuyruk: Array.isArray(eski) ? eski : [], sonNo: 0, jest: 0, renk: 0, kalin: 1, ucan: 0, sonPaket: -1e9, suren: null, sonAnlik: 0 };
  kl.buda = c => { kl.kuyruk = kl.kuyruk.filter(is => is[1] > c.sonNo); };
  kl.cizim = () => kl.kuyruk.reduce(isUygula, { sonNo: S.g.cizim.sonNo, cizgiler: [...S.g.cizim.cizgiler] });
  kl.sakla = () => S.api.ozel.koy(ad, kl.kuyruk);
  kl.goster = () => { const c = kl.cizim(); tuval.goster(c.cizgiler); kl.durum?.(c); };
  kl.buda(g.cizim);
  kl.sonNo = Math.max(g.cizim.sonNo, kl.kuyruk.at(-1)?.[1] ?? 0);
  kl.jest = Math.max(0, ...g.cizim.cizgiler.map(c => c[1]), ...kl.kuyruk.map(i => (i[0] === 'c' ? i[2] : 0)));
  kl.ekle = is => { kl.kuyruk.push(is); kl.sakla(); kl.goster(); kl.pompala(); };
  kl.pompala = () => {
    if (kalem !== kl || S.g?.asama !== 'ciz' || !kl.kuyruk.length) return;
    const an = performance.now(), n = S.g.aktif.filter(Boolean).length;
    if (kl.ucan > S.g.cizim.sonNo && an - kl.sonPaket < 6000) return;     // önceki paket yolda
    if (an - kl.sonPaket < Math.max(600, JSON.stringify(S.g.cizim).length * (n - 1) / 50)) return;
    const isler = [];
    let boy = 0;
    for (const is of kl.kuyruk) {
      boy += is[5]?.length ?? 0;
      if (isler.length === SINIR.is || boy > SINIR.paket) break;
      isler.push(is);
    }
    kl.ucan = isler.at(-1)[1]; kl.sonPaket = an;
    S.api.hamle({ tip: 'ciz', isler }, { kilitleme: false });
  };
  return kl;
}

const cizgiAc = (kl, nokta, ham = [nokta]) => { kl.suren = { no: ++kl.sonNo, noktalar: [nokta], ham }; };
const surenCizgi = kl => [kl.suren.no, kl.jest, kl.renk, kl.kalin, yaz(kl.suren.noktalar)];
function cizgiKapat(kl) {
  if (!kl.suren) return;
  const c = surenCizgi(kl);
  kl.suren = null;
  if (kalem !== kl) return;                                                // el bu arada bitti
  S.api.anlik({ t: 'c', c });
  tuval.gecici([]);
  kl.ekle(['c', ...c]);
}
// Hızlı çizgide örnekler seyrektir; aralarını düz değil eğri doldururuz ki köşelenmesin. Eğri bir sonraki örneği de
// bilmek istediğinden bir örnek geriden gelir; en uçtaki parça ekranda düz gösterilir, parmak kalkınca tamamlanır.
function noktaEkle(kl, x, y) {
  const h = kl.suren.ham, [a, b] = h.at(-1);
  if (Math.hypot(x - a, y - b) < 3) return;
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
  const m1 = teget(p0, p2), m2 = teget(p1, p3), adim = Math.max(1, Math.ceil(boy / 12));
  for (let i = 1; i <= adim; i++) {
    const t = i / adim, t2 = t * t, t3 = t2 * t;
    const n = [0, 1].map(e => Math.max(0, Math.min(255, Math.round((2 * t3 - 3 * t2 + 1) * p1[e] + (t3 - 2 * t2 + t) * m1[e] + (3 * t2 - 2 * t3) * p2[e] + (t3 - t2) * m2[e]))));
    const son = kl.suren.noktalar.at(-1);
    if (n[0] === son[0] && n[1] === son[1]) continue;
    if (kl.suren.noktalar.length >= SINIR.nokta) { const { ham } = kl.suren; cizgiKapat(kl); cizgiAc(kl, son, ham); }
    kl.suren.noktalar.push(n);
  }
}
function cizenSahnesi(g, api) {
  tuval = tuvalKur();
  tuval.el.classList.add('ct-cizilir');
  const kl = kalem = kalemKur(g, api), hedef = tuval.ust, kutu = tuval.el;
  let parmak = null;
  const yer = o => { const k = hedef.getBoundingClientRect(), s = v => Math.max(0, Math.min(255, Math.floor(v * 256))); return [s((o.clientX - k.left) / k.width), s((o.clientY - k.top) / k.height)]; };
  const goster = () => { if (kl.suren) tuval.gecici([[[0, 0, kl.renk, kl.kalin], [...kl.suren.noktalar, ...(kl.suren.ham.length > 1 ? [kl.suren.ham.at(-1)] : [])]]]); };
  hedef.addEventListener('pointerdown', o => {
    if (parmak !== null || o.button || kalem !== kl) return;
    o.preventDefault();
    if (dolu(kl.cizim())) { S.api.efekt.salla(kutu); return; }
    parmak = o.pointerId;
    try { hedef.setPointerCapture(parmak); } catch { /* yapay olayda olmaz */ }
    kl.jest++;
    cizgiAc(kl, yer(o));
    goster();
  });
  hedef.addEventListener('pointermove', o => {
    if (o.pointerId !== parmak || !kl.suren || kalem !== kl) return;
    const l = o.getCoalescedEvents?.() ?? [];
    for (const x of l.length ? l : [o]) noktaEkle(kl, ...yer(x));
    goster();
    const an = performance.now();
    if (an - kl.sonAnlik >= 120) { kl.sonAnlik = an; S.api.anlik({ t: 'c', c: surenCizgi(kl) }); }
  });
  const birak = o => { if (o.pointerId !== parmak) return; parmak = null; if (kalem === kl) sonParca(kl); cizgiKapat(kl); };
  for (const a of ['pointerup', 'pointercancel', 'lostpointercapture']) hedef.addEventListener(a, birak);

  // Eski tarayıcılarda touch-action yetmez; uzun basma menüsü de çizgiyi kesmesin.
  kutu.addEventListener('touchmove', o => { if (o.cancelable) o.preventDefault(); }, { passive: false });
  kutu.addEventListener('contextmenu', o => o.preventDefault());

  const renkler = R.renkler.map((r, i) => {
    const b = e('button', { type: 'button', sinif: 'ct-renk', 'aria-label': r.ad, tikla: () => { kl.renk = i; boya(); } });
    b.style.setProperty('--r', r.kod);
    return b;
  });
  const kalinlar = R.kalinliklar.map((k, i) => {
    const n = e('i'), b = e('button', { type: 'button', sinif: 'ct-arac', 'aria-label': ['İnce', 'Orta', 'Kalın'][i], tikla: () => { kl.kalin = i; boya(); } }, n);
    n.style.width = n.style.height = `${[5, 10, 18][i]}px`;
    return b;
  });
  const geri = e('button', { type: 'button', sinif: 'ct-arac', 'aria-label': 'Geri al', metin: '↩️', tikla: () => { if (!kl.suren && kl.cizim().cizgiler.length) kl.ekle(['g', ++kl.sonNo]); } });
  let emin = false;
  const eminDegil = () => { emin = false; temizle.textContent = '🗑️'; temizle.setAttribute('aria-label', 'Temizle'); };
  const temizle = e('button', { type: 'button', sinif: 'ct-arac', 'aria-label': 'Temizle', metin: '🗑️', tikla: () => {
    if (kl.suren || !kl.cizim().cizgiler.length) return;
    if (!emin) { emin = true; temizle.textContent = 'Emin?'; temizle.setAttribute('aria-label', 'Hepsini sil, emin misin?'); S.sonra(2500, eminDegil); return; }
    eminDegil();
    kl.ekle(['t', ++kl.sonNo]);
  } });
  function boya() {
    renkler.forEach((b, i) => { b.classList.toggle('secili', i === kl.renk); b.setAttribute('aria-pressed', i === kl.renk); });
    kalinlar.forEach((b, i) => { b.classList.toggle('secili', i === kl.kalin); b.setAttribute('aria-pressed', i === kl.kalin); b.style.setProperty('--r', R.renkler[kl.renk].kod); });
  }
  boya();
  const not = e('p', { sinif: 'soluk orta ct-not', role: 'status' });
  kl.durum = c => {
    const h = Math.max(doluluk(c) / SINIR.harf, c.cizgiler.length / SINIR.cizgi);
    not.textContent = dolu(c) ? 'Mürekkep bitti: geri al ya da temizle.' : h > 0.9 ? 'Mürekkep azalıyor…' : S.g.tahminSayisi ? `${S.g.tahminSayisi} tahmin geldi` : 'Harf ve rakam yazmak yok!';
  };
  return {
    el: e('div', { sinif: 'ct-sahne' }, ustKart(g), kutu, e('div', { sinif: 'ct-renkler' }, renkler), e('div', { sinif: 'ct-araclar' }, kalinlar, geri, temizle), not),
    yenile(y, a) { kl.buda(y.cizim); kl.sakla(); kelimeYaz(y); kl.goster(); saatKur(y, a); },
  };
}

// ---- İzleyen: gelen çizgi parça parça değil, akarak görünür.
function izleKur() {
  const iz = { gecici: new Map(), kare: 0 };
  iz.al = c => {
    if (!Array.isArray(c) || c.length !== 5 || !cizgiGecerli(c) || c[0] <= S.g.cizim.sonNo || c[0] > S.g.cizim.sonNo + 400) return;
    const x = iz.gecici.get(c[0]), n = oku(c[4]);
    if (x ? x.noktalar.length >= n.length : iz.gecici.size > 60) return;
    iz.gecici.set(c[0], { c, noktalar: n, gorunen: x?.gorunen ?? 1 });
    iz.kare ||= requestAnimationFrame(iz.ak);
  };
  const goster = () => tuval.gecici([...iz.gecici.values()].sort((a, b) => a.c[0] - b.c[0]).map(x => [x.c, x.noktalar.slice(0, x.gorunen)]), true);
  iz.ak = () => {
    iz.kare = 0;
    if (izle !== iz) return;
    let suruyor = false;
    for (const x of iz.gecici.values()) {
      const kalan = x.noktalar.length - x.gorunen;
      if (kalan > 0) { x.gorunen += Math.ceil(kalan / 7); suruyor = true; }
    }
    goster();
    if (suruyor) iz.kare = requestAnimationFrame(iz.ak);
  };
  iz.yenile = c => {
    for (const no of [...iz.gecici.keys()]) if (no <= c.sonNo) iz.gecici.delete(no);
    tuval.goster(c.cizgiler);
    goster();
  };
  return iz;
}

function izleSahnesi(g) {
  tuval = tuvalKur();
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
  const sahne = e('div', { sinif: 'ct-sahne ct-izleyen' }, ustKart(g), tuval.el, form, yanlislar, bildin);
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
        if (yeni.yakin) { a.titret(40); a.efekt.salla(form); }
      }
    },
  };
}

function sonucSahnesi(g, api, canli) {
  if (!g.kelime || !g.elPuan) return { el: e('div', { sinif: 'ct-sahne' }) };
  tuval = tuvalKur();
  tuval.goster(g.cizim.cizgiler);
  const bilindi = g.bilenler.length > 0;
  const harfler = [...g.kelime].map((h, i) => { const s = e('span', { metin: h === ' ' ? '\u00a0' : h }); if (canli) { s.classList.add('ct-don'); s.style.animationDelay = `${i * 60}ms`; } return s; });
  const cerceve = e('div', { sinif: 'ct-cerceve' + (bilindi ? '' : ' ct-yamuk') + (canli ? ' ct-canli' : '') }, tuval.el, e('p', { sinif: 'ct-etiket', metin: g.cizen === api.ben ? 'Ressam: sen' : `Ressam: ${api.adlar[g.cizen]}` }));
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
    if (oldu('basla')) api.titret(30);
    for (const o of olaylar) {
      if (o.ad !== 'bildi') continue;
      if (onceki?.width) api.efekt.paraUcur(onceki.left + onceki.width / 2, onceki.top + onceki.height / 2, ...orta(S.serit.cipler[o.k].el), 10);
      if (o.k === api.ben || g.cizen === api.ben) api.titret([60, 40, 60]);
    }
    if (oldu('sonuc') && !g.bilenler?.length) api.titret(80);
  },

  anlik(kok, oyuncu, olay) {
    if (S.kok !== kok || S.g?.asama !== 'ciz') return;
    if (olay.t === 'c' && oyuncu === S.g.cizen) izle?.al(olay.c);
    else if (olay.t === 'y') S.serit.yaziyor(oyuncu);
  },
  kapat() { clearInterval(saat); S.kapat(); tuval = kalem = izle = saat = null; },
};
