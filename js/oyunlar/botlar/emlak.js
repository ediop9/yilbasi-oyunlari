// Han Hamam botu: yalnız kendi görünümüne bakar. Para yastığı bırakır, takım kovalar, takası tartar.
import { V, kiraHesapla, kendiliginden, kurulabilir, satilabilir, aktifler, takasGecerli, evBedeli, enAzTeklif, muhurlu, isikli } from '../emlak.js';
import { TASLAR } from '../emlak-tas.js';

const A = V.ayar;
const esler = (no) => V.kareler.filter((k) => k.takim && k.takim === V.kareler[no].takim && k.no !== no).map((k) => k.no);

// Bir yerin "kim" için değeri: takımı tamamlıyorsa iki kattan fazla eder.
function deger(kareler, no, kim) {
  const e = esler(no), { fiyat } = V.kareler[no];
  if (!e.length) return fiyat;
  if (e.every((n) => kareler[n].sahip === kim)) return fiyat * 2.3;
  return fiyat * (e.every((n) => kareler[n].sahip === null || kareler[n].sahip === kim) ? 1.15 : 0.85);
}

function takasUygun(g, ben) {
  const b = g.bekleyen, sonra = g.kareler.map((k) => ({ ...k }));
  b.ver.forEach((no) => { sonra[no].sahip = b.kime; });
  b.al.forEach((no) => { sonra[no].sahip = b.kimden; });
  const topla = (l, kareler, kim) => l.reduce((t, no) => t + deger(kareler, no, kim), 0);
  const kazanc = topla(b.ver, sonra, ben) + b.para - topla(b.al, g.kareler, ben);
  const rakibe = topla(b.al, sonra, b.kimden) - topla(b.al, g.kareler, b.kimden); // rakibe takım kurdurmak pahalıdır
  return kazanc - Math.max(0, rakibe) * 0.6 > 0 && g.oyuncular[ben].para + b.para > 60;
}

function teklifBul(g, ben, b) {
  const p = g.oyuncular[ben];
  if (!(g.teklifHak > 0) || b.bellek.teklifTur === g.tur) return null;
  for (const k of V.kareler) {
    const { sahip } = g.kareler[k.no], e = esler(k.no);
    if (sahip === null || sahip === ben || !e.length || !e.every((n) => g.kareler[n].sahip === ben) || !satilabilir(g, sahip, k.no)) continue;
    if (b.rastgele() < 0.45) continue;
    // Karşıya da yarayan bir yer varsa onu, yoksa para öner.
    const karsi = V.kareler.find((q) => q.takim && q.takim !== k.takim && satilabilir(g, ben, q.no) && esler(q.no).every((n) => g.kareler[n].sahip === sahip));
    const fark = karsi ? k.fiyat - karsi.fiyat : Math.min(p.para - 120, k.fiyat * (1.4 + b.rastgele() * 0.4));
    const t = { kime: sahip, ver: karsi ? [karsi.no] : [], al: [k.no], para: Math.round(fark / 10) * 10 };
    if ((karsi || t.para >= k.fiyat) && takasGecerli(g, ben, t)) { b.bellek.teklifTur = g.tur; return { eylem: 'TEKLIF', ...t }; }
  }
  return null;
}

// Elindeki kozlardan şimdi işe yarayan varsa onu oynar.
function kozBul(g, ben, b, yastik) {
  const p = g.oyuncular[ben], koz = p.koz ?? [], n = V.kareler.length;
  if (g.kozOynandi || p.mahsur || !koz.length || b.rastgele() < 0.35) return null;
  const alinir = (no) => g.kareler[no].sahip === null && V.kareler[no].fiyat && p.para - V.kareler[no].fiyat >= yastik * 0.5;
  const istek = (no) => (alinir(no) ? deger(g.kareler, no, ben) / V.kareler[no].fiyat : 0), sirali = V.kareler.map((k) => k.no).filter((no) => no !== p.poz).sort((x, y) => istek(y) - istek(x));
  if (koz.includes('taksi') && istek(sirali[0]) > 2) return { eylem: 'KOZ', koz: 'taksi', kare: sirali[0] };
  if (koz.includes('ugur')) {
    const l = Array.from({ length: 11 }, (_, i) => i + 2).map((s) => [s, istek((p.poz + s) % n)]).sort((x, y) => y[1] - x[1])[0];
    if (l[1] > 1.1) return { eylem: 'KOZ', koz: 'ugur', sayi: l[0] };
  }
  const enIyi = (f) => V.kareler.map((k) => k.no).filter(f).sort((x, y) => kiraHesapla(g, y) - kiraHesapla(g, x))[0];
  if (koz.includes('zabita')) {
    const no = enIyi((q) => { const u = (q - p.poz + n) % n; return g.kareler[q].sahip !== null && g.kareler[q].sahip !== ben && !muhurlu(g, q) && u > 1 && u < 13; });
    if (no !== undefined && kiraHesapla(g, no) > 80) return { eylem: 'KOZ', koz: 'zabita', kare: no };
  }
  if (koz.includes('vitrin')) {
    const no = enIyi((q) => g.kareler[q].sahip === ben && !isikli(g, q) && !muhurlu(g, q));
    if (no !== undefined && kiraHesapla(g, no) > 60) return { eylem: 'KOZ', koz: 'vitrin', kare: no };
  }
  return null;
}

export default function bot(g, b) {
  if (g.bitti) return null;
  const { ben } = b, p = g.oyuncular[ben], q = g.bekleyen, d = (h, ms = 900) => ({ h, ms: ms + Math.floor(b.rastgele() * 700) });
  if (g.asama === 'tas') {
    if (p.elendi || p.tas !== null) return null;
    const bos = [...TASLAR.keys()].filter((i) => !g.oyuncular.some((x) => !x.elendi && x.tas === i));
    return d({ eylem: 'TAS', tas: bos[Math.floor(b.rastgele() * bos.length)] }, 1500);
  }
  if (!g.siraSende) return null;
  const erken = g.kareler.filter((k) => k.sahip === null).length > 11; // boş yer çokken gezmek kazandırır
  // Önündeki 12 karede ödenebilecek en büyük kiraya göre yastık.
  const korku = Math.max(0, ...V.kareler.filter((k) => { const u = (k.no - p.poz + V.kareler.length) % V.kareler.length; return u > 1 && u < 13 && g.kareler[k.no].sahip !== null && g.kareler[k.no].sahip !== ben; }).map((k) => kiraHesapla(g, k.no)));
  const yastik = Math.min(260, 50 + korku * 0.6);
  switch (g.asama) {
    case 'ihale': {
      const en = Math.min(p.para - yastik * 0.6, deger(g.kareler, q.kare, ben) * (0.7 + ((q.kare * 7 + ben * 5) % 5) * 0.08)), az = enAzTeklif(q);
      return az <= en ? d({ eylem: 'ARTIR', tutar: Math.min(Math.floor(p.para / 10) * 10, az + (b.rastgele() < 0.3 && az + 20 <= en ? 20 : 0)) }, 1500) : d({ eylem: 'CEKIL' }, 1100);
    }
    case 'takas': return d({ eylem: takasUygun(g, ben) ? 'TAKAS_KABUL' : 'TAKAS_RED' }, 2600);
    case 'zar': {
      if (p.mahsur) {
        if (!erken) return d({ eylem: 'ZAR_AT' }); // sonlara doğru içeride kalmak kiradan korur
        if (p.kure) return d({ eylem: 'FIRTINA_KUREK' });
        if (p.para > A.firtinaUcreti + 250) return d({ eylem: 'FIRTINA_ODE' });
      }
      const t = teklifBul(g, ben, b), kz = t ? null : kozBul(g, ben, b, yastik);
      return t ? d(t, 1900) : kz ? d(kz, 1700) : d({ eylem: 'ZAR_AT' }, 800);
    }
    case 'kart': return d({ eylem: 'KART_TAMAM' }, 2200);
    case 'satinal': {
      const e = esler(q.kare), kalan = p.para - q.fiyat, benim = e.length && e.every((n) => g.kareler[n].sahip === ben), engel = e.some((n) => g.kareler[n].sahip !== null && g.kareler[n].sahip !== ben);
      return d({ eylem: benim ? 'AL' : kalan >= (engel ? yastik * 0.6 : yastik) ? 'AL' : 'GEC' }, 1300);
    }
    case 'kira': return d({ eylem: q.tamIflas && !q.yariIflas || q.tutar >= (erken ? 130 : 70) || p.para < q.tutar ? 'NAZAR' : 'KIRA_ODE' }, 1200);
    case 'devral': return d({ eylem: p.para - q.bedel >= yastik ? 'DEVRAL' : 'GEC' }, 1500);
    case 'insa': {
      const aday = V.kareler.filter((k) => kurulabilir(g, ben, k.no) && p.para - evBedeli(g, k.no) >= yastik)
        .map((k) => ({ no: k.no, kar: (k.kira[2 + g.kareler[k.no].seviye] - k.kira[1 + g.kareler[k.no].seviye]) / evBedeli(g, k.no) })).sort((x, y) => y.kar - x.kar)[0];
      return d(aday ? { eylem: 'EV_KUR', kare: aday.no } : { eylem: 'TUR_BITIR' }, 1000);
    }
    case 'borc': return d(kendiliginden(g), 1000);
    default: return aktifler(g).length ? d(kendiliginden(g)) : null;
  }
}
