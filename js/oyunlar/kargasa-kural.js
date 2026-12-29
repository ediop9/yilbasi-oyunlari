// Kargaşa Adası'nın kuralları (yalnız kurucuda işler, saf). Çizim kargasa.js içinde, mini oyunlar kargasa-mini.js içindedir.
import { tamsayi } from '../cekirdek/ortak.js';
import { MINILER, miniBul, botSkoru } from './kargasa-mini.js';

export const CAN = 30, KUPA_FIYAT = 25, ESYA_SINIRI = 4, BAHIS = 10;
export const KILIKLAR = ['Korsan', 'Astronot', 'Boksör', 'Ninja', 'Kaşif', 'Sihirbaz', 'Kovboy', 'Robot'];
// Her karakterin tek, sürekli çalışan yeteneği (yalnız ada oyununda)
export const YETENEK = [['Topçu', 'Saldırıların 3 fazla hasar verir'], ['Koruyucu Giysi', 'Aldığın her hasar 2 azalır'], ['Sağ Kroşe', 'Aynı kareye geldiğine 10 hasar verirsin'], ['Tüy Gibi', 'Kazıklı çukurlar ve kapanlar seni etkilemez'],
  ['Hazine Burnu', 'Altın karelerinden 2 fazla altın alırsın'], ['Şapkadan Eşya', 'Oyuna eşyayla başlar, her 5 turda bir eşya alırsın'], ['Gösteri', 'Mini oyun birinciliğinde 6 altın daha alırsın'], ['Kendini Onar', 'Her tur başında 3 can yenilersin']];
export const RENKLER = ['#ef4a53', '#2f8cf0', '#ffc22e', '#2fbf71', '#9b5cf0', '#ff8a2b'];

// ---- Yol: kıvrılan kıyı halkası, tepede kesişen ve kıyıyı kesen altı ara yol. Noktalardan eşit aralıklı kareler çıkar. ----
const egri = (l, kapali) => { // Catmull-Rom eğrisi, sık örneklenmiş
  const o = [], n = l.length, al = (i) => (kapali ? l[(i + n) % n] : l[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (kapali ? n : n - 1); i++) for (let q = 0; q < 20; q++) { const t = q / 20, [a, b, c, d] = [al(i - 1), al(i), al(i + 1), al(i + 2)]; o.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); }
  o.push(kapali ? l[0] : l[n - 1]);
  return o;
};
const bol = (l, adet) => { // eğriyi eşit parçalara böler, uçlar dahil
  const u = [0]; for (let i = 1; i < l.length; i++) u.push(u[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  return Array.from({ length: adet + 1 }, (_, k) => { const h = (k / adet) * u.at(-1); let i = 1; while (i < u.length - 1 && u[i] < h) i++; const t = (h - u[i - 1]) / (u[i] - u[i - 1] || 1); return [0, 1].map((m) => l[i - 1][m] + (l[i][m] - l[i - 1][m]) * t); });
};
const boyu = (l) => l.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
// Noktalar küçük taslakta yazılıdır; ada bu oranlarla uzar. ARALIK iki kare arasıdır.
export const BUYUT = [1.25, 1.95];
const buyut = ([x, z]) => [x * BUYUT[0], z * BUYUT[1]], ARALIK = 2.3;
const KIYI = egri([[0, 11.1], [3, 10.5], [5.3, 8.7], [4.7, 6.3], [6.5, 4.5], [7.6, 1.9], [6.1, -0.5], [7.2, -3], [6.7, -5.8], [4.5, -7.4], [4, -9.8], [1.2, -11.2], [-1.6, -10.3], [-3.4, -8.5], [-5.9, -7.7], [-7.1, -5], [-5.7, -2.6], [-7.2, -0.2], [-7.4, 2.6], [-5.3, 4.6], [-6.1, 7.2], [-4.2, 9.3], [-2.2, 10.8]].map(buyut), true);
export const CEVRE = Math.round(boyu(KIYI) / ARALIK), TEPE = CEVRE;
export const YER = [...bol(KIYI, CEVRE).slice(0, CEVRE), [0, 0]], SONRA = Array.from({ length: CEVRE }, (_, i) => [(i + 1) % CEVRE]);
SONRA.push([]);
const enYakin = (x, z, sinir = YER.length) => { let e = 0; for (let i = 1; i < sinir; i++) if (Math.hypot(YER[i][0] - x, YER[i][1] - z) < Math.hypot(YER[e][0] - x, YER[e][1] - z)) e = i; return e; };
export const ARAYOL = []; // { bas, ilk, ad }: ayrımın karesi, ara yolun ilk karesi, adı
for (const [ad, ...taslak] of [
  ['Tepe yolu', [4.7, 6.3], [2.9, 5], [2.9, 2.9], [1.1, 1.8], [0, 0]],
  ['Çimenlik', [0, 0], [-1.8, 1.4], [-1.9, 3.4], [-3.6, 4], [-5.3, 4.6]],
  ['Orman yolu', [0, 0], [0.1, -2.2], [-1.6, -3.6], [-1.1, -5.6], [-2, -7.2], [-3.4, -8.5]],
  ['Vadi yolu', [6.1, -0.5], [4.1, -1.3], [3.7, -3.4], [1.8, -4.6], [1.5, -6.8], [1.9, -8.9], [1.2, -11.2]],
  ['Patika', [-5.7, -2.6], [-3.7, -1.7], [-1.9, -0.7], [0, 0]],
  ['İskele yolu', [-5.3, 4.6], [-3.8, 6], [-1.8, 6.4], [-0.6, 8.3], [0, 11.1]],
  ['Kumul yolu', [3, 10.5], [2.1, 8.7], [1.5, 6.8], [2.9, 5]],
]) {
  const l = taslak.map(buyut), a = enYakin(...l[0]), b = enYakin(...l.at(-1)), c = egri([YER[a], ...l.slice(1, -1), YER[b]], false), adet = Math.max(2, Math.round(boyu(c) / ARALIK)), ilk = YER.length;
  bol(c, adet).slice(1, -1).forEach((p, i) => { YER.push(p); SONRA.push([i === adet - 2 ? b : ilk + i + 1]); });
  SONRA[a].push(ilk); ARAYOL.push({ bas: a, ilk, ad });
}
export const KARE_SAYISI = YER.length;
const bosYer = (tx, tz, sinir) => { const [x, z] = buyut([tx, tz]), l = YER.map((_, i) => i).filter((i) => i && i < sinir && SONRA[i].length === 1); return l.sort((a, b) => Math.hypot(YER[a][0] - x, YER[a][1] - z) - Math.hypot(YER[b][0] - x, YER[b][1] - z))[0]; };
export const KAPILAR = [bosYer(7.6, 1.9, CEVRE), bosYer(-7.1, -5, CEVRE)], DUKKANLAR = [bosYer(6.7, -5.8, CEVRE), bosYer(-6.1, 7.2, CEVRE)]; // geçitler birbirine açılır; dükkândan geçen alışveriş edebilir
export const DUZENEKLER = [bosYer(5.3, 8.7, CEVRE), bosYer(4.2, -9.4, CEVRE), bosYer(-7.4, 1.6, CEVRE), bosYer(-1.6, -3.6, 999)]; // basan haritadaki bir düzeneği çalıştırır
// Bariyeri inik ara yola girilmez.
export const acikYollar = (yer, bariyer = []) => { const l = SONRA[yer].filter((i) => !bariyer.some((b) => b.yer === i)); return l.length ? l : SONRA[yer]; };
export const uzaklik = (a, b, bariyer) => { // ileri doğru en kısa adım sayısı
  const g = new Map([[a, 0]]), s = [a];
  for (const i of s) { if (i === b) return g.get(i); for (const j of bariyer ? acikYollar(i, bariyer) : SONRA[i]) if (!g.has(j)) { g.set(j, g.get(i) + 1); s.push(j); } }
  return 99;
};

export const KARELER = {
  basla: 'İskele', altin: 'Altın: +3', diken: 'Kazıklı çukur: 6 hasar', esya: 'Hazine sandığı: bir eşya', sifa: 'Meyve tezgâhı: +8 can', sans: 'Şişedeki mesaj: şansına ne çıkarsa', kapi: 'Girdap: ötekine taşır', dukkan: 'Dükkân: geçerken uğranır', bahis: 'Düello: sıradaki mini oyuna 10 altın bahis', duzenek: 'Düzenek: haritadaki bir tuzağı çalıştırırsın',
};
// hedef: 'kisi' (menzil verilmişse ileri ya da geri o kadar kare), 'yok'
export const MEKANIZMA = {
  top: { ad: 'Kıyı topunu ateşle', anlat: 'Seçtiğin kişiye ve yanındaki karelerdekilere 8 hasar' },
  bariyer: { ad: 'Yolu kapat', anlat: 'Seçtiğin ara yol 2 tur boyunca kapanır' },
  yengec: { ad: 'Kapanları kur', anlat: 'Rakiplerinin önüne senin adına 3 kapan kurulur' },
};
export const ESYALAR = {
  balta: { ad: 'Hindistan Cevizi', anlat: '8 kare yakınındaki birinin kafasına atarsın: 10 hasar', hedef: 'kisi', menzil: 8, pay: 5, fiyat: 6 },
  kaya: { ad: 'Yuvarlanan Fıçı', anlat: 'Önündeki 14 karedeki herkesi devirir: 8 hasar', hedef: 'yok', pay: 4, fiyat: 6 },
  yagma: { ad: 'Korsan Kancası', anlat: 'Seçtiğin kişiden 7 altın çeker', hedef: 'kisi', pay: 4, fiyat: 5 },
  ejder: { ad: 'Gemi Topu', anlat: 'Nerede olursa olsun birine gülle atar: 14 hasar', hedef: 'kisi', pay: 2, fiyat: 11 },
  kalkan: { ad: 'Can Simidi', anlat: 'Gelen ilk saldırıyı boşa çıkarır', hedef: 'yok', pay: 3, fiyat: 6 },
  cift: { ad: 'Üçüncü Zar', anlat: 'Bu tur üç zar atarsın', hedef: 'yok', pay: 4, fiyat: 5 },
  tuzak: { ad: 'Çelik Kapan', anlat: '8 kare yakınında istediğin kareye kur: basan 10 hasar alır, 5 altını sana gelir', hedef: 'kare', menzil: 8, pay: 4, fiyat: 4 },
  iksir: { ad: 'Meyve Kokteyli', anlat: '15 can verir, arıları kovar', hedef: 'yok', pay: 3, fiyat: 5 },
  degis: { ad: 'Sihirli Ayna', anlat: 'Seçtiğin kişiyle yer değiştirirsin', hedef: 'kisi', pay: 2, fiyat: 9 },
  yildirim: { ad: 'Fırtına Bulutu', anlat: 'Senden başka herkese 6 hasar', hedef: 'yok', pay: 2, fiyat: 10 },
  zincir: { ad: 'Olta', anlat: 'Birini yakalayıp yanına çeker, 5 hasar verir', hedef: 'kisi', pay: 3, fiyat: 7 },
  zehir: { ad: 'Arı Kovanı', anlat: 'Arılar hedefi 3 tur kovalar, her tur 4 can yitirir', hedef: 'kisi', pay: 3, fiyat: 7 },
  pusula: { ad: 'Kaptan Pusulası', anlat: 'Kaç adım gideceğini sen seçersin (1-12)', hedef: 'sayi', pay: 2, fiyat: 10 },
  hirsiz: { ad: 'Yaramaz Papağan', anlat: 'Birinden rastgele bir eşya kapar, gagasıyla 4 hasar verir', hedef: 'kisi', pay: 3, fiyat: 7 },
};
// Herkesin önünde duran kişisel görev; bitince ödülü alınır, yenisi gelir.
export const GOREV_ODUL = 8;
export const GOREVLER = {
  altin: { ad: 'Altın karesine bas', n: 3 }, sandik: { ad: 'Hazine sandığı aç', n: 2 }, dukkan: { ad: 'Dükkândan eşya al', n: 1 }, vur: { ad: 'Rakiplerine hasar ver', n: 14 },
  mini: { ad: 'Mini oyunda birinci ol', n: 1 }, arayol: { ad: 'Ara yola sap', n: 2 }, esya: { ad: 'Eşya kullan', n: 2 }, hayalet: { ad: "Hayalet'in sandığını kap", n: 1 },
};
export const TEK_ZAR_ALTIN = 3, HAYALET_CALAR = 4;   // tek zar atan az ilerler ama altın alır
export const ODUL = { 2: [10, 4], 3: [10, 6, 3], 4: [10, 7, 4, 2], 5: [10, 8, 5, 3, 1], 6: [10, 8, 6, 4, 2, 1] };
export const DEV_ARALIK = 5, FINAL = 3;             // her 5. turda Dev Ahtapot; son 3 turda altın iki katı

// Olayların ekranda süreceği zaman. Kurucu sıradaki adıma, çizim de kuyruğun sonuna bununla varır.
export const ADIM_MS = 330;
const SURE = { mekanizma: 2300, bariyerAc: 900, alis: 1100, bahis: 1900, yenile: 700, tur: 2200, zar: 1600, kupa: 2900, kupaYeni: 1700, kare: 950, hasar: 1000, bayil: 1700, omuz: 900, kapi: 1300, esyaAl: 1100, sans: 1700, ada: 2600, esya: 1700, oduller: 1200, gorev: 1500, hayaletYendi: 2100 };
export const olaySuresi = (o) => (o.ad === 'yuru' ? o.yol.length * ADIM_MS + 200 : o.ad === 'hayalet' ? o.yol.length * 210 + 1000 : SURE[o.ad] ?? 700);

const sec = (l, ctx) => l[Math.floor(ctx.rastgele() * l.length)];
const kalanlar = (d) => d.kisiler.flatMap((k, p) => (k.cikti ? [] : [p]));
function olay(d, ad, veri = {}) {
  d.olayNo++;
  const o = { ...veri, olayNo: d.olayNo, ad };
  d.olaylar = [...d.olaylar, o].slice(-32);
  d.birikenMs += olaySuresi(o);
}
// Birikmiş canlandırma bitince `sonra` adımı işler.
function bekle(d, sonra, ctx, ek = 350) {
  d.asama = 'oynuyor'; d.sonra = sonra; d.bitis = ctx.simdi + d.birikenMs + ek; d.birikenMs = 0; d.no++;
  return d;
}
function gec(d, asama) { d.asama = asama; d.birikenMs = 0; d.no++; return d; }

const yeniGorev = (ctx, eski) => ({ id: sec(Object.keys(GOREVLER).filter((x) => x !== eski), ctx), say: 0 });
function gorevIlerle(d, p, id, ctx, m = 1) {
  const k = d.kisiler[p], g = k.gorev;
  if (!g || g.id !== id || k.cikti || d.mod !== 'tahta') return;
  g.say += m;
  if (g.say < GOREVLER[id].n) return;
  k.altin += GOREV_ODUL;
  olay(d, 'gorev', { p, id, odul: GOREV_ODUL });
  k.gorev = yeniGorev(ctx, id);
}
// Hayalet Kaptan her tur birkaç kare yürür, yolundakilerin altınını sandığına atar. Üstüne gelen sandığı kapar.
function hayaletYuru(d, ctx) {
  const h = d.hayalet;
  if (!h) return;
  const yol = [], calinan = [];
  for (let a = 3 + Math.floor(ctx.rastgele() * 5); a > 0; a--) { h.yer = sec(acikYollar(h.yer, d.bariyer), ctx); yol.push(h.yer); }
  for (const p of kalanlar(d)) { const k = d.kisiler[p], m = Math.min(HAYALET_CALAR, k.altin); if (k.yer && m && yol.includes(k.yer)) { k.altin -= m; h.sandik += m; calinan.push([p, m]); } }
  h.sandik += 1;
  olay(d, 'hayalet', { yol, calinan, sandik: h.sandik });
}
function hayaletYakala(d, p, ctx) {
  const h = d.hayalet, k = d.kisiler[p], miktar = h.sandik, l = SONRA.flatMap((_, i) => (i && !KAPILAR.includes(i) && kalanlar(d).every((q) => uzaklik(d.kisiler[q].yer, i) >= 7) ? [i] : []));
  k.altin += miktar;
  h.sandik = 4; h.yer = sec(l.length ? l : [TEPE], ctx);
  olay(d, 'hayaletYendi', { p, miktar, yer: h.yer });
  gorevIlerle(d, p, 'hayalet', ctx);
}

function esyaVer(d, p, ctx, neden) {
  const k = d.kisiler[p];
  if (k.esya.length >= ESYA_SINIRI) { k.altin += 3; olay(d, 'kare', { p, tur: 'altin', miktar: 3 }); return; }
  const geride = siralama(d).at(-1) === p && kalanlar(d).length > 1, torba = Object.entries(ESYALAR).flatMap(([id, e]) => Array(e.pay + (geride && (id === 'ejder' || id === 'yildirim' || id === 'yagma') ? 2 : 0)).fill(id));
  const id = sec(torba, ctx);
  k.esya.push(id);
  olay(d, 'esyaAl', { p, neden });                 // hangi eşya olduğu yalnız sahibine görünür
}
export const siralama = (d) => kalanlar(d).sort((a, b) => d.kisiler[b].kupa - d.kisiler[a].kupa || d.kisiler[b].altin - d.kisiler[a].altin || a - b);

// Can yitiren biraz altın da düşürür; vuran varsa o alır. Canı biten başlangıçta ayılır, kupalarını asla yitirmez.
function vur(d, p, miktar, kimden, ek = {}) {
  const k = d.kisiler[p], s = kimden >= 0 && kimden !== p ? d.kisiler[kimden] : null;
  if (s && k.kilik !== null && s.kilik === 0 && !ek.zehir) miktar += 3;
  if (k.kilik === 1) miktar = Math.max(1, miktar - 2);
  if (s && k.kalkan && !ek.zehir) { k.kalkan = false; olay(d, 'hasar', { p, miktar: 0, kimden, kalkan: true, ...ek }); return; }
  const giden = Math.min(k.can, miktar);
  k.can -= giden;
  let altin = Math.min(k.altin, k.can ? 2 : Math.max(2, Math.ceil(k.altin / 2)));
  k.altin -= altin;
  if (s) { s.altin += altin; s.hasar += giden; }
  olay(d, 'hasar', { p, miktar: giden, kimden, altin, ...ek });
  if (!k.can) { k.can = CAN; k.yer = 0; k.zehir = null; k.bayilma++; olay(d, 'bayil', { p, kimden }); }
}
function kupaKoy(d, ctx) {
  const l = SONRA.flatMap((_, i) => (i === 0 || KAPILAR.includes(i) || i === d.kupaYeri || d.kisiler.some((k) => !k.cikti && k.yer === i) ? [] : [i]));
  const uygun = l.filter((i) => { const u = Math.min(...kalanlar(d).map((p) => uzaklik(d.kisiler[p].yer, i))); return u >= 9 && u <= 24; });
  d.kupaYeri = sec(uygun.length ? uygun : l, ctx);
}

// ---- Tur akışı ----
function turBasla(d, ctx) {
  d.tur++;
  if (d.mod === 'mini') return miniHazirla(d, ctx);
  if (d.tur === 1) kupaKoy(d, ctx);
  olay(d, 'tur', { tur: d.tur, son: d.tur === d.turSayisi, final: d.tur === d.turSayisi - FINAL + 1 });
  for (const p of kalanlar(d)) {
    const k = d.kisiler[p];
    if (k.kilik === 7 && k.can < CAN) { const m = Math.min(3, CAN - k.can); k.can += m; olay(d, 'yenile', { p, miktar: m }); }
    if (k.kilik === 5 && d.tur % 5 === 1) esyaVer(d, p, ctx, 'yetenek');
    if (k.zehir) { const { kim } = k.zehir; if (--k.zehir.tur <= 0) k.zehir = null; vur(d, p, 4, kim, { zehir: true }); }
  }
  const acilan = d.bariyer.filter((b) => b.bitis <= d.tur);
  if (acilan.length) { d.bariyer = d.bariyer.filter((b) => b.bitis > d.tur); olay(d, 'bariyerAc', { yerler: acilan.map((b) => b.yer) }); }
  if (d.tur > 1) hayaletYuru(d, ctx);
  if (d.tur > 1 && d.tur % 3 === 0) adaOlayi(d, ctx);
  d.siraNo = -1;
  return bekle(d, 'siradaki', ctx, 0);
}
function adaOlayi(d, ctx) {
  const l = kalanlar(d), tur = sec(['yagmur', 'sarsinti', 'kupa', 'kutu', 'haydut', 'dalga', 'marti'], ctx);
  olay(d, 'ada', { tur });
  if (tur === 'yagmur') for (const p of l) d.kisiler[p].altin += 5;
  if (tur === 'haydut') { const s = siralama(d), a = d.kisiler[s[0]], m = Math.min(6, a.altin); a.altin -= m; d.kisiler[s.at(-1)].altin += m; }
  if (tur === 'kutu') { const p = siralama(d).at(-1); esyaVer(d, p, ctx, 'ada'); }
  if (tur === 'kupa') { kupaKoy(d, ctx); olay(d, 'kupaYeni', { yer: d.kupaYeri }); }
  if (tur === 'dalga' || tur === 'marti') { // dev dalga kıyı çemberini süpürür, martı sürüsü ortadakileri gagalar
    for (const p of l) if ((d.kisiler[p].yer >= TEPE) === (tur === 'marti')) vur(d, p, 8, -1, { ada: tur });
  }
  if (tur === 'sarsinti') { const yer = ctx.karistir(l.map((p) => d.kisiler[p].yer)); l.forEach((p, i) => { d.kisiler[p].yer = yer[i]; }); }
}
function siradaki(d, ctx) {
  do d.siraNo++; while (d.siraNo < d.sira.length && d.kisiler[d.sira[d.siraNo]].cikti);
  if (d.siraNo >= d.sira.length) return miniHazirla(d, ctx);
  d.kim = d.sira[d.siraNo]; d.kalan = 0; d.cift = false; d.sabitZar = 0; d.dukkan = null; d.ugradi = false; d.esyaKullandi = false; d.secim = null;
  // Verilen hasar her sıranın başında göreve sayılır.
  const k = d.kisiler[d.kim], n = k.hasar - (k.hasarSay ?? k.hasar);
  k.hasarSay = k.hasar;
  if (n > 0 && k.gorev?.id === 'vur') { gorevIlerle(d, d.kim, 'vur', ctx, n); if (k.gorev.id !== 'vur') return bekle(d, 'karar', ctx, 0); }
  return gec(d, 'karar');
}
function ilerle(d, ctx) {
  const p = d.kim, k = d.kisiler[p];
  let yol = [];
  const bosalt = () => { if (yol.length) olay(d, 'yuru', { p, yol }); yol = []; };
  while (d.kalan > 0 || (DUKKANLAR.includes(k.yer) && !d.ugradi && k.altin >= 4)) {
    if (DUKKANLAR.includes(k.yer) && !d.ugradi && !d.ilkAdim && k.altin >= 4) {
      bosalt(); d.ugradi = true;
      d.dukkan = ctx.karistir(Object.keys(ESYALAR)).slice(0, 3);
      return bekle(d, 'dukkan', ctx, 0);
    }
    if (d.kalan <= 0) break;
    d.ilkAdim = false;
    const l = acikYollar(k.yer, d.bariyer);
    if (l.length > 1 && d.secim === null) { bosalt(); return bekle(d, 'yon', ctx, 0); }
    const sapti = ARAYOL.some((x) => x.ilk === (l.length > 1 ? d.secim : l[0]));
    k.yer = l.length > 1 ? d.secim : l[0]; d.secim = null; d.kalan--;
    yol.push(k.yer);
    if (sapti && k.gorev?.id === 'arayol') { if (k.gorev.say + 1 >= GOREVLER.arayol.n) bosalt(); gorevIlerle(d, p, 'arayol', ctx); }
    if (k.yer === d.hayalet?.yer) { bosalt(); hayaletYakala(d, p, ctx); }
    if (k.yer === d.kupaYeri && k.altin >= KUPA_FIYAT) {
      bosalt();
      k.altin -= KUPA_FIYAT; k.kupa++;
      olay(d, 'kupa', { p, toplam: k.kupa });
      kupaKoy(d, ctx);
      olay(d, 'kupaYeni', { yer: d.kupaYeri });
    }
  }
  bosalt();
  if (k.gorev?.id === 'altin' && d.kareler[k.yer] === 'altin') gorevIlerle(d, p, 'altin', ctx);
  if (k.gorev?.id === 'sandik' && d.kareler[k.yer] === 'esya') gorevIlerle(d, p, 'sandik', ctx);
  const bayilma = k.bayilma, duzenek = d.kareler[k.yer] === 'duzenek';
  kareEtkisi(d, p, ctx);
  return bekle(d, duzenek && k.bayilma === bayilma ? 'mekanizma' : 'siradaki', ctx);
}
// İskeleye, girdaba, düzeneğe ve zaten tuzaklı karelere kapan kurulmaz.
const kapanOlur = (d, yer) => yer !== 0 && !['kapi', 'diken', 'duzenek'].includes(d.kareler[yer]) && !d.tuzaklar.some((t) => t.yer === yer);
export const kurulabilir = (d, p, yer, menzil = ESYALAR.tuzak.menzil) => kapanOlur(d, yer) && Math.min(uzaklik(d.kisiler[p].yer, yer), uzaklik(yer, d.kisiler[p].yer)) <= menzil;
function mekanizma(d, p, h, ctx) {
  const o = { p, ne: h.ne };
  if (h.ne === 'top') {
    const q = h.hedef;
    if (!tamsayi(q, 0, d.kisiler.length - 1) || q === p || d.kisiler[q].cikti) return null;
    const m = d.kisiler[q].yer, vurulan = kalanlar(d).filter((r) => r !== p && (r === q || Math.min(uzaklik(m, d.kisiler[r].yer), uzaklik(d.kisiler[r].yer, m)) <= 1));
    olay(d, 'mekanizma', { ...o, hedef: q, yer: m });
    for (const r of vurulan) vur(d, r, 8, p, { top: true });
  } else if (h.ne === 'bariyer') {
    if (!ARAYOL.some((x) => x.ilk === h.yer) || d.bariyer.some((b) => b.yer === h.yer)) return null;
    d.bariyer.push({ yer: h.yer, bitis: d.tur + 2 });
    olay(d, 'mekanizma', { ...o, yer: h.yer });
  } else if (h.ne === 'yengec') {
    const rakip = kalanlar(d).filter((q) => q !== p), l = SONRA.map((_, i) => i).filter((i) => kapanOlur(d, i) && rakip.some((q) => { const u = uzaklik(d.kisiler[q].yer, i); return u >= 2 && u <= 12; })), yerler = ctx.karistir(l).slice(0, 3);
    for (const yer of yerler) d.tuzaklar.push({ yer, kim: p });
    olay(d, 'mekanizma', { ...o, yerler });
  } else return null;
  return bekle(d, 'siradaki', ctx);
}
function kareEtkisi(d, p, ctx) {
  const k = d.kisiler[p], yer = k.yer, bayilma = k.bayilma;
  const i = d.tuzaklar.findIndex((t) => t.yer === yer && t.kim !== p);
  if (i >= 0 && k.kilik !== 3) {
    const [t] = d.tuzaklar.splice(i, 1), alinan = Math.min(5, k.altin);
    k.altin -= alinan; if (!d.kisiler[t.kim].cikti) d.kisiler[t.kim].altin += alinan;
    vur(d, p, 10, t.kim, { tuzak: true });
    if (k.bayilma !== bayilma) return;
  }
  const tur = d.kareler[yer];
  if (tur === 'altin') { const m = (3 + (k.kilik === 4 ? 2 : 0)) * (d.tur > d.turSayisi - FINAL ? 2 : 1); k.altin += m; olay(d, 'kare', { p, tur, miktar: m }); }
  if (tur === 'bahis' && !d.bahis && k.altin > 0) { const q = kalanlar(d).filter((x) => x !== p && d.kisiler[x].altin > 0).sort((a, b) => d.kisiler[b].altin - d.kisiler[a].altin)[0]; if (q !== undefined) { d.bahis = { p, q }; olay(d, 'bahis', { p, q }); } }
  if (tur === 'sifa') { const m = Math.min(8, CAN - k.can); k.can += m; olay(d, 'kare', { p, tur, miktar: m }); }
  if (tur === 'diken' && k.kilik !== 3) vur(d, p, 6, -1, { diken: true });
  if (tur === 'esya') esyaVer(d, p, ctx, 'kare');
  if (tur === 'kapi') { k.yer = KAPILAR.find((q) => q !== yer); olay(d, 'kapi', { p, yer: k.yer }); }
  if (tur === 'sans') sans(d, p, ctx);
  if (k.bayilma !== bayilma) return;
  for (const q of kalanlar(d)) if (q !== p && d.kisiler[q].yer === k.yer && k.yer !== 0) { olay(d, 'omuz', { p, q }); vur(d, q, k.kilik === 2 ? 10 : 5, p); }
}
function sans(d, p, ctx) {
  const k = d.kisiler[p], tur = sec(['altin6', 'altin6', 'eksi4', 'tamcan', 'esya', 'geri', 'herkes', 'yaniyor'], ctx);
  olay(d, 'sans', { p, tur });
  if (tur === 'altin6') k.altin += 6;
  if (tur === 'eksi4') k.altin = Math.max(0, k.altin - 4);
  if (tur === 'tamcan') k.can = CAN;
  if (tur === 'esya') esyaVer(d, p, ctx, 'sans');
  if (tur === 'geri') { k.yer = 0; olay(d, 'kapi', { p, yer: 0 }); }
  if (tur === 'herkes') for (const q of kalanlar(d)) if (q !== p) { const m = Math.min(2, d.kisiler[q].altin); d.kisiler[q].altin -= m; k.altin += m; }
  if (tur === 'yaniyor') vur(d, p, 5, -1);
}

export const menzilde = (d, p, q, menzil) => menzil === undefined || Math.min(uzaklik(d.kisiler[p].yer, d.kisiler[q].yer), uzaklik(d.kisiler[q].yer, d.kisiler[p].yer)) <= menzil;
function esyaKullan(d, p, h, ctx) {
  const k = d.kisiler[p], id = k.esya[h.i], e = ESYALAR[id];
  if (!e || d.esyaKullandi) return null;
  const q = h.hedef;
  if (e.hedef === 'kisi' && (!tamsayi(q, 0, d.kisiler.length - 1) || q === p || d.kisiler[q].cikti || !menzilde(d, p, q, e.menzil))) return null;
  if (id === 'tuzak' && (!tamsayi(h.yer, 1, KARE_SAYISI - 1) || !kurulabilir(d, p, h.yer))) return null;
  if (id === 'kalkan' && k.kalkan) return null;
  if (e.hedef === 'sayi' && !tamsayi(h.sayi, 1, 12)) return null;
  if (id === 'zincir' && k.yer === 0) return null;
  k.esya.splice(h.i, 1);
  d.esyaKullandi = true;
  gorevIlerle(d, p, 'esya', ctx);
  const o = { p, id, hedef: e.hedef === 'kisi' ? q : null };
  if (id === 'pusula') { d.sabitZar = h.sayi; d.cift = false; o.sayi = h.sayi; }
  if (id === 'kaya') { // tepede sağa sola ayrılmaz, düz gider
    o.yol = [];
    for (let i = k.yer, a = 0; a < 14; a++) { const l = SONRA[i]; i = i === TEPE && l.length > 1 ? sec(l, ctx) : l[0]; o.yol.push(i); }
  }
  if (id === 'tuzak') { d.tuzaklar.push({ yer: h.yer, kim: p }); o.yer = h.yer; }
  olay(d, 'esya', o);
  if (id === 'balta') vur(d, q, 10, p);
  if (id === 'ejder') vur(d, q, 14, p);
  // Can simidi oltayı, arıları ve papağanı da boşa çıkarır.
  const korundu = () => { if (!d.kisiler[q].kalkan) return false; d.kisiler[q].kalkan = false; olay(d, 'hasar', { p: q, miktar: 0, kimden: p, kalkan: true }); return true; };
  if (id === 'zincir' && !korundu()) { d.kisiler[q].yer = k.yer; vur(d, q, 5, p); }
  if (id === 'zehir' && !korundu()) d.kisiler[q].zehir = { tur: 3, kim: p };
  if (id === 'hirsiz' && !korundu()) { const c = d.kisiler[q].esya; if (c.length && k.esya.length < ESYA_SINIRI) { k.esya.push(c.splice(Math.floor(ctx.rastgele() * c.length), 1)[0]); olay(d, 'esyaAl', { p, neden: 'hirsiz' }); } vur(d, q, 4, p); }
  if (id === 'kaya') for (const r of kalanlar(d)) if (r !== p && (o.yol.includes(d.kisiler[r].yer) || d.kisiler[r].yer === k.yer)) vur(d, r, 8, p);
  if (id === 'yildirim') for (const r of kalanlar(d)) if (r !== p) vur(d, r, 6, p);
  if (id === 'yagma') { if (d.kisiler[q].kalkan) { d.kisiler[q].kalkan = false; olay(d, 'hasar', { p: q, miktar: 0, kimden: p, kalkan: true }); } else { const m = Math.min(7, d.kisiler[q].altin); d.kisiler[q].altin -= m; k.altin += m; olay(d, 'kare', { p, tur: 'altin', miktar: m }); } }
  if (id === 'degis') [k.yer, d.kisiler[q].yer] = [d.kisiler[q].yer, k.yer];
  if (id === 'kalkan') k.kalkan = true;
  if (id === 'iksir') { k.can = Math.min(CAN, k.can + 15); k.zehir = null; }
  if (id === 'cift') { d.cift = true; d.sabitZar = 0; }
  return bekle(d, 'karar', ctx, 150);
}

// ---- Mini oyunlar ----
function miniHazirla(d, ctx) {
  if (d.mod === 'tahta' && d.tur % DEV_ARALIK === 0) d.torba = ['dev', ...d.torba.filter((x) => x !== 'dev')];
  if (!d.torba.length) { d.torba = ctx.karistir(MINILER.map((m) => m.id).filter((id) => d.mod === 'mini' || id !== 'dev')); if (d.torba[0] === d.mini?.id) d.torba.push(d.torba.shift()); }
  d.mini = { id: d.torba.shift(), tohum: Math.floor(ctx.rastgele() * 2147483647) };
  d.hazir = d.kisiler.map(() => false); d.cesur = d.kisiler.map(() => false); d.skor = d.kisiler.map(() => null); d.sonuc = null;
  return gec(d, 'mini-hazir');
}
const hepsi = (d, l, ctx) => kalanlar(d).every((p) => l[p] !== null && l[p] !== false);
function miniBasla(d, ctx) {
  const m = miniBul(d.mini.id), n = d.kisiler.length;
  if (!m.canli) for (const p of kalanlar(d)) if (d.kisiler[p].bot) d.skor[p] = botSkoru(m, d.mini.tohum, p, n);
  // Kopan ya da uyuyan telefon turu kilitlemesin: süre + geri sayım + pay.
  d.bitis = ctx.simdi + (m.sure + 3 + 9) * 1000;
  gec(d, 'mini');
  return d;
}
function miniBitir(d, ctx) {
  const l = kalanlar(d), s = d.skor.map((x) => x ?? -1), tablo = ODUL[Math.max(2, Math.min(6, l.length))], dizi = [...l].sort((a, b) => s[b] - s[a]);
  const sonuc = [];
  dizi.forEach((p, i) => {
    const sira = i && s[dizi[i - 1]] === s[p] ? sonuc[i - 1].sira : i;
    sonuc.push({ p, sira, skor: s[p], odul: s[p] < 0 ? 0 : tablo[sira] ?? 0 });
  });
  const enSon = sonuc.at(-1).sira, kat = d.mod === 'tahta' && d.tur > d.turSayisi - FINAL ? 2 : 1;
  for (const x of sonuc) {
    const k = d.kisiler[x.p];
    x.cesur = d.cesur[x.p];
    if (x.cesur) x.odul = x.sira === enSon && enSon > 0 ? -Math.min(5, k.altin) : x.odul * 2;
    if (x.odul > 0) x.odul *= kat;
    if (x.sira === 0 && x.skor >= 0) { k.birinci++; gorevIlerle(d, x.p, 'mini', ctx); if (d.mod === 'tahta' && k.kilik === 6) x.odul += 6; }
    k.altin += x.odul;
  }
  // Dev Ahtapot'a en çok hasarı veren kupayı alır; bahis iki kişi arasında kapanır.
  d.devKupa = -1; d.bahisSonuc = null;
  if (d.mod === 'tahta' && d.mini.id === 'dev' && sonuc[0].skor > 0 && sonuc[1]?.sira !== 0) { d.devKupa = sonuc[0].p; d.kisiler[d.devKupa].kupa++; }
  if (d.bahis) {
    const a = sonuc.find((x) => x.p === d.bahis.p), b = sonuc.find((x) => x.p === d.bahis.q);
    if (a && b && a.sira !== b.sira) { const [kazanan, yitiren] = a.sira < b.sira ? [a.p, b.p] : [b.p, a.p], m = Math.min(BAHIS, d.kisiler[yitiren].altin); d.kisiler[yitiren].altin -= m; d.kisiler[kazanan].altin += m; d.bahisSonuc = { kazanan, yitiren, miktar: m }; }
    d.bahis = null;
  }
  d.sonuc = sonuc;
  d.sira = sonuc.map((x) => x.p);
  d.hazir = d.kisiler.map((k) => !!k.bot);
  if (d.mod === 'tahta') { const b = sonuc.filter((x) => x.sira === 0 && x.skor >= 0); if (b.length === 1) { esyaVer(d, b[0].p, ctx, 'mini'); } }
  d.bitis = ctx.simdi + 14000;
  return gec(d, 'mini-sonuc');
}
function sonucGec(d, ctx) {
  if (d.tur < d.turSayisi) return turBasla(d, ctx);
  if (d.mod === 'mini') return bitir(d);
  // Bitiş ödülleri: yalnız tek başına en iyi olana
  d.oduller = [];
  for (const [ad, alan] of [['Mini oyun kralı', 'birinci'], ['En sert vuran', 'hasar']]) {
    const l = kalanlar(d), en = Math.max(...l.map((p) => d.kisiler[p][alan])), kim = l.filter((p) => d.kisiler[p][alan] === en);
    if (en > 0 && kim.length === 1) { d.kisiler[kim[0]].kupa++; d.oduller.push({ ad, p: kim[0], deger: en }); }
  }
  d.bitis = ctx.simdi + 1500 + d.oduller.length * 2600;
  return gec(d, 'oduller');
}
function bitir(d) {
  const l = siralama(d), a = d.kisiler[l[0]], puan = (k) => (d.mod === 'mini' ? k.altin : k.kupa);
  d.bitti = { kazananlar: l.filter((p) => d.kisiler[p].kupa === a.kupa && d.kisiler[p].altin === a.altin), puanlar: d.kisiler.map(puan) };
  return gec(d, 'bitti');
}
function sonrakiAdim(d, ctx) {
  if (d.sonra === 'siradaki') return siradaki(d, ctx);
  if (d.sonra === 'yon' || d.sonra === 'karar' || d.sonra === 'dukkan' || d.sonra === 'mekanizma') return gec(d, d.sonra);
  return d;
}

const kareleriDag = (ctx) => {
  const kare = Array(KARE_SAYISI).fill(null), bos = SONRA.flatMap((_, i) => (i === 0 || KAPILAR.includes(i) || DUKKANLAR.includes(i) || DUZENEKLER.includes(i) ? [] : [i]));
  kare[0] = 'basla'; KAPILAR.forEach((i) => { kare[i] = 'kapi'; }); DUKKANLAR.forEach((i) => { kare[i] = 'dukkan'; }); DUZENEKLER.forEach((i) => { kare[i] = 'duzenek'; });
  const pay = [['esya', 0.19], ['diken', 0.17], ['sifa', 0.1], ['sans', 0.12], ['bahis', 0.06]].flatMap(([t, o]) => Array(Math.round(bos.length * o)).fill(t)), tur = [...pay, ...Array(bos.length - pay.length).fill('altin')];
  ctx.karistir(bos).forEach((i, k) => { kare[i] = tur[k]; });
  return kare;
};

// Ada büyümeden önce başlamış maç yeni haritaya taşınır: herkes iskeleye döner, altın, kupa ve eşyalar kalır.
// Görünüm de aynı sonucu bulsun diye kareler sabit bir sırayla dağıtılır.
function uyarla(eski) {
  if (eski.kareler.length === KARE_SAYISI) return eski;
  const d = JSON.parse(JSON.stringify(eski));
  let t = 71;
  const rastgele = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }, karistir = (l) => l.map((x) => [rastgele(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  d.kareler = kareleriDag({ rastgele, karistir });
  for (const k of d.kisiler) k.yer = 0;
  Object.assign(d, { tuzaklar: [], bariyer: [], kalan: 0, secim: null, dukkan: null, olaylar: [], hayalet: d.mod === 'tahta' ? { yer: TEPE, sandik: 4 } : null });
  if (d.kupaYeri >= 0) d.kupaYeri = SONRA.findIndex((_, i) => i > 10 && d.kareler[i] === 'altin');
  if (['yon', 'dukkan', 'mekanizma'].includes(d.asama)) d.asama = 'karar';
  if (['yon', 'dukkan', 'mekanizma'].includes(d.sonra)) d.sonra = 'karar';
  return d;
}

export const KURAL = {
  yeniMac(a, ctx) {
    const n = ctx.oyuncuSayisi, mod = a.mod === 'mini' ? 'mini' : 'tahta', tur = Number(a.tur);
    return {
      mod, harita: a.harita === 'gunbatimi' ? 'gunbatimi' : 'ada', turSayisi: [12, 24, 36].includes(tur) ? tur : 24, tur: 0, asama: 'sec', no: 1, sonra: null, bitis: 0, birikenMs: 0,
      kisiler: Array.from({ length: n }, () => ({ gorev: mod === 'tahta' ? yeniGorev(ctx) : null, hasarSay: 0, kilik: null, bot: false, yer: 0, can: CAN, altin: mod === 'mini' ? 0 : 10, kupa: 0, esya: [], kalkan: false, cikti: false, hasar: 0, birinci: 0, bayilma: 0, zehir: null })),
      hayalet: mod === 'tahta' ? { yer: TEPE, sandik: 4 } : null, kareler: kareleriDag(ctx), kupaYeri: -1, tuzaklar: [], bariyer: [], sira: ctx.karistir(Array.from({ length: n }, (_, i) => i)), siraNo: 0, kim: -1, kalan: 0, zar: null, secim: null, cift: false, sabitZar: 0, dukkan: null, ugradi: false, ilkAdim: false, bahis: null, bahisSonuc: null, devKupa: -1, esyaKullandi: false,
      torba: [], mini: null, hazir: [], cesur: [], skor: [], sonuc: null, oduller: [], olayNo: 0, olaylar: [],
    };
  },

  hamle(d, p, h, ctx) {
    d = uyarla(d);
    const k = d.kisiler[p];
    if (!k || k.cikti || d.asama === 'bitti') return null;
    if (h.tip === 'sec') {
      if (d.asama !== 'sec' || k.kilik !== null || !tamsayi(h.kilik, 0, KILIKLAR.length - 1) || d.kisiler.some((x) => x.kilik === h.kilik)) return null;
      k.kilik = h.kilik; k.bot = h.bot === true && p !== (ctx.yoneten ?? 0);
      return kalanlar(d).every((q) => d.kisiler[q].kilik !== null) ? turBasla(d, ctx) : d;
    }
    if (h.tip === 'hazir') {
      if ((d.asama !== 'mini-hazir' && d.asama !== 'mini-sonuc') || d.hazir[p]) return null;
      d.hazir[p] = true;
      if (d.asama === 'mini-hazir') { d.cesur[p] = h.cesur === true; return hepsi(d, d.hazir, ctx) ? miniBasla(d, ctx) : d; }
      return hepsi(d, d.hazir, ctx) ? sonucGec(d, ctx) : d;
    }
    if (h.tip === 'skor') {
      if (d.asama !== 'mini') return null;
      const gecerli = (x) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 5000;
      if (d.skor[p] === null) { if (!gecerli(h.skor)) return null; d.skor[p] = h.skor; }
      // Su Savaşı'nda botları kurucunun telefonu oynatır; sonucunu da o bildirir.
      if (p === (ctx.yoneten ?? 0) && h.botlar && typeof h.botlar === 'object') for (const q of kalanlar(d)) if (d.kisiler[q].bot && d.skor[q] === null && gecerli(h.botlar[q])) d.skor[q] = h.botlar[q];
      return hepsi(d, d.skor, ctx) ? miniBitir(d, ctx) : d;
    }
    if (p !== d.kim) return null;
    if (d.asama === 'karar') {
      if (h.tip === 'esya') return tamsayi(h.i, 0, ESYA_SINIRI - 1) ? esyaKullan(d, p, h, ctx) : null;
      if (h.tip !== 'zar') return null;
      const s = d.sabitZar, tek = h.tek === true && !s && !d.cift, zar = s ? (s > 6 ? [6, s - 6] : [s]) : Array.from({ length: d.cift ? 3 : tek ? 1 : 2 }, () => 1 + Math.floor(ctx.rastgele() * 6));
      d.zar = zar; d.cift = false; d.sabitZar = 0; d.ilkAdim = true; d.kalan = zar.reduce((a, b) => a + b, 0);
      if (tek) { k.altin += TEK_ZAR_ALTIN; olay(d, 'kare', { p, tur: 'altin', miktar: TEK_ZAR_ALTIN }); }
      olay(d, 'zar', { p, zar });
      return ilerle(d, ctx);
    }
    if (d.asama === 'yon' && h.tip === 'yon') {
      if (!acikYollar(k.yer, d.bariyer).includes(h.yer)) return null;
      d.secim = h.yer;
      return ilerle(d, ctx);
    }
    if (d.asama === 'mekanizma' && h.tip === 'mekanizma') return mekanizma(d, p, h, ctx);
    if (d.asama === 'dukkan' && h.tip === 'al') {
      const id = d.dukkan?.[h.i];
      if (h.i !== -1) {
        if (!tamsayi(h.i, 0, 2) || !id || k.altin < ESYALAR[id].fiyat || k.esya.length >= ESYA_SINIRI) return null;
        k.altin -= ESYALAR[id].fiyat; k.esya.push(id); olay(d, 'alis', { p, fiyat: ESYALAR[id].fiyat }); gorevIlerle(d, p, 'dukkan', ctx);
      }
      d.dukkan = null;
      return ilerle(d, ctx);
    }
    return null;
  },

  zaman(d, ctx) {
    d = uyarla(d);
    if (d.asama === 'oynuyor' && ctx.simdi >= d.bitis) return sonrakiAdim(d, ctx);
    if (d.asama === 'mini' && ctx.simdi >= d.bitis) return miniBitir(d, ctx);
    if (d.asama === 'mini-sonuc' && ctx.simdi >= d.bitis) return sonucGec(d, ctx);
    if (d.asama === 'oduller' && ctx.simdi >= d.bitis) return bitir(d);
    return null;
  },

  ayril(d, p, ctx) {
    d = uyarla(d);
    if (d.asama === 'bitti') return d;
    d.kisiler[p].cikti = true;
    d.tuzaklar = d.tuzaklar.filter((t) => t.kim !== p);
    const l = kalanlar(d);
    if (l.length < 2) return d.tur > 1 ? bitir(d) : null;
    if (d.asama === 'sec') return l.every((q) => d.kisiler[q].kilik !== null) ? turBasla(d, ctx) : d;
    if (d.asama === 'mini-hazir') return hepsi(d, d.hazir, ctx) ? miniBasla(d, ctx) : d;
    if (d.asama === 'mini') return hepsi(d, d.skor, ctx) ? miniBitir(d, ctx) : d;
    if (d.asama === 'mini-sonuc') return hepsi(d, d.hazir, ctx) ? sonucGec(d, ctx) : d;
    if (d.bahis && (d.bahis.p === p || d.bahis.q === p)) d.bahis = null;
    if (d.kim === p && ['karar', 'yon', 'dukkan', 'mekanizma'].includes(d.asama)) return siradaki(d, ctx);
    if (d.kim === p && d.asama === 'oynuyor') d.sonra = 'siradaki';
    return d;
  },

  gorunum(d, p, ctx) {
    d = uyarla(d);
    const benim = d.kim === p && !d.kisiler[p].cikti, secili = d.asama === 'mini-sonuc' || d.asama === 'mini';
    return {
      adim: String(d.no), mod: d.mod, harita: d.harita, asama: d.asama, tur: d.tur, turSayisi: d.turSayisi, kim: d.kim, kalan: d.kalan, cift: d.cift, esyaKullandi: d.esyaKullandi,
      kisiler: d.kisiler.map((k) => ({ kilik: k.kilik, bot: k.bot, yer: k.yer, can: k.can, altin: k.altin, kupa: k.kupa, esyaSayisi: k.esya.length, kalkan: k.kalkan, cikti: k.cikti, hasar: k.hasar, birinci: k.birinci, zehir: k.zehir?.tur ?? 0, gorev: k.gorev ?? null })), hayalet: d.hayalet ?? null,
      sabitZar: d.sabitZar, dukkan: d.asama === 'dukkan' ? d.dukkan : null, bahis: d.bahis, bahisSonuc: d.asama === 'mini-sonuc' ? d.bahisSonuc : null, devKupa: d.asama === 'mini-sonuc' ? d.devKupa : -1,
      esyalarim: d.kisiler[p].esya, kareler: d.kareler, kupaYeri: d.kupaYeri, tuzaklar: d.tuzaklar, bariyer: d.bariyer, sira: d.sira,
      mini: d.mini, hazir: d.hazir, cesur: secili ? d.cesur : null, bitirdi: d.asama === 'mini' ? d.skor.map((x) => x !== null) : null, sonuc: d.asama === 'mini-sonuc' ? d.sonuc : null,
      oduller: d.asama === 'oduller' || d.asama === 'bitti' ? d.oduller : null, siraSende: benim && ['karar', 'yon', 'dukkan', 'mekanizma'].includes(d.asama),
      olayNo: d.olayNo, olaylar: d.olaylar, bitti: d.bitti ?? null,
    };
  },
};
