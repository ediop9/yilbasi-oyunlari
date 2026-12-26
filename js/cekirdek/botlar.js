// Botlar: kurucunun telefonunda oturan oyuncular. Ağa çıkmaz, anahtar kullanmazlar. Bot yalnız kendi koltuğunun görünümünü
// görür; hamlesi misafirinkiyle aynı yoldan (_hamleGeldi) geçer, kural dışıysa reddedilir.
import { kimlik, rastgele, karistir } from './kripto.js';

const EN_AZ_MS = 50, EN_COK_MS = 600000, HATA_SINIRI = 6;
const BOT_ADLARI = ['Kartopu', 'Zencefil', 'Tarçın', 'Çıngırak', 'Kestane', 'Pırıltı', 'Boncuk', 'Fındık'];
const kopya = x => JSON.parse(JSON.stringify(x));
const nesne = x => x !== null && typeof x === 'object' && !Array.isArray(x);
// Yalnız akan süre değiştiyse görünüm aynı sayılır.
const izi = m => m.adim + JSON.stringify(m.g, (a, d) => (/^kalan|Ms$/.test(a) && typeof d === 'number' ? undefined : d));

export const botAdi = kullanilan => {
  const bos = BOT_ADLARI.map(a => a + ' 🤖').filter(a => !kullanilan.includes(a));
  return bos[Math.floor(rastgele() * bos.length)] ?? 'Bot 🤖';
};

export class Botlar {
  constructor(oda) { this.oda = oda; this.isler = new Map(); this.macId = null; this.saat = null; }

  dur() {
    clearTimeout(this.saat);
    this.saat = null;
    for (const t of this.isler.values()) clearTimeout(t.saat);
    this.isler.clear();
  }
  // Hamle işlemesinin içinden yeniden girilmesin diye ayrı görevde.
  sonra() { this.saat ??= setTimeout(() => { this.saat = null; this.bak(); }, 0); }

  _mac() {
    const { d, kapali } = this.oda;
    return !kapali && d.sahne === 'mac' && d.mac && !d.mac.durum.bitti ? d.mac : null;
  }

  bak() {
    const mac = this._mac();
    if (mac?.macId !== this.macId) { this.dur(); this.macId = mac?.macId ?? null; }
    if (!mac) return;
    for (const pid of mac.koltuklar) {
      if (this._mac() !== mac) return;
      if (!this.oda._kisi(pid)?.bot || this.oda._koltuk(pid) < 0) {
        const t = this.isler.get(pid);
        if (t) { clearTimeout(t.saat); this.isler.delete(pid); }
        continue;
      }
      this._sor(pid, mac);
    }
  }

  _sor(pid, mac) {
    const { oda } = this, an = performance.now();
    let t = this.isler.get(pid);
    if (!t) this.isler.set(pid, t = { surum: -1, iz: '', h: '', saat: null, hamle: null, hata: 0, sonSoru: 0, sende: false });
    // Sırası geldiği hâlde yanıtsız kalan bota arada bir yeniden sorulur.
    if (t.surum === oda.d.surum && (t.saat || !t.sende || an - t.sonSoru < 3000)) return;
    t.surum = oda.d.surum;
    let y, m, iz;
    try {
      m = kopya(oda._gorunum(pid)).mac;
      iz = izi(m);
      if (t.saat && iz === t.iz) return;
      t.sonSoru = an;
      t.sende = m.g.siraSende === true;
      const kap = (mac.botlar ??= {})[pid] ??= { bellek: {}, ozel: {} }, once = JSON.stringify(kap);
      const giris = oda.oyunlar.get(oda.d.oyun);
      y = giris.bot(m.g, {
        ben: m.ben, adlar: m.adlar, oyuncuSayisi: m.adlar.length, ayrilan: m.ayrilan, veri: giris.veri, modul: giris.oyun, rastgele, karistir, bellek: kap.bellek,
        ozel: { al: ad => kopya(kap.ozel[ad] ?? null), koy: (ad, x) => { kap.ozel[ad] = kopya(x); return true; } },
        anlik: olay => { if (oda._anlikGecerli(olay)) oda._anlikDagit(m.ben, kopya(olay)); },
      });
      if (JSON.stringify(kap) !== once) oda._sakla();
      if (y && !nesne(y.h)) throw new Error('bot yanıtı biçimsiz');
    } catch (h) {
      console.error('bot hatası', oda.d.oyun, h);
      this._hata(pid, t);
      return;
    }
    const hamle = y ? JSON.stringify(y.h) : '';
    // Görünüm değişse de bot aynı hamlede kararlıysa düşünme süresi baştan başlamaz.
    if (t.saat && hamle === t.h && m.adim === t.adim) { t.iz = iz; return; }
    clearTimeout(t.saat);
    Object.assign(t, { iz, h: hamle, adim: m.adim, hamle: y?.h ?? null, saat: null });
    if (y) t.saat = setTimeout(() => this._oyna(pid, t), Math.min(EN_COK_MS, Math.max(EN_AZ_MS, Number(y.ms) || 0)));
  }

  _oyna(pid, t) {
    const { oda } = this, mac = this._mac();
    t.saat = null;
    if (this.isler.get(pid) !== t || !mac || mac.macId !== this.macId) return;
    // Oyuncu koptuysa oyun saati durur; bot da bekler.
    if (!oda._macBagli().every((b, i) => b || mac.ayrilan.includes(i))) { t.saat = setTimeout(() => this._oyna(pid, t), 500); return; }
    let m;
    try { m = kopya(oda._gorunum(pid)).mac; } catch { this._hata(pid, t); return; }
    if (izi(m) !== t.iz) { t.surum = -1; this.bak(); return; }
    if (oda._hamleGeldi(pid, { id: kimlik(9), macId: mac.macId, adim: m.adim, h: t.hamle }, null)) { t.hata = 0; return; }
    console.warn('Botun hamlesi geçersiz', oda.d.oyun, Object.keys(t.hamle), t.hamle.tip);
    this._hata(pid, t);
  }

  // Bozuk bot oyunu kilitlemesin: birkaç denemeden sonra bu oyunda bot kapatılır.
  _hata(pid, t) {
    clearTimeout(t.saat);
    t.h = ''; t.iz = '';
    if (++t.hata < HATA_SINIRI) { t.saat = setTimeout(() => { t.saat = null; t.surum = -1; this.sonra(); }, 700); return; }
    this.oda.botBozuk();
  }
}
