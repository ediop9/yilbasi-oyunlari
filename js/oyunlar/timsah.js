// Timsah Dişçi (2-6 oyuncu): sırayla dişe basılır, dişlerden biri ağzı kapatır.
// Hangi dişin kapattığını yalnız kurucu bilir; ısırık olana kadar görünüme konmaz.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, sonrakiKoltuk, tamsayi } from '../cekirdek/ortak.js';
import { cal } from '../cekirdek/ses.js';
import { ciziciKur, HAVA } from './kargasa-cizici.js';
import { donus, carp } from './kargasa-model.js';
import * as T from './tombala-model.js';
import { DIS, DISLER, MENTESE, altAgi, ustAgi, disAgi, ortuAgi, gozAgi, yuvaAgi, kapakAgi } from './timsah-model.js';

const GERILIM = 420, ISIRIK = 3400; // dişe basılınca kısa bir bekleyiş; ağız kapalı kalır, sonra yeni el

// ---------------------------------------------------------------- kurallar

const canli = (d, i) => d.oyunda[i] && (d.mod !== 'klasik' || d.can[i] > 0);
const sonraki = (d, i) => sonrakiKoltuk(i, d.oyunda.length, (x) => canli(d, x));
const canlilar = (d) => d.oyunda.flatMap((_, i) => (canli(d, i) ? [i] : []));

function elKur(d, sira, ctx) {
  Object.assign(d, { el: d.el + 1, asama: 'sec', basili: [], kotu: Math.floor(ctx.rastgele() * DIS), sira, seri: 0, cep: 0, kurban: null, bitis: 0 });
  return d;
}
function macBitir(d) {
  const puan = d.mod === 'klasik' ? d.can : d.kasa, l = canlilar(d), en = Math.max(...l.map((i) => puan[i]));
  d.bitti = { kazananlar: l.filter((i) => puan[i] === en), puanlar: [...puan] };
  return d;
}
const siraGec = (d) => Object.assign(d, { sira: sonraki(d, d.sira), seri: 0, cep: 0 });

// ---------------------------------------------------------------- 3B sahne

const ISIK = { ...HAVA.kar, ust: [0.46, 0.45, 0.52], alt: [0.22, 0.17, 0.14], gunes: [1.75, 1.6, 1.4], sis: [0.05, 0.05, 0.11], gokA: [0.03, 0.03, 0.08], gokB: [0.12, 0.1, 0.18], yildiz: 0, ton: [1.03, 1, 0.98], poz: 0.9, esik: 1.7 };
const FOV = 0.62, TAN = Math.tan(FOV / 2), ACIK = 1.32, KAPALI = 0.02;
let Y = null;
const sonra = (ms, is) => { const y = Y; Y.saat.push(setTimeout(() => { if (Y === y) is(); }, ms)); };
const yakla = (a, b, tau) => a + (b - a) * (1 - Math.exp(-Y.dt / tau));

function kare() {
  if (!Y) return;
  Y.istek = 0;
  if (document.hidden || !Y.kok.isConnected) return;
  const an = performance.now(), sn = an / 1000, { S, g } = Y;
  Y.dt = Math.min(100, an - Y.son);
  Y.son = an;
  Y.istek = requestAnimationFrame(kare);
  Y.aci = yakla(Y.aci, Y.kapandi ? KAPALI : ACIK + Math.sin(sn * 1.3) * 0.02, Y.kapandi ? 26 : 240);
  Y.yan = yakla(Y.yan, Y.kapandi ? 0.35 : Y.don, Y.parmak ? 40 : 200);
  Y.egim = yakla(Y.egim, Y.kapandi ? 0.42 : 0.86, 230);
  const sars = Math.max(0, 1 - (an - Y.sarsinti) / 520) ** 2, tit = (k) => Math.sin(an / k) * sars;
  const u = Math.max(6, 1.42 / (TAN * Math.min(1.15, S.oran))) * (Y.kapandi ? 0.94 : 1), h = [0, 0.8, 0.12];
  const goz = [h[0] + Math.sin(Y.yan) * Math.cos(Y.egim) * u + tit(17) * 0.1, h[1] + Math.sin(Y.egim) * u + tit(13) * 0.12, h[2] + Math.cos(Y.yan) * Math.cos(Y.egim) * u];
  if (!S.basla({ goz, hedef: h, fov: FOV, hava: ISIK, golge: { x: 0, z: 0, r: 3.4 }, sis: [20, 60] })) return;
  S.koy(T.zeminAgi(), 0, 0, 0); S.koy(T.duvarAgi(), 0, 0, 0.6); S.koy(T.masaAgi(), 0, 0, 0); S.koy(ortuAgi(), 0, 0, 0);
  S.koy(T.agacAgi(), -3.5, 0, -4.1, { o: 1.05 }); S.koy(T.agacAgi(), 3.9, 0, -4.5, { o: 0.85, aci: 1 });
  S.isik(0, 3, 2.4, 6, [0.45, 0.4, 0.34]); S.isik(-3.4, 1, -3.4, 4, [1.2, 0.6, 0.35]);
  const kok = donus(0, tit(23) * 0.05 + sars * 0.06, 0, 0, tit(29) * 0.04, 0);
  S.koyM(altAgi(), kok);
  DISLER.forEach((p, i) => {
    const basti = g.basili.includes(i) || Y.basti === i, aday = Y.aday === i, kotu = Y.kapandi && g.kotu === i;
    Y.dis[i] = yakla(Y.dis[i], basti ? -0.15 : aday ? 0.05 : 0, basti ? 45 : 110);
    S.koyM(disAgi(), carp(kok, donus(p.x, 0.62 + Y.dis[i], p.z, 0, 0, 0, aday ? 1.12 : 1)), { renk: kotu ? [0.95, 0.15, 0.12] : aday ? [1, 0.78, 0.2] : basti ? [0.6, 0.57, 0.5] : [0.98, 0.97, 0.93], par: aday ? 0.35 : 0 });
  });
  const cene = carp(kok, donus(...MENTESE, -Y.aci, 0, 0));
  S.koyM(ustAgi(), cene);
  // Gözler çeneyle taşınır ama hep oyuncuya bakar; ısırınca kaşlar iyice iner.
  const bak = Y.aday === null || Y.kapandi ? 0 : DISLER[Y.aday].x * 0.5, kirp = !Y.kapandi && sn % 4.3 < 0.13 ? 0.9 : 0;
  // Ağız açıkken gözler burnun üstünden görünsün diye öne, yukarı kayar.
  const ac = Math.max(0, Math.min(1, Y.aci / ACIK));
  for (const s of [-1, 1]) {
    const yer = carp(cene, donus(s * (0.42 + ac * 0.1), 0.74 + ac * 0.3, 0.5 + ac * 0.62, Y.aci - (Y.kapandi ? 0.3 : 0.62), 0, 0));
    S.koyM(yuvaAgi(), yer);
    S.koyM(gozAgi(), carp(yer, donus(0, 0, 0, Y.aday === null ? 0.05 : 0.3, bak, 0)));
    S.koyM(kapakAgi(), carp(yer, donus(0, 0.01, 0, (Y.kapandi ? 0.1 : 0.2) + kirp, 0, s * (Y.kapandi ? 0.46 : 0.36))));
  }
  S.bitir();
}
const dongu = () => { if (Y?.S && !Y.istek) { Y.son = performance.now(); Y.istek = requestAnimationFrame(kare); } };

// ---------------------------------------------------------------- ekran

const basabilir = () => Y.g.asama === 'sec' && !Y.g.bitti && Y.g.sira === Y.api.ben && Y.basti === null && !Y.kapandi && !Y.gergin;
function yakinDis(o) {
  const k = Y.tuval.getBoundingClientRect(), x = o.clientX - k.left, y = o.clientY - k.top;
  const [m, i] = DISLER.map((p, j) => { const [a, b, on] = Y.S.ekrana(p.x, 0.78, p.z); return [on && !Y.g.basili.includes(j) ? Math.hypot(a - x, b - y) : 1e9, j]; }).sort((a, b) => a[0] - b[0])[0];
  return m < 46 ? i : null;
}
function bas(i) {
  if (!basabilir() || Y.g.basili.includes(i)) return;
  Y.basti = i;
  if (Y.api.hamle({ tip: 'bas', no: i }) === false) { Y.basti = null; return; }
  cal('disBas'); Y.api.titret([25]);
  sonra(4000, () => { if (Y.basti === i) { Y.basti = null; yaz(); } });
  yaz();
}

function dokunmaKur(t) {
  // Parmak dişin üstüne gelince diş parlar, kaydırınca seçim değişir, kaldırınca basılır. Boş yerden sürükleme timsahı çevirir.
  t.addEventListener('pointerdown', (o) => {
    if (Y.parmak) return;
    const i = basabilir() ? yakinDis(o) : null;
    Y.parmak = { id: o.pointerId, x: o.clientX, dis: i !== null };
    Y.aday = i;
    if (i !== null) cal('tik', { guc: 0.5 });
    try { t.setPointerCapture(o.pointerId); } catch { /* parmak kalkmış */ }
  });
  t.addEventListener('pointermove', (o) => {
    if (Y.parmak?.id !== o.pointerId) return;
    if (!Y.parmak.dis) { Y.don = Math.max(-1, Math.min(1, (Y.parmak.x - o.clientX) / 130)); return; }
    const i = basabilir() ? yakinDis(o) : null;
    if (i !== Y.aday) { Y.aday = i; if (i !== null) { cal('tik', { guc: 0.5 }); Y.api.titret([8]); } }
  });
  const birak = (o, bastir) => { if (Y?.parmak?.id !== o.pointerId) return; const i = Y.aday; Y.parmak = null; Y.aday = null; Y.don = 0; if (bastir && i !== null) bas(i); };
  t.addEventListener('pointerup', (o) => birak(o, true));
  t.addEventListener('pointercancel', (o) => birak(o, false));
}

function kur(kok, g, api) {
  const tuval = e('canvas', { sinif: 'ti-tuval', 'aria-label': 'Ağzı açık oyuncak timsah' });
  Y = { kok, g, api, tuval, S: null, istek: 0, son: 0, dt: 16, aci: g.asama === 'isirdi' ? KAPALI : 0.3, yan: 0, don: 0, egim: 0.7, sarsinti: -9999, kapandi: g.asama === 'isirdi', gergin: false, aday: null, basti: null, parmak: null, dis: Array(DIS).fill(0), saat: [], el: g.el };
  Y.skor = e('div', { sinif: 'ti-skor' });
  Y.durum = e('p', { sinif: 'ti-durum', role: 'status' });
  Y.yedek = e('div', { sinif: 'ti-yedek', hidden: true });
  Y.damga = e('div', { sinif: 'ti-damga', hidden: true });
  Y.alt = e('div', { sinif: 'ti-alt' });
  Y.sahne = e('div', { sinif: 'ti-sahne' }, tuval, Y.yedek, Y.durum, Y.damga);
  kok.replaceChildren(Y.skor, Y.sahne, Y.alt);
  try { Y.S = ciziciKur(tuval); } catch (h) { console.warn('3B açılamadı', h); }
  if (Y.S) dokunmaKur(tuval); else { tuval.hidden = true; Y.yedek.hidden = false; }
  Y.gorundu = () => { if (!document.hidden) dongu(); };
  document.addEventListener('visibilitychange', Y.gorundu);
}

function yaz() {
  const { g, api } = Y, { ben, adlar } = api, klasik = g.mod === 'klasik', benim = g.sira === ben && g.asama === 'sec' && !g.bitti, kalan = DIS - g.basili.length;
  Y.skor.replaceChildren(...adlar.map((a, i) => e('div', { sinif: `${g.asama === 'sec' && g.sira === i ? 'sirada' : ''} ${!g.oyunda[i] || (klasik && !Y.can[i]) ? 'yok' : ''} ${Y.kapandi && g.kurban === i ? 'isirildi' : ''}` },
    e('small', { metin: i === ben ? 'Sen' : a }), klasik ? e('span', { sinif: 'ti-can', 'aria-label': `${Y.can[i]} can`, metin: Y.can[i] ? '❤️'.repeat(Y.can[i]) : '💀' }) : e('b', { metin: `${g.kasa[i]}/${g.hedef}` }))));
  Y.durum.textContent = Y.kapandi || g.asama === 'isirdi' ? '' : Y.gergin || Y.basti !== null ? '…' : benim ? (g.seri ? 'Devam mı, tamam mı?' : 'Sıra sende: bir dişe bas') : g.bitti ? '' : `${adlar[g.sira]} diş seçiyor…`;
  Y.durum.classList.toggle('sende', benim);
  Y.alt.replaceChildren(...[!klasik && g.asama === 'sec' ? e('p', { sinif: 'orta', metin: g.seri ? `Cepte ${g.cep} puan · sıradaki diş +${g.seri + 1}` : 'Üst üste bastıkça puan büyür: +1, +2, +3…' }) : null,
    !klasik && benim && g.seri ? dugme(`💰 ${g.cep} puanı al, sırayı ver`, () => api.hamle({ tip: 'gec' }), 'dugme-ana genis', { disabled: Y.gergin || Y.basti !== null }) : null,
    e('p', { sinif: 'orta soluk kucuk', metin: g.asama === 'sec' && !g.bitti ? `${kalan} diş kaldı, biri ısırıyor!` : '\u00a0' })].filter(Boolean));
  if (!Y.S) Y.yedek.replaceChildren(e('div', { sinif: `ti-emoji ${Y.kapandi ? 'kapali' : ''}`, 'aria-hidden': 'true', metin: '🐊' }), e('div', { sinif: 'ti-disler' }, DISLER.map((_, i) => e('button', { type: 'button', sinif: Y.kapandi && g.kotu === i ? 'kotu' : '', disabled: g.basili.includes(i) || !benim, 'aria-label': `${i + 1}. diş`, metin: i + 1, tikla: () => bas(i) }))));
}

export default {
  id: 'timsah', ad: 'Timsah Dişçi', emoji: '🐊', ozet: 'Bir dişe bas… Ağzı kapanmazsa sıra rakipte!',
  nasil: 'Sırayla timsahın bir dişine basın; dişlerden biri ağzını kapatır ve hangisi olduğunu kimse bilmez. Klasikte ısırılan bir can kaybeder, canı biten elenir, sona kalan kazanır. Cesarette üst üste bastıkça puan büyür: istediğin an puanı alıp sırayı verirsin, ısırılırsan cebindeki puan gider. Parmağını dişlerin üstünde kaydırıp seçebilirsin, bıraktığın an basılır.',
  uzaktan: 'tam', veri: null, enAz: 2, enCok: 6, sonBekle: 1200,
  ayarlar: [
    { id: 'mod', ad: 'Oyun türü', secenekler: [{ deger: 'klasik', ad: '❤️ Klasik' }, { deger: 'cesaret', ad: '💰 Cesaret' }], varsayilan: 'klasik' },
    { id: 'can', ad: 'Can', goster: (a) => a.mod !== 'cesaret', secenekler: [1, 3, 5].map((n) => ({ deger: n, ad: String(n) })), varsayilan: 3 },
    { id: 'hedef', ad: 'Kaç puana?', goster: (a) => a.mod === 'cesaret', secenekler: [15, 30, 50].map((n) => ({ deger: n, ad: String(n) })), varsayilan: 30 },
  ],

  yeniMac(a, ctx) {
    const n = ctx.oyuncuSayisi;
    return elKur({ mod: a.mod === 'cesaret' ? 'cesaret' : 'klasik', hedef: [15, 30, 50].includes(a.hedef) ? a.hedef : 30, can: Array(n).fill([1, 3, 5].includes(a.can) ? a.can : 3), kasa: Array(n).fill(0), oyunda: Array(n).fill(true), el: 0, olayNo: 0, olaylar: [], bitti: null }, ctx.baslayan % n, ctx);
  },

  hamle(d, o, h, ctx) {
    if (d.bitti || d.asama !== 'sec' || d.sira !== o || !canli(d, o)) return null;
    if (h.tip === 'gec') {
      if (d.mod !== 'cesaret' || !d.seri) return null;
      d.kasa[o] += d.cep;
      olayEkle(d, 'aldi', { o, puan: d.cep });
      return d.kasa[o] >= d.hedef ? macBitir(d) : siraGec(d);
    }
    if (h.tip !== 'bas' || !tamsayi(h.no, 0, DIS - 1) || d.basili.includes(h.no)) return null;
    d.basili.push(h.no);
    if (h.no === d.kotu) {
      if (d.mod === 'klasik') d.can[o]--;
      Object.assign(d, { asama: 'isirdi', kurban: o, seri: 0, cep: 0, bitis: ctx.simdi + GERILIM + ISIRIK });
      olayEkle(d, 'isirdi', { o, no: h.no });
      return d;
    }
    olayEkle(d, 'bas', { o, no: h.no });
    if (d.mod === 'klasik') return siraGec(d);
    d.seri++;
    d.cep += d.seri;
    return d;
  },

  zaman(d, ctx) {
    if (d.bitti || d.asama !== 'isirdi' || ctx.simdi < d.bitis) return null;
    if (canlilar(d).length < 2) return macBitir(d);
    return elKur(d, d.mod === 'klasik' && canli(d, d.kurban) ? d.kurban : sonraki(d, d.kurban), ctx);
  },

  ayril(d, o) {
    d.oyunda[o] = false;
    if (canlilar(d).length < 2) return macBitir(d);
    return d.asama === 'sec' && d.sira === o ? siraGec(d) : d;
  },

  gorunum(d, o, ctx) {
    return {
      mod: d.mod, hedef: d.hedef, el: d.el, asama: d.asama, adim: `${d.el}:${d.asama}:${d.basili.length}:${d.sira}`, sira: d.sira, siraSende: !d.bitti && d.asama === 'sec' && d.sira === o,
      basili: d.basili, kotu: d.asama === 'isirdi' ? d.kotu : null, kurban: d.kurban, seri: d.seri, cep: d.cep, can: d.can, kasa: d.kasa, oyunda: d.oyunda, kalanMs: d.asama === 'isirdi' ? Math.max(0, d.bitis - ctx.simdi) : 0, olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti,
    };
  },

  ciz(kok, g, api) {
    if (!Y || Y.kok !== kok || !Y.sahne.isConnected) { if (Y) this.kapat(); kur(kok, g, api); Y.can = [...g.can]; }
    Object.assign(Y, { g, api });
    if (Y.basti !== null && g.basili.includes(Y.basti)) Y.basti = null;
    const yeni = api.yeniOlaylar(g.olaylar), isirik = yeni.find((o) => o.ad === 'isirdi');
    if (g.asama === 'sec' && Y.el !== g.el) { Y.el = g.el; Y.kapandi = false; Y.damga.hidden = true; cal('kalk'); }
    for (const o of yeni) {
      if (o.ad === 'aldi') { cal('kasa'); Y.gergin = false; continue; }
      if (o.o !== api.ben) cal('disBas');
      if (o.ad === 'bas' && !isirik) { Y.gergin = true; sonra(GERILIM, () => { Y.gergin = false; cal('puan', { guc: 0.5 }); yaz(); }); }
    }
    if (isirik) {
      Y.gergin = true;
      sonra(GERILIM, () => {
        Object.assign(Y, { gergin: false, kapandi: true, sarsinti: performance.now(), aday: null, can: [...Y.g.can] });
        cal('cene'); cal('devKukre', { gec: 0.16, guc: 0.45, hiz: 1.35 });
        api.titret(isirik.o === api.ben ? [220, 60, 160] : [90]);
        const k = Y.sahne.getBoundingClientRect();
        api.efekt.parcacik(k.left + k.width / 2, k.top + k.height * 0.55, { adet: 22, renk: '#ffffff', sekil: 'yildiz', boy: 8 });
        Y.damga.replaceChildren(e('b', { metin: 'HART!' }), e('span', { metin: isirik.o === api.ben ? 'Seni ısırdı!' : `${api.adlar[isirik.o]} ısırıldı!` }));
        Y.damga.hidden = false;
        yaz();
      });
    } else if (!Y.gergin) { Y.can = [...g.can]; if (g.asama === 'isirdi') Y.kapandi = true; }
    yaz();
    dongu();
  },

  kapat() {
    if (!Y) return;
    cancelAnimationFrame(Y.istek);
    Y.saat.forEach(clearTimeout);
    document.removeEventListener('visibilitychange', Y.gorundu);
    Y.S?.kapat();
    Y = null;
  },
};
