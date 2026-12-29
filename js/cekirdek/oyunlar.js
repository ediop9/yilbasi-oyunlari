// Oyun listesi ve yükleyici. Dosyası ya da verisi yüklenemeyen oyun menüde görünmez.
export const KIMLIKLER = ['timsah', 'carkifelek', 'bilgi-carki', 'tombala', 'adam-asmaca', 'kargasa', 'ben-kimim', 'yasak-kelime', 'amiral-batti', 'emlak', 'yalanci-zar',
  'gizli-teklif', 'simsek-duello', 'beni-taniyor-musun', 'ayni-frekans',
  'uydur-bakalim', 'harf-firtinasi', 'ciz-tahmin'];

const ISLEVLER = ['yeniMac', 'hamle', 'zaman', 'gorunum', 'ciz'];
const EFEKTLER = ['konfeti', 'havaiFisek', 'parcacik', 'salla', 'cevir', 'sayac', 'temizle'];
const veriler = new Map();

function veriYukle(yol) {
  if (!/^\.\/veri\/[a-z0-9-]+\.json$/.test(yol)) return Promise.reject(new Error('veri yolu'));
  if (!veriler.has(yol)) {
    veriler.set(yol, fetch(yol).then(y => { if (!y.ok) throw new Error(yol); return y.json(); }));
  }
  return veriler.get(yol);
}

// Botu olmayan ya da yüklenemeyen oyun yine oynanır, yalnız botsuz.
async function botYukle(id) {
  try {
    const { default: b } = await import(`../oyunlar/botlar/${id}.js`);
    if (typeof b === 'function') return b;
  } catch (h) { console.info('Bot yok:', id, String(h?.message ?? h)); }
  return null;
}

async function oyunYukle(id) {
  try {
    const [{ default: o }, bot] = await Promise.all([import(`../oyunlar/${id}.js`), botYukle(id)]);
    if (o?.id !== id || !ISLEVLER.every(i => typeof o[i] === 'function')) throw new Error('sözleşmeye uymuyor');
    const veri = o.veri ? await veriYukle(o.veri) : null;
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `./css/oyunlar/${id}.css`;
    document.head.append(css);
    return { id, oyun: o, veri, bot };
  } catch (h) {
    console.info('Oyun yüklenmedi:', id, String(h?.message ?? h));
    return null;
  }
}

export async function oyunlariYukle() {
  const liste = await Promise.all(KIMLIKLER.map(oyunYukle));
  return new Map(liste.filter(Boolean).map(o => [o.id, o]));
}

// efekt.js yoksa ya da hata verirse oyun boş işlevlerle sürer.
export async function efektYukle() {
  let m = {};
  try { const y = await import('./efekt.js'); m = y.default ?? y; } catch { console.info('efekt.js yok, efektsiz sürüyor'); }
  const adlar = new Set([...EFEKTLER, ...Object.keys(m).filter(a => typeof m[a] === 'function')]);
  return Object.fromEntries([...adlar].map(ad => [ad, (...a) => {
    try { return typeof m[ad] === 'function' ? m[ad](...a) : undefined; } catch (h) { console.warn('Efekt hatası', ad, h); }
  }]));
}
