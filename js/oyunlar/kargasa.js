// Kargaşa Adası: 3B korsan adasında zar, eşya, kupa ve her turun sonunda mini oyun (2-6 oyuncu).
// Kurallar kargasa-kural.js, mini oyunlar kargasa-mini.js + kargasa-arena.js, çizici kargasa-cizici.js, modeller kargasa-model.js.
import { e, dugme } from '../cekirdek/arayuz.js';
import * as sahne from '../cekirdek/sahne.js';
import { azalt } from '../cekirdek/efekt.js';
import { cal, adlar as SESLER } from '../cekirdek/ses.js';
import { KURAL, KILIKLAR, YETENEK, RENKLER, CAN, KUPA_FIYAT, ESYA_SINIRI, BAHIS, KARELER, ESYALAR, MEKANIZMA, ARAYOL, SONRA, ADIM_MS, ODUL, DEV_ARALIK, FINAL, GOREVLER, GOREV_ODUL, TEK_ZAR_ALTIN, olaySuresi, siralama, menzilde, uzaklik, acikYollar, kurulabilir } from './kargasa-kural.js';
import { miniBul, RENK, renkTuru } from './kargasa-mini.js';
import { ciziciKur, HAVA } from './kargasa-cizici.js';
import * as M from './kargasa-model.js';
import { Arena } from './kargasa-arena.js';

const RENK3 = RENKLER.map(M.renkOku), PI = Math.PI;
const KARO3 = Object.fromEntries(Object.entries({ basla: '#c9ae82', altin: '#c9ae82', dukkan: '#c9ae82', esya: '#5b86a8', kapi: '#5b86a8', diken: '#a4555a', duzenek: '#a4555a', sifa: '#6f9a63', sans: '#8b74a8', bahis: '#b0703f' }).map(([k, r]) => [k, M.renkOku(r)]));
const SORU = M.renkOku('#b79ad6'), SEC = [1, 0.86, 0.45], TOPLAR = M.TOP_YER.map(([x, z]) => [x, M.zeminY(x, z), z]);  // kıyı topları
const ALTIN = [1, 0.75, 0.2], MERCAN = [1, 0.36, 0.3], KUM = [[0.93, 0.8, 0.55], [0.82, 0.68, 0.44]], DENIZ = [0.02, 0.42, 0.5], KOPUK = [[1, 1, 1], [0.6, 0.9, 0.95]], ALEV = [[1, 0.45, 0.08], [1, 0.25, 0.04], [1, 0.75, 0.2]], KONFETI = [...RENK3, [1, 1, 1]], YESIL = [0.3, 0.9, 0.35], GIRDAP = [0.15, 0.5, 0.75];
const hava = (ad) => HAVA[ad] ?? HAVA.ada;
// Tahtada gün ilerler: maç öğlen başlar, finalde güneş batar.
const karisim = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === 'number' && typeof b[k] === 'number' ? a[k] + (b[k] - a[k]) * t : Array.isArray(a[k]) && Array.isArray(b[k]) ? a[k].map((x, i) => (typeof x === 'number' ? x + (b[k][i] - x) * t : x)) : a[k]]));
const HAYALET = [0.35, 1, 0.8];
const KONTROL = { cubuk: 'Ekrana basılı tut ve sürükle: koş', dokun: 'Ekranın herhangi bir yerine dokun', yan: 'Ekranın soluna ya da sağına dokun', sutun: 'Sol, orta ya da sağ üçte bire dokun', savas: 'Solda sürükle: koş · Sağda AT', ucak: 'Solda sürükle: uç · Sağda ATEŞ' };
const SANS = { altin6: ['Hazine haritası!', '+6 altın', 1], eksi4: ['Cebin delikmiş', '−4 altın', 0], tamcan: ['Ada ziyafeti', 'Canın doldu', 1], esya: ['Sürpriz paket', 'Bir eşya çıktı', 1], geri: ['Ters akıntı', 'İskeleye sürüklendin', 0], herkes: ['Bugün doğum günün', 'Herkes sana 2 altın verdi', 1], yaniyor: ['Yengeç ısırdı', 'Ayağını kaptırdın', 0] };
const ADA = { yagmur: ['Altın yağmuru!', 'Herkese 5 altın'], sarsinti: ['Ada sallanıyor!', 'Herkesin yeri karıştı'], kupa: ['Kupa taşındı', 'Yeni yerine bak'], kutu: ['Yardım sandığı', 'Sonuncuya bir eşya'], haydut: ['Korsan baskını!', 'Birincinin altınları sonuncuya'], dalga: ['Dev dalga!', 'Kıyıdakiler 8 can yitirdi'], marti: ['Martı saldırısı!', 'Ortadakiler 8 can yitirdi'] };
const BEKLEME = ['mini-hazir', 'mini', 'mini-sonuc', 'oduller', 'bitti'], TAHTADA = ['karar', 'yon', 'dukkan', 'mekanizma', 'oynuyor'];
const ara = (a, b, t) => a + (b - a) * t, kis = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), yumusat = (t) => t * t * (3 - 2 * t), rast = (n) => { const q = Math.sin(n * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); };
const aciAra = (a, b, t) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return a + d * t; };
const ses = (ad, yedek, oz) => cal(SESLER.includes(ad) ? ad : yedek, oz);

let Y = null;                                      // bu maçın ekranı

// ---------------------------------------------------------------- 3B modellerden arayüz simgeleri
// Her simge bir kez çizilip saklanır; sayfaya kopyası konur. Üretim karelere yayılır.
const RESIM = new Map(), ISTEK = new Map(), BOY = 128, duz = (r) => ({ ...HAVA.ada, sis: r, gokA: r, gokB: r, yildiz: 0 }), ROZET = duz([0.2, 0.31, 0.34]), KOYU = duz([0.02, 0.07, 0.14]), UFAK = ['altin', 'kupa', 'canta', 'puan', 'can'];   // üst şeritte ufacık duranlar koyu zeminde, daha yakından
const uclu = (f) => [-1, 0, 1].forEach(f);
const SIMGE = {
  altin: (S) => S.koy(M.paraAgi(), 0, 0, 0, { o: 2.7, aci: 0.35, egX: -0.3, par: 0.5 }), kupa: (S) => S.koy(M.kupaAgi(), 0, -0.4, 0, { o: 1.25, aci: 0.5, par: 0.4 }), can: (S) => S.koy(M.iksirAgi(), 0, -0.34, 0, { o: 1.6, renk: [1, 0.3, 0.35] }), canta: (S) => S.koy(M.keseAgi(), 0, -0.3, 0, { o: 1.45 }),
  zar: (S) => { S.koy(M.zarAgi(), -0.17, -0.08, 0.05, { o: 0.36, aci: 0.5 }); S.koy(M.zarAgi(), 0.2, 0.02, -0.1, { o: 0.36, aci: -0.5, egX: 0.4, egZ: PI / 2 }); }, puan: (S) => S.koy(M.mucevherAgi(), 0, 0.05, 0, { o: 1.35, aci: 0.3, renk: [1, 0.35, 0.6], par: 0.2 }),
  'k:basla': (S) => S.koy(M.bayrakAgi(), 0.08, -0.42, 0, { o: 0.52, aci: 0.3, renk: MERCAN }), 'k:altin': (S) => S.koy(M.altinYiginAgi(), 0, -0.12, 0, { o: 1.25 }), 'k:diken': (S) => S.koy(M.dikenAgi(), 0, -0.2, 0, { o: 1.05 }), 'k:esya': (S) => S.koy(M.sandikAgi(), 0, -0.22, 0, { o: 1.05, aci: 0.5 }), 'k:sifa': (S) => SIMGE.can(S), 'k:sans': (S) => S.koy(M.runAgi(), 0, 0, 0, { o: 1.4, aci: 0.4, renk: SORU }),
  'k:kapi': (S) => { S.koy(M.kapiAgi(), 0, -0.4, 0, { o: 0.62, aci: 0.25 }); S.koy(M.girdapAgi(), 0, 0.06, 0, { o: 0.62, aci: 0.25, renk: GIRDAP, par: 0.4 }); }, 'k:dukkan': (S) => S.koy(M.dukkanAgi(), 0, -0.32, 0, { o: 0.66, aci: 0.35 }), 'k:bahis': (S) => S.koy(M.kazanAgi(), 0, -0.34, 0, { o: 0.85 }), 'k:duzenek': (S) => S.koy(M.duzenekAgi(), 0, -0.36, 0, { o: 1.1, aci: 0.4 }),
  'm:top': (S) => S.koy(M.kiyiTopuAgi(), 0, -0.3, 0, { o: 0.95, aci: 0.9 }), 'm:bariyer': (S) => S.koy(M.bariyerAgi(), 0, -0.3, 0, { o: 0.78, aci: 0.3 }), 'm:yengec': (S) => S.koy(M.tuzakAgi(), 0, -0.05, 0, { o: 1.25, aci: 0.5, egX: 0.5, renk: MERCAN }),
  'e:balta': (S) => S.koy(M.baltaAgi(), 0, 0, 0, { o: 1.2, aci: 0.3 }), 'e:kaya': (S) => S.koy(M.ficiAgi(), 0, 0, 0, { o: 0.85, aci: 0.3, egZ: 0.35 }), 'e:yagma': (S) => S.koy(M.kancaAgi(), 0, 0, 0, { o: 1.3, aci: 0.4 }), 'e:ejder': (S) => S.koy(M.alevTopuAgi(), 0, 0, 0, { o: 1.2 }),
  'e:kalkan': (S) => S.koy(M.kalkanAgi(), 0, 0, 0, { o: 0.95, aci: 0.4 }), 'e:cift': (S) => uclu((i) => S.koy(M.zarAgi(), i * 0.25, i ? -0.12 : 0.16, 0, { o: 0.29, aci: i * 0.5 + 0.3, egX: i * 1.57 })), 'e:tuzak': (S) => S.koy(M.tuzakAgi(), 0, -0.05, 0, { o: 1.25, aci: 0.5, egX: 0.5, renk: MERCAN }), 'e:iksir': (S) => S.koy(M.iksirAgi(), 0, -0.34, 0, { o: 1.6, renk: [1, 0.6, 0.1] }),
  'e:degis': (S) => S.koy(M.aynaAgi(), 0, 0, 0, { o: 1.2, aci: 0.4 }), 'e:yildirim': (S) => { S.koy(M.simsekAgi(), 0, -0.12, 0.1, { o: 0.6, renk: [1, 0.85, 0.2], par: 0.3 }); uclu((i) => S.koy(M.topAgi('kumas'), i * 0.2, i ? 0.18 : 0.25, 0, { o: 0.17, renk: [0.8, 0.85, 0.92] })); }, 'e:zincir': (S) => S.koy(M.zincirAgi(), 0, 0, 0, { o: 0.95, egZ: 0.5 }), 'e:zehir': (S) => S.koy(M.okcukAgi(), 0, 0, 0, { o: 1.1, aci: 0.2 }), 'e:pusula': (S) => S.koy(M.pusulaAgi(), 0, 0, 0, { o: 1.35, egX: 0.75 }), 'e:hirsiz': (S) => S.koy(M.hancerAgi(), 0, -0.05, 0, { o: 1.15, aci: 0.5 }),
};
function resimUret(adet) {
  for (const [ad, hedefler] of ISTEK) {
    if (!adet--) return;
    ISTEK.delete(ad);
    const [tur, k, r] = ad.split(':'), yuz = tur === 'y', renk = RENK3[r] ?? DENIZ;
    const kare = yuz ? { goz: [0.45, 1.1, 2.2], hedef: [0, 0.88, 0], fov: 0.44, hava: duz(renk.map((x) => x * 0.55 + 0.06)), golge: { r: 2 }, sis: [40, 80] } : { goz: [0, 0.62, 1.7], hedef: [0, 0, 0], fov: UFAK.includes(ad) ? 0.47 : 0.54, hava: UFAK.includes(ad) ? KOYU : ROZET, golge: { r: 1.2 }, sis: [40, 80] };
    try {
      const c = Y.S.resim(BOY, BOY, kare, (S) => { if (yuz) M.savasciCiz(S, Number(k), renk, { x: 0, y: 0, z: 0, aci: 0.1, an: 1, kay: 0, silahsiz: true }); else SIMGE[ad]?.(S); });
      if (!yuz) { const q = c.getContext('2d'); q.globalCompositeOperation = 'destination-in'; q.beginPath(); q.arc(BOY / 2, BOY / 2, BOY / 2 - 1, 0, 7); q.fill(); }
      RESIM.set(ad, c);
      for (const n of hedefler) n.getContext('2d').drawImage(c, 0, 0, n.width, n.height);
    } catch (h) { console.error('simge', ad, h); }
  }
}
function simge(ad, sinif = '') {
  const c = e('canvas', { sinif: `ka-sim ${sinif}`, 'aria-hidden': 'true' }), hazir = RESIM.get(ad);
  c.width = c.height = BOY;
  if (hazir) c.getContext('2d').drawImage(hazir, 0, 0); else if (Y?.S) { if (!ISTEK.has(ad)) ISTEK.set(ad, []); ISTEK.get(ad).push(c); }
  return c;
}
const yuz = (p, sinif = '') => { const k = Y.g.kisiler[p].kilik; return k === null ? e('span', { sinif: `ka-sim ${sinif}` }) : simge(`y:${k}:${p}`, `ka-portre ${sinif}`); };

// ---------------------------------------------------------------- kurulum
function kur(kok, g, api) {
  const tuval = e('canvas', { sinif: 'ka-tuval', 'aria-label': 'Oyun sahnesi' });
  Y = { kok, g, api, tuval, S: null, kuyruk: [], aktif: null, parcalar: [], arena: null, kam: null, gez: null, sk: [], istek: 0, son: performance.now(), an: 0, sarsinti: 0, odak: -1, panelIz: '', secili: null, mek: null, kilik: null, atilan: null, kupaYeri: g.kupaYeri,
    v: g.kisiler.map((k) => ({ yer: k.yer, x: 0, y: 0, z: 0, aci: 0.3, hareket: 0, o: 1, sars: 0, sevin: 0, eg: 0, surulen: false, kuruldu: false })), hud: g.kisiler.map((k) => ({ can: k.can, altin: k.altin, kupa: k.kupa, kalkan: k.kalkan, zehir: k.zehir })) };
  Y.ust = e('div', { sinif: 'ka-ust' }); Y.tur = e('div', { sinif: 'ka-tur' }); Y.bilgi = e('div', { sinif: 'ka-kutu', role: 'status', hidden: true, tikla: () => bilgiKapat() }); Y.adlar = e('div', { sinif: 'ka-adlar', 'aria-hidden': 'true' }); Y.serit = e('div', { sinif: 'ka-serit', role: 'status' }); Y.panel = e('div', { sinif: 'ka-panel' });
  Y.oyunUst = e('div', { sinif: 'ka-oyun-ust', hidden: true }); Y.cubuk = e('div', { sinif: 'ka-cubuk', hidden: true }, e('i')); Y.at = e('button', { type: 'button', sinif: 'ka-at', hidden: true, metin: 'AT' });
  Y.haritaD = e('button', { type: 'button', sinif: 'ka-yuvarlak', tikla: () => gezBasla(butunAda()), metin: 'Harita' });
  Y.sifirlaD = e('button', { type: 'button', sinif: 'ka-yuvarlak ka-sifirla', hidden: true, 'aria-label': 'Kamerayı sıfırla', title: 'Kamerayı sıfırla', tikla: () => kameraSifirla() }, e('i'));
  Y.bas = e('div', { sinif: 'ka-bas' }, Y.ust, e('div', { sinif: 'ka-satir' }, Y.tur, e('div', { sinif: 'ka-kamera' }, Y.haritaD, Y.sifirlaD)), Y.bilgi);
  Y.sayac = e('div', { sinif: 'ka-sayac' });
  Y.etiket = g.kisiler.map((k, p) => e('span', { sinif: 'ka-ad' + (p === api.ben ? ' ben' : ''), metin: p === api.ben ? 'Sen' : api.adlar[p] }));
  Y.etiket.forEach((x, p) => { x.style.borderColor = RENKLER[p]; });
  Y.adlar.append(...Y.etiket);
  Y.hayaletEt = e('span', { sinif: 'ka-ad ka-hayalet', hidden: true });
  Y.adlar.append(Y.hayaletEt);
  Y.hy = g.hayalet ? { yer: g.hayalet.yer, sandik: g.hayalet.sandik, x: M.KARE_YER[g.hayalet.yer][0], y: M.KARE_YER[g.hayalet.yer][1], z: M.KARE_YER[g.hayalet.yer][2], aci: 0.3, o: 1 } : null;
  Y.alan = e('div', { sinif: 'ka-alan' }, tuval, Y.adlar, Y.sayac, Y.serit, Y.oyunUst, Y.cubuk, Y.panel, Y.bas, Y.at);
  kok.replaceChildren(Y.alan);
  Y.S = ciziciKur(tuval);
  if (!Y.S) Y.alan.classList.add('ka-duz');
  girdiKur();
  // Ekran kapanıp açılınca döngü yeniden kurulur.
  Y.gorundu = () => { if (document.hidden || !Y) return; cancelAnimationFrame(Y.istek); Y.istek = 0; dongu(); };
  document.addEventListener('visibilitychange', Y.gorundu);
  dongu();
}
function dongu() { if (Y && !Y.istek) Y.istek = requestAnimationFrame(kare); }

// ---------------------------------------------------------------- dokunma ve tuşlar
const ATISLI = ['savas', 'ucak'];
function girdiKur() {
  const { alan, at, cubuk } = Y, y = Y, R = 44, parmaklar = new Map();
  let parmak = null, bx = 0, by = 0, gezdi = false;
  const g = () => (y.arena && y.arena.basladi && !y.arena.bitisAn ? y.arena : null);
  const birak = () => { parmak = null; cubuk.hidden = true; if (y.arena) { y.arena.girdi.x = 0; y.arena.girdi.z = 0; } };
  const yer = (o) => { const k = alan.getBoundingClientRect(); return [o.clientX - k.left, o.clientY - k.top]; };
  const gezilir = () => !y.arena && y.S && y.g.mod !== 'mini' && TAHTADA.includes(y.g.asama);
  // Ekrandaki parmakların ortası ve aralığı (ilk iki parmak)
  const orta = () => { const [a, b = a] = [...parmaklar.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, r: Math.hypot(a[0] - b[0], a[1] - b[1]) }; };
  alan.addEventListener('pointerdown', (o) => {
    if (o.target.closest('button, .ka-panel, .ka-kutu')) return;
    const a = y.arena, [x, yy] = yer(o);
    if (!a) { if (gezilir()) { if (!parmaklar.size) gezdi = false; parmaklar.set(o.pointerId, [x, yy]); if (parmaklar.size > 1) gezdi = true; alan.setPointerCapture?.(o.pointerId); } return; }
    o.preventDefault();
    const tur = a.m.kontrol, en = alan.clientWidth;
    if (tur === 'cubuk' || ATISLI.includes(tur)) {
      if (parmak !== null) return;
      parmak = o.pointerId; bx = x; by = yy;
      alan.setPointerCapture?.(o.pointerId);
      cubuk.hidden = false; cubuk.style.left = x + 'px'; cubuk.style.top = yy + 'px'; cubuk.firstChild.style.transform = '';
    } else if (g()) {
      if (tur === 'dokun') a.girdi.dokun = true;
      if (tur === 'yan') a.girdi.yan = x < en / 2 ? -1 : 1;
      if (tur === 'sutun') a.girdi.sutun = Math.min(2, Math.floor((x / en) * 3));
    }
  });
  alan.addEventListener('pointermove', (o) => {
    const [x, yy] = yer(o), once = parmaklar.get(o.pointerId);
    if (once && gezilir()) {
      const dx = x - once[0], dy = yy - once[1];
      if (!gezdi && Math.hypot(dx, dy) < 10) return;
      gezdi = true;
      const a = orta();
      parmaklar.set(o.pointerId, [x, yy]);
      const b = orta();
      gezdir(a, b, a.r > 20 && b.r > 20 ? a.r / b.r : 1);
      return;
    }
    if (o.pointerId !== parmak || !y.arena) return;
    let dx = x - bx, dy = yy - by;
    const b = Math.hypot(dx, dy);
    if (b > R) { dx *= R / b; dy *= R / b; }
    cubuk.firstChild.style.transform = `translate(${dx}px, ${dy}px)`;
    y.arena.girdi.x = b < 6 ? 0 : dx / R; y.arena.girdi.z = b < 6 ? 0 : dy / R;
  });
  for (const ad of ['pointerup', 'pointercancel']) alan.addEventListener(ad, (o) => {
    if (o.pointerId === parmak) birak();
    if (!parmaklar.delete(o.pointerId)) return;
    if (!gezdi && ad === 'pointerup' && gezilir()) kareDokun(...yer(o));
  });
  alan.addEventListener('wheel', (o) => { if (gezilir() && !o.target.closest('.ka-panel')) { o.preventDefault(); const [x, yy] = yer(o); gezdir({ x, y: yy }, { x, y: yy }, o.deltaY > 0 ? 1.12 : 0.89); } }, { passive: false });
  alan.addEventListener('contextmenu', (o) => o.preventDefault());
  at.addEventListener('pointerdown', (o) => { o.preventDefault(); if (y.arena) y.arena.basili = true; });
  for (const ad of ['pointerup', 'pointercancel', 'pointerleave']) at.addEventListener(ad, () => { if (y.arena) y.arena.basili = false; });
  // Bilgisayarda denemek için: oklar / WASD ve boşluk
  const basili = new Set(), YON = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
  y.tus = (o) => {
    const a = y.arena;
    if (!a || o.target.closest?.('input, textarea, dialog')) return;
    const iniyor = o.type === 'keydown';
    if (YON[o.key]) {
      o.preventDefault();
      if (iniyor && !o.repeat && g()) { if (a.m.kontrol === 'yan') a.girdi.yan = YON[o.key][0]; if (a.m.kontrol === 'sutun') a.girdi.sutun = YON[o.key][0] + 1; }
      basili[iniyor ? 'add' : 'delete'](o.key);
      a.girdi.x = 0; a.girdi.z = 0;
      for (const t of basili) { a.girdi.x += YON[t][0]; a.girdi.z += YON[t][1]; }
    }
    if (o.key === ' ') { o.preventDefault(); if (ATISLI.includes(a.m.kontrol)) a.basili = iniyor; else if (iniyor && !o.repeat && g()) a.girdi.dokun = true; }
  };
  addEventListener('keydown', y.tus); addEventListener('keyup', y.tus);
}
// ---- Tahta kamerası: Y.gez doluysa oyuncunun kendi ayarı (x, z: bakılan yer, u: uzaklık), boşsa kendiliğinden takip.
const FOV = 0.8, TAN = Math.tan(FOV / 2), YAKIN = 8.65;
const enUzak = () => Math.max(10.7 / (TAN * kis(Y.S?.oran ?? 0.5, 0.3, 1.2)), 46);      // bütün ada sığar
const egim = (u) => (kis(18.5 + (21.5 * (u - YAKIN)) / (enUzak() - YAKIN), 14, 40) * PI) / 180;  // yaklaştıkça alçalır
function gezKam({ x, z, u }, aci = egim(u)) { const y = M.zeminY(kis(x, -M.ADA_A * 0.86, M.ADA_A * 0.86), kis(z, -M.ADA_B * 0.85, M.ADA_B * 0.85)) + 0.6; return { goz: [x, y + Math.sin(aci) * u, z + Math.cos(aci) * u], hedef: [x, y, z] }; }
function eksen({ goz, hedef }) { // ileri, sağ, yukarı
  const f = hedef.map((q, i) => q - goz[i]), b = Math.hypot(...f), [x, y, z] = f.map((q) => q / b), d = Math.hypot(x, z), r = [-z / d, 0, x / d];
  return [[x, y, z], r, [r[1] * z - r[2] * y, r[2] * x - r[0] * z, r[0] * y - r[1] * x]];
}
function zeminde(sx, sy, k) { // ekran noktasının altındaki yer
  const [f, r, u] = eksen(k), a = ((2 * sx) / Y.tuval.clientWidth - 1) * TAN * Y.S.oran, b = (1 - (2 * sy) / Y.tuval.clientHeight) * TAN, d = [0, 1, 2].map((i) => f[i] + r[i] * a + u[i] * b), t = (0.4 - k.goz[1]) / Math.min(d[1], -0.06);
  return [k.goz[0] + d[0] * t, k.goz[2] + d[2] * t];
}
function izdusum(p, k, [f, r, u]) { const d = p.map((q, i) => q - k.goz[i]), ic = (m) => d[0] * m[0] + d[1] * m[1] + d[2] * m[2], w = Math.max(0.1, ic(f)); return [(ic(r) / (w * TAN * Y.S.oran) + 1) * 0.5 * Y.tuval.clientWidth, (1 - ic(u) / (w * TAN)) * 0.5 * Y.tuval.clientHeight]; }
// Bütün ada, üst şeritle pano arasındaki boşluğun ortasında
// Tam ekranda sahne başlığın altına da uzanır; üst bilginin ne kadar indiği.
const ustBos = () => Math.max(0, Y.bas.offsetTop - 6);
function butunAda() { const u = enUzak(), orta = (ustBos() + Y.ust.offsetHeight + Y.tuval.clientHeight - (Y.panelBoy ?? 0)) / 2; return { x: 0, u, z: kis(0.6 - zeminde(Y.tuval.clientWidth / 2, orta, gezKam({ x: 0, z: 0, u }))[1], 0, 20) }; }
function gezBasla(gez) { Y.gez = gez; Y.sifirlaD.hidden = false; }
function kameraSifirla() { Y.gez = null; Y.sifirlaD.hidden = true; }
// Kaydırma ve yakınlaştırma: a noktasının altındaki yer b noktasına gelir.
function gezdir(a, b, k = 1) {
  if (!Y.gez) { const { goz, hedef } = Y.kam; gezBasla({ x: hedef[0], z: hedef[2], u: Math.hypot(...goz.map((q, i) => q - hedef[i])) }); }
  const g = Y.gez, [x, z] = zeminde(a.x, a.y, gezKam(g));
  g.u = kis(g.u * k, 4.2, enUzak());
  const [x2, z2] = zeminde(b.x, b.y, gezKam(g));
  g.x = kis(g.x + kis(x - x2, -g.u, g.u), -M.ADA_A * 0.92, M.ADA_A * 0.92); g.z = kis(g.z + kis(z - z2, -g.u, g.u), -M.ADA_B * 0.94, M.ADA_B * 0.96);
}
// Seçim sırasında bütün seçenekler üst şeritle pano arasına sığsın.
function sigdir(l, iz) {
  const w = Y.tuval.clientWidth, h = Y.tuval.clientHeight, ust = ustBos() + Y.ust.offsetHeight + 62, alt = h - (Y.panelBoy ?? 0) - 30, anahtar = [iz, w, h, ust, alt].join();
  if (Y.sig?.anahtar === anahtar) return Y.sig.k;
  let k = null, x = l.reduce((a, p) => a + p[0], 0) / l.length, z = l.reduce((a, p) => a + p[2], 0) / l.length;
  for (let u = YAKIN; u <= enUzak(); u += 0.8) {
    let sigdi = false;
    for (let i = 0; i < 5; i++) {
      k = gezKam({ x, z, u }, Math.max(egim(u), 0.52));
      const s = eksen(k), n = l.map((p) => izdusum(p, k, s)), sx = n.map((q) => q[0]), sy = n.map((q) => q[1]), [a, b, c, d] = [Math.min(...sx), Math.max(...sx), Math.min(...sy), Math.max(...sy)];
      sigdi = a > 34 && b < w - 34 && c > ust && d < alt;
      if (sigdi && i > 2) break;
      const p = zeminde((a + b) / 2, (c + d) / 2, k), q = zeminde(w / 2, (ust + alt) / 2, k);
      x += kis(p[0] - q[0], -4, 4); z += kis(p[1] - q[1], -4, 4);
    }
    if (sigdi) break;
  }
  Y.sig = { anahtar, k };
  return k;
}
// Seçilecek yerler: kavşakta yolların başı, kapan ya da bariyer kurarken uygun kareler
function secimYerleri() {
  const { g } = Y, sec = secilebilir();
  if (sec?.length) { // kapan: yakın kareler iri görünsün, uzaktakilere kaydırarak gidilir
    const ben = M.KARE_YER[g.kisiler[g.kim].yer];
    return [[ben, ...sec.map((i) => M.KARE_YER[i]).filter((p) => g.asama !== 'karar' || Math.hypot(p[0] - ben[0], p[2] - ben[2]) < 6.2)], `s${g.adim}`];
  }
  if (g.asama !== 'yon' || mesgul() || g.kim < 0) return null;
  const y = M.KARE_YER[g.kisiler[g.kim].yer];
  return [[y, [y[0], y[1] + 1.5, y[2]], ...yollar(g).flatMap((q) => q.ilk3.slice(0, 2).map((i) => M.KARE_YER[i]))], `y${g.adim}`];
}
const uzakta = () => Math.hypot(...Y.kam.goz.map((q, i) => q - Y.kam.hedef[i])) > 19;
// Haritada kare seçiliyorsa seçilebilecek kareler
function secilebilir() {
  const { g, api } = Y;
  if (mesgul() || g.kim !== api.ben || gonderildi()) return null;
  if (g.asama === 'karar' && Y.secili?.adim === g.adim && g.esyalarim[Y.secili.i] === 'tuzak') return SONRA.flatMap((_, i) => (kurulabilir(g, api.ben, i) ? [i] : []));
  if (g.asama === 'mekanizma' && Y.mek?.adim === g.adim && Y.mek.ne === 'bariyer') return ARAYOL.map((x) => x.ilk).filter((i) => !g.bariyer.some((b) => b.yer === i));
  return null;
}
const secilen = () => (Y.g.asama === 'mekanizma' ? Y.mek : Y.secili)?.yer ?? null;
// Kavşaktan çıkan yollar, soldan sağa (kamera hep kuzeye bakar: x ekranın sağıdır)
const yollar = (g) => { const { yer } = g.kisiler[g.kim]; return [...SONRA[yer]].sort((a, b) => M.KARE_YER[a][0] - M.KARE_YER[b][0]).map((i) => { const ilk3 = [i]; while (ilk3.length < 3) ilk3.push(acikYollar(ilk3.at(-1), g.bariyer)[0]); return { i, ilk3, ad: ARAYOL.find((x) => x.ilk === i)?.ad ?? 'Kıyı yolu', acik: acikYollar(yer, g.bariyer).includes(i) }; }); };
function kareDokun(x, y) { // kavşakta yola, kapan kurarken kareye, başka zaman bilgi için dokunma
  const { g, api, S } = Y, uzak = (i) => { const [a, b, on] = S.ekrana(...M.KARE_YER[i]); return on ? Math.hypot(a - x, b - y) : 1e6; };
  const secenek = secilebilir();
  if (secenek) {
    const l = secenek.map((i) => [i, uzak(i)]).sort((a, b) => a[1] - b[1])[0];
    if (l && l[1] < 42) { (g.asama === 'mekanizma' ? Y.mek : Y.secili).yer = l[0]; cal('hop', { guc: 0.6 }); yenile(); return; }
  }
  if (g.asama === 'yon' && g.kim === api.ben && !mesgul() && !gonderildi()) {
    const l = yollar(g).filter((q) => q.acik).map((q) => [q.i, Math.min(uzak(q.i), uzak(q.ilk3[1]))]).sort((a, b) => a[1] - b[1]);
    if (l[0][1] < (uzakta() ? 28 : 50)) { yolla({ tip: 'yon', yer: l[0][0] }); return; }
  }
  const en = M.KARE_YER.map((_, i) => [i, uzak(i)]).sort((a, b) => a[1] - b[1])[0];
  if (en[1] > (uzakta() ? 26 : 48)) { bilgiKapat(); return; }
  const i = en[0], [bas, ...son] = KARELER[g.kareler[i]].split(': '), t = g.tuzaklar.find((q) => q.yer === i);
  bilgiAc(simge(`k:${g.kareler[i]}`), bas, [son.join(': ') || (i ? '' : 'Bayılan burada ayılır'), i === Y.kupaYeri ? `Kupa burada: ${KUPA_FIYAT} altın` : '', t ? `Kapan kurulu: ${ad(t.kim)}` : '', SONRA[i].length > 1 ? 'Yol ayrımı' : '', g.bariyer.some((b) => b.yer === i) ? 'Yol kapalı' : ''].filter(Boolean).join(' · '));
}
function bilgiAc(resim, baslik, ...satir) {
  Y.bilgi.replaceChildren(resim, e('div', {}, e('b', { metin: baslik }), ...satir.filter(Boolean).map((m) => e('small', { metin: m })))); Y.bilgi.hidden = false; Y.bilgiKim = null;
  clearTimeout(Y.bilgiSaat); Y.bilgiSaat = setTimeout(() => Y && bilgiKapat(), 5500);
}
function bilgiKapat() { Y.bilgi.hidden = true; Y.bilgiKim = null; }
function kisiBilgi(p) {
  const k = Y.g.kisiler[p];
  if (k.kilik === null) return;
  if (Y.bilgiKim === p) { bilgiKapat(); return; }
  bilgiAc(yuz(p), `${ad(p)} · ${KILIKLAR[k.kilik]}`, `${YETENEK[k.kilik][0]}: ${YETENEK[k.kilik][1]}`, Y.g.mod === 'mini' ? '' : `Can ${Y.hud[p].can}/${CAN} · ${k.esyaSayisi} eşya · ${k.birinci} mini birincilik${Y.hud[p].zehir ? ' · arılar peşinde' : ''}`, k.gorev ? `Görevi: ${GOREVLER[k.gorev.id].ad} (${Math.min(k.gorev.say, GOREVLER[k.gorev.id].n)}/${GOREVLER[k.gorev.id].n})` : '');
  Y.bilgiKim = p;
}

// ---------------------------------------------------------------- küçük yardımcılar
const ad = (p) => (p === Y.api.ben ? 'Sen' : Y.api.adlar[p]);
const mesgul = () => !!Y.aktif || Y.kuyruk.length > 0;
const kursuda = () => BEKLEME.includes(Y.g.asama) && !mesgul();
function parca(x, y, z, renk, adet = 10, ek = {}) {
  if (azalt()) adet = Math.ceil(adet / 3);
  const par = ek.par ?? 0.05;
  for (let i = 0; i < adet && Y.parcalar.length < 190; i++) {
    const a = Math.random() * 6.28, h = (ek.hiz ?? 2.4) * (0.4 + Math.random() * 0.8);
    Y.parcalar.push({ x, y, z, vx: Math.cos(a) * h, vy: (ek.yukari ?? 2.8) * (0.5 + Math.random() * 0.8), vz: Math.sin(a) * h, t: 0, omur: (ek.omur ?? 0.5) + Math.random() * 0.45, o: (ek.boy ?? 0.09) * (0.5 + Math.random() * 0.7), renk: Array.isArray(renk[0]) ? renk[i % renk.length] : renk, don: Math.random() * 9, ag: ek.ag ?? M.kivilcimAgi('kumas'), par, agir: ek.agir ?? 9 });
  }
}
const konfeti = (x, y, z, adet = 26) => parca(x, y, z, KONFETI, adet, { ag: M.kupAgi('kumas'), boy: 0.11, yukari: 5, hiz: 2.4, agir: 5, omur: 0.9 });
const yildizla = (x, y, z, adet = 12) => parca(x, y, z, [ALTIN, [1, 1, 1]], adet, { boy: 0.08, hiz: 3, yukari: 3, par: 0.2 });
const toz = (x, y, z, adet = 10) => parca(x, y, z, KUM, adet, { boy: 0.12, hiz: 1.7, yukari: 1.3, agir: 3 });
const altinSac = (x, y, z, adet) => parca(x, y, z, [1, 1, 1], adet, { ag: M.paraAgi(), boy: 0.9, yukari: 3.6, hiz: 1.8, omur: 0.7 });
function yazi(x, y, z, metin, sinif = '', resim = null) {
  if (!Y.S) return;
  const [a, b, on] = Y.S.ekrana(x, y, z);
  if (!on) return;
  const n = e('b', { sinif: `ka-ucan ${sinif}` }, resim ? simge(resim) : null, metin);
  n.style.left = kis(a, 40, Y.tuval.clientWidth - 40) + 'px'; n.style.top = kis(b, 110, Y.tuval.clientHeight - 60) + 'px';
  Y.adlar.append(n);
  setTimeout(() => n.remove(), 1500);
}
const sars = (guc) => { if (!azalt()) Y.sarsinti = Math.max(Y.sarsinti, guc); };
function serit(buyuk, kucuk = '', sinif = '', ms = 1900, resim = null) {
  Y.serit.replaceChildren(e('div', { sinif: `ka-afis ${sinif}` }, resim, e('div', {}, e('strong', { metin: buyuk }), kucuk ? e('span', { metin: kucuk }) : null)));
  clearTimeout(Y.seritSaat);
  Y.seritSaat = setTimeout(() => Y?.serit.replaceChildren(), ms);
}
// İki nokta arasında gergin ip
function ip(a, b, kalin = 0.035, renk = [0.95, 0.9, 0.78]) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], yatay = Math.hypot(dx, dz), boy = Math.hypot(yatay, dy); if (boy > 0.05) Y.S.koy(M.kupAgi('kumas'), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, { ox: kalin, oy: kalin, oz: boy, aci: Math.atan2(dx, dz), egX: -Math.atan2(dy, yatay), renk }); }
function marti(x, y, z, aci, o, faz) { const k = Math.sin(Y.an * 7 + faz) * 0.5; Y.S.koy(M.topAgi('kumas'), x, y, z, { aci, ox: 0.09 * o, oy: 0.08 * o, oz: 0.24 * o, renk: [1, 1, 1] }); for (const s of [-1, 1]) Y.S.koy(M.kupAgi('kumas'), x + Math.cos(aci) * s * 0.26 * o, y + k * 0.12 * o, z - Math.sin(aci) * s * 0.26 * o, { aci, egZ: s * k * 0.7, ox: 0.5 * o, oy: 0.03 * o, oz: 0.17 * o, renk: [0.96, 0.97, 1] }); }

// Karede birden çok kişi varsa yan yana dizilirler.
function yerBul(p) {
  const v = Y.v[p], [x, y, z] = M.KARE_YER[v.yer], l = Y.v.flatMap((q, i) => (q.yer === v.yer && !Y.g.kisiler[i].cikti ? [i] : []));
  if (l.length < 2) return [x, y, z];
  const a = (l.indexOf(p) / l.length) * PI * 2 + 0.5, r = l.length > 3 ? 0.46 : 0.34;
  return [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
}

// Mini oyun sahneleri de karakterleri bununla çizer.
function karakter(p, x, y, z, s = {}, kilik = Y.g.kisiler[p].kilik) {
  if (kilik === null || kilik === undefined) return;
  M.savasciCiz(Y.S, kilik, RENK3[p], { x, y, z, aci: s.aci ?? 0, egX: s.egX ?? 0, egZ: s.egZ ?? 0, o: s.o ?? 1, h: s.hareket ?? 0, faz: Y.an * 9.5 + p * 2, an: Y.an, kay: p, sevin: s.sevin, at: s.at, otur: s.otur, havada: s.havada, silahsiz: s.silahsiz, par: s.par });
}

// ---------------------------------------------------------------- olaylar: her biri { odak, kare(t) } döndürür; t 0-1
const canEkle = (p, m) => { const h = Y.hud[p]; h.can = kis(h.can + m, 0, CAN); }, altinEkle = (p, m) => { const h = Y.hud[p]; h.altin = Math.max(0, h.altin + m); };
const patla = (x, y, z) => { cal('patlama'); sars(0.5); parca(x, y, z, ALEV, 24, { par: 0.3, hiz: 4, yukari: 4.5, boy: 0.16 }); parca(x, y, z, [[0.95, 0.95, 0.97], [0.7, 0.72, 0.76]], 18, { hiz: 3, yukari: 3, boy: 0.24, agir: 1 }); };
const kalpler = (v, renk = [1, 0.35, 0.45]) => parca(v.x, v.y + 0.3, v.z, renk, 14, { boy: 0.08, agir: -1.5, yukari: 1.2, hiz: 0.8 });
const OLAY = {
  tur(o) {
    const dev = o.tur % DEV_ARALIK === 0;
    if (o.final) serit('Büyük final!', `Son ${FINAL} tur: altınlar iki kat`, 'ka-sicak', 2200); else serit(o.son ? 'Son tur!' : `${o.tur}. tur`, o.son ? 'Her şey hâlâ değişebilir' : dev ? 'Bu turun sonunda Dev Ahtapot geliyor' : `${Y.g.turSayisi} turun ${o.tur}. turu`, o.son || dev ? 'ka-sicak' : '');
    ses('davul', o.son ? 'duduk' : 'sira'); return { odak: 'ada' };
  },
  zar(o) {
    cal('zar'); let gosterildi = false; const v = Y.v[o.p], n = o.zar.length, kon = o.zar.map((_, i) => { const x = v.x + (i - (n - 1) / 2) * 0.68, z = v.z + 1.05 + (i % 2) * 0.16; return [x, Math.max(M.zeminY(x, z), v.y - 0.1) + 0.27, z]; });
    return { odak: o.p, kare(t) {
      v.aci = aciAra(v.aci, 0, 0.15); v.at = t < 0.3 ? t / 0.3 : 0;
      o.zar.forEach((s, i) => {
        const u = kis((t - 0.08 - i * 0.03) / 0.5), k = (1 - u) ** 1.6 * 11, [a, b] = M.ZAR_EGIM[s], [x, y, z] = kon[i], sek = Math.abs(Math.cos(u * PI * 2.5)) * (1 - u) ** 1.4 * 1.5;
        if (u > 0) Y.S.koy(M.zarAgi(), ara(v.x + 0.2, x, u), y + sek, ara(v.z + 0.2, z, u), { o: 0.52 * (t > 0.94 ? (1 - t) / 0.06 : 1), aci: 0.3 + i * 0.5 + k * 0.7, egX: a + k * 1.3, egZ: b + k });
      });
      if (t > 0.62 && !gosterildi) { gosterildi = true; cal('damga', { guc: 0.5 }); yazi(v.x, v.y + 1.8, v.z, String(o.zar.reduce((a, b) => a + b, 0)), 'ka-zar-sayi'); if (o.p === Y.api.ben) Y.api.titret(35); }
    }, son() { v.at = 0; } };
  },
  yuru(o) {
    const v = Y.v[o.p], bas = [v.x, v.y, v.z], n = o.yol.length, sure = olaySuresi(o), sonra = Y.kuyruk.reduce((a, q) => a + (q.ad === 'yuru' && q.p === o.p ? q.yol.length : 0), Y.g.kim === o.p ? Y.g.kalan : 0); let adim = -1;
    v.surulen = true;
    return { odak: o.p, kare(t) {
      const u = Math.min(n - 0.0001, (t * sure) / ADIM_MS), i = Math.floor(u), f = u - i, a = i ? M.KARE_YER[o.yol[i - 1]] : bas, b = M.KARE_YER[o.yol[i]], bitis = t * sure > n * ADIM_MS, s = yumusat(f);
      v.x = ara(a[0], b[0], s); v.z = ara(a[2], b[2], s); v.y = ara(a[1], b[1], s) + (bitis ? 0 : Math.sin(f * PI) * 0.34);
      v.aci = aciAra(v.aci, Math.atan2(b[0] - a[0], b[2] - a[2]), 0.25); v.hareket = ara(v.hareket, bitis ? 0 : 1, 0.25);
      if (i !== adim) { cal('adim', { guc: 0.8 }); if (o.p === Y.api.ben) Y.api.titret(8); if (adim >= 0) toz(v.x, v.y, v.z, 3); adim = i; }
      const kalan = Math.max(0, n - i - 1) + sonra;
      Y.kalanAdim = kalan ? [o.p, kalan] : null;
    }, son() { v.yer = o.yol[n - 1]; v.surulen = false; v.hareket = 0; Y.kalanAdim = null; cal('konma', { guc: 0.6 }); } };
  },
  kupa(o) {
    const v = Y.v[o.p]; v.sevin = 1; altinEkle(o.p, -KUPA_FIYAT); Y.hud[o.p].kupa++; Y.kupaGizli = true;
    serit(o.p === Y.api.ben ? 'Kupa senin!' : `${ad(o.p)} kupa aldı!`, `${o.toplam}. kupa`, 'ka-altin', 2600, simge('kupa')); cal('zafer', { guc: 0.8 }); if (o.p === Y.api.ben) Y.api.titret([40, 40, 40, 40, 120]);
    konfeti(v.x, v.y + 1.5, v.z, 44); hudCiz();
    return { odak: o.p, yakin: 0.72, kare(t) { const b = yumusat(kis(t * 3)); Y.S.koy(M.kupaAgi(), v.x, v.y + 1.3 + b * 0.35, v.z, { o: 1.2 * yumusat(kis(t * 4)) * (t > 0.92 ? (1 - t) / 0.08 : 1), aci: t * 10 }); if (Math.random() < 0.2) konfeti(v.x, v.y + 2.2, v.z, 1); }, son() { v.sevin = 0; } };
  },
  kupaYeni(o) {
    Y.kupaGizli = true; let indi = false; const [x, y, z] = M.KARE_YER[o.yer];
    return { odak: ['kare', o.yer], kare(t) { const u = kis(t / 0.5), h = y + (1 - u * u) * 7 + 0.44; Y.S.koy(M.kaideAgi(), x, y, z); Y.S.koy(M.kupaAgi(), x, h, z, { aci: t * 7 }); if (u >= 1 && !indi) { indi = true; cal('damga'); yildizla(x, y + 0.6, z, 22); yazi(x, y + 1.7, z, 'Kupa burada!', 'ka-iyi'); } }, son() { Y.kupaYeri = o.yer; Y.kupaGizli = false; } };
  },
  kare(o) {
    const v = Y.v[o.p], altin = o.tur === 'altin'; if (altin) { altinEkle(o.p, o.miktar); cal('para'); altinSac(v.x, v.y + 0.7, v.z, 9); } else { canEkle(o.p, o.miktar); ses('iksir', 'dogru', { guc: 0.7 }); kalpler(v); }
    yazi(v.x, v.y + 1.7, v.z, `+${o.miktar}`, 'ka-iyi', altin ? 'altin' : 'can'); hudCiz();
    return { odak: o.p };
  },
  gorev(o) {
    const v = Y.v[o.p], benim = o.p === Y.api.ben;
    v.sevin = 1; altinEkle(o.p, o.odul); hudCiz(); ses('dogru', 'puan'); altinSac(v.x, v.y + 0.9, v.z, 12); yildizla(v.x, v.y + 1.2, v.z, 14);
    if (benim) { serit('Görev tamam!', `${GOREVLER[o.id].ad}: +${o.odul} altın`, 'ka-altin', 1700, simge('altin')); Y.api.titret([20, 30, 20]); } else yazi(v.x, v.y + 1.8, v.z, `Görev +${o.odul}`, 'ka-iyi', 'altin');
    return { odak: o.p, son() { v.sevin = 0; } };
  },
  hayalet(o) {
    const h = Y.hy, sure = olaySuresi(o), n = o.yol.length; let dedi = false;
    if (!h) return {};
    const bas = [h.x, h.y, h.z];
    ses('ruzgar', 'gicirti', { guc: 0.7 });
    return { odak: ['kare', h.yer], kare(t) {
      const u = Math.min(n - 0.0001, (t * sure) / 210), i = Math.floor(u), f = yumusat(u - i), a = i ? M.KARE_YER[o.yol[i - 1]] : bas, b = M.KARE_YER[o.yol[i]];
      h.x = ara(a[0], b[0], f); h.y = ara(a[1], b[1], f); h.z = ara(a[2], b[2], f);
      if (t * sure < n * 210) h.aci = aciAra(h.aci, Math.atan2(b[0] - a[0], b[2] - a[2]), 0.2);
      Y.odak = ['kare', o.yol[i]];
      if (Math.random() < 0.3) parca(h.x, h.y + 0.5, h.z, HAYALET, 1, { boy: 0.09, agir: -1, yukari: 0.6, hiz: 0.4, par: 0.6 });
      if (t * sure > n * 210 && !dedi) {
        dedi = true; h.sandik = o.sandik;
        for (const [p, m] of o.calinan) { const v = Y.v[p]; altinEkle(p, -m); yazi(v.x, v.y + 1.8, v.z, `−${m}`, 'ka-kotu', 'altin'); altinSac(v.x, v.y + 0.8, v.z, 6); if (p === Y.api.ben) Y.api.titret([40, 40, 40]); }
        if (o.calinan.length) { serit('Hayalet Kaptan soydu!', o.calinan.map(([p, m]) => `${ad(p)} −${m}`).join(' · '), 'ka-sicak', 1500); cal('para'); hudCiz(); }
      }
    }, son() { h.yer = o.yol[n - 1]; } };
  },
  hayaletYendi(o) {
    const h = Y.hy, v = Y.v[o.p], yeni = M.KARE_YER[o.yer]; let gitti = false;
    v.sevin = 1; altinEkle(o.p, o.miktar); hudCiz(); cal('zafer', { guc: 0.7 }); sars(0.2);
    serit(o.p === Y.api.ben ? 'Sandığı kaptın!' : `${ad(o.p)} sandığı kaptı!`, `Hayalet Kaptan'dan +${o.miktar} altın`, 'ka-altin', 2000, simge('k:esya'));
    altinSac(v.x, v.y + 1, v.z, 22); if (o.p === Y.api.ben) Y.api.titret([30, 30, 30, 30, 80]);
    return { odak: o.p, yakin: 0.8, kare(t) {
      if (!h) return;
      h.o = Math.max(0, 1 - t * 2); h.y += 0.012; h.aci += 0.4;
      if (t > 0.5 && !gitti) { gitti = true; parca(h.x, h.y + 0.6, h.z, HAYALET, 24, { par: 0.6, agir: -1.5, hiz: 1.6, boy: 0.1 }); }
    }, son() { v.sevin = 0; if (h) Object.assign(h, { yer: o.yer, x: yeni[0], y: yeni[1], z: yeni[2], o: 1, sandik: 4 }); } };
  },
  yenile(o) { const v = Y.v[o.p]; canEkle(o.p, o.miktar); hudCiz(); kalpler(v, YESIL); cal('kalk', { guc: 0.5 }); yazi(v.x, v.y + 1.7, v.z, `+${o.miktar} can`, 'ka-iyi'); return { odak: o.p }; },
  alis(o) { const v = Y.v[o.p]; altinEkle(o.p, -o.fiyat); hudCiz(); cal('kasa', { guc: 0.7 }); altinSac(v.x, v.y + 0.8, v.z, 6); yazi(v.x, v.y + 1.7, v.z, `−${o.fiyat}`, 'ka-kotu', 'altin'); return { odak: o.p }; },
  mekanizma(o) {
    const v = Y.v[o.p], baslik = { top: 'Kıyı topu!', bariyer: 'Yol kapandı!', yengec: 'Kapanlar kuruldu!' }[o.ne], { S } = Y, kare = M.KARE_YER[o.yer ?? o.yerler?.[0] ?? v.yer];
    serit(baslik, o.ne === 'top' ? `${ad(o.p)} → ${ad(o.hedef)}` : o.ne === 'bariyer' ? `${ad(o.p)}: ${ARAYOL.find((x) => x.ilk === o.yer)?.ad} 2 tur kapalı` : `${ad(o.p)}: haritaya ${o.yerler.length} kapan`, 'ka-sicak', 1900, simge(`m:${o.ne}`)); cal('kilit');
    let oldu = 0; const adimla = (n, f) => { if (oldu < n) { oldu = n; f(); } }, topu = [...TOPLAR].sort((a, b) => Math.hypot(a[0] - kare[0], a[2] - kare[2]) - Math.hypot(b[0] - kare[0], b[2] - kare[2]))[0];
    const F = {
      top(t) {
        Y.topAci = [TOPLAR.indexOf(topu), Math.atan2(kare[0] - topu[0], kare[2] - topu[2])];
        const u = kis((t - 0.42) / 0.4), x = ara(topu[0], kare[0], u), y = ara(topu[1] + 0.7, kare[1] + 0.3, u) + Math.sin(u * PI) * 3, z = ara(topu[2], kare[2], u);
        Y.atilan = [x, Math.max(0, y - 1), z];
        if (u > 0) adimla(1, () => { cal('top'); sars(0.3); parca(topu[0], topu[1] + 0.8, topu[2], [[1, 1, 1], [0.8, 0.82, 0.86]], 18, { boy: 0.2, agir: 0.5, yukari: 1.6 }); });
        if (u > 0 && u < 1) S.koy(M.alevTopuAgi(), x, y, z, { o: 1.4, aci: t * 9, egX: t * 7 });
        if (u >= 1) adimla(2, () => patla(kare[0], kare[1] + 0.4, kare[2]));
      },
      bariyer(t) { const u = kis((t - 0.42) / 0.25); if (t > 0.38) bariyerCiz(o.yer, (1 - u * u) * 4); if (u >= 1) adimla(1, () => { cal('damga'); sars(0.25); const [x, y, z] = bariyerYeri(o.yer); toz(x, y, z, 18); }); },
      yengec(t) { o.yerler.forEach((i, n) => { const u = kis((t - 0.36 - n * 0.1) / 0.32), [x, y, z] = M.KARE_YER[i]; if (u > 0) S.koy(M.tuzakAgi(), x, y + 0.03 + Math.abs(Math.cos(u * PI * 1.5)) * (1 - u) * 5, z, { o: ara(4.5, 2.6, u), aci: u * 6, renk: RENK3[o.p] }); if (u >= 1) adimla(n + 1, () => { cal('konma'); toz(x, y + 0.1, z, 8); }); }); },
    };
    return { odak: o.p, sonOdak: o.ne === 'top' ? 'atilan' : o.ne === 'yengec' ? 'ada' : ['kare', o.yer], kare(t) { v.at = t < 0.25 ? t * 4 : 0; Y.kol = [v.yer, Math.sin(kis(t / 0.3) * PI) * 0.5]; F[o.ne](t); }, son() { v.at = 0; Y.kol = null; Y.topAci = null; Y.atilan = null; } };
  },
  bariyerAc(o) { cal('gicirti'); let dedi = false; const [x, y, z] = bariyerYeri(o.yerler[0]); return { odak: ['kare', o.yerler[0]], kare(t) { for (const i of o.yerler) bariyerCiz(i, t * t * 3, 1 - t * 0.6); if (t > 0.3 && !dedi) { dedi = true; yazi(x, y + 1.4, z, 'Yol açıldı', 'ka-iyi'); } } }; },
  bahis(o) { serit('Düello!', `${ad(o.p)} ile ${ad(o.q)}: sıradaki mini oyuna ${BAHIS} altın`, 'ka-sicak', 1900, simge('k:bahis')); ses('kilic', 'zil'); const v = Y.v[o.p]; return { odak: o.p, sonOdak: o.q, kare(t) { v.at = kis(t * 2.5) % 1; }, son() { v.at = 0; } }; },
  hasar(o) {
    const v = Y.v[o.p];
    if (o.kalkan) { cal('hop'); Y.hud[o.p].kalkan = false; yazi(v.x, v.y + 1.7, v.z, 'Simit kurtardı!', 'ka-iyi'); yildizla(v.x, v.y + 0.7, v.z, 14); return { odak: o.p, kare(t) { Y.S.koy(M.kalkanAgi(), v.x, v.y + 0.7 + t * 1.4, v.z + 0.2, { o: 0.9 * (1 - t * t), aci: t * 9 }); } }; }
    canEkle(o.p, -o.miktar); altinEkle(o.p, -(o.altin ?? 0)); if (o.kimden >= 0) altinEkle(o.kimden, o.altin ?? 0);
    v.sars = 1; if (!o.zehir) sars(0.1 + o.miktar * 0.015); if (o.tuzak) cal('kilit'); else if (o.zehir) ses('ari', 'yanlis', { guc: 0.7 }); else if (o.ada === 'dalga') ses('suSicra', 'su'); else if (o.ada === 'marti') ses('marti', 'yumruk'); else cal('yumruk'); if (o.p === Y.api.ben) Y.api.titret([70, 30, 90]);
    yazi(v.x, v.y + 1.7, v.z, `−${o.miktar}`, 'ka-kotu'); if (o.ada === 'dalga') parca(v.x, v.y + 0.5, v.z, KOPUK, 20, { boy: 0.14, yukari: 4 }); else if (!o.zehir) parca(v.x, v.y + 0.9, v.z, [ALTIN, MERCAN, [1, 1, 1]], 14, { hiz: 3.2, boy: 0.1 });
    if (o.altin) { altinSac(v.x, v.y + 0.8, v.z, Math.min(8, o.altin)); cal('para', { gec: 200, guc: 0.6 }); }
    hudCiz();
    return { odak: o.p, kare(t) { if (o.zehir) arilar(v, 9, 1 - t * 0.4); if (o.tuzak && t < 0.85) Y.S.koy(M.tuzakAgi(), v.x, v.y + 0.02, v.z, { o: 1.35, aci: 0.5, renk: RENK3[Math.max(0, o.kimden ?? 0)] }); if (o.diken && t < 0.6) Y.S.koy(M.dikenAgi(), v.x, v.y + 0.02, v.z, { o: 1.05 }); } };
  },
  bayil(o) {
    const v = Y.v[o.p]; serit(o.p === Y.api.ben ? 'Bayıldın!' : `${ad(o.p)} bayıldı!`, 'İskelede ayılıyor', 'ka-sicak'); cal('devril', { guc: 0.9 }); let gitti = false;
    return { odak: o.p, kare(t) { if (t < 0.55) { v.eg = -yumusat(kis(t * 4.5)) * 1.5; for (let i = 0; i < 4; i++) { const a = Y.an * 5 + i * 1.57; Y.S.koy(M.topAgi('kumas'), v.x + Math.cos(a) * 0.4, v.y + 0.75, v.z - 0.6 + Math.sin(a) * 0.4, { o: 0.07, renk: ALTIN, par: 0.3 }); } if (t > 0.45) v.o = Math.max(0.001, 1 - (t - 0.45) / 0.1); } else { if (!gitti) { gitti = true; v.yer = 0; [v.x, v.y, v.z] = yerBul(o.p); Y.hud[o.p].can = CAN; Y.hud[o.p].zehir = 0; hudCiz(); cal('isinlan'); toz(v.x, v.y, v.z, 12); } v.eg = 0; v.o = yumusat(kis((t - 0.55) * 3)); } }, son() { v.eg = 0; v.o = 1; } };
  },
  omuz(o) { const a = Y.v[o.p], b = Y.v[o.q]; yazi(b.x, b.y + 1.9, b.z, 'Çarpışma!', 'ka-kotu'); let vurdu = false; return { odak: o.q, yakin: 0.8, kare(t) { a.at = kis(t * 1.8); a.aci = aciAra(a.aci, Math.atan2(b.x - a.x, b.z - a.z), 0.3); b.aci = aciAra(b.aci, Math.atan2(a.x - b.x, a.z - b.z), 0.2); if (t > 0.35 && !vurdu) { vurdu = true; cal('yumruk'); sars(0.15); yildizla((a.x + b.x) / 2, b.y + 0.9, (a.z + b.z) / 2, 18); } }, son() { a.at = 0; } }; },
  kapi(o) {
    const v = Y.v[o.p]; ses('suSicra', 'isinlan'); let gecti = false; v.surulen = true; const sicra = () => parca(v.x, v.y + 0.2, v.z, KOPUK, 24, { boy: 0.12, hiz: 1.8, yukari: 4 });
    return { odak: o.p, kare(t) { v.o = Math.max(0.001, Math.abs(1 - t * 2)); v.aci += 0.4; Y.S.koy(M.girdapAgi(), v.x, v.y + 0.12, v.z, { o: 1.8 * Math.sin(t * PI), egX: -PI / 2, egZ: t * 12, renk: GIRDAP, par: 0.5 }); if (t > 0.5 && !gecti) { gecti = true; sicra(); cal('isinlan'); v.yer = o.yer; [v.x, v.y, v.z] = yerBul(o.p); sicra(); } }, son() { v.o = 1; v.surulen = false; } };
  },
  esyaAl(o) {
    const v = Y.v[o.p], benim = o.p === Y.api.ben, id = benim ? Y.g.esyalarim.at(-1) : null; ses('ev', 'puan'); if (benim) Y.api.titret(30); v.sevin = 1;
    yazi(v.x, v.y + 2, v.z, id ? ESYALAR[id].ad : o.neden === 'hirsiz' ? 'Eşya kaptı!' : 'Eşya buldu!', 'ka-iyi', id ? `e:${id}` : 'canta');
    return { odak: o.p, kare(t) { const b = kis(Math.sin(kis(t * 1.05) * PI) * 2); Y.S.koy(o.neden === 'hirsiz' || o.neden === 'yetenek' ? M.keseAgi() : M.sandikAgi(), v.x + 0.8, v.y + 0.02, v.z + 0.35, { o: b, aci: -0.5 }); }, son() { v.sevin = 0; } };
  },
  sans(o) {
    const v = Y.v[o.p], [m, alt, iyi] = SANS[o.tur], l = Y.g.kisiler.flatMap((k, q) => (q !== o.p && !k.cikti ? [q] : [])); serit(m, `${ad(o.p)}: ${alt}`, iyi ? 'ka-altin' : 'ka-sicak', 1700, simge('k:sans')); cal(iyi ? 'dogru' : 'yanlis', { guc: 0.8 });
    if (o.tur === 'altin6') { altinEkle(o.p, 6); altinSac(v.x, v.y + 0.8, v.z, 12); } if (o.tur === 'eksi4') altinEkle(o.p, -4); if (o.tur === 'tamcan') { canEkle(o.p, CAN); kalpler(v); } if (o.tur === 'herkes') { for (const q of l) { const k = Math.min(2, Y.hud[q].altin); altinEkle(q, -k); altinEkle(o.p, k); } konfeti(v.x, v.y + 1.4, v.z); }
    hudCiz();
    return { odak: o.p, kare(t) { Y.S.koy(M.runAgi(), v.x, v.y + 1.75, v.z, { o: 1.5 * Math.sin(kis(t * 1.05) * PI), aci: t * 7, renk: SORU }); } };
  },
  ada(o) {
    const [a, b] = ADA[o.tur] ?? ['Ada olayı', '']; serit(a, b, o.tur === 'yagmur' || o.tur === 'kutu' ? 'ka-altin' : 'ka-sicak', 2500);
    ses({ yagmur: 'kasa', sarsinti: 'uzakTop', dalga: 'suSicra', marti: 'marti', haydut: 'duduk' }[o.tur], 'can'); if (o.tur === 'sarsinti' || o.tur === 'dalga') Y.api.titret([100, 50, 100, 50, 200]);
    const kalan = siralama({ kisiler: Y.hud.map((h, p) => ({ ...h, cikti: Y.g.kisiler[p].cikti })) });
    if (o.tur === 'yagmur') for (const p of kalan) altinEkle(p, 5);
    if (o.tur === 'haydut') { const m = Math.min(6, Y.hud[kalan[0]].altin); altinEkle(kalan[0], -m); altinEkle(kalan.at(-1), m); }
    setTimeout(() => Y && hudCiz(), 900);
    const A = Y.v[kalan[0]], B = Y.v[kalan.at(-1)];
    return { odak: 'ada', kare(t) {
      const { S } = Y;
      if (o.tur === 'sarsinti') { sars(0.35 * (1 - t)); if (Math.random() < 0.5) toz(...M.KARE_YER[Math.floor(Math.random() * M.KARE_YER.length)], 4); }
      if (o.tur === 'yagmur') for (let i = 0; i < 60; i++) { const y = 12 - ((t * 17 + rast(i) * 12) % 12); S.koy(M.paraAgi(), (rast(i + 50) - 0.5) * 1.7 * M.ADA_A, y, (rast(i + 90) - 0.5) * 1.75 * M.ADA_B, { o: 3.2, aci: t * 9 + i, egX: i + t * 6 }); }
      if (o.tur === 'dalga') { const u = Math.sin(kis(t * 1.1) * PI), r = 1.32 - 0.5 * u; for (let i = 0; i < 84; i++) { const c = (i / 84) * PI * 2, q = 1.2 + rast(i) * 0.6, x = Math.cos(c) * M.ADA_A * r, z = Math.sin(c) * M.ADA_B * r; S.koy(M.topAgi('kumas'), x, 0.1 + u * 0.9, z, { aci: -c, ox: 0.7 * q, oy: (0.3 + u * 1.1) * q, oz: 1.3 * q, renk: [0.08, 0.55, 0.65] }); S.koy(M.topAgi('kumas'), x * 0.985, 0.35 + u * 1.9 * q, z * 0.985, { aci: -c, ox: 0.4 * q, oy: 0.3 * q, oz: 0.8 * q, renk: [1, 1, 1], par: 0.1 }); } }
      if (o.tur === 'marti') for (let i = 0; i < 16; i++) { const c = t * 7 + i * 0.9, r = 1.5 + rast(i) * 4; marti(Math.cos(c) * r * 1.3, 3.4 + rast(i + 9) * 2 + Math.sin(t * 12 + i) * 0.8, Math.sin(c) * r * 2, -c + PI, 2.8, i); }
      if (o.tur === 'haydut') for (let i = 0; i < 6; i++) { const u = kis((t - 0.15 - i * 0.07) / 0.4); if (u > 0 && u < 1) S.koy(M.keseAgi(), ara(A.x, B.x, u), ara(A.y, B.y, u) + 1 + Math.sin(u * PI) * 3, ara(A.z, B.z, u), { o: 1.8, aci: t * 8 + i }); }
    }, son() { if (o.tur === 'sarsinti') Y.v.forEach((v, p) => { v.yer = Y.g.kisiler[p].yer; v.kuruldu = false; }); } };
  },
  esya(o) {
    const { S } = Y, v = Y.v[o.p], q = o.hedef === null ? null : Y.v[o.hedef], E = ESYALAR[o.id], siradaki = Y.kuyruk[0], savusturdu = siradaki?.ad === 'hasar' && siradaki.kalkan === true && siradaki.p === o.hedef; let oldu = false;
    serit(E.ad, q ? `${ad(o.p)} → ${ad(o.hedef)}` : o.sayi ? `${ad(o.p)}: ${o.sayi} adım` : ad(o.p), '', 1600, simge(`e:${o.id}`));
    const ilk = (f) => { if (!oldu) { oldu = true; f(); } }, don = (k = 0.25) => { if (q) v.aci = aciAra(v.aci, Math.atan2(q.x - v.x, q.z - v.z), k); }, tepe = (t) => Math.sin(kis(t * 1.05) * PI);
    // Elden çıkıp hedefe uçan eşya
    const ucus = (yuk, ciz, vardi) => (t) => {
      don(); v.at = t < 0.4 ? kis(t * 2.8) : 0;
      const u = kis((t - 0.24) / 0.62), x = ara(v.x, q.x, u), z = ara(v.z, q.z, u), y = ara(v.y + 1, q.y + 0.9, u) + Math.sin(u * PI) * yuk;
      Y.atilan = [x, y - 0.8, z];
      if (u > 0 && u < 1) ciz(x, y, z, Math.atan2(q.x - v.x, q.z - v.z), t);
      if (u >= 1) ilk(vardi ?? (() => {}));
    };
    const F = {
      balta() { cal('firlat'); return ucus(1.4, (x, y, z, aci, t) => S.koy(M.baltaAgi(), x, y, z, { o: 1.35, aci, egX: t * 24 }), () => yildizla(q.x, q.y + 1.2, q.z, 12)); },
      ejder() { cal('top'); sars(0.2); return ucus(4.5, (x, y, z, aci, t) => { S.koy(M.alevTopuAgi(), x, y, z, { o: 1.4, aci: t * 9, egX: t * 7 }); parca(x, y, z, [[0.95, 0.95, 0.97], [0.75, 0.76, 0.8]], 2, { yukari: 0.5, hiz: 0.5, boy: 0.16, agir: -0.6 }); }, () => patla(q.x, q.y + 0.6, q.z)); },
      zehir() { ses('ari', 'firlat'); return ucus(1.8, (x, y, z, aci, t) => { S.koy(M.okcukAgi(), x, y, z, { o: 1.3, aci: t * 8, egX: t * 9 }); }, () => { if (!savusturdu) { Y.hud[o.hedef].zehir = 3; q.sars = 1; yazi(q.x, q.y + 1.8, q.z, 'Arılar peşinde!', 'ka-kotu'); hudCiz(); } }); },
      kaya() {
        cal('uzakTop', { guc: 0.7 }); const l = [[v.x, v.y, v.z], ...o.yol.map((i) => M.KARE_YER[i])];
        return (t) => { const u = kis(t / 0.96) * (l.length - 1.001), i = Math.floor(u), f = u - i, a = l[i], b = l[i + 1]; Y.atilan = [ara(a[0], b[0], f), ara(a[1], b[1], f), ara(a[2], b[2], f)]; const [x, y, z] = Y.atilan; S.koy(M.ficiAgi(), x, y + 0.36, z, { o: 1.2, aci: Math.atan2(b[0] - a[0], b[2] - a[2]), egX: t * 40, egZ: PI / 2 }); toz(x, y + 0.1, z, 2); };
      },
      yagma() {
        cal('firlat'); return (t) => {
          don(); v.at = t < 0.3 ? t / 0.3 : 0; const u = t < 0.45 ? kis((t - 0.12) / 0.33) : 1 - kis((t - 0.5) / 0.4), x = ara(v.x, q.x, u), y = ara(v.y + 0.9, q.y + 0.8, u) + Math.sin(u * PI) * 0.3, z = ara(v.z, q.z, u), aci = Math.atan2(q.x - v.x, q.z - v.z);
          S.koy(M.kancaAgi(), x, y, z, { o: 1.7, aci, egX: -PI / 2 }); ip([v.x, v.y + 0.8, v.z], [x, y, z]);
          if (t > 0.5 && !savusturdu) S.koy(M.keseAgi(), x, y - 0.35, z, { o: 1.4 });
          if (t > 0.46) ilk(() => { if (savusturdu) return; q.sars = 1; altinEkle(o.hedef, -Math.min(7, Y.hud[o.hedef].altin)); altinSac(q.x, q.y + 0.9, q.z, 7); cal('para'); hudCiz(); });
        };
      },
      zincir() {
        cal('firlat'); const bx = q.x, by = q.y, bz = q.z;
        return (t) => {
          don(); v.at = t < 0.25 ? t * 4 : 0; const u = kis((t - 0.1) / 0.25), c = savusturdu ? 0 : yumusat(kis((t - 0.42) / 0.45));
          if (c > 0) { q.surulen = true; const h = Math.hypot(bx - v.x, bz - v.z) || 1, k = 1 - 0.6 / Math.max(0.61, h); q.x = ara(bx, bx + (v.x - bx) * k, c); q.z = ara(bz, bz + (v.z - bz) * k, c); q.y = Math.max(ara(by, v.y, c), M.zeminY(q.x, q.z)) + Math.sin(c * PI) * 1.2; q.egS = Math.sin(c * PI) * 0.5; }
          S.koy(M.zincirAgi(), v.x + 0.25, v.y + 0.9, v.z, { o: 1.4, aci: v.aci, egX: 0.7 });
          ip([v.x + Math.sin(v.aci) * 0.5, v.y + 1.4, v.z + Math.cos(v.aci) * 0.5], [ara(v.x, q.x, u), ara(v.y + 1.4, q.y + 0.9, u), ara(v.z, q.z, u)], 0.02, [1, 1, 1]);
          if (t > 0.86 && !savusturdu) ilk(() => { q.yer = v.yer; });
        };
      },
      hirsiz() {
        ses('marti', 'islik'); return (t) => { don(); const u = t < 0.45 ? yumusat(kis(t / 0.45)) : 1 - yumusat(kis((t - 0.52) / 0.42)), geri = t > 0.48, x = ara(v.x, q.x, u), z = ara(v.z, q.z, u), y = ara(v.y + 1.3, q.y + 1.25, u) + Math.sin(u * PI) * 1.2 + Math.sin(t * 40) * 0.05; Y.atilan = [x, y - 1, z]; S.koy(M.hancerAgi(), x, y, z, { o: 1.4, aci: Math.atan2(q.x - v.x, q.z - v.z) + (geri ? PI : 0), egZ: Math.sin(t * 30) * 0.2 }); if (geri && !savusturdu) S.koy(M.keseAgi(), x, y - 0.4, z, { o: 0.8 }); if (geri) ilk(() => { q.sars = 1; parca(q.x, q.y + 1.3, q.z, [[0.1, 0.7, 0.3], [0.9, 0.2, 0.2], [0.1, 0.4, 0.9]], 12, { ag: M.kupAgi('kumas'), agir: 2 }); }); };
      },
      degis() { cal('isinlan'); return (t) => { v.o = q.o = Math.max(0.001, Math.abs(1 - t * 2)); v.aci += 0.4; q.aci += 0.4; for (const k of [v, q]) S.koy(M.aynaAgi(), k.x, k.y + 0.8, k.z + 0.4, { o: 2 * tepe(t), aci: t * 6 }); if (t > 0.5) ilk(() => { [v.yer, q.yer] = [q.yer, v.yer]; [v.x, v.y, v.z] = yerBul(o.p); [q.x, q.y, q.z] = yerBul(o.hedef); for (const k of [v, q]) parca(k.x, k.y + 0.8, k.z, [KARO3.sans, [1, 1, 1]], 20); }); }; },
      yildirim() {
        cal('ruzgar', { guc: 0.5 }); const l = Y.v.filter((_, p) => p !== o.p && !Y.g.kisiler[p].cikti);
        return (t) => { v.sevin = 1; for (const k of l) { const b = kis(t * 4) * kis((1 - t) * 8); uclu((i) => S.koy(M.topAgi('kumas'), k.x + i * 0.8, k.y + 3.3 + (i ? 0 : 0.35), k.z, { o: (i ? 0.75 : 1) * b, oy: 0.75, renk: [0.42, 0.46, 0.56] })); if (t > 0.5 && t < 0.74) uclu((i) => S.koy(M.simsekAgi(), k.x + i * 0.08, k.y + 1.4 + i * 0.95, k.z, { o: 1.7, aci: i * 0.4, renk: [1, 0.88, 0.25], par: 0.6 })); } if (t > 0.5) ilk(() => { cal('simsek'); sars(0.4); for (const k of l) yildizla(k.x, k.y + 0.3, k.z, 12); }); };
      },
      kalkan() { cal('hop'); return (t) => { const u = yumusat(kis(t / 0.5)); if (t < 0.95) S.koy(M.kalkanAgi(), v.x, ara(v.y + 2.6, v.y + 0.5, u), v.z, { o: 1.1, egX: -PI / 2, egZ: (1 - u) * 6 }); if (u >= 1) ilk(() => { Y.hud[o.p].kalkan = true; yildizla(v.x, v.y + 0.6, v.z, 12); }); }; },
      cift() { cal('zarSalla'); return (t) => uclu((i) => { const a = t * 5 + i * 2.09; S.koy(M.zarAgi(), v.x + Math.cos(a) * 0.6, v.y + 1.8, v.z + Math.sin(a) * 0.6, { o: 0.42 * tepe(t), aci: t * 8, egX: t * 6 + i }); }); },
      pusula() { cal('ibre'); return (t) => { S.koy(M.pusulaAgi(), v.x, v.y + 1.85, v.z + 0.2, { o: 2 * tepe(t), egX: 0.9, aci: Math.sin(t * 14) * (1 - t) * 1.5 }); if (t > 0.5) ilk(() => yazi(v.x, v.y + 2, v.z, String(o.sayi), 'ka-zar-sayi')); }; },
      tuzak() { cal('firlat'); const [x, y, z] = M.KARE_YER[o.yer]; return (t) => { v.at = t < 0.3 ? t / 0.3 : 0; v.aci = aciAra(v.aci, Math.atan2(x - v.x, z - v.z), 0.2); const u = kis((t - 0.15) / 0.5); S.koy(M.tuzakAgi(), ara(v.x, x, u), ara(v.y + 1, y + 0.03, u) + Math.sin(u * PI) * 1.6, ara(v.z, z, u), { o: 1.2, aci: (1 - u) * 9, renk: RENK3[o.p] }); if (u >= 1) ilk(() => { cal('kilit'); toz(x, y + 0.1, z, 12); }); }; },
      iksir() { ses('iksir', 'dogru', { gec: 500, guc: 0.7 }); return (t) => { S.koy(M.iksirAgi(), v.x + 0.15, v.y + 1.2 + tepe(t) * 0.3, v.z + 0.45, { o: 1.4 * tepe(t), egX: t > 0.35 ? -0.8 * kis((t - 0.35) * 4) : 0, renk: [1, 0.6, 0.1] }); if (t > 0.5) ilk(() => { canEkle(o.p, 15); Y.hud[o.p].zehir = 0; hudCiz(); yazi(v.x, v.y + 1.8, v.z, '+15', 'ka-iyi', 'can'); kalpler(v); }); }; },
    };
    return { odak: o.id === 'yildirim' ? 'ada' : o.p, sonOdak: o.id === 'tuzak' ? ['kare', o.yer] : ['kaya', 'balta', 'ejder', 'zehir', 'hirsiz'].includes(o.id) ? 'atilan' : ['yildirim', 'zincir'].includes(o.id) ? null : o.hedef, kare: F[o.id]?.(), son() { v.at = 0; v.sevin = 0; v.o = 1; if (q) { q.o = 1; q.egS = 0; q.surulen = false; } Y.atilan = null; } };
  },
};
function arilar(v, adet, o = 1) { for (let i = 0; i < adet; i++) { const a = Y.an * (4 + (i % 3)) + i * 2.4, r = 0.45 + (i % 3) * 0.12, x = v.x + Math.cos(a) * r, y = v.y + 0.95 + Math.sin(a * 1.7 + i) * 0.35, z = v.z + Math.sin(a) * r; Y.S.koy(M.topAgi('kumas'), x, y, z, { aci: -a, ox: 0.045 * o, oy: 0.045 * o, oz: 0.07 * o, renk: [1, 0.78, 0.05] }); Y.S.koy(M.topAgi('kumas'), x, y, z, { aci: -a, ox: 0.048 * o, oy: 0.048 * o, oz: 0.02 * o, renk: [0.08, 0.06, 0.05] }); } }

// Bariyer, ara yolun girişinde gelişe dik durur.
function bariyerYeri(yer) { const [a, , c] = M.KARE_YER[ARAYOL.find((q) => q.ilk === yer).bas], [x, , z] = M.KARE_YER[yer], px = ara(a, x, 0.52), pz = ara(c, z, 0.52); return [px, M.zeminY(px, pz), pz, Math.atan2(a - x, c - z)]; }
function bariyerCiz(yer, yuk = 0, o = 1) { const [x, y, z, aci] = bariyerYeri(yer); Y.S.koy(M.bariyerAgi(), x, y + yuk, z, { aci, o: 1.15 * o }); }

function olayIlerle() {
  if (!Y.aktif && Y.kuyruk.length) {
    const o = Y.kuyruk.shift();
    let k = {};
    try { k = OLAY[o.ad]?.(o) ?? {}; } catch (h) { console.error('olay çizimi', o.ad, h); }
    // Geride kalan telefon (ör. ekran kapalıyken biriken olaylar) hızlanıp yetişir.
    Y.aktif = { ...k, olay: o, bas: performance.now(), sure: olaySuresi(o) * (Y.kuyruk.length > 9 ? 0.35 : 1) };
    if (k.odak !== undefined) Y.odak = k.odak;
  }
  const a = Y.aktif;
  if (!a) return;
  const t = kis((performance.now() - a.bas) / a.sure);
  if (a.sonOdak !== undefined && a.sonOdak !== null && t > 0.3) Y.odak = a.sonOdak;
  try { a.kare?.(t); } catch (h) { console.error('olay karesi', h); a.kare = null; }
  if (t < 1) return;
  a.son?.();
  Y.aktif = null;
  if (!Y.kuyruk.length) kuyrukBitti();
}
function kuyrukBitti() {
  const { g } = Y;
  Y.kupaYeri = g.kupaYeri; Y.kupaGizli = false; Y.odak = -1; Y.kalanAdim = null;
  g.kisiler.forEach((k, p) => { Object.assign(Y.hud[p], { can: k.can, altin: k.altin, kupa: k.kupa, kalkan: k.kalkan, zehir: k.zehir }); Object.assign(Y.v[p], { yer: k.yer, o: 1, eg: 0, egS: 0, at: 0, sevin: 0, surulen: false }); });

  if (Y.hy && g.hayalet) { const [x, y, z] = M.KARE_YER[g.hayalet.yer]; Object.assign(Y.hy, { yer: g.hayalet.yer, sandik: g.hayalet.sandik, x, y, z, o: 1 }); }
  if ((g.asama === 'yon' || g.asama === 'dukkan') && g.kalan > 0) Y.kalanAdim = [g.kim, g.kalan];
  hudCiz(); panelCiz();
}

// ---------------------------------------------------------------- her kare
function kare(simdi) {
  if (!Y) return;
  Y.istek = 0;
  if (document.hidden || !Y.alan.isConnected) return;
  const dt = Math.min(0.05, Math.max(0.001, (simdi - Y.son) / 1000));
  Y.son = simdi; Y.an = (simdi / 1000) % 10000;
  const { S, g } = Y;
  if (Y.arena) arenaDene(() => Y.arena.ilerle(dt));
  if (S) {
    if (ISTEK.size && !Y.arena) resimUret(3);
    const tahta = g.mod !== 'mini' && !kursuda() && g.asama !== 'sec', h2 = Y.arena ? hava(Y.arena.hava) : tahta && g.harita === 'ada' ? karisim(HAVA.ada, HAVA.gunbatimi, yumusat(kis((g.tur / g.turSayisi - 0.35) / 0.6))) : hava(g.harita);
    const k = kameraBul(), h = k.hizli ? 1 : 1 - Math.exp(-dt * (azalt() ? 40 : k.hiz ?? 3.6));
    if (!Y.kam || Y.kam.tur !== k.tur) Y.kam = { tur: k.tur, goz: [...k.goz], hedef: [...k.hedef] };
    for (const a of ['goz', 'hedef']) for (let i = 0; i < 3; i++) Y.kam[a][i] = ara(Y.kam[a][i], k[a][i], h);
    Y.sarsinti *= Math.exp(-dt * 7);
    const q = Y.sarsinti, goz = Y.kam.goz.map((x, i) => x + Math.sin(Y.an * (61 + i * 17)) * q * 0.45);
    if (tahta && !Y.arena) goz[1] = Math.max(goz[1], M.zeminY(goz[0], goz[2]) + 1.2);
    if (S.basla({ goz, hedef: Y.kam.hedef, fov: k.fov ?? 0.8, hava: h2, golge: k.golge, sis: k.sis, kiyi: k.kiyi })) {
      if (Y.arena) arenaDene(() => Y.arena.ciz(h2)); else if (g.asama === 'sec') secCiz(); else if (kursuda()) kursuCiz(); else tahtaCiz(dt);
      if (!Y.arena) { olayIlerle(); if (!Y) return; }
      parcaCiz(dt);
      S.bitir();
      etiketCiz();
    }
  } else olayIlerle();
  if (Y?.arena) arenaDene(oyunUstCiz);
  dongu();
}
// Mini oyunda beklenmedik bir hata bütün maçı durdurmasın.
function arenaDene(f) { try { f(); } catch (h) { if (!Y.arenaHata) { Y.arenaHata = true; console.error('mini oyun', Y.arena?.m?.id, h); } } }
function kameraBul() {
  // Alt pano ile üst şerit arasındaki boşluğun ortası, ekran boyunun kaçta kaçı yukarıda?
  const { S, g } = Y, oran = kis(S.oran, 0.3, 1.2), kay = kis(((Y.panelBoy ?? 0) - (Y.bas.hidden ? 0 : 130 + ustBos())) / 2 / (Y.tuval.clientHeight || 640), -0.1, 0.3);
  if (Y.arena) return { tur: 'arena' + Y.arena.adim, ...Y.arena.kamera(oran), hizli: true };
  if (g.asama === 'sec') return { tur: 'sec', goz: [0, 1.35, 4.8 * kis(0.56 / oran, 0.9, 1.3)], hedef: [0, -0.02, 0], fov: 0.72, golge: { r: 5 }, sis: [40, 110] };
  if (kursuda()) { const n = g.kisiler.filter((k) => !k.cikti).length, u = Math.max(5.6, (n * 1.25 + 0.7) / 2 / (0.4 * oran)); return { tur: 'kursu', goz: [0, 2.2, u], hedef: [0, 0.65 - kay * 0.8 * u, 0], fov: 0.76, golge: { r: 6.5 }, sis: [40, 110] }; }
  const kiyi = [M.ADA_A * 0.97, M.ADA_B * 0.97], H = Y.tuval.clientHeight || 640;
  const serbest = (k, hiz) => { const u = k.goz[1] - k.hedef[1] + k.goz[2] - k.hedef[2]; return { tur: 'tahta', ...k, fov: FOV, golge: { x: k.hedef[0], z: k.hedef[2] - 1, r: kis(u * 0.5, 9, 22) }, sis: [u * 0.7 + 22, u * 0.7 + 78], kiyi, hiz }; };
  Y.bak = null;
  if (Y.gez) return serbest(gezKam(Y.gez), 16);
  const sec = secimYerleri();
  if (sec) { Y.bak = sec[0]; return serbest(sigdir(...sec)); }
  if (Y.odak === 'ada') return serbest(gezKam({ x: Math.sin(Y.an * 0.12) * 1.2, z: 5, u: enUzak() }));
  let x, y, z;
  if (Array.isArray(Y.odak)) [x, y, z] = M.KARE_YER[Y.odak[1]]; else if (Y.odak === 'atilan' && Y.atilan) [x, y, z] = Y.atilan; else { const p = mesgul() && Y.odak >= 0 ? Y.odak : g.kim >= 0 ? g.kim : 0, v = Y.v[p]; [x, y, z] = [v.x, M.zeminY(v.x, v.z), v.z]; }
  // Alçak takip: bakış, oyuncunun ayağı panonun hemen üstüne gelecek kadar eğilir.
  const u = Y.aktif?.yakin ?? 1, ayak = Math.min(0.77, (H - (Y.panelBoy ?? 0) - 88) / H), goz = [x * 0.93, y + 4.5 * u, z + 8.4 * u];
  const bakis = Math.atan2(4.5, 8.4) - Math.atan((2 * ayak - 1) * TAN), L = 10 * u;
  Y.bak = [[x, y, z]];
  return { tur: 'tahta', goz, hedef: [x * 0.95, goz[1] - Math.tan(bakis) * L, goz[2] - L], fov: FOV, golge: { x, z: z - 2.5, r: 12 }, sis: [40, 110], kiyi };
}

function parcaCiz(dt) {
  Y.parcalar = Y.parcalar.filter((p) => {
    p.t += dt;
    if (p.t > p.omur) return false;
    p.vy -= p.agir * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    Y.S.koy(p.ag, p.x, p.y, p.z, { o: p.o * (1 - (p.t / p.omur) ** 2), aci: p.don + p.t * 6, egX: p.don + p.t * 7, renk: p.renk, par: p.par });
    return true;
  });
}
function yaprakCiz(x0, z0) { // rüzgârda tek tük yaprak
  if (azalt()) return;
  for (let i = 0; i < 7; i++) { const h = 0.5 + rast(i + 300) * 0.5, x = ((rast(i) * 14 + Y.an * h * 1.3) % 14) - 7, y = 0.8 + rast(i + 100) * 2.6 + Math.sin(Y.an * h * 1.7 + i) * 0.4; Y.S.koy(M.kupAgi('kumas'), x0 + x, y, z0 + (rast(i + 200) - 0.5) * 12, { ox: 0.13, oy: 0.012, oz: 0.06, aci: Y.an * h + i, egX: Math.sin(Y.an * 2 + i) * 0.8, renk: i % 3 ? [0.4, 0.75, 0.25] : [1, 0.55, 0.65] }); }
}
// Kıyı açığında sırayla sudan sıçrayan yunuslar
function yunuslar() {
  if (azalt()) return;
  for (let i = 0; i < 3; i++) {
    const s = Y.an * 0.2 + i * 0.37, tur = Math.floor(s), t = (s - tur) / 0.32;
    if (t > 1) continue;
    const c = rast(tur * 3 + i) * PI * 2, x = Math.cos(c) * (M.ADA_A + 2.6), z = Math.sin(c) * (M.ADA_B + 2.4) - 1, yon = c + PI / 2, y = -0.75 + Math.sin(t * PI) * 1.5, px = x + Math.sin(yon) * (t - 0.5) * 3.4, pz = z + Math.cos(yon) * (t - 0.5) * 3.4, eg = (t - 0.5) * 2.2, r = [0.36, 0.5, 0.62];
    const koy = (ileri, yuk, ox, oy, oz, renk = r, ek = {}) => { const f = ileri * Math.cos(eg) + yuk * Math.sin(eg), h = yuk * Math.cos(eg) - ileri * Math.sin(eg); Y.S.koy(M.topAgi('deri'), px + Math.sin(yon) * f, y + h, pz + Math.cos(yon) * f, { aci: yon, egX: eg, ox, oy, oz, renk, ...ek }); };
    koy(0, 0, 0.2, 0.22, 0.62); koy(0.05, -0.06, 0.17, 0.18, 0.52, [0.86, 0.92, 0.95]); koy(0.62, 0.0, 0.07, 0.06, 0.2); koy(-0.08, 0.24, 0.03, 0.16, 0.1); koy(-0.68, 0.02, 0.24, 0.03, 0.11);
  }
}
function hayaletCiz(dt) {
  const h = Y.hy, { S, g, an } = Y;
  if (!h || (h.o ?? 1) < 0.03) return;
  const kalabalik = !h.kacti && Y.v.some((v, p) => !g.kisiler[p].cikti && v.yer === h.yer), sal = 0.16 + Math.sin(an * 2.1) * 0.07, dx = kalabalik ? 0.6 : 0;
  M.savasciCiz(S, 0, HAYALET, { x: h.x + dx, y: h.y + sal, z: h.z, aci: h.aci + Math.sin(an * 0.8) * 0.15, o: 1.12 * h.o, an, kay: 7, h: 0.15, faz: an * 2, par: 0.38 });
  S.koy(M.sandikAgi(), h.x + dx - 0.42, h.y + 0.12 + Math.sin(an * 2.1 + 1) * 0.06, h.z + 0.2, { o: 0.62 * h.o * (1 + Math.min(0.5, h.sandik / 60)), aci: 0.5 });
  for (let i = 0; i < 6; i++) { const a = an * 1.4 + i * 1.05, r = 0.55 + Math.sin(an + i) * 0.1; S.koy(M.topAgi('isik'), h.x + dx + Math.cos(a) * r, h.y + 0.35 + ((an * 0.35 + i * 0.17) % 1) * 1.2, h.z + Math.sin(a) * r, { o: 0.045 * h.o * (1 - ((an * 0.35 + i * 0.17) % 1)), renk: HAYALET, par: 0.8 }); }
}
function martilar(x, y, z, r) { for (let i = 0; i < 4; i++) { const c = Y.an * 0.22 + i * 1.7, b = r * (0.7 + i * 0.15); marti(x + Math.cos(c) * b, y + i * 0.5, z + Math.sin(c) * b, -c + PI, 1.5, i * 2); } }

const SUS_BOY = { palmiye: [1, 2.3], palmiye2: [0.95, 1.9], cali: [0.6, 0.6], kaya: [0.6, 0.55], kulube: [0.95, 1.5], fener: [0.8, 3] };   // örttüğü yarıçap ve boy
const YAN_YER = new Map();                             // dükkân ve bayrak karenin dış yanında, biraz arkada durur; kareyi örtmez
const yanYer = (i, u) => { if (!YAN_YER.has(i)) { const [x, , z] = M.KARE_YER[i], a = x + (x < 0 ? -u : u), b = z - 0.4; YAN_YER.set(i, [a, M.zeminY(a, b), b]); } return YAN_YER.get(i); };
function tahtaCiz(dt) {
  const { S, g, an } = Y;
  S.koy(M.denizAgi(), 0, -0.55, 0, { renk: DENIZ, par: -1 });
  S.koy(M.adaAgi(), 0, 0, 0); S.koy(M.yolAgi(), 0, 0, 0);
  // Göze çok yakın duran ya da bakılan kareyi örten süsler küçülüp kaybolur.
  const [gx, gy, gz] = Y.kam.goz, yakinda = !uzakta(), hizi = 1 - Math.exp(-dt * 9);
  M.SUSLER.forEach((s, i) => {
    let k = 1;
    const B = SUS_BOY[s.tur];
    if (B && yakinda) {
      if (Math.hypot(s.x - gx, s.z - gz) < 3.5) k = 0;
      for (const [a, b, c] of Y.bak ?? []) { const vx = a - gx, vz = c - gz, t = ((s.x - gx) * vx + (s.z - gz) * vz) / (vx * vx + vz * vz); if (t > 0 && t < 0.97 && Math.hypot(gx + vx * t - s.x, gz + vz * t - s.z) < B[0] * s.o && s.y + B[1] * s.o > ara(gy, b + 0.2, t)) k = 0; }
    }
    k = Y.sk[i] = ara(Y.sk[i] ?? 1, k, hizi);
    if (k > 0.03) S.koy(M.susAgi(s), s.x, s.y, s.z, k > 0.99 ? s : { ...s, o: s.o * k });
  });
  TOPLAR.forEach(([x, y, z], i) => S.koy(M.kiyiTopuAgi(), x, y, z, { o: 1.3, aci: Y.topAci?.[0] === i ? Y.topAci[1] : i ? -2 : 0.6 }));
  const dolu = new Set(Y.v.map((v, p) => (g.kisiler[p].cikti ? -1 : v.yer)));
  // Canlandırması süren kapan ve bariyer daha yerine konmaz.
  const yolda = new Set([Y.aktif?.olay, ...Y.kuyruk].flatMap((o) => (!o ? [] : o.ad === 'mekanizma' ? o.yerler ?? [o.yer] : o.ad === 'esya' && o.id === 'tuzak' ? [o.yer] : [])));
  const kapanli = new Set(g.tuzaklar.filter((t) => !yolda.has(t.yer)).map((t) => t.yer));
  g.kareler.forEach((tur, i) => {
    const kap = kapanli.has(i), [x0, y, z0] = M.KARE_YER[i], x = x0 - (kap ? 0.2 : 0), z = z0 - (kap ? 0.34 : 0), h = y + 0.03; // kapan öndeyse karenin eşyası arkada durur
    S.koy(M.karoAgi(), x0, y - 0.05, z0, { renk: KARO3[tur] });
    if (tur === 'basla') { const [a, b, c] = yanYer(0, 0.75); S.koy(M.bayrakAgi(), a, b - 0.05, c, { o: 1.1, renk: MERCAN, aci: Math.sin(an) * 0.08 }); return; }
    if (tur === 'dukkan') { const [a, b, c] = yanYer(i, 1); S.koy(M.dukkanAgi(), a, b, c, { o: 0.9, aci: x < 0 ? 0.35 : -0.35 }); return; }
    if (tur === 'kapi') { S.koy(M.kapiAgi(), x, h - 0.03, z - 0.36, { o: 0.9 }); S.koy(M.girdapAgi(), x, h + 0.65, z - 0.36, { o: 0.9, egZ: an * 0.5, renk: GIRDAP, par: 0.4 }); return; }
    if (tur === 'duzenek') { const d = dolu.has(i) || Y.kupaYeri === i; S.koy(M.duzenekAgi(), x + (d ? 0.55 : 0), h, z - (d ? 0.2 : 0), { o: 0.78, aci: 0.3, egX: Y.kol?.[0] === i ? Y.kol[1] : 0 }); return; }
    if (dolu.has(i) || (Y.kupaYeri === i && !Y.kupaGizli)) return;
    if (tur === 'altin') S.koy(M.altinYiginAgi(), x, h, z, { aci: i, o: 0.8 }); else if (tur === 'diken') S.koy(M.dikenAgi(), x, h - 0.01, z, { aci: i, o: 0.98 }); else if (tur === 'esya') S.koy(M.sandikAgi(), x, h, z, { aci: Math.sin(i * 4) * 0.4, o: 0.78 }); else if (tur === 'bahis') S.koy(M.kazanAgi(), x, h, z, { o: 0.78, aci: Math.sin(i * 3) * 0.4 });
    else if (tur === 'sifa') S.koy(M.iksirAgi(), x, h, z, { o: 0.78, renk: [1, 1, 1] }); else S.koy(M.runAgi(), x, y + 0.27, z, { o: 0.78, aci: 0.2, renk: SORU });
  });
  if (Y.kupaYeri >= 0 && !Y.kupaGizli) {
    const [x, y, z] = M.KARE_YER[Y.kupaYeri], kay = dolu.has(Y.kupaYeri) ? 0.62 : 0, buyuk = uzakta();
    S.koy(M.kaideAgi(), x, y, z - kay, {}); S.koy(M.kupaAgi(), x, y + 0.44, z - kay, { aci: an * 0.8, o: 1.2 });
    S.koy(M.okAgi(), x, y + (buyuk ? 2.6 : 1.85) + Math.abs(Math.sin(an * 3)) * 0.25, z - kay, { o: buyuk ? 2.2 : 0.6, egX: -PI / 2, renk: ALTIN, par: 0.2 });

  }
  for (const t of g.tuzaklar) if (!yolda.has(t.yer)) {
    const [x, y, z] = M.KARE_YER[t.yer], benim = t.kim === Y.api.ben;
    S.koy(M.tuzakAgi(), x + 0.06, y + 0.05, z + 0.2, { o: benim ? 1.25 : 1.1, aci: 0.5, renk: RENK3[t.kim] }); S.koy(M.halkaAgi('kumas'), x, y + 0.04, z, { o: 0.5, renk: RENK3[t.kim] });
    if (benim) S.koy(M.halkaAgi('kumas'), x, y + 0.04, z, { o: 0.58, renk: [1, 1, 1] });
  }
  for (const b of g.bariyer) if (!yolda.has(b.yer)) bariyerCiz(b.yer);
  SONRA.forEach((l, i) => { if (l.length > 1) { const [x, y, z] = M.KARE_YER[i]; S.koy(M.ayrimAgi(), x + 0.32, y, z - 0.3, { o: 1.2 }); } });   // yol ayrımı tabelası
  const secenek = secilebilir();
  if (secenek) for (const i of secenek) { const [x, y, z] = M.KARE_YER[i], bu = secilen() === i; S.koy(M.halkaAgi('kumas'), x, y + 0.07, z, { o: bu ? 0.74 : 0.66 + Math.sin(an * 3) * 0.03, oy: 3, renk: bu ? MERCAN : SEC, par: 0.02 }); if (!bu && g.asama === 'karar') S.koy(M.okAgi(), x, y + 0.75 + Math.sin(an * 3) * 0.08, z, { o: 0.85, egX: -PI / 2, renk: SEC, par: 0.05 }); if (bu) { if (g.asama === 'mekanizma') bariyerCiz(i); else S.koy(M.tuzakAgi(), x, y + 0.05, z, { o: 1.5, aci: an, renk: RENK3[Y.api.ben] }); S.koy(M.okAgi(), x, y + 1.5 + Math.abs(Math.sin(an * 4)) * 0.3, z, { o: 1.6, egX: -PI / 2, renk: MERCAN, par: 0.3 }); } }
  Y.v.forEach((v, p) => {
    const k = g.kisiler[p], h = Y.hud[p];
    if (k.cikti) return;
    if (!v.surulen) {
      const [x, y, z] = yerBul(p), hz = v.kuruldu ? 1 - Math.exp(-dt * 7) : 1, d = Math.hypot(x - v.x, z - v.z);
      v.x = ara(v.x, x, hz); v.z = ara(v.z, z, hz); v.y = ara(v.y, y, hz); v.kuruldu = true; v.hareket = ara(v.hareket, d > 0.08 ? kis(d * 2) : 0, 0.3);
      if (!mesgul()) v.aci = aciAra(v.aci, 0.3, 0.05);
    }
    v.sars *= Math.exp(-dt * 5);
    if (p === g.kim && !mesgul() && v.o > 0.5) S.koy(M.halkaAgi('kumas'), v.x, v.y + 0.05, v.z, { o: 0.56 + Math.sin(an * 2.5) * 0.02, renk: RENK3[p], par: 0.2 });
    if (v.o > 0.01) karakter(p, v.x, v.y, v.z, { aci: v.aci, hareket: v.hareket, o: v.o, sevin: v.sevin, at: v.at, egX: v.eg - v.sars * 0.18, egZ: Math.sin(an * 38) * v.sars * 0.12 + (v.egS ?? 0) });
    if (h.kalkan && v.o > 0.5) S.koy(M.kalkanAgi(), v.x, v.y + 0.5, v.z, { o: 1.1, egX: -PI / 2 });
    if (h.zehir) arilar(v, 5, v.o);
  });
  if (g.asama === 'yon' && !mesgul() && g.kim >= 0) {
    const [x, , z] = M.KARE_YER[g.kisiler[g.kim].yer], l = yollar(g);
    for (const { i, acik } of l) { if (!acik) continue; const [a, b, c] = M.KARE_YER[i], f = 0.52 + Math.sin(an * 2.5) * 0.03, px = ara(x, a, f), pz = ara(z, c, f); S.koy(M.okAgi(), px, Math.max(M.zeminY(px, pz), b - 0.3) + 0.45, pz, { o: 1.25, aci: Math.atan2(a - x, c - z) + PI, renk: [0.95, 0.6, 0.14] }); S.koy(M.halkaAgi('kumas'), a, b + 0.05, c, { o: 0.6, oy: 1.5, renk: SEC, par: 0.22 + Math.sin(an * 2.5) * 0.1 }); }
  }
  hayaletCiz(dt);
  yunuslar();
  const uz = uzakta(), [hx, , hz] = Y.kam.hedef;
  if (!uz) yaprakCiz(hx, hz - 1);
  martilar(uz ? 0 : hx, uz ? 5 : 3.6, uz ? -4 : hz - 7, uz ? 8 : 5);
}
// Seçim ve kürsü: denizin üstünde ahşap sahne, arkada ada ve gemi
const palmiye = () => (Y.palmiye ??= M.SUSLER.filter((s) => /palm/i.test(s.tur)).slice(0, 2));
function kumsal(en) {
  const { S, an } = Y, kum = [0.95, 0.84, 0.6];
  S.koy(M.denizAgi(), 0, -0.75, 0, { renk: DENIZ, par: -1 });
  S.koy(M.gemiAgi(), -en - 3.6, -0.75 + Math.sin(an * 0.9) * 0.06, -13, { o: 2.2, aci: 0.7, egZ: Math.sin(an * 0.7) * 0.03 });
  S.koy(M.topAgi('kumas'), en + 5, -1.3, -15, { ox: 7, oy: 1.6, oz: 4, renk: kum }); S.koy(M.topAgi('kumas'), en + 6, -0.9, -17, { ox: 4.5, oy: 2.6, oz: 3, renk: [0.35, 0.68, 0.3] });
  palmiye().forEach((s, i) => { const y = i ? -1 : 1, x = y * (en + 0.5), z = -1.9 - i * 0.6; S.koy(M.topAgi('kumas'), x, -0.95, z, { ox: 1.2, oy: 0.42, oz: 1, renk: kum }); S.koy(M.susAgi(s), x, -0.6, z, { o: 1, aci: i * 2, renk: s.renk }); S.koy(M.susAgi(s), en + 4 + i * 2.5, 0.1, -14, { o: 1.5, aci: i * 3, renk: s.renk }); });
  martilar(0, 3.2, -9, 5);
}
function secCiz() {
  const { S, g, api, an } = Y, benim = g.kisiler[api.ben].kilik ?? Y.kilik, r = RENK3[api.ben];
  kumsal(1.9);
  S.koy(M.diskAgi('ahsap'), 0, -0.45, -0.5, { ox: 2.3, oy: 0.3, oz: 2.1, renk: [0.72, 0.5, 0.3] });
  S.koy(M.diskAgi('kumas'), 0, -0.18, 0, { ox: 0.8, oy: 0.26, oz: 0.8, renk: [1, 0.97, 0.9] }); S.koy(M.diskAgi('kumas'), 0, -0.1, 0, { ox: 0.7, oy: 0.14, oz: 0.7, renk: r });
  if (benim !== null) karakter(api.ben, 0, -0.03, 0, { aci: Math.sin(an * 0.7) * 0.75, sevin: g.kisiler[api.ben].kilik !== null, o: 1.05 }, benim);
  let q = 0;
  g.kisiler.forEach((k, p) => { if (p === api.ben || k.kilik === null) return; const yan = q % 2 ? 1 : -1, x = yan * (1.15 + Math.floor(q / 2) * 0.2), z = -1.1 - Math.floor(q / 2) * 0.75; q++; karakter(p, x, -0.3, z, { aci: -yan * 0.3 }); });
}
function kursuCiz() { // mini oyun öncesi sıra, sonrası kürsü
  const { S, g, an } = Y, l = g.asama === 'mini-sonuc' && g.sonuc ? g.sonuc.map((x) => [x.p, x.sira]) : g.kisiler.flatMap((k, p) => (k.cikti ? [] : [[p, 0]])), n = l.length;
  if (g.asama === 'oduller' || g.asama === 'bitti') { l.sort(([a], [b]) => g.kisiler[b].kupa - g.kisiler[a].kupa || g.kisiler[b].altin - g.kisiler[a].altin); l.forEach((x, i) => { x[1] = i && g.kisiler[x[0]].kupa === g.kisiler[l[i - 1][0]].kupa && g.kisiler[x[0]].altin === g.kisiler[l[i - 1][0]].altin ? l[i - 1][1] : i; }); }
  const kursu = g.asama !== 'mini-hazir' && g.asama !== 'mini', en = n * 0.62 + 0.6;
  kumsal(en);
  S.koy(M.kupAgi('ahsap'), 0, -0.45, -0.1, { ox: en * 2, oy: 0.3, oz: 2.4, renk: [0.72, 0.5, 0.3] });
  l.forEach(([p, sira], i) => {
    // Kürsüde birinci ortada durur.
    const yer = kursu ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) + (n % 2 ? 0 : -0.5) : i - (n - 1) / 2, x = (kursu && n % 2 === 0 ? yer + (i % 2 ? 0 : 1) : yer) * 1.24, h = kursu ? Math.max(0.14, 1 - sira * 0.28) : 0.1;
    S.koy(M.kupAgi('kumas'), x, -0.3 + h / 2, 0, { ox: 1.14, oy: h, oz: 1.14, renk: kursu && sira === 0 ? [1, 0.76, 0.18] : [1, 0.96, 0.88] }); S.koy(M.kupAgi('kumas'), x, -0.3 + h, 0, { ox: 1.18, oy: 0.07, oz: 1.18, renk: RENK3[p] });
    karakter(p, x, -0.26 + h, 0, { aci: Math.sin(an * 0.6 + p) * 0.18, sevin: (kursu && sira === 0) || (!kursu && g.hazir[p]) });
    Object.assign(Y.v[p], { kx: x, ky: -0.26 + h });
    if (g.asama === 'bitti' && sira === 0) S.koy(M.kupaAgi(), x, h + 1.35 + Math.sin(an * 2) * 0.05, 0, { o: 1.1, aci: an });
    if (kursu && sira === 0 && Math.random() < 0.25) parca(x + (Math.random() - 0.5) * 3, 3.4, 0.4, KONFETI[Math.floor(Math.random() * KONFETI.length)], 1, { ag: M.kupAgi('kumas'), yukari: 0.3, hiz: 0.6, agir: 1.6, omur: 1.6, boy: 0.12 });
  });
}

// Ad etiketleri ve kalan adım sayısı karakterlerin üstünde
function etiketCiz() {
  const { S, g, etiket } = Y, w = Y.tuval.clientWidth, kursu = kursuda();
  etiket.forEach((n, p) => {
    let y = null;
    if (g.kisiler[p].cikti) y = null; else if (Y.arena) { const i = Y.arena.izler?.[p]; if (i) y = [i[0], i[1] + (Y.arena.m.etiketBoy ?? (Y.arena.m.id === 'labirent' ? 1.05 : 1.55)), i[2]]; } else if (kursu) y = [Y.v[p].kx ?? 0, (Y.v[p].ky ?? 0) + 1.52, 0]; else if (g.asama !== 'sec' && Y.odak !== 'ada') y = [Y.v[p].x, Y.v[p].y + 1.5, Y.v[p].z];
    const e2 = y && S.ekrana(...y), acik = !!e2 && e2[2] && e2[0] > -20 && e2[0] < w + 20 && !(Y.arena && p === Y.arena.ben && Y.arena.m.id === 'kule');
    if (n.hidden === acik) n.hidden = !acik;
    if (acik) n.style.transform = `translate(${e2[0].toFixed(1)}px, ${e2[1].toFixed(1)}px) translate(-50%, -100%)`;
  });
  const hy = Y.hy, he = Y.hayaletEt, hp = hy && !Y.arena && !kursu && g.asama !== 'sec' && Y.odak !== 'ada' && (hy.o ?? 1) > 0.5 ? S.ekrana(hy.x, hy.y + 1.75, hy.z) : null, hAcik = !!hp && hp[2] && hp[0] > -20 && hp[0] < w + 20;
  if (he.hidden === hAcik) he.hidden = !hAcik;
  if (hAcik) { he.style.transform = `translate(${hp[0].toFixed(1)}px, ${hp[1].toFixed(1)}px) translate(-50%, -100%)`; const m = `Hayalet · ${hy.sandik} altın`; if (he.textContent !== m) he.textContent = m; }
  const k = Y.kalanAdim, s = Y.sayac;
  if (!k) { if (s.textContent) s.textContent = ''; return; }
  const v = Y.v[k[0]], [a, b] = S.ekrana(v.x, v.y + 1.95, v.z);
  s.style.transform = `translate(${a}px, ${b}px) translate(-50%, -100%)`;
  if (s.textContent !== String(k[1])) s.textContent = k[1];
}

// ---------------------------------------------------------------- üst şerit
function hudCiz() {
  const { g, api, hud, ust } = Y, mini = g.mod === 'mini', sirada = (p) => g.kim === p && !mini && TAHTADA.includes(g.asama);
  const izi = JSON.stringify([hud, g.kim, g.asama, g.tur, g.kisiler.map((k) => [k.kilik, k.esyaSayisi, k.cikti])]);
  if (Y.hudIz === izi) return;
  Y.hudIz = izi;
  const dev = DEV_ARALIK - (g.tur % DEV_ARALIK || DEV_ARALIK);
  Y.tur.replaceChildren(e('b', { metin: `Tur ${Math.max(1, g.tur)}/${g.turSayisi}` }), mini || g.tur + dev > g.turSayisi ? '' : dev ? ` · Ahtapot ${dev} tur sonra` : ' · Ahtapot bu tur');
  ust.className = `ka-ust ka-n${g.kisiler.length}`;
  ust.replaceChildren(...g.kisiler.map((k, p) => {
    const h = hud[p], kutu = e('button', { type: 'button', sinif: `ka-kisi ${sirada(p) ? 'sirada' : ''} ${k.cikti ? 'cikti' : ''}`, tikla: () => kisiBilgi(p) }), dolu = e('i', { sinif: h.zehir ? 'zehir' : h.can <= 10 ? 'az' : '' });
    dolu.style.width = `${(h.can / CAN) * 100}%`; kutu.style.setProperty('--renk', RENKLER[p]);
    kutu.append(...[yuz(p), e('b', { metin: ad(p) }), mini ? null : e('span', { sinif: 'ka-can' }, dolu, e('em', { metin: h.can })), e('span', { sinif: 'ka-mal' }, ...(mini ? [simge('puan'), String(h.altin)] : [simge('kupa'), String(h.kupa), simge('altin'), String(h.altin), ...(k.esyaSayisi ? [simge('canta'), String(k.esyaSayisi)] : [])]))].filter(Boolean));
    kutu.setAttribute('aria-label', `${ad(p)}: ${mini ? `${h.altin} puan` : `${h.kupa} kupa, ${h.altin} altın, ${h.can} can`}. Yeteneğini göster`);
    return kutu;
  }));
}

// ---------------------------------------------------------------- alt pano
function panelCiz() {
  const { g, api, panel } = Y, sessiz = mesgul() || !!Y.arena, ben = api.ben;
  const izi = sessiz ? 'yok' : JSON.stringify([g.adim, g.asama, g.hazir, g.bitirdi, g.kisiler.map((k) => k.kilik), Y.secili, Y.mek, Y.kilik, Y.gonderilen]);
  const tahta = !Y.arena && g.mod !== 'mini' && (TAHTADA.includes(g.asama) || mesgul());
  Y.bas.hidden = !!Y.arena || g.asama === 'sec' || g.asama === 'bitti'; Y.haritaD.hidden = !tahta;
  if (!tahta && Y.gez) kameraSifirla();
  if (Y.panelIz === izi) return;
  Y.panelIz = izi;
  if (sessiz) { panel.replaceChildren(); Y.panelBoy = 0; return; }
  const l = ({ sec: secPano, karar: kararPano, yon: yonPano, dukkan: dukkanPano, mekanizma: mekanizmaPano, 'mini-hazir': hazirPano, mini: beklePano, 'mini-sonuc': sonucPano, oduller: odulPano, bitti: bittiPano }[g.asama] ?? (() => []))(g, api, ben);
  panel.replaceChildren(...l.flat().filter(Boolean));
  Y.panelBoy = panel.offsetHeight;
}
const yenile = () => { Y.panelIz = ''; panelCiz(); };
// Kurucuda hamle hemen işlenip görünüm yenilenir; bu yüzden adım hamleden önce alınır.
const yolla = (h) => { const { adim } = Y.g; if (Y.api.hamle(h) !== false && Y) { Y.gonderilen = adim; yenile(); } };
const gonderildi = () => Y.gonderilen === Y.g.adim;
const bilgi = (...l) => e('p', { sinif: 'ka-bilgi', role: 'status' }, ...l);
const bekliyor = (l, bos) => e('p', { sinif: 'ka-bilgi nabiz', role: 'status', metin: l.length ? `${l.join(', ')} bekleniyor…` : bos });

function secPano(g, api, ben) {
  const alinan = g.kisiler.map((k) => k.kilik), benimki = alinan[ben];
  // Aynı karakteri iki kişi birden isterse geç kalan yeniden seçer.
  if (benimki !== null || (gonderildi() && Y.istenen === Y.kilik && !alinan.includes(Y.kilik))) { const l = g.kisiler.flatMap((k, p) => (k.kilik === null && p !== ben ? [ad(p)] : [])), k = benimki ?? Y.kilik; return [e('div', { sinif: 'ka-yetenek' }, e('h2', { metin: KILIKLAR[k] }), e('p', {}, e('b', { metin: `${YETENEK[k][0]}: ` }), YETENEK[k][1])), bekliyor(l, 'Başlıyor…')]; }
  if (Y.kilik === null || alinan.includes(Y.kilik)) Y.kilik = KILIKLAR.findIndex((_, i) => !alinan.includes(i));
  return [e('div', { sinif: 'ka-yetenek' }, e('h2', { metin: KILIKLAR[Y.kilik] }), e('p', {}, e('b', { metin: `${YETENEK[Y.kilik][0]}: ` }), YETENEK[Y.kilik][1])),
    e('div', { sinif: 'ka-kiliklar', role: 'group', 'aria-label': 'Karakterler' }, KILIKLAR.map((a, i) => e('button', { type: 'button', sinif: `ka-kilik ${Y.kilik === i ? 'secili' : ''}`, disabled: alinan.includes(i), 'aria-pressed': String(Y.kilik === i), tikla: () => { Y.kilik = i; cal('hop', { guc: 0.6 }); yenile(); } }, simge(`y:${i}:${ben}`, 'ka-portre'), e('small', { metin: a })))),
    dugme(`${KILIKLAR[Y.kilik]} ile oyna`, () => { Y.istenen = Y.kilik; yolla({ tip: 'sec', kilik: Y.kilik }); }, 'dugme-ana genis')];
}
const kisiSec = (l, uygun, tikla, neden = '') => e('div', { sinif: 'ka-hedefler' }, l.map((p) => { const k = Y.g.kisiler[p], olur = uygun(p), n = e('button', { type: 'button', sinif: 'ka-hedef', disabled: !olur, tikla: () => tikla(p) }, yuz(p), e('b', { metin: Y.api.adlar[p] }), e('small', { metin: olur ? `${k.can} can · ${k.altin} altın` : neden })); n.style.setProperty('--renk', RENKLER[p]); return n; }));
function kararPano(g, api, ben) {
  if (g.kim !== ben) return [bilgi(e('b', { metin: api.adlar[g.kim] }), ' düşünüyor…', e('small', { sinif: 'ka-gez-ipucu', metin: 'Bu arada haritayı parmağınla kaydırıp gezebilirsin' }))];
  if (gonderildi()) return [];
  const s = Y.secili, k = g.kisiler[ben], u = uzaklik(k.yer, g.kupaYeri, g.bariyer), id = s && s.adim === g.adim ? g.esyalarim[s.i] : null, E = ESYALAR[id];
  if (E) {
    const kullan = (ek = {}) => { Y.secili = null; yolla({ tip: 'esya', i: s.i, ...ek }); }, l = g.kisiler.flatMap((x, p) => (p === ben || x.cikti ? [] : [p]));
    if (E.hedef === 'kare') return kareSec(`e:${id}`, E.ad, s.yer === null ? 'Haritada parlayan karelerden birine dokun.' : `${s.yer === k.yer ? 'Bulunduğun kare' : `${Math.min(uzaklik(k.yer, s.yer), uzaklik(s.yer, k.yer))} kare ötede`}: ${KARELER[g.kareler[s.yer]].split(':')[0]}`, 'Kur', s.yer !== null, () => kullan({ yer: s.yer }), () => { Y.secili = null; yenile(); });
    const olmaz = id === 'kalkan' && k.kalkan ? 'Can simidin zaten takılı.' : id === 'zincir' && k.yer === 0 ? 'İskeledeyken olta atılamaz.' : '';
    const secim = E.hedef === 'kisi' ? kisiSec(l, (p) => !olmaz && menzilde(g, ben, p, E.menzil), (p) => kullan({ hedef: p }), olmaz ? 'Atılamaz' : 'Çok uzakta')
      : E.hedef === 'sayi' ? e('div', { sinif: 'ka-sayilar' }, Array.from({ length: 12 }, (_, i) => dugme(String(i + 1), () => kullan({ sayi: i + 1 }), i + 1 === u ? 'dugme-ana' : '', { 'aria-label': `${i + 1} adım${i + 1 === u ? ', kupaya varır' : ''}` }))) : dugme('Kullan', () => kullan(), 'dugme-ana genis', { disabled: !!olmaz });
    return [e('div', { sinif: 'ka-esya-bas' }, simge(`e:${id}`), e('div', {}, e('b', { metin: E.ad }), e('small', { metin: olmaz || E.anlat }))), secim, dugme('Vazgeç', () => { Y.secili = null; yenile(); }, 'genis')];
  }
  return [bilgi('Kupa ', e('b', { metin: `${u} kare` }), ' ileride · ', k.altin >= KUPA_FIYAT ? e('b', { sinif: 'ka-yesil', metin: 'altının yetiyor!' }) : `${KUPA_FIYAT - k.altin} altın daha gerek`),
    g.esyalarim.length ? e('div', { sinif: 'ka-esyalar' }, g.esyalarim.map((x, i) => e('button', { type: 'button', sinif: 'ka-esya', disabled: g.esyaKullandi, tikla: () => { Y.secili = { i, adim: g.adim, yer: null }; yenile(); } }, simge(`e:${x}`), e('small', { metin: ESYALAR[x].ad })))) : null,
    k.gorev ? e('p', { sinif: 'ka-gorev' }, e('span', {}, e('b', { metin: 'Görev ' }), GOREVLER[k.gorev.id].ad), e('span', { sinif: 'ka-gorev-cubuk' }, gorevDolu(k.gorev)), e('b', { metin: `${Math.min(k.gorev.say, GOREVLER[k.gorev.id].n)}/${GOREVLER[k.gorev.id].n}` }), e('span', { sinif: 'ka-gorev-odul' }, simge('altin'), `+${GOREV_ODUL}`)) : null,
    g.sabitZar || g.cift ? e('button', { type: 'button', sinif: 'dugme dugme-ana genis ka-zar', tikla: () => yolla({ tip: 'zar' }) }, simge('zar'), g.sabitZar ? `${g.sabitZar} adım ilerle` : 'Üç Zar At')
      : e('div', { sinif: 'ka-zarlar' }, e('button', { type: 'button', sinif: 'dugme ka-tek', tikla: () => yolla({ tip: 'zar', tek: true }) }, e('span', { metin: 'Tek Zar' }), e('small', {}, '1-6 adım, ', e('b', { metin: `+${TEK_ZAR_ALTIN} altın` }))), e('button', { type: 'button', sinif: 'dugme dugme-ana ka-zar', tikla: () => yolla({ tip: 'zar' }) }, simge('zar'), 'İki Zar At'))];
}

const gorevDolu = (q) => { const i = e('i'); i.style.width = `${Math.min(100, (q.say / GOREVLER[q.id].n) * 100)}%`; return i; };
const kareSec = (resim, baslik, alt, tamam, hazir, onay, vazgec, orta = null) => [e('div', { sinif: 'ka-esya-bas' }, simge(resim), e('div', {}, e('b', { metin: baslik }), e('small', { role: 'status', metin: alt }))), orta, e('div', { sinif: 'ka-hedefler' }, dugme('Vazgeç', vazgec), dugme(tamam, onay, 'dugme-ana', { disabled: !hazir }))];
function mekanizmaPano(g, api, ben) {
  if (g.kim !== ben) return [bilgi(e('b', { metin: api.adlar[g.kim] }), ' düzeneği çalıştırıyor…')];
  if (gonderildi()) return [];
  const m = Y.mek?.adim === g.adim ? Y.mek : null, geri = () => { Y.mek = null; yenile(); }, sec = (h) => { Y.mek = null; yolla({ tip: 'mekanizma', ...h }); };
  if (m?.ne === 'top') return [e('div', { sinif: 'ka-esya-bas' }, simge('m:top'), e('div', {}, e('b', { metin: MEKANIZMA.top.ad }), e('small', { metin: 'Kime ateş edilsin?' }))), kisiSec(g.kisiler.flatMap((x, p) => (p === ben || x.cikti ? [] : [p])), () => true, (p) => sec({ ne: 'top', hedef: p })), dugme('Geri', geri, 'genis')];
  if (m?.ne === 'bariyer') return kareSec('m:bariyer', MEKANIZMA.bariyer.ad, m.yer === null ? 'Kapatacağın yola haritada ya da aşağıda dokun.' : `${ARAYOL.find((x) => x.ilk === m.yer).ad} 2 tur kapanacak.`, 'Yolu Kapat', m.yer !== null, () => sec({ ne: 'bariyer', yer: m.yer }), geri,
    e('div', { sinif: 'ka-yollar' }, ARAYOL.map((x) => dugme(x.ad, () => { m.yer = x.ilk; yenile(); }, m.yer === x.ilk ? 'dugme-ana' : '', { disabled: g.bariyer.some((b) => b.yer === x.ilk), 'aria-pressed': String(m.yer === x.ilk) }))));
  return [bilgi(e('b', { metin: 'Düzenek!' }), ' Hangi kolu çekiyorsun?'),
    e('div', { sinif: 'ka-raf' }, Object.entries(MEKANIZMA).map(([ne, x]) => e('button', { type: 'button', sinif: 'ka-mal-kart', disabled: ne === 'bariyer' && ARAYOL.every((q) => g.bariyer.some((b) => b.yer === q.ilk)), tikla: () => { if (ne === 'yengec') { sec({ ne }); return; } Y.mek = { ne, adim: g.adim, yer: null }; yenile(); } }, simge(`m:${ne}`), e('span', {}, e('b', { metin: x.ad }), e('small', { metin: x.anlat })))))];
}
function yonPano(g, api, ben) {
  if (g.kim !== ben) return [bilgi(e('b', { metin: api.adlar[g.kim] }), ' yolunu seçiyor…')];
  if (gonderildi()) return [];
  const l = yollar(g), YON = l.length > 2 ? ['Sola', 'Ortadan', 'Sağa'] : ['Sola', 'Sağa'];
  return [bilgi('Yol ayrımı · ', e('b', { metin: `${g.kalan} adımın kaldı` })),
    e('div', { sinif: 'ka-hedefler ka-kavsak' }, l.map(({ i, ilk3, ad: yolAdi, acik }, q) => { const n = dugme(YON[q], () => yolla({ tip: 'yon', yer: i }), '', { disabled: !acik }); n.append(e('span', { metin: yolAdi }), e('span', { sinif: 'ka-ilk3' }, ilk3.map((j) => simge(j === g.kupaYeri ? 'kupa' : `k:${g.kareler[j]}`))), e('small', { metin: acik ? `kupaya ${uzaklik(i, g.kupaYeri, g.bariyer) + 1} kare` : 'Yol kapalı' })); return n; }))];
}
function dukkanPano(g, api, ben) {
  if (g.kim !== ben) return [bilgi(e('b', { metin: api.adlar[g.kim] }), ' dükkânda alışverişte…')];
  if (gonderildi() || !g.dukkan) return [];
  const k = g.kisiler[ben], dolu = g.esyalarim.length >= ESYA_SINIRI;
  return [e('div', { sinif: 'ka-esya-bas' }, simge('k:dukkan'), e('div', {}, e('b', { metin: 'Dükkân' }), e('small', { metin: dolu ? 'Çantan dolu, eşya alamazsın.' : `${k.altin} altının var · çantanda ${g.esyalarim.length}/${ESYA_SINIRI} eşya` }))),
    e('div', { sinif: 'ka-raf' }, g.dukkan.map((id, i) => e('button', { type: 'button', sinif: 'ka-mal-kart', disabled: dolu || k.altin < ESYALAR[id].fiyat, tikla: () => yolla({ tip: 'al', i }) }, simge(`e:${id}`), e('span', {}, e('b', { metin: ESYALAR[id].ad }), e('small', { metin: ESYALAR[id].anlat })), e('strong', { 'aria-label': `${ESYALAR[id].fiyat} altın` }, simge('altin'), String(ESYALAR[id].fiyat))))),
    dugme('Almadan geç', () => yolla({ tip: 'al', i: -1 }), 'genis')];
}
const kontrolMetni = (m) => m.kontrolMetni ?? KONTROL[m.id === 'ucak' ? 'ucak' : m.kontrol] ?? '';
function hazirPano(g, api, ben) {
  const m = miniBul(g.mini.id), n = g.kisiler.filter((k) => !k.cikti).length, bek = g.kisiler.flatMap((k, p) => (k.cikti || g.hazir[p] || p === ben ? [] : [ad(p)])), mini = g.mod === 'mini', cesur = dugme('Cesur oyna', () => yolla({ tip: 'hazir', cesur: true }));
  cesur.append(e('small', { metin: 'ödül 2 kat, sonuncuysan −5' }));
  return [e('div', { sinif: 'ka-mini-kart' }, e('small', { metin: mini ? `Mini oyun ${g.tur} / ${g.turSayisi}` : 'Tur sonu mini oyunu' }), e('h2', { metin: m.ad }), e('p', { metin: m.yonerge }), e('p', { sinif: 'ka-kontrol', metin: kontrolMetni(m) }),
    g.bahis ? e('p', { sinif: 'ka-vurgu', metin: `Düello: ${ad(g.bahis.p)} ile ${ad(g.bahis.q)}, ${BAHIS} altın` }) : null, !mini && m.id === 'dev' ? e('p', { sinif: 'ka-vurgu', metin: 'En çok hasarı veren kupa kazanır' }) : null,
    e('small', { metin: `Ödüller: ${ODUL[Math.max(2, n)].map((x) => (!mini && g.tur > g.turSayisi - FINAL ? x * 2 : x)).join(' · ')} ${mini ? 'puan' : 'altın, birinciye eşya'}` })),
  g.hazir[ben] || gonderildi() ? bekliyor(bek, 'Başlıyor…') : e('div', { sinif: 'ka-hedefler' }, dugme('Hazırım', () => yolla({ tip: 'hazir' }), 'dugme-ana'), cesur)];
}
const beklePano = (g) => { const l = g.bitirdi.flatMap((b, p) => (b || g.kisiler[p].cikti ? [] : [ad(p)])); return [bekliyor(l, 'Sonuçlar geliyor…')]; };
function sonucPano(g, api, ben) {
  const m = miniBul(g.mini.id), ilk = g.sonuc.filter((x) => x.sira === 0), bek = g.kisiler.flatMap((k, p) => (k.cikti || g.hazir[p] || p === ben ? [] : [ad(p)])), b = g.bahisSonuc;
  return [e('div', { sinif: 'ka-mini-kart' }, e('h2', { metin: ilk.length > 1 ? 'Birincilik paylaşıldı!' : ilk[0].p === ben ? 'Kazandın!' : `${ad(ilk[0].p)} kazandı!` }),
    e('ol', { sinif: 'ka-sonuc' }, g.sonuc.map((x) => { const s = e('li', { sinif: x.p === ben ? 'ben' : '' }, e('span', { metin: `${x.sira + 1}` }), yuz(x.p), e('b', { metin: ad(x.p) }), e('small', { metin: (x.skor < 0 ? 'Bitiremedi' : m.yaz(x.skor)) + (x.cesur ? ' · cesur' : '') }), e('strong', { sinif: x.odul < 0 ? 'eksi' : '' }, `${x.odul < 0 ? '−' : '+'}${Math.abs(x.odul)}`, simge(g.mod === 'mini' ? 'puan' : 'altin'))); s.style.setProperty('--renk', RENKLER[x.p]); return s; })),
    g.devKupa >= 0 ? e('p', { sinif: 'ka-vurgu' }, simge('kupa'), `${ad(g.devKupa)} Dev Ahtapot'u kaçırdı: +1 kupa`) : null, b ? e('p', { sinif: 'ka-vurgu', metin: `Düelloyu ${ad(b.kazanan)} kazandı, ${b.miktar} altın aldı` }) : null),
  g.hazir[ben] || gonderildi() ? bekliyor(bek, 'Devam ediliyor…') : dugme('Devam', () => yolla({ tip: 'hazir' }), 'dugme-ana genis')];
}
const odulPano = (g) => [e('div', { sinif: 'ka-mini-kart ka-oduller' }, e('h2', { metin: 'Bitiş ödülleri' }), g.oduller.length ? g.oduller.map((o, i) => { const s = e('p', { sinif: 'ka-odul' }, yuz(o.p), e('span', {}, e('small', { metin: `${o.ad} (${o.deger}${o.ad.startsWith('Mini') ? ' birincilik' : ' hasar'})` }), e('b', { metin: `${ad(o.p)}: +1 kupa` })), simge('kupa')); s.style.animationDelay = `${0.6 + i * 2.2}s`; return s; }) : e('p', { metin: 'Bu sefer ödülü tek başına hak eden çıkmadı.' }))];
const bittiPano = (g) => [e('p', { sinif: 'ka-bilgi', metin: g.mod === 'mini' ? 'Puanlar mini oyunlardan toplanır.' : 'Puanlar kupa sayısıdır; eşitlikte altın belirler.' })];

// ---------------------------------------------------------------- mini oyun
const kayitliSkor = () => { const k = Y.api.ozel.al('skor'); return k?.adim === Y.g.adim ? k : null; };
function skorYolla() {
  const { g, api } = Y, k = kayitliSkor();
  if (!k || g.asama !== 'mini' || g.bitirdi[api.ben] || performance.now() - (Y.skorAn ?? -9999) < 3000) return;
  Y.skorAn = performance.now();
  api.hamle({ tip: 'skor', skor: k.skor });
}
function arenaBasla() {
  const { g, api, S } = Y;
  if (g.kisiler[api.ben].cikti || g.bitirdi[api.ben] || kayitliSkor()) return;
  const katilamaz = () => { api.ozel.koy('skor', { adim: g.adim, skor: 0 }); skorYolla(); };   // 3B çizemeyen telefon ötekileri bekletmesin
  if (!S) { katilamaz(); return; }
  Y.arenaHata = false;
  try {
    Y.arena = new Arena({ S, g, api, karakter, parca, yazi, sars, azalt, renkler: RENKLER, yolla: (i) => Y?.api.anlik(i),
      bitti(skor) { if (!Y || Y.g.asama !== 'mini') return; Y.api.ozel.koy('skor', { adim: Y.g.adim, skor }); Y.skorAn = 0; skorYolla(); },
      botBitti(botlar) { if (Y?.g.asama === 'mini') Y.api.hamle({ tip: 'skor', skor: kayitliSkor()?.skor ?? 0, botlar }); } });
  } catch (h) { console.error('mini oyun kurulamadı', h); Y.arena = null; katilamaz(); return; }
  Y.parcalar = []; Y.serit.replaceChildren(); Y.ustIz = ''; bilgiKapat();
  Y.oyunUst.hidden = false; Y.at.hidden = !ATISLI.includes(Y.arena.m.kontrol); Y.at.textContent = Y.arena.m.dugme ?? (Y.arena.m.id === 'ucak' ? 'ATEŞ' : 'AT');
  Y.alan.classList.add('ka-oyunda');
  sahne.geriSayim(Y.alan, { adimMs: 1000 });
}
function arenaBitir() {
  if (!Y.arena) return;
  Y.arena = null; Y.oyunUst.hidden = true; Y.at.hidden = true; Y.cubuk.hidden = true; Y.kam = null; Y.parcalar = [];
  Y.alan.classList.remove('ka-oyunda');
}
const CANLI = ['yagmur', 'supurge', 'savas', 'ucak', 'dev', 'balta'], PUANSIZ = ['buz', 'yagmur', 'labirent'];
function oyunUstCiz() {
  const a = Y.arena, { g } = Y, sn = Math.ceil(a.kalan), k = a.m.id === 'renk' && a.basladi ? renkTuru(a.dunya, a.t) : null, kopru = a.m.id === 'kopru' && a.basladi && !a.bitisAn ? (a.t < a.o.goster ? 'Yolu ezberle' : 'Şimdi geç!') : '';
  const kisiler = g.kisiler.map((x, p) => (x.cikti ? null : { p, ...a.canliSkor(p) }));
  const izi = JSON.stringify([sn, k?.hedef, k && a.t >= k.t1, kopru, kisiler, !!a.bitisAn]);
  if (Y.ustIz === izi) return;
  Y.ustIz = izi;
  const canli = CANLI.includes(a.m.id), puanli = !PUANSIZ.includes(a.m.id), renkKutu = k ? e('div', { sinif: 'ka-renk', metin: `${RENK.SIMGE[k.hedef]} ${RENK.ADLAR[k.hedef]}` }) : null;
  if (renkKutu) renkKutu.style.background = RENK.RENKLER[k.hedef];
  Y.oyunUst.replaceChildren(...[e('div', { sinif: 'ka-sure' + (sn <= 5 ? ' az' : ''), metin: sn }),
    e('div', { sinif: 'ka-canlilar' }, kisiler.filter(Boolean).map((x) => { const haklar = canli && !x.elendi && Number.isFinite(x.can) ? e('i', { sinif: 'ka-hak' }, Array.from({ length: kis(Math.round(x.can), 0, 8) }, () => e('i'))) : null, yazisi = x.vardi ? 'Bitti' : x.elendi && !puanli ? 'Elendi' : puanli ? `${x.puan ?? 0}${a.m.id === 'kizak' ? ' m' : ''}` : a.m.id === 'labirent' ? `%${x.puan}` : '', s = e('span', { sinif: `${x.elendi ? 'elendi' : ''} ${x.p === a.ben ? 'ben' : ''}` }, yuz(x.p), yazisi, haklar); s.style.borderColor = RENKLER[x.p]; return s; })),
    renkKutu, kopru ? e('div', { sinif: 'ka-renk ka-ipucu', metin: kopru }) : null,
    a.bitisAn ? e('div', { sinif: 'ka-renk ka-ipucu', metin: a.o.vardi ? 'Tamamladın!' : a.o.bitti ? 'Elendin, izliyorsun' : 'Süre doldu' }) : null].filter(Boolean));
}

// ---------------------------------------------------------------- modül
const modul = {
  id: 'kargasa', ad: 'Kargaşa Adası', emoji: '🏝️', ozet: 'Karakterini seç, korsan adasında zar at, arkadaşlarına fıçı yuvarla, mini oyunları kazan, kupaları topla.',
  nasil: `Zar at, yol ayrımlarında sağa ya da sola git, kupanın karesinden geçerken onu ${KUPA_FIYAT} altına al. En çok kupası olan kazanır. `
    + 'Eşyalarınla rakiplerini yavaşlat, haritaya kapan kur, düzenek karesinde kıyı topunu ateşle. '
    + `İstersen tek zar atıp az ilerler, ${TEK_ZAR_ALTIN} altın alırsın. Görevini bitirince ${GOREV_ODUL} altın kazanırsın. Hayalet Kaptan yolundakilerin altınını çalar; onun karesine varan sandığını kapar. `
    + `Her turun sonunda hep birlikte bir mini oyun oynanır; her ${DEV_ARALIK} turda bir Dev Ahtapot gelir.`,
  uzaktan: 'tam', veri: null, enAz: 2, enCok: 6, sonBekle: 900,
  ayarlar: [
    { id: 'mod', ad: 'Nasıl oynansın?', secenekler: [{ deger: 'tahta', ad: 'Ada ve mini oyunlar' }, { deger: 'mini', ad: 'Yalnız mini oyunlar' }], varsayilan: 'tahta' },
    { id: 'tur', ad: 'Oyun uzunluğu', secenekler: [{ deger: 12, ad: 'Kısa (~15 dk)' }, { deger: 24, ad: 'Normal (~30 dk)' }, { deger: 36, ad: 'Uzun (~45 dk)' }], varsayilan: 24 },
    { id: 'harita', ad: 'Ada', goster: (a) => a.mod !== 'mini', secenekler: [{ deger: 'ada', ad: 'Palmiye Koyu' }, { deger: 'gunbatimi', ad: 'Gün Batımı' }], varsayilan: 'ada' },
  ],
  ...KURAL,

  ciz(kok, g, api) {
    if (!Y || Y.kok !== kok || !Y.alan.isConnected) { if (Y) this.kapat(); kur(kok, g, api); }
    const once = Y.g.asama;
    Y.g = g; Y.api = api;
    const yeni = api.yeniOlaylar(g.olaylar);
    if (g.asama === 'mini') {
      if (Y.arena && Y.arena.adim !== g.adim) arenaBitir();
      // Bekleyen canlandırma varsa atlanır: mini oyun herkeste aynı anda başlar.
      if (mesgul()) { Y.aktif?.son?.(); Y.aktif = null; Y.kuyruk = []; kuyrukBitti(); }
      if (Y.arena) Y.arena.g = g; else arenaBasla();
    } else {
      if (Y.arena) arenaBitir();
      Y.kuyruk.push(...yeni.filter((o) => OLAY[o.ad]));
      if (g.asama === 'mini-sonuc' && once !== 'mini-sonuc') { const ben = g.sonuc.find((x) => x.p === api.ben); cal(ben?.sira === 0 ? 'zafer' : 'puan', { guc: 0.7 }); Y.kuyruk = Y.kuyruk.filter((o) => o.ad === 'tur'); }
      if (g.asama === 'bitti') { Y.aktif?.son?.(); Y.aktif = null; Y.kuyruk = []; }
    }
    if (!mesgul()) kuyrukBitti(); else { hudCiz(); panelCiz(); }
    dongu();
  },
  anlik(kok, koltuk, olay) { if (Y?.arena && olay && typeof olay === 'object') Y.arena.gelen(koltuk, olay); },
  otomatik(g, api) { if (Y) { Y.g = g; Y.api = api; skorYolla(); } },
  kapat() {
    if (!Y) return;
    cancelAnimationFrame(Y.istek); clearTimeout(Y.seritSaat); clearTimeout(Y.bilgiSaat); ISTEK.clear();
    document.removeEventListener('visibilitychange', Y.gorundu);
    removeEventListener('keydown', Y.tus); removeEventListener('keyup', Y.tus);
    Y.S?.kapat();
    Y = null;
  },
  // Sınama için
  durum: () => Y && { asama: Y.g.asama, kuyruk: Y.kuyruk.length, aktif: !!Y.aktif, arena: Y.arena && { id: Y.arena.m.id, t: Y.arena.t, o: Y.arena.o }, cizici: Y.S?.durum(), ekran: Y },
};
export default modul;
