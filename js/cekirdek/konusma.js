// Sesli konuşma. Ses telefondan telefona gider (WebRTC, uçtan uca şifreli); bağlantı kurma iletileri odanın
// şifreli kanallarından geçer. Doğrudan bağlanamayan çiftte ses de o kanallardan gider (aktarma.js). Mikrofon yalnız oyuncu "Konuşmaya Katıl" deyince açılır.
// İleti kaybolabilir: varlık bildirimi yinelenir, yanıtsız teklif yeniden yollanır. Her çiftte kimliği küçük olan arar.
import { kimlik } from './kripto.js';
import { Aktarma, aktarmaVar } from './aktarma.js';
import { Guclendirici, kat } from './guclendir.js';

const VAR_MS = 4000, YOK_MS = 13000, KURMA_MS = 15000, YINELE_MS = 2500, TOPLA_MS = 2500, YEDEK_MS = 3500;
const simdi = () => performance.now();
const kisa = (x, n) => typeof x === 'string' && x.length > 0 && x.length <= n;

// Aday adresler tek seferde yollansın diye toplanmaları beklenir.
const topla = pc => new Promise(t => {
  if (pc.iceGatheringState === 'complete') { t(); return; }
  const saat = setTimeout(t, TOPLA_MS);
  pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(saat); t(); } });
});

export class Konusma {
  // s: {buz: [iceServers], ben() -> pid, kisiler() -> bot olmayanların pid listesi, yolla(hedef | '', ileti), degisti(), katildi(pid), uzaktan('kapatti' | 'acti' | 'iste', pid), sessizler: [pid], sakla(liste), kulaklik: true | false | null (seçilmedi), kulaklikSakla(acik), duzey: 0-2 (konuşma sesi), duzeySakla(x)}
  constructor(s) {
    Object.assign(this, s);
    this.oturum = null;               // konuşmadaysak rastgele kimlik
    this.mik = null;
    this.mikAcik = true;
    this.sessiz = new Set(this.sessizler);
    this.esler = new Map();           // pid -> konuşmadaki öteki oyuncu
    this.saat = setInterval(() => this._tik(), 1000);
  }
  get icinde() { return !!this.oturum; }

  // Android, yankı önlemeli mikrofon açılınca arama kipine geçer ve sesi Bluetooth kulaklığa değil telefona verir.
  // Kulaklıkta yankı olmaz: işlemesiz mikrofon istenir, telefon müzik kipinde kalır, ses kulaklıktan çıkar.
  _mikAl() {
    const i = !this.kulaklik;
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: i, noiseSuppression: i, autoGainControl: i } });
  }
  async _kulaklikVar() {
    try { return (await navigator.mediaDevices.enumerateDevices()).some(c => c.kind !== 'videoinput' && /bluetooth|wired|usb head/i.test(c.label)); } catch { return false; }
  }
  async _mikKoy(m) {
    this.mik = m;
    this.cikis = m;                   // öteki telefonlara giden akış
    const t = m.getAudioTracks()[0];
    t.enabled = this.mikAcik;
    t.addEventListener('ended', () => { if (this.mik === m) this.ayril(); });
    if (!this.kulaklik) return;
    const g = new Guclendirici();
    try {
      if (await g.ac()) { this.cikis = g.mikrofon(m); this.guc = g; return; }
    } catch (h) { console.warn('Ses güçlendirilemedi', h); }
    g.kapat();
  }
  _gucBirak() {
    for (const e of this.esler.values()) { e.dal?.birak(); e.dal = null; }
    this.guc?.kapat();
    this.guc = null;
  }
  // Konuşma sesinin bu telefondaki düzeyi: 1 = olağan.
  duzeySec(x) {
    this.duzey = x;
    this.duzeySakla(x);
    this.aktarma?.duzey(x * kat(this.kulaklik));
    for (const e of this.esler.values()) this._duzeyUygula(e);
  }
  _duzeyUygula(e) {
    const sus = this.sessiz.has(e.pid);
    e.dal?.duzey(sus ? 0 : this.duzey);
    if (e.ses) { e.ses.volume = Math.min(1, this.duzey); e.ses.muted = sus || !!e.dal; }
  }
  // Konuşma sürerken de değişir: mikrofon ve hoparlör yeni kipte yeniden açılır, bağlantı kopmaz.
  async kulaklikSec(acik) {
    if (this.isteniyor || !!this.kulaklik === acik) return;
    this.kulaklik = acik;
    this.kulaklikSakla(acik);
    if (!this.icinde) { this._bildir(); return; }
    this.isteniyor = true;
    const oturum = this.oturum, no = this.aktarma?.no ?? 0;
    try {
      this.aktarma?.kapat();
      this.aktarma = null;
      for (const e of this.esler.values()) if (e.ses) { e.ses.pause(); e.ses.srcObject = null; }
      this._gucBirak();
      this.mik.getTracks().forEach(t => t.stop());
      await new Promise(t => setTimeout(t, 400));
      const m = await this._mikAl();
      if (this.oturum !== oturum) { m.getTracks().forEach(t => t.stop()); return; }
      await this._mikKoy(m);
      if (this.oturum !== oturum) { this._gucBirak(); m.getTracks().forEach(t => t.stop()); return; }
      this.sesNo = no;
      for (const e of this.esler.values()) {
        for (const g of e.pc?.getSenders() ?? []) g.replaceTrack(this.cikis.getAudioTracks()[0]).catch(h => console.warn('Mikrofon değişmedi', h));
        if (e.iz) this._sesAc(e, e.iz);
      }
    } catch (h) { if (this.oturum === oturum) this.ayril(); throw h; }
    finally { this.isteniyor = false; this._bildir(); }
  }
  _sesAc(e, iz) {
    const a = new Audio();
    a.autoplay = true;
    a.srcObject = new MediaStream([iz]);
    a.play().catch(() => { /* ses gelince kendiliğinden başlar */ });
    e.ses = a; e.iz = iz;
    // Kulaklıkta ses güçlendirilerek çalınır; öğe sessiz durur, yalnız akışı canlı tutar.
    e.dal?.birak();
    e.dal = this.guc?.hoparlor(iz, this.duzey) ?? null;
    this._duzeyUygula(e);
  }
  _aktarmaAc() {
    if (this.aktarma || this.isteniyor) return;
    this.aktarma = new Aktarma(this.cikis, x => this._sesYolla(x), this.sesNo ?? 0);
    this.aktarma.duzey(this.duzey * kat(this.kulaklik));
  }

  async katil() {
    if (this.icinde || this.isteniyor) return;
    this.isteniyor = true;
    try {
      let m = await this._mikAl();
      if (this.kulaklik === null && await this._kulaklikVar()) {      // aygıt adları ancak izin verilince görünür
        this.kulaklik = true;
        m.getTracks().forEach(t => t.stop());
        m = await this._mikAl();
      }
      if (this.kapali) { m.getTracks().forEach(t => t.stop()); return; }
      this.mikAcik = true;
      await this._mikKoy(m);
      if (this.kapali) { this._gucBirak(); m.getTracks().forEach(t => t.stop()); return; }
      this.oturum = kimlik(12);
      this.sesNo = 0;
      for (const e of this.esler.values()) Object.assign(e, { deneme: 0, sonraki: 0, ilk: simdi() });
      this._varim('');
    } finally { this.isteniyor = false; this._bildir(); }
  }

  ayril() {
    if (!this.icinde) return;
    this.yolla('', { t: 'yok' });
    this.oturum = null;
    this.aktarma?.kapat();
    this.aktarma = null;
    for (const e of this.esler.values()) { this._kes(e); e.yedek = false; }
    this._gucBirak();
    this.mik.getTracks().forEach(t => t.stop());
    this.mik = null; this.cikis = null;
    this._bildir();
  }
  kapat() { this.ayril(); this.kapali = true; clearInterval(this.saat); }

  // baskasi: mikrofonu başka bir oyuncu kapattı; yalnız o zaman uzaktan geri açılabilir.
  mikrofon(acik, baskasi = false) {
    this.mikAcik = acik;
    this.baskasiKapatti = baskasi && !acik;
    this.mik?.getAudioTracks().forEach(t => { t.enabled = acik; });
    if (this.icinde) this._varim('');
    this._bildir();
  }
  // Öteki oyuncunun mikrofonunu herkes için kapatır ya da açar. İleti kaybolursa _tik yineler.
  uzaktanMik(pid, acik) {
    const e = this.esler.get(pid);
    if (!e || !this.icinde) return;
    e.istek = { a: acik, n: kimlik(6), kez: 0 };
    this._istekYolla(e);
  }
  _istekYolla(e) { e.istek.kez++; this.yolla(e.pid, { t: 'mik', o: this.oturum, h: e.oturum, n: e.istek.n, a: e.istek.a }); }
  // Kendi kapattığı mikrofon kimsenin isteğiyle habersiz açılmaz; oyuncuya sorulur.
  _mikIstendi(e, o) {
    if (e.sonIstek === o.n) return;
    e.sonIstek = o.n;
    if (o.a === this.mikAcik) { this._varim(e.pid); return; }
    if (!o.a) { this.mikrofon(false, true); this.uzaktan('kapatti', e.pid); }
    else if (this.baskasiKapatti) { this.mikrofon(true); this.uzaktan('acti', e.pid); }
    else this.uzaktan('iste', e.pid);
  }

  // Yalnız bu telefonda: o kişinin sesi çalınmaz. Karşı tarafa bildirilmez.
  sustur(pid, sus) {
    if (sus) this.sessiz.add(pid); else this.sessiz.delete(pid);
    const e = this.esler.get(pid);
    if (e) this._duzeyUygula(e);
    this.sakla([...this.sessiz]);
    this._bildir();
  }

  // 'yok' (konuşmada değil) | 'var' (konuşmada, biz değiliz) | 'kuruluyor' | 'bagli' | 'yedek' (ses oda kanalından) | 'olmuyor'
  durum(pid) {
    const e = this.esler.get(pid);
    if (!e) return 'yok';
    if (!this.icinde) return 'var';
    return e.pc?.connectionState === 'connected' ? 'bagli' : e.yedek ? 'yedek' : e.deneme >= 2 ? 'olmuyor' : 'kuruluyor';
  }
  mikKapali(pid) { return this.esler.get(pid)?.mik === false; }

  _bildir() {
    const iz = JSON.stringify([this.oturum, this.mikAcik, this.kulaklik, [...this.sessiz], [...this.esler.keys()].map(p => [p, this.durum(p), this.mikKapali(p)])]);
    if (iz === this.iz || this.kapali) return;
    this.iz = iz;
    this.degisti();
  }
  _varim(hedef) { if (hedef === '') this.sonVar = simdi(); this.yolla(hedef, { t: 'var', o: this.oturum, m: this.mikAcik, a: aktarmaVar() }); }

  // Doğrudan bağlantısı olmayan çiftler için yedek yol. Bir kez açılınca konuşma bitene dek durur; gerekmeyince susar.
  _yedekBak(an) {
    let gerekli = false;
    for (const e of this.esler.values()) {
      e.yedek = this.icinde && e.akt && aktarmaVar() && !this.aktarma?.bozuk && e.pc?.connectionState !== 'connected' && (e.deneme > 0 || an - e.ilk > YEDEK_MS);
      if (e.yedek) gerekli = true;
    }
    if (gerekli) this._aktarmaAc();
    if (this.aktarma) { this.aktarma.gerekli = gerekli && this.mikAcik; if (gerekli) this.aktarma.uyandir(); }
  }
  _sesYolla(x) {
    if (!this.icinde || !this.mikAcik) return;
    const l = [...this.esler.values()].filter(e => e.yedek);
    if (l.length) this.yolla(l.length === 1 ? l[0].pid : '', { t: 'ses', o: this.oturum, ...x });
  }
  _sesGeldi(pid, o) {
    const e = this.esler.get(pid);
    if (!this.icinde || e?.oturum !== o.o || !aktarmaVar()) return;
    e.an = simdi();
    if (e.pc?.connectionState === 'connected' || this.sessiz.has(pid)) return;
    this._aktarmaAc();
    this.aktarma?.cal(pid, o.i, o.p);
  }

  _es(pid, oturum) {
    let e = this.esler.get(pid);
    if (e?.oturum === oturum) { e.an = simdi(); return e; }
    if (e) { this._kes(e); this.aktarma?.birak(pid); }
    e = { pid, oturum, an: simdi(), ilk: simdi(), akt: false, yedek: false, mik: true, deneme: 0, sonraki: 0, n: '', pc: null, ses: null, ileti: null };
    this.esler.set(pid, e);
    if (this.icinde) this._varim(pid);
    else this.katildi(pid);
    return e;
  }

  // pid: kurucunun kanal anahtarından belirlediği gönderen; iletideki bir alan değildir.
  gelen(pid, o) {
    if (this.kapali || pid === this.ben() || !this.kisiler().includes(pid)) return;
    if (o.t === 'yok') { const e = this.esler.get(pid); if (e) { this._kes(e); this.aktarma?.birak(pid); this.esler.delete(pid); } }
    else if (!kisa(o.o, 40)) return;
    else if (o.t === 'var') { const e = this._es(pid, o.o); e.mik = o.m !== false; e.akt = o.a === true; if (e.istek?.a === e.mik) e.istek = null; }
    else if (o.t === 'ses') { this._sesGeldi(pid, o); return; }
    else if (o.t === 'mik') { if (this.icinde && o.h === this.oturum && kisa(o.n, 40) && typeof o.a === 'boolean') this._mikIstendi(this._es(pid, o.o), o); }
    else if (this.icinde && o.h === this.oturum && kisa(o.n, 40) && kisa(o.s, 7000)) {
      if (o.t === 'teklif' && pid < this.ben()) this._yanitla(this._es(pid, o.o), o).catch(h => console.warn('Konuşma yanıtı kurulamadı', h));
      else if (o.t === 'yanit') {
        const e = this.esler.get(pid);
        if (e?.oturum === o.o && e.n === o.n && e.pc?.signalingState === 'have-local-offer') e.pc.setRemoteDescription({ type: 'answer', sdp: o.s }).catch(h => console.warn('Konuşma yanıtı geçersiz', h));
      }
    }
    this._bildir();
  }

  _kur(e, n) {
    this._kes(e);
    const pc = new RTCPeerConnection({ iceServers: this.buz });
    Object.assign(e, { pc, n, bas: simdi(), sonYolla: 0, ileti: null });
    for (const t of this.cikis.getAudioTracks()) pc.addTrack(t, this.cikis);
    pc.addEventListener('track', o => {
      if (e.pc !== pc || o.track.kind !== 'audio') return;
      this._sesAc(e, o.track);
    });
    pc.addEventListener('connectionstatechange', () => {
      if (e.pc !== pc) return;
      if (pc.connectionState === 'connected') e.deneme = 0;
      else if (pc.connectionState === 'disconnected') e.bas = simdi();   // kendi düzelsin diye süre tanınır
      this._bildir();
    });
    return pc;
  }
  _kes(e) {
    e.pc?.close();
    if (e.ses) { e.ses.pause(); e.ses.srcObject = null; }
    e.dal?.birak();
    e.pc = null; e.ses = null; e.dal = null; e.iz = null; e.ileti = null;
  }
  _gonder(e) { e.sonYolla = simdi(); this.yolla(e.pid, e.ileti); }

  async _ara(e) {
    const pc = this._kur(e, kimlik(9));
    await pc.setLocalDescription(await pc.createOffer());
    await topla(pc);
    if (e.pc !== pc || !this.icinde) return;
    e.ileti = { t: 'teklif', o: this.oturum, h: e.oturum, n: e.n, s: pc.localDescription.sdp };
    this._gonder(e);
  }
  async _yanitla(e, o) {
    if (e.n === o.n) { if (e.ileti) this._gonder(e); return; }     // teklif yinelendi: yanıt yolda kaybolmuş
    const pc = this._kur(e, o.n);
    await pc.setRemoteDescription({ type: 'offer', sdp: o.s });
    await pc.setLocalDescription(await pc.createAnswer());
    await topla(pc);
    if (e.pc !== pc || !this.icinde) return;
    e.ileti = { t: 'yanit', o: this.oturum, h: e.oturum, n: e.n, s: pc.localDescription.sdp };
    this._gonder(e);
  }

  _tik() {
    const an = simdi(), ben = this.ben(), odada = this.kisiler();
    if (this.icinde && an - this.sonVar >= VAR_MS) this._varim('');
    for (const e of [...this.esler.values()]) {
      const bagli = e.pc?.connectionState === 'connected';
      // Ses sürüyorsa kurucunun kısa kopması konuşmayı kesmez.
      if (!odada.includes(e.pid) || (!bagli && an - e.an > YOK_MS)) { this._kes(e); this.aktarma?.birak(e.pid); this.esler.delete(e.pid); continue; }
      if (this.icinde && e.istek) { if (e.istek.kez < 4) this._istekYolla(e); else e.istek = null; }
      if (!this.icinde || bagli) continue;
      if (e.pc) {
        if (e.pc.connectionState === 'failed' || an - e.bas > KURMA_MS) { this._kes(e); e.deneme++; e.sonraki = an + Math.min(2000 * e.deneme, e.yedek ? 45000 : 15000); }
        else if (e.ileti?.t === 'teklif' && e.pc.signalingState === 'have-local-offer' && an - e.sonYolla > YINELE_MS) this._gonder(e);
      } else if (ben < e.pid && an >= e.sonraki) this._ara(e).catch(h => console.warn('Konuşma teklifi kurulamadı', h));
    }
    this._yedekBak(an);
    this.guc?.uyandir();
    this._bildir();
  }
}
