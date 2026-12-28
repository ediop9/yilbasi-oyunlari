// Han Hamam'ın 3B sahnesi: elle yazılmış küçük WebGL2 çizici. Kütüphane ve dış dosya yok.
// WebGL2 yoksa sahne3Kur null döner, oyun düz tahtayla sürer.
import { TASLAR, tasHazir, tasIste, evAgi, konakAgi, bayrakAgi, camAgi, desteAgi, halkaAgi, kaideAgi, cerceveAgi, zarAgi, ZAR_YON, sehirAgi, suAgi, vapurcukAgi, martiAgi, karAgi, muhurAgi, yildizAgi, balonAgi, SU_Y } from './emlak-tas.js';

export const DERIN = 0.92;                      // bir karenin derinliği; genişliği 1
export const SUTUN = 7, SATIR = 11;             // tahtanın çevresi: 2 * (7 + 11) - 4 = 32 kare
const PAY = 0.16, EN = SUTUN + PAY * 2, BOY = SATIR * DERIN + PAY * 2, KALIN = 0.18;
const DOKU_EN = 1536, BIRIM = DOKU_EN / EN, DOKU_BOY = Math.round(BOY * BIRIM), OLCEK = BIRIM / 242;
export const konum = (no) => { // satır, sütun; sol üstten saat yönünde
  const a = SUTUN - 1, b = a + SATIR - 1, c = b + SUTUN - 1;
  return no <= a ? [0, no] : no <= b ? [no - a, a] : no <= c ? [SATIR - 1, c - no] : [c + SATIR - 1 - no, 0];
};
const merkez = (no) => { const [r, s] = konum(no); return [s - (SUTUN - 1) / 2, (r - (SATIR - 1) / 2) * DERIN]; };

// ---------------------------------------------------------------- 4x4 matris (sütun düzeni)
const carp = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const yerlestir = (x, y, z, aci = 0, o = 1, oy = o) => {
  const c = Math.cos(aci), s = Math.sin(aci);
  return new Float32Array([c * o, 0, -s * o, 0, 0, oy, 0, 0, s * o, 0, c * o, 0, x, y, z, 1]);
};
const eksen = ([x, y, z], a) => {
  const c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return new Float32Array([t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]);
};
const cikar = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const birim = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const bak = (g, h, yukari = [0, 1, 0]) => {
  const z = birim(cikar(g, h)), x = birim(capraz(yukari, z)), y = capraz(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -nokta(x, g), -nokta(y, g), -nokta(z, g), 1]);
};
const perspektif = (fov, oran, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / oran, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const orto = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
const izdusum = (m, x, y, z) => { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w]; };
const ara = (a, b, t) => a + (b - a) * t;
const kis = (x) => Math.max(0, Math.min(1, x));
const yumusat = (t) => t * t * (3 - 2 * t);
const renkOku = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// ---------------------------------------------------------------- gölgelendirici
const KOSE = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in float aM;
uniform mat4 uVP, uM, uL; uniform vec3 uTint;
out vec3 vP, vN, vC; out float vM; out vec4 vL;
void main() {
  vec4 p = uM * vec4(aP, 1.);
  vP = p.xyz; vN = mat3(uM) * aN; vC = aC.r < 0. ? uTint : aC; vM = aM; vL = uL * p;
  gl_Position = uVP * p;
}`;
const PIKSEL = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vP, vN, vC; in float vM; in vec4 vL;
uniform vec3 uKam, uIsik; uniform vec2 uBoy; uniform int uTur; uniform float uParla, uAn, uDalga;
uniform sampler2D uDoku; uniform sampler2DShadow uGolge;
out vec4 cikti;
float karma(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bulanik(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(karma(i), karma(i + vec2(1, 0)), f.x), mix(karma(i + vec2(0, 1)), karma(i + 1.), f.x), f.y); }
float golge(float egim) {
  vec3 q = vL.xyz / vL.w * .5 + .5;
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1. || q.z > 1.) return 1.;
  vec2 s = 1.35 / vec2(textureSize(uGolge, 0)); float t = 0.; q.z -= .0006 + .0016 * (1. - egim);
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) t += texture(uGolge, vec3(q.xy + vec2(x, y) * s, q.z));
  return t / 9.;
}
vec3 ortam(vec3 r, float p) { // stüdyo gibi: sıcak zemin, serin tavan, iki yumuşak ışık kutusu
  vec3 c = mix(vec3(.13, .075, .04), vec3(.26, .32, .46), smoothstep(.25, .85, r.y * .5 + .5));
  c += vec3(2.1, 1.85, 1.45) * smoothstep(mix(.93, .35, p), 1., dot(r, vec3(-.42, .78, .46))) * mix(1., .35, p);
  return c + vec3(.35, .5, .85) * smoothstep(mix(.9, .3, p), 1., dot(r, vec3(.77, .5, .38))) * mix(1., .4, p);
}
void main() {
  vec3 N = normalize(vN), V = normalize(uKam - vP), L = uIsik, H = normalize(L + V);
  if (dot(N, V) < 0. && uTur == 0) N = normalize(N - V * dot(N, V) * 1.02);
  vec3 renk = vC; float mal = vM, metal = 0., isik = 0.;
  if (mal > 4.5) { isik = 1.; mal = .5; } else if (mal > 1.5) { metal = 1.; mal -= 2.; }
  if (uTur == 1 && vN.y > .9) { renk = texture(uDoku, vP.xz / uBoy + .5).rgb; mal = .36; }
  if (uTur == 2) {
    float t = floor(vP.z / 1.3), g = bulanik(vec2(vP.x * .9 + t * 17., vP.z * 13.)) * .6 + bulanik(vec2(vP.x * 3. + t * 5., vP.z * 46.)) * .4;
    float cizgi = smoothstep(0., .022, abs(fract(vP.z / 1.3) - .5) * -1. + .5);
    renk = mix(vec3(.24, .125, .065), vec3(.5, .29, .16), g * .8 + karma(vec2(t, 3.)) * .3) * mix(.35, 1., cizgi); mal = .45 + g * .2;
  }
  if (uTur == 3) { // Boğaz'ın suyu
    vec2 q = vP.xz * 7.; float t = uAn, e = .12;
    #define DALGA(a) (bulanik((a) + vec2(t * .8, t * .3)) + .6 * bulanik((a) * 2.1 - vec2(t * .7, -t * .5)))
    float h = DALGA(q), hx = DALGA(q + vec2(e, 0)), hz = DALGA(q + vec2(0, e));
    N = normalize(vec3((h - hx) * uDalga, 1., (h - hz) * uDalga));
    renk = mix(vec3(.05, .3, .46), vec3(.16, .56, .68), h * .6) + vec3(.55) * smoothstep(1.24, 1.42, h) * min(1., uDalga); mal = .16;
  }
  renk = pow(renk, vec3(2.2));
  float p = clamp(mal, .06, 1.), a = p * p, nl = max(dot(N, L), 0.), nv = max(dot(N, V), .001), nh = max(dot(N, H), 0.), vh = max(dot(V, H), 0.);
  float d = nh * nh * (a * a - 1.) + 1., D = a * a / (3.1416 * d * d), k = (p + 1.) * (p + 1.) / 8.;
  float G = 1. / ((nl * (1. - k) + k) * (nv * (1. - k) + k) * 4.);
  vec3 F0 = mix(vec3(.045), renk, metal), F = F0 + (1. - F0) * pow(1. - vh, 5.), Fo = F0 + (max(vec3(1. - p), F0) - F0) * pow(1. - nv, 5.);
  float g = golge(nl), uzak = length(vP.xz), sicak = 1. - .38 * smoothstep(3.5, 9.5, uzak);
  vec3 kaynak = vec3(3.5, 3.05, 2.45) * sicak;
  float temas = uTur == 0 ? mix(.55, 1., smoothstep(0., .22, vP.y)) : 1.;
  vec3 yayik = mix(vec3(.34, .24, .17), vec3(.5, .58, .78), N.y * .5 + .5) * .85 * temas;
  vec3 c = renk * (1. - metal) * (yayik + kaynak * nl * g * (1. - F) / 3.1416) + D * G * F * kaynak * nl * g;
  c += ortam(reflect(-V, N), p) * Fo * temas * mix(.45, 1., g);
  c += renk * pow(1. - nv, 3.) * .16;                     // tüy ve kar kenarındaki yumuşak ışık
  c = mix(c, renk * (1.25 + uParla), isik);
  if (uTur == 2) c *= 1. - .82 * smoothstep(4.8, 11., uzak);
  c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
  cikti = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}`;
const GOLGE_KOSE = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uVP, uM; void main() { gl_Position = uVP * uM * vec4(aP, 1.); }`;
const GOLGE_PIKSEL = `#version 300 es
precision mediump float; void main() {}`;

const ISIK = birim([-0.46, 0.8, 0.3]);
const FOV = 0.26; // dar açı: uzak sıradaki yazılar da okunur kalır

function duzAg(en, boy, kalin, kenar) { // tahta gövdesi: üstü dokulu, kenarı altın çizgili ahşap
  const v = [], i = [], yuz = (k, n, r, m) => { const a = v.length / 10; for (const p of k) v.push(...p, ...n, ...r, m); i.push(a, a + 1, a + 2, a, a + 2, a + 3); };
  const x = en / 2, z = boy / 2, r = kenar;
  yuz([[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z]], [0, 1, 0], r, 0.4);
  if (kalin) for (const [y0, y1, renk, m] of [[0, -0.035, [0.95, 0.76, 0.31], 2.2], [-0.035, -kalin, r, 0.35]]) {
    yuz([[-x, y0, z], [x, y0, z], [x, y1, z], [-x, y1, z]], [0, 0, 1], renk, m); yuz([[-x, y0, -z], [x, y0, -z], [x, y1, -z], [-x, y1, -z]], [0, 0, -1], renk, m);
    yuz([[x, y0, -z], [x, y0, z], [x, y1, z], [x, y1, -z]], [1, 0, 0], renk, m); yuz([[-x, y0, -z], [-x, y0, z], [-x, y1, z], [-x, y1, -z]], [-1, 0, 0], renk, m);
  }
  return { v: new Float32Array(v), i: new Uint32Array(i) };
}

// s: { V, oyuncular: n, renkler: ['#..'], azalt(), yerlesti(kareler, taslar, orta) }
export function sahne3Kur(s) {
  const tuval = document.createElement('canvas');
  const gl = tuval.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'default' });
  if (!gl) return null;
  const { V } = s, renkler = s.renkler.map(renkOku);
  let ana, golgeProg, agKaydi, doku, golgeDoku, golgeFb, kucukFb, kayip = false, kapali = false, G = 1, Y = 1, oran = 1;
  const GOLGE_BOY = 2048;

  // ---- GL kaynakları (bağlam kaybolursa yeniden kurulur) ----
  function program(k, p) {
    const o = gl.createProgram();
    for (const [tur, metin] of [[gl.VERTEX_SHADER, k], [gl.FRAGMENT_SHADER, p]]) {
      const g = gl.createShader(tur); gl.shaderSource(g, metin); gl.compileShader(g);
      if (!gl.getShaderParameter(g, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('gölgelendirici: ' + gl.getShaderInfoLog(g));
      gl.attachShader(o, g);
    }
    gl.linkProgram(o);
    if (!gl.getProgramParameter(o, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('bağlama: ' + gl.getProgramInfoLog(o));
    const u = {}, n = gl.getProgramParameter(o, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(o, i).name; u[a] = gl.getUniformLocation(o, a); }
    return { o, u };
  }
  function kur() {
    ana = program(KOSE, PIKSEL); golgeProg = program(GOLGE_KOSE, GOLGE_PIKSEL); agKaydi = new Map(); kucukFb = null;
    doku = gl.createTexture(); golgeDoku = gl.createTexture(); golgeFb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, golgeDoku);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, GOLGE_BOY, GOLGE_BOY);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, golgeFb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, golgeDoku, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.DEPTH_TEST);
    dokuYukle();
  }
  function agAl(ag) {
    let k = agKaydi.get(ag);
    if (k) return k;
    const vao = gl.createVertexArray(), v = gl.createBuffer(), i = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, ag.v, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ag.i, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 1, 36]].forEach(([yer, boy, kay]) => { gl.enableVertexAttribArray(yer); gl.vertexAttribPointer(yer, boy, gl.FLOAT, false, 40, kay); });
    gl.bindVertexArray(null);
    agKaydi.set(ag, k = { vao, n: ag.i.length });
    return k;
  }

  // ---- Tahtanın yüzü: 2B tuvale çizilir, doku olur ----
  const yuz = document.createElement('canvas');
  yuz.width = DOKU_EN; yuz.height = DOKU_BOY;
  const c = yuz.getContext('2d'), resimler = new Map();
  let kareler = null, dokuKirli = true;
  const resim = (ad) => {
    let r = resimler.get(ad);
    if (!r) { r = new Image(); r.onload = () => { kareler?.forEach((k) => { k.cizili = null; }); ortaCizili = false; yuzCiz(); }; r.src = `./gorsel/${ad}.svg`; resimler.set(ad, r); }
    return r.complete && r.naturalWidth ? r : null;
  };
  let ortaCizili = false;
  const yazi = (metin, x, y, boy, en, kalin = 700, aile = 'system-ui, sans-serif') => {
    c.font = `${kalin} ${boy}px ${aile}`;
    const w = c.measureText(metin).width;
    if (w > en) c.font = `${kalin} ${(boy * en) / w}px ${aile}`;
    c.fillText(metin, x, y);
  };
  const yuvarlak = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  function ortaCiz() {
    const x = (1 + PAY) * BIRIM, y = (DERIN + PAY) * BIRIM, w = (SUTUN - 2) * BIRIM, h = (SATIR - 2) * DERIN * BIRIM;
    const z = c.createRadialGradient(x + w / 2, y + h * 0.45, 40, x + w / 2, y + h / 2, h * 0.62);
    z.addColorStop(0, '#24705c'); z.addColorStop(1, '#0d3a33');
    c.fillStyle = z; c.fillRect(x, y, w, h);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.strokeStyle = 'rgba(255,225,150,.085)'; c.lineWidth = 3; // Selçuklu yıldızı örgüsü
    const a = 92;
    for (let i = -1; i * a < w + a; i++) for (let j = -1; j * a < h + a; j++) for (const d of [0, Math.PI / 4]) {
      c.save(); c.translate(x + i * a + a / 2, y + j * a + a / 2); c.rotate(d); c.strokeRect(-a * 0.36, -a * 0.36, a * 0.72, a * 0.72); c.restore();
    }
    c.restore();
    c.strokeStyle = '#e9bd55'; c.lineWidth = 7; yuvarlak(x + 22, y + 22, w - 44, h - 44, 30); c.stroke();
    c.lineWidth = 2.5; yuvarlak(x + 36, y + 36, w - 72, h - 72, 22); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';

    const t = c.createLinearGradient(0, y + h * 0.725, 0, y + h * 0.805);
    t.addColorStop(0, '#ffeeb8'); t.addColorStop(1, '#dfa235');
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = t;
    yazi(V.ad.toLocaleUpperCase('tr'), x + w / 2, y + h * 0.76, 132, w - 130, 900, 'Georgia, "Noto Serif", serif');
    c.shadowBlur = 6; c.shadowOffsetY = 3; c.letterSpacing = '26px';
    yazi('İSTANBUL', x + w / 2 + 13, y + h * 0.82, 50, w - 200, 700, 'Georgia, "Noto Serif", serif');
    c.letterSpacing = '0px'; c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  }
  function kareCiz(no) {
    const k = V.kareler[no], b = kareler[no], [r, s2] = konum(no), x = (s2 + PAY) * BIRIM, y = (r * DERIN + PAY) * BIRIM, w = BIRIM, h = DERIN * BIRIM, ozel = k.tur !== 'mulk';
    const zemin = c.createLinearGradient(0, y, 0, y + h);
    if (ozel) { zemin.addColorStop(0, k.tur === 'ulasim' ? '#dbe9f2' : '#f7dfb4'); zemin.addColorStop(1, k.tur === 'ulasim' ? '#b9d2e2' : '#ecc583'); } else { zemin.addColorStop(0, '#fffaf0'); zemin.addColorStop(1, '#f3e6cd'); }
    c.fillStyle = zemin; c.fillRect(x, y, w, h);
    const serit = h * 0.2;
    if (k.takim) {
      const t = V.takimlar.find((q) => q.id === k.takim).renk, g = c.createLinearGradient(0, y, 0, y + serit);
      c.fillStyle = t; c.fillRect(x, y, w, serit);
      g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)');
      c.fillStyle = g; c.fillRect(x, y, w, serit);
      c.fillStyle = '#3a2618'; c.fillRect(x, y + serit - 1, w, 4);
    }
    const im = resim(`kare-${k.simge}`), ust = k.takim ? serit + 6 : 10, boy = h * (k.takim ? 0.36 : 0.48);
    if (im) c.drawImage(im, x + w / 2 - boy / 2, y + ust, boy, boy);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (b.renk) {
      c.fillStyle = b.renk; c.fillRect(x, y + h * 0.77, w, h * 0.23);
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x, y + h * 0.77, w, 3);
      c.lineWidth = 12; c.strokeStyle = b.renk; c.strokeRect(x + 7, y + 7, w - 14, h - 14);
    }
    c.fillStyle = '#2b1b12';
    yazi(k.kisa, x + w / 2, y + h * (b.yazi ? 0.665 : 0.78), 56 * OLCEK, w - (b.renk ? 24 : 8), 800);
    if (b.yazi) { c.fillStyle = b.renk ? '#170d06' : '#7a4a12'; yazi(b.yazi, x + w / 2, y + h * 0.88, 50 * OLCEK, w - 22, 800); }
    c.lineWidth = 3; c.strokeStyle = '#3a2618'; c.strokeRect(x, y, w, h);
    b.cizili = `${b.yazi}|${b.renk}`;
  }
  function yuzCiz() {
    if (!kareler || kapali) return;
    if (!ortaCizili) { c.fillStyle = '#4b2415'; c.fillRect(0, 0, DOKU_EN, DOKU_BOY); ortaCizili = true; ortaCiz(); }
    kareler.forEach((k, no) => { if (k.cizili !== `${k.yazi}|${k.renk}`) { kareCiz(no); dokuKirli = true; } });
    iste();
  }
  function dokuYukle() {
    gl.bindTexture(gl.TEXTURE_2D, doku);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, yuz);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const ek = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ek) gl.texParameterf(gl.TEXTURE_2D, ek.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ek.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    dokuKirli = false;
  }

  // ---- Sahnedeki nesneler ----
  const tahtaAgi = duzAg(EN, BOY, KALIN, [0.29, 0.13, 0.07]), masaAgi = duzAg(60, 60, 0, [0.3, 0.2, 0.1]);
  const taslar = Array.from({ length: s.oyuncular }, (_, i) => ({ tas: null, renk: renkler[i], x: 0, y: 0, z: 0, aci: 0, boy: 0.62, ez: 1, gizli: true }));
  const evler = V.kareler.map(() => ({ seviye: 0, buyu: 1 })), secili = new Set();
  const zarlar = [0, 1].map((i) => ({ yer: [i ? 0.5 : -0.55, 0, i ? -2.35 : -2.65], R: null, x: 0, y: 0, z: 0, boy: 0.68 }));
  const KAR = Array.from({ length: 46 }, () => ({ x: (Math.random() - 0.5) * EN, z: (Math.random() - 0.5) * BOY, f: Math.random(), h: 0.6 + Math.random() * 0.6 }));
  let havaAd = null, isaretler = [];
  let sirada = -1, vitrin = null, vitrinAci = 0, kosul = [];
  const TERS = { 1: [[0, 0, 1], 0], 6: [[1, 0, 0], Math.PI], 2: [[1, 0, 0], -Math.PI / 2], 5: [[1, 0, 0], Math.PI / 2], 3: [[0, 0, 1], Math.PI / 2], 4: [[0, 0, 1], -Math.PI / 2] };
  function zarYerles(z, deger, yaw) { z.deger = deger; z.son = carp(eksen([0, 1, 0], yaw), eksen(...TERS[deger])); z.R = z.son; [z.x, , z.z] = z.yer; z.y = z.boy / 2; }
  zarlar.forEach((z, i) => zarYerles(z, i ? 6 : 1, i ? -0.35 : 0.3));

  // Zamana bağlı canlandırmalar: { bas, sure, f(t), son }
  function canlandir(sure, f, gecik = 0) {
    if (s.azalt() || document.hidden || kayip) { f(1); iste(); return; }
    kosul.push({ bas: performance.now() + gecik, sure, f });
    iste();
  }

  // ---- Kamera ----
  const taban = { pitch: 1, uzak: 14, z: 0 }, kam = { yaw: 0, takip: 0, x: 0, z: 0, k: 1, ex: 0, ez: 0 }, hedef = { yaw: 0, takip: 0, k: 1, ex: 0, ez: 0 };
  let izlenen = -1, VP = null, goz = [0, 10, 10], sonKare = 0, donusZaman = 0;
  function kamera(pitch, yaw, uzak, x, z, y = 0, fov = FOV) {
    const g = [x + Math.sin(yaw) * Math.cos(pitch) * uzak, y + Math.sin(pitch) * uzak, z + Math.cos(yaw) * Math.cos(pitch) * uzak];
    return [carp(perspektif(fov, G / Y, uzak * 0.3, uzak * 3 + 20), bak(g, [x, y, z])), g];
  }
  const KOSELER = [-1, 1].flatMap((a) => [-1, 1].map((b) => [(a * EN) / 2, (b * BOY) / 2]));
  // Tahtanın tamamı ekrana sığacak en yakın bakış; yer varsa kareler okunsun diye daha tepeden bakılır.
  function tabanBul() {
    let iyi = null;
    for (let derece = 67; derece >= 42; derece--) {
      const pitch = (derece * Math.PI) / 180;
      let uzak = 40, z = 0, dik = 0;
      for (let tur = 0; tur < 14; tur++) {
        const [m] = kamera(pitch, 0, uzak, 0, z), l = KOSELER.map(([x, q]) => izdusum(m, x, 0, q));
        const yatay = Math.max(...l.map((q) => Math.abs(q[0]))), ust = Math.max(...l.map((q) => q[1])) + 0.05, alt = Math.min(...l.map((q) => q[1]));
        z -= ((ust + alt) / 2) * uzak * Math.tan(FOV / 2) / Math.sin(pitch);
        dik = (ust - alt) / 2;
        uzak *= Math.max(yatay, dik) / 0.985;
        dik /= Math.max(yatay, dik);
      }
      if (!iyi || uzak < iyi.uzak - 0.02) iyi = { pitch, uzak, z };
      if (dik < 0.995) break;
    }
    Object.assign(taban, iyi);
    ortaYeri();
  }
  let ortaKutu = null;
  function ortaYeri() {
    const [m] = kamera(taban.pitch, 0, taban.uzak, 0, taban.z), h = (SATIR / 2 - 1) * DERIN, b = SUTUN / 2 - 1, l = [[-b, -h], [b, -h], [b, h], [-b, h]].map(([x, z]) => ekrana(m, x, 0, z));
    ortaKutu = { x: l[3][0], y: l[0][1], w: l[2][0] - l[3][0], h: l[3][1] - l[0][1] };
  }
  const ekrana = (m, x, y, z) => { const [a, b] = izdusum(m, x, y, z); return [((a + 1) / 2) * tuval.clientWidth, ((1 - b) / 2) * tuval.clientHeight]; };

  // ---- Çizim ----
  const isikVP = carp(orto(6.9, 1, 26), bak(ISIK.map((q) => q * 12), [0, 0, 0], [0, 0, -1])), vitrinVP = carp(orto(1.5, 1, 24), bak([ISIK[0] * 12, 0.4 + ISIK[1] * 12, ISIK[2] * 12], [0, 0.4, 0], [0, 0, -1]));
  function liste(simdi) {
    const l = [], koy = (ag, M, tint, tur = 0, golgesiz = false) => l.push({ ag, M, tint, tur, golgesiz });
    if (vitrin) {
      koy(kaideAgi(), yerlestir(0, 0, 0)); if (tasHazir(vitrin.tas)) koy(tasHazir(vitrin.tas), yerlestir(0, vitrin.y ?? 0, 0, vitrinAci, 1.1), vitrin.renk); koy(masaAgi, yerlestir(0, -0.26, 0), null, 2);
      return l;
    }
    koy(masaAgi, yerlestir(0, -KALIN, 0), null, 2, true); koy(tahtaAgi, yerlestir(0, 0, 0), null, 1);
    for (const [x, z, b] of [[-2.1, -3.72, 1.35], [2.12, -3.7, 1.15], [-2.12, 3.66, 1.1], [2.1, 3.7, 1.35], [-1.72, 3.78, 0.8]]) koy(camAgi(), yerlestir(x, 0, z, x * 3 + z, b));
    koy(desteAgi(), yerlestir(1.72, 0, -2.4, -0.28, 1.05));
    const an = s.azalt() ? 4 : simdi / 1000, u = (an * 0.035) % 2, yon = u < 1 ? 1 : -1, vx = u < 1 ? -1.8 + u * 3.6 : 1.8 - (u - 1) * 3.6;
    koy(sehirAgi(), yerlestir(0, 0, 0)); koy(suAgi(), yerlestir(0, SU_Y, 0), null, 3, true);
    if (havaAd !== 'lodos') koy(vapurcukAgi(), yerlestir(vx, SU_Y - 0.008 + Math.sin(an * 1.7) * 0.004, yon > 0 ? 0 : 0.8, yon > 0 ? 0 : Math.PI, 1.7));
    for (let q = 0; q < 4; q++) { const a = an * (0.35 + q * 0.06) + q * 1.7, r = 0.7 + q * 0.22; koy(martiAgi(), yerlestir(Math.cos(a) * r - 0.3, 0.75 + q * 0.09 + Math.sin(an + q) * 0.05, Math.sin(a) * r * 0.7 + 0.1, -a, 1.3, 1.3 + Math.sin(an * 7 + q * 2) * 1.1)); }
    if (!s.azalt()) for (const q of KAR.slice(0, havaAd === 'kar' ? 46 : 14)) { const t = (q.f + an * 0.07 * q.h) % 1; koy(karAgi(), yerlestir(q.x + Math.sin(an * 0.8 + q.f * 9) * 0.16, 2.4 * (1 - t), q.z, 0, havaAd === 'kar' ? 1.35 : 1), null, 0, true); }
    isaretler.forEach((ad, no) => {
      if (!ad) return;
      const [x, z] = merkez(no), sal = Math.sin(an * 2.4 + no);
      if (ad === 'muhur') koy(muhurAgi(), yerlestir(x, 0, z + 0.12, 0, 1.15));
      if (ad === 'isik') koy(yildizAgi(), yerlestir(x + 0.33, 0.3 + sal * 0.03, z + 0.02, an * 1.6, 1));
      if (ad === 'festival') koy(balonAgi(), yerlestir(x + 0.33, 0.01, z + 0.06, sal * 0.25, 0.95));
    });
    kareler?.forEach((k, no) => {
      const [x, z] = merkez(no), e = evler[no];
      if (k.renk) koy(bayrakAgi(), yerlestir(x + 0.41, 0, z - 0.3, -0.25, 0.86), renkOku(k.renk));
      if (e.seviye) {
        const y = (1 - e.buyu) * 1.7, o = 0.6 + 0.4 * kis(e.buyu * 1.4);
        if (e.seviye === 3) koy(konakAgi(), yerlestir(x - 0.08, y, z - 0.32, 0, 1.02 * o, 0.8 * o));
        else for (let q = 0; q < e.seviye; q++) koy(evAgi(), yerlestir(x - 0.3 + q * 0.32, q === e.seviye - 1 ? y : 0, z - 0.32, 0, 1.18 * (q === e.seviye - 1 ? o : 1)));
      }
      if (secili.has(no)) koy(cerceveAgi(1.02, DERIN + 0.02), yerlestir(x, 0.004, z), null, 0, true);
    });
    taslar.forEach((t, i) => {
      if (t.gizli || t.tas === null || !tasHazir(t.tas)) return;
      if (i === sirada) koy(halkaAgi(), yerlestir(t.x, 0.004, t.z, 0, t.boy * (1.02 + (s.azalt() ? 0 : Math.sin(simdi / 260) * 0.06))), null, 0, true);
      koy(tasHazir(t.tas), yerlestir(t.x, t.y, t.z, t.aci, t.boy * (1 + (1 - t.ez) * 0.5), t.boy * t.ez * 1.14), t.renk);
    });
    for (const z of zarlar) { const M = z.R.slice(); for (let q = 0; q < 12; q++) M[q] *= z.boy; M[12] = z.x; M[13] = z.y; M[14] = z.z; koy(zarAgi(), M); }
    return l;
  }
  function boya(l, vp, g, isik, fb, w, h) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, golgeFb);
    gl.viewport(0, 0, GOLGE_BOY, GOLGE_BOY); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(golgeProg.o); gl.uniformMatrix4fv(golgeProg.u.uVP, false, isik);
    for (const o of l) if (!o.golgesiz && o.tur !== 2) { const k = agAl(o.ag); gl.uniformMatrix4fv(golgeProg.u.uM, false, o.M); gl.bindVertexArray(k.vao); gl.drawElements(gl.TRIANGLES, k.n, gl.UNSIGNED_INT, 0); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, w, h); gl.clearColor(0.025, 0.014, 0.01, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { u } = ana;
    gl.useProgram(ana.o);
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uL, false, isik); gl.uniform3fv(u.uKam, g); gl.uniform3fv(u.uIsik, ISIK); gl.uniform2f(u.uBoy, EN, BOY); gl.uniform1f(u.uParla, 0.35);
    gl.uniform1f(u.uAn, s.azalt() ? 4 : (performance.now() / 1000) % 600); gl.uniform1f(u.uDalga, havaAd === 'lodos' ? 1.5 : 0.55);
    gl.uniform1i(u.uDoku, 0); gl.uniform1i(u.uGolge, 1);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, golgeDoku); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, doku);
    for (const o of l) { const k = agAl(o.ag); gl.uniform1i(u.uTur, o.tur); gl.uniformMatrix4fv(u.uM, false, o.M); gl.uniform3fv(u.uTint, o.tint ?? [1, 1, 1]); gl.bindVertexArray(k.vao); gl.drawElements(gl.TRIANGLES, k.n, gl.UNSIGNED_INT, 0); }
    gl.bindVertexArray(null);
  }

  let istek = 0, bosZaman = 0;
  function iste() { if (!istek && !kapali && !kayip) istek = requestAnimationFrame(kare); }
  function kare(simdi) {
    istek = 0;
    if (kapali || kayip || !tuval.isConnected || !tuval.clientWidth) return;
    const dt = Math.min(0.05, (simdi - sonKare) / 1000 || 0.016);
    kosul = kosul.filter((k) => { const t = (performance.now() - k.bas) / k.sure; if (t < 0) return true; k.f(kis(t)); return t < 1; });
    if (hedef.yaw && performance.now() > donusZaman) hedef.yaw = 0;
    const hiz = 1 - Math.exp(-dt * 6), t = taslar[izlenen], az = s.azalt();
    kam.yaw = az ? hedef.yaw : ara(kam.yaw, hedef.yaw, hiz * 1.6); kam.takip = az ? 0 : ara(kam.takip, hedef.takip, hiz * 0.75);
    for (const a of ['k', 'ex', 'ez']) kam[a] = az ? hedef[a] : ara(kam[a], hedef[a], Math.min(1, hiz * 2.5));
    if (t) { kam.x = ara(kam.x, t.x, kam.takip < 0.05 ? 1 : hiz); kam.z = ara(kam.z, t.z, kam.takip < 0.05 ? 1 : hiz); }
    const surer = kosul.length || Math.abs(kam.yaw - hedef.yaw) > 0.002 || Math.abs(kam.takip - hedef.takip) > 0.003 || hedef.takip || hedef.yaw || Math.abs(kam.k - hedef.k) + Math.abs(kam.ex - hedef.ex) + Math.abs(kam.ez - hedef.ez) > 0.004;
    // Durağan anlarda yalnız sıradaki taşın halkası ve vitrin döner: pil için saniyede ~25 kare.
    if (!surer && simdi - bosZaman < 38) { iste(); return; }
    bosZaman = sonKare = simdi;
    if (dokuKirli) dokuYukle();
    if (vitrin) {
      if (!az) vitrinAci = 0.35 + Math.sin(simdi / 1500) * 0.75; else vitrinAci = 0.35;
      [VP, goz] = kamera(0.3, 0, 3.9 * Math.max(1, (0.86 * Y) / G), 0, 0, 0.5, 0.5);
      boya(liste(simdi), VP, goz, vitrinVP, null, G, Y);
    } else {
      const f = yumusat(kis(kam.takip));
      [VP, goz] = kamera(taban.pitch - 0.2 * f, kam.yaw, ara(taban.uzak / kam.k, taban.uzak * 0.5, f), ara(kam.ex, kam.x * 0.78, f), ara(taban.z + kam.ez, kam.z * 0.84, f));
      boya(liste(simdi), VP, goz, isikVP, null, G, Y);
      capalar();
    }
    if (surer || vitrin || (sirada >= 0 && !az)) iste();
  }
  let sonVP = '';
  function capalar() { // karelerin ekrandaki yeri: dokunma ve uçan para bunlara tutunur
    const anahtar = Array.from(VP, (q) => q.toFixed(3)).join();
    if (anahtar === sonVP) return;
    sonVP = anahtar;
    s.yerlesti(V.kareler.map((_, no) => {
      const [x, z] = merkez(no), l = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([a, b]) => ekrana(VP, x + a, 0, z + b * DERIN)), xs = l.map((q) => q[0]), ys = l.map((q) => q[1]);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    }), taslar.map((q) => ekrana(VP, q.x, q.y + 0.35, q.z)), ortaKutu);
  }

  function boyut() {
    const w = tuval.clientWidth, h = tuval.clientHeight, o = Math.min(2, devicePixelRatio || 1);
    if (!w || !h || kapali || (tuval.width === Math.round(w * o) && tuval.height === Math.round(h * o) && oran === o)) { iste(); return; }
    oran = o; G = tuval.width = Math.round(w * o); Y = tuval.height = Math.round(h * o);
    sonVP = '';
    tabanBul();
    istek && cancelAnimationFrame(istek);
    istek = 0;
    kare(performance.now()); // boyut değişince boş kare görünmesin
  }
  const gozcu = new ResizeObserver(boyut);
  gozcu.observe(tuval);
  const kayboldu = (o) => { o.preventDefault(); kayip = true; }, dondu = () => { kayip = false; istek = 0; kur(); iste(); };
  tuval.addEventListener('webglcontextlost', kayboldu);
  tuval.addEventListener('webglcontextrestored', dondu);
  const gorundu = () => { if (!document.hidden) iste(); };
  document.addEventListener('visibilitychange', gorundu);
  kur();

  const TAS_BOY = 1.06;
  const EL = { 1: [[0, -0.04]], 2: [[-0.23, 0.05], [0.23, 0.05]], 3: [[-0.29, 0.02], [0, 0.12], [0.29, 0.02]], 4: [[-0.23, -0.12], [0.23, -0.12], [-0.23, 0.17], [0.23, 0.17]], 6: [[-0.3, -0.12], [0, -0.12], [0.3, -0.12], [-0.3, 0.17], [0, 0.17], [0.3, 0.17]] };
  return {
    tuval, taslar,
    // Kare yazıları ve sahipleri: [{ yazi, renk|null, seviye }]
    kareleriVer(l) {
      if (!kareler) kareler = l.map((k) => ({ ...k, cizili: null }));
      else l.forEach((k, no) => { kareler[no].yazi = k.yazi; kareler[no].renk = k.renk; });
      l.forEach((k, no) => {
        const e = evler[no];
        if (k.seviye > e.seviye) { e.buyu = 0; canlandir(520, (t) => { e.buyu = t < 0.62 ? (t / 0.62) ** 2 : 1 - Math.abs(Math.sin(((t - 0.62) / 0.38) * Math.PI)) * 0.1 * (1 - t); }); }
        e.seviye = k.seviye;
      });
      isaretler = l.map((k) => k.isaret ?? null);
      yuzCiz();
    },
    hava(ad) { if (havaAd !== ad) { havaAd = ad; iste(); } },
    sec(l) { secili.clear(); l.forEach((q) => secili.add(q)); iste(); },
    siradaki(i) { sirada = i; iste(); },
    tasVer(i, tas) { if (taslar[i].tas === tas) return; taslar[i].tas = tas; if (tas !== null) tasIste(tas).then(iste); },
    // yer: Map(kare -> [oyuncu]); kayarak dizilir
    diz(yer, gizliler) {
      taslar.forEach((t, i) => { t.gizli = gizliler.includes(i); });
      for (const [no, l] of yer) {
        const [x, z] = merkez(no), duzen = EL[l.length === 5 ? 6 : l.length], boy = [0, TAS_BOY, 0.68, 0.56, 0.5, 0.46, 0.46][l.length];
        l.forEach((i, q) => {
          const t = taslar[i], hx = x + duzen[q][0], hz = z + duzen[q][1], ha = hx * -0.13, b = { x: t.x, z: t.z, aci: t.aci, boy: t.boy };
          if (Math.abs(b.x - hx) + Math.abs(b.z - hz) + Math.abs(b.boy - boy) + Math.abs(b.aci - ha) < 0.01) { t.y = 0; t.ez = 1; return; }
          const ani = ++t.sira || (t.sira = 1);
          canlandir(260, (k) => { if (t.sira !== ani) return; const e = yumusat(k); t.x = ara(b.x, hx, e); t.z = ara(b.z, hz, e); t.boy = ara(b.boy, boy, e); t.aci = ara(b.aci, ha, e); t.y = 0; t.ez = 1; });
        });
      }
    },
    // Tek adım: zıplayarak "no" karesine
    adim(i, no, ms) {
      const t = taslar[i], [hx, hz] = merkez(no), b = { x: t.x, z: t.z, aci: t.aci, boy: t.boy }, ani = t.sira = (t.sira || 0) + 1;
      let yon = Math.atan2(hx - b.x, hz - 0.04 - b.z);
      while (yon - b.aci > Math.PI) yon -= Math.PI * 2;
      while (yon - b.aci < -Math.PI) yon += Math.PI * 2;
      canlandir(ms, (k) => {
        if (t.sira !== ani) return;
        const u = kis((k - 0.1) / 0.78), e = yumusat(u);
        t.x = ara(b.x, hx, e); t.z = ara(b.z, hz - 0.04, e); t.y = 4 * u * (1 - u) * 0.42; t.boy = ara(b.boy, TAS_BOY, e); t.aci = ara(b.aci, yon, kis(k * 3));
        t.ez = k < 0.1 ? 1 - k * 1.8 : k > 0.88 ? 1 - Math.sin(((k - 0.88) / 0.12) * Math.PI) * 0.16 : 1 + Math.sin(u * Math.PI) * 0.08;
      });
    },
    izle(i) { if (i !== null) { izlenen = i; hedef.takip = 1; } else hedef.takip = 0; iste(); },
    zarAt(yuzler, ms) {
      zarlar.forEach((z, i) => {
        const yaw = (Math.random() - 0.5) * 1.1, bas = [i ? 4.4 : 3.6, 2.6, -1.9 - Math.random() * 0.8], ek = birim([Math.random() - 0.5, Math.random() * 0.4, Math.random() - 0.5]), hiz = 13 + Math.random() * 6;
        z.deger = yuzler[i]; z.son = carp(eksen([0, 1, 0], yaw), eksen(...TERS[yuzler[i]]));
        const yer = [z.yer[0] + (Math.random() - 0.5) * 0.2, z.yer[2] + (Math.random() - 0.5) * 0.2];
        canlandir(ms - 120, (t) => {
          const e = 1 - (1 - t) ** 2.2;
          z.x = ara(bas[0], yer[0], e); z.z = ara(bas[2], yer[1], e);
          z.R = t >= 1 ? z.son : carp(eksen(ek, (1 - e) * hiz), z.son);
          const kalk = (z.boy / 2) * (Math.abs(z.R[1]) + Math.abs(z.R[5]) + Math.abs(z.R[9]));
          z.y = kalk + bas[1] * Math.abs(Math.cos(t * Math.PI * 3.5)) * (1 - t) ** 2;
        }, i * 90);
      });
    },
    zarKoy(yuzler) { if (zarlar.some((z, i) => z.deger !== yuzler[i])) { zarlar.forEach((z, i) => zarYerles(z, yuzler[i], i ? -0.35 : 0.3)); iste(); } },
    // Beklemeden son hâle geç (dokunup atlama, biriken hamleler)
    atla() { const l = kosul; kosul = []; l.forEach((k) => k.f(1)); hedef.takip = 0; iste(); },
    cevir(dx) { hedef.yaw = Math.max(-0.75, Math.min(0.75, hedef.yaw - dx * 0.006)); donusZaman = performance.now() + 2600; iste(); },
    // İki parmakla yakınlaştırma ve kaydırma: oran çarpandır, dx/dy ekran pikseli.
    yakinlas(oran, dx = 0, dy = 0) {
      hedef.k = Math.max(1, Math.min(2.8, hedef.k * oran));
      const birim2 = (2 * taban.uzak * Math.tan(FOV / 2)) / (tuval.clientHeight || 1) / hedef.k, sinir = 1 - 1 / hedef.k;
      hedef.ex = Math.max(-1, Math.min(1, (hedef.ex - dx * birim2) / (EN / 2 * sinir || 1))) * (EN / 2) * sinir;
      hedef.ez = Math.max(-1, Math.min(1, (hedef.ez - (dy * birim2) / Math.sin(taban.pitch)) / (BOY / 2 * sinir || 1))) * (BOY / 2) * sinir;
      iste();
      return hedef.k;
    },
    tasaBak(i) { // yakınsa bütün tahtaya, uzaksa oyuncunun taşına
      if (hedef.k > 1.05) { Object.assign(hedef, { k: 1, ex: 0, ez: 0 }); iste(); return 1; }
      hedef.k = 2; hedef.ex = 0; hedef.ez = 0;
      Object.assign(hedef, { ex: taslar[i].x * 0.6, ez: taslar[i].z * 0.6 - taban.z });
      return this.yakinlas(1);
    },
    // Taş seçme ekranı
    vitrinAc(tas, renk) {
      const yeni = tas !== null && vitrin?.tas !== tas;
      vitrin = tas === null ? null : { tas, renk: renkOku(renk), y: 0 };
      if (yeni) { const v = vitrin; tasIste(tas).then(iste); canlandir(420, (t) => { v.y = Math.abs(Math.cos(t * Math.PI * 1.5)) * (1 - t) * 0.5; }); }
      sonVP = ''; iste();
    },
    // Taşın küçük resmi (kişi çubuğu ve seçim düğmeleri için), renk kaidesiyle
    kucukResim(tas, renk) {
      if (kayip || kapali || !tasHazir(tas)) return '';
      const B = 192;
      if (!kucukFb) {
        kucukFb = gl.createFramebuffer();
        const a = gl.createRenderbuffer(), d = gl.createRenderbuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, kucukFb);
        gl.bindRenderbuffer(gl.RENDERBUFFER, a); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, B, B); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, a);
        gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, B, B); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
      }
      const g = [Math.sin(0) * 3, 1.35, 3.75], vp = carp(perspektif(0.33, 1, 0.5, 20), bak(g, [0, 0.55, 0]));
      boya([{ ag: tasHazir(tas), M: yerlestir(0, 0, 0, TASLAR[tas].id === 'araba' || TASLAR[tas].id === 'vapur' || TASLAR[tas].id === 'caydanlik' ? 0.85 : 0.3), tint: renkOku(renk), tur: 0 }], vp, g, vitrinVP, kucukFb, B, B);
      const p = new Uint8ClampedArray(B * B * 4), t = document.createElement('canvas'), k = document.createElement('canvas');
      gl.readPixels(0, 0, B, B, gl.RGBA, gl.UNSIGNED_BYTE, p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      for (let q = 0; q < p.length; q += 4) if (p[q] < 45 && p[q + 1] < 34 && p[q + 2] < 30 && Math.abs(p[q] - p[0]) + Math.abs(p[q + 1] - p[1]) + Math.abs(p[q + 2] - p[2]) < 3) p[q + 3] = 0; // arka plan saydam
      t.width = t.height = B; k.width = k.height = B / 2;
      t.getContext('2d').putImageData(new ImageData(p, B, B), 0, 0);
      const y = k.getContext('2d'); y.imageSmoothingQuality = 'high'; y.translate(0, B / 2); y.scale(1, -1); y.drawImage(t, 0, 0, B / 2, B / 2);
      iste();
      return k.toDataURL();
    },
    tasYeri: (i) => { const k = tuval.getBoundingClientRect(), t = taslar[i], [x, y] = VP ? ekrana(VP, t.x, t.y + 0.35, t.z) : [k.width / 2, k.height / 2]; return [k.left + x, k.top + y]; },
    olcu: () => ({ taban: { ...taban }, G, Y, surer: kosul.length }),
    kapat() {
      if (kapali) return;
      kapali = true;
      cancelAnimationFrame(istek);
      gozcu.disconnect();
      document.removeEventListener('visibilitychange', gorundu);
      tuval.removeEventListener('webglcontextlost', kayboldu);
      gl.getExtension('WEBGL_lose_context')?.loseContext(); // telefon belleği hemen boşalsın
      tuval.remove();
    },
  };
}
