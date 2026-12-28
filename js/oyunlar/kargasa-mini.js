// Kargaşa Adası'nın mini oyunları: çizimden bağımsız, saf benzetimler. Dünya yalnız tohumdan kurulur, bu yüzden bütün telefonlarda
// aynıdır; herkes kendi karakterini kendi telefonunda oynatır, gecikme sonucu etkilemez. Botlar da aynı tohumla her yerde aynı oynar.
//   { id, ad, emoji, yonerge, sure, kontrol: 'cubuk'|'dokun'|'yan'|'sutun'|'savas',
//     kur(r) -> dunya, oyuncu(dunya, p, n) -> o, adim(dunya, o, girdi, t, dt), bot(dunya, o, t, r) -> girdi, skor(dunya, o), yaz(skor) }
// girdi: { x, z } çubuk (-1..1), dokun: bu adımda basıldı, yan: -1|0|1, sutun: 0..2|null. o.bitti olunca oyuncu elenmiş ya da bitirmiştir.
// o.olay: bu adımda olan ('dustu', 'vuruldu', 'zipladi', 'aldi', 'altin', 'bomba', 'tam', 'koydu', 'gecti', 'carpti', 'cikti', 'atti', 'isabet', 'iska', 'dusman').

export const ADIM = 1 / 60;
export const rng = (t) => () => {
  t = (t + 0x6D2B79F5) | 0;
  let x = Math.imul(t ^ (t >>> 15), 1 | t);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};
const kis = (x, a, b) => Math.max(a, Math.min(b, x));
const ara = (r, a, b) => a + r() * (b - a);
const tam = (r, n) => Math.floor(r() * n);
const karistir = (r, l) => { for (let i = l.length - 1; i > 0; i--) { const j = tam(r, i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const uzak = (a, b, c, d) => Math.hypot(a - c, b - d);
const sn = (x) => x.toFixed(1).replace('.', ',') + ' sn';

const cember = (p, n, r) => { const a = Math.PI / 2 + (p / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
const kisi = (x, z, ek = {}) => ({ x, z, y: 0, vx: 0, vz: 0, vy: 0, yon: 0, can: 0, dok: 0, bitti: false, son: 0, puan: 0, olay: null, ...ek });
function yuru(o, g, dt, hiz) {
  let x = g.x || 0, z = g.z || 0;
  const b = Math.hypot(x, z);
  if (b > 1) { x /= b; z /= b; }
  const k = 1 - Math.exp(-dt * 13);
  o.vx += (x * hiz - o.vx) * k; o.vz += (z * hiz - o.vz) * k;
  o.x += o.vx * dt; o.z += o.vz * dt;
  if (b > 0.15) o.yon = Math.atan2(x, z);
}
const daire = (o, R) => { const b = Math.hypot(o.x, o.z); if (b > R) { o.x *= R / b; o.z *= R / b; } };
const ele = (o, t, olay) => { o.bitti = true; o.son = t; o.olay = olay; };
// Bot: hedefe yürür; varınca durur.
const git = (o, x, z, hiz = 1, dur = 0.12) => { const a = x - o.x, b = z - o.z, u = Math.hypot(a, b); return u < dur ? { x: 0, z: 0 } : { x: (a / u) * hiz, z: (b / u) * hiz }; };

// ---------------------------------------------------------------- 1. Kırılan İskele
export const BUZ = { N: 6, KARO: 1.55, INIK: 1.7 };
const buzYer = (i) => [((i % BUZ.N) - (BUZ.N - 1) / 2) * BUZ.KARO, (Math.floor(i / BUZ.N) - (BUZ.N - 1) / 2) * BUZ.KARO];
const buzNo = (x, z) => { const a = Math.floor(x / BUZ.KARO + BUZ.N / 2), b = Math.floor(z / BUZ.KARO + BUZ.N / 2); return a < 0 || b < 0 || a >= BUZ.N || b >= BUZ.N ? -1 : b * BUZ.N + a; };
// 0 sağlam, 0-1 arası titriyor, 2 düşmüş
export function buzDurum(d, i, t) {
  let y = 0;
  for (const w of d.dalga) {
    if (w.t > t) break;
    if (!w.l.includes(i)) continue;
    const g = t - w.t;
    if (g < w.uyari) y = Math.max(y, g / w.uyari); else if (g < w.uyari + BUZ.INIK) return 2;
  }
  return y;
}
const buz = {
  id: 'buz', ad: 'Kırılan İskele', emoji: '🪵', sure: 45, kontrol: 'cubuk', yonerge: 'İskele çürümüş! Titreyen tahta birazdan suya düşer; sağlam tahtaya kaç, ayakta kalan son kişi ol!',
  kur(r) {
    const dalga = [];
    for (let t = 2, k = 0; t < 45; k++) {
      const adet = Math.min(29, 7 + k * 1.25), uyari = Math.max(0.85, 1.5 - k * 0.035);
      dalga.push({ t, uyari, l: karistir(r, Array.from({ length: 36 }, (_, i) => i)).slice(0, Math.floor(adet)) });
      t += Math.max(1.35, 2.5 - k * 0.07);
    }
    return { dalga };
  },
  oyuncu: (d, p, n) => { const [x, z] = cember(p, n, 2.2); return kisi(x, z); },
  adim(d, o, g, t, dt) {
    yuru(o, g, dt, 4.6);
    const i = buzNo(o.x, o.z);
    if (i < 0 || buzDurum(d, i, t) === 2) ele(o, t, 'dustu');
  },
  bot(d, o, t, r) {
    if (t < (o.karar ?? 0)) return git(o, ...(o.hedef ?? [o.x, o.z]));
    o.karar = t + ara(r, 0.12, 0.34);
    const i = buzNo(o.x, o.z), kotu = (j) => { const y = buzDurum(d, j, t); return y > 0 || d.dalga.some((w) => w.t > t && w.t < t + 0.05 && w.l.includes(j)); };
    if (i < 0) return { x: 0, z: 0 };
    if (!kotu(i)) { o.hedef = buzYer(i); return git(o, ...o.hedef); }
    if (r() < 0.12 + t * 0.004) { o.karar = t + 0.5; return { x: 0, z: 0 }; } // dalgınlık
    let iyi = i, enAz = 99;
    for (let j = 0; j < 36; j++) if (!kotu(j)) { const u = uzak(o.x, o.z, ...buzYer(j)); if (u < enAz) { enAz = u; iyi = j; } }
    o.hedef = buzYer(iyi);
    return git(o, ...o.hedef);
  },
  skor: (d, o) => (o.bitti ? o.son : 45), yaz: (s) => (s >= 45 ? 'Sonuna kadar!' : sn(s)),
};

// ---------------------------------------------------------------- 2. Hindistan Cevizi Yağmuru
export const YAGMUR = { R: 4.6, UYARI: 1.15 };
const yagmur = {
  id: 'yagmur', ad: 'Hindistan Cevizi Yağmuru', emoji: '🥥', sure: 35, kontrol: 'cubuk', yonerge: 'Palmiyeler sallanıyor, gökten hindistan cevizi yağıyor! Yerdeki gölgelerden kaç! Üç kez vurulan elenir.',
  kur(r) {
    const top = [];
    for (let t = 2; t < 35;) { const a = ara(r, 0, Math.PI * 2), u = Math.sqrt(r()) * 4.4; top.push({ t, x: Math.cos(a) * u, z: Math.sin(a) * u, r: ara(r, 0.7, 1.25 + t * 0.012) }); t += Math.max(0.1, 0.5 - t * 0.0125); }
    return { top };
  },
  oyuncu: (d, p, n) => { const [x, z] = cember(p, n, 2); return kisi(x, z, { can: 3, no: 0 }); },
  adim(d, o, g, t, dt) {
    yuru(o, g, dt, 4.4); daire(o, YAGMUR.R);
    while (o.no < d.top.length && d.top[o.no].t <= t) {
      const b = d.top[o.no++];
      if (t > o.dok && uzak(o.x, o.z, b.x, b.z) < b.r + 0.22) { o.can--; o.dok = t + 1.4; o.olay = 'vuruldu'; if (!o.can) ele(o, t, 'dustu'); }
    }
  },
  bot(d, o, t, r) {
    if (t < (o.karar ?? 0)) return o.yolu ?? { x: 0, z: 0 };
    o.karar = t + ara(r, 0.13, 0.3);
    let x = -o.x * 0.12, z = -o.z * 0.12;
    for (let i = o.no; i < d.top.length && d.top[i].t < t + YAGMUR.UYARI * 0.85; i++) {
      const b = d.top[i], a = o.x - b.x, c = o.z - b.z, u = Math.hypot(a, c) || 0.1, yakin = b.r + 0.75 - u;
      if (yakin > 0) { x += (a / u) * (1 + yakin) * 2; z += (c / u) * (1 + yakin) * 2; }
    }
    const b = Math.hypot(x, z);
    return (o.yolu = b < 0.35 ? { x: 0, z: 0 } : { x: x / b, z: z / b });
  },
  skor: (d, o) => (o.bitti ? o.son : 35 + o.can), yaz: (s) => (s >= 35 ? `Ayakta, ${Math.round(s - 35)} can` : sn(s)),
};

// ---------------------------------------------------------------- 3. Dönen Direk
export const SUPURGE = { R: 3.3, CIFT: 15 };
export const supurgeAci = (t) => 1.45 * t + 0.031 * t * t;
const gecis = (t, dt, aci) => { const s = t > SUPURGE.CIFT ? Math.PI : Math.PI * 2; return Math.floor((supurgeAci(t) - aci) / s) !== Math.floor((supurgeAci(t - dt) - aci) / s); };
const supurge = {
  id: 'supurge', ad: 'Dönen Direk', emoji: '🌀', sure: 40, kontrol: 'dokun', yonerge: 'Yelken direği sana gelince dokun ve üstünden atla. Direk gittikçe hızlanır, üç hakkın var.',
  kur: () => ({}),
  oyuncu: (d, p, n) => { const [x, z] = cember(p, n, SUPURGE.R); return kisi(x, z, { can: 3, yon: Math.atan2(-x, -z), aci: Math.atan2(z, x) }); },
  adim(d, o, g, t, dt) {
    if (g.dokun && o.y === 0) { o.vy = 5.7; o.olay = 'zipladi'; }
    if (o.vy || o.y) { o.y += o.vy * dt; o.vy -= 19 * dt; if (o.y <= 0) { o.y = 0; o.vy = 0; } }
    if (t > 1.2 && gecis(t, dt, o.aci)) {
      if (o.y > 0.3) { o.puan++; o.olay = 'gecti'; } else if (t > o.dok) { o.can--; o.dok = t + 0.6; o.olay = 'vuruldu'; if (!o.can) ele(o, t, 'dustu'); }
    }
  },
  bot(d, o, t, r) {
    if (o.y || t < (o.karar ?? 0)) return {};
    o.pay ??= ara(r, 0.1, 0.3);
    for (let u = 0; u < o.pay; u += ADIM) if (gecis(t + u, ADIM, o.aci)) { o.pay = r() < 0.07 + t * 0.002 ? 0.02 : ara(r, 0.1, 0.32); o.karar = t + 0.25; return { dokun: true }; }
    return {};
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} atlayış`,
};

// ---------------------------------------------------------------- 4. Dev Dalga
export const KIZAK = { SERIT: 1.6 };
const kizak = {
  id: 'kizak', ad: 'Dev Dalga', emoji: '🏄', sure: 30, kontrol: 'yan', yonerge: 'Dev dalga peşinde, sörf tahtasına atla! Sağa ya da sola dokunup şerit değiştir. Engellere çarpma, şimşeklerin üstünden geçip hızlan!',
  kur(r) {
    const sira = [];
    for (let s = 26; s < 800;) {
      const l = [0, 0, 0], a = tam(r, 3);
      l[a] = 1;
      if (r() < Math.min(0.75, 0.3 + s / 900)) l[(a + 1 + tam(r, 2)) % 3] = 1;
      const bos = [0, 1, 2].filter((i) => !l[i]);
      if (r() < 0.38) l[bos[tam(r, bos.length)]] = 2;
      sira.push({ s, l });
      s += ara(r, 9.5, 13);
    }
    return { sira };
  },
  oyuncu: () => kisi(0, 0, { serit: 1, s: 0, hiz: 9, no: 0 }),
  adim(d, o, g, t, dt) {
    if (g.yan) o.serit = kis(o.serit + g.yan, 0, 2);
    o.x += ((o.serit - 1) * KIZAK.SERIT - o.x) * (1 - Math.exp(-dt * 14));
    const hedef = 13 + t * 0.16;
    o.hiz += o.hiz > hedef ? (hedef - o.hiz) * dt * 0.9 : Math.min(9 * dt, hedef - o.hiz);
    o.s += o.hiz * dt;
    while (o.no < d.sira.length && d.sira[o.no].s <= o.s) {
      const k = d.sira[o.no++].l[kis(Math.round(o.x / KIZAK.SERIT) + 1, 0, 2)];
      if (k === 1) { o.hiz = 3; o.dok = t + 0.7; o.olay = 'carpti'; } else if (k === 2) { o.hiz = Math.min(24, o.hiz + 7); o.olay = 'altin'; }
    }
  },
  bot(d, o, t, r) {
    const s = d.sira[o.no];
    if (!s || s.s - o.s > o.hiz * 0.62 || t < (o.karar ?? 0)) return {};
    if (o.bakilan !== o.no) { o.bakilan = o.no; o.sec = r() < 0.13 ? o.serit : s.l.includes(2) ? s.l.indexOf(2) : s.l[o.serit] === 1 ? s.l.indexOf(0) : o.serit; }
    if (o.sec === o.serit) return {};
    o.karar = t + 0.16;
    return { yan: Math.sign(o.sec - o.serit) };
  },
  skor: (d, o) => Math.round(o.s), yaz: (s) => `${s} metre`,
};

// ---------------------------------------------------------------- 5. Hazine Kapmaca
export const AV = { R: 4.7 };
const av = {
  id: 'av', ad: 'Hazine Kapmaca', emoji: '💰', sure: 30, kontrol: 'cubuk', yonerge: 'Hazineyi kap: kese 1, mücevher 3 puan. Bombaya dokunma, 2 puan götürür!',
  kur(r) {
    const l = [];
    for (let t = 0.2; t < 28.5; t += ara(r, 0.34, 0.62)) {
      const a = ara(r, 0, Math.PI * 2), u = Math.sqrt(r()) * 4.4, z = r();
      l.push({ t, omur: z > 0.86 ? 2.6 : ara(r, 3.4, 5), x: Math.cos(a) * u, z: Math.sin(a) * u, tip: z > 0.86 ? 1 : z < 0.22 ? 2 : 0 });
    }
    return { l };
  },
  oyuncu: (d, p, n) => { const [x, z] = cember(p, n, 1.6); return kisi(x, z, { al: [] }); },
  adim(d, o, g, t, dt) {
    yuru(o, t < o.dok ? {} : g, dt, 4.9); daire(o, AV.R);
    d.l.forEach((k, i) => {
      if (k.t + 0.25 > t || k.t + k.omur < t || o.al.includes(i) || uzak(o.x, o.z, k.x, k.z) > 0.68) return;
      o.al.push(i);
      if (k.tip === 2) { o.puan = Math.max(0, o.puan - 2); o.dok = t + 0.8; o.olay = 'bomba'; } else { o.puan += k.tip ? 3 : 1; o.olay = k.tip ? 'altin' : 'aldi'; }
    });
  },
  bot(d, o, t, r) {
    if (t < (o.karar ?? 0)) return o.yolu ?? {};
    o.karar = t + ara(r, 0.16, 0.36);
    let iyi = null, en = 0;
    d.l.forEach((k, i) => {
      if (k.t + 0.3 > t || k.t + k.omur < t || k.tip === 2 || o.al.includes(i)) return;
      const u = uzak(o.x, o.z, k.x, k.z), d2 = (k.tip ? 3 : 1) / (0.6 + u);
      if (t + u / 4.4 < k.t + k.omur && d2 > en) { en = d2; iyi = k; }
    });
    const y = iyi ? git(o, iyi.x, iyi.z, 0.86) : {};
    // Bombanın yanından dolaşır; arada bir dikkat etmez.
    for (const k of d.l) if (k.tip === 2 && k.t < t && k.t + k.omur > t && r() > 0.25) { const a = o.x - k.x, b = o.z - k.z, u = Math.hypot(a, b); if (u < 1.25 && u > 0.01) { y.x = (y.x || 0) + (a / u) * 1.1; y.z = (y.z || 0) + (b / u) * 1.1; } }
    return (o.yolu = y);
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} puan`,
};

// ---------------------------------------------------------------- 6. Sandık Kulesi
export const KULE = { EN: 2.6, KAT: 0.5, GENLIK: 3.1 };
const kuleHiz = (k) => 2.7 + k * 0.13;
// Üstteki kutunun merkeze uzaklığı: üçgen dalga
export const kuleKay = (o, t) => { const g = KULE.GENLIK, y = ((t - o.t0) * kuleHiz(o.bl.length)) % (4 * g); return (y < 2 * g ? y - g : 3 * g - y) * (o.bl.length % 4 < 2 ? 1 : -1); };
const kule = {
  id: 'kule', ad: 'Sandık Kulesi', emoji: '📦', sure: 35, kontrol: 'dokun', yonerge: 'Kayan sandık tam üste gelince dokun. Taşan kısım kopar; boşa düşerse kulen biter.',
  kur: () => ({}),
  oyuncu: () => kisi(0, 0, { bl: [{ x: 0, z: 0, w: KULE.EN, d: KULE.EN }], t0: 0 }),
  adim(d, o, g, t) {
    if (!g.dokun || t - o.t0 < 0.18) return;
    const b = o.bl.at(-1), e = o.bl.length % 2 ? 'x' : 'z', en = e === 'x' ? 'w' : 'd';
    let f = kuleKay(o, t) - b[e];
    const yeni = { ...b };
    if (Math.abs(f) < 0.11) { f = 0; yeni[en] = Math.min(KULE.EN, b[en] + 0.07); o.olay = 'tam'; } else {
      yeni[en] = b[en] - Math.abs(f); yeni[e] = b[e] + f / 2; o.olay = 'koydu';
      if (yeni[en] < 0.12) { ele(o, t, 'dustu'); return; }
      o.kesik = { ...yeni, [en]: Math.abs(f), [e]: b[e] + f / 2 + (Math.sign(f) * b[en]) / 2, t, kat: o.bl.length };
    }
    o.bl.push(yeni); o.puan = o.bl.length - 1; o.t0 = t;
  },
  bot(d, o, t, r) {
    if (o.icin !== o.bl.length) { o.icin = o.bl.length; o.pay = (r() + r() + r() - 1.5) * (0.34 + o.bl.length * 0.014); o.tur = r() < 0.4 ? 2 : 1; o.gecen = 0; }
    const e = o.bl.length % 2 ? 'x' : 'z', a = kuleKay(o, t) - o.bl.at(-1)[e] - o.pay, b = kuleKay(o, t - ADIM) - o.bl.at(-1)[e] - o.pay;
    return { dokun: t - o.t0 > 0.3 && a * b <= 0 && ++o.gecen >= o.tur };
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} kat`,
};

// ---------------------------------------------------------------- 7. Mağara Labirenti
export const LAB = { W: 13, H: 17, B: 0.76 };
export const labYer = (i) => [((i % LAB.W) - (LAB.W - 1) / 2) * LAB.B, (Math.floor(i / LAB.W) - (LAB.H - 1) / 2) * LAB.B];
const labNo = (x, z) => Math.round(z / LAB.B + (LAB.H - 1) / 2) * LAB.W + Math.round(x / LAB.B + (LAB.W - 1) / 2);
const LAB_BAS = (LAB.H - 2) * LAB.W + Math.floor(LAB.W / 2) - (Math.floor(LAB.W / 2) % 2 ? 0 : 1), LAB_SON = LAB.W + Math.floor(LAB.W / 2) - (Math.floor(LAB.W / 2) % 2 ? 0 : 1);
const labirent = {
  id: 'labirent', ad: 'Mağara Labirenti', emoji: '🔦', sure: 45, kontrol: 'cubuk', yonerge: 'Mağaranın içinden yukarıdaki kupaya ilk ulaşan kazanır. Çıkmazlara dikkat!',
  kur(r) {
    const { W, H } = LAB, duvar = Array(W * H).fill(true), yigin = [LAB_BAS];
    duvar[LAB_BAS] = false;
    while (yigin.length) {
      const i = yigin.at(-1), x = i % W, y = Math.floor(i / W);
      const l = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => x + a > 0 && x + a < W - 1 && y + b > 0 && y + b < H - 1 && duvar[(y + b) * W + x + a]);
      if (!l.length) { yigin.pop(); continue; }
      const [a, b] = l[tam(r, l.length)];
      duvar[(y + b / 2) * W + x + a / 2] = false; duvar[(y + b) * W + x + a] = false;
      yigin.push((y + b) * W + x + a);
    }
    for (let k = 0; k < 9; k++) { // birkaç kestirme
      const x = 1 + tam(r, W - 2), y = 1 + tam(r, H - 2);
      if ((x + y) % 2) duvar[y * W + x] = false;
    }
    const uz = Array(W * H).fill(999), sira = [LAB_SON];
    uz[LAB_SON] = 0;
    for (const i of sira) for (const j of [i - 1, i + 1, i - W, i + W]) if (!duvar[j] && uz[j] === 999) { uz[j] = uz[i] + 1; sira.push(j); }
    return { duvar, uz };
  },
  oyuncu(d, p, n) { const [x, z] = labYer(LAB_BAS); return kisi(x + (p - (n - 1) / 2) * 0.05, z, { enAz: d.uz[LAB_BAS] }); },
  adim(d, o, g, t, dt) {
    const x = o.x, z = o.z, R = 0.23;
    yuru(o, g, dt, 3.4);
    const dolu = (a, b) => [[-R, -R], [R, -R], [-R, R], [R, R]].some(([p, q]) => d.duvar[labNo(a + p, b + q)] !== false);
    const nx = o.x, nz = o.z;
    o.x = dolu(nx, z) ? x : nx;
    o.z = dolu(o.x, nz) ? z : nz;
    // Köşeye hafif takılan oyuncu koridora doğru kayar.
    if (o.x === x && Math.abs(g.x || 0) > 0.4) { const m = labYer(labNo(x, z))[1]; if (Math.abs(m - o.z) > 0.01 && !dolu(o.x, o.z + Math.sign(m - o.z) * 1.6 * dt)) o.z += Math.sign(m - o.z) * Math.min(1.6 * dt, Math.abs(m - o.z)); }
    if (o.z === z && Math.abs(g.z || 0) > 0.4) { const m = labYer(labNo(x, z))[0]; if (Math.abs(m - o.x) > 0.01 && !dolu(o.x + Math.sign(m - o.x) * 1.6 * dt, o.z)) o.x += Math.sign(m - o.x) * Math.min(1.6 * dt, Math.abs(m - o.x)); }
    const u = d.uz[labNo(o.x, o.z)];
    if (u < o.enAz) o.enAz = u;
    if (u === 0) { ele(o, t, 'cikti'); o.vardi = true; }
  },
  bot(d, o, t, r) {
    o.hizi ??= ara(r, 0.62, 0.9);
    const i = labNo(o.x, o.z);
    if (o.hedef === undefined || uzak(o.x, o.z, ...labYer(o.hedef)) < 0.09) {
      const l = [i - 1, i + 1, i - LAB.W, i + LAB.W].filter((j) => !d.duvar[j]).sort((a, b) => d.uz[a] - d.uz[b]);
      const sapar = o.sapma > 0 || (l.length > 2 && r() < 0.3);
      if (sapar && !(o.sapma > 0)) o.sapma = 2 + tam(r, 4);
      const ileri = l.filter((j) => j !== o.onceki);
      o.hedef = sapar && ileri.length ? ileri[ileri.length - 1] : l[0];
      if (o.sapma > 0) o.sapma--;
      o.onceki = i;
    }
    return git(o, ...labYer(o.hedef), o.hizi, 0.05);
  },
  // Çıkan her zaman çıkamayanın önündedir; çıkamayanlar kupaya yakınlığa göre dizilir.
  skor: (d, o) => (o.vardi ? 1000 + (45 - o.son) * 10 : Math.max(0, 500 - o.enAz)), yaz: (s) => (s >= 1000 ? sn(45 - (s - 1000) / 10) : `${500 - Math.round(s)} adım kaldı`),
};

// ---------------------------------------------------------------- 8. Renk Karoları
export const RENK = { N: 4, KARO: 2.2, ADLAR: ['Kırmızı', 'Mavi', 'Sarı', 'Yeşil', 'Mor'], RENKLER: ['#ef4b55', '#3f8cff', '#ffc933', '#37c26e', '#a663f0'], SIMGE: ['♥', '●', '★', '▲', '◆'] };
const renkYer = (i) => [((i % 4) - 1.5) * RENK.KARO, (Math.floor(i / 4) - 1.5) * RENK.KARO];
const renkNo = (x, z) => { const a = Math.floor(x / RENK.KARO + 2), b = Math.floor(z / RENK.KARO + 2); return a < 0 || b < 0 || a > 3 || b > 3 ? -1 : b * 4 + a; };
export const renkTuru = (d, t) => d.turlar.find((k) => t < k.t2) ?? d.turlar.at(-1);
const renk = {
  id: 'renk', ad: 'Renk Karoları', emoji: '🎨', sure: 45, kontrol: 'cubuk', yonerge: 'Üstte yazan rengin karosuna koş. Süre dolunca öteki karolar denize düşer!',
  kur(r) {
    const turlar = [];
    for (let t = 0.6, k = 0; t < 44; k++) {
      const hedef = tam(r, 5), adet = k < 2 ? 4 : k < 5 ? 3 : k < 9 ? 2 : 1, l = karistir(r, Array.from({ length: 16 }, (_, i) => i)), renkler = Array(16);
      l.forEach((i, s) => { renkler[i] = s < adet ? hedef : (hedef + 1 + tam(r, 4)) % 5; });
      const t1 = t + Math.max(1.55, 3.5 - k * 0.2);
      turlar.push({ t0: t, t1, t2: t1 + 1.5, renkler, hedef });
      t = t1 + 1.5;
    }
    return { turlar };
  },
  oyuncu: (d, p, n) => { const [x, z] = cember(p, n, 1.4); return kisi(x, z); },
  adim(d, o, g, t, dt) {
    yuru(o, g, dt, 4.9);
    o.x = kis(o.x, -4.3, 4.3); o.z = kis(o.z, -4.3, 4.3);
    const k = renkTuru(d, t);
    if (t >= k.t1 && k.renkler[renkNo(o.x, o.z)] !== k.hedef) { ele(o, t, 'dustu'); return; }
    const n = d.turlar.indexOf(k) + (t >= k.t1 ? 1 : 0);
    if (n > o.puan) { o.puan = n; o.olay = 'gecti'; }
  },
  bot(d, o, t, r) {
    const k = renkTuru(d, t);
    if (t >= k.t1 || t < k.t0) return {};
    if (o.icin !== k.t0) {
      o.icin = k.t0; o.karar = t + ara(r, 0.3, 0.95);
      const n = d.turlar.indexOf(k), ara2 = r() < 0.03 + n * 0.012 ? (k.hedef + 1) % 5 : k.hedef;
      const l = k.renkler.flatMap((c, i) => (c === ara2 ? [i] : [])).sort((a, b) => uzak(o.x, o.z, ...renkYer(a)) - uzak(o.x, o.z, ...renkYer(b)));
      const [x, z] = renkYer(l[0] ?? 0);
      o.hedef = [x + ara(r, -0.5, 0.5), z + ara(r, -0.5, 0.5)];
    }
    return t < o.karar ? {} : git(o, ...o.hedef);
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} tur`,
};

// ---------------------------------------------------------------- 9. Cam Köprü
export const KOPRU = { EN: 1.7, BOY: 1.35 };
const KOPRU_IZLE = (d, o) => 1.1 + d.yollar[o.sev].length * 0.24;
const kopru = {
  id: 'kopru', ad: 'Cam Köprü', emoji: '🌉', sure: 40, kontrol: 'sutun', yonerge: 'Yanan sağlam camları aklında tut. Sonra sola, ortaya ya da sağa dokunarak karşıya geç.',
  kur: (r) => ({ yollar: Array.from({ length: 14 }, (_, k) => Array.from({ length: Math.min(11, 4 + k) }, () => tam(r, 3))) }),
  oyuncu: () => kisi(0, 0, { sev: 0, satir: 0, goster: -1, once: 0, dus: -9 }),
  adim(d, o, g, t) {
    if (o.goster < 0) o.goster = t + KOPRU_IZLE(d, o);
    if (t < o.goster || g.sutun === null || g.sutun === undefined || t < (o.hazir ?? 0)) return;
    const yol = d.yollar[o.sev];
    o.hazir = t + 0.17; o.sutun = g.sutun;
    if (yol[o.satir] !== g.sutun) { o.kirik = [o.satir, g.sutun]; o.dus = t; o.satir = 0; o.goster = t + 1.0 + yol.length * 0.13; o.olay = 'vuruldu'; return; }
    o.satir++; o.olay = 'koydu';
    o.puan = Math.max(o.puan, o.once + o.satir);
    if (o.satir === yol.length) { o.once += yol.length; o.sev = Math.min(o.sev + 1, d.yollar.length - 1); o.satir = 0; o.goster = t + 0.5 + KOPRU_IZLE(d, o); o.gecis = t; o.olay = 'gecti'; }
  },
  bot(d, o, t, r) {
    if (o.goster < 0 || t < o.goster) { o.karar = Math.max(o.karar ?? 0, o.goster + ara(r, 0.2, 0.5)); return {}; }
    if (t < o.karar) return {};
    o.karar = t + ara(r, 0.36, 0.72);
    const s = d.yollar[o.sev][o.satir];
    return { sutun: r() < 0.03 + o.satir * 0.014 ? (s + 1 + tam(r, 2)) % 3 : s };
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} cam`,
};

// ---------------------------------------------------------------- 10. Su Savaşı
// Karşılıklı tek mini oyun: konumlar ve atışlar telefonlar arasında gider, vurulup vurulmadığına hedefin kendi telefonu karar verir.
export const SAVAS = { R: 4.9, HIZ: 8.6, OMUR: 1.15, ENGEL: [[-2.1, -1.5, 0.75], [2.1, 1.5, 0.75], [1.9, -2.2, 0.55], [-1.9, 2.2, 0.55]], BEKLE: 0.75 };
export const topYeri = (b, t) => [b.x + b.a * SAVAS.HIZ * (t - b.t), b.z + b.b * SAVAS.HIZ * (t - b.t)];
export const topBitti = (b, t) => { const [x, z] = topYeri(b, t); return t - b.t > SAVAS.OMUR || b.vurdu || Math.hypot(x, z) > SAVAS.R + 1 || SAVAS.ENGEL.some(([a, c, r]) => uzak(x, z, a, c) < r + 0.1); };
const savas = {
  id: 'savas', ad: 'Su Savaşı', emoji: '💦', sure: 45, kontrol: 'savas', canli: true, yonerge: 'Çubukla koş, AT düğmesiyle en yakın rakibe su balonu fırlat. Üç kez vurulan elenir, her isabet puan getirir.',
  kur: () => ({ toplar: [], herkes: [] }),
  oyuncu: (d, p, n) => { const [x, z] = cember(p, n, 3.6); return kisi(x, z, { can: 3, p, sonAtis: -9, yon: Math.atan2(-x, -z) }); },
  // d.herkes[q]: { x, z, vx, vz, elendi }; d.toplar: { x, z, a, b, t, kim }
  adim(d, o, g, t, dt) {
    yuru(o, g, dt, 4.1); daire(o, SAVAS.R);
    for (const [x, z, r] of SAVAS.ENGEL) { const a = o.x - x, b = o.z - z, u = Math.hypot(a, b) || 0.01, m = r + 0.32; if (u < m) { o.x = x + (a / u) * m; o.z = z + (b / u) * m; } }
    for (const b of d.toplar) {
      if (b.kim === o.p || b.t > t || topBitti(b, t) || t < o.dok) continue;
      const [x, z] = topYeri(b, t);
      if (uzak(x, z, o.x, o.z) < 0.5) { b.vurdu = true; o.can--; o.dok = t + 1.2; o.vuran = b.kim; o.olay = 'vuruldu'; if (!o.can) { ele(o, t, 'dustu'); return; } }
    }
    if (g.dokun && t - o.sonAtis >= SAVAS.BEKLE) {
      let en = 99, a = Math.sin(o.yon), b = Math.cos(o.yon);
      d.herkes.forEach((k, q) => { if (!k || q === o.p || k.elendi) return; const u = uzak(o.x, o.z, k.x, k.z); if (u < en) { en = u; const s = u / SAVAS.HIZ * 0.55, x = k.x + (k.vx || 0) * s - o.x, z = k.z + (k.vz || 0) * s - o.z, l = Math.hypot(x, z) || 1; a = x / l; b = z / l; } });
      if (g.sapma) { const c = Math.cos(g.sapma), s = Math.sin(g.sapma); [a, b] = [a * c - b * s, a * s + b * c]; }
      o.sonAtis = t; o.yon = Math.atan2(a, b); o.olay = 'atti';
      o.atis = { x: o.x + a * 0.45, z: o.z + b * 0.45, a, b, t, kim: o.p };
      d.toplar.push(o.atis);
    }
  },
  bot(d, o, t, r) {
    if (t >= (o.karar ?? 0)) {
      o.karar = t + ara(r, 0.25, 0.6);
      let x = -o.x * 0.1, z = -o.z * 0.1, en = 99, h = null;
      d.herkes.forEach((k, q) => { if (!k || q === o.p || k.elendi) return; const u = uzak(o.x, o.z, k.x, k.z); if (u < en) { en = u; h = k; } });
      if (h) { const s = en > 4 ? 0.8 : en < 2.4 ? -0.9 : 0; x += ((h.x - o.x) / en) * s; z += ((h.z - o.z) / en) * s; o.yan = r() < 0.3 ? -(o.yan || 1) : o.yan || 1; x += (-(h.z - o.z) / en) * 0.7 * o.yan; z += ((h.x - o.x) / en) * 0.7 * o.yan; }
      o.yolu = { x, z };
      o.ates = h && en < 6.5 && r() < 0.55;
    }
    const g = { ...o.yolu, dokun: o.ates && t > 1.2, sapma: (r() - 0.5) * 0.5 };
    if (o.ates && t - o.sonAtis >= SAVAS.BEKLE) o.ates = false;
    return g;
  },
  skor: (d, o) => o.can * 30 + Math.floor(o.bitti ? o.son : 45) + o.puan * 10, yaz: (s) => `${s} puan`,
};

// ---------------------------------------------------------------- 11. Dev Ahtapot
export const DEV = { R: 4.4, Z: -6.4, ZAYIF: [-2.2, 0, 2.2], UCUS: 0.55 };
const devVurur = (k, x, z, pay = 0) => (k.tur === 'supur' ? x * k.yan > -0.05 - pay : uzak(x, z, k.x, k.z) < k.r + 0.2 + pay);
export const devZayif = (d, t) => d.zayif.find((k) => t < k.t1) ?? d.zayif.at(-1);
const dev = {
  id: 'dev', ad: 'Dev Ahtapot', emoji: '🐙', sure: 45, kontrol: 'savas', yonerge: 'AT düğmesine basılı tut, parlayan zayıf noktanın hizasında dur. Kızaran yerden kaç! Dört kez vurulan düşer, en çok hasarı veren kazanır.',
  kur(r) {
    const saldiri = [], zayif = [];
    for (let t = 2.2, k = 0; t < 43; k++) {
      const uyari = Math.max(0.95, 1.4 - k * 0.022), z = r();
      if (z < 0.42) { for (let i = 0, n = k > 7 ? 2 : 1; i < n; i++) { const a = ara(r, 0, Math.PI * 2), u = Math.sqrt(r()) * 3.2; saldiri.push({ t: t + i * 0.3, uyari, tur: 'yumruk', x: Math.cos(a) * u, z: Math.sin(a) * u, r: 1.75, yan: 0 }); } }
      else if (z < 0.74) { for (let i = 0, n = 4 + Math.min(4, Math.floor(k / 3)); i < n; i++) { const a = ara(r, 0, Math.PI * 2), u = Math.sqrt(r()) * 4.1; saldiri.push({ t: t + i * 0.13, uyari, tur: 'tas', x: Math.cos(a) * u, z: Math.sin(a) * u, r: 0.9, yan: 0 }); } }
      else { saldiri.push({ t, uyari: uyari + 0.35, tur: 'supur', x: 0, z: 0, r: 0, yan: r() < 0.5 ? -1 : 1 }); t += 0.6; }
      t += Math.max(1.3, 2.3 - k * 0.05);
    }
    for (let t = 0, i = tam(r, 3); t < 46; i = (i + 1 + tam(r, 2)) % 3) { const t1 = t + ara(r, 3, 5); zayif.push({ t0: t, t1, i }); t = t1; }
    return { saldiri, zayif };
  },
  oyuncu: (d, p, n) => kisi((p - (n - 1) / 2) * 1.1, 2, { can: 4, yon: Math.PI, sonAtis: -9, atislar: [] }),
  adim(d, o, g, t, dt) {
    yuru(o, g, dt, 4.4); daire(o, DEV.R);
    if (t - o.sonAtis < 0.3) o.yon = Math.PI;                       // atarken deve döner
    for (const k of o.atislar) if (k.t + DEV.UCUS <= t && k.t + DEV.UCUS > t - dt) { o.puan += k.hasar; o.olay = 'isabet'; }
    if (g.dokun && t - o.sonAtis >= DEV.UCUS + 0.04) {              // isabet ile yeni atış aynı adıma düşmesin
      const w = devZayif(d, t), i = Math.abs(o.x - DEV.ZAYIF[w.i]) < 0.7 ? w.i : -1;
      o.sonAtis = t; o.olay = 'atti';
      o.atislar = [...o.atislar.filter((k) => t - k.t < 2), { x: o.x, z: o.z, t, i, hasar: i < 0 ? 2 : 5 }];
    }
    for (const k of d.saldiri) {
      const v = k.t + k.uyari;
      if (v > t || v <= t - dt || t < o.dok || !devVurur(k, o.x, o.z)) continue;
      o.can--; o.dok = t + 1.1; o.olay = 'vuruldu';
      if (!o.can) { ele(o, t, 'dustu'); return; }
    }
  },
  bot(d, o, t, r) {
    if (t >= (o.karar ?? 0)) {
      o.dikkat ??= ara(r, 0.03, 0.13);
      o.karar = t + ara(r, 0.14, 0.32);
      const l = d.saldiri.filter((k) => k.t < t && k.t + k.uyari > t), kotu = (x, z) => l.some((k) => devVurur(k, x, z, 0.35)), hx = DEV.ZAYIF[devZayif(d, t - 0.35).i];
      if (r() < o.dikkat && l.length) o.karar = t + 0.65;             // atışa dalar, uyarıyı kaçırır
      else {
        let iyi = null, en = 99;
        for (const x of [hx, hx + 0.6, hx - 0.6, o.x, 0.9, -0.9, 3, -3]) for (const z of [o.z, 1.4, -0.8, 3]) { if (Math.hypot(x, z) > 4.2 || kotu(x, z)) continue; const u = uzak(x, z, o.x, o.z) + Math.abs(x - hx) * 1.2; if (u < en) { en = u; iyi = [x, z]; } }
        o.hedef = iyi ?? [o.x, o.z];
      }
    }
    return { ...git(o, ...(o.hedef ?? [o.x, o.z]), 1, 0.15), dokun: t > 0.6 };
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} hasar`,
};

// ---------------------------------------------------------------- 12. Hedef Vurma
export const okcuHedef = (d, t) => ({ x: Math.sin(t * d.a + d.f) * 1.7 + Math.sin(t * d.b + d.g) * 0.75, y: 2.3 + Math.sin(t * d.c + d.h) * 0.95, z: -9 });
// El titremesi: nişan hedefin çevresinde dolanır, zamanla hızlanır.
export const okcuNisan = (d, o, t) => { const h = okcuHedef(d, t), u = t + t * t * 0.012; return { x: h.x + Math.sin(u * d.p + d.g) * 1.75 + Math.sin(u * d.p * 2.3) * 0.25, y: h.y + Math.sin(u * d.q + d.h) * 1.1 }; };
const okcu = {
  id: 'okcu', ad: 'Hedef Vurma', emoji: '🎯', sure: 30, kontrol: 'dokun', yonerge: 'Nişan hedefin tam ortasından geçerken dokun ve atışını yap. Ortası 10 puan; acele eden ıskalar.',
  kur: (r) => ({ a: ara(r, 0.4, 0.62), b: ara(r, 0.9, 1.3), c: ara(r, 0.5, 0.85), f: r() * 6.28, g: r() * 6.28, h: r() * 6.28, p: ara(r, 1.9, 2.3), q: ara(r, 2.7, 3.3) }),
  oyuncu: (d, p, n) => kisi((p - (n - 1) / 2) * 1.1, 0, { yon: Math.PI, sonAtis: -9, oklar: [] }),
  adim(d, o, g, t) {
    const n = okcuNisan(d, o, t);
    o.yon = Math.PI - n.x * 0.1;
    if (!g.dokun || t - o.sonAtis < 0.75) return;
    const h = okcuHedef(d, t), hx = n.x - h.x, hy = n.y - h.y, u = Math.hypot(hx, hy), puan = u < 0.18 ? 10 : u < 0.4 ? 7 : u < 0.68 ? 5 : u < 1 ? 3 : 0;
    o.sonAtis = t; o.puan += puan; o.oklar.push({ x: n.x, y: n.y, t, puan, hx, hy });
    o.olay = puan === 10 ? 'tam' : puan ? 'koydu' : 'iska';
  },
  bot(d, o, t, r) {
    if (t < o.sonAtis + 0.8 || t < 0.5) return {};
    if (o.icin !== o.oklar.length) { o.icin = o.oklar.length; o.usta ??= ara(r, 0.22, 0.42); o.esik = o.usta * ara(r, 0.6, 1.8); o.sabir = t + ara(r, 2.4, 4); }
    if (o.birak) { if (t < o.birak) return {}; o.birak = 0; return { dokun: true }; }
    const n = okcuNisan(d, o, t), h = okcuHedef(d, t);
    if (Math.hypot(n.x - h.x, n.y - h.y) < o.esik || t > o.sabir) o.birak = t + ara(r, 0.01, 0.07); // parmak gecikmesi
    return {};
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} puan`,
};

// ---------------------------------------------------------------- 13. Dönen Fıçı
export const BALTA = { UCUS: 0.1, ARA: 0.27 };
export const baltaAci = (d, o, t) => { const k = d.sev[Math.min(o.sev, d.sev.length - 1)], u = Math.max(0, t - o.t0); return o.aci0 + k.yon * (k.hiz * u + (k.sal / k.fr) * Math.sin(k.fr * u)); };
const aciFark = (a, b) => { const f = (((a - b) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI; return Math.abs(f); };
const sapAci = (d, o, t) => -Math.PI / 2 - baltaAci(d, o, t);
const balta = {
  id: 'balta', ad: 'Dönen Fıçı', emoji: '🛢️', sure: 40, kontrol: 'dokun', yonerge: 'Dokun, kılıcını dönen fıçıya sapla. Saplı kılıca çarpma! Fıçı doldukça yenisi gelir, üç hakkın var.',
  kur: (r) => ({ sev: Array.from({ length: 16 }, (_, k) => { const hiz = Math.min(3.6, 1.7 + k * 0.17), h = Math.min(3, Math.floor((k + 1) / 2)), b = r() * 6.28; return { hiz, sal: k ? hiz * ara(r, 0.2, Math.min(1.25, 0.35 + k * 0.13)) : 0, fr: ara(r, 1, 1.9), yon: k % 2 ? -1 : 1, gereken: Math.min(6, 4 + Math.floor(k / 2)), hazir: Array.from({ length: h }, (_, i) => b + (i / h) * Math.PI * 2 + ara(r, -0.4, 0.4)) }; }) }),
  oyuncu: (d, p, n) => kisi((p - (n - 1) / 2) * 1.1, 0, { can: 3, yon: Math.PI, sev: 0, gereken: d.sev[0].gereken, sap: [...d.sev[0].hazir], t0: 0, aci0: 0, atisT: -9, ucuyor: false }),
  adim(d, o, g, t) {
    if (o.ucuyor && t >= o.atisT + BALTA.UCUS) {
      o.ucuyor = false;
      const a = sapAci(d, o, t);
      if (o.sap.some((b) => aciFark(a, b) < BALTA.ARA)) { o.can--; o.dok = t + 0.5; o.olay = 'vuruldu'; if (!o.can) ele(o, t, 'dustu'); return; }
      o.sap.push(a); o.puan++; o.gereken--; o.olay = 'koydu';
      if (!o.gereken) { o.aci0 = baltaAci(d, o, t) % (Math.PI * 2); o.sev = Math.min(o.sev + 1, d.sev.length - 1); const k = d.sev[o.sev]; o.gereken = k.gereken; o.sap = [...k.hazir]; o.t0 = t + 0.5; o.olay = 'gecti'; }
      return;
    }
    if (g.dokun && !o.ucuyor && t - o.atisT >= 0.24 && t >= o.t0) { o.ucuyor = true; o.atisT = t; }
  },
  bot(d, o, t, r) {
    if (o.ucuyor || t < o.t0 + 0.2) return {};
    if (o.icin !== o.atisT) { o.icin = o.atisT; o.usta ??= ara(r, 0.05, 0.13); o.karar = t + ara(r, 0.25, 0.85); o.pay = 0.1 + (r() - 0.5) * 2.4 * o.usta - (r() < 0.05 ? 0.2 : 0); }
    if (t < o.karar) return {};
    const a = sapAci(d, o, t + BALTA.UCUS);
    return { dokun: o.sap.every((b) => aciFark(a, b) > BALTA.ARA + o.pay) };
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} kılıç`,
};

// ---------------------------------------------------------------- 14. Yükseğe Zıpla
// Karakter kendi kendine zıplar; oyuncu yalnız sağa sola götürür. (Kimlik eski kayıtlar için 'tirmanis' kaldı.)
export const ZIPLA = { W: 2.15, HIZ: 8.7, YAY: 14.5, G: 16.5, DUS: 3.4 };
export const katX = (k, t) => (k.gx ? k.x + Math.sin(t * k.fr + k.f) * k.gx : k.x);
const tirmanis = {
  id: 'tirmanis', ad: 'Yükseğe Zıpla', emoji: '🌴', sure: 35, kontrol: 'cubuk', etiketBoy: 1.5, kontrolMetni: 'Ekrana basılı tut, sağa sola sürükle',
  yonerge: 'Karakterin kendi kendine zıplar, sen sağa sola götür. Tahtadan tahtaya çık! Davul seni havaya fırlatır, çatlak tahta bir kez taşır. En yükseğe çıkan kazanır.',
  kur(r) {
    const kat = [{ y: 0, x: 0, w: 2.4, tip: 'kat' }];
    for (let y = 0, x = 0, n = 0, once = 'kat'; y < 260; n++) {
      y += ara(r, 1.05, 1.25 + Math.min(0.5, y * 0.01));
      x = kis(x + (r() < 0.5 ? -1 : 1) * ara(r, 0.7, 1.9), -1.55, 1.55);
      const q = r(), tip = n < 3 ? 'kat' : once === 'kat' && q < 0.1 ? 'yay' : once !== 'catlak' && q < 0.1 + Math.min(0.25, y * 0.006) ? 'catlak' : 'kat';
      const gezer = tip === 'kat' && y > 9 && r() < Math.min(0.4, y * 0.01), w = Math.max(0.5, 0.74 - y * 0.004);
      kat.push({ y, x: gezer ? x * 0.4 : x, w: tip === 'yay' ? 0.55 : w, tip, ...(gezer ? { gx: ara(r, 0.6, 1), fr: ara(r, 0.8, 1.4), f: r() * 6.28 } : {}) });
      if (tip === 'kat' && r() < 0.25) kat.push({ y: y + 0.25, x: kis(x + (x > 0 ? -2.1 : 2.1), -1.55, 1.55), w, tip: r() < 0.3 ? 'catlak' : 'kat' });
      once = tip;
    }
    return { kat };
  },
  oyuncu: (d, p, n) => kisi((p - (n - 1) / 2) * 0.6, 0, { son1: 0, guvenli: 0, taban: 0, kirik: [], vy: ZIPLA.HIZ }),
  adim(d, o, g, t, dt) {
    if (t < o.dok) { const k = d.kat[o.guvenli]; o.x = katX(k, t); o.y = k.y; o.vx = 0; return; } // düştükten sonra kısa bekleme
    o.vx += ((g.x || 0) * 5.2 - o.vx) * (1 - Math.exp(-dt * 12));
    o.x = kis(o.x + o.vx * dt, -ZIPLA.W, ZIPLA.W);
    const once = o.y;
    o.vy -= ZIPLA.G * dt; o.y += o.vy * dt;
    if (o.vy < 0) {
      const i = d.kat.findIndex((k, j) => k.y <= once + 1e-6 && k.y >= o.y && Math.abs(o.x - katX(k, t)) < k.w + 0.22 && !o.kirik.some((q) => q.i === j));
      if (i >= 0) {
        const k = d.kat[i];
        o.y = k.y; o.taban = k.y; o.son1 = i; o.vy = k.tip === 'yay' ? ZIPLA.YAY : ZIPLA.HIZ; o.olay = k.tip === 'yay' ? 'tam' : 'zipladi'; o.zipT = t;
        if (k.tip === 'catlak') o.kirik.push({ i, t }); else o.guvenli = i;
        const m = Math.round(k.y);
        if (m > o.puan) { if (Math.floor(m / 10) > Math.floor(o.puan / 10)) o.olay = 'gecti'; o.puan = m; }
      } else if (o.y < o.taban - ZIPLA.DUS) { o.dok = t + 0.9; o.vy = ZIPLA.HIZ; o.taban = d.kat[o.guvenli].y; o.kirik = []; o.olay = 'vuruldu'; }
    }
  },
  bot(d, o, t, r) {
    o.usta ??= ara(r, 0.25, 0.7);
    if (o.bak !== o.zipT || o.hedef === undefined) { // her zıplayışta yeni hedef: erişebildiği en yüksek tahta
      o.bak = o.zipT;
      const erim = o.taban + (o.vy > ZIPLA.HIZ + 0.5 ? 5.9 : 2.1), l = d.kat.map((k, i) => i).filter((i) => d.kat[i].y > o.taban + 0.1 && d.kat[i].y < erim && !o.kirik.some((q) => q.i === i));
      o.hedef = l.length ? l.at(r() < o.usta ? -1 : 0) : o.guvenli;
      o.sapma = (r() - 0.5) * (r() < 0.8 ? 0.7 : 3.2); o.geckal = t + ara(r, 0.12, 0.42);
    }
    if (t < o.geckal) return { x: 0, z: 0 };
    return { x: kis((katX(d.kat[o.hedef], t + 0.15) + o.sapma - o.x) * 2.5, -1, 1), z: 0 };
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} metre`,
};

// ---------------------------------------------------------------- 15. Deniz Uçağı
export const UCAK = { W: 3.6, ALT: 0.6, UST: 5.2, MERMI: 58 };
export const ucakYeri = (n, t) => (n.tip === 'dusman' ? [kis(n.x + Math.sin(t * n.fr + n.f) * n.gx, -3.2, 3.2), kis(n.y + Math.cos(t * n.fr * 0.8 + n.f) * n.gy, 1, 4.8)] : [n.x, n.y]);
const ucak = {
  id: 'ucak', ad: 'Deniz Uçağı', emoji: '🛩️', sure: 45, kontrol: 'savas', yonerge: 'Çubukla uçağını yönet, düğmeye basılı tutup ateş et. Halka 2, düşman 3, altın 1 puan. Kayalara ve mayınlara çarpma, üç canın var!',
  kur(r) {
    const nesne = [], koy = (s, tip, x, y, cap, ek) => nesne.push({ s, tip, x: kis(x, -3.1, 3.1), y: kis(y, 1, 4.8), r: cap, ...ek });
    const dusman = (s, x, y, k) => koy(s, 'dusman', x, y, 0.6, { fr: ara(r, 0.9, 1.5), f: k.f, gx: k.gx, gy: k.gy });
    // Düzenler: her biri s'den başlar, bittiği yeri döndürür.
    const DUZEN = {
      halka(s) { const f = r() * 6.28, n = 5 + tam(r, 3), g = ara(r, 0.75, 1); for (let i = 0; i < n; i++) { koy(s + i * 12, 'halka', Math.sin(f + i * g) * 2.2, 2.9 + Math.cos(f + i * 0.7) * 1.3, 0.95); if (i % 2) koy(s + i * 12 + 6, 'altin', Math.sin(f + (i + 0.5) * g) * 2.2, 2.9 + Math.cos(f + (i + 0.5) * 0.7) * 1.3, 0.8); } return s + n * 12; },
      slalom(s) { let y = r() < 0.5 ? 1 : -1; const n = 4 + tam(r, 3); for (let i = 0; i < n; i++, y = -y) { koy(s + i * 15, 'direk', y * ara(r, 1, 2), 0, ara(r, 0.75, 1.05)); koy(s + i * 15, 'altin', -y * 1.7, ara(r, 1.5, 4), 0.8); } return s + n * 15; },
      filo(s) { const k = { f: r() * 6.28, gx: ara(r, 0.4, 1.1), gy: ara(r, 0.2, 0.7) }, x = ara(r, -1, 1), y = ara(r, 2.2, 3.8), n = 3 + 2 * tam(r, 2); for (let i = 0; i < n; i++) { const c = Math.ceil(i / 2) * (i % 2 ? 1 : -1); dusman(s + Math.abs(c) * 6, x + c * 1.25, y + Math.abs(c) * 0.4, k); } return s + 26; },
      mayin(s) { const n = 7 + tam(r, 4); for (let i = 0; i < n; i++) koy(s + i * 6.5, 'mayin', ara(r, -2.9, 2.9), ara(r, 1.1, 4.7), 0.45); koy(s + n * 3.2 + 3, 'altin', ara(r, -2, 2), ara(r, 1.5, 4), 0.8); return s + n * 6.5; },
      bogaz(s) { const n = 3 + tam(r, 2); let g = ara(r, -1, 1); for (let i = 0; i < n; i++) { koy(s + i * 20, 'direk', g - 2, 0, 0.75); koy(s + i * 20, 'direk', g + 2, 0, 0.75); koy(s + i * 20, 'halka', g, ara(r, 1.8, 4), 0.95); if (i + 1 < n) dusman(s + i * 20 + 10, g, 3, { f: r() * 6, gx: 0.8, gy: 0.5 }); g = kis(g + ara(r, -1.3, 1.3), -1.2, 1.2); } return s + n * 20; },
    };
    let s = 34, sonCan = 0, torba = [];
    while (s < 1080) {
      if (!torba.length) torba = karistir(r, Object.keys(DUZEN));
      s = DUZEN[s < 40 ? 'halka' : torba.pop()](s) + Math.max(9, 17 - s * 0.007);
      if (s - sonCan > 260) { sonCan = s; koy(s - 5, 'can', ara(r, -2, 2), ara(r, 1.6, 4), 0.8); }
    }
    return { nesne: nesne.sort((a, b) => a.s - b.s) };
  },
  oyuncu: (d, p, n) => kisi((p - (n - 1) / 2) * 0.7, 0, { y: 2.8, can: 3, s: 0, hiz: 13, yatis: 0, yunus: 0, no: 0, sonAtis: -9, mermi: [], al: [], vurulan: [], yon: 0 }),
  adim(d, o, g, t, dt) {
    let x = g.x || 0, y = -(g.z || 0);
    const b = Math.hypot(x, y), k = 1 - Math.exp(-dt * 8);
    if (b > 1) { x /= b; y /= b; }
    o.vx += (x * 5.8 - o.vx) * k; o.vy += (y * 4.8 - o.vy) * k;
    o.x += o.vx * dt; o.y += o.vy * dt;
    if (Math.abs(o.x) > UCAK.W - 0.3) { o.x = kis(o.x, 0.3 - UCAK.W, UCAK.W - 0.3); o.vx = 0; }
    if (o.y < UCAK.ALT || o.y > UCAK.UST) { o.y = kis(o.y, UCAK.ALT, UCAK.UST); o.vy = 0; }
    o.yatis = kis(o.vx / 5.8, -1, 1); o.yunus = kis(o.vy / 4.8, -1, 1); o.yon = o.yatis;
    o.hiz = Math.min(o.hiz + 9 * dt, 14 + t * 0.2);
    const once = o.s;
    o.s += o.hiz * dt;
    // Ateş: önündeki en yakın hedefe doğru hafifçe kayar.
    if (g.dokun && t - o.sonAtis >= 0.16) {
      const m = { x: o.x, y: o.y, s: o.s + 1, t, vx: 0, vy: 0 };
      for (let i = o.no; i < d.nesne.length && d.nesne[i].s < o.s + 42; i++) {
        const n = d.nesne[i];
        if ((n.tip !== 'dusman' && n.tip !== 'mayin') || n.s < o.s + 3 || o.al.includes(i)) continue;
        const u = (n.s - m.s) / UCAK.MERMI, [a, c] = ucakYeri(n, t + u);
        if (Math.hypot(a - o.x, c - o.y) < 1.25) { m.vx = ((a - o.x) / u) * 0.75; m.vy = ((c - o.y) / u) * 0.75; break; }
      }
      o.sonAtis = t; o.mermi.push(m); o.olay = 'atti';
    }
    o.mermi = o.mermi.filter((m) => {
      const s0 = m.s;
      m.s += UCAK.MERMI * dt; m.x += m.vx * dt; m.y += m.vy * dt;
      for (let i = o.no; i < d.nesne.length && d.nesne[i].s <= m.s; i++) {
        const n = d.nesne[i];
        if (n.s < s0 || o.al.includes(i)) continue;
        if (n.tip === 'direk') { if (Math.abs(n.x - m.x) < n.r) return false; continue; }
        if (n.tip !== 'dusman' && n.tip !== 'mayin') continue;
        const [a, c] = ucakYeri(n, t);
        if (Math.hypot(a - m.x, c - m.y) < n.r + 0.12) { o.al.push(i); o.vurulan.push({ i, t }); if (n.tip === 'dusman') o.puan += 3; o.olay = 'dusman'; return false; }
      }
      return t - m.t < 0.75;
    });
    while (o.no < d.nesne.length && d.nesne[o.no].s <= o.s) {
      const i = o.no++, n = d.nesne[i];
      if (n.s <= once || o.al.includes(i)) continue;
      const [a, c] = ucakYeri(n, t), u = n.tip === 'direk' ? Math.abs(a - o.x) : Math.hypot(a - o.x, c - o.y);
      if (n.tip === 'halka' || n.tip === 'altin' || n.tip === 'can') {
        if (u > n.r + 0.1) continue;
        o.al.push(i);
        if (n.tip === 'can') { o.can = Math.min(3, o.can + 1); o.olay = 'aldi'; } else { o.puan += n.tip === 'halka' ? 2 : 1; o.olay = n.tip === 'halka' ? 'tam' : 'altin'; }
      } else if (t >= o.dok && u < n.r + 0.28) {
        o.al.push(i); if (n.tip !== 'direk') o.vurulan.push({ i, t });
        o.can--; o.dok = t + 1.2; o.hiz *= 0.7; o.olay = 'vuruldu';
        if (!o.can) { ele(o, t, 'dustu'); return; }
      }
    }
  },
  bot(d, o, t, r) {
    if (t >= (o.karar ?? 0)) {
      o.usta ??= ara(r, 0.1, 0.32);
      o.karar = t + ara(r, 0.1, 0.18) + o.usta * 0.35;
      let hx = null, hy = 2.8, ates = false;
      const tehlike = [];
      for (let i = o.no; i < d.nesne.length && d.nesne[i].s < o.s + 30; i++) {
        const n = d.nesne[i], u = n.s - o.s;
        if (o.al.includes(i)) continue;
        const [a, c] = ucakYeri(n, t + u / o.hiz);
        if (n.tip === 'direk' || n.tip === 'mayin' || n.tip === 'dusman') {
          if (i > (o.bakti ?? -1)) { o.bakti = i; if (r() < o.usta * 1.5) (o.dalgin ??= []).push(i); } // kimi engeli geç fark eder
          if (u < (o.dalgin?.includes(i) ? 2 : 15)) tehlike.push([n, a, c]); if (n.tip !== 'direk' && Math.hypot(a - o.x, c - o.y) < 1.5) ates = true; }
        if (hx === null && n.tip !== 'direk' && n.tip !== 'mayin' && (n.tip !== 'dusman' || u > 9)) { if (o.nisanNo !== i) { o.nisanNo = i; o.kay = [ara(r, -4.4, 4.4) * o.usta, ara(r, -4.4, 4.4) * o.usta]; } hx = a + o.kay[0]; hy = c + o.kay[1]; } // her hedefte ayrı bir el kayması
      }
      hx ??= o.x * 0.6;
      for (const [n, a, c] of tehlike) { // çarpacağı şeyin yanından geçer
        const p = n.r + 0.75;
        if (n.tip === 'direk') { if (Math.abs(hx - a) < p) hx = a + (a > 1.2 || (a > -1.2 && hx < a) ? -p : p); } else if (Math.hypot(hx - a, hy - c) < p) { hx += hx > a ? 0.9 : -0.9; hy += hy > c ? 0.6 : -0.6; }
      }
      o.hedef = [kis(hx, -3.2, 3.2), kis(hy, 0.8, 5)]; o.ates = ates || r() < 0.2;
    }
    const a = o.hedef[0] - o.x, c = o.hedef[1] - o.y;
    return { x: kis(a * 1.6, -1, 1), z: kis(-c * 1.6, -1, 1), dokun: o.ates };
  },
  skor: (d, o) => o.puan, yaz: (s) => `${s} puan`,
};

export const MINILER = [buz, yagmur, supurge, kizak, av, kule, labirent, renk, kopru, savas, dev, okcu, balta, tirmanis, ucak];
export const miniBul = (id) => MINILER.find((m) => m.id === id);

// Bot benzetimi: her telefonda aynı sonucu verir. Kurucu sonunu da böyle hesaplar.
export function botKur(m, tohum, p, n) {
  const dunya = m.kur(rng(tohum)), o = m.oyuncu(dunya, p, n), r = rng(tohum + 7919 * (p + 1));
  return { o, dunya, t: 0, r, ilerle(hedef) { while (this.t < hedef && !o.bitti && this.t < m.sure) { this.t += ADIM; o.olay = null; m.adim(dunya, o, m.bot(dunya, o, this.t, r) ?? {}, this.t, ADIM); } return o; } };
}
export function botSkoru(m, tohum, p, n) { const b = botKur(m, tohum, p, n); b.ilerle(m.sure); return m.skor(b.dunya, b.o); }
