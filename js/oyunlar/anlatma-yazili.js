// Anlatma oyunlarında yazılı ipucu ve tahmin: karşıda konuşamayan biri (bot) varken kullanılır.
import { norm, oge, yaziForm } from './ortak-anlatma.js';

const EKLER = new Set(['a', 'e', 'i', 'u', 'yi', 'yu', 'ya', 'ye', 'si', 'su', 'da', 'de', 'ta', 'te', 'dan', 'den', 'tan', 'ten', 'in', 'un', 'nin', 'nun', 'li', 'lu', 'lar', 'ler', 'im', 'um', 'la', 'le', 'yla', 'yle']);
const parcala = (s) => String(s).replace(/['’`]/g, '').split(/[^\p{L}\p{N}\p{M}]+/u).map(norm).filter(Boolean);

function koku(k) {
  let x = k.length > 5 ? k.replace(/m[ae]k$/, '') : k;
  if (x.length >= 5) x = x.replace(/[pctk]$/, '');
  return x;
}
const ayniKok = (soz, kok) => soz === kok || (kok.length <= 3 ? soz.startsWith(kok) && EKLER.has(soz.slice(kok.length)) : soz.startsWith(kok));

// İpucunda kartın kendisi ya da yasak kelimesi geçiyorsa o kelimeyi verir, temizse null.
export function yasakSoz(metin, hedef, yasaklar) {
  const soz = parcala(metin);
  for (const y of [hedef, ...yasaklar]) {
    const p = parcala(y);
    const kokler = p.map(koku);
    // Çok kelimeli yasakta bütün parçalar birlikte aranır; kartın kendisinde uzun her parça yasaktır.
    const vurdu = y === hedef && p.length > 1
      ? kokler.some((k) => k.length >= 4 && soz.some((s) => ayniKok(s, k)))
      : kokler.every((k) => soz.some((s) => ayniKok(s, k)));
    if (vurdu) return y;
  }
  return null;
}

export const botMu = (ad) => typeof ad === 'string' && ad.includes('🤖');
export const yaziliMi = (g, adlar) => botMu(adlar[g.anlatan]) || g.tahminciler.some((o) => botMu(adlar[o]));

// Yazılanların listesi ve role göre yazı kutusu.
export function yaziBolumu(g, api, k, kartNo, hataVer) {
  const satir = g.yazi.slice(-5).map((x) => oge('div', `ay-satir ay-${x.tur}`, x.tur === 'ipucu' ? '💡 ' : `${x.o === api.ben ? 'Sen' : api.adlar[x.o]}: `, oge('b', '', x.metin), x.tur === 'tahmin' ? ' ✖' : null));
  const liste = oge('div', 'ay-liste', ...(satir.length ? satir : [oge('div', 'oy-not', botMu(api.adlar[g.anlatan]) ? 'İlk ipucu geliyor…' : g.rol === 'anlat' ? 'İpucunu yaz, bot tahmin etsin.' : 'İpucu bekleniyor…')]));
  if (g.rol === 'anlat' && k && g.tahminciler.some((o) => botMu(api.adlar[o]))) {
    const hata = oge('div', 'uyari oy-not');
    const f = yaziForm(api, {
      yer: 'İpucu yaz (yasakları kullanma)', enCok: 60, enAz: 2, ad: 'yaziIpucu', yazi: 'Yaz',
      hamle: (metin) => {
        const y = yasakSoz(metin, k.hedef, k.yasaklar);
        if (y) { hata.textContent = `“${y}” yasak!`; hataVer(hata); return null; }
        return { tip: 'yaziIpucu', turNo: g.turNo, kartNo, metin };
      }
    });
    return [liste, f, hata];
  }
  if (g.rol === 'tahmin' && botMu(api.adlar[g.anlatan])) {
    return [liste, yaziForm(api, { yer: 'Tahminini yaz', enCok: 40, ad: 'yaziTahmin', yazi: 'Tahmin et', hamle: (metin) => ({ tip: 'yaziTahmin', turNo: g.turNo, kartNo: g.kartNo, metin }) })];
  }
  return [liste];
}
