// Ortak çark: Çarkıfelek ve Bilgi Çarkı kullanır. Sonucu kurucu seçer; çark yalnız o dilimde durur.
//   hedefAci(eski, i, n, rastgele, guc)   i. dilimin ibre altında durduğu yeni açı (derece, hep büyür)
//   const c = carkKur({ dilimler: [{ yazi, alt, simge, renk, yaziRenk }], cevir(guc) })
//   c.el  c.koy(aci)  c.don(aci, sure, gecen)  c.izin(true|false)  c.kapat()
import { e } from '../cekirdek/arayuz.js';
import { cal } from '../cekirdek/ses.js';

export const DONUS = 5200;
const TAU = Math.PI * 2, BOY = 720;

// n dilim sayisi ya da her dilimin derece genisligi (toplam 360); ilk dilimin ortasi 0 derecededir.
const yerlesim = (n) => { const g = Array.isArray(n) ? n : Array(n).fill(360 / n); let b = -g[0] / 2; return g.map((x) => { b += x; return { orta: b - x / 2, gen: x, son: b }; }); };

export function hedefAci(eski, i, n, rastgele, guc = 0.5) {
  const { orta, gen } = yerlesim(n)[i], kay = (rastgele() - 0.5) * gen * 0.74, hedef = (((-orta + kay) % 360) + 360) % 360, simdi = ((eski % 360) + 360) % 360;
  return eski + ((hedef - simdi + 360) % 360) + 360 * (4 + Math.round(Math.max(0, Math.min(1, guc)) * 3));
}

const acikla = (h, k) => `rgb(${[1, 3, 5].map((i) => { const x = parseInt(h.slice(i, i + 2), 16); return Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k)); }).join(' ')})`;

function diskCiz(dilimler, yer) {
  const t = e('canvas', { sinif: 'ck-disk', width: BOY, height: BOY }), k = t.getContext('2d'), R = BOY / 2 - 6;
  k.translate(BOY / 2, BOY / 2);
  dilimler.forEach((x, i) => {
    const d = (yer[i].gen * TAU) / 360;
    k.save();
    k.rotate((yer[i].orta * TAU) / 360);
    const g = k.createRadialGradient(0, 0, R * 0.15, 0, 0, R);
    g.addColorStop(0, acikla(x.renk, -0.38)); g.addColorStop(0.55, x.renk); g.addColorStop(0.9, acikla(x.renk, 0.2)); g.addColorStop(1, acikla(x.renk, -0.25));
    k.beginPath(); k.moveTo(0, 0); k.arc(0, 0, R, -Math.PI / 2 - d / 2, -Math.PI / 2 + d / 2); k.closePath();
    k.fillStyle = g; k.fill();
    k.strokeStyle = 'rgba(255,236,190,.75)'; k.lineWidth = 3; k.stroke();
    k.fillStyle = x.yaziRenk ?? '#fff'; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.shadowColor = 'rgba(0,0,0,.5)'; k.shadowBlur = 5; k.shadowOffsetY = 2;
    if (yer[i].gen < 15) { k.rotate(-Math.PI / 2); k.font = `900 ${R * 0.086}px system-ui, Roboto, sans-serif`; k.fillText(x.yazi, R * 0.74, 0); k.restore(); return; } // ince dilimde yazi boyuna
    let y = -R * 0.83;
    if (x.simge) { k.font = `${R * 0.15}px system-ui, "Segoe UI Emoji", sans-serif`; k.fillText(x.simge, 0, y); y += R * 0.15; }
    const boy = x.alt || x.simge ? 0.066 : String(x.yazi).length > 4 ? 0.092 : 0.128;
    for (const s of String(x.yazi).split('\n')) { k.font = `900 ${R * boy}px system-ui, Roboto, sans-serif`; k.fillText(s, 0, y); y += R * boy * 1.12; }
    k.restore();
  });
  // Dilim sınırlarındaki çiviler: ibre bunlara çarpar
  for (const { son } of yer) {
    const a = -Math.PI / 2 + (son * TAU) / 360, x = Math.cos(a) * (R - 13), y = Math.sin(a) * (R - 13), g = k.createRadialGradient(x - 3, y - 3, 1, x, y, 10);
    g.addColorStop(0, '#fffdf0'); g.addColorStop(0.5, '#ecc566'); g.addColorStop(1, '#8a5a12');
    k.beginPath(); k.arc(x, y, 10, 0, TAU); k.fillStyle = g; k.fill();
  }
  return t;
}

export function carkKur({ dilimler, cevir }) {
  const n = dilimler.length, yer = yerlesim(dilimler.some((x) => x.gen) ? dilimler.map((x) => x.gen) : n), disk = diskCiz(dilimler, yer),
    sira = (a) => { const p = -a - yer[0].son, t = Math.floor(p / 360), q = p - t * 360; return t * n + yer.filter((x) => x.son - yer[0].son <= q).length; }, // civi gecince degisir
    ibre = e('div', { sinif: 'ck-ibre', 'aria-hidden': 'true' });
  const gobek = e('button', { type: 'button', sinif: 'ck-gobek', metin: 'ÇEVİR', 'aria-label': 'Çarkı çevir', tikla: (o) => { if (o.detail === 0) yolla(0.5); } });
  const isiklar = Array.from({ length: 24 }, (_, i) => { const s = e('i', { sinif: i % 2 ? 'tek' : '' }), a = (i / 24) * TAU; s.style.left = `${50 + Math.sin(a) * 47.6}%`; s.style.top = `${50 - Math.cos(a) * 47.6}%`; return s; });
  const el = e('div', { sinif: 'ck' }, e('div', { sinif: 'ck-egik' }, e('div', { sinif: 'ck-cember' }, isiklar), e('div', { sinif: 'ck-ic' }, disk), e('div', { sinif: 'ck-parlak' }), gobek), ibre);
  let aci = 0, istek = 0, tur = null, vurus = 0, sonDilim = 0, izinli = false, tut = null;
  const goster = () => { disk.style.transform = `rotate(${aci}deg)`; };
  function kare(an) {
    istek = 0;
    if (tur) {
      const t = Math.min(1, (an - tur.bas) / tur.sure);
      aci = tur.a + (tur.b - tur.a) * (1 - (1 - t) ** 3.3);
      const s = sira(aci);
      if (s !== sonDilim) { sonDilim = s; vurus = 1; cal('citcit', { guc: 0.5 + 0.5 * (1 - t), hiz: 0.9 + 0.3 * (1 - t) }); }
      if (t >= 1) { aci = tur.b; tur = null; el.classList.remove('donuyor'); }
      goster();
    }
    vurus *= 0.86;
    ibre.style.transform = `translateX(-50%) rotate(${-24 * vurus}deg)`;
    if ((tur || vurus > 0.01) && el.isConnected) istek = requestAnimationFrame(kare);
  }
  const basla = () => { if (!istek) istek = requestAnimationFrame(kare); };
  const yolla = (guc) => { if (izinli && !tur) { izinli = false; el.classList.remove('hazir'); cevir(guc); } };
  // Parmakla çevirme: sürüklenen çark parmağı izler, bırakınca hızına göre döner.
  const olc = (o) => { const k = disk.getBoundingClientRect(); return (Math.atan2(o.clientY - k.top - k.height / 2, o.clientX - k.left - k.width / 2) * 180) / Math.PI; };
  el.addEventListener('pointerdown', (o) => { if (!izinli || tur) return; tut = { id: o.pointerId, son: olc(o), top: 0, an: performance.now(), hiz: 0, gobek: gobek.contains(o.target) }; try { el.setPointerCapture(o.pointerId); } catch { /* parmak kalkmış */ } });
  el.addEventListener('pointermove', (o) => {
    if (!tut || tut.id !== o.pointerId) return;
    const y = olc(o), fark = ((y - tut.son + 540) % 360) - 180, an = performance.now();
    tut.top += fark; tut.hiz = tut.hiz * 0.7 + (fark / Math.max(8, an - tut.an)) * 0.3; tut.son = y; tut.an = an;
    aci += fark; sonDilim = sira(aci); goster();
  });
  el.addEventListener('pointerup', (o) => { if (!tut || tut.id !== o.pointerId) return; const t = tut; tut = null; if (Math.abs(t.top) > 14) yolla(Math.min(1, Math.abs(t.hiz) / 1.2)); else if (t.gobek) yolla(0.5); });
  el.addEventListener('pointercancel', () => { tut = null; });
  return {
    el,
    koy(a) { if (tur || tut) return; aci = a; sonDilim = sira(a); goster(); },
    don(b, sure = DONUS, gecen = 0) {
      if (tur?.b === b) { basla(); return; }
      let a = aci - Math.floor((aci - b) / 360) * 360 - 360; // ibreye göre aynı duruş, hedefin gerisinde
      while (b - a < 1300) a -= 360;
      tur = { a, b, sure, bas: performance.now() - gecen };
      sonDilim = sira(a);
      el.classList.add('donuyor');
      basla();
    },
    izin(x) { izinli = x; el.classList.toggle('hazir', x); gobek.disabled = !x; },
    donuyor: () => !!tur,
    kapat() { cancelAnimationFrame(istek); istek = 0; tur = null; },
  };
}
