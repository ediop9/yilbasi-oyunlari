// Kargaşa Adası'nın 3B çizicisi: elle yazılmış, örneklemeli WebGL2 motoru. Kütüphane ve dış dosya yok.
// Fiziksel malzeme (metal, taş, kar, buz, kürk...), gölge, yerel ışıklar, HDR + parlama, gökyüzü ve deniz.
//   const S = ciziciKur(tuval)            WebGL2 yoksa null
//   S.basla({ goz, hedef, fov, hava, golge: { x, z, r }, sis: [yakın, uzak], kiyi: [a, b] })
//   S.koy(ag, x, y, z, { aci, egX, egZ, o, ox, oy, oz, renk: [r,g,b], par })   par: 0-1 kendi ışığı, -1 su, -3 lav
//   S.koyM(ag, m, s)      m: 12 sayılık satır düzeninde 3x4 dönüşüm
//   S.isik(x, y, z, r, [r,g,b])   yerel ışık (karede en çok 6)
//   S.bitir()             S.ekrana(x, y, z) -> [css px, css px, görünür mü]        S.resim(w, h, kare, ciz) -> 2B tuval
// Malzemeler kargasa-model.js içindeki MAL ile aynı sıradadır.
const NI = 6;
const ORTAK = `
uniform vec3 uGokA, uGokB, uGunes, uIsik; uniform float uZ; uniform sampler2D uGur;
vec3 gok(vec3 d) { float y = max(d.y, 0.); vec3 c = mix(uGokB, uGokA, pow(y, .55)); return mix(c, uGokB * .35, smoothstep(0., -.35, d.y)); }`;
const KOSE = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=7) in float aM;
layout(location=3) in vec4 i0; layout(location=4) in vec4 i1; layout(location=5) in vec4 i2; layout(location=6) in vec4 iT;
uniform mat4 uVP, uL; uniform float uZ;
out vec3 vP, vN, vC, vO, vK; out vec4 vL; flat out float vPar, vM;
void main() {
  vec4 q = vec4(aP, 1.); vec3 p = vec3(dot(i0, q), dot(i1, q), dot(i2, q));
  if (iT.w < -.5 && iT.w > -1.5) p.y += sin(p.x * .55 + uZ * 1.1) * .09 + sin(p.z * .7 - uZ * .9 + p.x * .3) * .09;
  vec3 s = vec3(dot(vec3(i0.x, i1.x, i2.x), vec3(i0.x, i1.x, i2.x)), dot(vec3(i0.y, i1.y, i2.y), vec3(i0.y, i1.y, i2.y)), dot(vec3(i0.z, i1.z, i2.z), vec3(i0.z, i1.z, i2.z)));
  vec3 n = aN / max(s, vec3(1e-6));
  vP = p; vN = vec3(dot(i0.xyz, n), dot(i1.xyz, n), dot(i2.xyz, n)); vK = aN;
  vC = aC.r < 0. ? iT.rgb * -aC.r : aC; vPar = iT.w; vM = aM; vO = aM > 19. ? p : aP * sqrt(s); vL = uL * vec4(p, 1.);
  gl_Position = uVP * vec4(p, 1.);
}`;
const PIKSEL = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 vP, vN, vC, vO, vK; in vec4 vL; flat in float vPar, vM;
${ORTAK}
uniform vec3 uKam, uUst, uAlt, uSis, uOrtu; uniform vec2 uSisYer, uKiyi; uniform sampler2DShadow uGolge; uniform vec4 uNk[${NI}]; uniform vec3 uNr[${NI}]; uniform float uDuz;
out vec4 cikti;
vec4 uc(vec3 p, vec3 n) { vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z + 1e-5; return texture(uGur, p.zy) * w.x + texture(uGur, p.xz) * w.y + texture(uGur, p.xy) * w.z; }
float golge(float nl) {
  vec3 q = vL.xyz / vL.w * .5 + .5;
  if (q.x < .01 || q.y < .01 || q.x > .99 || q.y > .99 || q.z > 1.) return 1.;
  vec2 s = 1.35 / vec2(textureSize(uGolge, 0)); q.z -= .0011 + .003 * (1. - nl);
  float t = texture(uGolge, q);
  t += texture(uGolge, vec3(q.xy + s * vec2(-.7, -.4), q.z)) + texture(uGolge, vec3(q.xy + s * vec2(.8, -.7), q.z)) + texture(uGolge, vec3(q.xy + s * vec2(-.5, .9), q.z)) + texture(uGolge, vec3(q.xy + s * vec2(.6, .6), q.z));
  return t * .2;
}
float ggx(float nh, float nv, float nl, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.) + 1., k = (a + 1.) * (a + 1.) * .125; return a2 / (3.1416 * d * d) * .25 / ((nv * (1. - k) + k) * (nl * (1. - k) + k)); }
vec3 ton(vec3 c) { return clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.); }
void main() {
  vec3 N = normalize(vN), V = normalize(uKam - vP), nO = normalize(vK), r = pow(max(vC, 0.), vec3(2.2)), ek = vec3(0.);
  float met = 0., pur = .85, kab = 0., h = 0., isi = max(vPar, 0.), sac = 0., uz = length(uKam - vP);
  int m = int(floor(vM + .01)); bool karli = fract(vM + .01) > .3;
  vec3 yz = cross(dFdx(vP), dFdy(vP)); if (dot(yz, V) < 0.) yz = -yz; if (dot(N, yz) < 0.) N = -N;                      // ince yüzeyler iki yandan da doğru aydınlanır
  if (vPar < -.5 && vPar > -1.5) {                                                       // deniz
    vec2 w = vP.xz * .06; vec4 a = texture(uGur, w + vec2(uZ * .006, uZ * .004)), b = texture(uGur, w * 2.7 - vec2(uZ * .011, -uZ * .007)), c = texture(uGur, w * 7. + uZ * .02);
    vec2 e = (a.rg - .5) * .22 + (b.rg - .5) * .34 + (c.rg - .5) * .3; N = normalize(vec3(e.x, 1., e.y));
    float f = .03 + .97 * pow(1. - max(dot(N, V), 0.), 5.), kopuk = 0.;
    if (uKiyi.x > 0.) { float d = length(vP.xz / uKiyi) - 1., g = sin(d * 26. - uZ * 1.2 + a.r * 9.) * .5 + .5; kopuk = smoothstep(.17, .0, d + (b.r - .5) * .16) * (.35 + .65 * g) * smoothstep(.3, .62, c.r * .5 + b.g * .5 + .12); r = mix(r, vec3(.12, .62, .6), smoothstep(.32, 0., d) * .75); }
    kopuk += smoothstep(.78, .95, a.r * .5 + b.r * .62) * smoothstep(.45, .75, c.r * .6 + c.g * .4) * .4;
    vec3 R = reflect(-V, N); R.y = abs(R.y);
    vec3 H = normalize(uIsik + V); float s = pow(max(dot(N, H), 0.), 240.) * 5.;
    vec3 c2 = r * (uUst * .55 + uGunes * .16) + gok(R) * f * 1.25 + uGunes * s; c2 = mix(c2, (uUst + uGunes * .5) * .75, clamp(kopuk, 0., 1.));
    c2 = mix(c2, uSis, smoothstep(uSisYer.x, uSisYer.y, uz)); cikti = vec4(uDuz > .5 ? pow(ton(c2), vec3(.4545)) : c2, 1.); return;
  }
  if (vPar < -2.5) {                                                                     // lav
    vec2 w = vP.xz * .07; float a = texture(uGur, w + uZ * .003).r, b = texture(uGur, w * 2.6 - uZ * .005).g, k = smoothstep(.44, .68, a * .55 + b * .45);
    vec3 c2 = mix(vec3(.02, .008, .008) * (.6 + b), mix(vec3(.95, .07, .005), vec3(2.3, .62, .06), smoothstep(.6, 1., k * b * 1.5)), k); c2 = mix(c2, uSis, smoothstep(uSisYer.x, uSisYer.y, uz)); cikti = vec4(uDuz > .5 ? pow(ton(c2), vec3(.4545)) : c2, 1.); return;
  }
  vec4 k = uc(vO * (m >= 20 ? .16 : .55), nO), i = uc(vO * (m >= 20 ? .9 : 2.6), nO);
  if (m == 0) { r *= .62 + .7 * k.r; pur = .93; h = i.r * .3 + k.r * .7; kab = .45; sac = .25; }                                   // kumaş
  else if (m == 1) { met = 1.; float kir = smoothstep(.45, .75, k.r * .6 + i.g * .5); r = mix(r * 1.1, r * vec3(.32, .25, .2), kir * .7); pur = .27 + .22 * i.r + kir * .3; h = i.r * .5 + kir * .5; kab = .35; }  // çelik
  else if (m == 2) { float c = smoothstep(.0, .12, abs(k.g - .5)); r *= (.5 + .75 * k.r) * (.55 + .45 * c) * (.8 + .4 * i.r); pur = .88; h = k.r + i.r * .7 + c * .5; kab = 1.1; } // taş
  else if (m == 3) { vec4 q = uc(vO * vec3(3.4, .35, 3.4), nO); r *= .45 + .95 * q.r; pur = .78; h = q.r * 1.2; kab = .8; }      // ahşap
  else if (m == 4) { r *= .9 + .16 * k.r; pur = .8; h = k.r * .8 + i.r * .3; kab = .6; sac = .35; ek += step(.985, texture(uGur, vP.xz * 2.3 + V.xz * .4).b) * uGunes * .5; } // kar
  else if (m == 5) { r *= .5 + .85 * i.r; pur = .5 + .2 * k.r; h = i.r * .8 + k.r * .4; kab = .45; }                                   // deri
  else if (m == 6) { met = 1.; float kir = smoothstep(.5, .8, i.g * .7 + k.r * .4); r = mix(r, r * .35, kir * .7); pur = .2 + .2 * i.r + kir * .25; h = i.r; kab = .22; } // altın
  else if (m == 7) { pur = .1 + .25 * k.r; float c = smoothstep(.07, .0, abs(k.g - .5)); r = mix(r * (.6 + .6 * k.r), vec3(.85, .95, 1.), c * .5); h = k.r + c * .6; kab = .5; ek += r * uUst * .35 * pow(1. - max(dot(N, V), 0.), 1.5); sac = .5; } // buz
  else if (m == 8) { vec4 q = uc(vO * vec3(5., 1.1, 5.), nO); r *= .3 + 1.35 * q.r * (.65 + .5 * i.r); pur = 1.; h = q.r * 1.6 + i.r * .5; kab = 1.1; sac = .8; } // kürk
  else if (m == 9) isi = max(isi, .92);                                                                                             // ışıma
  else if (m == 10) { r *= .85 + .25 * k.r; pur = .47 + .12 * i.r; h = i.r * .4; kab = .25; ek += r * vec3(.16, .04, .02) * uUst; sac = .2; }  // ten
  else if (m == 11) { r *= .93 + .12 * k.r; pur = .34 + .1 * k.r; h = k.r; kab = .1; sac = .15; }                                  // boya
  else if (m == 12) { r *= .8 + .4 * k.r; pur = .82; h = k.r; kab = .2; sac = 1.5; ek += r * uGunes * .06; }                           // yaprak
  else if (m == 22) {                                                                                                              // tropik ada: kumsal + çimen
    vec3 kum = vec3(.7, .54, .34) * (.86 + .2 * k.r) * (.94 + .1 * i.r), cim = mix(vec3(.12, .26, .065), vec3(.25, .38, .11), k.r) * (.78 + .4 * i.r); float c = smoothstep(.35, .65, r.b + (i.r - .5) * .35);
    float isl = smoothstep(-.2, -.5, vP.y); kum = mix(kum, kum * vec3(.55, .56, .6), isl);
    r = mix(kum, cim, c) * (.4 + .6 * r.r); pur = mix(.9, .82, c) - isl * .45; h = k.r * .5 + i.r * (.2 + .5 * c); kab = .8; sac = .25;
  }
  else if (m >= 20) {                                                                                                               // arazi: 20 kar, 21 volkan
    vec4 y = uc(vO * .045, nO); float dik = N.y + (k.r - .5) * .34 + (i.r - .5) * .16, c = smoothstep(.0, .1, abs(k.g - .5));
    vec3 kaya = (m == 20 ? vec3(.105, .115, .135) : vec3(.05, .038, .038)) * (.45 + 1.1 * k.r) * (.5 + .5 * c) * (.75 + .5 * i.r); float ka = smoothstep(.8, .92, dik) * r.g;
    vec3 ust = m == 20 ? vec3(.72, .79, .9) * (.86 + .22 * y.r) : vec3(.1, .085, .083) * (.6 + .8 * i.r);
    if (m == 21) { float kor = smoothstep(.045, .0, abs(k.g - .5)) * smoothstep(.45, .7, y.r); ek += vec3(2.6, .5, .05) * kor * (.7 + .3 * sin(uZ * 1.5 + vP.x)); }
    float kum = smoothstep(-.02, -.3, vP.y + (k.r - .5) * .25); ust = mix(ust, m == 20 ? vec3(.2, .24, .28) : vec3(.03), kum); r = mix(kaya, ust, ka) * (.45 + .55 * r.r);
    pur = mix(.85, m == 20 ? .72 : .95, ka) - kum * .4; h = mix(k.r * 1.5 + c * .6 + i.r * .8, k.r * .5 + i.r * .25, ka); kab = 1.4; sac = m == 20 ? ka * .3 : 0.;
    if (m == 20) ek += step(.982, texture(uGur, vP.xz * 1.7 + V.xz * .3).b) * ka * uGunes * .5;
  }
  if (karli) { float ka = smoothstep(.42, .75, N.y + (k.r - .5) * .6 + (i.r - .5) * .3); r = mix(r, uOrtu, ka); pur = mix(pur, .8, ka); met *= 1. - ka; }
  // Kabartma: yükseklik gürültüsünün ekran türevinden
  if (kab > 0.) { vec3 dx = dFdx(vP), dy = dFdy(vP), a = cross(dy, N), b = cross(N, dx); float det = dot(dx, a), g = kab * .035 * smoothstep(26., 6., uz); vec3 e = sign(det) * (dFdx(h) * a + dFdy(h) * b); N = normalize(abs(det) * N - e * g); }
  pur = clamp(pur, .06, 1.);
  float nl = max(dot(N, uIsik), 0.), nv = max(dot(N, V), .02), g = nl > 0. ? golge(nl) : 0.; vec3 H = normalize(uIsik + V), F0 = mix(vec3(.04), r, met), dif = r * (1. - met);
  vec3 F = F0 + (1. - F0) * pow(1. - max(dot(H, V), 0.), 5.);
  vec3 c = (dif + F * ggx(max(dot(N, H), 0.), nv, nl, pur * pur) * 3.) * uGunes * nl * g;
  c += dif * uGunes * sac * max(0., .5 + .5 * dot(N, uIsik) - nl) * (.35 + .65 * g) * .5;                                          // ışığın içine sızması
  vec3 ort = mix(uAlt, uUst, N.y * .5 + .5), Fa = F0 + (max(vec3(1. - pur), F0) - F0) * pow(1. - nv, 5.);
  c += dif * ort + mix(gok(reflect(-V, N)), ort, pur * pur) * Fa * 1.15;
  for (int q = 0; q < ${NI}; q++) {
    if (uNk[q].w <= 0.) break;
    vec3 L = uNk[q].xyz - vP; float u = length(L), z = max(0., 1. - u / uNk[q].w); if (z <= 0.) continue; L /= u; z *= z;
    float l = max(dot(N, L) * .85 + .15, 0.); vec3 B = normalize(L + V); c += uNr[q] * z * l * (dif + F0 * ggx(max(dot(N, B), 0.), nv, max(l, .05), max(pur * pur, .05)) * 2.);
  }
  c += ek; c = mix(c, r * (1.2 + isi * 3.2), isi);
  c = mix(c, uSis, smoothstep(uSisYer.x, uSisYer.y, uz));
  cikti = vec4(uDuz > .5 ? pow(ton(c), vec3(.4545)) : min(c, vec3(24.)), 1.);
}`;
const G_KOSE = `#version 300 es
layout(location=0) in vec3 aP; layout(location=3) in vec4 i0; layout(location=4) in vec4 i1; layout(location=5) in vec4 i2; uniform mat4 uL;
void main() { vec4 q = vec4(aP, 1.); gl_Position = uL * vec4(dot(i0, q), dot(i1, q), dot(i2, q), 1.); }`;
const G_PIKSEL = `#version 300 es
precision mediump float; void main() {}`;
const TAM_KOSE = `#version 300 es
out vec2 vU; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vU = p * .5 + .5; gl_Position = vec4(p, .99999, 1.); }`;
const GOK_PIKSEL = `#version 300 es
precision highp float; in vec2 vU; ${ORTAK}
uniform vec3 uX, uY, uB, uSis; uniform vec2 uTan; uniform float uYildiz, uDuz; out vec4 cikti;
void main() {
  vec2 p = vU * 2. - 1.; vec3 d = normalize(uX * p.x * uTan.x + uY * p.y * uTan.y - uB); vec3 c = gok(d); float az = atan(d.x, -d.z), y = d.y;
  if (y > 0.) {
    vec2 w = d.xz / (y + .22); float b1 = texture(uGur, w * .09 + uZ * .0012).r, b2 = texture(uGur, w * .23 - uZ * .002).r, bulut = smoothstep(.46, .82, b1 * .65 + b2 * .42) * smoothstep(0., .22, y);
    vec4 s = texture(uGur, vec2(az * 1.9, y * 3.7)); c += uYildiz * smoothstep(.965, 1., s.b) * (1. - bulut) * 1.6 * (.6 + .4 * sin(uZ * 2. + az * 90.));
    float ay = dot(d, normalize(vec3(-.42, .34, -1.))); c += uGunes * (smoothstep(.9982, .9986, ay) * 2.6 + pow(max(ay, 0.), 90.) * .3 + pow(max(ay, 0.), 9.) * .1);
    c = mix(c, uGokB * 1.15 + uGunes * .07 * pow(max(ay, 0.), 4.), bulut * .75);
    float ku = texture(uGur, vec2(az * .16 + uZ * .004, .3)).r, per = exp(-pow((y - .28 - ku * .2) * 7., 2.)) * smoothstep(.35, .7, texture(uGur, vec2(az * .9 + uZ * .012, y * .12)).r); c += uYildiz * per * vec3(.08, .75, .42);
  }
  float dag = texture(uGur, vec2(az * .21, .61)).r * .2 + texture(uGur, vec2(az * .83, .27)).r * .06 - .045; c = mix(c, uSis, (1. - smoothstep(dag - .09, dag + .03, y)) * .8);
  if (y < 0.) c = uSis;
  cikti = vec4(uDuz > .5 ? pow(clamp(c, 0., 1.), vec3(.4545)) : c, 1.);
}`;
const PAR_PIKSEL = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uD; uniform vec2 uA; uniform float uEsik; out vec4 cikti;
void main() {
  vec3 c = vec3(0.);
  if (uEsik > 0.) { for (int i = 0; i < 4; i++) { vec3 q = texture(uD, vU + uA * vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.)).rgb; float l = max(q.r, max(q.g, q.b)); c += q * max(l - uEsik, 0.) / (l + .001) * .25; } }
  else { c = texture(uD, vU).rgb * .227; vec2 o = uA * 1.385, z = uA * 3.23; c += (texture(uD, vU + o).rgb + texture(uD, vU - o).rgb) * .316 + (texture(uD, vU + z).rgb + texture(uD, vU - z).rgb) * .0703; }
  cikti = vec4(min(c, vec3(12.)), 1.);
}`;
const SON_PIKSEL = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uD, uP1, uP2; uniform float uZ, uPoz; uniform vec3 uTon; out vec4 cikti;
void main() {
  vec3 c = texture(uD, vU).rgb + texture(uP1, vU).rgb * .5 + texture(uP2, vU).rgb * .6; c *= uPoz * uTon;
  c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.); float l = dot(c, vec3(.3, .6, .1)); c = mix(vec3(l), c, 1.1); c = mix(c, c * c * (3. - 2. * c), .28);
  vec2 q = vU - .5; c *= 1. - dot(q, q) * .62; c = pow(max(c, 0.), vec3(.4545)); c += (fract(sin(dot(gl_FragCoord.xy + uZ, vec2(12.99, 78.23))) * 43758.5) - .5) * .014;
  cikti = vec4(c, 1.);
}`;

const carp = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const birim = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const bak = (g, h, y0 = [0, 1, 0]) => { const z = birim([g[0] - h[0], g[1] - h[1], g[2] - h[2]]), x = birim(capraz(y0, z)), y = capraz(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -nokta(x, g), -nokta(y, g), -nokta(z, g), 1]); };
const perspektif = (fov, oran, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / oran, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const orto = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);

// Karo gibi döşenen gürültü: R bulutsu, G damarlı (0,5 çizgisi çatlak), B ince tane
export function gurultu(N = 256) {
  let t = 7; const r = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const kat = (hucre) => { const g = Float32Array.from({ length: hucre * hucre }, r), o = new Float32Array(N * N), s = hucre / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = x * s, b = y * s, i = Math.floor(a), j = Math.floor(b); let u = a - i, v = b - j; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); const i1 = (i + 1) % hucre, j1 = (j + 1) % hucre; o[y * N + x] = (g[j * hucre + i] * (1 - u) + g[j * hucre + i1] * u) * (1 - v) + (g[j1 * hucre + i] * (1 - u) + g[j1 * hucre + i1] * u) * v; } return o; };
  const topla = (l) => { const o = new Float32Array(N * N); let agirlik = 0; l.forEach(([h, w]) => { const k = kat(h); agirlik += w; for (let i = 0; i < o.length; i++) o[i] += k[i] * w; }); let a = 9, b = -9; for (const x of o) { a = Math.min(a, x); b = Math.max(b, x); } return o.map((x) => (x - a) / (b - a)); };
  const A = topla([[4, 1], [8, 0.6], [16, 0.38], [32, 0.24], [64, 0.15], [128, 0.09]]), B = topla([[5, 1], [11, 0.45], [23, 0.2], [47, 0.1]]), d = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { d[i * 4] = A[i] * 255; d[i * 4 + 1] = B[i] * 255; d[i * 4 + 2] = r() * 255; d[i * 4 + 3] = 255; }
  return d;
}

export const HAVA = {
  ada: { ust: [0.23, 0.31, 0.46], alt: [0.17, 0.15, 0.1], gunes: [1.75, 1.5, 1.12], sis: [0.27, 0.46, 0.6], gokA: [0.02, 0.14, 0.42], gokB: [0.26, 0.47, 0.64], yildiz: 0, ton: [1.02, 1, 0.98], poz: 0.88, esik: 1.7 },
  gunbatimi: { ust: [0.25, 0.22, 0.38], alt: [0.18, 0.11, 0.09], gunes: [1.95, 1.08, 0.55], sis: [0.5, 0.25, 0.22], gokA: [0.07, 0.07, 0.26], gokB: [0.62, 0.27, 0.17], yildiz: 0.12, ton: [1.03, 0.99, 0.98], poz: 0.92, esik: 1.6 },
  kar: { ust: [0.3, 0.4, 0.66], alt: [0.13, 0.15, 0.22], gunes: [2.35, 2.05, 1.75], sis: [0.1, 0.155, 0.27], gokA: [0.012, 0.025, 0.075], gokB: [0.17, 0.25, 0.42], yildiz: 0.9, ton: [1, 1.01, 1.05], poz: 0.92 },
  lav: { ust: [0.27, 0.2, 0.27], alt: [0.3, 0.09, 0.035], gunes: [2.5, 1.45, 0.85], sis: [0.13, 0.045, 0.03], gokA: [0.022, 0.012, 0.03], gokB: [0.42, 0.13, 0.055], yildiz: 0.25, ton: [1.05, 0.99, 0.94], poz: 0.95, ortu: [0.085, 0.07, 0.068] },
  gunduz: { ust: [0.42, 0.54, 0.78], alt: [0.2, 0.2, 0.22], gunes: [3.3, 2.8, 2.15], sis: [0.42, 0.53, 0.68], gokA: [0.09, 0.2, 0.46], gokB: [0.6, 0.68, 0.78], yildiz: 0, ton: [1.02, 1, 0.98], poz: 0.8 },
  zindan: { ust: [0.13, 0.15, 0.22], alt: [0.07, 0.06, 0.06], gunes: [1.35, 1.25, 1.3], sis: [0.02, 0.025, 0.045], gokA: [0.008, 0.012, 0.03], gokB: [0.05, 0.065, 0.12], yildiz: 0.4, ton: [1.03, 1, 0.98], poz: 1.15 },
};
const ISIK = birim([-0.55, 0.78, 0.4]), GOLGE_BOY = 1536, ADET = 16;

export function ciziciKur(tuval) {
  const gl = tuval.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  let P, golgeDoku, golgeFb, gurDoku, H = null, hdr = false, aglar = new Map(), kayip = false, kapali = false, VP = null, L = null, kare = null, G = 1, Y = 1, kalite = 1, agir = 0, sonKare = 0, isiklar = [], sabit = null, duzlem = [], golgeSeyrek = false, golgeSira = 0, golgeL = null;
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
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(o, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(o, a); }
    return { o, u };
  }
  const ayarla = (l) => { for (const [a, b] of l) gl.texParameteri(gl.TEXTURE_2D, a, b); };
  function kur() {
    P = { ana: program(KOSE, PIKSEL), golge: program(G_KOSE, G_PIKSEL), gok: program(TAM_KOSE, GOK_PIKSEL), par: program(TAM_KOSE, PAR_PIKSEL), son: program(TAM_KOSE, SON_PIKSEL) };
    aglar = new Map(); H = null;
    hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    golgeDoku = gl.createTexture(); golgeFb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, golgeDoku); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, GOLGE_BOY, GOLGE_BOY);
    ayarla([[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, golgeFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, golgeDoku, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gurDoku = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, gurDoku);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, gurultu()); gl.generateMipmap(gl.TEXTURE_2D);
    ayarla([[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]);
    gl.enable(gl.DEPTH_TEST);
  }
  // HDR hedefleri: çok örnekli ana görüntü + iki kademeli parlama
  function hedefler() {
    if (H && H.G === G && H.Y === Y) return true;
    if (H) { for (const t of H.doku) gl.deleteTexture(t); for (const f of H.fb) gl.deleteFramebuffer(f); for (const r of H.rb) gl.deleteRenderbuffer(r); }
    H = { G, Y, doku: [], fb: [], rb: [] };
    const doku = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h); ayarla([[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); H.doku.push(t); H.fb.push(f); return { t, f, w, h }; };
    const orn = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)?.[0] ?? 0), f = gl.createFramebuffer(); H.fb.push(f); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    for (const [bic, ek] of [[gl.RGBA16F, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { const r = gl.createRenderbuffer(); H.rb.push(r); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, orn, bic, G, Y); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, ek, gl.RENDERBUFFER, r); }
    const tamam = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    H.ana = f; H.c = doku(G, Y);
    const b = (k) => [Math.max(1, Math.round(G / k)), Math.max(1, Math.round(Y / k))]; H.a1 = doku(...b(4)); H.b1 = doku(...b(4)); H.a2 = doku(...b(14)); H.b2 = doku(...b(14));
    if (!tamam || gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) hdr = false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return hdr;
  }
  function agAl(ag) {
    let k = aglar.get(ag);
    if (k) return k;
    const vao = gl.createVertexArray(), v = gl.createBuffer(), i = gl.createBuffer(), ornek = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, ag.v, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 3, 24], [7, 1, 36]].forEach(([yer, n, kay]) => { gl.enableVertexAttribArray(yer); gl.vertexAttribPointer(yer, n, gl.FLOAT, false, 40, kay); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ag.i, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, ornek);
    [3, 4, 5, 6].forEach((yer, q) => { gl.enableVertexAttribArray(yer); gl.vertexAttribPointer(yer, 4, gl.FLOAT, false, 64, q * 16); gl.vertexAttribDivisor(yer, 1); });
    gl.bindVertexArray(null);
    const en = [1e9, 1e9, 1e9], enc = [-1e9, -1e9, -1e9]; // sınır küresi: ekran dışındakini elemek için
    for (let q = 0; q < ag.v.length; q += 10) for (let j = 0; j < 3; j++) { const d = ag.v[q + j]; if (d < en[j]) en[j] = d; if (d > enc[j]) enc[j] = d; }
    aglar.set(ag, k = { vao, ornek, n: ag.i.length, veri: new Float32Array(ADET * 16), adet: 0, golgeli: 0, orta: en.map((d, j) => (d + enc[j]) / 2), yaricap: Math.hypot(...en.map((d, j) => enc[j] - d)) / 2 });
    return k;
  }
  function boyut() {
    if (sabit) { G = sabit[0]; Y = sabit[1]; } else {
      const w = tuval.clientWidth, h = tuval.clientHeight, o = Math.min(2, devicePixelRatio || 1) * kalite;
      if (!w || !h) return false;
      G = Math.round(w * o); Y = Math.round(h * o);
    }
    if (G !== tuval.width || Y !== tuval.height) { tuval.width = G; tuval.height = Y; }
    return true;
  }
  const doku = (n, t, u) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
  const kayboldu = (o) => { o.preventDefault(); kayip = true; }, dondu = () => { kayip = false; kur(); };
  tuval.addEventListener('webglcontextlost', kayboldu);
  tuval.addEventListener('webglcontextrestored', dondu);
  try { kur(); } catch (h) { console.error(h); return null; }

  function yer(k, s) { // örnek dizisinde yer açar
    if ((k.adet + 1) * 16 > k.veri.length) { const v = new Float32Array(k.veri.length * 2); v.set(k.veri); k.veri = v; }
    const d = k.veri, i = k.adet++ * 16, r = s.renk;
    d[i + 12] = r ? r[0] : 1; d[i + 13] = r ? r[1] : 1; d[i + 14] = r ? r[2] : 1; d[i + 15] = s.par || 0;
    return i;
  }
  // Görünmeyen örnek atılır; gölgesi görülebilecekler dizinin başında toplanır, gölge geçişi yalnız onları çizer.
  function ele(k, i, par) {
    const d = k.veri, [a, b, c] = k.orta, x = d[i] * a + d[i + 1] * b + d[i + 2] * c + d[i + 3], y = d[i + 4] * a + d[i + 5] * b + d[i + 6] * c + d[i + 7], z = d[i + 8] * a + d[i + 9] * b + d[i + 10] * c + d[i + 11];
    const r = k.yaricap * Math.sqrt(Math.max(d[i] ** 2 + d[i + 4] ** 2 + d[i + 8] ** 2, d[i + 1] ** 2 + d[i + 5] ** 2 + d[i + 9] ** 2, d[i + 2] ** 2 + d[i + 6] ** 2 + d[i + 10] ** 2));
    let uzak = 0;
    for (const p of duzlem) uzak = Math.max(uzak, -(p[0] * x + p[1] * y + p[2] * z + p[3]) - r);
    const pay = 1 + r / (kare.golge?.r ?? 8), golgeli = par >= 0 && Math.abs(L[0] * x + L[4] * y + L[8] * z + L[12]) < pay && Math.abs(L[1] * x + L[5] * y + L[9] * z + L[13]) < pay;
    if (uzak > (golgeli ? 3 : 0)) { k.adet--; return; }
    if (!golgeli) return;
    const j = k.golgeli++ * 16;
    if (j !== i) for (let q = 0; q < 16; q++) { const t = d[j + q]; d[j + q] = d[i + q]; d[i + q] = t; }
  }
  const S = {
    get oran() { return sabit ? sabit[0] / sabit[1] : tuval.clientWidth / (tuval.clientHeight || 1); },
    basla(k) {
      kare = null; isiklar = [];
      if (kapali || kayip || !(sabit || tuval.isConnected) || !boyut()) return false;
      kare = k;
      for (const a of aglar.values()) a.adet = a.golgeli = 0;
      VP = carp(perspektif(k.fov ?? 0.8, G / Y, 0.3, 120), bak(k.goz, k.hedef));
      duzlem = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1]].map(([m, isr]) => { const p = [0, 1, 2, 3].map((q) => VP[3 + q * 4] + isr * VP[m + q * 4]), u = Math.hypot(p[0], p[1], p[2]); return p.map((q) => q / u); });
      const { x = 0, z = 0, r = 8 } = k.golge ?? {};
      L = carp(orto(r, 1, 60), bak([x + ISIK[0] * 28, ISIK[1] * 28, z + ISIK[2] * 28], [x, 0, z], [0, 0, -1]));
      return true;
    },
    isik(x, y, z, r, renk) { if (kare) isiklar.push([x, y, z, r, renk]); },
    koyM(ag, m, s = {}) { if (!kare || !ag) return; const k = agAl(ag), i = yer(k, s); k.veri.set(m, i); ele(k, i, s.par || 0); },
    koy(ag, x, y, z, s = {}) {
      if (!kare || !ag) return;
      const k = agAl(ag), i = yer(k, s), d = k.veri, o = s.o ?? 1, a = o * (s.ox ?? 1), b = o * (s.oy ?? 1), c = o * (s.oz ?? 1);
      const cy = Math.cos(s.aci || 0), sy = Math.sin(s.aci || 0), cx = Math.cos(s.egX || 0), sx = Math.sin(s.egX || 0), cz = Math.cos(s.egZ || 0), sz = Math.sin(s.egZ || 0);
      d[i] = (cy * cz + sy * sx * sz) * a; d[i + 1] = (-cy * sz + sy * sx * cz) * b; d[i + 2] = sy * cx * c; d[i + 3] = x;
      d[i + 4] = cx * sz * a; d[i + 5] = cx * cz * b; d[i + 6] = -sx * c; d[i + 7] = y;
      d[i + 8] = (-sy * cz + cy * sx * sz) * a; d[i + 9] = (sy * sz + cy * sx * cz) * b; d[i + 10] = cy * cx * c; d[i + 11] = z;
      ele(k, i, s.par || 0);
    },
    bitir() {
      if (!kare) return;
      const an = performance.now(), dt = an - sonKare, z = (an / 1000) % 1000, h = kare.hava ?? HAVA.kar;
      if (!sabit) {
        sonKare = an;
        // Telefon yetişemiyorsa çözünürlük bir kademe iner; bir daha yükselmez ki gidip gelmesin.
        if (dt > 27 && dt < 200) agir++; else agir = Math.max(0, agir - 1);
        if (agir > 70 && kalite > 0.5 && (kalite - 0.12) * Math.min(2, devicePixelRatio || 1) >= 0.86) { kalite -= 0.12; agir = 0; }
        else if (agir > 140) golgeSeyrek = true; // hâlâ yavaşsa gölgeler iki karede bir yenilenir
      }
      const l = [...aglar.values()].filter((k) => k.adet), hd = hdr && hedefler();
      const dok = (p) => { gl.useProgram(p.o); return p.u; }, ucgen = () => gl.drawArrays(gl.TRIANGLES, 0, 3), ciz = (ad) => { for (const k of l) if (k[ad]) { gl.bindVertexArray(k.vao); gl.drawElementsInstanced(gl.TRIANGLES, k.n, gl.UNSIGNED_INT, 0, k[ad]); } gl.bindVertexArray(null); };
      for (const k of l) { gl.bindBuffer(gl.ARRAY_BUFFER, k.ornek); gl.bufferData(gl.ARRAY_BUFFER, k.veri.subarray(0, k.adet * 16), gl.DYNAMIC_DRAW); }
      let u;
      if (sabit || !golgeSeyrek || !golgeL || golgeSira++ % 2 === 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, golgeFb); gl.viewport(0, 0, GOLGE_BOY, GOLGE_BOY); gl.clear(gl.DEPTH_BUFFER_BIT);
        u = dok(P.golge); gl.uniformMatrix4fv(u.uL, false, golgeL = L); ciz('golgeli');
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, hd ? H.ana : null); gl.viewport(0, 0, G, Y); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const ortak = (u2) => { gl.uniform3fv(u2.uGokA, h.gokA); gl.uniform3fv(u2.uGokB, h.gokB); gl.uniform3fv(u2.uGunes, h.gunes); gl.uniform1f(u2.uZ, z); gl.uniform3fv(u2.uSis, h.sis); gl.uniform1f(u2.uDuz, hd ? 0 : 1); };
      u = dok(P.ana); ortak(u);
      gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uL, false, golgeL); gl.uniform3fv(u.uKam, kare.goz); gl.uniform3fv(u.uIsik, ISIK); gl.uniform3fv(u.uUst, h.ust); gl.uniform3fv(u.uAlt, h.alt); gl.uniform3fv(u.uOrtu, h.ortu ?? [0.74, 0.8, 0.9]);
      gl.uniform2fv(u.uSisYer, kare.sis ?? [22, 60]); gl.uniform2fv(u.uKiyi, kare.kiyi ?? [0, 0]);
      const [hx, hy, hz] = kare.hedef, nk = new Float32Array(NI * 4), nr = new Float32Array(NI * 3);
      isiklar.sort((a, b) => Math.hypot(a[0] - hx, a[1] - hy, a[2] - hz) - a[3] - Math.hypot(b[0] - hx, b[1] - hy, b[2] - hz) + b[3]).slice(0, NI).forEach((k, i) => { nk.set(k.slice(0, 4), i * 4); nr.set(k[4], i * 3); });
      gl.uniform4fv(u.uNk, nk); gl.uniform3fv(u.uNr, nr);
      doku(0, golgeDoku, u.uGolge); doku(1, gurDoku, u.uGur); ciz('adet');
      gl.depthFunc(gl.LEQUAL);
      const f = kare.goz.map((x, i) => x - kare.hedef[i]), bz = birim(f), bx = birim(capraz([0, 1, 0], bz)), by = capraz(bz, bx), tan = Math.tan((kare.fov ?? 0.8) / 2);
      u = dok(P.gok); ortak(u); gl.uniform3fv(u.uX, bx); gl.uniform3fv(u.uY, by); gl.uniform3fv(u.uB, bz); gl.uniform2f(u.uTan, (tan * G) / Y, tan); gl.uniform1f(u.uYildiz, h.yildiz); doku(1, gurDoku, u.uGur); ucgen();
      gl.depthFunc(gl.LESS);
      if (!hd) return;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, H.ana); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, H.c.f); gl.blitFramebuffer(0, 0, G, Y, 0, 0, G, Y, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      gl.disable(gl.DEPTH_TEST);
      u = dok(P.par);
      const gecir = (kay, hed, ax, ay, esik) => { gl.bindFramebuffer(gl.FRAMEBUFFER, hed.f); gl.viewport(0, 0, hed.w, hed.h); gl.uniform2f(u.uA, ax, ay); gl.uniform1f(u.uEsik, esik); doku(0, kay.t, u.uD); ucgen(); };
      gecir(H.c, H.a1, 1.2 / G, 1.2 / Y, h.esik ?? 1.15); gecir(H.a1, H.b1, 1 / H.a1.w, 0, 0); gecir(H.b1, H.a1, 0, 1 / H.a1.h, 0);
      gecir(H.a1, H.a2, 1 / H.a1.w, 1 / H.a1.h, 0.0001); gecir(H.a2, H.b2, 1 / H.a2.w, 0, 0); gecir(H.b2, H.a2, 0, 1 / H.a2.h, 0); gecir(H.a2, H.b2, 1.6 / H.a2.w, 0, 0); gecir(H.b2, H.a2, 0, 1.6 / H.a2.h, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G, Y);
      u = dok(P.son); doku(0, H.c.t, u.uD); doku(1, H.a1.t, u.uP1); doku(2, H.a2.t, u.uP2); gl.uniform1f(u.uZ, z % 10); gl.uniform1f(u.uPoz, h.poz); gl.uniform3fv(u.uTon, h.ton); ucgen();
      gl.enable(gl.DEPTH_TEST);
    },
    ekrana(x, y, z) {
      if (!VP) return [0, 0, false];
      const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15];
      return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w * 0.5 + 0.5) * tuval.clientWidth, (0.5 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w * 0.5) * tuval.clientHeight, w > 0];
    },
    // Arayüz simgeleri de aynı 3B modellerden çıkar.
    resim(w, h, k, ciz) {
      const o = document.createElement('canvas'), eski = [VP, L]; o.width = w; o.height = h;
      sabit = [w * 2, h * 2];
      if (S.basla(k)) { ciz(S); S.bitir(); o.getContext('2d').drawImage(tuval, 0, 0, w, h); }
      sabit = null; kare = null; [VP, L] = eski;
      return o;
    },
    durum: () => ({ ucgen: [...aglar.values()].reduce((t, k) => t + ((k.adet + k.golgeli) * k.n) / 3, 0), kalite, ag: aglar.size, G, Y, hdr, hata: gl.getError() }),
    kapat() {
      if (kapali) return;
      kapali = true;
      tuval.removeEventListener('webglcontextlost', kayboldu);
      tuval.removeEventListener('webglcontextrestored', dondu);
      gl.getExtension('WEBGL_lose_context')?.loseContext(); // telefon belleği hemen boşalsın
    },
  };
  return S;
}
