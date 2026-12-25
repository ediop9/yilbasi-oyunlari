// Oda kodu, rastgelelik ve uçtan uca şifreleme.
const ALFABE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 harf = 5 bit; 0/O ve 1/I yok
const KOD_BOYU = 12;                               // 60 bit
const TUR = 600000;
const DOLGU = 256;                                 // ileti boyu içeriği ele vermesin
const yaz = new TextEncoder(), oku = new TextDecoder('utf-8', { fatal: true });

export function rastgele() {
  const s = crypto.getRandomValues(new Uint32Array(2));
  return ((s[0] >>> 5) * 67108864 + (s[1] >>> 6)) / 9007199254740992;
}

export function karistir(dizi) {
  const d = [...dizi];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

export const onaltilik = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
export const kimlik = (bayt = 16) => onaltilik(crypto.getRandomValues(new Uint8Array(bayt)));
const b64Yaz = b => btoa(String.fromCharCode(...b));
const b64Oku = m => Uint8Array.from(atob(m), h => h.charCodeAt(0));

export function kodUret() {
  return Array.from(crypto.getRandomValues(new Uint8Array(KOD_BOYU)), x => ALFABE[x & 31]).join('');
}

const IZ_BOYU = 20;                                // 100 bit
const gecerli = (m, boy) => m.length === boy && [...m].every(h => ALFABE.includes(h));

// Elle yazılan kodu ya da yapıştırılan bağlantıyı (#k=KOD.IZ) kabul eder; kod geçersizse null.
// iz: kurucunun anahtar özeti; elle yazılan kodda null.
export function davetCoz(metin) {
  let m = String(metin ?? '').slice(0, 500), iz = null;
  const i = m.indexOf('#k=');
  if (i >= 0) {
    [m, iz = ''] = m.slice(i + 3).split(/\s/)[0].toUpperCase().split('.');
    if (!gecerli(iz, IZ_BOYU)) iz = null;
  }
  m = m.toUpperCase().replace(/[\s\-–—.]/g, '');
  return gecerli(m, KOD_BOYU) ? { kod: m, iz } : null;
}

export const kodGoster = kod => kod.match(/.{4}/g).join('-');

const ozet = async m => new Uint8Array(await crypto.subtle.digest('SHA-256', yaz.encode(m)));
// Kurucunun kalıcı açık anahtarının özeti; davet bağlantısında gider.
export const izUret = async acik => Array.from((await ozet('iz|' + acik)).slice(0, IZ_BOYU), x => ALFABE[x & 31]).join('');
// Cihaz kimliği ağa hiç gitmez. Bu değer yalnız bu odada ve yalnız bu kurucu anahtarıyla işe yarar.
export const odaKimligi = async (cihaz, kod, acik) => onaltilik(await ozet(['kimlik', cihaz, kod, acik].join('|')));

const ISARETLER = [...'🐶🐱🦊🐻🐼🐸🐵🐔🐧🦉🐝🐢🐙🐬🐳🦁🐘🦒🐪🐑🍎🍌🍇🍓🍒🍍🥕🌽🍄🍞🧀🍕🍩🎂🍭🍯⚽🏀🎸🎺🥁🎨🎲🎯🚗🚲🚀🚁⛵🚂🏠🏰🌈🔥🌙🌵🌻🌴🔔🔑🎁🎈📚🔨'];
// Kod elle yazıldıysa iki ekranda karşılaştırılan 5 işaret (30 bit). Türetme bilerek yavaştır:
// aynı işaretleri veren sahte bir anahtar aramak her deneme için bu işi yinelemeyi gerektirir.
export async function isaretUret(kod, acik) {
  const ham = await crypto.subtle.importKey('raw', yaz.encode(acik), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: yaz.encode('yilbasi-oyunlari/isaret/' + kod), iterations: TUR }, ham, 40));
  return Array.from(b, x => ISARETLER[x & 63]);
}

// IV (12 bayt) + AES-256-GCM. İçerik 256 baytın katına doldurulur.
async function sar(anahtar, ek, nesne) {
  const duz = yaz.encode(JSON.stringify(nesne));
  const dolu = new Uint8Array(Math.ceil((duz.length + 1) / DOLGU) * DOLGU).fill(32);
  dolu.set(duz);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const s = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: yaz.encode(ek) }, anahtar, dolu));
  const paket = new Uint8Array(12 + s.length);
  paket.set(iv);
  paket.set(s, 12);
  return paket;
}
async function ac(anahtar, ek, paket) {
  if (paket.length < 29) return null;
  try {
    return JSON.parse(oku.decode(await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: paket.slice(0, 12), additionalData: yaz.encode(ek) }, anahtar, paket.slice(12))));
  } catch { return null; }
}

const hkdf = (bilgi, tuz = new Uint8Array(32)) => ({ name: 'HKDF', hash: 'SHA-256', salt: tuz, info: yaz.encode(bilgi) });

// Oda anahtarı yalnız tanışma iletileri içindir. konular[0] kurucunun, konular[1] misafirlerin yazdığı konu.
export async function sifreKur(kod) {
  const ham = await crypto.subtle.importKey('raw', yaz.encode(kod), 'PBKDF2', false, ['deriveBits']);
  const ana = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: yaz.encode('yilbasi-oyunlari/oda/1'), iterations: TUR }, ham, 256);
  const kok = await crypto.subtle.importKey('raw', ana, 'HKDF', false, ['deriveBits', 'deriveKey']);
  const bit = async (bilgi, n) => new Uint8Array(await crypto.subtle.deriveBits(hkdf(bilgi), kok, n));
  const anahtar = await crypto.subtle.deriveKey(hkdf('tanisma'), kok, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return {
    konular: ['yo1/' + onaltilik(await bit('konu/0', 160)), 'yo1/' + onaltilik(await bit('konu/1', 160))],
    tuz: await bit('kanal-tuzu', 256),
    sar: (rol, nesne) => sar(anahtar, 'oda/' + rol, nesne),
    ac: (rol, paket) => ac(anahtar, 'oda/' + rol, paket),
  };
}

// ---- Kişiye özel kanal: ECDH P-256 ----
const EGRI = { name: 'ECDH', namedCurve: 'P-256' };
const acikYaz = async k => b64Yaz(new Uint8Array(await crypto.subtle.exportKey('raw', k)));

export async function ciftUret(saklanir = false) {
  const c = await crypto.subtle.generateKey(EGRI, saklanir, ['deriveBits']);
  return { ozel: c.privateKey, acik: await acikYaz(c.publicKey), jwk: saklanir ? await crypto.subtle.exportKey('jwk', c.privateKey) : null };
}
export async function ciftOku(jwk) {
  const ozel = await crypto.subtle.importKey('jwk', jwk, EGRI, false, ['deriveBits']);
  const acik = await crypto.subtle.importKey('jwk', { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y }, EGRI, true, []);
  return { ozel, acik: await acikYaz(acik), jwk };
}

// Kurucunun gerçekten bu açık anahtarın sahibi olduğunu gösterir; iki taraf da aynı değeri bulur.
export async function kanitUret(ozel, onunAcik, baglam) {
  const acik = await crypto.subtle.importKey('raw', b64Oku(onunAcik), EGRI, false, []);
  const kok = await crypto.subtle.importKey('raw', await crypto.subtle.deriveBits({ name: 'ECDH', public: acik }, ozel, 256), 'HKDF', false, ['deriveBits']);
  return onaltilik(new Uint8Array(await crypto.subtle.deriveBits(hkdf('kanit|' + baglam), kok, 128)));
}

// İki ortak gizli birleşir: kurucunun oda boyunca değişmeyen anahtarı (kurucuyu tanıtır) ve
// bu açılışa özel geçici anahtarı. ciftler: [[benimOzel, onunAcik], [benimOzel, onunAcik]]
export async function kanalKur({ rol, ciftler, tuz, baglam }) {
  const gizli = new Uint8Array(64);
  for (let i = 0; i < 2; i++) {
    const acik = await crypto.subtle.importKey('raw', b64Oku(ciftler[i][1]), EGRI, false, []);
    gizli.set(new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: acik }, ciftler[i][0], 256)), i * 32);
  }
  const kok = await crypto.subtle.importKey('raw', gizli, 'HKDF', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits(hkdf('kanal|' + baglam, tuz), kok, 640));
  const anahtar = (i, is) => crypto.subtle.importKey('raw', b.slice(i, i + 32), 'AES-GCM', false, [is]);
  const etiket = r => b.slice(64 + r * 8, 72 + r * 8);
  const yazAnahtari = await anahtar(rol * 32, 'encrypt');
  const okuAnahtari = await anahtar((1 - rol) * 32, 'decrypt');
  return {
    yazEtiketi: etiket(rol),
    okuEtiketi: onaltilik(etiket(1 - rol)),
    sar: nesne => sar(yazAnahtari, 'kanal/' + rol, nesne),
    ac: paket => ac(okuAnahtari, 'kanal/' + (1 - rol), paket),
  };
}
