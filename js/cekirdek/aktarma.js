// Konuşmanın yedek yolu: telefonlar doğrudan bağlanamazsa ses Opus ile sıkıştırılıp odanın şifreli kanallarından gider.
// Paket kaybolabilir ya da geç gelir: eski paket atılır, küçük bir tampon titremeyi örter. Sessizlikte bir şey yollanmaz.
import { sinirla } from './guclendir.js';

const HIZ = 48000, KARE_US = 60000, TOPLU = 4, ESIK = 0.0025, KUYRUK_MS = 900, TAMPON = 0.25, EN_COK_BIRIKEN = 1.2;
const b64 = b => btoa(String.fromCharCode(...b));
const coz = m => Uint8Array.from(atob(m), h => h.charCodeAt(0));

export const aktarmaVar = () => !!(window.AudioEncoder && window.AudioDecoder && window.AudioWorkletNode);

export class Aktarma {
  // mik: MediaStream, yolla({i, p}): i ilk karenin sırası, p sıkıştırılmış kareler
  constructor(mik, yolla, no = 0) {
    Object.assign(this, { mik, yolla, gerekli: false, no, sonSes: -Infinity, paket: [], calanlar: new Map() });
    this.ctx = new AudioContext({ sampleRate: HIZ, latencyHint: 'interactive' });
    this.kazanc = this.ctx.createGain();
    this.kazanc.connect(sinirla(this.ctx)).connect(this.ctx.destination);
    this.hazir = this._kur().catch(h => { console.warn('Yedek ses yolu kurulamadı', h); this.bozuk = true; });
  }

  async _kur() {
    await this.ctx.audioWorklet.addModule(new URL('./aktarma-mikrofon.js', import.meta.url));
    if (this.kapali) return;
    this.kodlayici = new AudioEncoder({ output: c => this._kodlandi(c), error: h => { console.warn('Ses kodlayıcı', h); this.bozuk = true; } });
    const ayar = { codec: 'opus', sampleRate: HIZ, numberOfChannels: 1, bitrate: 24000 }, uzun = { ...ayar, opus: { frameDuration: KARE_US } };
    const uygun = await AudioEncoder.isConfigSupported(uzun).catch(() => null);
    if (this.kapali) return;
    this.kodlayici.configure(uygun?.supported ? uzun : ayar);
    this.dugum = new AudioWorkletNode(this.ctx, 'yo-mikrofon', { channelCount: 1, channelCountMode: 'explicit' });
    this.dugum.port.onmessage = o => this._kare(o.data);
    this.kaynak = this.ctx.createMediaStreamSource(this.mik);
    this.kaynak.connect(this.dugum).connect(this.ctx.destination);      // çıkışı sessizdir; düğüm çalışsın diye bağlanır
    this.uyandir();
  }
  duzey(x) { this.kazanc.gain.value = x; }
  uyandir() { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { /* ilk dokunuşta açılır */ }); }

  _kare(k) {
    if (!this.gerekli || this.bozuk || this.kapali) return;
    const an = performance.now();
    let t = 0;
    for (const x of k) t += x * x;
    if (Math.sqrt(t / k.length) > ESIK) this.sonSes = an;
    if (an - this.sonSes > KUYRUK_MS) { this._bosalt(); return; }
    if (this.kodlayici.encodeQueueSize > 10) return;
    const v = new AudioData({ format: 'f32-planar', sampleRate: HIZ, numberOfFrames: k.length, numberOfChannels: 1, timestamp: (this.sayi = (this.sayi ?? 0) + 1) * KARE_US, data: k });
    this.kodlayici.encode(v);
    v.close();
  }
  _kodlandi(c) {
    const b = new Uint8Array(c.byteLength);
    c.copyTo(b);
    this.paket.push(b64(b));
    if (this.paket.length >= TOPLU) this._bosalt();
  }
  _bosalt() {
    if (!this.paket.length) return;
    const p = this.paket;
    this.paket = [];
    this.yolla({ i: this.no, p });
    this.no += p.length;
  }

  // Başka telefondan gelir: biçimi denetlenir.
  cal(pid, i, p) {
    if (this.kapali || !Number.isSafeInteger(i) || i < 0 || !Array.isArray(p) || p.length < 1 || p.length > 12 || !p.every(x => typeof x === 'string' && x.length > 0 && x.length <= 2000)) return;
    let c = this.calanlar.get(pid);
    if (!c) {
      c = { son: -1, zaman: 0 };
      c.cozucu = new AudioDecoder({ output: v => this._cozuldu(c, v), error: () => this.birak(pid) });
      c.cozucu.configure({ codec: 'opus', sampleRate: HIZ, numberOfChannels: 1 });
      this.calanlar.set(pid, c);
    }
    if (i <= c.son || c.cozucu.decodeQueueSize > 40) return;
    c.son = i + p.length - 1;
    this.uyandir();
    try { p.forEach((x, k) => c.cozucu.decode(new EncodedAudioChunk({ type: 'key', timestamp: (i + k) * KARE_US, data: coz(x) }))); } catch { /* bozuk paket */ }
  }
  _cozuldu(c, v) {
    const an = this.ctx.currentTime;
    if (this.kapali || this.ctx.state !== 'running' || c.zaman - an > EN_COK_BIRIKEN) { v.close(); return; }
    const b = this.ctx.createBuffer(1, v.numberOfFrames, v.sampleRate);
    v.copyTo(b.getChannelData(0), { planeIndex: 0, format: 'f32-planar' });
    v.close();
    if (c.zaman < an + 0.01) c.zaman = an + TAMPON;
    const s = this.ctx.createBufferSource();
    s.buffer = b;
    s.connect(this.kazanc);
    s.start(c.zaman);
    c.zaman += b.duration;
  }
  birak(pid) {
    const c = this.calanlar.get(pid);
    this.calanlar.delete(pid);
    if (c && c.cozucu.state !== 'closed') c.cozucu.close();
  }
  kapat() {
    this.kapali = true;
    for (const p of [...this.calanlar.keys()]) this.birak(p);
    if (this.kodlayici && this.kodlayici.state !== 'closed') this.kodlayici.close();
    this.kaynak?.disconnect();
    this.dugum?.disconnect();
    this.ctx.close().catch(() => { /* zaten kapalı */ });
  }
}
