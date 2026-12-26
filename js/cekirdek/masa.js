// Masa sahnesi: karakterlerin çevresinde oturduğu yılbaşı masası (2-6 kişi). Telefonun sahibi alt kenardan bakar.
//
//   const masa = masaKur(el, { oyuncular: [{ koltuk, ad, karakter: 1-8, bagli, kart: 'Kedi' | null, rozet? }], ben, sira });
//   masa.guncelle({ oyuncular, ben, sira })   her çizimde çağrılabilir; yalnız değişeni yeniler, süren canlandırma kesilmez
//   masa.konus(koltuk, metin, { ms })         soru balonu; yeni konuşmaya kadar kalır, metin boşsa ya da ms dolunca kalkar
//   masa.dusun(koltuk, acik = true)           üç nokta
//   masa.oy(koltuk, 'evet'|'hayir'|'bilmem'|null)   baş hareketi ve rozet; sonraki konuşmaya kadar kalır
//   masa.sevin(koltuk) / masa.uzul(koltuk)
//   await masa.kartVer(koltuk)                masadan yeni kapalı kart gelir; başkasının kartı verilmişse yerinde açılır
//   await masa.kartAc(koltuk, metin)          kart çevrilir (tahmin bitince kendi kartın da yalnız böyle açılır)
//   masa.kapat()                              oyunun kapat() işlevinde çağrılmalı
//
// - Kök öğe bir kez kurulur: ciz() içinde kok.replaceChildren ile atılmamalı, guncelle çağrılmalı.
// - Bileşen gizli bilgiyi bilmez: `kart: null` kapalı çizilir. `ben` koltuğunun `kart` değeri yok sayılır.
// - `ben` oyuncular arasında yoksa (izleyici) alt yere ilk oyuncu, kendi adı ve verilen kartıyla oturur.
// - Oyun kendi masasını getirebilir: masaKur(el, { ..., zemin: Öğe, duzen: DUZEN biçiminde yerleşim, yukseklik: px }).
// - Yükseklik görünen ekranın en çok %55'i. Klavye açılınca kendiliğinden yalnız kartların kaldığı sade hâle geçer.
import { e } from './arayuz.js';

const KISA_EKRAN = 520;            // görünen boy bunun altındaysa (klavye) sade hâl
const KAFA = 40 / 300, EN = 240 / 300;
const ALIN = 84 / 300;             // kartın alt kenarı kaşların üstünde biter (çizimde y 85)

// Karşıdakilerin yerleri soldan sağa: [x %, başın üstü %, gövde boyu %, (gerekirse) adın x ve y %'si]. Yüzdeler sahnenin en ve boyuna göredir.
const DUZEN = {
  1: { yer: [[50, 16, 55]], kart: [62, 16], masa: [66, 57, 42] },
  2: { yer: [[27, 21, 45], [73, 21, 45]], kart: [45, 15], masa: [70, 57, 42] },
  3: { yer: [[18.5, 34, 42], [50, 17, 52], [81.5, 34, 42]], kart: [35, 13.5], masa: [66, 58, 42] },
  4: { yer: [[17.5, 47, 36], [32, 18, 50, 36, 53.5], [68, 18, 50, 64, 53.5], [82.5, 47, 36]], kart: [33.5, 12.5], masa: [64, 60, 42] },
  5: { yer: [[17.5, 46, 36], [17, 16, 34], [50, 22, 46], [83, 16, 34], [82.5, 46, 36]], kart: [32.5, 12.5], masa: [64, 60, 42] },
};

const azalt = () => document.documentElement.classList.contains('hareket-az') || matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Sabit çizimler ----
const ampul = (x, y, r) => `<circle cx="${x}" cy="${y}" r="9" fill="${r}" opacity=".25"/><ellipse cx="${x}" cy="${y}" rx="3.2" ry="4.4" fill="${r}"/>`;
const ODA = `<svg viewBox="0 0 360 400" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>
<linearGradient id="ms-d" x2="0" y2="1"><stop stop-color="#6b3140"/><stop offset=".6" stop-color="#47213a"/><stop offset="1" stop-color="#20122b"/></linearGradient>
<linearGradient id="ms-g" x2="0" y2="1"><stop stop-color="#0b1745"/><stop offset="1" stop-color="#3c5aa0"/></linearGradient>
<radialGradient id="ms-s"><stop stop-color="#ffc46b" stop-opacity=".62"/><stop offset="1" stop-color="#ffc46b" stop-opacity="0"/></radialGradient></defs>
<path fill="url(#ms-d)" d="M0 0h360v400H0z"/><path stroke="#fff" stroke-opacity=".045" stroke-width="10" d="M20 0v230M60 0v230M100 0v230M260 0v230M300 0v230M340 0v230"/>
<path fill="#2c1730" d="M0 232h360v168H0z"/><path fill="#7d4148" d="M0 226h360v7H0z"/>
<path fill="#8a5a3c" d="M112 16h136v142H112z"/><path fill="url(#ms-g)" d="M119 23h122v128H119z"/><circle cx="214" cy="50" r="12" fill="#fff3cf"/>
<path fill="#e9f1ff" d="M119 132c22-16 42-13 62-4s40-3 60-9v32H119z"/><path fill="#1d2f66" d="M134 136v-18l11-10 11 10v18zM196 133v-14l9-8 9 8v14z"/><path fill="#ffd674" d="M141 121h7v8h-7zM202 121h5v6h-5z"/>
<g fill="#fff"><circle cx="135" cy="44" r="1.6"/><circle cx="158" cy="70" r="2"/><circle cx="173" cy="38" r="1.4"/><circle cx="192" cy="88" r="1.8"/><circle cx="228" cy="82" r="1.5"/><circle cx="145" cy="92" r="1.5"/></g>
<path fill="#8a5a3c" d="M177 23h6v128h-6zM119 84h122v5H119z"/><path fill="#e9f1ff" d="M108 156h144v5H108z"/><path fill="#6b432c" d="M106 160h148v7H106z"/>
<path fill="#a52c3c" d="M98 12h34c2 50-4 80-20 104-4 18-3 34-1 50H92c6-60 8-110 6-154zM262 12h-34c-2 50 4 80 20 104 4 18 3 34 1 50h19c-6-60-8-110-6-154z"/><path fill="#d6a24a" d="M92 8h176v6H92zM104 112l12 5-2 5-12-4zM256 112l-12 5 2 5 12-4z"/>
<path fill="#6b432c" d="M6 118h68v8H6zM6 176h68v8H6z"/><g><path fill="#d9954a" d="M14 92h8v26h-8z"/><path fill="#3f7f78" d="M23 86h9v32h-9z"/><path fill="#c25a4e" d="M33 95h7v23h-7z"/><path fill="#5b6bb5" d="M41 90h9v28h-9z"/><path fill="#f3ead2" d="M57 100h11v18H57z"/><circle cx="62" cy="80" r="26" fill="url(#ms-s)"/><path fill="#ffb13d" d="M62 86c5 6 4 13 0 13s-5-7 0-13z"/></g>
<path fill="#f3ead2" d="M15 156h22v20H15z"/><path fill="none" stroke="#f3ead2" stroke-width="3" d="M37 161c8 0 8 10 0 10"/><path fill="#3f7f78" d="M50 150l9-6 9 6v26H50z"/>
<path fill="#6b432c" d="M311 222h12v14h-12z"/><path fill="#174c3c" d="M317 62l26 48h-13l24 44h-14l28 70H266l28-70h-14l24-44h-13z"/><path fill="#226b4e" d="M317 62l12 48h-9l12 44h-9l12 70h-44l11-70h-8l12-44h-8z" opacity=".75"/><path fill="#ffd674" d="M317 46l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z"/>
<g>${ampul(306, 106, '#ff8b6b')}${ampul(328, 126, '#ffd674')}${ampul(296, 146, '#7fd0ff')}${ampul(318, 166, '#ff8b6b')}${ampul(343, 178, '#8ff0b4')}${ampul(290, 196, '#ffd674')}${ampul(326, 206, '#7fd0ff')}</g>
<path fill="none" stroke="#1c3b33" stroke-width="3" d="M0 14c40 26 70 24 92 0M268 14c28 24 58 26 92 0"/>
<g>${ampul(14, 23, '#ffd674')}${ampul(40, 32, '#ff8b6b')}${ampul(68, 29, '#8ff0b4')}${ampul(292, 30, '#7fd0ff')}${ampul(322, 32, '#ffd674')}${ampul(348, 22, '#ff8b6b')}</g>
<ellipse cx="180" cy="190" rx="230" ry="150" fill="url(#ms-s)" opacity=".55"/></svg>`;

const mum = x => `<g transform="translate(${x} 0)"><circle cx="0" cy="-26" r="30" fill="#ffc46b" opacity=".16"/><circle cx="0" cy="-26" r="15" fill="#ffd98f" opacity=".28"/><path fill="#f3ead2" d="M-6-14H6V8q-6 4-12 0z"/><path fill="#ff9d2e" d="M0-33c7 9 5 17 0 17s-7-8 0-17z"/><path fill="#fff0b8" d="M0-26c3 5 2 9 0 9s-3-4 0-9z"/><ellipse cy="9" rx="13" ry="4" fill="#d6a24a"/></g>`;
const SUSLER = `<svg viewBox="0 0 200 60" aria-hidden="true"><g transform="translate(100 38)"><path fill="none" stroke="#1f6a4c" stroke-width="9" stroke-linecap="round" d="M-38 10Q0 22 38 10"/><g fill="#d3303f"><circle cx="-26" cy="13" r="4"/><circle cx="-1" cy="17" r="4"/><circle cx="25" cy="13" r="4"/></g>${mum(-15)}${mum(15)}</g>
<g transform="translate(28 44)"><ellipse rx="22" ry="7" fill="#e8dccb"/><circle cx="-8" cy="-3" r="6" fill="#c98a4b"/><circle cx="4" cy="-4" r="6" fill="#b97a3e"/><circle cx="11" cy="0" r="5" fill="#d39a5b"/></g>
<g transform="translate(172 38)"><ellipse cy="12" rx="17" ry="5" fill="#2b1120" opacity=".35"/><path fill="#c8404b" d="M-12-8h22V6q0 6-6 6h-10q-6 0-6-6z"/><path fill="none" stroke="#c8404b" stroke-width="4" d="M10-3c9-1 9 11 0 10"/><ellipse cx="-1" cy="-8" rx="11" ry="4" fill="#5b3420"/><circle cx="-4" cy="-9" r="3" fill="#fff"/><circle cx="3" cy="-8" r="2.5" fill="#fff"/></g></svg>`;
const ELLER = `<svg viewBox="0 0 200 110" aria-hidden="true"><g id="ms-el"><path class="ms-kol" d="M0 110V88c14-10 26-18 38-20l16 30-10 12z"/><path fill="#f3ead2" d="M33 64l12-6 17 33-12 8z"/><path class="ms-ten" d="M46 60c8-14 16-22 24-24 6-1 8 5 4 9l-7 9c6-1 9 4 5 8l2 8-3 7-2 7c-3 6-9 7-13 6z"/><path fill="none" stroke="#2a1a2e" stroke-opacity=".35" stroke-width="1.5" d="M66 63l7-1M68 72l6-2M66 80l5-1"/></g><use href="#ms-el" transform="matrix(-1 0 0 1 200 0)"/></svg>`;
const YER_TUTUCU = `<svg viewBox="0 0 240 300" aria-hidden="true"><path fill="var(--ms-renk)" d="M28 300c0-78 34-116 92-116s92 38 92 116z"/><path fill="#f3ead2" d="M88 186h64v16q-32 16-64 0z"/><circle cx="120" cy="112" r="70" fill="#e8b48f"/><path fill="var(--ms-renk)" d="M48 106C48 60 80 40 120 40s72 20 72 66q-72-30-144 0z"/><circle cx="94" cy="122" r="7" fill="#2b1a2e"/><circle cx="146" cy="122" r="7" fill="#2b1a2e"/><path fill="none" stroke="#2b1a2e" stroke-width="5" stroke-linecap="round" d="M100 148q20 15 40 0"/></svg>`;
// Karakterlerin kazak ve ten rengi: kendi ellerin, göz kapakları ve yer tutucu için.
const RENKLER = ['#dc3a3a', '#d9c49a', '#25a99a', '#4664c8', '#8052cc', '#279a62', '#f07fa4', '#d6922e'];
const TENLER = ['#f4bf96', '#dfa371', '#ffd6bc', '#8a5232', '#ad6c40', '#fbcba6', '#fcdcb4', '#efb68e'];
// Bütün karakterlerde gözler aynı yerdedir (99 ve 141, 119).
const KAPAK = '<svg viewBox="0 0 240 300" aria-hidden="true"><g class="ms-ten"><ellipse cx="99" cy="118.5" rx="9" ry="10"/><ellipse cx="141" cy="118.5" rx="9" ry="10"/></g><path fill="none" stroke="#2a1a2e" stroke-width="3.4" stroke-linecap="round" d="M91 120q8 6 16 0M133 120q8 6 16 0"/></svg>';
const OYLAR = { evet: ['✓', 'Evet'], hayir: ['✕', 'Hayır'], bilmem: ['?', 'Bilmem'] };

// Yalnız bu dosyadaki sabit çizimler için.
const sabit = (sinif, svg) => { const d = e('div', { sinif, 'aria-hidden': 'true' }); d.innerHTML = svg; return d; };

function stilYukle() {
  const adres = new URL('../../css/masa.css', import.meta.url).href;
  const var_ = [...document.styleSheets].find(s => s.href === adres) ?? document.querySelector('link[data-masa]');
  if (var_) return var_.sheet !== null ? null : var_;
  const l = e('link', { rel: 'stylesheet', href: adres, 'data-masa': true });
  document.head.append(l);
  return l;
}

// Yazıyı kutuya sığan en büyük boyda basar; uzun kelime ancak son çare olarak bölünür.
function sigdir(yazi, kutu, enBuyuk, enKucuk) {
  if (!kutu.clientWidth) return;
  const sigar = () => yazi.scrollWidth <= kutu.clientWidth && yazi.offsetHeight <= kutu.clientHeight;
  yazi.classList.remove('bol');
  for (let b = enBuyuk; b >= enKucuk; b--) { yazi.style.fontSize = `${b}px`; if (sigar()) return; }
  yazi.classList.add('bol');
}

export function masaKur(el, ilk = {}) {
  let durum = { oyuncular: [], ben: null, sira: null }, canli = true, izi = '', altKoltuk = null, olcu = { g: 0, b: 0 };
  const kisiler = new Map();                       // koltuk -> öğeler
  const isik = e('div', { sinif: 'masa-isik' }), arka = e('div', { sinif: 'masa-kisiler' }), tabla = e('div', { sinif: 'masa-tabla' }, sabit('masa-susler', SUSLER));
  const on = e('div', { sinif: 'masa-on' }), balonYazi = e('span', {}), balon = e('div', { sinif: 'masa-balon', role: 'status', hidden: true }, e('div', { sinif: 'masa-balon-ic' }, balonYazi)), kuyruk = e('i', { sinif: 'masa-kuyruk' });
  balon.append(kuyruk);
  const kok = e('div', { sinif: 'masa' }, sabit('masa-oda', ODA), isik, arka, ilk.zemin ?? tabla, on, balon), DUZ = ilk.duzen ?? DUZEN;
  let balonKoltuk = null, balonSaati = 0;
  el.append(kok);

  // ---- Kişi öğeleri ----
  function kartKur() {
    const yazi = e('span', {}), ic = e('div', { sinif: 'masa-kart-ic' }, yazi), kart = e('div', { sinif: 'masa-kart kapali' }, ic);
    return { kart, ic, yazi, metin: null };
  }
  function kisiKur(o, altta) {
    const k = { koltuk: o.koltuk, altta, ...kartKur(), oy: null, acildi: null, bekleyen: null };
    k.ad = e('b', {});
    k.durum = e('small', {});
    k.etiket = e('div', { sinif: 'masa-ad' }, k.ad, k.durum);
    k.tepki = e('div', { sinif: 'masa-tepki', hidden: true });
    if (altta) {
      k.ust = e('div', { sinif: 'masa-benim' }, sabit('masa-eller', ELLER), k.kart, k.etiket, k.tepki);
      k.hareketli = [k.ust];
    } else {
      k.resim = e('div', { sinif: 'masa-resim' });
      k.govde = e('div', { sinif: 'masa-kisi' }, e('div', { sinif: 'masa-nefes' }, k.resim));
      k.ust = e('div', { sinif: 'masa-kisi masa-ust' }, e('div', { sinif: 'masa-nefes' }, k.kart, k.tepki), k.etiket);
      k.hareketli = [k.govde, k.ust.firstChild];
      for (const x of [k.govde, k.ust]) x.style.setProperty('--ms-gecikme', `${-(o.koltuk * 1.37 % 4.6)}s`);
      arka.append(k.govde);
    }
    on.append(k.ust);
    return k;
  }
  function resimYaz(k, no) {
    if (k.karakter === no) return;
    k.karakter = no;
    for (const n of [k.govde, k.ust]) { n?.style.setProperty('--ms-renk', RENKLER[no - 1]); n?.style.setProperty('--ms-ten', TENLER[no - 1]); }
    if (!k.resim) return;
    const cizim = ek => e('img', { sinif: `masa-yuz${ek}`, src: new URL(`../../gorsel/karakter-${no}${ek}.svg`, import.meta.url).href, alt: '', draggable: 'false' });
    const r = cizim(''), yuzler = ['-mutlu', '-saskin'].map(cizim);
    yuzler.forEach(y => y.addEventListener('error', () => y.remove()));
    r.addEventListener('error', () => {            // dosya yoksa yer tutucu
      if (k.karakter !== no) return;
      const y = sabit('masa-yer-tutucu', YER_TUTUCU);
      k.resim.replaceChildren(y);
    });
    k.resim.replaceChildren(r, sabit('masa-kapak', KAPAK), ...yuzler);
  }
  // Yüz ifadesi kısa süre değişir; dosyası yoksa olağan yüz kalır.
  function yuz(k, tur, ms) {
    if (!k.resim || !k.resim.querySelector(`.masa-yuz-${tur}`)) return;
    clearTimeout(k.yuzSaati);
    k.resim.dataset.yuz = tur;
    k.yuzSaati = setTimeout(() => { delete k.resim.dataset.yuz; }, ms);
  }
  function kartYaz(k, metin) {
    k.metin = metin;
    k.kart.classList.toggle('kapali', metin === null);
    k.yazi.textContent = metin ?? '?';
    kartSigdir(k);
  }
  function kartSigdir(k) {
    if (k.metin === null) { k.yazi.classList.remove('bol'); k.yazi.style.fontSize = ''; return; }
    sigdir(k.yazi, k.ic, kok.classList.contains('masa-sade') ? 18 : k.altta ? 20 : 26, 10);
  }

  // ---- Yerleşim ----
  function yerlestir() {
    if (!canli) return;
    const gorunen = ilk.boy ?? Math.round(window.visualViewport?.height ?? innerHeight), sade = gorunen < KISA_EKRAN;
    kok.classList.toggle('masa-sade', sade);
    const g = el.clientWidth;
    if (!g) return;
    const b = sade ? 0 : ilk.yukseklik ?? Math.round(Math.min(gorunen * 0.55, g * 1.25));
    kok.style.height = sade ? '' : `${b}px`;
    kok.style.maxHeight = sade ? `${Math.round(gorunen * 0.48)}px` : '';
    olcu = { g, b };
    const karsi = [...kisiler.values()].filter(k => !k.altta), d = DUZ[karsi.length];
    kok.dataset.kisi = karsi.length + 1;
    if (!sade && d) {
      karsi.forEach((k, i) => {
        const [x, kafa, boy, adX, adY] = d.yer[i], h = b * boy / 100, w = h * EN, ust = b * kafa / 100 - h * KAFA;
        k.x = g * x / 100;
        k.y = b * kafa / 100;
        for (const n of [k.govde, k.ust]) Object.assign(n.style, { left: `${k.x - w / 2}px`, top: `${ust}px`, width: `${w}px`, height: `${h}px` });
        k.govde.classList.toggle('yanda', kafa > 30);
        const kg = g * d.kart[0] / 100, kb = b * d.kart[1] / 100;
        Object.assign(k.kart.style, { width: `${kg}px`, height: `${kb}px`, left: `${(w - kg) / 2}px`, top: `${h * ALIN - kb}px` });
        // Tepki kartın sağ alt köşesine asılır; sahnenin dışına taşmaz.
        Object.assign(k.tepki.style, { left: 'auto', right: `${(w - kg) / 2 - (karsi.length < 3 ? 6 : 0)}px`, top: `${h * ALIN - 5}px` });
        Object.assign(k.etiket.style, { maxWidth: `${Math.min(g * (adX ? 0.27 : 0.33), kg + 10)}px`, left: adX ? `${w / 2 + g * (adX - x) / 100}px` : '', top: adY ? `${b * adY / 100 - ust}px` : '' });
      });
      const [rx, ust, ry] = d.masa;
      Object.assign(tabla.style, { left: `${g * (50 - rx) / 100}px`, width: `${g * rx / 50}px`, top: `${b * ust / 100}px`, height: `${b * ry / 50}px` });
    }
    for (const k of kisiler.values()) {
      if (k.altta) {
        const h = b * 0.23;
        k.x = g / 2;
        k.y = b - h;
        Object.assign(k.kart.style, sade ? { width: '', height: '', left: '', top: '' } : { height: `${h}px`, width: `${h * 0.78}px`, left: '', top: '' });
      } else if (sade) {
        for (const n of [k.kart]) Object.assign(n.style, { width: '', height: '', left: '', top: '' });
        Object.assign(k.etiket.style, { maxWidth: '', left: '', top: '' });
        Object.assign(k.tepki.style, { left: '', right: '', top: '' });
      }
      kartSigdir(k);
    }
    isikTut();
    balonYerlestir();
  }

  function isikTut() {
    const k = kisiler.get(durum.sira);
    kok.classList.toggle('isikli', !!k);
    kisiler.forEach(x => { for (const n of [x.govde, x.ust]) n?.classList.toggle('sirada', x === k); });
    kok.classList.toggle('isik-bende', !!k?.altta);
    if (!k || k.altta || !olcu.b) return;
    const g = olcu.g * 0.62;
    isik.style.width = `${g}px`;
    isik.style.height = `${k.y + olcu.b * 0.36}px`;
    isik.style.transform = `translateX(${k.x - g / 2}px)`;
  }

  // ---- Balon ----
  function balonYerlestir() {
    const k = kisiler.get(balonKoltuk);
    balon.hidden = !k;
    if (!k) return;
    balon.classList.toggle('benden', k.altta);
    const { g, b } = olcu, sade = kok.classList.contains('masa-sade');
    if (sade) { for (const p of ['left', 'width', 'top', 'maxHeight']) balon.style[p] = ''; balonYazi.style.fontSize = ''; return; }
    const kisi = kisiler.size, w = g * (kisi > 4 ? 0.94 : 0.86), alt = b * (kisi > 4 ? 0.83 : 0.77), d = DUZ[kisi - 1];
    const tepe = b * (kisi > 4 ? 0.65 : d ? d.masa[1] / 100 + 0.02 : 0.5);
    Object.assign(balon.style, { width: `${w}px`, left: `${(g - w) / 2}px`, maxHeight: `${alt - tepe}px`, top: '0px' });
    balon.firstChild.style.maxHeight = `${alt - tepe - 16}px`;
    for (let p = 17; p >= 12; p--) { balonYazi.style.fontSize = `${p}px`; if (balonYazi.offsetHeight <= alt - tepe - 16) break; }
    balon.style.top = `${k.altta ? alt - balon.offsetHeight : Math.min(tepe + (kisi > 4 ? b * 0.035 : 0), alt - balon.offsetHeight)}px`;
    kuyruk.style.left = `${Math.max(18, Math.min(w - 18, k.x - (g - w) / 2))}px`;
  }

  // ---- Canlandırma ----
  const oynat = (dugumler, kareler, ms, oz = {}) => {
    if (azalt() || !canli || kok.classList.contains('masa-sade')) return Promise.resolve();
    return Promise.all(dugumler.map(n => n.animate(kareler, { duration: ms, easing: 'ease-in-out', ...oz }).finished.catch(() => {})));
  };
  function tepkiYaz(k, tur, ...icerik) {
    k.tepki.className = `masa-tepki ${tur}`;
    k.tepki.replaceChildren(...icerik);
    k.tepki.hidden = !tur;
  }
  function pirilti(k) {
    if (azalt() || kok.classList.contains('masa-sade')) return;
    for (let i = 0; i < 7; i++) {
      const s = e('i', { sinif: 'masa-pirilti' }), a = Math.PI * (0.12 + 0.76 * i / 6);
      Object.assign(s.style, { left: `${k.x}px`, top: `${k.y + (k.altta ? 0 : olcu.b * 0.05)}px`, background: ['#ffd674', '#fff', '#ff8b6b', '#8ff0b4'][i % 4] });
      on.append(s);
      s.animate([{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * 74}px,${-Math.sin(a) * 60}px) rotate(160deg) scale(1)`, opacity: 1, offset: 0.65 },
        { transform: `translate(${Math.cos(a) * 82}px,${-Math.sin(a) * 38}px) rotate(260deg) scale(.4)`, opacity: 0 }], { duration: 950, easing: 'ease-out' }).finished.catch(() => {}).then(() => s.remove());
    }
  }
  async function cevir(k, metin) {
    const no = (k.cevirNo = (k.cevirNo ?? 0) + 1);
    await oynat([k.kart], [{ transform: 'none' }, { transform: 'scale(1.08,1.08) rotateY(90deg)' }], 190, { easing: 'ease-in' });
    if (!canli || no !== k.cevirNo) return;
    kartYaz(k, metin);
    await oynat([k.kart], [{ transform: 'scale(1.08,1.08) rotateY(-90deg)' }, { transform: 'scale(1.12)', offset: 0.6 }, { transform: 'none' }], 330, { easing: 'ease-out' });
  }
  const kisi = koltuk => kisiler.get(koltuk);
  const metinMi = x => (typeof x === 'string' && x.trim() ? x : null);

  // ---- Dışarıya açılanlar ----
  function guncelle(yeni = {}) {
    if (!canli) return;
    durum = { ...durum, ...yeni };
    const { ben } = durum, l = durum.oyuncular.slice(0, 6), bas = Math.max(0, l.findIndex(o => o.koltuk === ben));
    const sirali = l.map((_, i) => l[(bas + i) % l.length]), yeniIz = `${ben}|${sirali.map(o => o.koltuk).join()}`;
    if (yeniIz !== izi) {                            // kişi listesi değişti: yerler baştan kurulur
      izi = yeniIz;
      const acik = new Map([...kisiler].map(([q, k]) => [q, k.acildi]));
      kisiler.forEach(k => clearTimeout(k.yuzSaati));
      kisiler.clear();
      arka.replaceChildren();
      on.replaceChildren();
      altKoltuk = sirali[0]?.koltuk ?? null;
      // Saat yönünde: soldan sağa, benden sonraki oyuncular.
      for (const o of [...sirali.slice(1), ...sirali.slice(0, 1)]) {
        const k = kisiKur(o, o.koltuk === altKoltuk);
        k.acildi = acik.get(o.koltuk) ?? null;
        k.ilk = true;
        kisiler.set(o.koltuk, k);
      }
    }
    for (const o of l) {
      const k = kisi(o.koltuk), benim = o.koltuk === ben, kart = benim ? k.acildi : metinMi(o.kart), no = Number.isInteger(o.karakter) && o.karakter >= 1 && o.karakter <= 8 ? o.karakter : o.koltuk % 8 + 1;
      k.kartVeri = benim ? null : kart;
      k.ad.textContent = benim ? 'Sen' : o.ad;
      k.durum.textContent = o.bagli === false ? 'bağlı değil' : o.rozet ?? '';
      for (const n of [k.govde, k.ust]) n?.classList.toggle('kopuk-kisi', o.bagli === false);
      resimYaz(k, no);
      k.kart.setAttribute('aria-label', benim && kart === null ? 'Senin kartın, kapalı' : `${benim ? 'Senin' : o.ad} kartı: ${kart ?? 'kapalı'}`);
      if (k.dagitiliyor || k.metin === kart && !k.ilk) continue;
      if (k.ilk) { k.ilk = false; kartYaz(k, kart); } else if (k.hedefKart !== kart || k.metin === null) { k.hedefKart = kart; cevir(k, kart); }
    }
    yerlestir();
  }

  function konus(koltuk, metin, { ms = 0 } = {}) {
    clearTimeout(balonSaati);
    const k = kisi(koltuk), m = metinMi(metin);
    if (!k || !m) { if (koltuk === balonKoltuk || !k || koltuk === undefined) { balonKoltuk = null; balonYerlestir(); } return; }
    kisiler.forEach(x => tepkiYaz(x, ''));
    balonKoltuk = koltuk;
    balonYazi.textContent = m;
    balonYerlestir();
    oynat([balon], [{ opacity: 0, transform: `translateY(${k.altta ? 14 : -14}px) scale(.85)` }, { opacity: 1, transform: 'scale(1.03)', offset: 0.7 }, { opacity: 1, transform: 'none' }], 260);
    if (!k.altta) oynat(k.hareketli, [{ transform: 'none' }, { transform: 'translateY(-4px)' }, { transform: 'none' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], 700);
    if (ms > 0) balonSaati = setTimeout(() => { balonKoltuk = null; balonYerlestir(); }, ms);
  }
  function dusun(koltuk, acik = true) {
    const k = kisi(koltuk);
    if (!k) return;
    if (!acik) { if (k.tepki.classList.contains('dusunce')) tepkiYaz(k, ''); return; }
    if (k.tepki.classList.contains('dusunce')) return;
    tepkiYaz(k, 'dusunce', e('i', {}), e('i', {}), e('i', {}));
    k.tepki.setAttribute('aria-label', 'Düşünüyor');
  }
  function oy(koltuk, deger) {
    const k = kisi(koltuk), o = Object.hasOwn(OYLAR, deger ?? '') ? OYLAR[deger] : null;
    if (!k) return;
    if (!o) { tepkiYaz(k, ''); return; }
    if (k.tepki.classList.contains(`oy-${deger}`)) return;
    tepkiYaz(k, `oy-${deger}`, e('b', { 'aria-hidden': 'true', metin: o[0] }), e('span', { metin: o[1] }));
    k.tepki.removeAttribute('aria-label');
    oynat([k.tepki], [{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: 0.6 }, { transform: 'none' }], 320);
    const kareler = deger === 'evet' ? [0, 7, 0, 7, 0].map(y => ({ transform: `translateY(${y}px)` }))
      : deger === 'hayir' ? [0, -7, 7, -6, 5, 0].map(x => ({ transform: `translateX(${x}px)` })) : [0, -4, 4, 0].map(d => ({ transform: `rotate(${d}deg)` }));
    oynat(k.hareketli, kareler, 620);
  }
  function sevin(koltuk) {
    const k = kisi(koltuk);
    if (!k) return;
    tepkiYaz(k, '');
    pirilti(k);
    yuz(k, 'mutlu', 2600);
    oynat(k.hareketli, [{ transform: 'none' }, { transform: 'translateY(3px) scale(1.03,.96)', offset: 0.12 }, { transform: 'translateY(-16px)', offset: 0.32 }, { transform: 'none', offset: 0.5 }, { transform: 'translateY(-9px)', offset: 0.7 }, { transform: 'none' }], 950);
  }
  function uzul(koltuk) {
    const k = kisi(koltuk);
    if (!k) return;
    tepkiYaz(k, '');
    yuz(k, 'saskin', 2200);
    oynat(k.hareketli, [{ transform: 'none' }, { transform: 'translateY(9px) rotate(-3deg)', offset: 0.3 }, { transform: 'translateY(9px) rotate(2deg)', offset: 0.7 }, { transform: 'none' }], 1500);
  }
  async function kartVer(koltuk) {
    const k = kisi(koltuk);
    if (!k) return;
    k.acildi = null;
    k.dagitiliyor = true;
    k.cevirNo = (k.cevirNo ?? 0) + 1;
    kartYaz(k, null);
    const dx = olcu.g / 2 - k.x, dy = olcu.b * 0.68 - k.y;
    await oynat([k.kart], [{ transform: `translate(${dx}px,${k.altta ? -olcu.b * 0.2 : dy}px) rotate(-24deg) scale(.35)`, opacity: 0 }, { transform: `translate(${dx * 0.6}px,${(k.altta ? -olcu.b * 0.2 : dy) * 0.55 - 12}px) rotate(12deg) scale(.7)`, opacity: 1, offset: 0.4 },
      { transform: 'scale(1.08)', opacity: 1, offset: 0.85 }, { transform: 'none', opacity: 1 }], 620, { easing: 'ease-out' });
    k.dagitiliyor = false;
    if (canli && kisi(koltuk) === k && k.kartVeri) { k.hedefKart = k.kartVeri; await cevir(k, k.kartVeri); }
  }
  async function kartAc(koltuk, metin) {
    const k = kisi(koltuk), m = metinMi(metin);
    if (!k || !m) return;
    if (k.koltuk === durum.ben) k.acildi = m; else k.kartVeri = m;
    k.kart.setAttribute('aria-label', `Kart açıldı: ${m}`);
    if (k.metin === m) return;
    k.hedefKart = m;
    yuz(k, 'saskin', 1600);
    await cevir(k, m);
  }

  // ---- Kurulum ----
  const gozcu = new ResizeObserver(() => { if (el.clientWidth !== olcu.g) yerlestir(); });
  gozcu.observe(el);
  visualViewport?.addEventListener('resize', yerlestir);
  const stil = stilYukle();
  stil?.addEventListener('load', yerlestir, { once: true });
  guncelle(ilk);

  return {
    guncelle, konus, dusun, sevin, uzul, oy, kartVer, kartAc,
    kapat() {
      if (!canli) return;
      canli = false;
      clearTimeout(balonSaati);
      kisiler.forEach(k => clearTimeout(k.yuzSaati));
      gozcu.disconnect();
      visualViewport?.removeEventListener('resize', yerlestir);
      kok.getAnimations({ subtree: true }).forEach(a => a.cancel());
      kok.remove();
      kisiler.clear();
    },
  };
}
