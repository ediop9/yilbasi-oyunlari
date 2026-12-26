// Ben Kimim, "Tahtalı" tür (iki kişi): dört katlı ahşap rafta 28 hayvan. Dokunulan tahta arkaya devrilir, yeniden dokununca kalkar.
// Hangi tahtaların indiği yalnız bu telefonda durur (api.ozel). Karşıya yalnız ayakta kalan tahta sayısı gider.
import { cal } from '../cekirdek/ses.js';
import { dizi, havuzdan, kullanildi, oge, TITRE } from './ortak-anlatma.js';

const KAT = 4, SUTUN = 7;
export const TAHTA_SAYISI = KAT * SUTUN;

// Yalnız resmi ötekilerden kolay ayrılan ve eski Android'de de bulunan hayvanlar.
const HAYVAN = Object.fromEntries(`Kedi 🐱|Köpek 🐶|Aslan 🦁|Fil 🐘|Zürafa 🦒|Penguen 🐧|Maymun 🐵|Tavşan 🐰|İnek 🐮|At 🐴|Tavuk 🐔|Koyun 🐑|Ayı 🐻|Kaplumbağa 🐢|Yılan 🐍|Kurbağa 🐸|Ördek 🦆|Balina 🐳|Kelebek 🦋|Arı 🐝|Kaplan 🐯|Fare 🐭|Örümcek 🕷️|Güvercin 🕊️|Kirpi 🦔|Ahtapot 🐙|Deve 🐫|Zebra 🦓|Kanguru 🦘|Timsah 🐊|Baykuş 🦉|Papağan 🦜|Sincap 🐿️|Tilki 🦊|Kurt 🐺|Yunus 🐬|Karınca 🐜|Salyangoz 🐌|Köpek balığı 🦈|Keçi 🐐|Horoz 🐓|Yengeç 🦀|Koala 🐨|Panda 🐼|Leopar 🐆|Geyik 🦌|Hamster 🐹|Akrep 🦂|Kartal 🦅|Kuğu 🦢|Istakoz 🦞|Uğur böceği 🐞|Gergedan 🦏|Su aygırı 🦛|Yarasa 🦇|Tavus kuşu 🦚|Lama 🦙|Rakun 🦝`
  .split('|').map((x) => { const i = x.lastIndexOf(' '); return [x.slice(0, i), x.slice(i + 1)]; }));
const ADLAR = Object.keys(HAYVAN);

// ---------------------------------------------------------------- kurallar

const isaretle = (d, ctx, kart) => { d.gorulen.push(kart); kullanildi(ctx, 'hayvanlar', ADLAR, kart); };

// İki kartı ve aralarına karışan öteki hayvanları seçer. Dizilişte kartların yeri belli olmaz.
export function tahtaDagit(d, ctx) {
  let l = havuzdan(ctx, 'hayvanlar', ADLAR, d.gorulen);
  if (l.length < TAHTA_SAYISI) { d.gorulen = []; l = havuzdan(ctx, 'hayvanlar', ADLAR, []); } // uzun maç: liste baştan
  d.mod = 'hayvanlar';
  d.kart = d.aktif.map(() => l.shift());
  d.tahta = ctx.karistir([...d.kart, ...ctx.karistir(l).slice(0, TAHTA_SAYISI - d.kart.length)]);
  d.kart.forEach((k) => isaretle(d, ctx, k));
  return true;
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
let y = null;       // rakibin küçük rafı: { kok, sayi, taslar, n }
const ust = oge('div', 'bt-yer');
const yan = oge('div', 'bt-rakip');
export const rafYeri = () => ({ ust, yan });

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
  r.baslik.replaceChildren(r.sec ? oge('b', '', 'Hangisisin? Tahtasına dokun') : oge('span', '', 'Ayakta ', oge('b', '', n), ' tahta'));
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

// Rafı kurar ya da eşitler. sec: tahmin için tahta seçiliyorsa çağrılacak işlev; acik: el bitince kendi kartın.
export function rafCiz(g, api, { sec = null, secili = null, acik = null } = {}) {
  if (!r || r.el !== g.elNo || r.liste.join() !== g.tahta.join()) {
    r?.kok.remove();
    const kayit = api.ozel.al('tahta');
    const inik = new Set(kayit && kayit.elNo === g.elNo && Array.isArray(kayit.inik) ? kayit.inik.filter((i) => Number.isInteger(i) && i >= 0 && i < TAHTA_SAYISI) : []);
    const taslar = g.tahta.map((ad, i) => {
      const yuz = oge('span', 'bt-yuz', oge('span', 'bt-resim', HAYVAN[ad] ?? '🐾'), oge('span', `bt-ad${ad.includes(' ') ? '' : ad.length === 9 ? ' uzun' : ad.length > 5 ? ' orta' : ''}`, ad.length > 9 ? ad.replace('mbağa', 'm\u00ADbağa') : ad));
      const b = oge('button', 'bt-tahta', yuz);
      b.type = 'button';
      b.setAttribute('aria-label', ad);
      b.style.setProperty('--s', String(i % SUTUN + Math.floor(i / SUTUN) * 2));
      b.addEventListener('click', () => dokun(i, api, g.elNo));
      return b;
    });
    const baslik = oge('span', 'bt-baslik');
    r = { el: g.elNo, liste: g.tahta, taslar, inik, baslik, sec: null, secili: null };
    r.kok = oge('div', 'bt-raf kurulur', oge('div', 'bt-ust', baslik),
      ...dizi(KAT, (k) => oge('div', 'bt-kat', ...taslar.slice(k * SUTUN, (k + 1) * SUTUN))));
    const { kok } = r;
    setTimeout(() => kok.classList.remove('kurulur'), 1100);
  }
  if (r.kok.parentNode !== ust) ust.append(r.kok);
  sayi = { g, api };
  sayKur();
  r.sec = sec;
  r.secili = secili;
  yaz();
  r.taslar.forEach((t, i) => t.classList.toggle('benim', acik !== null && r.liste[i] === acik));
}

// Rakibin rafı arkadan görünür: tahtalar boştur ve hep sondan iner, yeri bir şey anlatmaz.
export function rakipRafi(g, api) {
  const o = 1 - api.ben, n = g.ayakta[o];
  if (!y) {
    const taslar = dizi(TAHTA_SAYISI, () => oge('i', ''));
    y = { taslar, sayi: oge('b', ''), n: null };
    y.kok = oge('div', 'bt-kucuk', oge('div', 'bt-kucuk-raf', ...taslar), y.sayi);
    yan.replaceChildren(y.kok);
  }
  if (y.n === n) return;
  if (y.n !== null && g.asama !== 'KART_KONTROL') cal(n < y.n ? 'devril' : 'kalk', { guc: 0.4 });
  // Birden çok tahta sırayla devrilir.
  const bas = Math.min(n, y.n ?? n), adet = Math.abs(n - (y.n ?? n));
  y.taslar.forEach((t, i) => { t.style.transitionDelay = i >= bas && i < bas + adet ? `${(i - bas) * 70}ms` : ''; });
  y.n = n;
  y.sayi.textContent = `${n} tahta`;
  y.kok.setAttribute('aria-label', `${api.adlar[o]}: ${n} tahta ayakta`);
  y.taslar.forEach((t, i) => t.classList.toggle('inik', i >= n));
}

export function rafKapat() {
  clearTimeout(saySaati);
  saySaati = 0;
  r = y = sayi = null;
  ust.replaceChildren();
  yan.replaceChildren();
}
export const resmi = (ad) => HAYVAN[ad] ?? '';
