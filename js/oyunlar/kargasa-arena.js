// Kargaşa Adası'nın mini oyun sahneleri ve yürütücüsü. Kurallar kargasa-mini.js içindedir; burada yalnız girdi, ağdan gelen gölgeler ve çizim var.
// Hepsi güneşli korsan adasında geçer: turkuaz deniz, kum, ahşap güverte, palmiye.
import { miniBul, rng, botKur, ADIM, BUZ, buzDurum, YAGMUR, SUPURGE, supurgeAci, KIZAK, AV, KULE, kuleKay, LAB, labYer, RENK, renkTuru, KOPRU, SAVAS, topYeri, topBitti, DEV, devZayif, okcuHedef, okcuNisan, BALTA, baltaAci, ucakYeri, katX } from './kargasa-mini.js';
import * as M from './kargasa-model.js';
import * as A from './kargasa-arena-model.js';
import { cal } from '../cekirdek/ses.js';

const FOV = 0.75, KARAKTER = 1.2, PI = Math.PI;
const yuv = (x) => Math.round(x * 100) / 100;
const sayi = (x, en = 6000) => (typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= en ? x : 0);
const kis = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), kar = (a, b, t) => a + (b - a) * t;
const has = (n) => { const q = Math.sin(n * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };
const ALTIN = [1, 0.76, 0.2], BEYAZ = [1, 1, 1], KUM = [0.93, 0.82, 0.56], ODUN = [0.7, 0.47, 0.25], KIZIL = [0.95, 0.16, 0.1], SU = [0.35, 0.8, 0.95], SUK = [[0.35, 0.8, 0.95], [0.85, 0.97, 1]], ATES = [[1, 0.5, 0.12], [1, 0.25, 0.08], [1, 0.82, 0.3]], DUMAN = [0.45, 0.45, 0.48], CEVIZ = [[0.5, 0.31, 0.17], [0.97, 0.94, 0.86]];
const DENIZ = [0.04, 1.0, 1.08];
// Saniyede kaç konum iletisi: kurucu hepsini dağıttığı için kişi arttıkça seyrelir.
const ILETI = { 2: 8, 3: 6, 4: 4.5, 5: 3.5, 6: 3 };
const LOGY = 3.3, LOGZ = -1.2;                      // dönen fıçının merkezi

// s: { S, g, api, karakter(p, x, y, z, ek), parca(x, y, z, renk, adet, ek), yazi(x, y, z, metin, sinif), sars(guc), yolla(iletiler), bitti(skor), botBitti(skorlar), azalt() }
export class Arena {
  constructor(s) {
    Object.assign(this, s);
    this.parca = (x, y, z, renk, adet, ek) => s.parca(x, y, z, renk, adet, { ag: M.topAgi('boya'), ...ek }); // damla, duman ve kıvılcımlar yuvarlak
    const { g, api } = s, n = g.kisiler.length;
    this.m = miniBul(g.mini.id); this.ben = api.ben; this.n = n; this.adim = g.adim;
    this.dunya = this.m.kur(rng(g.mini.tohum));
    this.o = this.m.oyuncu(this.dunya, this.ben, n);
    this.t = 0; this.bas = performance.now() + 3000; this.girdi = { x: 0, z: 0, dokun: false, yan: 0, sutun: null }; this.basili = false;
    this.bitisAn = 0; this.bildirildi = false; this.sonIleti = 0; this.giden = []; this.vuranlar = []; this.izler = {}; this.olmus = new Set(); this.bekle = [];
    this.kurucuBotu = this.m.canli && this.ben === (api.yoneten ?? 0);
    this.botlar = new Map(); this.uzak = new Map(); this.botSkor = {};
    this.boya = this.renkler.map(M.renkOku);
    g.kisiler.forEach((k, p) => {
      if (p === this.ben || k.cikti) return;
      if (k.bot && !this.m.canli) this.botlar.set(p, botKur(this.m, g.mini.tohum, p, n));
      else if (k.bot && this.kurucuBotu) this.botlar.set(p, { o: this.m.oyuncu(this.dunya, p, n), r: rng(g.mini.tohum + 31 * p), canli: true });
      else { const o = this.m.oyuncu(this.dunya, p, n); this.uzak.set(p, { x: o.x, z: o.z, y: o.y, yon: o.yon, tx: o.x, tz: o.z, ty: o.y, vx: 0, vz: 0, can: o.can, skor: 0, s: 0, ts: 0, hiz: 0, elendi: false, hareket: 0, satir: 0, atT: -9, geldi: 0 }); }
    });
    if (this.m.canli) this._herkes();
  }
  // Sahneye yakışan ışık: HAVA içindeki ad
  get hava() { return { labirent: 'gunbatimi', okcu: 'gunbatimi', dev: 'gunbatimi' }[this.m.id] ?? 'ada'; }
  get kalan() { return Math.max(0, this.m.sure - this.t); }
  get basladi() { return performance.now() >= this.bas; }
  canliSkor(p) { // puan şeridi için
    const o = p === this.ben ? this.o : this.botlar.get(p)?.o, u = this.uzak.get(p);
    if (o) return { elendi: o.bitti && !o.vardi, vardi: !!o.vardi, can: o.can, puan: this._kisa(o) };
    return u ? { elendi: u.elendi, vardi: u.vardi, can: u.can, puan: u.skor } : { elendi: true, can: 0, puan: 0 };
  }
  _kisa(o) { const id = this.m.id; return id === 'kizak' ? Math.round(o.s) : id === 'labirent' ? Math.max(0, 100 - Math.round((o.enAz / (this.basUzak ??= this.o.enAz || 1)) * 100)) : o.puan; }

  _herkes() {
    const h = this.dunya.herkes, koy = (p, x, z, vx, vz, elendi) => { h[p] = { x, z, vx, vz, elendi }; };
    koy(this.ben, this.o.x, this.o.z, this.o.vx, this.o.vz, this.o.bitti);
    for (const [p, b] of this.botlar) koy(p, b.o.x, b.o.z, b.o.vx, b.o.vz, b.o.bitti);
    for (const [p, u] of this.uzak) koy(p, u.x, u.z, u.vx, u.vz, u.elendi);
  }

  // ---- Her karede ----
  ilerle(dt) {
    const an = performance.now(), hedef = Math.min(this.m.sure, (an - this.bas) / 1000), { o, m, dunya } = this;
    if (hedef > 0) {
      while (this.t + ADIM <= hedef) {
        this.t += ADIM;
        if (m.canli) this._herkes();
        if (!o.bitti && !this.bitisAn) {
          o.olay = null;
          const g = { ...this.girdi, dokun: this.girdi.dokun || (m.kontrol === 'savas' && this.basili) };
          this.girdi.dokun = false; this.girdi.yan = 0; this.girdi.sutun = null;
          m.adim(dunya, o, g, this.t, ADIM);
          if (o.olay) this._olay(this.ben, o);
        }
        if (this.kurucuBotu) for (const [p, b] of this.botlar) {
          if (b.o.bitti) continue;
          b.o.olay = null;
          m.adim(dunya, b.o, m.bot(dunya, b.o, this.t, b.r) ?? {}, this.t, ADIM);
          if (b.o.olay) this._olay(p, b.o);
        }
      }
      if (!m.canli) for (const [p, b] of this.botlar) { const once = b.o.can, bitti = b.o.bitti; b.ilerle(this.t); if (b.o.can < once || (b.o.bitti && !bitti)) this._olay(p, { ...b.o, olay: b.o.vardi ? 'cikti' : b.o.bitti ? 'dustu' : 'vuruldu' }); }
      if (m.canli) dunya.toplar = dunya.toplar.filter((b) => { if (!topBitti(b, this.t)) return true; const [x, z] = topYeri(b, this.t); this.parca(x, 0.6, z, SUK, 9, { boy: 0.09 }); return false; });
    }
    const k = 1 - Math.exp(-dt * 9);
    for (const u of this.uzak.values()) {
      const x = u.x, z = u.z, gec = Math.min(0.25, (an - u.geldi) / 1000);
      u.x += (u.tx + u.vx * gec - u.x) * k; u.z += (u.tz + u.vz * gec - u.z) * k; u.y += (u.ty - u.y) * k;
      if (u.geldi && !u.elendi) u.s += u.hiz * dt + (u.ts + u.hiz * gec - u.s) * k * 0.5;
      const v = Math.hypot(u.x - x, u.z - z) / Math.max(dt, 0.001);
      u.hareket += (Math.min(1, v / 3) - u.hareket) * 0.2;
    }
    this._bitisBak(an);
    this._ilet(an);
  }
  _bitisBak(an) {
    if (!this.basladi) return;
    const { m, o } = this, sureDoldu = this.t + ADIM >= m.sure;
    const tekKaldim = m.canli && !o.bitti && this.n > 1 && this.dunya.herkes.every((h, p) => !h || p === this.ben || h.elendi);
    if (!this.bitisAn && (o.bitti || sureDoldu || tekKaldim)) this.bitisAn = an;
    // Kısa bir an kalsın ki düşüş ya da son hamle görülsün.
    if (this.bitisAn && !this.bildirildi && an - this.bitisAn > 1100) { this.bildirildi = true; this.bitti(m.skor(this.dunya, o)); }
    if (this.kurucuBotu && !this.botBildirildi && this.bildirildi && this.botlar.size && (sureDoldu || [...this.botlar.values()].every((b) => b.o.bitti) || this._ayakta() < 2)) {
      this.botBildirildi = true;
      this.botBitti(Object.fromEntries([...this.botlar].map(([p, b]) => [p, m.skor(this.dunya, b.o)])));
    }
  }
  _ayakta() { return this.dunya.herkes.filter((h) => h && !h.elendi).length; }

  _olay(p, o) {
    const benim = p === this.ben, { api } = this, id = this.m.id, [x, y, z] = this._yeri(p) ?? [o.x, o.y, o.z], ti = (l) => { if (benim) api.titret(l); };
    const ses = (ad, s) => { if (benim) cal(ad, s); }, de = (m, iyi = true, a = x, b = y + 1.5, c = z) => { if (benim) this.yazi(a, b, c, m, iyi ? 'ka-iyi' : 'ka-kotu'); };
    if (o.olay === 'vuruldu') {
      if (id === 'ucak') { this._patla(x, y, z, 14); ses('ucakVur'); } else if (id === 'balta') { if (benim) this.parca(0, LOGY - 1.7, LOGZ + 0.3, ATES, 14, { boy: 0.07 }); } else this.parca(x, y + 0.8, z, id === 'yagmur' ? CEVIZ : id === 'savas' || id === 'kopru' ? SUK : [ALTIN, BEYAZ], 14);
      if (benim) { if (id !== 'ucak') cal({ kopru: 'buzKir', balta: 'demir', savas: 'su' }[id] ?? 'yumruk'); this.sars(id === 'balta' ? 0.12 : 0.28); de({ kopru: 'Yanlış cam!', tirmanis: 'Düştün!', balta: 'Çarptı! −1 ❤️' }[id] ?? '−1 ❤️', false); }
      ti([60, 30, 60]);
    }
    if (o.olay === 'dustu') { const s = ['buz', 'renk', 'kopru'].includes(id); if (id === 'ucak') { this._patla(x, y, z, 36); ses('patlama'); } else this.parca(x, y + 0.3, z, s ? SUK : [ALTIN, BEYAZ], 20, s ? { yukari: 5 } : {}); if (benim) { if (id !== 'ucak') cal(s ? 'su' : 'dus', { guc: 0.8 }); this.sars(0.4); } ti([120, 40, 160]); }
    if (o.olay === 'zipladi') ses('hop', id === 'tirmanis' ? { guc: 0.5 } : undefined);
    if (o.olay === 'aldi' || o.olay === 'altin') {
      const b = o.olay === 'altin'; ses(b ? 'puan' : 'para', { guc: 0.7 }); ti(15);
      this.parca(x, y + 0.7, z, b && id === 'av' ? [0.75, 0.4, 1] : ALTIN, 10, { boy: 0.08, par: 0.3 });
      de(id === 'kizak' ? 'HIZ!' : id === 'ucak' ? (b ? '+1' : '+1 ❤️') : b ? '+3' : '+1');
    }
    if (o.olay === 'bomba') { ses('patlama', { guc: 0.5 }); this._patla(x, y + 0.4, z, 18); if (benim) this.sars(0.4); de('−2', false); ti([80, 30, 80]); }
    if (o.olay === 'tam') {
      ses('puan'); ti(25);
      if (id === 'tirmanis') { de('Hoop!'); this.parca(x, y + 0.1, z, [ALTIN, BEYAZ], 16, { boy: 0.09, par: 0.3 }); } else if (id === 'kule') { const b = o.bl.at(-1), h = o.bl.length * KULE.KAT; de('TAM!', true, b.x, h, b.z); if (benim) this.parca(b.x, h, b.z, [ALTIN, BEYAZ], 16, { boy: 0.1, par: 0.3 }); } else if (id === 'ucak') { de('+2'); this.parca(x, y, z - 0.6, [ALTIN, BEYAZ], 14, { boy: 0.08, par: 0.3 }); }
    }
    if (id === 'okcu' && benim && ['tam', 'koydu', 'iska'].includes(o.olay)) { cal('patlama', { guc: 0.35 }); this.sars(0.1); this.bekle.push(o.oklar.at(-1)); this._topDuman = true; } else if (o.olay === 'koydu') {
      if (id === 'balta') { ses('sapla'); if (benim) { this.balVur = this.t; this.parca(0, LOGY - 1.45, LOGZ + 0.2, ODUN, 9, { boy: 0.07, par: 0 }); } } else { ses('konma', { guc: 0.6 }); if (id === 'kule' && benim) { const b = o.bl.at(-1); this.parca(b.x, (o.bl.length - 1) * KULE.KAT, b.z + b.d / 2, [0.95, 0.9, 0.8], 6, { boy: 0.1, par: 0, yukari: 1 }); } }
      ti(12);
    }
    if (o.olay === 'gecti' && benim) { if (id === 'supurge') cal('tik'); else { if (id === 'tirmanis') de(`${Math.floor(o.puan / 10) * 10} metre!`); cal('dogru', { guc: 0.6 }); ti(20); if (id === 'balta') { cal('sapla'); this.balVur = this.t; this.parca(0, LOGY, LOGZ, [ODUN, [0.5, 0.32, 0.16], ALTIN], 34, { boy: 0.22, hiz: 4, par: 0 }); de('Fıçı doldu!', true, 0, LOGY, LOGZ); } } }
    if (o.olay === 'carpti') { ses('yumruk'); this.parca(x, 0.7, z, SUK, 20); if (benim) this.sars(0.35); ti([70, 20, 70]); }
    if (o.olay === 'cikti') { ses('dogru'); ti([30, 30, 60]); this.parca(x, 1, z, [ALTIN, BEYAZ], 24, { boy: 0.09, par: 0.3 }); }
    if (o.olay === 'isabet') { this.devVur = this.t; const k = o.atislar.find((a) => Math.abs(a.t + DEV.UCUS - this.t) < 0.05), w = k?.i >= 0; ses('devVur', { guc: w ? 0.8 : 0.4 }); if (k) { const [a, b, c] = this._devNokta(k.i, k.x); this.parca(a, b, c, w ? ATES : SUK, w ? 14 : 6, { par: 0.2, boy: 0.12 }); de(`+${k.hasar}`, w, a, b + 0.4, c); } }
    if (o.olay === 'dusman') { const v = o.vurulan.at(-1), n = v && this.dunya.nesne[v.i]; if (n) { const [a, b] = ucakYeri(n, this.t), c = -(n.s - o.s); this._patla(a, b, c, 22); ses('patlama', { guc: 0.45 }); if (n.tip === 'dusman') de('+3', true, a, b + 0.5, c); } }
    if (o.olay === 'atti') { if (this.m.canli) { cal('firlat', { guc: benim ? 0.7 : 0.35 }); if (benim || this.kurucuBotu) this.giden.push(o.atis); } else ses(id === 'ucak' ? 'makineli' : 'firlat', { guc: id === 'ucak' ? 0.4 : 0.6 }); }
    if (this.m.canli && (o.olay === 'vuruldu' || o.olay === 'dustu') && o.vuran !== undefined) { this._isabet(o.vuran); this.vuranlar.push(o.vuran); if (!benim) cal('su', { guc: 0.4 }); o.vuran = undefined; }
  }
  _patla(x, y, z, n) { this.parca(x, y, z, ATES, n, { boy: 0.24, hiz: 4, yukari: 3, agir: 4, par: 0.5 }); this.parca(x, y, z, DUMAN, Math.ceil(n / 2), { boy: 0.34, hiz: 2, yukari: 3, agir: -1, par: 0 }); }
  // İsabeti alan telefon bildirir; puanı atan sayar.
  _isabet(kim) {
    if (kim === this.ben) { this.o.puan++; cal('puan', { guc: 0.7 }); this.yazi(this.o.x, 1.7, this.o.z, '+10 İsabet!', 'ka-iyi'); } else if (this.kurucuBotu && this.botlar.has(kim)) this.botlar.get(kim).o.puan++;
  }

  // ---- Ağ: yalnız görüntü için; kaybolan ileti sonucu bozmaz ----
  _ilet(an) {
    if (this.n - (this.kurucuBotu ? this.botlar.size : [...this.botlar.keys()].length) < 2) return;     // karşıda yalnız bot var
    if (an - this.sonIleti < 1000 / (ILETI[this.n] ?? 3)) return;
    this.sonIleti = an;
    const { o } = this, id = this.m.id, i = { m: this.adim, k: [yuv(o.x), yuv(o.z), yuv(o.y), yuv(o.yon), yuv(o.vx), yuv(o.vz)], s: this._kisa(o), c: o.can, e: o.bitti ? (o.vardi ? 2 : 1) : 0 };
    if (id === 'kopru') i.r = [o.satir, o.sutun ?? 1];
    if (id === 'ucak' || id === 'kizak') i.y = [yuv(o.s), yuv(o.hiz)];                                     // yoldaki yeri ve hızı
    if (this.giden.length) i.a = this.giden.splice(0, 4).map((b) => [yuv(b.x), yuv(b.z), yuv(b.a), yuv(b.b), b.kim]);
    if (this.vuranlar.length) i.v = this.vuranlar.splice(0, 4);
    if (this.kurucuBotu && this.botlar.size) i.b = [...this.botlar].map(([p, b]) => [p, yuv(b.o.x), yuv(b.o.z), yuv(b.o.yon), yuv(b.o.vx), yuv(b.o.vz), b.o.can, b.o.bitti ? 1 : 0, b.o.puan]);
    this.yolla(i);
  }
  gelen(koltuk, i) {
    if (!i || i.m !== this.adim) return;
    const al = (p, x, z, y, yon, vx, vz, can, e, s) => {
      const u = this.uzak.get(p);
      if (!u) return;
      if (e && !u.elendi && !u.vardi) { const [a, b, c] = this._yeri(p) ?? [u.x, 0, u.z]; this.parca(a, b + 0.8, c, [ALTIN, BEYAZ], 14); }
      Object.assign(u, { tx: sayi(x, 20), tz: sayi(z, 20), ty: sayi(y, 400), yon: sayi(yon, 10), vx: sayi(vx, 20), vz: sayi(vz, 20), can: sayi(can, 9), elendi: e === 1, vardi: e === 2, skor: sayi(s), geldi: performance.now() });
    };
    if (Array.isArray(i.k)) al(koltuk, i.k[0], i.k[1], i.k[2], i.k[3], i.k[4], i.k[5], i.c, i.e, i.s);
    const u = this.uzak.get(koltuk);
    if (u && Array.isArray(i.r)) Object.assign(u, { satir: Math.max(0, Math.round(sayi(i.r[0], 12))), sutun: kis(Math.round(sayi(i.r[1], 2)), 0, 2) });
    if (u && Array.isArray(i.y)) Object.assign(u, { ts: Math.max(0, sayi(i.y[0])), hiz: kis(sayi(i.y[1], 60), 0, 30) });
    const botu = (p) => koltuk === (this.api.yoneten ?? 0) && this.g.kisiler[p]?.bot;
    if (this.m.canli && koltuk === (this.api.yoneten ?? 0) && Array.isArray(i.b)) for (const b of i.b.slice(0, 5)) if (Array.isArray(b) && botu(b[0])) al(b[0], b[1], b[2], 0, b[3], b[4], b[5], b[6], b[7], b[8]);
    if (this.m.canli && Array.isArray(i.a)) for (const a of i.a.slice(0, 4)) if (Array.isArray(a) && (a[4] === koltuk || botu(a[4]))) { this.dunya.toplar.push({ x: sayi(a[0], 8), z: sayi(a[1], 8), a: sayi(a[2], 1), b: sayi(a[3], 1), t: this.t, kim: a[4] }); const k = this.uzak.get(a[4]); if (k) k.atT = this.t; cal('firlat', { guc: 0.35 }); }
    if (this.m.canli && Array.isArray(i.v)) for (const v of i.v.slice(0, 4)) this._isabet(v);
  }

  // ---- Kamera ----
  _yeri(p) { return this.izler[p]; }
  _yumusa(ad, h, k = 0.08) { return (this[ad] = (this[ad] ?? h) + (h - (this[ad] ?? h)) * k); }
  kamera(oran) {
    const { o, m } = this, uz = (en) => en / 2 / (Math.tan(FOV / 2) * Math.min(oran, 0.95)), yukari = (en, aci, x = 0, z = 0, y = 0) => { const u = uz(en); return { goz: [x, y + Math.sin(aci) * u, z + Math.cos(aci) * u], hedef: [x, y, z], fov: FOV, sis: [u + 14, u + 70] }; }, dar = (en, f) => 2 * Math.atan(Math.min(1.1, en / 2 / f / Math.min(oran, 0.95)));
    switch (m.id) {
      case 'kizak': return { goz: [o.x * 0.55, 4.6, 7.4], hedef: [o.x * 0.35, 0.8, -5.5], fov: 0.95, sis: [40, 100], golge: { x: 0, z: -7, r: 12 }, hizli: true };
      case 'kule': { const y = this._yumusa('kulY', Math.max(0, o.bl.length - 3) * KULE.KAT); return { goz: [6.2, y + 7.2, 10], hedef: [0, y + 0.9, 0], fov: 0.86, sis: [34, 100], golge: { x: 0, z: 0, r: 10 }, hizli: true }; }
      case 'labirent': return { ...yukari(10.4, 1.2, 0, 0.3), golge: { x: 0, z: 0, r: 9 } };
      case 'kopru': { const z = this._yumusa('kopZ', 3 - o.satir * KOPRU.BOY, 0.07), u = this.dunya.yollar[o.sev].length; return { goz: [0, 8.2, z + 7], hedef: [0, 0, z - Math.min(3.4, u * 0.42)], fov: 0.86, sis: [34, 100], golge: { x: 0, z: z - 2, r: 10 }, hizli: true }; }
      case 'dev': return { goz: [o.x * 0.25, 6.8, 11.6], hedef: [o.x * 0.12, 1.75, -2.6], fov: dar(9.6, 11.8), sis: [34, 100], golge: { x: 0, z: -2, r: 10 } };
      case 'okcu': return { goz: [Math.sin(this.t * 0.8) * 0.03, 2.15 + Math.sin(this.t * 1.3) * 0.02, 1.5], hedef: [0, 2.05, -9], fov: dar(7.6, 10.4), sis: [34, 110], golge: { x: 0, z: -6, r: 10 } };
      case 'balta': return { goz: [0.5, 2.5, 7.4], hedef: [0, 2.35, LOGZ], fov: dar(5.4, 8.6), sis: [34, 110], golge: { x: 0, z: 0, r: 7 } };
      case 'tirmanis': return { goz: [0, 3.4, 10], hedef: [0, 2.1, 0], fov: dar(5.6, 10), sis: [40, 110], golge: { x: 0, z: 0, r: 9 } };
      case 'ucak': return { goz: [o.x * 0.72, o.y * 0.78 + 1.85, 5.6], hedef: [o.x * 0.82, o.y * 0.72 + 0.75, -9], fov: 1.05 + kis((o.hiz - 13) / 60, 0, 0.12), sis: [55, 112], golge: { x: 0, z: -9, r: 15 }, hizli: true };
      default: return { ...yukari({ buz: 11.8, renk: 10.8 }[m.id] ?? 10.6, 0.92, o.bitti ? 0 : o.x * 0.14, 0.1), golge: { x: 0, z: 0, r: 9 } };
    }
  }

  // ---- Çizim ----
  // Bütün oyuncular: o ya da u üzerinden ortak biçim. at: 0-1 savurma
  *_kisiler() {
    const at = (s) => { const q = (this.t - s) / 0.34; return q >= 0 && q < 1 ? Math.max(0.01, q) : 0; };
    for (let p = 0; p < this.n; p++) {
      if (this.g.kisiler[p].cikti) continue;
      const o = p === this.ben ? this.o : this.botlar.get(p)?.o, u = this.uzak.get(p), dv = this.m.id === 'dev';
      if (o) yield { p, x: o.x, y: o.y, z: o.z, yon: o.yon, hareket: Math.min(1, Math.hypot(o.vx, o.vz) / 3.5), elendi: o.bitti && !o.vardi, vardi: o.vardi, son: o.son, dok: this.t < o.dok, o, puan: o.puan, s: o.s ?? 0, at: at(o.sonAtis ?? o.atisT ?? -9) };
      else if (u) { if (u.elendi && !u.son) u.son = this.t; yield { p, x: u.x, y: u.y, z: u.z, yon: u.yon, hareket: u.hareket, elendi: u.elendi, vardi: u.vardi, son: u.son, u, puan: u.skor, s: u.s, at: dv && this.t > 0.6 && !u.elendi ? at(this.t - ((this.t + p * 0.13) % 0.6)) : at(u.atT) }; }
    }
  }
  _karakterler(ek = {}) {
    for (const k of this._kisiler()) {
      const d = k.elendi ? this.t - k.son + (this.t + ADIM >= this.m.sure ? 9 : 0) : 0;
      if (k.elendi && d > 1.2) { delete this.izler[k.p]; continue; }
      const y = k.elendi ? k.y - d * d * 7 : k.y, f = [k.x, y, k.z];
      this.izler[k.p] = f;
      if (k.dok && Math.floor(this.t * 14) % 2) continue;                                        // vurulunca yanıp söner
      this.karakter(k.p, f[0], f[1], f[2], { aci: k.yon, hareket: k.hareket, o: KARAKTER, egX: k.elendi ? d * 3 : 0, sevin: k.vardi, havada: k.y > 0.05, at: k.at, ...ek.ek });
    }
    if (!this.o.bitti) { const r = ek.halka ?? 0.46; this.S.koy(M.halkaAgi('boya'), this.o.x, 0.03, this.o.z, { ox: r, oy: 0.6, oz: r, renk: BEYAZ, par: 0.15 }); }
  }
  _bir(ad) { if (this.olmus.has(ad)) return false; this.olmus.add(ad); return true; }
  ciz() { this['_' + this.m.id](this.S, Math.max(0, this.t)); }
  _an() { return (performance.now() / 1000) % 1000; }
  _mesale(x, z, o = 1.5, y = 0, isik = 0) {
    const { S } = this, a = this._an() + x * 3 + z, ti = 0.9 + Math.sin(a * 11) * 0.08;
    S.koy(M.mangalAgi(), x, y, z, { o }); S.koy(M.alevAgi(), x, y + 0.6 * o, z, { ox: o * 0.9, oy: o * 0.8 * ti, oz: o * 0.9, aci: a * 2, egZ: Math.sin(a * 5) * 0.1, renk: [0.95, 0.42, 0.06] });
    if (isik) S.isik(x, y + 0.9 * o, z, isik * ti, [2.6, 1.2, 0.4]);
  }
  _deniz(y = -0.5) { this.S.koy(M.denizAgi(), 0, y, 0, { renk: DENIZ, par: -1 }); }
  _golge(x, z, r, u) { // tehlike işareti: dolan kırmızı alan
    const { S } = this, v = 0.5 + 0.5 * Math.sin(this.t * 16);
    S.koy(M.diskAgi('boya'), x, 0.012, z, { ox: r, oy: 0.012, oz: r, renk: [0.95, 0.5, 0.4] }); S.koy(M.diskAgi('boya'), x, 0.02, z, { ox: r * u, oy: 0.014, oz: r * u, renk: [0.95, 0.16, 0.1], par: 0.08 * v }); S.koy(M.halkaAgi('boya'), x, 0.03, z, { ox: r, oy: 0.8, oz: r, renk: [0.85, 0.05, 0.03] });
  }
  _palmiye(x, y, z, o, a = 0) { const e = Math.sin(this._an() * 1.1 + x) * 0.025; this.S.koy(a % 2 ? M.palmiye2Agi() : M.palmiyeAgi(), x, y, z, { o, aci: a * 1.9, egZ: e, egX: e * 0.6 }); }
  // Uzaktaki adalar, gemi ve bulutlar
  _ufuk(y = -0.5) {
    const { S } = this, a = this._an();
    for (const [x, z, o, i] of [[-15, -30, 2.4, 0], [13, -38, 3, 1], [30, -24, 2.2, 2], [-34, -20, 2.4, 3]]) { S.koy(A.adacikAgi(), x, y, z, { o, aci: i * 2 }); for (let k = 0; k < 3; k++) this._palmiye(x + (k - 1) * o * 1.9, y + 0.3, z + o * (2 + k % 2 * 0.3), 1.5 * o, i + k); }
    S.koy(M.gemiAgi(), -4 + Math.sin(a * 0.05) * 4, y - 0.1 + Math.sin(a) * 0.08, -27, { o: 2, aci: 1.9, egZ: Math.sin(a * 0.9) * 0.04 });
    for (const [x, h, z, o] of [[-13, 13, -45, 3.6], [10, 17, -52, 4.6], [27, 12, -40, 3.4], [-30, 16, -42, 4]]) S.koy(A.bulutAgi(), x + Math.sin(a * 0.03 + x) * 2, h, z, { o, renk: BEYAZ, par: 0.12 });
  }
  // Kumsaldaki ahşap güverte: çevrede palmiyeler, fıçılar, flamalar
  _meydan(R, { arka = true } = {}) {
    const { S } = this, k = R + 0.35, a = this._an();
    this._deniz(-0.62); this._ufuk(-0.62);
    S.koy(A.kumAdaAgi(), 0, -0.38, 0, { ox: k * 1.5, oy: 1.6, oz: k * 1.5 }); const kp = k * 1.44 + Math.sin(a * 0.9) * 0.08; S.koy(A.kopukAgi(), 0, -0.5, 0, { ox: kp, oy: 1, oz: kp });
    S.koy(A.guverteAgi(), 0, 0, 0, { ox: k, oy: 1.6, oz: k }); S.koy(A.kenarAgi(), 0, 0.02, 0, { ox: k, oy: 3, oz: k });
    for (let i = 0; i < 12; i++) { const q = (i / 12) * PI * 2 + 0.26; S.koy(A.kazikAgi(), Math.cos(q) * (k + 0.12), -0.05, Math.sin(q) * (k + 0.12), { ox: 1.1, oy: 0.95, oz: 1.1 }); }
    if (!arka) return;
    for (const [q, i] of [[1.08, 0], [1.24, 1], [1.76, 2], [1.93, 3]]) this._palmiye(Math.cos(q * PI) * (k + 1.35), -0.2, Math.sin(q * PI) * (k + 1.35), 2.5 + (i % 2) * 0.4, i);
    for (const [q, i] of [[1.38, 0], [1.42, 1], [1.62, 2]]) { const x = Math.cos(q * PI) * (k + 0.95), z = Math.sin(q * PI) * (k + 0.95); S.koy(M.ficiAgi(), x, 0.3, z, { o: 1.5, aci: i }); }
    S.koy(M.kulubeAgi(), 0.2, 0.1, -(k + 2.2), { o: 1.5 }); S.koy(M.sandikAgi(), Math.cos(1.57 * PI) * (k + 1), -0.12, -(k + 0.95), { o: 2, aci: -0.3 });
    for (const [x, z] of [[-1, 0.5], [1, 0.62]]) { S.koy(M.caliAgi(), x * (k + 1), -0.15, z * 2, { o: 1.8, aci: x }); S.koy(M.tropikKayaAgi(), x * (k + 1.3), -0.2, z * 5, { o: 1.8, aci: x * 2 }); }
    for (const s of [-1, 1]) { const x = s * 2.35, z = -k * 0.93; S.koy(A.flamaAgi(), x, 2.35, z + 0.3, { aci: -s * 0.42, ox: 1.12, egZ: s * 0.02 }); S.koy(A.direkAgi(), s * 4.45, -0.2, z + 1.25, { ox: 0.7, oy: 2.7, oz: 0.7 }); } S.koy(A.direkAgi(), 0.15, -0.2, z0(k), { ox: 0.7, oy: 2.7, oz: 0.7 });
  }

  _buz(S, t) {
    const a = this._an(), en = BUZ.N * BUZ.KARO / 2;
    this._deniz(-0.75); this._ufuk(-0.75);
    for (let i = 0; i < 16; i++) { const y = i % 4, k = Math.floor(i / 4), q = -en - 0.2 + (y / 3) * (en * 2 + 0.4) * 0.999, [x, z] = k === 0 ? [q, -en - 0.2] : k === 1 ? [en + 0.2, q] : k === 2 ? [-q, en + 0.2] : [-en - 0.2, -q]; if (y < 3) S.koy(A.kazikAgi(), x, 0, z, { o: 1.15 }); }
    for (let i = 0; i <= BUZ.N; i++) for (let j = 0; j <= BUZ.N; j++) if ((i + j) % 2 === 0) S.koy(A.direkAgi(), (i - 3) * BUZ.KARO, -1.6, (j - 3) * BUZ.KARO, { ox: 0.75, oy: 1.4, oz: 0.75 });
    S.koy(M.sandalAgi(), -6.2, -0.7 + Math.sin(a) * 0.05, -4.4, { o: 1.8, aci: 0.6, egZ: Math.sin(a * 1.2) * 0.06 }); S.koy(M.sandalAgi(), 6.1, -0.7 + Math.sin(a + 2) * 0.05, -2, { o: 1.7, aci: -0.4, egZ: Math.sin(a * 1.1 + 1) * 0.06 });
    for (const [x, z] of [[-6, 2], [5.9, 3.6], [2.4, -7]]) S.koy(A.samandiraAgi(), x, -0.62 + Math.sin(a * 1.3 + x) * 0.07, z, { o: 1.1, egZ: Math.sin(a + x) * 0.12 });
    S.koy(A.kumAdaAgi(), -1.5, -0.85, -9.6, { ox: 5.5, oy: 2, oz: 2.6 }); for (const [x, i] of [[-4.4, 0], [-1.2, 1], [1.6, 2]]) this._palmiye(x, -0.6, -9.5, 2.8, i); S.koy(M.tropikKayaAgi(), 0.2, -0.6, -8.7, { o: 2 });
    for (let i = 0; i < BUZ.N * BUZ.N; i++) {
      const x = ((i % BUZ.N) - 2.5) * BUZ.KARO, z = (Math.floor(i / BUZ.N) - 2.5) * BUZ.KARO, d = buzDurum(this.dunya, i, t);
      let y = 0, sx = 0, eg = 0;
      if (d === 2) {
        let g = 0, no = 0;
        this.dunya.dalga.forEach((w, k) => { const q = t - w.t - w.uyari; if (q >= 0 && q < BUZ.INIK && w.l.includes(i)) { g = Math.max(g, q); no = k; } });
        if (this._bir('b' + no + '_' + i)) { this.parca(x, 0, z, ODUN, 3, { boy: 0.13, par: 0 }); if (this._bir('bs' + no)) cal('konma', { guc: 0.5 }); }
        if (g > 0.33 && this._bir('s' + no + '_' + i)) this.parca(x, -0.6, z, SUK, 4, { boy: 0.12, yukari: 4 });
        const don = g >= BUZ.INIK - 0.3; y = don ? -((BUZ.INIK - g) / 0.3) * 1.1 : -g * g * 6; eg = don ? 0 : g * 1.2;
        if (y < -1.6) continue;
      } else if (d > 0) { sx = Math.sin(t * 46 + i) * 0.045 * (0.4 + d); eg = Math.sin(t * 31 + i) * 0.03 * d; }
      const u = d > 0 && d < 2, ton = 0.94 + has(i + 3) * 0.12, r = u ? [0.95, 0.62 - d * 0.44, 0.3 - d * 0.22] : (i + Math.floor(i / BUZ.N)) % 2 ? [0.86 * ton, 0.62 * ton, 0.37 * ton] : [0.76 * ton, 0.52 * ton, 0.3 * ton];
      S.koy(A.karoIskeleAgi(), x + sx, y, z + sx * 0.6, { ox: BUZ.KARO, oy: 1.3, oz: BUZ.KARO, aci: (i + Math.floor(i / BUZ.N)) % 2 ? PI / 2 : 0, egX: eg * (i % 2 ? 1 : -1), egZ: eg * 0.7, renk: r, par: u ? 0.12 * d : 0 });
    }
    this._karakterler();
  }
  _yagmur(S, t) {
    this._meydan(YAGMUR.R);
    this.dunya.top.some((b, i) => {
      const k = b.t - t, r = b.r * 0.74, gul = i % 3 === 2;
      if (k > YAGMUR.UYARI) return true;
      const ag = gul ? M.topAgi('boya') : A.cevizAgi(), rk = gul ? [0.16, 0.18, 0.23] : BEYAZ;
      if (k > 0) { this._golge(b.x, b.z, b.r, 1 - k / YAGMUR.UYARI); S.koy(ag, b.x, k * 14 + r, b.z, { o: r, renk: rk, aci: i, egX: t * 6 }); } else if (k > -0.7) {
        if (this._bir('y' + i)) { this.parca(b.x, 0.3, b.z, gul ? [[0.3, 0.32, 0.38], ODUN] : CEVIZ, 10, { boy: 0.15, par: 0 }); cal('yumruk', { guc: 0.3 }); if (Math.hypot(b.x - this.o.x, b.z - this.o.z) < 2.6) this.sars(0.12); }
        const g = -k / 0.7, ez = Math.max(0, 1 - g * 6); S.koy(ag, b.x + g * 1.2, r * (1 - ez * 0.35) + Math.sin(kis(g * 1.3) * PI) * 1.2, b.z + g * 0.6, { ox: r * (1 + ez * 0.25) * (1 - g ** 4), oy: r * (1 - ez * 0.35) * (1 - g ** 4), oz: r * (1 + ez * 0.25) * (1 - g ** 4), renk: rk, aci: i, egX: g * 9 }); // zıplayıp kaybolur
      }
      return false;
    });
    this._karakterler();
  }
  _supurge(S, t) {
    this._meydan(4.4);
    const a = supurgeAci(t), cift = t > SUPURGE.CIFT, uyari = !cift && t > SUPURGE.CIFT - 1.6;
    S.koy(A.milAgi(), 0, 0, 0, { aci: -a });
    for (const [q, var2] of [[0, true], [PI, cift || uyari]]) if (var2) S.koy(A.serenAgi(), 0, 0.33, 0, { ox: q && uyari ? kis((t - SUPURGE.CIFT + 1.6) / 1.6) : 1, oy: 1.1, oz: 1.1, aci: -(a + q), egX: 0 });
    if (uyari && this._bir('cift')) { cal('demir'); this.yazi(0, 1.6, 0, 'İkinci direk geliyor!', 'ka-kotu'); }
    this._karakterler();
  }
  _kizak(S, t) {
    const s = this.o.s, a = this._an();
    this._deniz(-0.16);
    for (const [q, o, i] of [[0, 2, 0], [1, 2.6, 1], [2, 2.1, 2], [3, 2.8, 3], [4, 2.2, 4], [5, 2.5, 5]]) { const D = 132, z = -((((q * 22 + 10 - s * 1) % D) + D) % D) + 12, x = (i % 2 ? 1 : -1) * (12 + has(i) * 6); S.koy(A.adacikAgi(), x, -0.2, z, { o, aci: i }); for (let k = 0; k < 2; k++) this._palmiye(x - Math.sign(x) * o * (2.1 + k * 0.4), 0, z + (k - 0.5) * o * 2, 1.4 * o, i + k); }
    for (const [x, h, z, o] of [[-13, 15, -80, 6], [14, 20, -90, 7]]) S.koy(A.bulutAgi(), x, h, z, { o, renk: BEYAZ, par: 0.12 });
    for (let k = Math.floor(s / 2.2) - 3; k < s / 2.2 + 32; k++) { // köpük çizgileri kızakla birlikte akar
      const z = -(k * 2.2 - s), f = has(k); S.koy(M.topAgi('boya'), (f - 0.5) * 13, -0.12, z, { ox: 0.3 + has(k + 5) * 0.5, oy: 0.035, oz: 0.07, renk: [0.8, 0.97, 1] });
      if (k % 3 === 0) for (const x of [-1, 1]) S.koy(k % 9 === 0 ? A.samandiraAgi() : M.topAgi('boya'), x * 2.75, k % 9 === 0 ? 0 : -0.02 + Math.sin(a * 2 + k) * 0.03, z, k % 9 === 0 ? { o: 0.75 } : { o: 0.13, renk: k % 2 ? KIZIL : BEYAZ });
      for (const x of [-0.8, 0.8]) S.koy(M.kupAgi('boya'), x, -0.02, z, { ox: 0.05, oy: 0.02, oz: 0.7, renk: [0.72, 0.95, 1] });
    }
    for (const r of this.dunya.sira) {
      const z = -(r.s - s);
      if (z > 6) continue;
      if (z < -70) break;
      r.l.forEach((k, i) => {
        const x = (i - 1) * KIZAK.SERIT, q = (Math.round(r.s) + i) % 3, y = Math.sin(a * 1.6 + r.s + i) * 0.04;
        if (k === 1) { if (q === 0) S.koy(M.tropikKayaAgi(), x, -0.05, z, { ox: 1.55, oy: 1.9, oz: 1.6, aci: i + r.s }); else if (q === 1) { S.koy(M.ficiAgi(), x - 0.32, 0.2 + y, z, { o: 1.35, egZ: PI / 2, aci: 0.4 }); S.koy(M.ficiAgi(), x + 0.36, 0.3 + y, z + 0.1, { o: 1.4, aci: 1 }); } else for (const e of [-0.36, 0.36]) S.koy(A.yuzgecAgi(), x + e, -0.02 + y, z + e, { o: 1.3, aci: Math.sin(a * 3 + e) * 0.3 }); S.koy(M.halkaAgi('boya'), x, -0.02, z, { ox: 0.74, oy: 0.7, oz: 0.62, renk: BEYAZ }); }
        if (k === 2) { S.koy(M.simsekAgi(), x, 0.95, z, { aci: t * 3, o: 1.3, renk: [1, 0.7, 0.08] }); S.koy(M.halkaAgi('boya'), x, 0.05, z, { o: 0.66, oy: 1.6, renk: [1, 0.72, 0.1], par: 0.25 }); }
      });
    }
    // Dev dalga: yavaşlayınca yetişir
    const uz = this._yumusa('cig', this.o.hiz < 8 ? 3.1 : 4.7 - kis((16 - this.o.hiz) / 16) * 0.9, 0.06);
    S.koy(A.dalgaAgi(), Math.sin(a * 0.7) * 0.4, -0.15 + Math.sin(a * 2.3) * 0.07, uz, { oy: 0.62 + Math.sin(a * 1.7) * 0.04, oz: 0.9 });
    if (!this.azalt()) { if (Math.random() < 0.6) this.parca((Math.random() - 0.5) * 6, 0.8, uz, SUK, 1, { boy: 0.15, yukari: 3.5 }); if (this.o.hiz > 11) this.parca(this.o.x + (Math.random() - 0.5) * 0.4, 0.05, 0.8, BEYAZ, 1, { boy: 0.1, yukari: 1.8, hiz: 1.2 }); }
    for (const k of this._kisiler()) {
      const benim = k.p === this.ben, z = benim ? 0 : -(k.s - s), yan = benim ? 0 : (k.p % 2 ? 1 : -1) * 0.5 * kis(1.6 - Math.abs(z)), x = k.x + yan;
      if (z > 4 || z < -64) { delete this.izler[k.p]; continue; }
      const carp = k.o && t < k.o.dok ? Math.sin((k.o.dok - t) * 18) * 0.25 : 0, eg = k.o ? kis(((k.o.serit - 1) * KIZAK.SERIT - k.x) * 0.35, -0.3, 0.3) : 0, y = Math.sin(a * 3 + k.p) * 0.04;
      this.izler[k.p] = [x, 0.2 + y, z];
      S.koy(M.kizakAgi(), x, y - 0.02, z, { aci: PI + carp - eg, egZ: eg, egX: 0.06, o: 1.3, renk: this.boya[k.p] });
      for (const e of [-0.2, 0.2]) S.koy(M.topAgi('boya'), x + e * 1.5, -0.04, z + 1.2, { ox: 0.07, oy: 0.05, oz: 0.55, aci: e, renk: BEYAZ });
      this.karakter(k.p, x, 0.15 + y, z, { aci: PI + carp - eg + 0.55, egX: 0.05, egZ: carp + eg, o: 1.12, hareket: 0.12 });
    }
  }
  _av(S, t) {
    this._meydan(AV.R);
    this.dunya.l.forEach((k, i) => {
      const g = t - k.t;
      if (g < 0 || g > k.omur || this.o.al.includes(i)) return;
      const b = Math.min(1, g * 4) * Math.min(1, (k.omur - g) * 4) * (k.omur - g < 0.9 && Math.floor(t * 9) % 2 ? 0.8 : 1), v = 0.5 + 0.5 * Math.sin(t * 8 + i), taban = (r) => S.koy(M.diskAgi('boya'), k.x, 0.015, k.z, { ox: 0.52 * b, oy: 0.02, oz: 0.52 * b, renk: r });
      if (k.tip === 2) { S.koy(M.patlayiciAgi(), k.x, 0, k.z, { o: (1.45 + v * 0.06) * b, aci: i }); taban([0.92, 0.2, 0.14]); } else if (k.tip) { S.koy(M.mucevherAgi(), k.x, 0.75 + v * 0.1, k.z, { o: 1.8 * b, aci: t * 2, renk: [0.62, 0.2, 0.98] }); taban([0.72, 0.5, 1]); } else { S.koy(M.keseAgi(), k.x, 0, k.z, { o: 1.75 * b, aci: i }); taban([1, 0.83, 0.36]); }
    });
    this._karakterler();
  }
  _kule(S, t) {
    const { o } = this, H = KULE.KAT, R = [[0.85, 0.58, 0.33], [0.95, 0.72, 0.42], [0.72, 0.46, 0.26], [0.9, 0.42, 0.3], [0.42, 0.68, 0.72]], ton = (i) => R[(i * 3 + (i % 7 === 3 ? 1 : 0)) % 5], san = (b, i, y, ek = {}) => S.koy(A.sandikKutuAgi(), b.x, y, b.z, { ox: b.w, oy: H, oz: b.d, renk: ton(i), ...ek });
    this._deniz(-0.9); this._ufuk(-0.9);
    S.koy(A.kumAdaAgi(), -0.6, -0.55, -2, { ox: 7, oy: 1.6, oz: 6.4 }); S.koy(A.kopukAgi(), -0.6, -0.78, -2, { ox: 6.7, oz: 6.1 });
    S.koy(A.guverteAgi(), 0, -0.25, 0, { ox: 2.3, oy: 1.4, oz: 2.3 }); S.koy(A.kenarAgi(), 0, -0.24, 0, { ox: 2.3, oy: 2, oz: 2.3 });
    this._palmiye(-4.6, -0.4, 0.4, 2.8, 0); this._palmiye(3.4, -0.4, -4.4, 3, 1); S.koy(M.ficiAgi(), 2.5, 0.05, -1.7, { o: 1.5 }); S.koy(M.sandikAgi(), -2.7, -0.3, 1.5, { o: 1.9, aci: 0.8 }); S.koy(M.caliAgi(), -3.4, -0.3, 2.2, { o: 1.7 });
    o.bl.forEach((b, i) => { if (i > o.bl.length - 24) san(b, i, i * H); });
    const n = o.bl.length, ust = o.bl.at(-1);
    if (!o.bitti && this.basladi) {
      const a = kuleKay(o, t), x = n % 2, b = { ...ust, x: x ? a : ust.x, z: x ? ust.z : a }, y = n * H + 0.04;
      san(b, n, y); for (const q of [-1, 1]) for (const w of [-1, 1]) { const p = [q * b.w * 0.45, w * b.d * 0.45], l = Math.hypot(p[0], p[1], 1.1); S.koy(M.kupAgi('kumas'), b.x + p[0] / 2, y + H / 2 + 0.55, b.z + p[1] / 2, { ox: 0.03, oy: l, oz: 0.03, aci: Math.atan2(p[0], p[1]), egX: -Math.asin(kis(Math.hypot(...p) / l, -1, 1)) + 0, renk: [0.9, 0.8, 0.58] }); }
      S.koy(M.kupAgi('kumas'), b.x, y + H / 2 + 4.1, b.z, { ox: 0.045, oy: 6, oz: 0.045, renk: [0.9, 0.8, 0.58] }); S.koy(M.topAgi('altin'), b.x, y + H / 2 + 1.12, b.z, { o: 0.1, renk: ALTIN });
    }
    if (o.kesik && t - o.kesik.t < 1.4) { const g = t - o.kesik.t; san(o.kesik, o.kesik.kat, o.kesik.kat * H - g * g * 9, { egZ: g * 3, egX: g * 2 }); if (this._bir('k' + o.kesik.kat)) this.parca(o.kesik.x, o.kesik.kat * H, o.kesik.z, ODUN, 8, { boy: 0.09, par: 0 }); }
    // Ötekilerin kuleleri arkada yükselir.
    let q = 0;
    for (const k of this._kisiler()) {
      if (k.p === this.ben) continue;
      const yan = q % 2 ? 1 : -1, x = yan * (2.9 + Math.floor(q / 2) * 1.5) - 1.6, z = -4.4 - Math.floor(q / 2) * 1.3 - (yan > 0 ? 1.4 : 0), kat = k.puan;
      q++;
      for (let i = Math.max(0, kat - 26); i <= kat; i++) S.koy(A.sandikKutuAgi(), x + (has(i + k.p) - 0.5) * 0.12, i * H, z, { ox: 1.1, oy: H, oz: 1.1, renk: ton(i + k.p * 7) });
      this.izler[k.p] = [x, kat * H + H / 2, z];
      this.karakter(k.p, x, kat * H + H / 2, z, { aci: 0.4, o: 1.05 });
    }
  }
  _labirent(S, t) {
    this._deniz(-0.8); this._ufuk(-0.8);
    S.koy(A.kumAdaAgi(), 0, -0.62, 0, { ox: 7.8, oy: 2.4, oz: 9.6 }); S.koy(A.kopukAgi(), 0, -0.68, 0, { ox: 7.4, oz: 9.1 });
    S.koy(M.kupAgi('kar'), 0, -0.3, 0, { ox: LAB.W * LAB.B + 0.4, oy: 0.6, oz: LAB.H * LAB.B + 0.4, renk: [0.98, 0.88, 0.62] });
    const son = this.dunya.uz.indexOf(0), [x, z] = labYer(son), [x0, zz] = labYer(0), x1 = -x0;
    this.dunya.duvar.forEach((v, i) => { if (!v) return; const [a, b] = labYer(i), kenar = a === x0 || a > x1 - 0.1 || b === zz || b > -zz - 0.1; S.koy(A.duvarAgi(), a, -0.02, b, { ox: LAB.B * 1.0, oy: (kenar ? 1.05 : 0.8) + has(i) * 0.06, oz: LAB.B * 1.0, aci: (Math.floor(has(i + 5) * 4) * PI) / 2 }); if (!kenar && has(i + 21) > 0.8) S.koy(M.caliAgi(), a, 0.58, b, { o: 0.85, aci: i }); });
    [[x0, zz], [x1, zz], [x0, 0], [x1, 0], [x1, -zz], [x0, -zz]].forEach(([a, b], i) => this._mesale(a, b, 1, 0.75, i < 4 ? 3.6 : 0));
    this._palmiye(-5.9, -0.1, -3.5, 2.2, 0); this._palmiye(5.9, -0.1, 2.6, 2.2, 1);
    S.koy(M.kupaAgi(), x, 0.08, z, { o: 1.25, aci: t * 1.5 }); S.koy(M.diskAgi('boya'), x, 0.02, z, { ox: 0.36 + Math.sin(t * 4) * 0.02, oy: 0.03, oz: 0.36, renk: [1, 0.74, 0.16], par: 0.3 });
    this._karakterler({ ek: { o: 0.78 }, halka: 0.28 });
  }
  _renk(S, t) {
    const k = renkTuru(this.dunya, t), dustu = t >= k.t1 ? t - k.t1 : -1, az = this.basladi && dustu < 0 && k.t1 - t < 1, no = this.dunya.turlar.indexOf(k), a = this._an();
    this._deniz(-1.5); this._ufuk(-1.5);
    S.koy(A.kumAdaAgi(), 0.5, -1.55, -9.8, { ox: 7, oy: 2.6, oz: 3 }); for (const [x, i] of [[-4, 0], [-1, 1], [2.6, 2], [5.2, 3]]) this._palmiye(x, -1.2, -9.6, 3, i);
    for (const [x, z] of [[-6, -1], [6, 1.5]]) S.koy(M.sandalAgi(), x, -1.45 + Math.sin(a + x) * 0.05, z, { o: 1.8, aci: x, egZ: Math.sin(a + x) * 0.06 });
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) S.koy(A.direkAgi(), (i - 2) * RENK.KARO, -2.4, (j - 2) * RENK.KARO, { ox: 1.1, oy: 2.2, oz: 1.1 });
    if (dustu >= 0 && this._bir('r' + no)) { cal('su', { guc: 0.6 }); this.sars(0.12); }
    k.renkler.forEach((c, i) => {
      const x = ((i % 4) - 1.5) * RENK.KARO, z = (Math.floor(i / 4) - 1.5) * RENK.KARO, kotu = c !== k.hedef;
      let y = 0, eg = 0;
      if (dustu >= 0 && kotu) { y = dustu < 1.15 ? -dustu * dustu * 9 : (dustu - 1.5) * 8; eg = dustu < 1.15 ? dustu * (0.5 + has(i)) : 0; if (y < -1.4 && dustu < 1.15 && this._bir('rs' + no + '_' + i)) this.parca(x, -1.3, z, SUK, 6, { yukari: 5, boy: 0.16 }); if (y < -3.2) return; }
      const gelis = kis((t - k.t0) * 5), sx = az && kotu ? Math.sin(t * 50 + i) * 0.03 : 0, r = M.renkOku(RENK.RENKLER[c]), s = { egX: eg, egZ: eg * 0.6 };
      S.koy(A.buyukKaroAgi(), x + sx, y, z, { ox: RENK.KARO - 0.03, oy: 1, oz: RENK.KARO - 0.03, ...s, renk: r.map((q) => kar(0.85, q, gelis)) });
      if (gelis >= 0.4) S.koy(A.SIMGELER[c](), x + sx, y + 0.03, z, { o: 1.45, ...s, renk: BEYAZ, par: 0.08 });
    });
    this._karakterler();
  }
  _kopru(S, t) {
    const { o } = this, yol = this.dunya.yollar[o.sev], goster = this.basladi && t < o.goster && (o.dus < 0 || t > o.dus + 0.85), dus = o.dus >= 0 ? t - o.dus : 9, a = this._an();
    const Z = (s) => 3 - (s - 1) * KOPRU.BOY, son = Z(yol.length + 1) + KOPRU.BOY * 0.42, ort = (3.7 + son) / 2;
    this._deniz(-3); this._ufuk(-3);
    for (const [z, y] of [[6.1, 1], [son - 2.4, -1]]) { S.koy(A.kumAdaAgi(), 0, -3.1, z + y * 1, { ox: 7, oy: 2, oz: 4 }); S.koy(M.kupAgi('tas'), 0, -1.75, z, { ox: 6.4, oy: 3.1, oz: 4.7, renk: [0.8, 0.68, 0.52] }); S.koy(M.kupAgi('kar'), 0, -0.12, z, { ox: 6.6, oy: 0.24, oz: 4.85, renk: [0.95, 0.83, 0.56] }); for (const x of [-2.7, 2.6]) S.koy(M.caliAgi(), x, 0, z + y * 0.9, { o: 1.7, aci: x }); }
    this._palmiye(-2.6, 0, son - 1.6, 2.2, 0); this._palmiye(2.7, 0, son - 2.6, 2.4, 1); S.koy(M.sandikAgi(), 0, 0, son - 1.9, { o: 2.6 }); S.koy(M.bayrakAgi(), 1.2, 0, son - 1.4, { o: 1.2, renk: KIZIL });
    S.koy(M.sandalAgi(), -4.6, -2.95 + Math.sin(a) * 0.06, ort, { o: 2, aci: 0.4 }); S.koy(A.yuzgecAgi(), 4 + Math.sin(a * 0.6) * 1.4, -2.95, ort - 1 + Math.cos(a * 0.6) * 1.4, { o: 1.4, aci: a * -0.6 + PI / 2 }); S.koy(A.yuzgecAgi(), -3.6 + Math.sin(a * 0.5 + 2), -2.95, ort + 3 + Math.cos(a * 0.5 + 2), { o: 1.2, aci: a * -0.5 });
    for (const x of [-2.66, 2.66]) { for (const z of [3.9, son - 0.25]) S.koy(A.kazikAgi(), x, 0, z, { ox: 1.3, oy: 2.1, oz: 1.3 }); for (const y of [-0.12, 0.72]) S.koy(M.kupAgi('kumas'), x, y, ort, { ox: 0.06, oy: 0.06, oz: 3.9 - son, renk: [0.93, 0.8, 0.55] }); for (let i = 0; i <= yol.length; i++) S.koy(A.direkAgi(), x, -0.15, Z(i + 1) + KOPRU.BOY / 2, { ox: 0.4, oy: 0.9, oz: 0.4 }); }
    yol.forEach((d, i) => {
      for (let s = 0; s < 3; s++) {
        const x = (s - 1) * KOPRU.EN;
        if (dus < 0.95 && o.kirik?.[0] === i && o.kirik[1] === s) { for (let q = 0; q < 6; q++) S.koy(A.camKirikAgi(), x + (q % 3 - 1) * 0.5, -0.1 - dus * dus * (5 + q % 2), Z(i + 1) + (q > 2 ? 0.3 : -0.3), { o: 0.62, egX: PI / 2 + dus * (4 + q), egZ: dus * 4 + q, renk: SU }); continue; }
        const yanik = goster && d === s, gecilen = i < o.satir && d === s;
        S.koy(A.camLevhaAgi(), x, -0.08, Z(i + 1), { ox: KOPRU.EN - 0.08, oy: 0.12, oz: KOPRU.BOY - 0.08, renk: yanik ? [0.15, 0.95, 0.3] : gecilen ? [0.45, 0.9, 0.5] : [0.62, 0.86, 0.95], par: yanik ? 0.3 + 0.1 * Math.sin(t * 7) : 0 });
      }
    });
    for (const k of this._kisiler()) {
      const benim = k.p === this.ben, r = k.o ?? k.u, sat = Math.min(r.satir ?? 0, yol.length), sut = sat ? r.sutun ?? 1 : 1, kay = benim ? 0 : ((k.p % 3) - 1) * 0.42, iz = this.izler[k.p] ?? [kay, 0, 4.4];
      const h = [(sat ? (sut - 1) * KOPRU.EN : (k.p - (this.n - 1) / 2) * 0.8) + (sat ? kay : 0), 0, sat ? Z(sat) + (benim ? 0 : 0.25) : 4.3];
      if (benim && dus < 0.9) { const x = (o.kirik[1] - 1) * KOPRU.EN; this.izler[k.p] = [x, -dus * dus * 5, Z(o.kirik[0] + 1)]; if (dus < 0.78) this.karakter(k.p, ...this.izler[k.p], { aci: PI, egX: dus * 3, o: 1.2, havada: true }); else if (this._bir('kd' + o.dus)) { cal('su', { guc: 0.7 }); this.parca(x, -2.8, Z(o.kirik[0] + 1), SUK, 18, { yukari: 6, boy: 0.18 }); } continue; }
      const u = Math.hypot(h[0] - iz[0], h[2] - iz[2]), f = 0.24, yeni = u > 4 ? h : [iz[0] + (h[0] - iz[0]) * f, Math.min(0.5, u * 0.45), iz[2] + (h[2] - iz[2]) * f];
      this.izler[k.p] = yeni;
      this.karakter(k.p, ...yeni, { aci: PI, o: benim ? 1.2 : 1, hareket: Math.min(1, u), havada: yeni[1] > 0.12 });
    }
  }
  _savas(S, t) {
    this._meydan(SAVAS.R);
    SAVAS.ENGEL.forEach(([x, z, r], i) => { if (i < 2) S.koy(A.kumTorbaAgi(), x, 0, z, { ox: r * 1.05, oy: r * 1.35, oz: r * 1.05, aci: i * 1.6 }); else for (let q = 0; q < 3; q++) S.koy(M.ficiAgi(), x + Math.cos(q * 2.09 + i) * r * 0.52, 0.42, z + Math.sin(q * 2.09 + i) * r * 0.52, { o: 1.4, ox: 0.95, oz: 0.95, aci: q }); });
    for (const b of this.dunya.toplar) { const [x, z] = topYeri(b, t), y = 0.85 - Math.max(0, t - b.t - 0.7) * 1.3, w = Math.sin(t * 40) * 0.03; S.koy(M.topAgi('boya'), x, y, z, { ox: 0.23 + w, oy: 0.23 - w, oz: 0.23 + w, renk: [0.12, 0.55, 1], par: 0.06 }); for (let i = 1; i < 4; i++) S.koy(M.topAgi('boya'), x - b.a * i * 0.22, y - i * 0.02, z - b.b * i * 0.22, { o: 0.1 - i * 0.022, renk: [0.6, 0.9, 1] }); }
    this._karakterler();
  }

  // ---- Dev ahtapot ----
  _devNokta(i, x) { return i < 0 ? [kis(x * 0.6, -1.4, 1.4), 1.7, DEV.Z + 1.7] : [DEV.ZAYIF[i], i === 1 ? 2.0 : 2.5, DEV.Z + (i === 1 ? 2.05 : 1.35)]; }
  _kol(om, h, o, ek = 0) { const d = h.map((q, i) => q - om[i]), l = Math.hypot(...d) || 1; this.S.koy(M.devKolAgi(), ...om, { ox: o, oz: o, oy: l / 2.05, aci: Math.atan2(d[0], d[2]) + ek, egX: -Math.acos(kis(-d[1] / l, -1, 1)) }); }
  _dev(S, t) {
    const O = 1.6, an = this._an(), R = DEV.R + 0.2;
    this._meydan(R - 0.1, { arka: false });
    for (const x of [-1, 1]) { this._palmiye(x * 6, -0.3, 1.2, 2.6, x + 1); S.koy(M.ficiAgi(), x * 5.3, 0.1, -0.9, { o: 1.5 }); this._mesale(x * 4.4, -2.7, 1.9, 0); }
    const vur = kis(1 - (t - (this.devVur ?? -9)) / 0.25), sal = Math.sin(an * 60) * 0.06 * vur, nef = Math.sin(an * 1.6) * 0.07, gz = DEV.Z - vur * 0.12;
    const akt = this.dunya.saldiri.filter((k) => t > k.t && t < k.t + k.uyari + 0.45), sup = akt.find((k) => k.tur === 'supur');
    for (const k of this.dunya.saldiri) if (k.t > t && k.t < t + 0.1 && this._bir('kuk' + Math.floor(k.t))) cal('devKukre', { guc: 0.4 });
    S.koy(A.kopukAgi(), 0, -0.55, gz, { ox: 3.5 + nef, oy: 3, oz: 2.6 });
    for (const [x, z, o, i] of [[-5.4, -4.9, 1.25, 0], [5.4, -4.9, 1.25, 1], [-7, -7, 1.6, 2], [7, -7, 1.6, 3]]) S.koy(M.devKolAgi(), x, -1.1, z, { o, egX: PI + Math.sin(an * 1.3 + i) * 0.16, egZ: Math.sin(an * 1.1 + i * 2) * 0.2, aci: x > 0 ? -0.7 : 0.7 });
    S.koy(M.devGovdeAgi(), sal, -0.3 + nef, gz, { o: O, aci: sup ? sup.yan * 0.25 * Math.sin(kis((t - sup.t) / sup.uyari) * PI) : 0 });
    S.koy(M.devBasAgi(), sal * 1.5, 4.0 + nef * 1.5, gz, { o: O, aci: Math.sin(an * 0.7) * 0.1 + this.o.x * 0.05, egX: 0.1 - vur * 0.2, renk: akt.length ? [1, 0.25, 0.1] : [1, 0.85, 0.3] });
    // Zayıf nokta
    const w = devZayif(this.dunya, t), [wx, wy, wz] = this._devNokta(w.i, 0), v = 0.5 + 0.5 * Math.sin(t * 9);
    S.koy(M.topAgi('boya'), wx, wy + nef, wz, { ox: 0.5 + v * 0.05, oy: 0.5 + v * 0.05, oz: 0.24, renk: [1, 0.5, 0.05], par: 0.35 + v * 0.25 }); for (const r of [0.58, 0.8]) S.koy(M.halkaAgi('boya'), wx, wy + nef, wz + 0.06, { ox: r + v * 0.05, oy: 1.6, oz: r + v * 0.05, egX: PI / 2, renk: r < 0.6 ? BEYAZ : [1, 0.75, 0.1], par: 0.2 });
    for (let z = -4; z < 4; z += 0.62) S.koy(M.diskAgi('boya'), wx, 0.012, z, { ox: 0.07, oy: 0.02, oz: 0.16, renk: [1, 0.72, 0.15], par: 0.1 }); // hiza çizgisi
    // Dokunaçlar
    const el = [null, null];
    for (const k of akt) if (k.tur === 'yumruk') { const e = k.x < 0 ? 0 : 1; el[el[e] ? 1 - e : e] = k; }
    for (const e of [0, 1]) {
      const y = e ? 1 : -1, om = [y * 2.4 + sal, 3.5 + nef, gz + 0.4], k = el[e]; let h = [y * 3.9, 0.7 + Math.sin(an * 1.6 + e) * 0.25, gz + 1.9 + Math.sin(an * 1.2 + e) * 0.3];
      if (k) { const u = (t - k.t) / k.uyari, yuk = [y * 2.4, 8.2, gz + 2], in2 = [k.x, 0.1, k.z]; h = u < 0.25 ? h.map((q, i) => kar(q, yuk[i], u / 0.25)) : u < 0.84 ? yuk : u < 1 ? yuk.map((q, i) => kar(q, in2[i], ((u - 0.84) / 0.16) ** 2)) : in2; } else if (sup && sup.yan === y) { const u = (t - sup.t) / sup.uyari, q = u < 0.8 ? 0 : kis((u - 0.8) / 0.45), c = kis(u / 0.3); h = [kar(h[0], kar(5.4, 1.2, q) * y, c), kar(h[1], 0.35, c), kar(h[2], kar(-3.4, 3.6, q), c)]; }
      this._kol(om, h, O * 0.95);
    }
    if (sup && t < sup.t + sup.uyari) { const u = (t - sup.t) / sup.uyari; for (const [q, c, h] of [[1, [0.95, 0.5, 0.4], 0.014], [u, [0.95, 0.16, 0.1], 0.024]]) S.koy(A.yarimAgi(), 0, h, 0, { ox: sup.yan * R * q, oz: R * q, renk: c, par: q === 1 ? 0 : 0.05 + 0.05 * Math.sin(t * 16) }); }
    for (const k of akt) {
      const u = (t - k.t) / k.uyari;
      if (u < 1 && k.tur !== 'supur') this._golge(k.x, k.z, k.r, u);
      if (k.tur === 'tas' && u < 1) S.koy(M.topAgi('boya'), k.x, (1 - u) * 13 + 0.5, k.z - (1 - u) * 3, { ox: 0.5, oy: 0.6, oz: 0.5, renk: [0.2, 0.12, 0.34] }); // mürekkep damlası
      if (u >= 1 && this._bir('d' + k.t + k.x)) { this.sars(k.tur === 'tas' ? 0.06 : 0.28); if (k.tur === 'supur') for (let i = 1; i < 5; i++) this.parca(k.yan * i * 0.9, 0.2, 1 - i * 0.4, SUK, 5, { boy: 0.16 }); else this.parca(k.x, 0.2, k.z, k.tur === 'tas' ? [0.25, 0.15, 0.4] : [...SUK, ODUN], k.tur === 'tas' ? 8 : 22, { boy: 0.16, hiz: 4, par: 0 }); cal(k.tur === 'tas' ? 'kartopu' : 'yumruk', { guc: k.tur === 'tas' ? 0.3 : 0.7 }); }
    }
    for (const k of this._kisiler()) for (const a of k.o?.atislar ?? []) { const u = (t - a.t) / DEV.UCUS; if (u < 0 || u > 1) continue; const h = this._devNokta(a.i, a.x); S.koy(M.topAgi('boya'), kar(a.x, h[0], u), kar(1, h[1], u) + Math.sin(u * PI) * 0.7, kar(a.z, h[2], u), { o: 0.2, renk: this.boya[k.p] }); }
    this._karakterler();
  }

  // ---- Boya topu poligonu: birinci kişi ----
  _okcu(S, t) {
    const { o, dunya: d } = this, h = okcuHedef(d, t), n = okcuNisan(d, o, t), HZ = -9, a = this._an(), rk = this.boya[this.ben];
    this._deniz(-0.55); this._ufuk(-0.55);
    for (const x of [-1, 1]) { S.koy(A.kumAdaAgi(), x * 6.6, -0.6, -7.5, { ox: 3.4, oy: 2.2, oz: 5.5 }); for (let i = 0; i < 3; i++) this._palmiye(x * (5 + i * 0.7), -0.3, -4.6 - i * 2.6, 2.6 + i * 0.2, i + (x > 0 ? 1 : 0)); S.koy(A.samandiraAgi(), x * 2.5, -0.35 + Math.sin(a * 1.4 + x) * 0.06, -5.4, { o: 0.9, egZ: Math.sin(a + x) * 0.1 }); }
    for (let i = -4; i < 5; i++) S.koy(A.karoIskeleAgi(), i * 1.2, 0.0, 1.1, { ox: 1.2, oy: 1.4, oz: 1.2, aci: i % 2 ? PI / 2 : 0, renk: [0.82, 0.58, 0.34] }); for (let i = -4; i < 5; i++) S.koy(A.karoIskeleAgi(), i * 1.2, 0.0, -0.1, { ox: 1.2, oy: 1.4, oz: 1.2, aci: i % 2 ? 0 : PI / 2, renk: [0.82, 0.58, 0.34] });
    // Hedef: raya asılı, sallanan sal üstünde
    const son = o.oklar.at(-1), UC = 0.2, sal = son?.puan && t - son.t > UC && t - son.t < 0.7 ? Math.sin((t - son.t) * 50) * 0.12 * (0.7 - t + son.t) * 2 : 0;
    S.koy(A.salAgi(), h.x, -0.4 + Math.sin(a * 1.3) * 0.04, HZ - 0.5, { o: 1.15 }); for (const x of [-0.75, 0.75]) S.koy(A.direkAgi(), h.x + x, -0.4, HZ - 0.55, { oy: 5.3 }); S.koy(A.direkAgi(), h.x - 1.05, 4.85, HZ - 0.55, { oy: 2.1, egZ: -PI / 2 });
    for (const x of [-0.75, 0.75]) S.koy(M.kupAgi('kumas'), h.x + x, (h.y + 5.7) / 2 - 0.1, HZ - 0.33, { ox: 0.04, oy: Math.max(0.1, 4.9 - h.y), oz: 0.04, renk: [0.95, 0.85, 0.6] });
    S.koy(A.hedefAgi(), h.x, h.y, HZ, { egX: sal });
    for (const k of o.oklar.slice(-14)) {
      const u = (t - k.t) / UC;
      if (u < 1) S.koy(M.topAgi('boya'), kar(0, k.x, u), kar(1.1, k.y, u) + Math.sin(u * PI) * 0.25, kar(-1.6, HZ, u), { o: 0.16, renk: rk }); else if (k.puan) S.koy(A.lekeAgi(), h.x + k.hx, h.y + k.hy, HZ + 0.08, { o: 0.17, egZ: k.t * 9, renk: rk });
    }
    if (this._topDuman) { this._topDuman = false; this.parca(n.x * 0.1, 1.15, -1.7, [0.95, 0.95, 0.95], 8, { boy: 0.09, hiz: 1.2, yukari: 1, agir: -1, par: 0 }); }
    this.bekle = this.bekle.filter((k) => { if (t - k.t < UC) return true; if (k.puan) { cal('kartopu', { guc: 0.6 }); this.parca(k.x, k.y, HZ + 0.3, rk, 12, { boy: 0.12, par: 0 }); if (k.puan === 10) { cal('puan'); this.parca(k.x, k.y, HZ + 0.3, ALTIN, 14, { boy: 0.1, par: 0.3 }); } this.yazi(k.x, k.y + 0.9, HZ, k.puan === 10 ? '+10 TAM İSABET!' : `+${k.puan}`, 'ka-iyi'); } else { cal('su', { guc: 0.4 }); this.parca(k.x * 1.2, -0.3, HZ - 3, SUK, 14, { yukari: 6, boy: 0.2 }); this.yazi(k.x, k.y + 0.6, HZ, 'Iska!', 'ka-kotu'); } return false; });
    // Nişan
    const u = Math.hypot(n.x - h.x, n.y - h.y), hazir = t - o.sonAtis > 0.75, c = !hazir ? [0.5, 0.5, 0.55] : u < 0.18 ? [0.1, 0.85, 0.2] : [0.1, 0.1, 0.14], nz = { renk: c, par: hazir && u < 0.18 ? 0.35 : 0 };
    if (!o.bitti) { S.koy(M.halkaAgi('boya'), n.x, n.y, HZ + 0.7, { ox: 0.26, oy: 0.8, oz: 0.26, egX: PI / 2, ...nz }); S.koy(M.topAgi('boya'), n.x, n.y, HZ + 0.7, { o: 0.05, ...nz }); for (let i = 0; i < 4; i++) { const q = (i * PI) / 2; S.koy(M.kupAgi('boya'), n.x + Math.cos(q) * 0.36, n.y + Math.sin(q) * 0.36, HZ + 0.7, { ox: i % 2 ? 0.045 : 0.2, oy: i % 2 ? 0.2 : 0.045, oz: 0.03, ...nz }); } }
    // Top: nişana döner, geri teper
    const tep = Math.exp(-(t - o.sonAtis) * 7) * 0.35, ac = -n.x * 0.1; S.koy(A.topAyakAgi(), 0, 0.92, -0.55 + tep * 0.6, { aci: ac, o: 0.95 }); S.koy(A.topNamluAgi(), 0, 0.98, -0.6 + tep, { aci: ac, egX: 0.05 + (n.y - 2) * 0.09, o: 0.95 });
    for (let i = 0; i < 3; i++) S.koy(M.topAgi('boya'), 0.95 + (i % 2) * 0.24, 0.14 + (i === 2 ? 0.2 : 0), -0.1 + (i === 2 ? 0.1 : (i % 2) * 0.1), { o: 0.13, renk: rk });
    let q = 0;
    for (const k of this._kisiler()) { if (k.p === this.ben) continue; const y = q % 2 ? 1 : -1, x = y * (1.5 + Math.floor(q / 2) * 0.35), z = -4 - Math.floor(q / 2) * 1.5; q++; this.izler[k.p] = [x, -0.1, z]; S.koy(A.salAgi(), x, -0.4 + Math.sin(a * 1.5 + k.p) * 0.04, z, { o: 0.5 }); this.karakter(k.p, x, -0.2 + Math.sin(a * 1.5 + k.p) * 0.04, z, { aci: PI + y * 0.12, o: 1.05, at: k.at }); }
  }

  // ---- Dönen fıçı ----
  _balta(S, t) {
    const { o, dunya: d } = this, v = kis(1 - (t - (this.balVur ?? -9)) / 0.18), kz = LOGZ - v * 0.09, ao = o.t0 ? 1 - (1 - kis((t - o.t0 + 0.5) / 0.45)) ** 3 : 1, a = baltaAci(d, o, t), rk = this.boya[this.ben];
    this._deniz(-0.7); this._ufuk(-0.7);
    S.koy(A.kumAdaAgi(), 0, -0.4, -2.5, { ox: 8, oy: 1.6, oz: 6.5 }); S.koy(A.guverteAgi(), 0, 0, -0.2, { ox: 3, oy: 1.4, oz: 3 }); S.koy(A.kenarAgi(), 0, 0.02, -0.2, { ox: 3, oy: 2, oz: 3 });
    this._palmiye(-3.7, -0.2, -3.4, 3, 0); this._palmiye(3.6, -0.2, -3.8, 3.2, 1); this._palmiye(-1.6, -0.2, -5.6, 3, 2); S.koy(M.kulubeAgi(), 2, -0.2, -5.8, { o: 1.8, aci: -0.4 });
    for (const x of [-1, 1]) { S.koy(A.direkAgi(), x * 1.95, 0, LOGZ - 0.75, { ox: 1.5, oy: 5.3, oz: 1.5 }); S.koy(M.ficiAgi(), x * 2.35, 0.45, -0.4, { o: 1.5, aci: x }); } S.koy(A.direkAgi(), -2.3, 5.1, LOGZ - 0.75, { ox: 1.4, oy: 4.6, oz: 1.4, egZ: -PI / 2 }); S.koy(A.direkAgi(), -2.2, LOGY, LOGZ - 0.95, { ox: 1.2, oy: 4.4, oz: 1.2, egZ: -PI / 2 }); S.koy(A.flamaAgi(), 0, 5.75, LOGZ - 0.6, { o: 1.05 });
    S.koy(A.ficiKapakAgi(), 0, LOGY + v * 0.05, kz, { o: ao, egZ: a });
    const sapla = (b, ek) => S.koy(A.kancaSapAgi(), Math.cos(b) * 1.83 * ao, LOGY + Math.sin(b) * 1.83 * ao, kz - 0.18, { o: 1.35 * ao, egZ: b + PI / 2, ...ek }), haz = d.sev[Math.min(o.sev, d.sev.length - 1)].hazir.length;
    o.sap.forEach((b, i) => sapla(b + a, { renk: i < haz ? [0.35, 0.37, 0.42] : rk }));
    if (o.ucuyor) { const u = kis((t - o.atisT) / BALTA.UCUS); S.koy(A.kancaSapAgi(), 0, kar(1.1, LOGY - 1.83, u), kar(0.4, kz - 0.18, u), { o: 1.35, egX: -(1 - u) * 4, renk: rk }); } else if (t < o.dok) { const g = 0.5 - (o.dok - t); S.koy(A.kancaSapAgi(), g * 1.8, LOGY - 1.8 + g * 1.5 - g * g * 9, kz + 0.4 + g * 2, { o: 1.35, egZ: g * 15, renk: rk }); }
    for (let i = 0; i < o.gereken; i++) S.koy(A.kancaSapAgi(), -1.95 + (i % 3) * 0.24, 0.5 + Math.floor(i / 3) * 0.75, 1.5, { o: 0.8, egZ: 0.12, renk: rk }); // atılacak kancalar
    let q = 0;
    for (const k of this._kisiler()) {
      const benim = k.p === this.ben, y = q % 2 ? 1 : -1, x = benim ? 0 : y * (1.35 + Math.floor(q / 2) * 0.55), z = benim ? 0.7 : -0.1 - Math.floor(q / 2) * 1.1; if (!benim) q++;
      const g = k.elendi ? kis((t - k.son) * 2.4) : 0; this.izler[k.p] = [x, 0, z];
      this.karakter(k.p, x, 0.03, z, { aci: PI - (benim ? 0 : y * 0.2), o: benim ? 1.2 : 1.05, at: k.at, egX: -g * 1.5 });
    }
  }

  // ---- Yükseğe Zıpla: dünya oyuncunun yüksekliğine göre aşağı kayar ----
  _tirmanis(S, t) {
    const { o, dunya: d } = this, Y = this._yumusa('tirY', Math.max(0, o.taban, o.y - 2.4), 0.09), a = this._an(), dy = -0.6 - Y * 0.5;
    this._deniz(dy); if (dy > -12) this._ufuk(dy);
    for (let i = 0; i < 10; i++) { const y = ((has(i) * 60 - Y * 0.3) % 34 + 34) % 34 - 12; S.koy(A.bulutAgi(), (has(i + 3) - 0.5) * 36 + Math.sin(a * 0.1 + i) * 1.5, y, -20 - has(i + 6) * 14, { o: 1.4 + has(i) * 1.4, renk: BEYAZ, par: 0.12 }); }
    if (Y < 14) { S.koy(A.kumAdaAgi(), 0, -0.75 - Y, -0.6, { ox: 6, oy: 2.4, oz: 5 }); for (const x of [-1, 1]) { this._palmiye(x * 3.3, -0.4 - Y, -2.4, 2.6, x + 1); S.koy(M.caliAgi(), x * 2.7, -0.4 - Y, 0.6, { o: 1.6, aci: x }); } }
    for (let q = Math.floor((Y - 7) / 8); q <= (Y + 14) / 8; q++) if (q >= 0) S.koy(A.govdeAgi(), 0, q * 8 - Y - 0.5, -4, { ox: 1.15, oy: 1, oz: 1.15 }); // arkadaki dev palmiye
    for (let k = Math.max(1, Math.ceil((Y - 4) / 10)); k * 10 < Y + 11; k++) S.koy(A.metreAgi(), 0, k * 10 - Y, -3.4, { ox: 2.5, oy: 1, oz: 1 }); // her 10 metrede kırmızı kuşak
    d.kat.forEach((k, i) => {
      const y = k.y - Y, kr = o.kirik.find((q) => q.i === i), u = kr ? t - kr.t : 0;
      if (y < -5 || y > 10 || u > 0.9) return;
      const x = katX(k, t), bas = i === o.son1 && !kr ? Math.max(0, 1 - (t - (o.zipT ?? -9)) / 0.22) * 0.12 : 0;
      if (k.tip === 'yay') { S.koy(A.davulAgi(), x, y - bas, 0, { ox: k.w / 0.55, oy: 1 - bas * 1.5, oz: 1 }); S.koy(M.okAgi(), x, y + 0.75 + Math.abs(Math.sin(a * 4)) * 0.2, 0, { o: 0.75, egX: PI / 2, renk: ALTIN, par: 0.25 }); return; }
      if (k.gx) S.koy(A.bulutAgi(), x, y - 0.42, 0, { ox: k.w * 0.62, oy: 0.36, oz: 0.42, renk: BEYAZ, par: 0.1 });
      S.koy(k.tip === 'catlak' ? A.catlakAgi() : A.katAgi(), x, y - bas - u * u * 9, 0, { ox: k.w, oy: 1, oz: 1, egZ: u * 1.4 });
    });
    for (const k of this._kisiler()) {
      const benim = k.p === this.ben, y = k.y - Y, z = benim ? 0.1 : -0.18 - (k.p % 3) * 0.12, x = k.x;
      if (y < -3.6 || y > 7.2) { // ekranda değilse nerede olduğunu gösteren ok
        const kx = (k.p - (this.n - 1) / 2) * 0.7, ky = y < 0 ? -2.3 : 5.3;
        this.izler[k.p] = [kx, ky - 1, 0.6]; S.koy(M.okAgi(), kx, ky, 0.6, { o: 0.9, egX: y < 0 ? -PI / 2 : PI / 2, renk: this.boya[k.p], par: 0.2 }); continue;
      }
      this.izler[k.p] = [x, y, z];
      if (k.dok && Math.floor(t * 14) % 2) continue;
      const vx = k.o ? k.o.vx : k.u.vx;
      this.karakter(k.p, x, y, z, { aci: kis(vx * 0.24, -1.1, 1.1), o: benim ? 1.12 : 0.95, egZ: -kis(vx * 0.05, -0.25, 0.25), havada: true });
      if (benim) { const alt = d.kat.reduce((e, q, i) => (q.y <= o.y + 0.05 && q.y > e && Math.abs(x - katX(q, t)) < q.w + 0.22 && !o.kirik.some((w) => w.i === i) ? q.y : e), -9); if (alt > -9) S.koy(M.halkaAgi('boya'), x, alt - Y + 0.03, 0.1, { ox: 0.36, oy: 0.6, oz: 0.36, renk: BEYAZ, par: 0.2 }); } // nereye ineceğin
    }
  }

  // ---- Deniz uçağı: uçak yerinde durur, deniz ve adalar akar ----
  _ucakCiz(x, y, z, o, renk, { yatis = 0, yunus = 0, aci = 0, par = 0, dn = 0, ag = A.ucakAgi } = {}) {
    const { S } = this, d = M.donus(x, y, z, yunus * 0.38, aci - yatis * 0.16, -yatis * 0.75 + dn, o), an = this._an();
    S.koyM(ag(), d, { renk, par });
    const p = M.donus(0, 0, -1.27, 0, 0, an * 47), c = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) c.push(d[r * 4] * p[k] + d[r * 4 + 1] * p[4 + k] + d[r * 4 + 2] * p[8 + k] + (k === 3 ? d[r * 4 + 3] : 0));
    S.koyM(A.pervaneAgi(), c, { renk, par });
    return d;
  }
  _ucak(S, t) {
    const { o, dunya: d } = this, s = o.s, an = this._an(), DY = -0.75, yer = (m, a, b, c) => [0, 1, 2].map((r) => m[r * 4] * a + m[r * 4 + 1] * b + m[r * 4 + 2] * c + m[r * 4 + 3]);
    this._deniz(DY);
    for (const [x, h, z, w] of [[-26, 20, -92, 8], [22, 27, -98, 9], [2, 17, -104, 7]]) S.koy(A.bulutAgi(), x + Math.sin(an * 0.05 + x) * 2, h, z, { o: w, renk: BEYAZ, par: 0.14 });
    for (let k = Math.floor((s - 12) / 13); k < (s + 110) / 13; k++) { // iki yanda adacıklar, kayalar, palmiyeler
      const z = -(k * 13 - s), g = has(k), x = (k % 2 ? 1 : -1) * (8.5 + g * 7), w = 1 + has(k + 9) * 0.9;
      if (k % 5 !== 4) { S.koy(A.adacikAgi(), x, DY, z, { ox: w, oy: w * (0.8 + g * 0.7), oz: w, aci: k * 1.3 }); S.koy(A.kopukAgi(), x, DY + 0.12, z, { ox: w * 3.3, oy: 2, oz: w * 3.3, aci: k }); for (let i = 0; i < 2; i++) this._palmiye(x - Math.sign(x) * w * (2.1 + i * 0.35), DY + 0.2, z + (i - 0.4) * w * 2, 2 + g, k + i); } else S.koy(M.gemiAgi(), x * 1.05, DY - 0.1 + Math.sin(an + k) * 0.08, z, { o: 1.8, aci: k, egZ: Math.sin(an * 0.9 + k) * 0.05 });
      if (g > 0.55) S.koy(A.bulutAgi(), -x * 1.4, 9 + g * 4, z - 5, { o: 1.4 + g, renk: BEYAZ, par: 0.14 });
    }
    for (let k = Math.max(1, Math.floor((s - 6) / 88)); k < (s + 108) / 88; k++) { const z = -(k * 88 - s); S.koy(A.kemerAgi(), 0, DY, z, { ox: 1.12, oy: 1.42, oz: 1.1 }); for (const x of [-1, 1]) S.koy(A.kopukAgi(), x * 7.3, DY + 0.12, z, { ox: 2.9, oy: 2, oz: 3 }); } // kaya kemerleri
    for (let k = Math.floor((s - 5) / 2.6); k < (s + 62) / 2.6; k++) S.koy(M.topAgi('boya'), (has(k + 60) - 0.5) * 15, DY + 0.14, -(k * 2.6 - s), { ox: 0.35 + has(k) * 0.5, oy: 0.03, oz: 0.09, renk: [0.8, 0.97, 1] }); // dalga köpükleri
    d.nesne.some((n, i) => {
      const z = -(n.s - s);
      if (z > 5) return false;
      if (z < -100) return true;
      const v = o.vurulan.find((q) => q.i === i), [x, y] = ucakYeri(n, t), nab = 0.5 + 0.5 * Math.sin(t * 7 + i);
      if (v) { // düşen enkaz
        const g = t - v.t; if (g > 1) return false;
        if (n.tip === 'dusman' && y - g * g * 5 > DY) this._ucakCiz(x, y - g * g * 5, z, 0.5, [0.25, 0.22, 0.24], { ag: A.dusmanUcakAgi, aci: PI, yunus: -g * 3, dn: g * 6 });
        if (g < 0.4) { const b = 0.4 + g * 3; S.koy(M.topAgi('boya'), x, y, z, { o: b * (1 - g * 2.2), renk: [1, 0.55, 0.12], par: 0.6 }); S.koy(M.topAgi('boya'), x + 0.25, y + 0.2, z + 0.3, { o: b * 0.6 * (1 - g * 2.4), renk: [1, 0.9, 0.5], par: 0.7 }); }
        for (let q = 0; q < 4; q++) S.koy(M.topAgi('boya'), x + Math.cos(q * 1.6 + i) * (0.25 + g), y + Math.sin(q * 1.6 + i) * (0.2 + g * 0.7) + g * 0.6, z, { o: 0.26 * Math.sin(kis(g) * PI), renk: [0.86, 0.86, 0.9] });
        return false;
      }
      if (o.al.includes(i) && n.tip !== 'halka' && n.tip !== 'direk') return false;
      if (n.tip === 'halka') { const al = o.al.includes(i); S.koy(A.ucusHalkaAgi(), x, y, z, { o: n.r * (al ? 1.3 : 1.12), egZ: t * 0.8, par: al ? 0.4 : 0 }); } else if (n.tip === 'direk') { const w = n.r / 0.88; S.koy(A.kayaDirekAgi(), x, DY - 0.1, z, { ox: w, oz: w, oy: 0.92, aci: i * 1.3 }); S.koy(A.kopukAgi(), x, DY + 0.12, z, { ox: w * 1.3, oy: 2, oz: w * 1.3 }); }
      else if (n.tip === 'mayin') S.koy(A.mayinAgi(), x, y, z, { o: 1.3 + nab * 0.06, egZ: Math.sin(t * 1.5 + i) * 0.12 }); else if (n.tip === 'altin') S.koy(M.paraAgi(), x, y, z, { o: 2.6, aci: t * 4 + i, par: 0.12 });
      else if (n.tip === 'can') { S.koy(M.balonAgi(), x, y + 0.75, z, { o: 1.7, renk: [0.2, 0.75, 0.35] }); S.koy(A.canSandikAgi(), x, y, z, { o: 1.1, aci: t * 1.4 }); } else {
        this._ucakCiz(x, y, z, 0.5, [0.9, 0.1, 0.08], { ag: A.dusmanUcakAgi, aci: PI, yatis: -Math.cos(t * n.fr + n.f) * 0.5 });
        if (Math.hypot(x - o.x, y - o.y) < 1.4 && z < -3 && z > -44) for (let q = 0; q < 4; q++) { const b = (q * PI) / 2 + PI / 4; S.koy(M.kupAgi('boya'), x + Math.cos(b) * 1.0, y + Math.sin(b) * 0.75, z, { ox: 0.3, oy: 0.06, oz: 0.04, egZ: b + PI / 2, renk: [0.98, 0.12, 0.06], par: 0.3 }); } // nişan köşeleri
      }
      return false;
    });
    for (const m of o.mermi) for (const y of [-0.34, 0.34]) { const g = kis((t - m.t) * 5), z = -(m.s - s); S.koy(M.topAgi('boya'), m.x + y * (1 - g * 0.85), m.y + 0.12 * (1 - g), z, { ox: 0.055, oy: 0.055, oz: 0.6, renk: [1, 0.72, 0.12], par: 0.55 }); }
    // Oyuncunun uçağı
    const dus = o.bitti ? Math.max(t - o.son, this.bitisAn ? (performance.now() - this.bitisAn) / 1000 : 0) : 0, sars = t < o.dok ? Math.sin(t * 38) * 0.22 * (o.dok - t) : Math.sin(an * 17) * 0.006, py = o.y - dus * dus * 4;
    this.izler[this.ben] = [o.x, py, 0];
    if (py > DY - 0.4) {
      const m = this._ucakCiz(o.x, py, 0, 0.6, this.boya[this.ben], { yatis: o.yatis, yunus: o.yunus - dus * 1.5, dn: sars + dus * 5, par: t < o.dok && Math.floor(t * 14) % 2 ? 0.3 : 0 });
      S.koy(M.diskAgi('boya'), o.x, DY + 0.17, 0, { ox: 0.75 - o.y * 0.06, oy: 0.01, oz: 0.5 - o.y * 0.04, renk: [0.02, 0.22, 0.28] }); // denizdeki gölge
      for (const y of [-1, 1]) { if (t - o.sonAtis < 0.05) S.koy(M.kivilcimAgi('boya'), ...yer(m, y * 0.72, 0.43, -1.05), { o: 0.14, aci: t * 90, renk: [1, 0.8, 0.3], par: 0.7 }); if (Math.abs(o.yatis) > 0.35) { const w = yer(m, y * 1.72, 0.52, 0.1); S.koy(M.topAgi('boya'), w[0] - o.yatis * 0.2, w[1], w[2] + 0.8, { ox: 0.018, oy: 0.018, oz: 0.8, aci: -o.yatis * 0.25, renk: BEYAZ, par: 0.1 }); } }
      if (o.y < 1.1 && !o.bitti) { for (const y of [-0.27, 0.27]) S.koy(M.topAgi('boya'), o.x + y, DY + 0.2, 0.9, { ox: 0.1, oy: 0.06, oz: 0.9, renk: BEYAZ }); if (!this.azalt()) this.parca(o.x + (Math.random() - 0.5) * 0.7, DY + 0.2, 0.3, SUK, 1, { boy: 0.12, yukari: 3 }); } // şamandıralar suya değer
      const har = 3 - (o.can ?? 3); // hasar dumanı
      for (let i = 0; i < har * 5; i++) { const g = (an * 1.6 + i / (har * 5)) % 1; S.koy(M.topAgi('boya'), o.x - 0.1 + Math.sin(i * 5) * 0.08 * g, py + 0.2 + g * 0.5, 0.1 + g * 2.4, { o: 0.05 + g * 0.14, renk: [0.3 + g * 0.3, 0.3 + g * 0.3, 0.34 + g * 0.3] }); }
    } else if (this._bir('suya')) { this.parca(o.x, DY + 0.3, 0, SUK, 34, { yukari: 7, boy: 0.24 }); cal('su'); }
    // Rakiplerin uçakları
    for (const k of this._kisiler()) {
      if (k.p === this.ben) continue;
      const z = -(k.s - s), yak = kis(1 - Math.abs(z + 1) / 5);
      if (k.elendi || z > 2.5 || z < -90) { delete this.izler[k.p]; continue; }
      const x = kis(k.x + (k.p % 2 ? 1 : -1) * yak * 1.5, -4.2, 4.2), y = k.y + yak * 1.5;
      this.izler[k.p] = [x, y - 0.7, z]; this._ucakCiz(x, y, z, 0.46, this.boya[k.p], { yatis: k.yon });
    }
    // Hız çizgileri
    if (!this.azalt()) for (let i = 0; i < 16; i++) { const z = ((has(i) * 60 + s * 1.7) % 60) - 54, x = (has(i + 30) - 0.5) * 11, y = 0.5 + has(i + 70) * 6.5; if (Math.hypot(x - o.x, y - o.y) > 1) S.koy(M.topAgi('boya'), x, y, z, { ox: 0.012, oy: 0.012, oz: 0.3 + o.hiz * 0.02, renk: BEYAZ, par: 0.12 }); }
  }
}
const z0 = (k) => -k * 1.06;
