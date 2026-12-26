// Yasak Kelime ve Hızlı Anlat botu: anlatırken yazılı ipucu verir, dinlerken yalnız yazılı ipuçlarından tahmin eder.
import { bitisik, coz, kelimeler, uzaklik } from './ben-kimim-anla.js';
import { yasakSoz } from '../anlatma-yazili.js';

const hamle = (h, ms) => ({ h, ms: Math.round(ms) });
const EN_COK_TAHMIN = 2; // tek ipucuna karşılık art arda yanlış
const BOS = new Set('ve ile bir bu o da de mi mu gibi icin cok ama daha en her sey seyi olur olan var yok der ya hem ne kim sen ben seni onu ona'.split(' '));

function kararli(b, anahtar, kur) {
  if (b.bellek.karar?.a !== anahtar) b.bellek.karar = { a: anahtar, x: kur() };
  return b.bellek.karar.x;
}

// Hazır ipuçları küçük parçalara ayrılır; yasak kelime içeren parça hiç söylenmez.
function ipuclari(x, kart) {
  const parca = (x ? x.ipucu : []).flatMap((s) => s.split(/,\s+/)).map((s) => s.trim()).filter((s) => s.length >= 2 && !yasakSoz(s, kart.hedef, kart.yasaklar));
  const l = parca.length > 4 ? [parca[0], parca[1], parca[2], parca.slice(3).reduce((a, s) => (a.length + s.length < 58 ? `${a}, ${s}` : a))] : parca;
  const harf = Array.from(kart.hedef).filter((h) => /\p{L}/u.test(h));
  const kelime = kart.hedef.split(' ').length;
  // Takılınca harf harf açar; adın yarısından çoğunu söylemez.
  const bas = (n) => harf.slice(0, n).join('').toLocaleUpperCase('tr');
  const ek = [`${kelime > 1 ? `${kelime} kelime, ` : ''}${harf.length} harfli`, `“${bas(1)}” harfiyle başlar`];
  for (let n = 2; n <= Math.min(4, harf.length / 2); n++) ek.push(`“${bas(n)}…” diye başlar`);
  return [...l.map((s) => s.slice(0, 60)), ...ek].filter((s) => !yasakSoz(s, kart.hedef, kart.yasaklar));
}

function yakinMi(tahmin, hedef) {
  const [t, h] = [bitisik(tahmin), bitisik(hedef)];
  if (t === h) return true;
  if (h.length >= 5 && uzaklik(t, h) <= (h.length >= 9 ? 2 : 1)) return true;
  return h.length >= 4 && t.startsWith(h) && t.length - h.length <= 4;
}

function anlat(g, b, liste) {
  const kart = g.kartlar && g.kartlar[0];
  if (!kart) return null;
  const x = liste.find((y) => y.hedef === kart.hedef);
  const son = g.yazi[g.yazi.length - 1];
  const bek = Math.max(0, g.sayimMs || 0);
  if (son && son.tur === 'tahmin' && yakinMi(son.metin, kart.hedef)) {
    return hamle({ tip: 'kartSonuc', turNo: g.turNo, kartNo: g.kartNo, sonuc: 'dogru', ...(g.kimBildi ? { bilen: son.o } : {}) }, 500);
  }
  const l = ipuclari(x, kart);
  const n = b.bellek.verilen?.a === `${g.turNo}:${g.kartNo}` ? b.bellek.verilen.n : 0;
  const yazildi = g.yazi.filter((y) => y.tur === 'ipucu').length;
  const no = Math.max(n, yazildi);
  b.bellek.verilen = { a: `${g.turNo}:${g.kartNo}`, n: no };
  if (no < l.length) return hamle({ tip: 'yaziIpucu', turNo: g.turNo, kartNo: g.kartNo, metin: l[no] }, no ? 5200 : bek + 900);
  return g.pasKaldi > 0 ? hamle({ tip: 'kartSonuc', turNo: g.turNo, kartNo: g.kartNo, sonuc: 'pas' }, 6500) : null;
}

// ---------------------------------------------------------------- tahmin

const dizinler = new WeakMap();
function dizin(liste) {
  if (!dizinler.has(liste)) {
    const soz = liste.map((x) => new Set(kelimeler([x.ipucu.join(' '), x.cag || '', x.yasak.join(' ')].join(' ')).filter((k) => !BOS.has(k))));
    const say = new Map();
    for (const s of soz) for (const k of s) say.set(k, (say.get(k) || 0) + 1);
    dizinler.set(liste, { soz, agir: (k) => Math.log(1 + liste.length / (say.get(k) || 1)) });
  }
  return dizinler.get(liste);
}

function benzer(a, b) {
  if (a === b) return 1;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  const kisa = Math.min(a.length, b.length);
  return i >= 4 && i >= kisa - 1 && Math.abs(a.length - b.length) <= 5 ? 0.8 : i >= 3 && i === kisa && Math.abs(a.length - b.length) <= 3 ? 0.6 : 0;
}

export function puanla(ipucular, liste, duyar) {
  const d = dizin(liste);
  const soz = [...new Set(ipucular.flatMap(kelimeler))].filter((k) => k.length > 1 && !BOS.has(k) && duyar(k));
  const gruplar = [...new Set(liste.map((x) => x.grup).filter(Boolean))];
  // Ben Kimim kartlarında ipucu bir özelliği anlatıyorsa ("dört ayaklı") eleme de yapılır.
  const kural = new Map(gruplar.map((m) => [m, ipucular.flatMap((s) => s.split(/[,;.]/)).filter((s) => duyar(s)).map((s) => coz(m, s)).filter(Boolean)]));
  return liste.map((x, i) => {
    let p = 0;
    for (const k of soz) {
      let [en, ag] = [0, 0];
      for (const y of d.soz[i]) { const c = benzer(k, y); if (c > en) { en = c; ag = d.agir(y); } }
      p += en * ag;
      if (yasakSoz(k, x.hedef, x.yasak)) p -= 6; // kartında yasak olan sözü anlatan kullanamazdı
    }
    for (const c of kural.get(x.grup) || []) { const y = c.cevap(x.hedef); p += y === 'evet' ? 1.6 : y === 'kismen' ? 0.4 : y === 'hayir' ? -2.5 : 0; }
    return { hedef: x.hedef, p };
  }).sort((x, y) => y.p - x.p);
}

function tahminEt(g, b, liste) {
  const ipucu = g.yazi.filter((x) => x.tur === 'ipucu');
  if (!ipucu.length) return null; // sesli anlatımı duyamaz
  const benim = g.yazi.filter((x) => x.tur === 'tahmin').map((x) => bitisik(x.metin));
  const a = `${g.turNo}:${g.kartNo}`;
  if (b.bellek.tahmin?.a !== a) b.bellek.tahmin = { a, duy: {}, say: {} };
  const t = b.bellek.tahmin;
  const no = String(ipucu.length);
  const h = kararli(b, `${a}:${no}:${benim.length}`, () => {
    if ((t.say[no] || 0) >= EN_COK_TAHMIN) return null;
    const botAnlatiyor = b.adlar[g.anlatan].includes('🤖');
    // Hazır ipucunu ilk anda çözmesin: her sözü belli olasılıkla "yakalar".
    const duyar = (k) => (t.duy[k] ??= b.rastgele() < (botAnlatiyor ? 0.38 : 0.92));
    const [bir] = puanla(ipucu.map((x) => x.metin), liste, duyar).filter((x) => !benim.includes(bitisik(x.hedef)));
    if (!bir || bir.p < 1.5) return null;
    t.say[no] = (t.say[no] || 0) + 1;
    return hamle({ tip: 'yaziTahmin', turNo: g.turNo, kartNo: g.kartNo, metin: bir.hedef }, 1900 + b.rastgele() * 2300);
  });
  return h;
}

export function hizliBot(g, b, liste) {
  const hazir = (ms) => (g.hazir[b.ben] ? null : hamle({ tip: 'hazir', deger: true }, ms));
  if (g.asama === 'TUR_HAZIR') return g.rol === 'gozcu' ? null : hazir(1300);
  if (g.asama === 'INCELEME') {
    const i = g.rol === 'anlat' && g.itirazKaldi > 0 ? g.oynanan.findIndex((k) => k.basan !== null && !k.silindi) : -1;
    // Yazdığı ipuçları denetimden geçer; yanlış basılan YASAK'a itiraz hakkını kullanır.
    return i >= 0 ? hamle({ tip: 'soylemedim', i }, 1500) : hazir(2500);
  }
  if (g.asama !== 'TUR' || g.rol === 'gozcu') return null;
  const y = g.rol === 'anlat' ? anlat(g, b, liste) : tahminEt(g, b, liste);
  return y && y.ms < g.kalanMs - 150 ? y : null;
}
