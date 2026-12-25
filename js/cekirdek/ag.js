// Taşıma katmanı: iki genel MQTT sunucusu (yalnız şifreli bayt taşır) ya da sınama için BroadcastChannel.
export const SUNUCULAR = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
export const EN_BUYUK = 65536;
const yaz = new TextEncoder(), oku = new TextDecoder();

const metin = s => { const b = yaz.encode(s); return [b.length >> 8, b.length & 255, ...b]; };

function paket(tur, basik, yuk = new Uint8Array(0)) {
  let n = basik.length + yuk.length;
  const boy = [];
  do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; boy.push(b); } while (n);
  const p = new Uint8Array(1 + boy.length + basik.length + yuk.length);
  p[0] = tur;
  p.set(boy, 1);
  p.set(basik, 1 + boy.length);
  p.set(yuk, 1 + boy.length + basik.length);
  return p;
}

// MQTT 3.1.1, QoS 0, retain yok, yalnız bir konu dinler.
class MqttUcu {
  constructor(adres, konuYaz, konuOku, al, durum) {
    Object.assign(this, { adres, konuYaz, konuOku, al, durum });
    this.hazir = false; this.kapali = false; this.deneme = 0;
    this._baglan();
  }

  _baglan() {
    clearTimeout(this.sonra);
    if (this.kapali) return;
    let s;
    try { s = new WebSocket(this.adres, 'mqtt'); } catch { this._yeniden(); return; }
    this.soket = s;
    this.birikmis = new Uint8Array(0);
    this.sonGelen = performance.now();
    s.binaryType = 'arraybuffer';
    this.sure = setTimeout(() => { if (!this.hazir) this._birak(s); }, 10000);
    s.onopen = () => {
      const no = 'yo' + Array.from(crypto.getRandomValues(new Uint8Array(10)), x => (x % 36).toString(36)).join('');
      s.send(paket(0x10, [...metin('MQTT'), 4, 2, 0, 40, ...metin(no)]));
    };
    s.onmessage = e => { if (s === this.soket && e.data instanceof ArrayBuffer) this._veri(new Uint8Array(e.data)); };
    s.onclose = () => this._birak(s);
    s.onerror = () => {};
  }

  _birak(s) {
    if (s !== this.soket) return;
    this.soket = null;
    clearTimeout(this.sure);
    clearInterval(this.ping);
    try { s.close(); } catch { /* zaten kapalı */ }
    const vardi = this.hazir;
    this.hazir = false;
    if (vardi) this.durum();
    this._yeniden();
  }

  _yeniden() {
    if (this.kapali) return;
    const ms = Math.min(15000, 800 * 2 ** this.deneme++) * (0.7 + Math.random() * 0.6);
    this.sonra = setTimeout(() => this._baglan(), ms);
  }

  _veri(d) {
    this.sonGelen = performance.now();
    let b = d;
    if (this.birikmis.length) { b = new Uint8Array(this.birikmis.length + d.length); b.set(this.birikmis); b.set(d, this.birikmis.length); }
    let i = 0;
    while (b.length - i >= 2) {
      let boy = 0, carp = 1, j = i + 1, bitti = false;
      while (j < b.length && j < i + 5) { const x = b[j++]; boy += (x & 127) * carp; carp *= 128; if (!(x & 128)) { bitti = true; break; } }
      if (!bitti) { if (j >= i + 5) { this._birak(this.soket); return; } break; }
      if (boy > EN_BUYUK + 512) { this._birak(this.soket); return; }
      if (b.length - j < boy) break;
      this._paket(b[i], b.subarray(j, j + boy));
      if (!this.soket) return;
      i = j + boy;
    }
    this.birikmis = b.slice(i);
  }

  _paket(bas, g) {
    const tur = bas >> 4;
    if (tur === 2) {                                   // CONNACK
      if (g.length < 2 || g[1] !== 0) { this._birak(this.soket); return; }
      this.soket.send(paket(0x82, [0, 1, ...metin(this.konuOku), 0]));
    } else if (tur === 9) {                            // SUBACK
      if (g[2] === 0x80) { this._birak(this.soket); return; }
      clearTimeout(this.sure);
      this.hazir = true; this.deneme = 0;
      const s = this.soket;
      this.ping = setInterval(() => {
        if (performance.now() - this.sonGelen > 50000) this._birak(s);
        else if (s.readyState === 1) s.send(paket(0xC0, []));
      }, 20000);
      this.durum();
    } else if (tur === 3) {                            // PUBLISH
      if (g.length < 2) return;
      const n = g[0] << 8 | g[1];
      let k = 2 + n;
      if ((bas & 6) !== 0) k += 2;
      if (k > g.length || oku.decode(g.subarray(2, 2 + n)) !== this.konuOku) return;
      if (g.length - k <= EN_BUYUK) this.al(g.slice(k));
    }
  }

  gonder(yuk) {
    if (this.hazir && this.soket?.readyState === 1 && this.soket.bufferedAmount < 262144) {
      this.soket.send(paket(0x30, metin(this.konuYaz), yuk));
    }
  }

  // Öne dönünce: kapalıysa hemen bağlan, açıksa gerçekten yaşıyor mu bak.
  uyandir() {
    if (this.kapali) return;
    if (!this.soket) { this.deneme = 0; this._baglan(); return; }
    if (!this.hazir) return;
    const s = this.soket, an = performance.now();
    try { s.send(paket(0xC0, [])); } catch { /* aşağıdaki denetim yakalar */ }
    setTimeout(() => { if (s === this.soket && this.sonGelen < an) { this.deneme = 0; this._birak(s); } }, 4000);
  }

  kapat() {
    this.kapali = true;
    clearTimeout(this.sonra); clearTimeout(this.sure); clearInterval(this.ping);
    const s = this.soket;
    this.soket = null; this.hazir = false;
    try { if (s?.readyState === 1) s.send(paket(0xE0, [])); s?.close(); } catch { /* önemli değil */ }
  }
}

// Yalnız localhost'ta. ayar: {gecikme: ms, cift: her iletiyi iki kez yolla, kayip: 0-1}
class YerelUcu {
  constructor(konuYaz, konuOku, al, durum, ayar) {
    this.ayar = ayar; this.hazir = false;
    this.yaz = new BroadcastChannel(konuYaz);
    this.oku = new BroadcastChannel(konuOku);
    this.oku.onmessage = e => { if (e.data instanceof Uint8Array && e.data.length <= EN_BUYUK) al(e.data); };
    setTimeout(() => { this.hazir = true; durum(); }, 0);
  }
  gonder(yuk) {
    const kez = this.ayar.cift ? 2 : 1;
    for (let i = 0; i < kez; i++) {
      if (Math.random() < this.ayar.kayip) continue;
      setTimeout(() => { if (this.hazir) this.yaz.postMessage(yuk); }, this.ayar.gecikme * (i ? 1.4 : 1));
    }
  }
  uyandir() {}
  kapat() { this.hazir = false; this.yaz.close(); this.oku.close(); }
}

// Yalnız localhost'ta: seçilen sunucuyu belli süre sonra düşürür ve bir daha bağlanamaz kılar.
let coken = null;
export function sunucuCokert(no, ms) { if (['localhost', '127.0.0.1'].includes(location.hostname)) coken = { no, ms }; }

export function agKur({ konuYaz, konuOku, al, durum, yerel }) {
  const uclar = yerel ? [new YerelUcu(konuYaz, konuOku, al, durum, yerel)]
    : SUNUCULAR.map(a => new MqttUcu(a, konuYaz, konuOku, al, durum));
  const kurban = coken && !yerel ? uclar[coken.no - 1] : null;
  if (kurban) setTimeout(() => { kurban.adres = 'wss://localhost:9/'; kurban._birak(kurban.soket); }, coken.ms);
  return {
    gonder(yuk) { if (yuk.length <= EN_BUYUK) for (const u of uclar) u.gonder(yuk); },
    acik: () => uclar.filter(u => u.hazir).length,
    uyandir() { for (const u of uclar) u.uyandir(); },
    kapat() { for (const u of uclar) u.kapat(); },
  };
}
