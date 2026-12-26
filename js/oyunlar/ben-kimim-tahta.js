// Ben Kimim, "Tahtalı" tür (2-6 kişi): dört katlı ahşap rafta seçilen moddan 28 kart. Dokunulan tahta arkaya devrilir, yeniden dokununca kalkar.
// Hangi tahtaların indiği yalnız bu telefonda durur (api.ozel). Karşıya yalnız ayakta kalan tahta sayısı gider.
import { cal } from '../cekirdek/ses.js';
import { dizi, hamleDugme, havuzdan, kullanildi, oge, TITRE } from './ortak-anlatma.js';
import { agirlikliSec, modBul, tumKartlar, unluSuz } from './ben-kimim-masa.js';
import { FOTO, FOTO_SUTUN } from './ben-kimim-foto.js';

const KAT = 4, SUTUN = 7;
export const TAHTA_SAYISI = KAT * SUTUN;

// Yalnız resmi ötekilerden kolay ayrılan ve eski Android'de de bulunan hayvanlar.
const HAYVAN = Object.fromEntries(`Kedi 🐱|Köpek 🐶|Aslan 🦁|Fil 🐘|Zürafa 🦒|Penguen 🐧|Maymun 🐵|Tavşan 🐰|İnek 🐮|At 🐴|Tavuk 🐔|Koyun 🐑|Ayı 🐻|Kaplumbağa 🐢|Yılan 🐍|Kurbağa 🐸|Ördek 🦆|Balina 🐳|Kelebek 🦋|Arı 🐝|Kaplan 🐯|Fare 🐭|Örümcek 🕷️|Güvercin 🕊️|Kirpi 🦔|Ahtapot 🐙|Deve 🐫|Zebra 🦓|Kanguru 🦘|Timsah 🐊|Baykuş 🦉|Papağan 🦜|Sincap 🐿️|Tilki 🦊|Kurt 🐺|Yunus 🐬|Karınca 🐜|Salyangoz 🐌|Köpek balığı 🦈|Keçi 🐐|Horoz 🐓|Yengeç 🦀|Koala 🐨|Panda 🐼|Leopar 🐆|Geyik 🦌|Hamster 🐹|Akrep 🦂|Kartal 🦅|Kuğu 🦢|Istakoz 🦞|Uğur böceği 🐞|Gergedan 🦏|Su aygırı 🦛|Yarasa 🦇|Tavus kuşu 🦚|Lama 🦙|Rakun 🦝`
  .split('|').map((x) => { const i = x.lastIndexOf(' '); return [x.slice(0, i), x.slice(i + 1)]; }));
const ADLAR = Object.keys(HAYVAN);

// ---------------------------------------------------------------- kurallar

// Rafa çıkabilecek kartlar: hayvanların resmi, ünlülerin fotoğrafı olanlar; öteki modlarda tahtada ad yazar.
function rafKartlari(ctx, id) {
  if (id === 'hayvanlar') return ADLAR;
  const l = tumKartlar(modBul(ctx, id));
  return id === 'unluler' ? l.filter((k) => FOTO.includes(k)) : l;
}
const isaretle = (d, ctx, kart) => { d.gorulen.push(kart); kullanildi(ctx, d.mod, rafKartlari(ctx, d.mod), kart); };

// Elin modunu, oyuncuların kartlarını ve aralarına karışan öteki kartları seçer. Dizilişte kartların yeri belli olmaz.
export function tahtaDagit(d, ctx) {
  const secilen = modBul(ctx, d.ayar.mod);
  let aday = secilen.kaynak || [secilen.id];
  if (aday.length > 1) aday = aday.filter((x) => x !== d.mod);
  d.mod = agirlikliSec(ctx, aday);
  const hepsi = unluSuz(d.mod, rafKartlari(ctx, d.mod), d.ayar.unlu);
  let l = havuzdan(ctx, d.mod, hepsi, d.gorulen);
  if (l.length < d.aktif.length) { d.gorulen = d.gorulen.filter((k) => !hepsi.includes(k)); l = havuzdan(ctx, d.mod, hepsi, []); } // uzun maç: liste baştan
  d.kart = d.aktif.map((a) => (a ? l.shift() : null));
  const kartlar = d.kart.filter((k) => k !== null);
  // Dar listede (yabancı ünlüler) raf, önceki ellerde çıkanlarla tamamlanır.
  const dolgu = [...ctx.karistir(l), ...ctx.karistir(hepsi.filter((k) => !l.includes(k) && !kartlar.includes(k)))];
  d.tahta = ctx.karistir([...kartlar, ...dolgu.slice(0, TAHTA_SAYISI - kartlar.length)]);
  d.ayakta = dizi(d.aktif.length, TAHTA_SAYISI);
  kartlar.forEach((k) => isaretle(d, ctx, k));
  return true;
}

// Karşıya yalnız kaç tahtanın ayakta kaldığı gider, hangileri olduğu gitmez. Oyunun akışına dokunmaz.
export function tahtaSay(d, o, h) {
  if (!d.tahtali || d.bitti || h.elNo !== d.elNo || !Number.isInteger(h.n) || h.n < 0 || h.n > TAHTA_SAYISI || h.n === d.ayakta[o]) return null;
  d.ayakta[o] = h.n;
  return d;
}

export function tahtaKartCek(d, ctx) {
  const kart = ctx.karistir(d.tahta.filter((k) => !d.gorulen.includes(k)))[0];
  if (kart === undefined) return null;
  isaretle(d, ctx, kart);
  return kart;
}

// ---------------------------------------------------------------- raf

const SAY_MS = 350; // art arda dokunuşlar tek sayı olarak gider
let r = null;       // { kok, el, liste, taslar, inik, baslik, sec, secili }
const rakipler = new Map(); // koltuk -> küçük raf: { kok, sayi, taslar, n }
const onum = oge('div', 'bt-yer');
const masa = oge('div', 'bt-masa');
const zemin = oge('div', 'bt-zemin', masa);

// Karşıdakiler masanın çevresinde soldan sağa oturur (masa.js DUZEN biçimi). raf: masa düzleminde [x %, y %, dönüş, boy].
const DUZEN = {
  1: { yer: [[50, 20, 70, 50, 45]], kart: [38, 14], masa: [0, 56, 0], raf: [[50, 38, 0, 1.55]] },
  2: { yer: [[20, 21, 66, 19, 48], [80, 21, 66, 81, 48]], kart: [35, 13], masa: [0, 56, 0], raf: [[26, 38, 24, 1.2], [74, 38, -24, 1.2]] },
  3: { yer: [[15, 37, 54, 15, 66], [50, 15, 54, 50, 40], [85, 37, 54, 85, 66]], kart: [30, 12], masa: [0, 56, 0], raf: [[21, 42, 34, 0.95], [50, 19, 0, 1], [79, 42, -34, 0.95]] },
  4: { yer: [[13, 45, 48, 14, 67], [30, 13, 50, 30, 36], [70, 13, 50, 70, 36], [87, 45, 48, 86, 67]], kart: [27, 11], masa: [0, 56, 0], raf: [[20, 45, 34, 0.85], [35, 17, 8, 0.85], [65, 17, -8, 0.85], [80, 45, -34, 0.85]] },
  5: { yer: [[13, 48, 46, 14, 68], [15, 13, 42, 15, 31], [50, 13, 48, 50, 36], [85, 13, 42, 85, 31], [87, 48, 46, 86, 68]], kart: [27, 11], masa: [0, 56, 0], raf: [[24, 42, 28, 0.75], [21, 18, 16, 0.75], [50, 14, 0, 0.75], [79, 18, -16, 0.75], [76, 42, -28, 0.75]] }
};

// 3B masa: ötekilerin rafları önlerinde, benimki masanın bana bakan kenarında.
export function rafSahnesi(g, api) {
  const n = g.aktif.length;
  onum.classList.toggle('kalabalik', n > 3);
  const l = dizi(n - 1, (i) => (api.ben + 1 + i) % n).filter((o) => g.aktif[o]);
  const d = DUZEN[l.length];
  const kalan = new Set(l);
  for (const [o, y] of rakipler) if (!kalan.has(o)) { y.kok.remove(); rakipler.delete(o); }
  l.forEach((o, i) => {
    const kok = rakipRafi(g, api, o);
    const [x, y, don, boy] = d.raf[i];
    kok.style.left = `${x}%`;
    kok.style.top = `${y}%`;
    kok.style.transform = `translate(-50%,-100%) rotateZ(${don}deg) rotateX(-90deg) scale(${boy})`;
    if (kok.parentNode !== masa) masa.append(kok); // yerinden oynatılırsa devrilme hareketi kesilir
  });
  return { onum, zemin, duzen: DUZEN, yukseklik: Math.round(Math.max(220, Math.min(320, window.innerHeight * (n > 3 ? 0.4 : 0.35)))) };
}

// Tahmin yazılmaz, raftan seçilir.
export const tahtaTahmin = (api, secim, hamle, ek) => oge('div', 'oy-ikili',
  hamleDugme(api, secim ? `${HAYVAN[secim] ?? '🎯'} Ben ${secim}!` : 'Rafta kendini seç', 'dugme-ana', () => (secim ? hamle(secim) : null), !secim), ek);

let sayi = null;    // { g, api } son görünüm
let saySaati = 0;
function sayGonder() {
  saySaati = 0;
  if (!r || !sayi || sayi.g.bitti || sayi.g.elNo !== r.el) return;
  const n = TAHTA_SAYISI - r.inik.size;
  if (sayi.g.ayakta[sayi.api.ben] !== n) sayi.api.hamle({ tip: 'tahtaSay', elNo: r.el, n }, { kilitleme: false });
}
function sayKur() {
  if (saySaati || !sayi || sayi.g.bitti || sayi.g.ayakta[sayi.api.ben] === TAHTA_SAYISI - r.inik.size) return;
  saySaati = setTimeout(sayGonder, SAY_MS);
}

function kaydet(api, elNo) {
  api.ozel.koy('tahta', { elNo, inik: [...r.inik] });
  clearTimeout(saySaati);
  saySaati = 0;
  sayKur();
}

function yaz() {
  const n = TAHTA_SAYISI - r.inik.size;
  r.baslik.replaceChildren(...(r.sec ? [oge('b', '', 'Hangisisin? Tahtasına dokun')]
    : [oge('span', '', oge('b', '', n), ' tahta ayakta'), oge('span', '', r.elYazi), oge('span', '', `${r.puan} puan`)]));
  r.kok.classList.toggle('secimde', !!r.sec);
  r.taslar.forEach((t, i) => {
    const inik = r.inik.has(i);
    t.classList.toggle('inik', inik);
    t.classList.toggle('secili', !!r.sec && r.secili === r.liste[i]);
    t.setAttribute('aria-pressed', String(inik));
  });
}

function dokun(i, api, elNo) {
  if (r.sec) {
    r.secili = r.liste[i];
    cal('kilit');
    api.titret(TITRE.dokun);
    r.sec(r.secili);
    return;
  }
  const inecek = !r.inik.has(i);
  if (inecek) r.inik.add(i); else r.inik.delete(i);
  cal(inecek ? 'devril' : 'kalk', { pan: ((i % SUTUN) / (SUTUN - 1) - 0.5) * 0.8 });
  api.titret(inecek ? [18] : [10]);
  kaydet(api, elNo);
  yaz();
}

// Uzun adlar tahtaya sığsın: ünlülerde bilinen kısa ad, uzun sözcüklerde hece arası, en uzun parçaya göre yazı boyu.
const KISA = { 'Wolfgang Amadeus Mozart': 'Mozart', 'Ludwig van Beethoven': 'Beethoven', 'Leonardo da Vinci': 'da Vinci', 'Vincent van Gogh': 'van Gogh', 'Orhan Veli Kanık': 'Orhan Veli', 'Reşat Nuri Güntekin': 'Reşat Nuri', 'William Shakespeare': 'Shakespeare' };
function tahtaYuzu(ad, mod) {
  if (mod === 'hayvanlar') {
    return oge('span', 'bt-yuz', oge('span', 'bt-resim', HAYVAN[ad] ?? '🐾'), oge('span', `bt-ad${ad.includes(' ') ? ' orta' : ad.length === 9 ? ' uzun' : ad.length > 5 ? ' orta' : ''}`, ad.length > 9 ? ad.replace('mbağa', 'm\u00ADbağa') : ad));
  }
  const kisa = KISA[ad] ?? ad, foto = mod === 'unluler' ? FOTO.indexOf(ad) : -1;
  const yazi = kisa.split(' ').map((s) => (s.length > 9 ? s.replace(/(\p{L}{2,}?)(?=[^aeıioöuüâî\W][aeıioöuüâî]\p{L})/giu, '$1\u00AD') : s)).join(' ');
  const ic = oge('span', 'bt-ad', yazi);
  const enUzun = Math.max(...yazi.split(/[ \u00AD]/).length > 1 && kisa.split(' ').some((s) => s.length > 9) ? [9] : [0], ...kisa.split(' ').filter((s) => s.length <= 9).map((s) => s.length));
  ic.style.fontSize = `${Math.max(7, Math.min(foto >= 0 ? 8.5 : 10.5, 66 / enUzun))}px`;
  if (foto < 0) return oge('span', 'bt-yuz bt-yazili', ic);
  const f = oge('span', 'bt-foto');
  const satir = Math.ceil(FOTO.length / FOTO_SUTUN);
  f.style.backgroundSize = `${FOTO_SUTUN * 100}% ${satir * 100}%`;
  f.style.backgroundPosition = `${(foto % FOTO_SUTUN) / (FOTO_SUTUN - 1) * 100}% ${Math.floor(foto / FOTO_SUTUN) / (satir - 1) * 100}%`;
  return oge('span', 'bt-yuz bt-fotolu', f, ic);
}

// Rafı kurar ya da eşitler. sec: tahmin için tahta seçiliyorsa çağrılacak işlev; acik: el bitince kendi kartın.
export function rafCiz(g, api, { sec = null, secili = null, acik = null, elYazi = '' } = {}) {
  if (!r || r.el !== g.elNo || r.liste.join() !== g.tahta.join()) {
    r?.kok.remove();
    const kayit = api.ozel.al('tahta');
    const inik = new Set(kayit && kayit.elNo === g.elNo && Array.isArray(kayit.inik) ? kayit.inik.filter((i) => Number.isInteger(i) && i >= 0 && i < TAHTA_SAYISI) : []);
    const taslar = g.tahta.map((ad, i) => {
      const b = oge('button', 'bt-tahta', tahtaYuzu(ad, g.mod.id));
      b.type = 'button';
      b.setAttribute('aria-label', ad);
      b.style.setProperty('--s', String(i % SUTUN + Math.floor(i / SUTUN) * 2));
      b.addEventListener('click', () => dokun(i, api, g.elNo));
      return b;
    });
    const baslik = oge('span', 'bt-baslik');
    r = { el: g.elNo, liste: g.tahta, taslar, inik, baslik, sec: null, secili: null };
    r.kok = oge('div', `bt-raf kurulur bt-${g.mod.id}`, oge('div', 'bt-ust', baslik),
      ...dizi(KAT, (k) => oge('div', 'bt-kat', ...taslar.slice(k * SUTUN, (k + 1) * SUTUN))));
    const { kok } = r;
    setTimeout(() => kok.classList.remove('kurulur'), 1100);
  }
  if (r.kok.parentNode !== onum) onum.append(r.kok);
  sayi = { g, api };
  sayKur();
  r.puan = g.puan[api.ben];
  r.elYazi = elYazi;
  r.kok.classList.toggle('sirada', g.siraSende);
  r.sec = sec;
  r.secili = secili;
  yaz();
  r.taslar.forEach((t, i) => t.classList.toggle('benim', acik !== null && r.liste[i] === acik));
}

// Rakibin rafı arkadan görünür: tahtalar boştur ve hep sondan iner, yeri bir şey anlatmaz.
function rakipRafi(g, api, o) {
  const n = g.ayakta[o];
  let y = rakipler.get(o);
  if (!y) {
    const taslar = dizi(TAHTA_SAYISI, () => oge('i', ''));
    y = { taslar, n: null };
    y.kok = oge('div', 'bt-kucuk', oge('span', 'bt-taban'), oge('div', 'bt-sira arka', ...taslar.slice(0, 14)), oge('div', 'bt-sira', ...taslar.slice(14)));
    y.kok.setAttribute('role', 'img');
    rakipler.set(o, y);
  }
  if (y.n === n) return y.kok;
  if (y.n !== null && g.asama !== 'KART_KONTROL') cal(n < y.n ? 'devril' : 'kalk', { guc: 0.4 });
  // Birden çok tahta sırayla devrilir.
  const bas = Math.min(n, y.n ?? n), adet = Math.abs(n - (y.n ?? n));
  y.taslar.forEach((t, i) => { t.style.transitionDelay = i >= bas && i < bas + adet ? `${(i - bas) * 70}ms` : ''; });
  y.n = n;
  y.kok.setAttribute('aria-label', `${api.adlar[o]}: ${n} tahta ayakta`);
  y.taslar.forEach((t, i) => t.classList.toggle('inik', i >= n));
  return y.kok;
}

export function rafKapat() {
  clearTimeout(saySaati);
  saySaati = 0;
  r = sayi = null;
  rakipler.clear();
  onum.replaceChildren();
  masa.replaceChildren();
}
