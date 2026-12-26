// Ortak görsel efektler. Tek canvas, en çok 150 parçacık, dış dosya yok.
// Efektler hiçbir zaman oyunu bekletmez ve dokunmayı engellemez.

import { cal } from './ses.js';
const EN_COK = 150;
const RENKLER = ['#f5c542', '#e5484d', '#4cc38a', '#5aa9ff', '#ffffff', '#ff9f43', '#c084fc'];
const azaltSorgu = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

let zorlaAzalt = false;
let tuval = null;
let cizici = null;
let parcaciklar = [];
let kareIstegi = 0;
let sonKare = 0;
const zamanlayicilar = new Set();
const canlandirmalar = new Set();
const sayaclar = new Map(); // el -> { bitis, durdur }

function azalt() {
  return zorlaAzalt || !!(azaltSorgu && azaltSorgu.matches);
}

function boyutla() {
  if (!tuval) return;
  const oran = Math.min(window.devicePixelRatio || 1, 2);
  tuval.width = Math.round(window.innerWidth * oran);
  tuval.height = Math.round(window.innerHeight * oran);
  cizici.setTransform(oran, 0, 0, oran, 0, 0);
}

function hazirla() {
  if (tuval && tuval.isConnected) return true;
  if (!document.body) return false;
  if (!tuval) {
    tuval = document.createElement('canvas');
    tuval.setAttribute('aria-hidden', 'true');
    Object.assign(tuval.style, {
      position: 'fixed', left: '0', top: '0', width: '100%', height: '100%',
      pointerEvents: 'none', zIndex: '9000'
    });
    cizici = tuval.getContext('2d');
    if (!cizici) { tuval = null; return false; }
    window.addEventListener('resize', boyutla);
  }
  document.body.appendChild(tuval);
  boyutla();
  return true;
}

function ekle(p) {
  if (parcaciklar.length >= EN_COK) return false;
  parcaciklar.push(Object.assign({
    x: 0, y: 0, vx: 0, vy: 0, yercekimi: 0, surtunme: 0, omur: 1, yas: 0,
    boy: 4, renk: '#fff', sekil: 'daire', aci: 0, donus: 0
  }, p));
  return true;
}

function baslat() {
  if (kareIstegi || document.hidden || !parcaciklar.length) return;
  sonKare = performance.now();
  kareIstegi = requestAnimationFrame(dongu);
}

function dongu(an) {
  kareIstegi = 0;
  const dt = Math.min(0.05, Math.max(0, (an - sonKare) / 1000));
  sonKare = an;
  const g = window.innerWidth;
  const y = window.innerHeight;
  cizici.clearRect(0, 0, g, y);
  const kalan = [];
  for (const p of parcaciklar) {
    p.yas += dt;
    if (p.yas < 0) { kalan.push(p); continue; } // gecikmeli başlayan
    if (p.yas >= p.omur) continue;
    const t = p.yas / p.omur;
    let saydam = t > 0.7 ? (1 - t) / 0.3 : 1;
    if (p.yol) {
      const e = t * t * (3 - 2 * t);
      const { x1, y1, x2, y2, kavis } = p.yol;
      p.x = x1 + (x2 - x1) * e;
      p.y = y1 + (y2 - y1) * e - Math.sin(Math.PI * e) * kavis;
      saydam = t > 0.92 ? (1 - t) / 0.08 : 1;
    } else {
      const s = Math.max(0, 1 - p.surtunme * dt);
      p.vx *= s;
      p.vy = p.vy * s + p.yercekimi * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > y + 30) continue;
    }
    p.aci += p.donus * dt;
    kalan.push(p);
    cizici.save();
    cizici.globalAlpha = Math.max(0, Math.min(1, saydam));
    cizici.fillStyle = p.renk;
    cizici.translate(p.x, p.y);
    if (p.sekil === 'serit') {
      cizici.rotate(p.aci);
      cizici.scale(1, Math.cos(p.aci * 1.7));
      cizici.fillRect(-p.boy / 2, -p.boy / 3, p.boy, p.boy * 0.66);
    } else if (p.sekil === 'para') {
      cizici.scale(Math.max(0.2, Math.abs(Math.cos(p.aci))), 1);
      cizici.beginPath(); cizici.arc(0, 0, p.boy, 0, 6.2832); cizici.fill();
      cizici.lineWidth = 1.5; cizici.strokeStyle = '#8a5a00'; cizici.stroke();
    } else if (p.sekil === 'yildiz') {
      cizici.rotate(p.aci);
      cizici.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? p.boy * 0.38 : p.boy;
        const a = i * Math.PI / 4;
        cizici.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      cizici.fill();
    } else {
      cizici.beginPath(); cizici.arc(0, 0, p.boy / 2, 0, 6.2832); cizici.fill();
    }
    cizici.restore();
  }
  parcaciklar = kalan;
  if (parcaciklar.length) {
    if (!document.hidden) kareIstegi = requestAnimationFrame(dongu);
  } else {
    cizici.clearRect(0, 0, g, y);
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(kareIstegi);
    kareIstegi = 0;
  } else {
    baslat();
  }
});

const ara = (a, b) => a + Math.random() * (b - a); // yalnız görsellik
const sec = (d) => d[Math.floor(Math.random() * d.length)];

function sonra(ms, is) {
  const z = setTimeout(() => { zamanlayicilar.delete(z); is(); }, ms);
  zamanlayicilar.add(z);
}

function canlandir(el, kareler, sure, ek) {
  if (!el || typeof el.animate !== 'function') return null;
  const c = el.animate(kareler, Object.assign({ duration: sure, easing: 'ease-out' }, ek));
  canlandirmalar.add(c);
  const bitti = () => canlandirmalar.delete(c);
  c.addEventListener('finish', bitti);
  c.addEventListener('cancel', bitti);
  return c;
}

// Hareket azaltılmışsa kısa bir altın parlama yeterli.
function sadeParlama() {
  if (!document.body) return;
  const d = document.createElement('div');
  d.setAttribute('aria-hidden', 'true');
  Object.assign(d.style, {
    position: 'fixed', left: '0', top: '0', right: '0', bottom: '0', opacity: '0',
    background: 'rgba(245,197,66,.18)', pointerEvents: 'none', zIndex: '9000'
  });
  document.body.appendChild(d);
  canlandir(d, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 300);
  sonra(320, () => d.remove());
}

export function konfeti(secenek = {}) {
  if (azalt()) { sadeParlama(); return; }
  if (!hazirla()) return;
  const adet = Math.min(secenek.adet || 90, EN_COK);
  const g = window.innerWidth;
  for (let i = 0; i < adet; i++) {
    ekle({
      x: ara(0, g), y: ara(-60, -10), vx: ara(-50, 50), vy: ara(90, 230), yercekimi: 70, surtunme: 0.25,
      omur: ara(2.4, 4), yas: -ara(0, 0.7), boy: ara(7, 12), renk: sec(secenek.renkler || RENKLER),
      sekil: 'serit', aci: ara(0, 6), donus: ara(-7, 7)
    });
  }
  baslat();
}

export function havaiFisek(secenek = {}) {
  for (let n = 0; n < 3; n++) cal('havai', { gec: n * 520, guc: 0.8, pan: (n - 1) * 0.5, sapma: 0.12 });
  if (azalt()) { sadeParlama(); return; }
  if (!hazirla()) return;
  const patlama = Math.min(secenek.adet || 5, 8);
  for (let n = 0; n < patlama; n++) {
    sonra(n * 380, () => {
      if (document.hidden || !hazirla()) return;
      const x = ara(0.15, 0.85) * window.innerWidth;
      const y = ara(0.12, 0.45) * window.innerHeight;
      const renk = sec(RENKLER);
      for (let i = 0; i < 30; i++) {
        const a = i / 30 * 6.2832;
        const h = ara(110, 210);
        ekle({
          x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, yercekimi: 110, surtunme: 1.3,
          omur: ara(0.9, 1.5), boy: ara(3, 5), renk: i % 5 ? renk : '#ffffff'
        });
      }
      baslat();
    });
  }
}

// secenek: { adet, renk | renkler, hiz, boy, omur, sekil: 'daire'|'yildiz'|'serit'|'para', yercekimi }
// secenek.hedef = [x2, y2] verilirse patlama yerine altın paralar o noktaya uçar.
export function parcacik(x, y, secenek = {}) {
  if (azalt() || !hazirla()) return;
  if (secenek.hedef) { paraUcur(x, y, secenek.hedef[0], secenek.hedef[1], secenek.adet || 8); return; }
  const adet = Math.min(secenek.adet || 14, 60);
  const hiz = secenek.hiz || 160;
  const boy = secenek.boy || 5;
  for (let i = 0; i < adet; i++) {
    const a = ara(0, 6.2832);
    const h = ara(0.35, 1) * hiz;
    ekle({
      x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h,
      yercekimi: secenek.yercekimi === undefined ? 240 : secenek.yercekimi, surtunme: 1.2,
      omur: (secenek.omur || 800) / 1000 * ara(0.6, 1), boy: ara(0.6, 1.2) * boy,
      renk: secenek.renk || sec(secenek.renkler || RENKLER),
      sekil: secenek.sekil || 'daire', aci: ara(0, 6), donus: ara(-6, 6)
    });
  }
  baslat();
}

// Altın paraları bir noktadan ötekine kavisle uçurur.
export function paraUcur(x1, y1, x2, y2, adet = 8) {
  cal('para');
  if (azalt() || !hazirla()) return;
  for (let i = 0; i < Math.min(adet, 12); i++) {
    ekle({
      sekil: 'para', renk: '#f5c542', boy: 6, omur: 0.55, yas: -i * 0.03, donus: 9, aci: ara(0, 3),
      yol: { x1: x1 + ara(-8, 8), y1: y1 + ara(-8, 8), x2, y2, kavis: ara(25, 70) }
    });
  }
  baslat();
}

export function salla(el, genlik = 7) {
  if (azalt()) return canlandir(el, [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], 200);
  const g = Math.min(genlik, 12);
  return canlandir(el, [0, -g, g, -g * 0.7, g * 0.7, -g * 0.3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 380);
}

// ortada: kart yan durduğunda çağrılır; içerik o anda değiştirilebilir (isteğe bağlı).
export function cevir(el, ortada) {
  cal('kart');
  if (azalt()) {
    if (ortada) ortada();
    return canlandir(el, [{ opacity: 0 }, { opacity: 1 }], 150);
  }
  if (!ortada) {
    return canlandir(el, [
      { transform: 'perspective(700px) rotateY(90deg)', opacity: 0.4 },
      { transform: 'perspective(700px) rotateY(-12deg)', opacity: 1, offset: 0.7 },
      { transform: 'perspective(700px) rotateY(0deg)' }
    ], 480);
  }
  const ilk = canlandir(el, [
    { transform: 'perspective(700px) rotateY(0deg)' }, { transform: 'perspective(700px) rotateY(90deg)' }
  ], 200, { easing: 'ease-in' });
  if (!ilk) { ortada(); return null; }
  ilk.addEventListener('finish', () => { ortada(); cevir(el); });
  return ilk;
}

function sureYaz(ms) {
  const sn = Math.max(0, Math.ceil(ms / 1000));
  return sn >= 60 ? `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}` : String(sn);
}

// Geri sayımı yazar. alindi: görünümün geldiği performance.now() (verilmezse şu an).
// Son 10 saniyede öğeye "az" sınıfı eklenir. Öğe sayfadan kalkınca kendiliğinden durur.
// durdu: true/false ya da bunu döndüren işlev. Biri kopunca maç saati durur; sayaç da ⏸ gösterip bekler,
// dönünce kaldığı yerden (yeni çağrı geldiyse onun kalanMs değerinden) sürer.
export function sayac(el, kalanMs, alindi, durdu = false) {
  if (!el) return () => {};
  const eski = sayaclar.get(el);
  if (eski) eski();
  const kalan = Number(kalanMs);
  if (kalanMs === null || !Number.isFinite(kalan)) { el.textContent = ''; return () => {}; }
  let bitis = (Number.isFinite(alindi) ? alindi : performance.now()) + kalan;
  let durusAni = null;
  let gorundu = el.isConnected;
  let sonYazi = '';
  let z = 0;
  const durdur = () => {
    clearInterval(z);
    if (sayaclar.get(el) === durdur) sayaclar.delete(el);
  };
  const yenile = () => {
    if (el.isConnected) gorundu = true;
    else if (gorundu) { durdur(); return; }
    const an = performance.now();
    if (typeof durdu === 'function' ? durdu() : durdu) {
      durusAni ??= an;
      if (sonYazi !== '⏸') { sonYazi = '⏸'; el.textContent = '⏸'; el.classList.remove('az'); }
      return;
    }
    if (durusAni !== null) { bitis += an - durusAni; durusAni = null; }
    const k = bitis - an;
    const yazi = sureYaz(k);
    if (yazi !== sonYazi) {
      sonYazi = yazi;
      el.textContent = yazi;
      const az = k <= 10000;
      el.classList.toggle('az', az);
      if (az && k > 0) cal('tik', { guc: k <= 3000 ? 1 : 0.6 });
      if (az && k > 0 && !azalt()) canlandir(el, [{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 260);
    }
    if (k <= 0) durdur();
  };
  z = setInterval(yenile, 200);
  sayaclar.set(el, durdur);
  yenile();
  return durdur;
}

export function hareketiAzalt(acik) {
  zorlaAzalt = !!acik;
  if (zorlaAzalt) temizleParcacik();
}

function temizleParcacik() {
  parcaciklar = [];
  cancelAnimationFrame(kareIstegi);
  kareIstegi = 0;
  if (cizici) cizici.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

export function temizle() {
  for (const z of zamanlayicilar) clearTimeout(z);
  zamanlayicilar.clear();
  for (const durdur of [...sayaclar.values()]) durdur();
  for (const c of [...canlandirmalar]) c.cancel();
  canlandirmalar.clear();
  temizleParcacik();
}

export { azalt };

export default { konfeti, havaiFisek, parcacik, paraUcur, salla, cevir, sayac, temizle, hareketiAzalt, azalt };
