// Sesler. Ses dosyası yoktur: her ses bir kez hesaplanıp (OfflineAudioContext) bellekte tutulur, sonra ucuza çalınır.
//   cal('patlama', { gec: ms, guc: 1, pan: -1..1, hiz: 1 })   hazır değilse ya da ses kapalıysa sessizce geçer
//   ortam('savas' | null)                                     arka plan: deniz, rüzgâr, uzaktan top sesleri
//   ayarla({ sesDuzeyi, ortamDuzeyi })                        kullanıcı ayarı, 0 (kapalı) - 100
// Tarayıcı ilk dokunuştan önce ses çalmaya izin vermez; bağlam o yüzden ilk dokunuşta kurulur. Mikrofon burada kullanılmaz (konusma.js).

const HZ = 32000;
const ara = (a, b) => a + Math.random() * (b - a);
const sessiz = 0.0001;

let baglam = null, ana = null, ortamCikis = null, acik = true, sesGuc = 1, ortamGuc = 1;
let istenenOrtam = null, suren = null;
const ORTAM_GUC = 0.42;
const tampon = new Map(), sonCalis = new Map();

// ---- Yapı taşları (k: çevrim dışı bağlam) ----
function gurultuTamponu(k, sure, renk) {
  const b = k.createBuffer(1, Math.ceil(sure * k.sampleRate), k.sampleRate), d = b.getChannelData(0);
  let s = 0;
  for (let i = 0; i < d.length; i++) {
    const x = Math.random() * 2 - 1;
    if (renk === 'kahve') { s = (s + 0.03 * x) / 1.03; d[i] = s * 5; } else d[i] = x;
  }
  return b;
}
function yankiKur(k, sure, koyu) {
  const n = Math.ceil(sure * k.sampleRate), b = k.createBuffer(1, n, k.sampleRate), d = b.getChannelData(0);
  let s = 0;
  for (let i = 0; i < n; i++) { const t = i / n; s += ((Math.random() * 2 - 1) - s) * (koyu ? 0.12 : 0.45); d[i] = s * (1 - t) ** 3; }
  const c = k.createConvolver();
  c.buffer = b;
  return c;
}
// Ses yükselir (atak), sonra söner.
function zarf(k, g, t, atak, sure, guc) {
  g.gain.setValueAtTime(sessiz, t);
  g.gain.exponentialRampToValueAtTime(Math.max(sessiz, guc), t + atak);
  g.gain.exponentialRampToValueAtTime(sessiz, t + sure);
}
const kaydir = (p, f, t, sure) => {
  const l = Array.isArray(f) ? f : [f];
  p.setValueAtTime(l[0], t);
  l.slice(1).forEach((x, i) => p.exponentialRampToValueAtTime(x, t + sure * (i + 1) / (l.length - 1)));
};
function ton(k, cikis, { f, tip = 'sine', t = 0, sure = 0.3, atak = 0.005, guc = 0.5 }) {
  const o = k.createOscillator(), g = k.createGain();
  o.type = tip;
  kaydir(o.frequency, f, t, sure);
  zarf(k, g, t, atak, sure, guc);
  o.connect(g).connect(cikis);
  o.start(t); o.stop(t + sure + 0.02);
}
function gur(k, cikis, { f, suz = 'lowpass', q = 0.7, renk, t = 0, sure = 0.3, atak = 0.004, guc = 0.5 }) {
  const s = k.createBufferSource(), z = k.createBiquadFilter(), g = k.createGain();
  s.buffer = gurultuTamponu(k, sure + 0.05, renk);
  z.type = suz; z.Q.value = q;
  kaydir(z.frequency, f, t, sure);
  zarf(k, g, t, atak, sure, guc);
  s.connect(z).connect(g).connect(cikis);
  s.start(t);
}
function bozucu(k, cikis, guc = 3) {
  const w = k.createWaveShaper(), e = new Float32Array(1025);
  for (let i = 0; i < 1025; i++) e[i] = Math.tanh((i / 512 - 1) * guc);
  w.curve = e;
  w.connect(cikis);
  return w;
}
function yankili(k, cikis, sure, oran, koyu = true) {
  const c = yankiKur(k, sure, koyu), g = k.createGain(), giris = k.createGain();
  g.gain.value = oran;
  giris.connect(cikis);
  giris.connect(c).connect(g).connect(cikis);
  return giris;
}
const damlalar = (k, c, bas, son, adet, guc) => {
  for (let i = 0; i < adet; i++) { const f = ara(320, 900); ton(k, c, { f: [f, f * ara(1.6, 2.6)], t: ara(bas, son), sure: ara(0.03, 0.09), guc: guc * ara(0.3, 1) }); }
};
const patlat = (k, c, t = 0) => {
  const b = bozucu(k, c, 3.2);
  gur(k, c, { f: 1400, suz: 'highpass', t, sure: 0.09, atak: 0.001, guc: 0.9 });
  gur(k, b, { f: [3200, 420, 70], renk: 'kahve', t, sure: 1.7, atak: 0.003, guc: 1 });
  gur(k, b, { f: [900, 180], t, sure: 0.55, atak: 0.002, guc: 0.5 });
  ton(k, c, { f: [125, 44, 26], t, sure: 1.2, atak: 0.003, guc: 0.95 });
  for (let i = 0; i < 16; i++) gur(k, c, { f: ara(900, 3600), suz: 'bandpass', q: 3, t: t + ara(0.18, 1.4), sure: ara(0.02, 0.09), atak: 0.001, guc: ara(0.05, 0.28) });
};
const cinla = (k, c, notalar, { aralik = 0.09, sure = 0.5, guc = 0.35, tip = 'triangle' } = {}) => notalar.forEach((f, i) => {
  ton(k, c, { f, tip, t: i * aralik, sure, guc });
  ton(k, c, { f: f * 2, t: i * aralik, sure: sure * 0.6, guc: guc * 0.35 });
});
const tikirti = (k, c, adet, bas, son, f = [1400, 3400], guc = 0.5) => {
  for (let i = 0; i < adet; i++) {
    const t = ara(bas, son);
    gur(k, c, { f: ara(f[0], f[1]), suz: 'bandpass', q: 5, t, sure: ara(0.02, 0.05), atak: 0.001, guc: guc * ara(0.5, 1) });
    ton(k, c, { f: ara(f[0], f[1]) / 2, t, sure: 0.025, atak: 0.001, guc: guc * 0.3 });
  }
};
// Ahşaba vurma: birbirine uyumsuz üç kısa tını.
const tahta = (k, c, t, g) => { for (const [f, s, a] of [[430, 0.11, 1], [890, 0.07, 0.7], [1530, 0.04, 0.45]]) ton(k, c, { f: [f * ara(0.95, 1.06), f * 0.9], t, sure: s, atak: 0.001, guc: g * a }); };
// Bakır üflemeli taklidi: zafer borusu ve gemi düdüğü.
const boru = (k, c, f, t, sure, guc = 0.22) => {
  const z = k.createBiquadFilter(), g = k.createGain();
  z.type = 'lowpass';
  z.frequency.setValueAtTime(f * 1.5, t); z.frequency.linearRampToValueAtTime(f * 5, t + 0.07); z.frequency.linearRampToValueAtTime(f * 2.4, t + sure);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + 0.035); g.gain.setValueAtTime(guc, t + sure * 0.7); g.gain.linearRampToValueAtTime(0, t + sure);
  z.connect(g).connect(c);
  for (const d of [-5, 4]) { const o = k.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(z); o.start(t); o.stop(t + sure + 0.02); }
};

// ---- Sesler: [saniye, tepe düzeyi, kur(k, çıkış)] ----
const TARIF = {
  // Arayüz
  dugme: [0.08, 0.16, (k, c) => { ton(k, c, { f: [620, 380], sure: 0.045, atak: 0.001, guc: 0.5 }); gur(k, c, { f: 2600, suz: 'bandpass', sure: 0.02, atak: 0.001, guc: 0.25 }); }],
  citcit: [0.06, 0.4, (k, c) => { gur(k, c, { f: 2600, suz: 'bandpass', q: 2.5, sure: 0.025, atak: 0.001, guc: 1 }); ton(k, c, { f: [820, 520], tip: 'triangle', sure: 0.035, atak: 0.001, guc: 0.6 }); }],
  disBas: [0.4, 0.5, (k, c) => { ton(k, c, { f: [520, 240], tip: 'triangle', sure: 0.07, atak: 0.001, guc: 0.8 }); gur(k, c, { f: 2400, suz: 'bandpass', q: 2, sure: 0.03, atak: 0.001, guc: 0.8 }); for (let i = 0; i < 4; i++) gur(k, c, { f: 1500 + i * 260, suz: 'bandpass', q: 4, t: 0.09 + i * 0.055, sure: 0.022, atak: 0.001, guc: 0.45 }); }],
  cene: [0.9, 0.9, (k, c) => { const y = yankili(k, c, 0.3, 0.4); gur(k, c, { f: [500, 3200], suz: 'bandpass', q: 1, sure: 0.07, atak: 0.05, guc: 0.4 }); for (const t of [0.07, 0.13]) { const g = t < 0.1 ? 1 : 0.45; tahta(k, y, t, g); gur(k, y, { f: 2100, suz: 'bandpass', q: 0.8, t, sure: 0.07, atak: 0.001, guc: g }); ton(k, y, { f: [210, 60], t, sure: 0.22, atak: 0.001, guc: g }); } }],
  tik: [0.08, 0.22, (k, c) => { ton(k, c, { f: 1250, tip: 'triangle', sure: 0.05, atak: 0.001 }); }],
  sayim: [0.3, 0.35, (k, c) => { ton(k, c, { f: 660, tip: 'triangle', sure: 0.24 }); ton(k, c, { f: 1320, sure: 0.12, guc: 0.2 }); }],
  sira: [0.8, 0.32, (k, c) => cinla(k, c, [784, 1175], { aralik: 0.12, sure: 0.55 })],
  puan: [0.5, 0.3, (k, c) => cinla(k, c, [988, 1319], { aralik: 0.07, sure: 0.35 })],
  dogru: [1.1, 0.42, (k, c) => cinla(k, yankili(k, c, 0.6, 0.5, false), [659, 784, 988, 1319], { aralik: 0.085, sure: 0.6 })],
  yanlis: [0.7, 0.4, (k, c) => { for (const f of [196, 147]) { const t = f === 196 ? 0 : 0.18; ton(k, c, { f: [f, f * 0.94], tip: 'sawtooth', t, sure: 0.34, atak: 0.01, guc: 0.3 }); ton(k, c, { f: f * 1.06, tip: 'square', t, sure: 0.34, atak: 0.01, guc: 0.12 }); } }],
  zil: [1.3, 0.4, (k, c) => { for (let i = 0; i < 9; i++) for (const f of [1870, 2790]) ton(k, c, { f, t: i * 0.065, sure: i === 8 ? 0.7 : 0.12, atak: 0.001, guc: 0.3 }); }],
  zafer: [3, 0.6, (k, c) => {
    const y = yankili(k, c, 1.4, 0.7, false);
    [[392, 0, 0.16], [523, 0.17, 0.16], [659, 0.34, 0.16], [784, 0.51, 0.34], [659, 0.88, 0.14], [784, 1.04, 1.1]].forEach(([f, t, s]) => { boru(k, y, f, t, s); boru(k, y, f / 2, t, s, 0.12); });
    boru(k, y, 523, 1.04, 1.1, 0.16); boru(k, y, 1047, 1.04, 1.1, 0.1);
    for (const t of [0, 0.51, 1.04]) { ton(k, y, { f: [110, 55], t, sure: 0.4, guc: 0.6 }); gur(k, y, { f: 5200, suz: 'highpass', t, sure: t > 1 ? 1.2 : 0.2, guc: 0.12 }); }
  }],
  kayip: [1.8, 0.42, (k, c) => { const y = yankili(k, c, 1, 0.5); [[392, 0], [370, 0.28], [349, 0.56], [294, 0.86]].forEach(([f, t]) => boru(k, y, f / 2, t, t > 0.8 ? 0.8 : 0.26, 0.25)); }],
  berabere: [1.5, 0.4, (k, c) => cinla(k, yankili(k, c, 0.8, 0.5, false), [523, 659, 784, 659, 1047], { aralik: 0.13, sure: 0.6 })],
  // Masa oyunları
  kart: [0.28, 0.35, (k, c) => { gur(k, c, { f: [900, 4200], suz: 'bandpass', q: 1, sure: 0.13, atak: 0.05, guc: 0.6 }); gur(k, c, { f: 1500, t: 0.13, sure: 0.05, atak: 0.001, guc: 0.6 }); }],
  kilit: [0.35, 0.4, (k, c) => { ton(k, c, { f: [240, 120], sure: 0.1, atak: 0.001 }); tikirti(k, c, 2, 0.03, 0.12, [1800, 2600]); }],
  damga: [0.6, 0.65, (k, c) => { const y = yankili(k, c, 0.35, 0.4); ton(k, y, { f: [170, 52], sure: 0.24, atak: 0.001, guc: 0.9 }); gur(k, y, { f: [2400, 300], sure: 0.14, atak: 0.001, guc: 0.6 }); }],
  // Avuçta kısa bir şıkırtı, sonra zarların ahşap tahtaya çarpıp sekmesi.
  zar: [1.15, 0.7, (k, c) => {
    const y = yankili(k, c, 0.18, 0.5);
    for (let i = 0; i < 3; i++) tikirti(k, y, 3, i * 0.08, i * 0.08 + 0.04, [1500, 3000], 0.22);
    for (const [t, g] of [[0.34, 1], [0.41, 0.85], [0.55, 0.6], [0.63, 0.5], [0.74, 0.32], [0.81, 0.24], [0.89, 0.14], [0.96, 0.1]]) { tahta(k, y, t, g); gur(k, y, { f: ara(2200, 3400), suz: 'bandpass', q: 4, t, sure: 0.035, atak: 0.001, guc: g }); }
  }],
  zarSalla: [0.7, 0.4, (k, c) => { for (let i = 0; i < 6; i++) tikirti(k, c, 4, i * 0.1, i * 0.1 + 0.05, [700, 1700], 0.5); }],
  adim: [0.22, 0.6, (k, c) => { const y = yankili(k, c, 0.12, 0.4); tahta(k, y, 0, 1); gur(k, y, { f: 2100, suz: 'bandpass', q: 1.5, sure: 0.03, atak: 0.001, guc: 0.6 }); }],
  konma: [0.45, 0.75, (k, c) => { const y = yankili(k, c, 0.25, 0.5); tahta(k, y, 0, 1); tahta(k, y, 0.012, 0.8); ton(k, y, { f: [180, 80], sure: 0.16, atak: 0.001, guc: 0.8 }); gur(k, y, { f: 1500, suz: 'bandpass', q: 1, sure: 0.05, atak: 0.001, guc: 0.9 }); tahta(k, y, 0.11, 0.25); }],
  // Raftaki tahta: menteşe hışırtısı, sonra arkaya çarpma; kalkışta tek tıkırtı.
  devril: [0.42, 0.6, (k, c) => { const y = yankili(k, c, 0.15, 0.35); gur(k, c, { f: [900, 2400], suz: 'bandpass', q: 1.2, sure: 0.15, atak: 0.08, guc: 0.22 }); tahta(k, y, 0.17, 1); ton(k, y, { f: [260, 120], t: 0.17, sure: 0.1, atak: 0.001, guc: 0.6 }); tahta(k, y, 0.235, 0.3); }],
  kalk: [0.3, 0.45, (k, c) => { const y = yankili(k, c, 0.12, 0.3); gur(k, c, { f: [2200, 1100], suz: 'bandpass', q: 1.2, sure: 0.1, atak: 0.03, guc: 0.2 }); tahta(k, y, 0.12, 0.8); }],
  para: [0.8, 0.34, (k, c) => { for (let i = 0; i < 6; i++) { const t = i * 0.065, f = ara(2300, 3300); ton(k, c, { f, t, sure: 0.3, atak: 0.001, guc: 0.3 }); ton(k, c, { f: f * 1.51, t, sure: 0.18, atak: 0.001, guc: 0.18 }); } }],
  kasa: [1, 0.4, (k, c) => { tikirti(k, c, 3, 0, 0.1, [900, 2000]); for (const f of [2093, 3136, 4186]) ton(k, c, { f, t: 0.14, sure: 0.75, atak: 0.001, guc: 0.25 }); }],
  ev: [0.9, 0.45, (k, c) => { for (const t of [0, 0.19, 0.38]) { ton(k, c, { f: [900, 700], tip: 'triangle', t, sure: 0.06, atak: 0.001 }); gur(k, c, { f: 1500, suz: 'bandpass', q: 2, t, sure: 0.05, atak: 0.001, guc: 0.7 }); ton(k, c, { f: [200, 120], t, sure: 0.09, atak: 0.001, guc: 0.6 }); } cinla(k, c, [1319], { sure: 0.01, guc: 0.01 }); }],
  iflas: [1.6, 0.5, (k, c) => { ton(k, c, { f: [420, 60], tip: 'sawtooth', sure: 1.1, guc: 0.25 }); ton(k, c, { f: [90, 35], t: 1.05, sure: 0.5, guc: 0.9 }); gur(k, c, { f: [1600, 200], t: 1.05, sure: 0.4, guc: 0.6 }); }],
  dus: [0.4, 0.4, (k, c) => { ton(k, c, { f: [600, 140], tip: 'triangle', sure: 0.3 }); }],
  ibre: [1.2, 0.22, (k, c) => { ton(k, c, { f: [240, 760, 420, 560], tip: 'triangle', sure: 1.1, atak: 0.1, guc: 0.3 }); gur(k, c, { f: [700, 2600, 1500], suz: 'bandpass', q: 5, sure: 1.1, atak: 0.1, guc: 0.4 }); }],
  simsek: [1.1, 0.6, (k, c) => { const y = yankili(k, c, 0.8, 0.5); for (let i = 0; i < 9; i++) gur(k, y, { f: ara(1500, 6500), suz: 'bandpass', q: 1, t: ara(0, 0.2), sure: ara(0.02, 0.09), atak: 0.001, guc: ara(0.4, 1) }); ton(k, y, { f: [1900, 90], tip: 'sawtooth', sure: 0.22, atak: 0.001, guc: 0.3 }); }],
  havai: [1.7, 0.45, (k, c) => { const y = yankili(k, c, 1, 0.6); ton(k, y, { f: [500, 1900], sure: 0.4, atak: 0.1, guc: 0.1 }); gur(k, y, { f: [1600, 160], renk: 'kahve', t: 0.42, sure: 0.6, guc: 1 }); for (let i = 0; i < 26; i++) gur(k, y, { f: ara(3000, 7000), suz: 'bandpass', q: 3, t: ara(0.5, 1.3), sure: 0.025, atak: 0.001, guc: ara(0.08, 0.3) }); }],
  ruzgar: [1.8, 0.4, (k, c) => { gur(k, c, { f: [350, 1100, 500, 900, 300], suz: 'bandpass', q: 3, sure: 1.7, atak: 0.4, guc: 1 }); }],
  // Kargaşa Adası
  hop: [0.25, 0.35, (k, c) => { ton(k, c, { f: [320, 760], tip: 'triangle', sure: 0.16, atak: 0.004 }); }],
  firlat: [0.3, 0.4, (k, c) => { gur(k, c, { f: [600, 3200, 900], suz: 'bandpass', q: 1.4, sure: 0.24, atak: 0.05, guc: 0.9 }); }],
  yumruk: [0.5, 0.75, (k, c) => { const y = yankili(k, c, 0.25, 0.35); ton(k, y, { f: [240, 62], sure: 0.2, atak: 0.001, guc: 1 }); gur(k, y, { f: [2600, 500], sure: 0.11, atak: 0.001, guc: 0.9 }); ton(k, y, { f: [900, 380], tip: 'square', sure: 0.05, atak: 0.001, guc: 0.25 }); }],
  kartopu: [0.45, 0.6, (k, c) => { gur(k, c, { f: [1900, 420], suz: 'bandpass', q: 0.8, sure: 0.2, atak: 0.001, guc: 1 }); ton(k, c, { f: [210, 90], sure: 0.12, atak: 0.001, guc: 0.6 }); for (let i = 0; i < 9; i++) gur(k, c, { f: ara(1600, 4200), suz: 'bandpass', q: 3, t: ara(0.05, 0.32), sure: 0.03, atak: 0.001, guc: ara(0.1, 0.3) }); }],
  isinlan: [1, 0.4, (k, c) => { const y = yankili(k, c, 0.6, 0.6, false); ton(k, y, { f: [260, 1500, 500, 2100], sure: 0.75, atak: 0.05, guc: 0.4 }); ton(k, y, { f: [390, 2200, 760, 3100], tip: 'triangle', sure: 0.75, atak: 0.08, guc: 0.2 }); }],
  // Havayı yaran savuruş, sonra uyumsuz çelik tınısı.
  kilic: [1.1, 0.55, (k, c) => { const y = yankili(k, c, 0.5, 0.45, false); gur(k, y, { f: [900, 5200, 2200], suz: 'bandpass', q: 1.6, sure: 0.2, atak: 0.1, guc: 0.6 }); gur(k, y, { f: 4200, suz: 'highpass', t: 0.14, sure: 0.06, atak: 0.001, guc: 0.9 }); for (const [f, s, g] of [[1130, 0.5, 0.4], [1870, 0.7, 0.4], [2790, 0.55, 0.3], [4310, 0.35, 0.2], [5630, 0.22, 0.14]]) { ton(k, y, { f: [f * 1.01, f], t: 0.14, sure: s, atak: 0.001, guc: g }); ton(k, y, { f: f * 1.007, t: 0.14, sure: s * 0.8, atak: 0.001, guc: g * 0.6 }); } }],
  ok: [0.75, 0.5, (k, c) => { const y = yankili(k, c, 0.2, 0.3); ton(k, y, { f: [310, 180], tip: 'sawtooth', sure: 0.13, atak: 0.001, guc: 0.45 }); gur(k, y, { f: [1400, 4800, 2400], suz: 'bandpass', q: 2.2, t: 0.02, sure: 0.32, atak: 0.05, guc: 0.8 }); tahta(k, y, 0.34, 0.9); gur(k, y, { f: 2300, suz: 'bandpass', q: 1.5, t: 0.34, sure: 0.05, atak: 0.001, guc: 0.9 }); ton(k, y, { f: [168, 150], tip: 'triangle', t: 0.35, sure: 0.3, atak: 0.002, guc: 0.35 }); }],
  // Gemi topu: kabaran alev, ardından gülle patlaması.
  ejder: [3.2, 0.95, (k, c) => {
    const y = yankili(k, c, 2, 0.7), b = bozucu(k, y, 2.8);
    gur(k, b, { f: [260, 1500, 800, 2100], suz: 'bandpass', q: 0.8, sure: 0.85, atak: 0.3, guc: 0.9 });
    for (const m of [1, 1.06, 1.49]) ton(k, b, { f: [62 * m, 118 * m, 84 * m], tip: 'sawtooth', sure: 0.85, atak: 0.2, guc: 0.22 });
    patlat(k, y, 0.7);
  }],
  zincir: [1.1, 0.5, (k, c) => { const y = yankili(k, c, 0.35, 0.4, false); for (let i = 0; i < 15; i++) { const t = i * 0.05 + ara(0, 0.018), f = ara(1500, 3100), g = ara(0.4, 1); ton(k, y, { f, t, sure: 0.09, atak: 0.001, guc: 0.3 * g }); ton(k, y, { f: f * 1.47, t, sure: 0.06, atak: 0.001, guc: 0.22 * g }); gur(k, y, { f: f * 1.2, suz: 'bandpass', q: 3, t, sure: 0.025, atak: 0.001, guc: 0.7 * g }); } ton(k, y, { f: [260, 120], t: 0.78, sure: 0.16, atak: 0.001, guc: 0.7 }); for (const f of [620, 1040, 1710]) ton(k, y, { f, tip: 'triangle', t: 0.78, sure: 0.26, atak: 0.001, guc: 0.22 }); }],
  // Dev ahtapot: gırtlaktan yükselip alçalan, sonu fokurdayan komik kükreme.
  devKukre: [2.4, 0.85, (k, c) => {
    const y = yankili(k, c, 1.3, 0.6), b = bozucu(k, y, 2.4);
    for (const [m, q, g] of [[2.6, 5, 0.9], [6.2, 6, 0.6], [11, 7, 0.3]]) {
      const z = k.createBiquadFilter(); z.type = 'bandpass'; z.Q.value = q; kaydir(z.frequency, [150 * m, 260 * m, 190 * m, 110 * m], 0, 1.6); z.connect(b);
      for (const s of [1, 1.03]) ton(k, z, { f: [92 * s, 172 * s, 138 * s, 158 * s, 70 * s], tip: 'sawtooth', sure: 1.65, atak: 0.12, guc: g });
    }
    gur(k, y, { f: [500, 1300, 420], suz: 'bandpass', q: 0.8, sure: 1.5, atak: 0.2, guc: 0.35 });
    for (let i = 0; i < 16; i++) { const f = ara(170, 430); ton(k, y, { f: [f, f * ara(1.6, 2.4)], t: ara(1.1, 2.1), sure: ara(0.05, 0.12), atak: 0.008, guc: ara(0.15, 0.4) }); }
  }],
  devVur: [1.8, 0.95, (k, c) => { const y = yankili(k, c, 1.1, 0.7), b = bozucu(k, y, 3); ton(k, y, { f: [150, 46, 30], sure: 0.7, atak: 0.002, guc: 1 }); gur(k, b, { f: [2400, 260, 80], renk: 'kahve', sure: 0.8, atak: 0.002, guc: 1 }); gur(k, y, { f: 1600, suz: 'bandpass', q: 0.8, sure: 0.09, atak: 0.001, guc: 0.9 }); for (let i = 0; i < 12; i++) gur(k, y, { f: ara(700, 2600), suz: 'bandpass', q: 3, t: ara(0.12, 0.9), sure: ara(0.03, 0.08), atak: 0.001, guc: ara(0.08, 0.3) }); }],
  // Tıpa, üç yudum, tatlı bir çınlama.
  iksir: [1.5, 0.42, (k, c) => { const y = yankili(k, c, 0.5, 0.4, false); ton(k, y, { f: [340, 980], sure: 0.07, atak: 0.001, guc: 0.8 }); gur(k, y, { f: 1800, suz: 'bandpass', q: 1.5, sure: 0.03, atak: 0.001, guc: 0.6 }); for (let i = 0; i < 3; i++) { const t = 0.2 + i * 0.17; ton(k, y, { f: [230, 520, 300], t, sure: 0.13, atak: 0.015, guc: 0.6 }); damlalar(k, y, t, t + 0.12, 4, 0.2); } for (const [i, f] of [784, 988, 1319, 1568].entries()) ton(k, y, { f, tip: 'triangle', t: 0.74 + i * 0.06, sure: 0.5, guc: 0.26 }); }],
  // Neşeli tropik davul: tok bas, tiz kenar vuruşları, çıngırak.
  davul: [2.1, 0.7, (k, c) => {
    const y = yankili(k, c, 0.5, 0.35), vur = (t, f, g) => { ton(k, y, { f: [f * 1.5, f, f * 0.94], t, sure: f > 250 ? 0.17 : 0.34, atak: 0.001, guc: g }); ton(k, y, { f: f * 2.3, tip: 'triangle', t, sure: 0.07, atak: 0.001, guc: g * 0.4 }); gur(k, y, { f: 1900, suz: 'bandpass', q: 1.2, t, sure: 0.03, atak: 0.001, guc: g * 0.6 }); };
    for (const [i, f, g] of [[0, 105, 1], [2, 330, 0.7], [3, 415, 0.75], [4, 105, 0.9], [6, 330, 0.7], [7, 415, 0.6], [8, 262, 0.8], [9, 330, 0.7], [10, 415, 0.8], [12, 105, 1], [12, 523, 0.7]]) vur(i * 0.125, f, g);
    for (let i = 0; i < 13; i++) gur(k, y, { f: 6200, suz: 'highpass', t: i * 0.125, sure: 0.05, atak: 0.008, guc: i % 2 ? 0.1 : 0.2 });
  }],
  makineli: [0.7, 0.6, (k, c) => { const y = yankili(k, c, 0.4, 0.4), b = bozucu(k, y, 2.5); for (let i = 0; i < 5; i++) { const t = i * 0.075; gur(k, b, { f: [3600, 700], t, sure: 0.065, atak: 0.001, guc: 1 }); ton(k, b, { f: [280, 90], t, sure: 0.06, atak: 0.001, guc: 0.8 }); } }],
  ucakVur: [1.5, 0.85, (k, c) => { const y = yankili(k, c, 0.9, 0.6), b = bozucu(k, y, 3); gur(k, b, { f: [3000, 380, 110], renk: 'kahve', sure: 0.6, atak: 0.002, guc: 1 }); ton(k, y, { f: [210, 60], sure: 0.35, atak: 0.001, guc: 0.9 }); for (const f of [520, 873, 1391, 2210]) ton(k, y, { f: [f, f * 0.92], tip: 'triangle', sure: 0.4, atak: 0.001, guc: 0.24 }); ton(k, y, { f: [980, 240], tip: 'sawtooth', t: 0.12, sure: 0.75, atak: 0.05, guc: 0.13 }); tikirti(k, y, 9, 0.12, 0.8, [1500, 3800], 0.4); }],
  // Tahtaya saplanan kılıç: tok vuruş, titreyen çelik.
  sapla: [0.8, 0.75, (k, c) => { const y = yankili(k, c, 0.25, 0.4); tahta(k, y, 0, 1); tahta(k, y, 0.008, 0.8); ton(k, y, { f: [230, 85], sure: 0.18, atak: 0.001, guc: 1 }); gur(k, y, { f: [2800, 700], suz: 'bandpass', q: 0.9, sure: 0.08, atak: 0.001, guc: 1 }); for (let i = 0; i < 6; i++) ton(k, y, { f: 640, tip: 'triangle', t: 0.03 + i * 0.045, sure: 0.055, atak: 0.004, guc: 0.32 * 0.7 ** i }); }],
  buzKir: [1.2, 0.65, (k, c) => { const y = yankili(k, c, 0.6, 0.45, false); gur(k, y, { f: [5200, 1500], suz: 'bandpass', q: 0.8, sure: 0.09, atak: 0.001, guc: 1 }); ton(k, y, { f: [420, 130], sure: 0.12, atak: 0.001, guc: 0.6 }); for (let i = 0; i < 20; i++) { const f = ara(1700, 5200), t = 0.03 + 0.75 * Math.random() ** 1.8; ton(k, y, { f: [f, f * 0.97], t, sure: ara(0.04, 0.16), atak: 0.001, guc: ara(0.08, 0.26) }); gur(k, y, { f, suz: 'bandpass', q: 4, t, sure: 0.03, atak: 0.001, guc: ara(0.1, 0.4) }); } }],
  // Üç martı çığlığı, sonuncusu uzaktan.
  marti: [1.9, 0.4, (k, c) => { const y = yankili(k, c, 1, 0.45, false); for (const [t, m, s, g] of [[0, 1, 0.42, 1], [0.48, 1.08, 0.3, 0.85], [0.84, 0.94, 0.5, 0.5]]) { const z = k.createBiquadFilter(); z.type = 'bandpass'; z.frequency.value = 2300 * m; z.Q.value = 1.4; z.connect(y); ton(k, z, { f: [820 * m, 1480 * m, 1320 * m, 1190 * m, 760 * m], tip: 'sawtooth', t, sure: s, atak: 0.03, guc: 0.7 * g }); ton(k, z, { f: [1640 * m, 2960 * m, 2600 * m, 2380 * m, 1500 * m], t, sure: s, atak: 0.04, guc: 0.4 * g }); } }],
  suSicra: [1.1, 0.6, (k, c) => { const y = yankili(k, c, 0.4, 0.3); ton(k, y, { f: [330, 95], sure: 0.14, atak: 0.002, guc: 0.6 }); gur(k, y, { f: [700, 3000, 1500], suz: 'bandpass', q: 0.7, sure: 0.5, atak: 0.03, guc: 1.3 }); gur(k, y, { f: [2800, 5200], suz: 'highpass', t: 0.1, sure: 0.6, atak: 0.08, guc: 0.25 }); damlalar(k, y, 0.15, 0.85, 18, 0.2); }],
  // Kızgın arı sürüsü: birbirinden kayık vızıltılar yaklaşıp uzaklaşır.
  ari: [1.6, 0.36, (k, c) => { const z = k.createBiquadFilter(); z.type = 'bandpass'; z.Q.value = 0.9; kaydir(z.frequency, [900, 2300, 1300, 2600, 900], 0, 1.5); z.connect(c); for (let i = 0; i < 6; i++) { const f = ara(185, 265); ton(k, z, { f: [f, f * ara(1.05, 1.25), f * ara(0.85, 1), f * ara(1.05, 1.3), f * 0.9], tip: 'sawtooth', t: i * 0.03, sure: 1.35, atak: ara(0.15, 0.45), guc: ara(0.25, 0.5) }); } }],

  // Savaş
  top: [2.4, 0.85, (k, c) => {
    const y = yankili(k, c, 2, 0.9), b = bozucu(k, y, 2.6);
    gur(k, y, { f: 1800, suz: 'highpass', sure: 0.05, atak: 0.001, guc: 0.6 });
    gur(k, b, { f: [2600, 300, 80], renk: 'kahve', sure: 0.75, atak: 0.002, guc: 1 });
    ton(k, y, { f: [170, 50, 32], sure: 0.6, atak: 0.002, guc: 1 });
  }],
  uzakTop: [3.2, 0.5, (k, c) => {
    const y = yankili(k, c, 2.8, 1.6);
    gur(k, y, { f: [420, 90], renk: 'kahve', sure: 0.8, atak: 0.02, guc: 0.9 });
    ton(k, y, { f: [85, 38], sure: 0.6, atak: 0.015, guc: 0.7 });
  }],
  // Yaklaşan mermi: 0.62 sn sonunda en tiz hışırtıya varır, sonra çarpma sesi gelir.
  islik: [0.68, 0.4, (k, c) => {
    const g = k.createGain();
    g.gain.setValueAtTime(0.05, 0); g.gain.exponentialRampToValueAtTime(1, 0.58); g.gain.linearRampToValueAtTime(0, 0.66);
    g.connect(c);
    ton(k, g, { f: [2300, 1700, 780], sure: 0.67, atak: 0.05, guc: 0.4 });
    ton(k, g, { f: [2340, 1690, 800], tip: 'triangle', sure: 0.67, atak: 0.05, guc: 0.16 });
    const s = k.createBufferSource(), z = k.createBiquadFilter();
    s.buffer = gurultuTamponu(k, 0.7); z.type = 'bandpass'; z.Q.value = 2.5;
    kaydir(z.frequency, [3400, 1100], 0, 0.66);
    s.connect(z).connect(g); s.start(0);
  }],
  patlama: [3, 0.95, (k, c) => patlat(k, yankili(k, c, 2.2, 0.8))],
  // Bomba suya düşer: tok dalış, yükselen su sütunu, geri yağan damlalar ve kabarcıklar.
  su: [2.4, 0.75, (k, c) => {
    const y = yankili(k, c, 0.9, 0.35);
    ton(k, y, { f: [260, 70], sure: 0.24, atak: 0.002, guc: 0.6 });
    gur(k, y, { f: [1100, 300], renk: 'kahve', sure: 0.4, atak: 0.003, guc: 0.6 });
    gur(k, y, { f: [650, 2600, 1300], suz: 'bandpass', q: 0.6, t: 0.03, sure: 1.2, atak: 0.11, guc: 1.7 });
    gur(k, y, { f: [2600, 4800], suz: 'highpass', t: 0.28, sure: 1.7, atak: 0.3, guc: 0.3 });
    damlalar(k, y, 0.3, 1.5, 34, 0.16);
    for (let i = 0; i < 9; i++) { const f = ara(110, 260); ton(k, y, { f: [f, f * 1.9], t: ara(0.35, 1.5), sure: ara(0.06, 0.14), atak: 0.01, guc: ara(0.1, 0.24) }); }
  }],
  // İki patlama, bükülen gövdenin iniltisi, sulara karışan hava.
  batma: [5, 0.98, (k, c) => {
    const y = yankili(k, c, 2.4, 0.7);
    patlat(k, y, 0); patlat(k, y, 0.42);
    for (const [f, t, s] of [[[210, 260, 120], 0.9, 1.7], [[330, 230, 280, 150], 1.6, 1.5], [[140, 95], 2.3, 1.7]]) {
      const z = k.createBiquadFilter(); z.type = 'bandpass'; z.Q.value = 7; kaydir(z.frequency, f.map(x => x * 2.6), t, s); z.connect(y);
      ton(k, z, { f, tip: 'sawtooth', t, sure: s, atak: 0.35, guc: 0.85 });
      ton(k, z, { f: f.map(x => x * 1.03), tip: 'sawtooth', t, sure: s, atak: 0.4, guc: 0.6 });
    }
    gur(k, y, { f: [500, 1400, 300], suz: 'bandpass', q: 0.7, t: 1.3, sure: 3.2, atak: 0.9, guc: 0.45 });
    for (let i = 0; i < 46; i++) { const f = ara(90, 330); ton(k, y, { f: [f, f * ara(1.5, 2.3)], t: ara(1.7, 4.6), sure: ara(0.05, 0.16), atak: 0.01, guc: ara(0.08, 0.26) }); }
  }],
  sonar: [2.6, 0.38, (k, c) => { const y = yankili(k, c, 2.2, 0.8); for (const [t, g] of [[0, 0.7], [0.75, 0.2], [1.4, 0.07]]) { ton(k, y, { f: [1480, 1440], t, sure: 1, atak: 0.008, guc: g }); ton(k, y, { f: 740, t, sure: 0.6, guc: g * 0.2 }); } }],
  alarm: [1.9, 0.42, (k, c) => {
    const y = yankili(k, c, 0.9, 0.35), z = k.createBiquadFilter();
    z.type = 'bandpass'; z.frequency.value = 900; z.Q.value = 0.8; z.connect(y);
    for (const t of [0, 0.62, 1.24]) for (const m of [1, 1.01, 1.5]) ton(k, z, { f: [270 * m, 520 * m, 500 * m], tip: 'sawtooth', t, sure: 0.52, atak: 0.03, guc: 0.4 });
  }],
  duduk: [3, 0.5, (k, c) => { const y = yankili(k, c, 2, 0.6); for (const f of [87, 131, 175]) boru(k, y, f, 0, 1.9, 0.26); gur(k, y, { f: 700, suz: 'bandpass', sure: 1.9, atak: 0.2, guc: 0.08 }); }],
  can: [1.6, 0.34, (k, c) => { for (const t of [0, 0.24]) for (const [m, g] of [[1, 0.5], [2.02, 0.3], [2.74, 0.24], [4.1, 0.12]]) ton(k, c, { f: 690 * m, t, sure: 1.25 / m ** 0.4, atak: 0.001, guc: g }); }],
  demir: [0.8, 0.45, (k, c) => { const y = yankili(k, c, 0.5, 0.4); ton(k, y, { f: [140, 70], sure: 0.16, atak: 0.001, guc: 0.8 }); for (const f of [410, 733, 1187, 1713]) ton(k, y, { f, tip: 'triangle', sure: 0.35, atak: 0.001, guc: 0.16 }); gur(k, y, { f: 1500, sure: 0.05, atak: 0.001, guc: 0.5 }); }],
  gicirti: [2, 0.2, (k, c) => { const y = yankili(k, c, 1.2, 0.6), z = k.createBiquadFilter(); z.type = 'bandpass'; z.frequency.value = 520; z.Q.value = 5; z.connect(y); ton(k, z, { f: [95, 130, 88, 118], tip: 'sawtooth', sure: 1.6, atak: 0.4, guc: 0.8 }); }],
  // Arka plan döngüsü (sonu başına karıştırılır)
  deniz: [18, 0.5, (k, c) => {
    const dalgaKur = (renk, tip, f, q, guc, en, boy) => {
      const s = k.createBufferSource(), z = k.createBiquadFilter(), g = k.createGain();
      s.buffer = gurultuTamponu(k, 18, renk); z.type = tip; z.Q.value = q; z.frequency.value = f;
      g.gain.setValueAtTime(guc * en, 0);
      for (let t = 0, i = 0; t < 18; i++) { t += ara(boy * 0.7, boy * 1.3); g.gain.linearRampToValueAtTime(guc * (i % 2 ? en : ara(0.7, 1)), t); }
      s.connect(z).connect(g).connect(c); s.start(0);
      return z;
    };
    dalgaKur('kahve', 'lowpass', 420, 0.5, 0.9, 0.45, 3);
    dalgaKur('beyaz', 'bandpass', 1500, 0.5, 0.13, 0.15, 2.4);
    const r = dalgaKur('beyaz', 'bandpass', 480, 5, 0.3, 0.25, 3.5);
    r.frequency.setValueAtTime(480, 0);
    for (let t = 2; t <= 18; t += 2) r.frequency.linearRampToValueAtTime(t === 18 ? 480 : ara(330, 720), t);
    const z = k.createBiquadFilter(), g = k.createGain();
    z.type = 'lowpass'; z.frequency.value = 170; g.gain.value = 0.16; z.connect(g).connect(c);
    for (const f of [41.2, 41.5, 61.7, 82.6]) { const o = k.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(z); o.start(0); o.stop(18); }
  }],
};
// Telefon hoparlörü derin sesi veremez; bu sesler doyurulur ki orta tonları da dolgun çıksın.
const DOYUR = { cene: 4, top: 4, uzakTop: 3, patlama: 5, batma: 4, su: 3, damga: 3, zar: 3, adim: 2.5, konma: 3, devril: 2.5, kalk: 2, ejder: 5, devKukre: 3, devVur: 4, davul: 2.5, makineli: 3, ucakVur: 3.5, sapla: 3, yumruk: 2.5 };
const DONGU = new Set(['deniz']), SAVAS = ['top', 'islik', 'su', 'patlama', 'batma', 'sonar', 'alarm', 'demir', 'duduk', 'can', 'uzakTop', 'deniz', 'gicirti'];

// Sesi hesaplar, tepe düzeyini tarife göre ayarlar.
export async function uret(ad) {
  const [sure, duzey, kur] = TARIF[ad], k = new OfflineAudioContext(1, Math.ceil(sure * HZ), HZ);
  kur(k, k.destination);
  let b = await k.startRendering(), d = b.getChannelData(0);
  if (DONGU.has(ad)) {
    const n = 2 * HZ, uzun = d.length - n, yeni = new AudioBuffer({ length: uzun, sampleRate: HZ, numberOfChannels: 1 }), y = yeni.getChannelData(0);
    for (let i = 0; i < uzun; i++) { const t = i / n; y[i] = i < n ? d[i] * Math.sqrt(t) + d[uzun + i] * Math.sqrt(1 - t) : d[i]; }
    b = yeni; d = y;
  }
  let tepe = 0;
  for (let i = 0; i < d.length; i++) tepe = Math.max(tepe, Math.abs(d[i]));
  const w = DOYUR[ad];
  if (w && tepe) { const b = Math.tanh(w); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] / tepe * w) / b; tepe = 1; }
  const m = tepe ? duzey / tepe : 0, son = DONGU.has(ad) ? 0 : Math.min(d.length, HZ * 0.03);
  for (let i = 0; i < d.length; i++) d[i] *= m * (d.length - i < son ? (d.length - i) / son : 1);
  return b;
}

// Sıradaki sesler tek tek hesaplanır ki oyun takılmasın.
const sira = [];
let calisiyor = false;
function iste(adlar, once = false) {
  const l = adlar.filter(a => TARIF[a] && !tampon.has(a) && !(sira.includes(a) && !once));
  if (once) { for (const a of l) { const i = sira.indexOf(a); if (i >= 0) sira.splice(i, 1); } sira.unshift(...l); } else sira.push(...l);
  if (!calisiyor) isle();
}
async function isle() {
  calisiyor = true;
  while (sira.length) {
    const ad = sira.shift();
    if (tampon.has(ad)) continue;
    try { tampon.set(ad, await uret(ad)); } catch (h) { tampon.set(ad, null); console.info('Ses üretilemedi:', ad, String(h?.message ?? h)); }
    if (ad === 'deniz') ortamTazele();
    await new Promise(t => setTimeout(t, 10));
  }
  calisiyor = false;
}

// ---- Çalma ----
function kur() {
  if (baglam || !acik || !window.AudioContext || !window.OfflineAudioContext) return;
  try {
    baglam = new AudioContext({ latencyHint: 'interactive' });
    const s = baglam.createDynamicsCompressor();
    s.threshold.value = -10; s.ratio.value = 6; s.attack.value = 0.003; s.release.value = 0.2;
    ana = baglam.createGain();
    ana.gain.value = sesGuc;
    ana.connect(s).connect(baglam.destination);
    ortamCikis = baglam.createGain();
    ortamCikis.gain.value = 0;
    ortamCikis.connect(ana);
  } catch (h) { baglam = null; acik = false; console.info('Ses açılamadı', String(h?.message ?? h)); return; }
  if (istenenOrtam) iste(SAVAS, true);
  iste(Object.keys(TARIF).filter(a => !SAVAS.includes(a)));
}
function uyandir() {
  if (!acik || document.hidden) return;
  kur();
  if (baglam && baglam.state !== 'running') baglam.resume().then(ortamTazele, () => {});
}
// Dokunmatikte izin parmak kalkınca verilir.
for (const o of ['pointerup', 'click', 'keydown']) addEventListener(o, uyandir, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) baglam?.suspend().catch(() => {}); else if (navigator.userActivation?.hasBeenActive ?? true) uyandir(); });

export function cal(ad, { gec = 0, guc = 1, pan = 0, hiz = 1, sapma = 0.05 } = {}) {
  if (!acik || !baglam || baglam.state !== 'running' || document.hidden) return;
  const b = tampon.get(ad);
  if (!b) { if (b === undefined) iste([ad], true); return; }
  // Aynı ses üst üste binip patlamasın.
  const an = performance.now() + gec;
  if (Math.abs(an - (sonCalis.get(ad) ?? -Infinity)) < 70) return;
  sonCalis.set(ad, an);
  const s = baglam.createBufferSource(), g = baglam.createGain(), p = baglam.createStereoPanner();
  s.buffer = b;
  s.playbackRate.value = hiz * ara(1 - sapma, 1 + sapma);
  g.gain.value = guc;
  p.pan.value = pan;
  s.connect(g).connect(p).connect(ana);
  s.start(baglam.currentTime + gec / 1000);
}

function ortamTazele() {
  const calsin = acik && ortamGuc && istenenOrtam && baglam?.state === 'running' && tampon.get('deniz');
  if (!calsin) { ortamDurdur(); return; }
  if (suren) return;
  // Aynı döngü iki kulağa farklı yerinden çalınır; deniz geniş duyulur.
  const kaynaklar = [-0.75, 0.75].map((pan, i) => {
    const s = baglam.createBufferSource(), p = baglam.createStereoPanner();
    s.buffer = tampon.get('deniz'); s.loop = true; p.pan.value = pan;
    s.connect(p).connect(ortamCikis);
    s.start(0, i * 7.3);
    return s;
  });
  const t = baglam.currentTime;
  ortamCikis.gain.cancelScheduledValues(t);
  ortamCikis.gain.setValueAtTime(0, t);
  ortamCikis.gain.linearRampToValueAtTime(ORTAM_GUC * ortamGuc, t + 2.5);
  suren = { kaynaklar, saat: 0 };
  const uzaktan = () => {
    if (Math.random() < 0.72) { const pan = ara(-0.9, 0.9), n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) cal('uzakTop', { gec: i * ara(260, 620), guc: ara(0.35, 0.75) * ortamGuc, pan, sapma: 0.14 }); }
    else cal('gicirti', { guc: ortamGuc, pan: ara(-0.5, 0.5), sapma: 0.15 });
    suren.saat = setTimeout(uzaktan, ara(6000, 15000));
  };
  suren.saat = setTimeout(uzaktan, 3500);
}
function ortamDurdur() {
  if (!suren) return;
  const { kaynaklar, saat } = suren, t = baglam.currentTime;
  suren = null;
  clearTimeout(saat);
  ortamCikis.gain.cancelScheduledValues(t);
  ortamCikis.gain.setTargetAtTime(0, t, 0.25);
  for (const s of kaynaklar) s.stop(t + 1.2);
}

export function ortam(ad) {
  istenenOrtam = ad === 'savas' ? ad : null;
  if (istenenOrtam && baglam) iste(SAVAS, true);
  ortamTazele();
}
export const ortamda = () => istenenOrtam;
export const seslimi = () => acik;

// Kulak düzeyi eğrisel duyar; 70 olağan düzeydir, 100 onun iki katına yakındır.
const guce = (x) => (Math.min(100, Math.max(0, Number.isFinite(x) ? x : 70)) / 70) ** 1.7;
export function ayarla(s) {
  sesGuc = guce(s.sesDuzeyi); ortamGuc = guce(s.ortamDuzeyi);
  acik = sesGuc > 0;
  if (baglam) {
    ana.gain.setTargetAtTime(sesGuc, baglam.currentTime, 0.03);
    if (suren && ortamGuc) { ortamCikis.gain.cancelScheduledValues(baglam.currentTime); ortamCikis.gain.setTargetAtTime(ORTAM_GUC * ortamGuc, baglam.currentTime, 0.05); }
  }
  if (!acik) { ortamDurdur(); baglam?.suspend().catch(() => {}); } else if (navigator.userActivation?.hasBeenActive) uyandir();
  ortamTazele();
}

// Düğme tıkırtısı. Refleks ölçülen oyunda çalmaz.
document.addEventListener('click', (o) => {
  if (o.target.closest?.('button, .anahtar') && !o.target.closest('.oyun-simsek-duello')) cal('dugme');
}, { capture: true, passive: true });

export const durum = () => ({ baglam: baglam?.state ?? null, hazir: [...tampon].filter(([, b]) => b).map(([a]) => a), ortam: !!suren, bekleyen: sira.length });
export const adlar = Object.keys(TARIF);
