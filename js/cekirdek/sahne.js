// Arka plan sahnesi, ekran geçişleri ve oyuna özel büyük efektler. css/sahne.css ile birlikte çalışır.
//
// KURAL: önce ekranın YENİ hâlini çizin, sonra efekti çağırın. Efekt yalnız üstüne süs koyar;
// oyunu ve dokunmayı bekletmez. Her efekt: ad(el, secenek) -> Promise<boolean> ve promise.dur().
// Sonuna kadar oynarsa true, kesilir ya da hiç oynamazsa false döner; asla hata fırlatmaz.
// Ortak seçenek: titresim (desen ya da false). Titreşim yalnız sahneBagla({titret}) verilmişse çalışır.
// Oyuncu sayısı varsayılmaz; adlar metin olarak dışarıdan verilir.
//
// KURULUM (çekirdek, bir kez)
//   sahneKur()                              arka planı kurar          sahneKapat() kaldırır
//   sahneBagla({ titret, efekt })           titret(desen); efekt verilmezse ./efekt.js kendisi yüklenir
//   sahneMod('menu'|'oyun'|'sakin'|'son'|'savas')   oyun: soluk, sakin: süreli tur (kar durur), son: son yarım saat,
//                                        savas: fırtınalı deniz; mermi, patlama, batma ve suSicramasi ağırlaşır
//   hareketiAzalt(true|false)               uygulama ayarı; telefonun kendi ayarına ek olarak
//   durHepsi()                              süren tüm efektleri son hâline atlatır (ekran değişirken)
//   olcumBasla() / olcumBitir()             Şimşek Düello ölçümü: arada HİÇBİR efekt ve kar çalışmaz
//
// EFEKT             el                      seçenekler                                    süre (ms)
//   bekleyis        kart                    kalanMs, metin (kalanMs yoksa döngü)          sonuç gelene dek
//   dogru           kart                    metin ya da {metin, alt}                      1700
//   yanlis          kart                    metin ya da {metin, alt}                      1500
//   kartDustu       kapalı kart / yeri                                                    600
//   rakipHareketi   oyuncunun kartı         tur ya da {tur, ad, ms}; tur: 'dusunuyor'|
//                                           'yaziyor'|'salliyor'|'nisan'                  2500, yinelenince uzar
//   gecis           yeni ekran              tur:'kay'|'kar'|'perde'                       350/500/800
//   siraDegisti     alt panel               benim, metin                                  400
//   geriSayim       alan (ya da body)       adimlar, adimMs, titresim:false               adım x süre
//   kazandin        body                    baslik, alt                                   2800
//   kaybettin       body                    baslik, alt                                   1500
//   berabere        body                    baslik, alt                                   1800
//   puan            puan yazısı             metin ('+1')                                  500
//   damga           kart / balon            metin, ton:'kirmizi'|'yesil'|'sari'           500
//   mermi           hedef kare              nereden (öğe; yoksa ekranın altı)             450
//   suSicramasi     kare                                                                  600
//   patlama         kare                    izgara (sarsılacak öğe)                       650
//   batma           ızgara                  hucreler:[öğe], metin                         1300
//   sonar           ızgara                  hucreler:[öğe], sayi                          900
//   zarSalla        zarları taşıyan öğe                                                   700
//   zar3b           zar alanı               yuzler:[3,5], boy                             900
//   zarAc           zarları taşıyan öğe     sayilan:[sıra no]                             en çok 1200
//   zarKaybi        kaybolan zarın yeri                                                   500
//   kartKilitle     seçilen kart                                                          450
//   kartlariAc      kartları taşıyan öğe    kartlar:[öğe] (en çok 6)                      500
//   simsek          vurulan öğe                                                           600
//   kimlikAc        kimlik kartı            isaret (emoji)                                900
//   ibreKay         yarım daire kadran      ibre, hedef (0-100), merkezY, yaricap, bantlar 1200
//   paraUc          veren                   hedef (öğe), tutar, adet                      700
//   evKur           tahta karesi            konak                                         500
//   iflas           tahta                   rozetler:[öğe], metin                         1500
//
// ÖRNEK:  import * as sahne from '../cekirdek/sahne.js';
//         sahne.patlama(kare, { izgara });
// BEKLEYİŞ: durum 'bekleyis' iken her çizimde sahne.bekleyis(kart, {kalanMs, metin}) çağrılabilir; ikinci çağrı
//         baştan başlatmaz. Sonuç gelince sahne.dogru(kart, 'Kedi!') ya da sahne.yanlis(...) karanlığı devralır.

export const TITRESIM = {
  dokun: [15], sira: [60, 60, 60], dogru: [40, 40, 80], yanlis: [180], yasak: [80, 50, 80, 50, 80],
  zafer: [60, 60, 60, 60, 60, 60, 250], kaybet: [100, 80, 100], odul: [30, 40, 60],
  zarSalla: [20, 40, 20, 40, 20, 40, 30], yalanci: [80, 40, 120], zarKaybi: [120], kartAc: [25],
  iska: [20], isabet: [70], batti: [100, 50, 100, 50, 250], sonar: [15, 120, 15],
  zar: [30], para: [20], ev: [35], iflas: [120], nabiz: [28, 90, 45]
};

import { cal } from './ses.js';
// Efekt adı -> ses. mermi burada yok: Amiral Battı topu ve ıslığı kendi zamanlar.
const SESLER = {
  dogru: 'dogru', yanlis: 'yanlis', kartDustu: 'kart', kazandin: 'zafer', kaybettin: 'kayip', berabere: 'berabere', puan: 'puan',
  damga: 'damga', suSicramasi: 'su', patlama: 'patlama', batma: 'batma', sonar: 'sonar', zarSalla: 'zarSalla', zar3b: 'zar', zarAc: 'kart',
  zarKaybi: 'dus', kartKilitle: 'kilit', kartlariAc: 'kart', kimlikAc: 'kart', simsek: 'simsek', ibreKay: 'ibre', paraUc: 'para', evKur: 'ev', iflas: 'iflas',
};
const SVG = 'http://www.w3.org/2000/svg';
const TAU = Math.PI * 2;
const EN_COK_EFEKT = 12;
const azaltSorgu = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

let zorlaAzalt = false;
let olcum = false;
let titret = null;
let efekt = null;
let ust = null;          // efekt katmanlarının ortak kabı
let kalite = 1;          // yavaş telefonda 0.5'e iner
const suren = new Set(); // çalışan efektler

import('./efekt.js').then((m) => { if (!efekt) efekt = m.default || m; }, () => {});

const ara = (a, b) => a + Math.random() * (b - a); // yalnız görsellik
const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
const yumusak = (t) => 1 - (1 - t) ** 3;
const azalt = () => zorlaAzalt || !!(azaltSorgu && azaltSorgu.matches);

export function sahneBagla(b = {}) {
  if (typeof b.titret === 'function') titret = b.titret;
  if (b.efekt) efekt = b.efekt;
}

export function hareketiAzalt(acik) {
  zorlaAzalt = !!acik;
  if (zorlaAzalt) durHepsi();
  arkaGuncelle();
}

export function durHepsi() {
  for (const i of [...suren]) i.bit(false);
}

export function olcumBasla() {
  olcum = true;
  durHepsi();
  // Süren konfeti de kalksın. temizle() sayaçları da durduracağı için kullanılmaz.
  if (efekt && efekt.azalt && efekt.hareketiAzalt && !efekt.azalt()) {
    efekt.hareketiAzalt(true);
    efekt.hareketiAzalt(false);
  }
  arkaGuncelle();
}

export function olcumBitir() {
  olcum = false;
  arkaGuncelle();
}

function titre(desen) {
  if (desen && titret) { try { titret(desen); } catch { /* titreşim önemsiz */ } }
}

// ---------- ortak çizim döngüsü ----------

const cizimler = new Set(); // { ciz(an) }
let kare = 0;
let sonAn = 0;
let olcumler = [];

function dongu(an) {
  kare = 0;
  const fark = an - sonAn;
  sonAn = an;
  if (fark > 0 && fark < 200 && kalite === 1) {
    olcumler.push(fark);
    if (olcumler.length >= 30) {
      if (olcumler.reduce((a, b) => a + b, 0) / olcumler.length > 24) kalite = 0.5;
      olcumler = [];
    }
  }
  for (const c of [...cizimler]) {
    try { c.ciz(an); } catch (h) { cizimler.delete(c); console.error(h); }
  }
  donguBaslat();
}

function donguBaslat() {
  if (!kare && cizimler.size && !document.hidden) kare = requestAnimationFrame(dongu);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(kare);
    kare = 0;
    olcumler = [];
    durHepsi();
  }
  arkaGuncelle();
  donguBaslat();
});

document.addEventListener('pointerdown', () => {
  const an = performance.now();
  // 150 ms: efekti başlatan dokunuşun kendisi efekti kesmesin.
  for (const i of [...suren]) if (i.atlanir && an - i.bas > 150) i.bit(false);
}, { passive: true, capture: true });

// ---------- efekt çalıştırıcı ----------

function yap(sinif, kok, metin) {
  const d = document.createElement('div');
  d.className = sinif;
  if (metin !== undefined) d.textContent = metin;
  if (kok) kok.appendChild(d);
  return d;
}

// Yalnız bu dosyadaki sabit çizimler için; dışarıdan gelen metin buraya verilmez.
function resim(sinif, kutu, ic, kok) {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', kutu);
  s.setAttribute('class', sinif);
  s.innerHTML = ic;
  if (kok) kok.appendChild(s);
  return s;
}

function yerlestir(d, x, y, g, h) {
  d.style.left = `${x}px`;
  d.style.top = `${y}px`;
  if (g !== undefined) d.style.width = `${g}px`;
  if (h !== undefined) d.style.height = `${h}px`;
  return d;
}

function ustKap() {
  if (!ust) {
    ust = yap('sh-ust');
    ust.setAttribute('aria-hidden', 'true');
  }
  if (!ust.isConnected) document.body.appendChild(ust);
  return ust;
}

function kesik() {
  const p = Promise.resolve(false);
  p.dur = () => {};
  return p;
}

const bul = (ad, el) => [...suren].find((i) => i.ad === ad && (!el || i.el === el));

// kur(i): efekti kurar. a: { titresim, atlanir, sade(i) }
function oynat(ad, el, sure, s, kur, a = {}) {
  if (!document.body || !el || !el.isConnected || olcum || document.hidden) return kesik();
  const eski = bul(ad, el);
  if (eski) eski.bit(false);
  if (suren.size >= EN_COK_EFEKT) {
    const ilk = [...suren].find((i) => i.ad !== 'bekleyis');
    if (ilk) ilk.bit(false);
  }

  let coz;
  let sonZaman = 0;
  const soz = new Promise((r) => { coz = r; });
  const zamanlar = new Set();
  const canli = [];
  const cizen = [];
  const katman = yap('sh-katman', ustKap());
  const i = {
    ad, el, soz, katman, bas: performance.now(), atlanir: !!a.atlanir, yer: el.getBoundingClientRect(),
    sonra(ms, is) {
      const z = setTimeout(() => { zamanlar.delete(z); is(); }, ms);
      zamanlar.add(z);
    },
    anim(d, kareler, ms, ek) {
      if (!d || !d.animate) return null;
      // Katmandaki geçici öğe son karede kalır; oyunun kendi öğesinde iz bırakılmaz.
      const c = d.animate(kareler, { duration: ms, easing: 'ease-out', fill: katman.contains(d) ? 'both' : 'backwards', ...ek });
      canli.push(c);
      return c;
    },
    tuval(x, y, g, h, ms, ciz) {
      const c = document.createElement('canvas');
      const oran = Math.min(window.devicePixelRatio || 1, 1.5);
      c.className = 'sh-tuval';
      c.width = Math.max(1, Math.round(g * oran));
      c.height = Math.max(1, Math.round(h * oran));
      yerlestir(c, x, y, g, h);
      katman.appendChild(c);
      const k = c.getContext('2d');
      if (!k) return;
      let bas = 0;
      const is = {
        ciz(an) {
          if (!bas) bas = an;
          const t = Math.min(1, (an - bas) / ms);
          k.setTransform(oran, 0, 0, oran, 0, 0);
          k.clearRect(0, 0, g, h);
          ciz(k, t, an - bas);
          if (t >= 1) cizimler.delete(is);
        }
      };
      cizen.push(is);
      cizimler.add(is);
      donguBaslat();
    },
    uzat(ms) {
      clearTimeout(sonZaman);
      sonZaman = setTimeout(() => i.bit(true), ms);
    },
    bit(tamam) {
      if (!suren.delete(i)) return;
      clearTimeout(sonZaman);
      for (const z of zamanlar) clearTimeout(z);
      for (const c of canli) c.cancel();
      for (const c of cizen) cizimler.delete(c);
      katman.remove();
      if (!suren.size) {
        document.documentElement.classList.remove('sahne-efekt');
        if (ust) ust.remove();
      }
      coz(!!tamam);
    }
  };
  soz.dur = () => i.bit(false);
  suren.add(i);
  document.documentElement.classList.add('sahne-efekt');
  titre(s.titresim === undefined ? a.titresim : s.titresim);
  if (SESLER[ad] && s.ses !== false) cal(SESLER[ad]);

  let ms = sure;
  try {
    if (azalt()) {
      ms = 150;
      if (el !== document.body) i.anim(el, [{ opacity: 0.35 }, { opacity: 1 }], 150);
      if (a.sade) ms = a.sade(i) || ms;
    } else {
      kur(i);
    }
  } catch (h) {
    console.error(h);
    i.bit(false);
    return soz;
  }
  i.uzat(ms);
  return soz;
}

// Azaltılmış harekette yazıyı kısa süre durağan gösterir.
const sadeYazi = (metin, ton) => (i) => {
  const d = yap(`sh-bant sh-bant-${ton || 'altin'}`, i.katman, metin);
  i.anim(d, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], 900);
  return 900;
};

const salla = (i, el, g, ms = 300) => i.anim(el,
  [0, -g, g, -g * 0.7, g * 0.6, -g * 0.3, 0].map((x, n) => ({ transform: `translate(${x}px, ${n % 2 ? g / 3 : 0}px)` })), ms);

const parca = (x, y, s) => { if (efekt && efekt.parcacik) efekt.parcacik(x, y, s); };
const orta = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const secenek = (s, ad) => (s && typeof s === 'object' ? s : s === undefined ? {} : { [ad]: String(s) });

function birlesik(ogeler) {
  const r = ogeler.map((o) => o.getBoundingClientRect());
  const left = Math.min(...r.map((o) => o.left));
  const top = Math.min(...r.map((o) => o.top));
  return {
    left, top, hepsi: r,
    width: Math.max(...r.map((o) => o.right)) - left,
    height: Math.max(...r.map((o) => o.bottom)) - top
  };
}

// Yumuşak ışık lekesi; bir kez çizilir, sonra kopyalanır.
const lekeler = new Map();
function leke(renk) {
  let c = lekeler.get(renk);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const k = c.getContext('2d');
    const d = k.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, `rgba(${renk},1)`);
    d.addColorStop(0.35, `rgba(${renk},.55)`);
    d.addColorStop(1, `rgba(${renk},0)`);
    k.fillStyle = d;
    k.fillRect(0, 0, 64, 64);
    lekeler.set(renk, c);
  }
  return c;
}
function isik(k, renk, x, y, r, a) {
  if (a <= 0 || r <= 0) return;
  k.globalAlpha = Math.min(1, a);
  k.drawImage(leke(renk), x - r, y - r, r * 2, r * 2);
}

// ---------- ressamlar: (k, t 0..1) merkez 0,0 ----------

function atesRessami(b, agir) {
  const n = Math.round((agir ? 46 : 28) * kalite);
  const kivilcim = Array.from({ length: n }, (_, j) => ({ a: j / n * TAU + ara(-0.15, 0.15), v: ara(0.9, agir ? 3.1 : 2.1) * b, o: ara(0.55, 1) }));
  const alev = Array.from({ length: 9 }, () => ({ a: ara(0, TAU), d: ara(0.1, 0.55) * b, r: ara(0.45, 0.85) * b, g: ara(0, 0.12) }));
  const duman = Array.from({ length: agir ? Math.round(14 * kalite) : 6 }, (_, j) => ({ x: ara(-0.5, 0.5) * b, r: ara(0.4, 0.7) * b, y: ara(0.7, 1.5) * b * (agir ? 1.5 : 1), g: agir ? j * 0.025 : 0 }));
  const enkaz = agir ? Array.from({ length: 9 }, () => ({ x: ara(-1.6, 1.6) * b, v: ara(3.4, 6.2) * b, r: ara(0.07, 0.15) * b, d: ara(-9, 9) })) : [];
  return (k, t) => {
    k.globalCompositeOperation = 'source-over';
    for (const d of duman) {
      const s = sinirla((t - (agir ? 0.08 : 0.2) - d.g) / (agir ? 0.6 : 0.8), 0, 1);
      isik(k, agir ? '92,88,90' : '70,74,92', d.x * (1 + s) + (agir ? s * s * b * 0.7 : 0), -d.y * s, d.r * (0.6 + s * (agir ? 1.3 : 1)), Math.sin(Math.PI * s) * (agir ? 0.95 : 0.6));
    }
    for (const p of enkaz) {
      k.save();
      k.globalAlpha = Math.min(1, (1 - t) * 3);
      k.fillStyle = '#5d5a60';
      k.translate(p.x * t, -p.v * t + p.v * 1.25 * t * t);
      k.rotate(p.d * t);
      k.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r);
      k.restore();
    }
    k.globalCompositeOperation = 'lighter';
    isik(k, '255,244,205', 0, 0, b * (0.6 + yumusak(t) * 1.3), 1 - t * 2.4);
    for (const f of alev) {
      const s = sinirla((t - f.g) / 0.6, 0, 1);
      const e = yumusak(s);
      const x = Math.cos(f.a) * f.d * e * 1.7;
      const y = Math.sin(f.a) * f.d * e * 1.7 - e * b * 0.25;
      isik(k, '255,96,24', x, y, f.r * (0.4 + e), (1 - s) * 0.9);
      isik(k, '255,204,72', x, y, f.r * (0.25 + e * 0.5), (1 - s) * 0.9);
    }
    k.globalAlpha = Math.max(0, 1 - t * 1.6);
    k.strokeStyle = '#ffb14a';
    k.lineWidth = 3 * (1 - t) + 0.5;
    k.beginPath(); k.arc(0, 0, b * (0.3 + yumusak(t) * 1.5), 0, TAU); k.stroke();
    k.lineCap = 'round';
    k.lineWidth = 2;
    for (const p of kivilcim) {
      const s = t / p.o;
      if (s >= 1) continue;
      const u = yumusak(s) * p.v;
      const v = yumusak(Math.max(0, s - 0.12)) * p.v;
      const dus = s * s * b * 0.6;
      k.globalAlpha = 1 - s;
      k.strokeStyle = s < 0.4 ? '#fff1b8' : '#ff9a3c';
      k.beginPath();
      k.moveTo(Math.cos(p.a) * v, Math.sin(p.a) * v + dus);
      k.lineTo(Math.cos(p.a) * u, Math.sin(p.a) * u + dus);
      k.stroke();
    }
    k.globalAlpha = 1;
    k.globalCompositeOperation = 'source-over';
  };
}

function suRessami(b, agir) {
  const damla = Array.from({ length: Math.round((agir ? 34 : 18) * kalite) }, () => ({ x: ara(-0.85, 0.85) * b * (agir ? 1.7 : 1), v: ara(3, 6) * b * (agir ? 1.9 : 1), r: ara(1.6, 3.8), g: ara(0, 0.1) }));
  return (k, t) => {
    for (const g of [0, 0.18]) {
      const s = sinirla((t - g) / 0.8, 0, 1);
      if (!s || s === 1) continue;
      k.globalAlpha = 1 - s;
      k.strokeStyle = '#d5efff';
      k.lineWidth = 2.5 * (1 - s) + 0.6;
      k.beginPath(); k.ellipse(0, b * 0.2, b * (0.25 + s * 1.25), b * (0.1 + s * 0.5), 0, 0, TAU); k.stroke();
    }
    const boy = Math.sin(Math.PI * Math.min(1, t * 1.35)) * b * (agir ? 3.3 : 1.7);
    const en = agir ? 1.45 : 1;
    if (agir) for (let n = -2; n < 3; n++) isik(k, '190,215,235', n * b * 0.34 * (0.6 + t), b * 0.15 - boy * 0.12, b * (0.35 + t * 0.7), Math.sin(Math.PI * t) * 0.6); // serpinti sisi
    if (boy > 1) {
      const d = k.createLinearGradient(0, b * 0.2, 0, -boy);
      d.addColorStop(0, agir ? 'rgba(96,140,170,.85)' : 'rgba(110,190,255,.75)');
      d.addColorStop(1, 'rgba(255,255,255,.95)');
      k.globalAlpha = 0.9;
      k.fillStyle = d;
      k.beginPath();
      k.moveTo(-b * 0.38 * en, b * 0.25);
      k.quadraticCurveTo(-b * 0.1 * en, -boy * 0.35, -b * 0.13 * en, -boy * 0.85);
      k.quadraticCurveTo(0, -boy * 1.2, b * 0.13 * en, -boy * 0.85);
      k.quadraticCurveTo(b * 0.1 * en, -boy * 0.35, b * 0.38 * en, b * 0.25);
      k.fill();
    }
    for (const p of damla) {
      const s = sinirla((t - p.g) / 0.9, 0, 1);
      if (!s || s === 1) continue;
      const y = -p.v * s + p.v * 1.12 * s * s;
      k.globalAlpha = Math.min(1, (1 - s) * 2);
      k.fillStyle = p.r > 2.8 ? '#8fd0ff' : '#ffffff';
      k.beginPath(); k.ellipse(p.x * s, y, p.r * 0.8, p.r * (1.1 + (1 - s) * 0.5), 0, 0, TAU); k.fill();
    }
    k.globalAlpha = 1;
  };
}

function ortadaCiz(i, r, yay, ms, ressam) {
  const m = orta(r);
  i.tuval(m.x - yay, m.y - yay, yay * 2, yay * 2, ms, (k, t) => { k.translate(yay, yay); ressam(k, t); });
}

function karTozu(i, x, y, b, gecikme) {
  i.sonra(gecikme, () => i.tuval(x - b * 1.3, y - b * 0.7, b * 2.6, b, 300, (k, t) => {
    for (let n = 0; n < 12; n++) {
      const yon = n % 2 ? 1 : -1;
      isik(k, '255,255,255', b * 1.3 + yon * b * (0.25 + yumusak(t) * (0.3 + n * 0.055)), b * 0.7 - Math.sin(Math.PI * t) * (n % 5) * 4, 5 + n % 4 * 2 + t * 5, (1 - t) * 0.85);
    }
    k.globalAlpha = 1;
  }));
}

// ---------- bekleyiş ve birlikte açılan sonuç ----------

function karanlik(i, r) {
  const m = orta(r);
  const d = yap('sh-karanlik', i.katman);
  d.style.setProperty('--x', `${m.x}px`);
  d.style.setProperty('--y', `${m.y}px`);
  d.style.setProperty('--r', `${sinirla(Math.max(r.width, r.height) * 0.62, 60, 230)}px`);
  return d;
}

// Kartın altında yer varsa altına, yoksa üstüne yazar; kartı örtmez.
const yaziYeri = (r, boy) => (r.bottom + 30 + boy < window.innerHeight ? r.bottom + 30 : Math.max(16, r.top - boy - 30));

export function bekleyis(el, s = {}) {
  s = secenek(s, 'metin');
  const eski = bul('bekleyis');
  if (eski && el && el.isConnected) {
    if (eski.el !== el) { eski.el = el; eski.titret(); } // ekran yeniden çizildi, sahne sürsün
    return eski.soz;
  }
  const kalan = Number.isFinite(s.kalanMs) ? sinirla(s.kalanMs, 300, 10000) : 0;
  const metin = s.metin || 'Bakalım…';
  const kur = (sade) => (i) => {
    const r = i.yer;
    const ortu = karanlik(i, r);
    const y = yap('sh-bek-yazi', i.katman, metin);
    y.style.top = `${yaziYeri(r, 80)}px`;
    if (!sade) {
      i.anim(ortu, [{ opacity: 0 }, { opacity: 1 }], 350);
      i.anim(y, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 350, { delay: 150 });
    }
    const m = orta(r);
    const b = Math.max(r.width, r.height) * 0.75;
    let titreme = null;
    i.titret = () => {
      if (sade) return;
      if (titreme) titreme.cancel();
      const gerilim = kalan ? sinirla((performance.now() - i.bas) / kalan, 0, 1) : 0.4;
      const g = 0.7 + gerilim * 2.6;
      titreme = i.anim(i.el, [[0, 0, 0], [-g, g * 0.5, -g * 0.3], [g, -g * 0.4, g * 0.35], [-g * 0.6, -g * 0.5, g * 0.2], [g * 0.7, g * 0.4, -g * 0.25], [0, 0, 0]]
        .map(([x, a, d]) => ({ transform: `translate(${x}px,${a}px) rotate(${d}deg)` })), 260, { iterations: Infinity, easing: 'linear', fill: 'none' });
    };
    const vurus = () => {
      const oran = kalan ? sinirla((performance.now() - i.bas) / kalan, 0, 1) : 0.45;
      if (s.titresim !== false) titre(TITRESIM.nabiz);
      if (!sade) {
        i.titret();
        for (const [gec, boy] of [[0, 1], [150, 0.8]]) { // "güm güm"
          const h = yerlestir(yap('sh-nabiz', i.katman), m.x - b, m.y - b, b * 2, b * 2);
          const c = i.anim(h, [{ opacity: 0, transform: 'scale(.55)' }, { opacity: 0.85, transform: 'scale(.7)', offset: 0.15 }, { opacity: 0, transform: `scale(${0.9 + boy * 0.35 + oran * 0.25})` }], 620, { delay: gec });
          if (c) c.onfinish = () => h.remove();
        }
        i.anim(y, [{ transform: 'scale(1)' }, { transform: `scale(${1.04 + oran * 0.07})`, offset: 0.25 }, { transform: 'scale(1)' }], 380, { fill: 'none' });
      }
      i.sonra(kalan ? 950 - oran * 510 : 800, vurus); // en hızlı 440 ms: saniyede 3'ün altında
    };
    vurus();
    // Süre dolunca sahne kapanmaz; sonuç iletisi gecikirse gerilim sürer. Yine de sonsuza dek kalmaz.
    return kalan ? kalan + 5000 : 60000;
  };
  let sure = 0;
  const p = oynat('bekleyis', el, kalan ? kalan + 5000 : 60000, { titresim: false }, (i) => { sure = kur(false)(i); }, { sade: (i) => { sure = kur(true)(i); return sure; } });
  return p;
}

function sonuc(ad, el, s, ms, titresim, ic) {
  s = secenek(s, 'metin');
  const onceki = bul('bekleyis');
  const devral = !!onceki;
  const metin = s.metin || (ad === 'dogru' ? 'Doğru!' : 'Yanlış!');
  const kur = (sade) => (i) => {
    const r = i.yer;
    const p = yap(`sh-sonuc sh-sonuc-${ad}`, i.katman);
    const ortu = karanlik(i, r);
    p.appendChild(ortu);
    const renk = yap('sh-sonuc-renk', p);
    const kutu = yap('sh-sonuc-kutu', p);
    const isaret = resim('sh-sonuc-isaret', '0 0 100 100', ad === 'dogru'
      ? '<circle cx="50" cy="50" r="46" fill="#1f9d63" stroke="#fff" stroke-width="5"/><path d="M27 52 44 68 74 35" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/>'
      : '<circle cx="50" cy="50" r="46" fill="#c9303a" stroke="#fff" stroke-width="5"/><path d="M33 33 67 67M67 33 33 67" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" pathLength="100"/>', kutu);
    const b = yap('sh-sonuc-metin', kutu, metin);
    if (s.alt) yap('sh-son-alt', kutu, s.alt);
    kutu.style.top = `${yaziYeri(r, 170)}px`;
    if (sade) return 1200;
    // Bekleyişin karanlığı kesilmeden sürer; tek başına çağrılırsa yumuşakça kararır.
    i.anim(ortu, [{ opacity: devral ? 1 : 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], ms, { easing: 'linear' });
    i.anim(renk, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0.55, offset: 0.4 }, { opacity: 0 }], ms, { easing: 'linear' });
    i.anim(isaret, [{ opacity: 0, transform: 'scale(2.6)' }, { opacity: 1, transform: 'scale(.88)', offset: 0.6 }, { opacity: 1, transform: 'none' }], 320, { easing: 'ease-in' });
    i.anim(isaret.lastChild, [{ strokeDasharray: '0 100' }, { strokeDasharray: '100 0' }], 260, { delay: 220 });
    i.anim(b, [{ opacity: 0, transform: 'translateY(16px) scale(.7)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.7 }, { opacity: 1, transform: 'none' }], 340, { delay: 200 });
    i.anim(kutu, [{ opacity: 1 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], ms, { easing: 'linear' });
    ic(i, r, p);
    return ms;
  };
  const soz = oynat(ad, el, ms, s, kur(false), { titresim, atlanir: true, sade: kur(true) });
  // Yeni katman yerleştikten sonra eskisi kalkar: arada aydınlanan kare olmaz.
  if (onceki) onceki.bit(true);
  return soz;
}

export function dogru(el, s) {
  return sonuc('dogru', el, s, 1700, TITRESIM.dogru, (i, r, p) => {
    const m = orta(r);
    const isin = yap('sh-isin sh-isin-yesil');
    yerlestir(isin, m.x - 450, m.y - 450);
    p.insertBefore(isin, p.lastChild);
    i.anim(isin, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.9, transform: 'scale(.8) rotate(8deg)', offset: 0.2 }, { opacity: 0, transform: 'scale(1) rotate(35deg)' }], 1700, { easing: 'linear' });
    i.anim(i.el, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: 0.35 }, { transform: 'scale(.98)', offset: 0.7 }, { transform: 'none' }], 480);
    const h = Math.max(r.width, r.height);
    const halka = yerlestir(yap('sh-altin-halka', p), m.x - h, m.y - h, h * 2, h * 2);
    i.anim(halka, [{ opacity: 1, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.5)' }], 650);
    parca(m.x, m.y, { adet: 36, hiz: 340, boy: 8, sekil: 'yildiz', omur: 1100, renkler: ['#f5c542', '#ffffff', '#4cc38a'] });
    i.sonra(250, () => { if (efekt && efekt.konfeti) efekt.konfeti({ adet: 50 }); });
  });
}

export function yanlis(el, s) {
  return sonuc('yanlis', el, s, 1500, TITRESIM.yanlis, (i, r, p) => {
    const m = orta(r);
    i.sonra(120, () => salla(i, i.el, 9, 420));
    const top = yerlestir(yap('sh-kartopu', p), m.x - 26, m.y - 26, 52, 52); // kar topu karta çarpar
    i.anim(top, [{ opacity: 1, transform: 'translate(170px,-260px) scale(1.7)' }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0, transform: 'scale(2.2,1.7)' }], 220, { easing: 'ease-in' });
    const leke_ = Array.from({ length: 26 }, () => ({ a: ara(0, TAU), v: ara(0.3, 1.35) * 100, r: ara(3, 10), d: ara(10, 90) }));
    i.tuval(m.x - 170, m.y - 170, 340, 340, 1300, (k, t, an) => {
      const u = sinirla((an - 175) / 1100, 0, 1);
      if (!u) return;
      const e = yumusak(Math.min(1, u * 3.2));
      isik(k, '255,255,255', 170, 170, 40 + e * 22, (1 - u) * 1.1);
      for (const q of leke_) isik(k, '240,248,255', 170 + Math.cos(q.a) * q.v * e, 170 + Math.sin(q.a) * q.v * e + u * u * q.d, q.r * (1.3 - u * 0.5), (1 - u) * 1.4);
      k.globalAlpha = 1;
    });
  });
}

export function kartDustu(el, s = {}) {
  return oynat('kartDustu', el, 600, s, (i) => {
    const r = i.yer;
    const m = orta(r);
    const golge = yerlestir(yap('sh-golge', i.katman), r.left - 6, r.bottom - r.height * 0.16, r.width + 12, r.height * 0.28);
    const kart = yerlestir(yap('sh-kart-arka', i.katman), r.left, r.top, r.width, r.height);
    resim('sh-arka-kar', '-12 -12 24 24', KRISTAL, kart);
    const yon = Math.random() < 0.5 ? -1 : 1;
    const yuk = Math.min(r.bottom + 20, 420);
    i.anim(el, [{ opacity: 0 }, { opacity: 0, offset: 0.92 }, { opacity: 1 }], 600, { easing: 'linear' });
    i.anim(golge, [{ opacity: 0, transform: 'scale(1.8)' }, { opacity: 0.6, transform: 'none', offset: 0.55 }, { opacity: 0.4, transform: 'none', offset: 0.9 }, { opacity: 0 }], 600);
    i.anim(kart, [
      { opacity: 1, transform: `translate(${yon * 50}px,${-yuk}px) rotate(${yon * 55}deg) scale(1.35)`, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { opacity: 1, transform: `rotate(${yon * -7}deg) scale(.96)`, offset: 0.55, easing: 'ease-out' },
      { opacity: 1, transform: `translateY(-9px) rotate(${yon * 3}deg)`, offset: 0.7, easing: 'ease-in' },
      { opacity: 1, transform: 'none', offset: 0.85 }, { opacity: 1, transform: 'none', offset: 0.95 }, { opacity: 0, transform: 'none' }], 600);
    karTozu(i, m.x, r.bottom, Math.min(r.width, 90), 320);
  }, { titresim: TITRESIM.dokun });
}

const HAREKET = {
  dusunuyor: ['düşünüyor', '<circle cx="13" cy="20" r="4"/><circle cx="24" cy="20" r="4"/><circle cx="35" cy="20" r="4"/>'],
  yaziyor: ['yazıyor', '<path d="M8 36h30" stroke="#ffe08a" stroke-width="3" stroke-linecap="round"/><g><path d="m14 31 3-9L32 7l6 6-15 15z" fill="#f5c542"/><path d="m14 31 3-9 6 6z" fill="#fff"/></g>'],
  salliyor: ['zar sallıyor', '<g><path d="M11 10h26l-4 28H15z" fill="#d93a42"/><path d="M12 17h24l-1 6H13z" fill="#fff"/><ellipse cx="24" cy="10" rx="13" ry="3.5" fill="#5a1c22" stroke="#fff" stroke-width="1.5"/></g>'],
  nisan: ['nişan alıyor', '<g fill="none" stroke="#ff7378" stroke-width="3"><circle cx="24" cy="22" r="11"/><path d="M24 5v10M24 29v10M7 22h10M31 22h10"/></g>']
};

export function rakipHareketi(el, s) {
  s = secenek(s, 'tur');
  const tur = HAREKET[s.tur] ? s.tur : 'dusunuyor';
  const ms = sinirla(Number(s.ms) || 2500, 300, 15000);
  const eski = bul('rakipHareketi', el);
  if (eski && eski.tur === tur) { eski.uzat(ms); return eski.soz; }
  const kur = (sade) => (i) => {
    const r = i.yer;
    i.tur = tur;
    const [yazi, ic] = HAREKET[tur];
    const b = yap('sh-hareket', i.katman);
    const c = resim('sh-hareket-cizim', '0 0 48 44', ic, b);
    yap('', b, s.ad ? `${s.ad} ${yazi}` : `${yazi[0].toLocaleUpperCase('tr')}${yazi.slice(1)}`);
    const g = b.offsetWidth;
    yerlestir(b, sinirla(r.left + r.width / 2 - g / 2, 6, Math.max(6, window.innerWidth - g - 6)), r.top > 56 ? r.top - 48 : r.bottom + 6);
    if (sade) return ms;
    i.anim(b, [{ opacity: 0, transform: 'translateY(8px) scale(.8)' }, { opacity: 1, transform: 'none' }], 180);
    const sur = (d, k, t, ek) => i.anim(d, k, t, { iterations: Infinity, easing: 'ease-in-out', ...ek });
    if (tur === 'dusunuyor') [...c.children].forEach((n, j) => sur(n, [{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)', offset: 0.3 }, { transform: 'translateY(0)', offset: 0.6 }, { transform: 'translateY(0)' }], 1000, { delay: j * 150 }));
    if (tur === 'yaziyor') sur(c.lastChild, [{ transform: 'translate(-3px,1px) rotate(0deg)' }, { transform: 'translate(2px,-1px) rotate(5deg)' }, { transform: 'translate(7px,1px) rotate(-3deg)' }, { transform: 'translate(-3px,1px)' }], 700);
    if (tur === 'salliyor') sur(c.firstChild, [{ transform: 'rotate(-16deg)' }, { transform: 'translateY(-4px) rotate(16deg)' }, { transform: 'rotate(-16deg)' }], 420);
    if (tur === 'nisan') sur(c.firstChild, [{ transform: 'translate(-5px,2px)' }, { transform: 'translate(4px,-3px) scale(.85)' }, { transform: 'translate(3px,4px)' }, { transform: 'translate(-5px,2px)' }], 1600);
    return ms;
  };
  return oynat('rakipHareketi', el, ms, s, kur(false), { sade: kur(true) });
}

// ---------- genel ----------

export function gecis(el, s = {}) {
  const tur = s.tur || 'kay';
  const ms = { kay: 350, kar: 500, perde: 800 }[tur] || 350;
  return oynat('gecis', el, ms, s, (i) => {
    if (tur === 'perde') {
      for (const yan of ['sol', 'sag']) {
        const p = yap(`sh-perde sh-perde-${yan}`, i.katman);
        i.anim(p, [{ transform: 'translateX(0) scaleX(1)' }, { transform: `translateX(${yan === 'sol' ? -104 : 104}%) scaleX(.55)` }], 760, { easing: 'cubic-bezier(.65,0,.3,1)' });
      }
      return;
    }
    if (tur === 'kar') {
      const b = yap('sh-buz', i.katman);
      for (let n = 0; n < 9; n++) {
        yerlestir(resim('sh-kristal', '-12 -12 24 24', KRISTAL, b), ara(20, 180), window.innerHeight * n / 9, ara(18, 44));
      }
      i.anim(b, [{ transform: 'translateX(-240px) skewX(-12deg)' }, { transform: `translateX(${window.innerWidth + 120}px) skewX(-12deg)` }], 500, { easing: 'ease-in-out' });
    }
    [...el.children].slice(0, 8).forEach((c, n) => i.anim(c,
      [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 230, { delay: n * 15 }));
  });
}

const KRISTAL = '<g stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none">' +
  [0, 60, 120].map((a) => `<path transform="rotate(${a})" d="M0-10V10M-3-8 0-5 3-8M-3 8 0 5 3 8"/>`).join('') + '</g>';

export function siraDegisti(el, s = {}) {
  const benim = s.benim !== false;
  const metin = s.metin || 'Sıra sende';
  return oynat('siraDegisti', el, benim ? 400 : 250, s, (i) => {
    const r = i.yer;
    if (!benim) {
      i.anim(el, [{ opacity: 0.5 }, { opacity: 1 }], 250);
      return;
    }
    i.anim(el, [{ transform: 'translateY(10px)' }, { transform: 'translateY(-4px)', offset: 0.65 }, { transform: 'none' }], 300);
    const c = resim('sh-cerceve', `0 0 ${Math.max(8, r.width)} ${Math.max(8, r.height)}`, '', i.katman);
    yerlestir(c, r.left, r.top, r.width, r.height);
    const d = document.createElementNS(SVG, 'rect');
    for (const [ad, deger] of [['x', 2], ['y', 2], ['width', Math.max(4, r.width - 4)], ['height', Math.max(4, r.height - 4)], ['rx', 14], ['pathLength', 100]]) d.setAttribute(ad, deger);
    c.appendChild(d);
    i.anim(d, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], 330, { easing: 'ease-in-out' });
    i.anim(c, [{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], 400);
    const b = yerlestir(yap('sh-etiket', i.katman, metin), r.left + r.width / 2, Math.max(8, r.top - 18));
    i.anim(b, [{ opacity: 0, transform: 'translate(-50%,8px) scale(.8)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: 0.35 }, { opacity: 1, transform: 'translate(-50%,0)', offset: 0.8 }, { opacity: 0, transform: 'translate(-50%,-6px)' }], 400);
  }, { titresim: benim ? TITRESIM.sira : null });
}

export function geriSayim(el, s = {}) {
  const adimlar = s.adimlar || ['3', '2', '1'];
  const adimMs = Math.max(350, s.adimMs || 1000);
  const kur = (sade) => (i) => {
    const goster = (n) => {
      i.katman.replaceChildren();
      const r = i.yer;
      const kap = yerlestir(yap('sh-sayim', i.katman), r.left + r.width / 2, sinirla(r.top + r.height / 2, 90, Math.max(90, window.innerHeight - 90)));
      if (!sade) {
        const h = resim('sh-halka', '0 0 120 120', '<circle cx="60" cy="60" r="54" pathLength="100"/>', kap);
        i.anim(h.firstChild, [{ strokeDashoffset: 0 }, { strokeDashoffset: 100 }], adimMs, { easing: 'linear' });
        const dalga = yap('sh-dalga', kap);
        i.anim(dalga, [{ opacity: 0.7, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(1.7)' }], Math.min(700, adimMs));
      }
      const y = yap('sh-rakam', kap, String(adimlar[n]));
      if (String(adimlar[n]).length > 2) y.classList.add('sh-uzun');
      if (!sade) i.anim(y, [{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.25 }, { opacity: 1, transform: 'scale(1)', offset: 0.75 }, { opacity: 0, transform: 'scale(.8)' }], adimMs);
      cal('sayim');
      if (n && s.titresim !== false) titre(s.titresim || TITRESIM.dokun);
      if (n + 1 < adimlar.length) i.sonra(adimMs, () => goster(n + 1));
    };
    goster(0);
    return adimMs * adimlar.length;
  };
  return oynat('geriSayim', el, adimMs * adimlar.length, s, kur(false), { titresim: TITRESIM.dokun, sade: kur(true) });
}

const KUPA = '<defs><linearGradient id="sh-al" x1="0" x2="1"><stop offset="0" stop-color="#b87912"/><stop offset=".35" stop-color="#ffe9a3"/><stop offset=".6" stop-color="#f5c542"/><stop offset="1" stop-color="#a8650a"/></linearGradient></defs>' +
  '<g fill="none" stroke="url(#sh-al)" stroke-width="8"><path d="M34 34H16c0 26 10 36 28 38M106 34h18c0 26-10 36-28 38"/></g>' +
  '<path fill="url(#sh-al)" d="M32 20h76c0 44-8 68-30 74v16h14v12H48v-12h14V94C40 88 32 64 32 20z"/><rect x="40" y="122" width="60" height="16" rx="4" fill="#7b1f2b"/>' +
  '<ellipse cx="70" cy="20" rx="38" ry="6" fill="#8a5509"/><path fill="#fff" d="m70 40 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>';
const KARDAN = '<ellipse cx="70" cy="136" rx="46" ry="7" fill="#000" opacity=".25"/><circle cx="70" cy="104" r="32" fill="#f5faff"/><circle cx="70" cy="56" r="24" fill="#fff"/>' +
  '<path d="M48 76c14 8 30 8 44 0l2 9c-16 8-32 8-48 0z" fill="#e5484d"/><path d="m86 82 12 24-10 3-10-24z" fill="#c9353c"/>' +
  '<path d="M46 40h48v5H46zM54 14h32v28H54z" fill="#5c74cf"/><path d="M54 34h32v6H54z" fill="#e5484d"/>' +
  '<circle cx="61" cy="53" r="3" fill="#20294f"/><circle cx="79" cy="53" r="3" fill="#20294f"/><path d="m70 57 15 4-15 4z" fill="#ff9f43"/><path d="M62 72q8-6 16 0" fill="none" stroke="#20294f" stroke-width="2.5" stroke-linecap="round"/>' +
  '<path d="M39 96 18 80m6 4-1-9M101 96l21-16m-6 4 1-9" stroke="#8a6242" stroke-width="4" stroke-linecap="round"/>';
const bardak = (renk) => `<path d="M62 24h14c16 0 16 32 0 32H62" fill="none" stroke="${renk}" stroke-width="8"/><path d="M8 10h58v48c0 10-6 16-16 16H24C14 74 8 68 8 58z" fill="${renk}"/><ellipse cx="37" cy="11" rx="29" ry="6" fill="#5b3420"/><circle cx="28" cy="10" r="4" fill="#fff"/><circle cx="42" cy="12" r="5" fill="#fff"/><path d="M8 36h58" stroke="#fff" stroke-width="6" stroke-dasharray="8 6"/>`;

function sonSahne(ad, el, s, ms, titresim, ic) {
  const baslik = s.baslik || { kazandin: 'Kazandın!', kaybettin: 'Bu sefer olmadı', berabere: 'Berabere!' }[ad];
  const kur = (sade) => (i) => {
    const p = yap(`sh-son sh-${ad}`, i.katman);
    if (!sade) i.anim(p, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], ms, { easing: 'linear' });
    const isin = ad === 'kazandin' ? yap('sh-isin sh-isin-orta', p) : null;
    const cizim = yap('sh-son-cizim', p);
    const b = yap('sh-son-baslik', p, baslik);
    const alt = s.alt ? yap('sh-son-alt', p, s.alt) : null;
    ic(i, cizim, sade);
    if (!sade) {
      if (isin) i.anim(isin, [{ transform: 'rotate(0deg) scale(.6)' }, { transform: 'rotate(50deg) scale(1)' }], ms, { easing: 'linear' });
      i.anim(b, [{ opacity: 0, transform: 'translateY(24px) scale(.8)' }, { opacity: 1, transform: 'translateY(-4px) scale(1.06)', offset: 0.7 }, { opacity: 1, transform: 'none' }], 450, { delay: 180 });
      if (alt) i.anim(alt, [{ opacity: 0 }, { opacity: 1 }], 300, { delay: 420 });
    }
    return sade ? 1400 : ms;
  };
  return oynat(ad, el || document.body, ms, s, kur(false), { titresim, atlanir: true, sade: kur(true) });
}

export function kazandin(el, s = {}) {
  return sonSahne('kazandin', el, s, 2800, TITRESIM.zafer, (i, c, sade) => {
    const k = resim('sh-kupa', '0 0 140 144', KUPA, c);
    if (sade) return;
    i.anim(k, [{ opacity: 0, transform: 'translateY(-70px) scale(.3) rotate(-25deg)' }, { opacity: 1, transform: 'translateY(6px) scale(1.12) rotate(5deg)', offset: 0.6 }, { opacity: 1, transform: 'scale(.97)', offset: 0.8 }, { opacity: 1, transform: 'none' }], 620);
    if (efekt && efekt.havaiFisek) efekt.havaiFisek({ adet: 3 });
    i.sonra(500, () => { if (efekt && efekt.konfeti) efekt.konfeti({ adet: 60 }); });
  });
}

export function kaybettin(el, s = {}) {
  return sonSahne('kaybettin', el, s, 1500, TITRESIM.kaybet, (i, c, sade) => {
    const k = resim('sh-kardan', '0 0 140 144', KARDAN, c);
    if (sade) return;
    i.anim(k, [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none', offset: 0.35 }, { opacity: 1, transform: 'rotate(-5deg)', offset: 0.6 }, { opacity: 1, transform: 'rotate(4deg)', offset: 0.85 }, { opacity: 1, transform: 'none' }], 1300);
    const kar = Array.from({ length: 24 }, () => ({ x: ara(0, window.innerWidth), y: ara(-0.2, 0.9), r: ara(1.5, 4.5), v: ara(0.1, 0.25), f: ara(0, TAU) }));
    i.tuval(0, 0, window.innerWidth, window.innerHeight, 1500, (g, t) => {
      for (const p of kar) isik(g, '255,255,255', p.x + Math.sin(p.f + t * 3) * 14, (p.y + t * p.v) * window.innerHeight, p.r * 1.8, 0.8 * Math.sin(Math.PI * t));
    });
  });
}

export function berabere(el, s = {}) {
  return sonSahne('berabere', el, s, 1800, TITRESIM.odul, (i, c, sade) => {
    const a = resim('sh-bardak sh-ters', '0 0 84 80', bardak('#e5484d'), c);
    const b = resim('sh-bardak', '0 0 84 80', bardak('#4c8dff'), c);
    if (sade) return;
    const vur = (yon, ek) => [[90, 0, 0, 0], [34, 4, 1, 0.3], [-9, -12, 1, 0.55], [0, 0, 1, 1]]
      .map(([x, d, o, z]) => ({ opacity: o, offset: z, transform: `translateX(${yon * x}px) rotate(${yon * d}deg)${ek}` }));
    i.anim(a, vur(-1, ' scaleX(-1)'), 900);
    i.anim(b, vur(1, ''), 900);
    i.sonra(480, () => {
      const m = orta(c.getBoundingClientRect());
      parca(m.x, m.y - 20, { adet: 30, hiz: 260, boy: 9, sekil: 'serit', omur: 1200 });
    });
  });
}

export function puan(el, s = {}) {
  s = secenek(s, 'metin');
  return oynat('puan', el, 500, s, (i) => {
    const p = yerlestir(yap('sh-puan', i.katman, s.metin || '+1'), i.yer.left + i.yer.width / 2, i.yer.top);
    i.anim(p, [{ opacity: 0, transform: 'translate(-50%,6px) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-14px) scale(1.25)', offset: 0.4 }, { opacity: 0, transform: 'translate(-50%,-44px) scale(1)' }], 500);
    i.anim(el, [{ transform: 'perspective(300px) rotateX(-80deg)' }, { transform: 'perspective(300px) rotateX(15deg)', offset: 0.7 }, { transform: 'none' }], 350);
  });
}

export function damga(el, s = {}) {
  const ton = ['yesil', 'sari'].includes(s.ton) ? s.ton : 'kirmizi';
  const metin = s.metin || 'Yalancı!';
  return oynat('damga', el, 500, s, (i) => {
    const m = orta(i.yer);
    const d = yap(`sh-damga sh-${ton}`, i.katman, metin);
    const yari = Math.min(d.offsetWidth / 2 + 8, window.innerWidth / 2);
    yerlestir(d, sinirla(m.x, yari, window.innerWidth - yari), m.y);
    const t = 'translate(-50%,-50%)';
    i.anim(d, [{ opacity: 0, transform: `${t} rotate(-18deg) scale(2.6)`, easing: 'ease-in' }, { opacity: 1, transform: `${t} rotate(-7deg) scale(.92)`, offset: 0.32 }, { opacity: 1, transform: `${t} rotate(-7deg) scale(1)`, offset: 0.45 }, { opacity: 1, transform: `${t} rotate(-7deg)`, offset: 0.85 }, { opacity: 0, transform: `${t} rotate(-7deg)` }], 500);
    i.sonra(150, () => {
      if (ton === 'kirmizi') salla(i, el, 4, 220);
      parca(m.x, m.y, { adet: 10, hiz: 130, boy: 4, omur: 350, renk: ton === 'yesil' ? '#4cc38a' : ton === 'sari' ? '#f5c542' : '#ff8a8d' });
    });
  }, { titresim: ton === 'yesil' ? TITRESIM.dogru : ton === 'sari' ? TITRESIM.dokun : TITRESIM.yalanci, sade: sadeYazi(metin, ton) });
}

// ---------- Amiral Battı ----------

export function mermi(el, s = {}) {
  return oynat('mermi', el, 450, s, (i) => {
    const b = orta(i.yer);
    const a = s.nereden && s.nereden.isConnected ? orta(s.nereden.getBoundingClientRect()) : { x: window.innerWidth / 2, y: window.innerHeight - 40 };
    const kavis = Math.min(120, Math.abs(a.y - b.y) * 0.35 + 40);
    const yer = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * kavis });
    const h = i.yer.width / 2;
    const agir = mod === 'savas';
    i.tuval(0, 0, window.innerWidth, window.innerHeight, 450, (k, t) => {
      if (agir) { // namlu dumanı ve kül rengi iz
        for (let n = 0; n < 5; n++) isik(k, '150,150,160', a.x + (n - 2) * 13 * (0.5 + t), a.y - t * 26 - n % 2 * 8, 14 + t * 24, (1 - t) * 0.6);
        for (let n = 1; n < 15; n++) { const u = t - n * 0.045; if (u > 0) { const p = yer(u); isik(k, '104,106,116', p.x, p.y - n * 0.7, 4 + n * 0.9, (1 - n / 15) * 0.75); } }
      }
      k.globalCompositeOperation = 'lighter';
      if (agir) { isik(k, '255,214,140', a.x, a.y, 90, 1 - t * 4); isik(k, '255,120,40', a.x, a.y - 14, 60, 1 - t * 3); }
      for (let n = 12; n >= 0; n--) {
        const u = t - n * 0.022;
        if (u < 0) continue;
        const p = yer(u);
        isik(k, n ? '255,150,60' : '255,246,214', p.x, p.y, (13 - n) * (agir ? 1.1 : 0.75) * (0.8 + Math.sin(Math.PI * t) * 0.7), 1 - n / 13);
      }
      k.globalCompositeOperation = 'source-over';
      k.globalAlpha = 0.9;
      k.strokeStyle = '#ffd166';
      k.lineWidth = 2;
      k.setLineDash([h * 0.5, h * 0.5]);
      k.beginPath(); k.arc(b.x, b.y, h * (1.5 - t * 0.6), t * 3, t * 3 + TAU); k.stroke();
      k.setLineDash([]);
      k.globalAlpha = 1;
    });
  }, { titresim: TITRESIM.dokun });
}

export function suSicramasi(el, s = {}) {
  const agir = mod === 'savas';
  const ms = agir ? 850 : 600;
  return oynat('suSicramasi', el, ms, s, (i) => {
    const b = sinirla(i.yer.width, 16, 64);
    ortadaCiz(i, i.yer, b * (agir ? 4.2 : 2.3), ms, suRessami(b, agir));
  }, { titresim: TITRESIM.iska });
}

export function patlama(el, s = {}) {
  const agir = mod === 'savas';
  const ms = agir ? 950 : 650;
  return oynat('patlama', el, ms, s, (i) => {
    const b = sinirla(i.yer.width, 16, 64);
    ortadaCiz(i, i.yer, b * (agir ? 3.6 : 2.4), ms, atesRessami(b, agir));
    if (s.izgara) salla(i, s.izgara, agir ? 9 : 5, agir ? 420 : 300);
  }, { titresim: TITRESIM.isabet });
}

export function batma(el, s = {}) {
  const hucreler = (s.hucreler && s.hucreler.length ? s.hucreler : [el]).filter((h) => h && h.isConnected);
  const metin = s.metin || 'BATTI!';
  const agir = mod === 'savas';
  const sure = agir ? 1700 : 1300;
  return oynat('batma', el, sure, s, (i) => {
    if (!hucreler.length) return;
    const r = birlesik(hucreler);
    const boy = Math.max(r.width, r.height);
    const en = Math.min(r.width, r.height);
    const pay = en * (agir ? 3 : 2);
    const m = orta(r);
    // Oyundaki gemi çizimi; dosya yoksa ya da yüklenemezse sade gemi.
    const g = yap('sh-gemi', i.katman);
    const sadeGemi = () => resim('sh-gemi-cizim', '0 0 200 50', '<path d="M4 14h176c10 0 16 6 16 11s-6 11-16 11H4q-4-11 0-22z" fill="#3b4a78" stroke="#a9b8e6" stroke-width="2"/><path d="M60 18h70v14H60z" fill="#aab6da"/><circle cx="84" cy="25" r="5" fill="#e5484d"/><circle cx="106" cy="25" r="5" fill="#e5484d"/><path d="M20 25h32M136 25h30" stroke="#dfe7ff" stroke-width="4" stroke-linecap="round"/>', g).setAttribute('preserveAspectRatio', 'none');
    if (hucreler.length >= 2 && hucreler.length <= 5) {
      const c = document.createElement('img');
      c.className = 'sh-gemi-cizim';
      c.alt = '';
      c.addEventListener('error', () => { c.remove(); sadeGemi(); });
      c.src = new URL(`../../gorsel/gemi-${hucreler.length}.svg`, import.meta.url).href;
      g.appendChild(c);
    } else sadeGemi();
    yerlestir(g, m.x - boy / 2, m.y - en / 2, boy, en);
    const yon = r.height > r.width ? 'rotate(90deg) ' : '';
    i.anim(g, [{ opacity: 1, transform: `${yon}rotate(0deg) scale(1)` }, { opacity: 1, transform: `${yon}rotate(0deg) scale(1)`, offset: 0.3 }, { opacity: 0.85, transform: `${yon}rotate(9deg) scale(.92)`, offset: 0.6 }, { opacity: 0, transform: `${yon}rotate(16deg) scale(.6)` }], sure, { easing: 'ease-in' });
    const ates = r.hepsi.slice(0, 5).map((h, n) => ({ x: orta(h).x - r.left + pay, y: orta(h).y - r.top + pay, g: n * (agir ? 130 : 70), c: atesRessami(en, agir) }));
    const kabarcik = Array.from({ length: Math.round(22 * kalite) }, () => ({ x: ara(0, r.width) + pay, y: ara(0, r.height) + pay, r: ara(2, 5), g: ara(520, sure - 350) }));
    const sutun = agir ? Array.from({ length: 16 }, (_, j) => ({ x: ara(0.2, 0.8) * r.width + pay, y: ara(0.2, 0.8) * r.height + pay, r: ara(0.6, 1.1) * en, g: j * 75 })) : [];
    i.tuval(r.left - pay, r.top - pay, r.width + pay * 2, r.height + pay * 2, sure, (k, t, an) => {
      for (const p of sutun) { // gemiden yükselen kül rengi duman (koyu ızgarada kara duman görünmez)
        const u = (an - p.g) / 800;
        if (u > 0 && u < 1) isik(k, '84,80,84', p.x + u * u * en * 0.8, p.y - u * en * 2.4, p.r * (0.5 + u), Math.sin(Math.PI * u) * 0.8);
      }
      for (const p of kabarcik) {
        const u = (an - p.g) / 350;
        if (u <= 0 || u >= 1) continue;
        k.globalAlpha = 1 - u;
        k.strokeStyle = '#d5efff';
        k.lineWidth = 1.5;
        k.beginPath(); k.arc(p.x, p.y - u * 16, p.r * (0.5 + u), 0, TAU); k.stroke();
      }
      for (const a of ates) {
        const u = (an - a.g) / (agir ? 950 : 650);
        if (u <= 0 || u >= 1) continue;
        k.save(); k.translate(a.x, a.y); a.c(k, u); k.restore();
      }
      k.globalAlpha = 1;
    });
    if (el !== hucreler[0]) salla(i, el, agir ? 10 : 5, agir ? 650 : 400);
    const b = yap('sh-bant sh-bant-kirmizi', i.katman, metin);
    // Bant patlayan geminin üstüne binmesin.
    b.style.top = `${m.y > window.innerHeight / 2 ? Math.max(20, r.top - 110) : Math.min(window.innerHeight - 90, r.top + r.height + 50)}px`;
    i.anim(b, [{ opacity: 0, transform: 'translateX(-60%) scaleY(.4)' }, { opacity: 1, transform: 'none', offset: 0.18 }, { opacity: 1, transform: 'none', offset: 0.82 }, { opacity: 0, transform: 'translateX(50%)' }], 1000, { delay: 280 });
  }, { titresim: TITRESIM.batti, sade: sadeYazi(metin, 'kirmizi') });
}

export function sonar(el, s = {}) {
  const hucreler = (s.hucreler && s.hucreler.length ? s.hucreler : [el]).filter((h) => h && h.isConnected);
  const yaz = Number.isFinite(s.sayi) ? String(s.sayi) : '';
  return oynat('sonar', el, 900, s, (i) => {
    if (!hucreler.length) return;
    const r = birlesik(hucreler);
    const b = Math.max(r.width, r.height) / 2;
    const alan = yerlestir(yap('sh-sonar', i.katman), r.left, r.top, r.width, r.height);
    i.anim(alan, [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], 900);
    ortadaCiz(i, r, b * 1.25, 900, (k, t) => {
      k.globalCompositeOperation = 'lighter';
      k.strokeStyle = '#5dffb0';
      for (let n = 0; n < 3; n++) {
        const u = sinirla((t - n * 0.17) / 0.6, 0, 1);
        if (!u || u === 1) continue;
        k.globalAlpha = 1 - u;
        k.lineWidth = 3 - u * 2;
        k.beginPath(); k.arc(0, 0, b * 1.2 * yumusak(u), 0, TAU); k.stroke();
      }
      const a = -Math.PI / 2 + t * TAU;
      k.fillStyle = '#5dffb0';
      for (let n = 0; n < 10; n++) {
        k.globalAlpha = 0.28 * (1 - n / 10) * Math.sin(Math.PI * t);
        k.beginPath(); k.moveTo(0, 0); k.arc(0, 0, b, a - (n + 1) * 0.09, a - n * 0.09); k.fill();
      }
      k.globalAlpha = 1;
      k.globalCompositeOperation = 'source-over';
    });
    if (yaz) {
      const m = orta(r);
      const d = yerlestir(yap('sh-sonar-sayi', i.katman, yaz), m.x, m.y);
      i.anim(d, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.4)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.15)', offset: 0.4 }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: 0.8 }, { opacity: 0, transform: 'translate(-50%,-50%)' }], 550, { delay: 350 });
    }
  }, { titresim: TITRESIM.sonar });
}

// ---------- zarlar ----------

export function zarSalla(el, s = {}) {
  return oynat('zarSalla', el, 700, s, (i) => {
    const m = orta(i.yer);
    const b = resim('sh-bardak-zar', '0 0 80 90', '<defs><clipPath id="sh-bk"><path d="M10 12h60l-8 68c-1 6-43 6-44 0z"/></clipPath></defs><g clip-path="url(#sh-bk)"><path d="M0 0h80v90H0z" fill="#f7f1e8"/><path d="M-6 30 86-8v18L-6 48zM-6 66 86 28v18L-6 84zM-6 102 86 64v18L-6 120z" fill="#d93a42"/><path d="M52 0h30v90H46z" fill="#000" opacity=".14"/></g><ellipse cx="40" cy="12" rx="30" ry="7" fill="#5a1c22" stroke="#fff" stroke-width="3"/>', i.katman);
    yerlestir(b, sinirla(m.x - 40, 4, window.innerWidth - 84), m.y - 52, 80, 90);
    i.anim(b, [0, -16, 15, -14, 13, -8].map((a, n) => ({ opacity: 1, transform: `translate(${a}px,${n % 2 ? -8 : 0}px) rotate(${a}deg)`, offset: n * 0.11 }))
      .concat([{ opacity: 1, transform: 'translate(0,-10px) rotate(115deg)', offset: 0.72 }, { opacity: 0, transform: 'translate(0,-46px) rotate(130deg)' }]), 640, { easing: 'linear' });
    [...el.children].slice(0, 12).forEach((c) => {
      const o = orta(c.getBoundingClientRect());
      i.anim(c, [{ opacity: 0, transform: `translate(${m.x - o.x}px,${m.y - o.y - 12}px) rotate(${ara(-420, 420)}deg) scale(.4)` }, { opacity: 1, offset: 0.2 }, { transform: `translate(0,-10px) rotate(${ara(-14, 14)}deg) scale(1)`, offset: 0.75 }, { opacity: 1, transform: 'none' }], ara(230, 290), { delay: 400 });
    });
  }, { titresim: TITRESIM.zarSalla });
}

const NOKTA = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const YUZ = { 1: '', 6: 'rotateY(180deg)', 3: 'rotateY(90deg)', 4: 'rotateY(-90deg)', 2: 'rotateX(90deg)', 5: 'rotateX(-90deg)' };
const DON = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 2: [-90, 0], 5: [90, 0] };

export function zar3b(el, s = {}) {
  const yuzler = (s.yuzler || [1, 1]).filter((y) => NOKTA[y]).slice(0, 5);
  return oynat('zar3b', el, 900, s, (i) => {
    const boy = s.boy || 48;
    const m = orta(i.yer);
    for (const c of [...el.children].slice(0, 6)) i.anim(c, [{ opacity: 0 }, { opacity: 0, offset: 0.93 }, { opacity: 1 }], 900, { easing: 'linear' });
    yuzler.forEach((y, n) => {
      const x = m.x + (n - (yuzler.length - 1) / 2) * (boy * 1.35);
      const golge = yerlestir(yap('sh-golge', i.katman), x - boy / 2, m.y + boy * 0.42, boy, boy * 0.26);
      const sek = yerlestir(yap('sh-sek', i.katman), x - boy / 2, m.y - boy / 2, boy, boy);
      const kup = yap('sh-kup', sek);
      for (const f of [1, 2, 3, 4, 5, 6]) {
        const yz = yap('sh-yuz', kup);
        yz.style.transform = `${YUZ[f]} translateZ(${boy / 2}px)`;
        resim('', '0 0 30 30', NOKTA[f].map((p) => `<circle cx="${7 + p % 3 * 8}" cy="${7 + Math.floor(p / 3) * 8}" r="${f === 1 ? 4 : 2.7}" fill="${f === 1 ? '#d93a42' : '#1b2447'}"/>`).join(''), yz);
      }
      const [rx, ry] = DON[y];
      const yon = n % 2 ? 1 : -1;
      i.anim(kup, [{ transform: `rotateX(${rx + 720}deg) rotateY(${ry + 540 * yon}deg)` }, { transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }], 720 + n * 30, { easing: 'cubic-bezier(.2,.65,.35,1)' });
      const zaman = [0, 0.32, 0.5, 0.68, 0.78, 0.86, 1];
      i.anim(sek, [[110, -150], [60, 0], [34, -52], [12, 0], [4, -14], [0, 0], [0, 0]].map(([a, b], j) => ({ transform: `translate(${yon * a}px,${b}px)`, offset: zaman[j], easing: j % 2 ? 'ease-out' : 'ease-in' })), 900);
      i.anim(golge, [{ opacity: 0, transform: `translateX(${yon * 110}px) scale(.5)` }, { opacity: 0.45, transform: 'none', offset: 0.68 }, { opacity: 0.45, transform: 'none', offset: 0.93 }, { opacity: 0 }], 900);
    });
    if (yuzler.length === 2 && yuzler[0] === yuzler[1]) {
      const h = yerlestir(yap('sh-altin-halka', i.katman), m.x - boy * 1.5, m.y - boy * 1.5, boy * 3, boy * 3);
      i.anim(h, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(.9)', offset: 0.5 }, { opacity: 0, transform: 'scale(1.25)' }], 300, { delay: 600 });
    }
  }, { titresim: TITRESIM.zar });
}

export function zarAc(el, s = {}) {
  const zarlar = el ? [...el.children].slice(0, 30) : [];
  const ara_ = Math.min(60, 500 / Math.max(1, zarlar.length)); // 6 kişinin zarlarında da 1200 ms aşılmaz
  const ms = Math.min(1200, 640 + zarlar.length * ara_);
  const parlat = (i, sade) => {
    for (const n of s.sayilan || []) {
      if (!zarlar[n]) continue;
      const r = zarlar[n].getBoundingClientRect();
      const h = yerlestir(yap('sh-sayildi', i.katman), r.left - 4, r.top - 4, r.width + 8, r.height + 8);
      if (!sade) i.anim(h, [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'scale(1)', offset: 0.4 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], ms - 220, { delay: 220 });
    }
    return 900;
  };
  return oynat('zarAc', el, ms, s, (i) => {
    parlat(i, false); // önce ölçülür; dönmeye başlayan zarın yüksekliği sıfır görünür
    zarlar.forEach((z, n) => i.anim(z, [{ transform: 'perspective(300px) rotateX(-90deg)', opacity: 0 }, { transform: 'perspective(300px) rotateX(18deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 300, { delay: n * ara_ }));
  }, { atlanir: true, sade: (i) => parlat(i, true) });
}

export function zarKaybi(el, s = {}) {
  return oynat('zarKaybi', el, 500, s, (i) => {
    const b = sinirla(i.yer.width, 24, 64);
    const buz = Array.from({ length: 10 }, (_, n) => {
      const a = n / 10 * TAU;
      return { a, v: ara(0.9, 1.8) * b, d: ara(-5, 5), n: [0, 1, 2].map((j) => ({ x: Math.cos(a + j * 2.1) * b * ara(0.16, 0.3), y: Math.sin(a + j * 2.1) * b * ara(0.16, 0.3) })) };
    });
    ortadaCiz(i, i.yer, b * 2.4, 500, (k, t) => {
      if (t < 0.24) {
        k.fillStyle = 'rgba(214,238,255,.95)';
        k.fillRect(-b / 2, -b / 2, b, b);
        k.strokeStyle = '#5b8fc4'; k.lineWidth = 1.6; k.beginPath();
        for (const p of buz.slice(0, 6)) { k.moveTo(0, 0); k.lineTo(Math.cos(p.a) * b * 2.4 * t, Math.sin(p.a) * b * 2.4 * t); }
        k.stroke();
        return;
      }
      const u = (t - 0.24) / 0.76;
      for (const p of buz) {
        k.save();
        k.translate(Math.cos(p.a) * p.v * yumusak(u), Math.sin(p.a) * p.v * yumusak(u) + u * u * b);
        k.rotate(p.d * u);
        k.globalAlpha = 1 - u;
        k.fillStyle = '#d6eeff'; k.strokeStyle = '#fff';
        k.beginPath(); p.n.forEach((q) => k.lineTo(q.x, q.y)); k.closePath(); k.fill(); k.stroke();
        k.restore();
      }
    });
  }, { titresim: TITRESIM.zarKaybi });
}

// ---------- kartlar ----------

export function kartKilitle(el, s = {}) {
  return oynat('kartKilitle', el, 450, s, (i) => {
    i.anim(el, [{ transform: 'translateY(-12px) scale(1.07)' }, { transform: 'translateY(2px) scale(.96)', offset: 0.7 }, { transform: 'none' }], 250);
    const m = orta(i.yer);
    const k = resim('sh-kilit', '0 0 60 60', '<circle cx="30" cy="30" r="27" fill="#c9303a" stroke="#ffd166" stroke-width="3"/><path d="M21 28v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#fff" stroke-width="4"/><rect x="17" y="27" width="26" height="18" rx="4" fill="#fff"/><circle cx="30" cy="36" r="3" fill="#c9303a"/>', i.katman);
    yerlestir(k, m.x - 24, m.y - 24, 48, 48);
    i.anim(k, [{ opacity: 0, transform: 'scale(2.2) rotate(-30deg)' }, { opacity: 1, transform: 'scale(.9) rotate(0deg)', offset: 0.45 }, { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.8 }, { opacity: 0, transform: 'scale(1) rotate(0deg)' }], 450);
  }, { titresim: TITRESIM.dokun });
}

// Kartın yeni yüzü altta hazırdır; üstüne kapalı arka konur, ikisi birlikte döner.
function cevir(i, kart, ms, isaret) {
  const r = kart.getBoundingClientRect();
  const arka = yerlestir(yap('sh-kart-arka', i.katman), r.left, r.top, r.width, r.height);
  if (isaret) yap('sh-soru', arka, isaret);
  else resim('sh-arka-kar', '-12 -12 24 24', KRISTAL, arka);
  const p = 'perspective(700px)';
  i.anim(arka, [{ opacity: 1, transform: `${p} rotateY(0deg) scale(1)` }, { opacity: 1, transform: `${p} rotateY(-90deg) scale(1.08)`, offset: 0.42 }, { opacity: 0, transform: `${p} rotateY(-90deg) scale(1.08)`, offset: 0.421 }, { opacity: 0, transform: `${p} rotateY(-90deg) scale(1.08)` }], ms, { easing: 'linear' });
  i.anim(kart, [{ opacity: 0, transform: `${p} rotateY(90deg) scale(1.08)` }, { opacity: 0, transform: `${p} rotateY(90deg) scale(1.08)`, offset: 0.419 }, { opacity: 1, transform: `${p} rotateY(90deg) scale(1.08)`, offset: 0.42 }, { opacity: 1, transform: `${p} rotateY(-10deg) scale(1.05)`, offset: 0.82 }, { opacity: 1, transform: `${p} rotateY(0deg) scale(1)` }], ms, { easing: 'linear' });
}

export function kartlariAc(el, s = {}) {
  return oynat('kartlariAc', el, 500, s, (i) => {
    for (const k of [...(s.kartlar || el.children)].slice(0, 6)) cevir(i, k, 500);
  }, { titresim: TITRESIM.kartAc, atlanir: true });
}

export function kimlikAc(el, s = {}) {
  return oynat('kimlikAc', el, 900, s, (i) => {
    const m = orta(i.yer);
    const b = Math.min(window.innerWidth, Math.max(i.yer.width, i.yer.height) * 1.9);
    const hale = yerlestir(yap('sh-hale', i.katman), m.x - b / 2, m.y - b / 2, b, b);
    i.anim(hale, [{ opacity: 0, transform: 'scale(.4) rotate(0deg)' }, { opacity: 0, transform: 'scale(.5) rotate(0deg)', offset: 0.35 }, { opacity: 0.9, transform: 'scale(1) rotate(20deg)', offset: 0.65 }, { opacity: 0, transform: 'scale(1.2) rotate(35deg)' }], 900, { easing: 'linear' });
    cevir(i, el, 800, '?');
    const ad = typeof s.isaret === 'string' ? s.isaret.slice(0, 8) : '';
    for (let n = 0; n < (ad ? 8 : 0); n++) {
      const a = n / 8 * TAU + 0.3;
      const d = yerlestir(yap('sh-isaret', i.katman, ad), m.x - 18, m.y - 18, 36, 36);
      i.anim(d, [{ opacity: 0, transform: 'translate(0,0) scale(.3)' }, { opacity: 1, transform: `translate(${Math.cos(a) * b * 0.4}px,${Math.sin(a) * b * 0.4}px) scale(1)`, offset: 0.6 }, { opacity: 0, transform: `translate(${Math.cos(a) * b * 0.48}px,${Math.sin(a) * b * 0.48 + 30}px) scale(.8)` }], 540, { delay: 350 });
    }
    i.sonra(350, () => parca(m.x, m.y, { adet: ad ? 12 : 20, hiz: 260, boy: 6, sekil: 'yildiz', renkler: ['#f5c542', '#ffffff'], omur: 550 }));
  }, { titresim: TITRESIM.dogru, atlanir: true });
}

// ---------- Şimşek Düello sonucu, Aynı Frekans ----------

function yildirim(x1, y1, x2, y2, sapma) {
  let n = [[x1, y1], [x2, y2]];
  for (let s = sapma; s > 3; s /= 2) {
    n = n.flatMap((p, j) => (j ? [[(p[0] + n[j - 1][0]) / 2 + ara(-s, s), (p[1] + n[j - 1][1]) / 2 + ara(-s, s) / 3], p] : [p]));
  }
  return n;
}

export function simsek(el, s = {}) {
  return oynat('simsek', el, 600, s, (i) => {
    const m = orta(i.yer);
    const g = window.innerWidth;
    const ana = yildirim(sinirla(m.x + ara(-70, 70), 10, g - 10), -10, m.x, m.y, 60);
    const dal = [0.3, 0.5, 0.68].map((o) => {
      const p = ana[Math.floor(ana.length * o)];
      return yildirim(p[0], p[1], p[0] + ara(40, 95) * (Math.random() < 0.5 ? -1 : 1), p[1] + ara(35, 90), 20);
    });
    i.anim(yap('sh-parilti', i.katman), [{ opacity: 0 }, { opacity: 0.4, offset: 0.2 }, { opacity: 0 }], 420);
    i.tuval(0, 0, g, Math.max(20, m.y + 60), 600, (k, t) => {
      k.globalCompositeOperation = 'lighter';
      k.lineJoin = 'round';
      const cizgi = (n, kalin, oran) => {
        k.beginPath();
        for (let j = 0; j < Math.max(2, n.length * oran); j++) if (n[j]) k.lineTo(n[j][0], n[j][1]);
        for (const [w, r, a] of [[kalin * 6, '#4f7cff', 0.25], [kalin * 2.6, '#9fc0ff', 0.55], [kalin, '#ffffff', 1]]) {
          k.lineWidth = w; k.strokeStyle = r; k.globalAlpha = a * Math.min(1, (1 - t) * 1.6); k.stroke();
        }
      };
      const inis = Math.min(1, t / 0.14);
      cizgi(ana, 3 * (1 - t * 0.6), inis);
      if (inis === 1) {
        for (const d of dal) cizgi(d, 1.5 * (1 - t), 1);
        isik(k, '170,200,255', m.x, m.y, 55 * (1 - t), 1 - t);
      }
      k.globalAlpha = 1;
    });
    i.sonra(90, () => { salla(i, el, 4, 260); parca(m.x, m.y, { adet: 14, hiz: 220, boy: 4, renkler: ['#ffffff', '#9fc0ff', '#f5c542'], omur: 450 }); });
  }, { titresim: TITRESIM.dogru });
}

// Kadran: 0 solda, 100 sağda; merkez alt ortada. İbrenin kendisi oynatılmaz, hedefe ışık kayar.
export function ibreKay(el, s = {}) {
  const ibre = sinirla(Number(s.ibre) || 0, 0, 100);
  const hedef = sinirla(Number(s.hedef) || 0, 0, 100);
  const bantlar = Array.isArray(s.bantlar) && s.bantlar.length === 3 ? s.bantlar.map(Number) : [12.5, 7.5, 2.5]; // yarı genişlik, genişten dara
  return oynat('ibreKay', el, 1200, s, (i) => {
    const r = i.yer;
    const mx = r.width / 2;
    const my = r.height * (s.merkezY === undefined ? 1 : s.merkezY);
    const R = Math.min(r.width / 2, my) * (s.yaricap || 0.95);
    const aci = (d) => Math.PI + d / 100 * Math.PI;
    i.tuval(r.left, r.top, r.width, r.height, 1200, (k, _, an) => {
      const ort = 1 - yumusak(sinirla(an / 400, 0, 1));
      if (ort > 0) { // kar örtüsü soldan sağa silinir
        const u = aci((1 - ort) * 100);
        k.beginPath(); k.moveTo(mx, my); k.arc(mx, my, R, u, TAU); k.closePath();
        k.fillStyle = s.ortu || '#e9f3ff'; k.fill();
        for (let q = 0.2; q <= 1; q += 0.16) isik(k, '255,255,255', mx + Math.cos(u) * R * q, my + Math.sin(u) * R * q, 13, 0.9);
      }
      const yel = yumusak(sinirla((an - 400) / 300, 0, 1));
      const sonuk = 1 - sinirla((an - 1050) / 150, 0, 1);
      if (yel > 0) {
        for (const [n, renk] of ['#5aa9ff', '#f5c542', '#e5484d'].entries()) {
          const yari = bantlar[n];
          k.globalAlpha = 0.5 * sonuk;
          k.fillStyle = renk;
          k.beginPath(); k.moveTo(mx, my);
          k.arc(mx, my, R, Math.max(Math.PI, aci(hedef - yari * yel)), Math.min(TAU, aci(hedef + yari * yel)));
          k.closePath(); k.fill();
        }
      }
      const h = yumusak(sinirla((an - 700) / 350, 0, 1));
      if (an > 700) {
        k.globalCompositeOperation = 'lighter';
        for (let n = 0; n < 14; n++) {
          const u = aci(ibre + (hedef - ibre) * Math.max(0, h - n * 0.03));
          k.globalAlpha = (1 - n / 14) * 0.8 * sonuk;
          k.strokeStyle = '#fff3c4';
          k.lineWidth = n ? 2 : 4;
          k.beginPath(); k.moveTo(mx + Math.cos(u) * R * 0.25, my + Math.sin(u) * R * 0.25);
          k.lineTo(mx + Math.cos(u) * R, my + Math.sin(u) * R); k.stroke();
          if (!n) isik(k, '255,226,130', mx + Math.cos(u) * R, my + Math.sin(u) * R, 22, sonuk);
        }
        k.globalCompositeOperation = 'source-over';
      }
      k.globalAlpha = 1;
    });
    if (Math.abs(ibre - hedef) <= bantlar[2]) {
      const u = aci(hedef);
      i.sonra(1050, () => parca(r.left + mx + Math.cos(u) * R, r.top + my + Math.sin(u) * R, { adet: 24, hiz: 240, sekil: 'yildiz', boy: 6, renkler: ['#f5c542', '#ffffff', '#e5484d'] }));
    }
  }, { atlanir: true });
}

// ---------- Han Hamam ----------

export function paraUc(el, s = {}) {
  const hedef = s.hedef && s.hedef.isConnected ? s.hedef : null;
  return oynat('paraUc', el, 700, s, (i) => {
    const a = orta(i.yer);
    const b = hedef ? orta(hedef.getBoundingClientRect()) : { x: a.x, y: Math.max(20, a.y - 120) };
    if (efekt && efekt.paraUcur) efekt.paraUcur(a.x, a.y, b.x, b.y, sinirla(s.adet || 8, 1, 10));
    const yaz = (m, p, sinif, delay) => {
      const d = yerlestir(yap(`sh-puan ${sinif}`, i.katman, m), sinirla(p.x, 40, window.innerWidth - 40), Math.max(40, p.y));
      i.anim(d, [{ opacity: 0, transform: 'translate(-50%,0) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-14px) scale(1.1)', offset: 0.35 }, { opacity: 0, transform: 'translate(-50%,-38px) scale(1)' }], 420, { delay });
    };
    if (Number.isFinite(s.tutar)) {
      yaz(`−${s.tutar}`, a, 'sh-eksi', 0);
      if (hedef) yaz(`+${s.tutar}`, b, '', 280);
    }
    if (hedef) i.anim(hedef, [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: 0.4 }, { transform: 'scale(1)' }], 240, { delay: 440 });
  }, { titresim: TITRESIM.para });
}

export function evKur(el, s = {}) {
  return oynat('evKur', el, 500, s, (i) => {
    const r = i.yer;
    const b = sinirla(Math.min(r.width, r.height) * 1.05, 34, 80);
    const ev = resim('sh-ev', '0 0 60 60', s.konak
      ? '<path d="M8 28h44v28H8z" fill="#c9503f"/><path d="M3 30 30 8l27 22z" fill="#7a2730"/><path d="M1 29 30 5l29 24-5 2-24-18L6 31z" fill="#fff"/><path d="M26 42h8v14h-8z" fill="#5b2a1c"/><g class="sh-pencere"><path d="M13 34h8v7h-8zM39 34h8v7h-8zM13 46h8v7h-8zM39 46h8v7h-8zM26 31h8v7h-8z" fill="#ffe27a"/></g>'
      : '<path d="M42 12h7v14h-7z" fill="#8c4a3a"/><path d="M12 30h36v26H12z" fill="#d98a4e"/><path d="M6 32 30 10l24 22z" fill="#a83a3f"/><path d="M4 31 30 7l26 24-5 2-21-18L9 33z" fill="#fff"/><path d="M26 42h9v14h-9z" fill="#6b3a22"/><g class="sh-pencere"><path d="M16 36h7v7h-7zM38 36h7v7h-7z" fill="#ffe27a"/></g>', i.katman);
    const m = orta(r);
    yerlestir(ev, m.x - b / 2, m.y - b / 2, b, b);
    i.anim(ev, [[0, -90, 1, 1, 0], [1, 0, 1, 1, 0.38], [1, 0, 1.25, 0.7, 0.5], [1, 0, 0.92, 1.12, 0.66], [1, 0, 1, 1, 0.82], [1, 0, 1, 1, 0.93], [0, 0, 1, 1, 1]]
      .map(([o, y, x1, y1, z], n) => ({ opacity: o, transform: `translateY(${y}px) scale(${x1},${y1})`, offset: z, easing: n ? 'ease-out' : 'ease-in' })), 500);
    i.anim(ev.querySelector('.sh-pencere'), [{ opacity: 0.1 }, { opacity: 0.1, offset: 0.55 }, { opacity: 1, offset: 0.75 }, { opacity: 1 }], 500);
    karTozu(i, m.x, m.y + b / 2, b, 195);
  }, { titresim: TITRESIM.ev });
}

export function iflas(el, s = {}) {
  const metin = s.metin || 'İFLAS';
  return oynat('iflas', el, 1500, s, (i) => {
    (s.rozetler || []).slice(0, 24).forEach((r, n) => i.anim(r, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.5)' }], 220, { delay: Math.min(500, n * 60), fill: 'both' }));
    const r = i.yer;
    const kap = yerlestir(yap('sh-kepenk-kap', i.katman), r.left, r.top, r.width, r.height);
    const k = yap('sh-kepenk', kap);
    i.anim(k, [[-101, 0], [0, 0.36], [-5, 0.43], [0, 0.5], [0, 1]].map(([y, z], n) => ({ transform: `translateY(${y}%)`, offset: z, easing: n ? 'ease-out' : 'ease-in' })), 1500);
    i.anim(kap, [{ opacity: 1 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], 1500, { easing: 'linear' });
    const t = yap('sh-tabela', kap, metin);
    i.anim(t, [[0, -28, 0], [0, -28, 0.4], [1, 16, 0.56], [1, -9, 0.7], [1, 4, 0.84], [1, 0, 1]].map(([o, d, z]) => ({ opacity: o, transform: `rotate(${d}deg)`, offset: z })), 1500);
    i.sonra(540, () => salla(i, el, 3, 220));
  }, { titresim: TITRESIM.iflas, atlanir: true, sade: sadeYazi(metin, 'kirmizi') });
}

// ---------- canlı arka plan ----------

let arka = null;
let mod = 'menu';

const cam = (x, y, b) => `M${x} ${y - b}l${b * 0.2} ${b * 0.32}h${-b * 0.09}l${b * 0.18} ${b * 0.28}h${-b * 0.1}l${b * 0.2} ${b * 0.4}h${-b * 0.78}l${b * 0.2} ${-b * 0.4}h${-b * 0.1}l${b * 0.18} ${-b * 0.28}h${-b * 0.09}z`;

function arkaBoyut() {
  if (!arka) return;
  const g = window.innerWidth;
  const h = window.innerHeight;
  if (!g || !h || (g === arka.genislik && h === arka.yukseklik)) return;
  arka.genislik = g;
  arka.yukseklik = h;
  arka.tuval.width = g; // yumuşak taneler için 1x yeterli
  arka.tuval.height = h;
  const y = arka.yildiz;
  const oran = Math.min(window.devicePixelRatio || 1, 1.5);
  y.width = Math.round(g * oran);
  y.height = Math.round(h * 0.75 * oran);
  const k = y.getContext('2d');
  if (!k) return;
  k.scale(oran, oran);
  for (let n = 0; n < 110; n++) {
    const yer = Math.random() ** 1.5 * h * 0.72;
    k.globalAlpha = ara(0.3, 0.95) * (1 - yer / h);
    k.fillStyle = Math.random() < 0.2 ? '#ffe9b8' : '#e4edff';
    k.beginPath(); k.arc(ara(0, g), yer, Math.random() < 0.12 ? ara(1.1, 1.8) : ara(0.4, 0.9), 0, TAU); k.fill();
  }
}

export function sahneKur() {
  if (arka || !document.body) return;
  const kok = yap('');
  kok.id = 'sahne';
  kok.setAttribute('aria-hidden', 'true');
  yap('sa-isik sa-isik-1', kok);
  yap('sa-isik sa-isik-2', kok);
  const yildiz = document.createElement('canvas');
  yildiz.className = 'sa-yildiz';
  kok.appendChild(yildiz);
  for (let n = 0; n < 8; n++) {
    const y = yap('sa-parlak', kok);
    y.style.left = `${8 + n * 12 + ara(-4, 4)}%`;
    y.style.top = `${ara(6, 42)}%`;
    y.style.animationDelay = `${-n * 0.9}s`;
  }
  yap('sa-ay', kok);
  const evler = [[52, 118, 18], [80, 124, 14], [246, 120, 18], [274, 126, 13], [300, 121, 16]];
  resim('sa-koy', '0 0 360 180',
    '<path d="M0 100Q60 60 120 92T250 78T360 96V180H0z" fill="#1c2a5c"/>' +
    `<path fill="#16224d" d="${[[8, 40], [30, 30], [118, 34], [138, 44], [160, 32], [210, 38], [332, 46], [352, 34]].map(([x, b]) => cam(x, 112, b)).join('')}"/>` +
    '<path d="M0 118Q90 96 180 122T360 112V180H0z" fill="#2a3b74"/>' +
    evler.map(([x, y, b]) => `<path d="M${x} ${y}h${b}v${b * 0.8}h${-b}z" fill="#141d42"/><path d="M${x - 3} ${y}l${b / 2 + 3} ${-b * 0.6} ${b / 2 + 3} ${b * 0.6}z" fill="#dfe9ff"/><path class="sa-pencere" d="M${x + b * 0.2} ${y + b * 0.25}h${b * 0.22}v${b * 0.25}h${-b * 0.22}zM${x + b * 0.58} ${y + b * 0.25}h${b * 0.22}v${b * 0.25}h${-b * 0.22}z" fill="#ffd873"/>`).join('') +
    `<path fill="#0c1433" d="${[[-2, 78], [24, 56], [330, 60], [360, 86]].map(([x, b]) => cam(x, 166, b)).join('')}"/>` +
    '<path d="M0 158Q80 138 190 156T360 146V180H0z" fill="#3a4d8c"/>', kok).setAttribute('preserveAspectRatio', 'xMidYMax slice');
  const renk = ['#f5c542', '#e5484d', '#4cc38a', '#5aa9ff'];
  const ampul = Array.from({ length: 11 }, (_, n) => {
    const x = 6 + n * 34.8;
    return { x, y: 6 + Math.sin(x % 120 / 120 * Math.PI) * 13, r: renk[n % 4] };
  });
  resim('sa-ampul', '0 0 360 44', '<path d="M0 6Q60 32 120 6T240 6T360 6" fill="none" stroke="#0a1026" stroke-width="2"/>'.replace('T240 6T360 6', 'Q180 32 240 6Q300 32 360 6') +
    ampul.map((a, n) => `<g class="sa-a${n % 3}"><circle cx="${a.x}" cy="${a.y + 7}" r="10" fill="${a.r}" opacity=".18"/><circle cx="${a.x}" cy="${a.y + 7}" r="6" fill="${a.r}" opacity=".3"/><path d="M${a.x - 1.6} ${a.y}h3.2v3h-3.2z" fill="#556"/><ellipse cx="${a.x}" cy="${a.y + 7}" rx="3.2" ry="4.4" fill="${a.r}"/><circle cx="${a.x - 1}" cy="${a.y + 5.6}" r="1" fill="#fff"/></g>`).join(''), kok).setAttribute('preserveAspectRatio', 'none');
  const uzak = yap('sa-uzak-kar', kok); // uzak kar tek parça kayar, ekran kartında çalışır
  const doseme = document.createElement('canvas');
  doseme.className = 'sa-doseme';
  doseme.width = 360;
  doseme.height = 1480;
  const dk = doseme.getContext('2d');
  if (dk) {
    dk.fillStyle = '#dbe7ff';
    for (let n = 0; n < 60; n++) {
      const x = ara(0, 360);
      const y = ara(0, 740);
      dk.globalAlpha = ara(0.25, 0.65);
      for (const e of [0, 740]) { dk.beginPath(); dk.arc(x, y + e, 0.5 + n % 3 * 0.35, 0, TAU); dk.fill(); }
    }
  }
  uzak.appendChild(doseme);
  const tuval = document.createElement('canvas');
  tuval.className = 'sa-kar';
  kok.appendChild(tuval);
  document.body.prepend(kok);
  document.documentElement.classList.add('sahne-acik');

  arka = { kok, tuval, yildiz, k: tuval.getContext('2d'), taneler: [], kayan: null, sonrakiKayan: 0, son: 0, is: { ciz: arkaCiz } };
  arkaBoyut();
  for (let n = 0; n < 25; n++) {
    const z = n < 5 ? ara(0.8, 1) : ara(0.25, 0.6); // derinlik: 1 en yakın
    arka.taneler.push({ x: Math.random(), y: Math.random(), z, f: ara(0, TAU), s: ara(0.5, 1.2) });
  }
  window.addEventListener('resize', arkaBoyut);
  sahneMod(mod);
}

// Savaş kipinin öğeleri ilk kullanımda kurulur; öteki kiplerde CSS ile kapalıdır.
function savasKur() {
  const kap = yap('sa-savas', arka.kok);
  for (const n of [1, 2]) {
    const c = document.createElement('canvas'); // 360 px'te bir yinelenir, yarım boy kayınca dikişsiz döner
    c.className = `sv-bulut sv-bulut-${n}`;
    c.width = 720;
    c.height = 260;
    const k = c.getContext('2d');
    if (k) {
      for (let j = 0; j < 46; j++) {
        const x = ara(0, 360);
        const y = Math.random() ** 1.6 * 170;
        const r = ara(38, 80);
        const renk = n === 1 ? (j % 3 ? '36,46,62' : '66,80,100') : (j % 4 ? '17,22,34' : '48,58,76');
        for (const e of [-360, 0, 360, 720]) isik(k, renk, x + e, y, r, 0.6);
      }
    }
    kap.appendChild(c);
  }
  yap('sv-far', yap('sv-fener', kap));
  resim('sv-filo', '0 0 360 30', '<path fill="#0a111d" d="M28 24h76l-7 6H35zM44 24v-6h12v-7h8v-7h2v7h5v7h15v6zM36 21h9v3h-9zM88 21h10v3H88zM262 26h48l-5 4h-38zM272 26v-4h8v-5h2v-5h1v5h5v5h12v4z"/>', kap).setAttribute('preserveAspectRatio', 'xMidYMax slice');
  // Dalga boyu 90: 720 genişliğin yarısı tam 4 dalga, kayınca dikiş görünmez.
  const dalga = (y, b) => `M0 ${y}${Array.from({ length: 8 }, () => `q22.5 ${-b} 45 0t45 0`).join('')}V90H0z`;
  [['#16283a', '#3d5a70', 9], ['#0f1f30', '#34506a', 13], ['#091523', '#2a4259', 17]].forEach(([renk, kopuk, b], n) => {
    resim(`sv-dalga sv-dalga-${n + 1}`, '0 0 720 90', `<path d="${dalga(18, b)}" fill="${renk}" stroke="${kopuk}" stroke-width="1.6"/>`, kap).setAttribute('preserveAspectRatio', 'none');
  });
  return kap;
}

// Seyrek, eğik savrulan kar: her tane rüzgâr yönünde kısa bir çizgidir.
function firtinaCiz(a, an, dt) {
  const { k, genislik: g, yukseklik: h } = a;
  const guc = 1 + Math.sin(an / 2300) * 0.35;
  k.lineCap = 'round';
  k.strokeStyle = '#dfe9f5';
  for (let j = 0; j < 12; j++) {
    const p = a.taneler[j * 2];
    const vx = -(150 + p.z * 190) * guc;
    const vy = 110 + p.z * 150;
    p.x += vx * dt / g;
    p.y += vy * dt / h;
    if (p.y > 1.05 || p.x < -0.1) { p.x = ara(0.1, 1.6); p.y = -0.05; }
    k.globalAlpha = 0.25 + p.z * 0.4;
    k.lineWidth = 0.8 + p.z * 1.6;
    k.beginPath(); k.moveTo(p.x * g, p.y * h); k.lineTo(p.x * g - vx * 0.035, p.y * h - vy * 0.035); k.stroke();
  }
  k.globalAlpha = 1;
}

function arkaCiz(an) {
  const a = arka;
  if (!a || !a.k || an - a.son < 30) return; // yaklaşık 30 kare/sn
  const dt = Math.min(0.1, (an - a.son) / 1000);
  a.son = an;
  const { k, genislik: g, yukseklik: h } = a;
  k.globalAlpha = 1;
  k.clearRect(0, 0, g, h);
  if (mod === 'savas') { firtinaCiz(a, an, dt); return; }
  const ruzgar = Math.sin(an / 7000) * 14 + 6;
  const n = kalite === 1 ? a.taneler.length : 12;
  for (let j = 0; j < n; j++) {
    const p = a.taneler[j];
    p.y += (18 + p.z * 62) * dt / h;
    p.x += (ruzgar * p.z + Math.sin(an / 1000 * p.s + p.f) * 12 * p.z) * dt / g;
    if (p.y > 1.03) { p.y = -0.03; p.x = Math.random(); }
    if (p.x > 1.04) p.x = -0.04; else if (p.x < -0.04) p.x = 1.04;
    isik(k, '255,255,255', p.x * g, p.y * h, 2 + p.z * p.z * 9, p.z > 0.7 ? 0.5 : 0.85);
  }
  if (mod !== 'menu') return;
  if (!a.sonrakiKayan) a.sonrakiKayan = an + ara(6000, 14000);
  if (!a.kayan && an > a.sonrakiKayan) a.kayan = { x: ara(0.35, 0.95) * g, y: ara(0.08, 0.3) * h, bas: an };
  if (a.kayan) {
    const t = (an - a.kayan.bas) / 900;
    if (t >= 1) { a.kayan = null; a.sonrakiKayan = an + ara(12000, 25000); return; }
    const x = a.kayan.x - t * 170;
    const y = a.kayan.y + t * 75;
    const d = k.createLinearGradient(x, y, x + 60, y - 26);
    d.addColorStop(0, '#fff');
    d.addColorStop(1, 'rgba(255,255,255,0)');
    k.globalAlpha = Math.max(0, Math.sin(Math.PI * t));
    k.strokeStyle = d;
    k.lineWidth = 1.8;
    k.beginPath(); k.moveTo(x, y); k.lineTo(x + 60, y - 26); k.stroke();
  }
}

function arkaGuncelle() {
  if (!arka) return;
  const dursun = azalt() || olcum || mod === 'sakin' || document.hidden;
  arka.kok.classList.toggle('sa-dur', dursun);
  if (dursun) {
    cizimler.delete(arka.is);
    if (arka.k) arka.k.clearRect(0, 0, arka.genislik, arka.yukseklik);
  } else {
    cizimler.add(arka.is);
    donguBaslat();
  }
}

export function sahneMod(yeni) {
  mod = ['menu', 'oyun', 'sakin', 'son', 'savas'].includes(yeni) ? yeni : 'menu';
  if (!arka) return;
  if (mod === 'savas' && !arka.savas) arka.savas = savasKur();
  arka.kok.className = `sa-mod-${mod}`;
  arkaGuncelle();
}

export function sahneKapat() {
  if (!arka) return;
  cizimler.delete(arka.is);
  window.removeEventListener('resize', arkaBoyut);
  arka.kok.remove();
  arka = null;
  document.documentElement.classList.remove('sahne-acik');
}

// Sınama sayfası için: sızıntı ve başarım bilgisi.
export const durumBilgisi = () => ({ suren: suren.size, cizim: cizimler.size, kare: !!kare, kalite, katman: document.querySelectorAll('.sh-katman').length, efektHazir: !!efekt });

export default {
  sahneKur, sahneKapat, sahneBagla, sahneMod, hareketiAzalt, durHepsi, olcumBasla, olcumBitir, TITRESIM,
  bekleyis, dogru, yanlis, kartDustu, rakipHareketi,
  gecis, siraDegisti, geriSayim, kazandin, kaybettin, berabere, puan, damga,
  mermi, suSicramasi, patlama, batma, sonar, zarSalla, zar3b, zarAc, zarKaybi,
  kartKilitle, kartlariAc, kimlikAc, simsek, ibreKay, paraUc, evKur, iflas
};
