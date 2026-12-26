// Yasak Kelime botu: ipuçları yasak-kelime-bilgi.js'ten, oynayışı anlatma-bot.js'ten gelir.
import { hizliBot } from './anlatma-bot.js';
import BILGI from './yasak-kelime-bilgi.js';
import CAGRISIM from './yasak-kelime-cagrisim.js';

let liste = null;
export const cagrisim = () => new Map(CAGRISIM.split('\n').filter(Boolean).map((s) => { const i = s.indexOf(':'); return [s.slice(0, i), s.slice(i + 1).trim()]; }));
export function kartListesi(veri) {
  if (!liste) {
    const cag = cagrisim();
    const ipucu = new Map(BILGI.split('\n').filter(Boolean).map((s) => { const i = s.indexOf(':'); return [s.slice(0, i), s.slice(i + 1).split(' / ').map((x) => x.trim())]; }));
    liste = veri.yasakKelime.kartlar.map((k) => ({ hedef: k.hedef, grup: null, yasak: k.yasak, ipucu: ipucu.get(k.hedef) || [], cag: cag.get(k.hedef) || '' }));
  }
  return liste;
}

export default function bot(g, b) {
  return g.bitti ? null : hizliBot(g, b, kartListesi(b.veri));
}
