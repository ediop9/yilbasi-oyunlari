// Konuşma sesini güçlendirme. Kulaklık kipinde tarayıcının kendi ses ayarı kapalıdır; onun işini burası görür.
const HEDEF = 0.12, EN_COK = 8, SES_ESIGI = 0.004, KULAKLIK_KATI = 2;

// Yükseltilen ses bozulmasın diye tepeleri yumuşatır.
export function sinirla(ctx) {
  const k = ctx.createDynamicsCompressor();
  k.threshold.value = -14; k.knee.value = 10; k.ratio.value = 12; k.attack.value = 0.003; k.release.value = 0.2;
  return k;
}

export class Guclendirici {
  constructor() { this.ctx = new AudioContext({ latencyHint: 'interactive' }); }
  // Ses motoru açılamazsa false: çağıran ham mikrofonla sürdürür.
  async ac() {
    if (this.ctx.state !== 'running') await Promise.race([this.ctx.resume().catch(() => {}), new Promise(t => setTimeout(t, 1500))]);
    return this.ctx.state === 'running';
  }
  uyandir() { if (this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume().catch(() => {}); }

  // Mikrofon -> uğultu süzgeci -> kendini ayarlayan kazanç -> sınırlayıcı -> yollanacak akış
  mikrofon(m) {
    const { ctx } = this, suz = ctx.createBiquadFilter(), olc = ctx.createAnalyser(), g = ctx.createGain(), cik = ctx.createMediaStreamDestination(), d = new Float32Array(2048);
    suz.type = 'highpass'; suz.frequency.value = 90;
    olc.fftSize = 2048;
    g.gain.value = 2.5;
    cik.channelCount = 1;
    this.mikKaynak = ctx.createMediaStreamSource(m);
    this.mikKaynak.connect(suz);
    suz.connect(olc);
    suz.connect(g).connect(sinirla(ctx)).connect(cik);
    let k = 2.5;
    // Yalnız konuşurken ayarlanır; sessizlikte ortam gürültüsü yükseltilmez. Kısarken hızlı, açarken yavaş.
    this.saat = setInterval(() => {
      olc.getFloatTimeDomainData(d);
      let t = 0;
      for (const x of d) t += x * x;
      const guc = Math.sqrt(t / d.length);
      if (guc < SES_ESIGI) return;
      const hedef = Math.min(EN_COK, Math.max(1, HEDEF / guc));
      k += (hedef - k) * (hedef < k ? 0.35 : 0.08);
      g.gain.setTargetAtTime(k, ctx.currentTime, 0.08);
    }, 100);
    return cik.stream;
  }
  // Karşıdan gelen iz -> kazanç -> kulaklık
  hoparlor(iz, duzey) {
    const g = this.ctx.createGain(), k = this.ctx.createMediaStreamSource(new MediaStream([iz])), s = sinirla(this.ctx);
    g.gain.value = duzey * KULAKLIK_KATI;
    k.connect(g).connect(s).connect(this.ctx.destination);
    return { duzey: x => { g.gain.value = x * KULAKLIK_KATI; }, birak: () => { k.disconnect(); s.disconnect(); } };
  }
  kapat() { clearInterval(this.saat); this.ctx.close().catch(() => {}); }
}
export const kat = kulaklik => (kulaklik ? KULAKLIK_KATI : 1);