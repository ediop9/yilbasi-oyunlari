// Bilgi Çarkı (2-6 oyuncu): çark başlığı seçer, desteden iki yüzü üçer başlıklı bir kart çekilir, o başlığın sorusu sorulur.
// Doğru yanıt, soru kapanana kadar görünüme konmaz.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, sonrakiKoltuk, tamsayi } from '../cekirdek/ortak.js';
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';
import { carkKur, hedefAci, DONUS } from './cark.js';
import { BASLIKLAR, SORULAR } from './bilgi-carki-sorular.js';

const DILIM = 12, DURUS = 800, KART_MS = 2300, CEVAP_MS = 4200;
const DOGRU = 10, FIRSAT = 5, HEPSI = 30;

// ---------------------------------------------------------------- kurallar

const oynar = (d, i) => d.oyunda[i];
const sonraki = (d, i, k = (x) => oynar(d, x)) => sonrakiKoltuk(i, d.oyunda.length, k);

function kartCek(d, ctx) {
  const k = d.dilim % 6, eski = ctx.hafiza?.al('cikan') ?? {}, arka = k > 2;
  d.kart = SORULAR.map((l, i) => {
    const c = Array.isArray(eski[i]) ? eski[i] : [];
    let aday = l.map((_, j) => j).filter((j) => !c.includes(j));
    if (!aday.length) { eski[i] = []; aday = l.map((_, j) => j).filter((j) => j !== d.kart?.[i]); }
    return aday[Math.floor(ctx.rastgele() * aday.length)];
  });
  // Oyuncuların okuduğu yüzdeki üç soru da çıkmış sayılır.
  d.kart.forEach((j, i) => { if (i > 2 === arka) eski[i] = [...(eski[i] ?? []), j]; });
  ctx.hafiza?.koy('cikan', eski);
  const { sik } = SORULAR[k][d.kart[k]], sira = ctx.karistir([0, 1, 2, 3]);
  Object.assign(d, { konu: k, sik: sira.map((i) => sik[i]), dogru: sira.indexOf(0), elenen: [], cevaplayan: d.sira, firsat: false, bilen: null, asama: 'soru', kartNo: d.kartNo + 1 });
  d.kartAn = ctx.simdi + KART_MS;
  d.bitis = d.sure ? d.kartAn + d.sure * 1000 : 0;
  olayEkle(d, 'kart');
  return d;
}

function soruBitti(d, ctx) {
  d.asama = 'cevap';
  d.bitis = ctx.simdi + CEVAP_MS;
  return d;
}

function yanlis(d, o, no, ctx) {
  if (no !== null) d.elenen.push(no);
  olayEkle(d, no === null ? 'sureBitti' : 'yanlis', { o });
  const s = d.firsat ? -1 : sonraki(d, o, (x) => oynar(d, x) && x !== o);
  if (s < 0) return soruBitti(d, ctx);
  Object.assign(d, { firsat: true, cevaplayan: s, bitis: d.sure ? ctx.simdi + d.sure * 1000 : 0 });
  return d;
}

function macBitir(d) {
  const l = d.oyunda.flatMap((o, i) => (o ? [i] : [])), en = Math.max(...l.map((i) => d.puan[i]));
  d.bitti = { kazananlar: l.filter((i) => d.puan[i] === en), puanlar: [...d.puan] };
  return d;
}

function siradaki(d) {
  const s = sonraki(d, d.sira, (x) => oynar(d, x) && d.hak[x] > 0);
  if (s < 0) return macBitir(d);
  Object.assign(d, { sira: s, asama: 'cevir' });
  return d;
}

// ---------------------------------------------------------------- çizim

let Y = null;
const sonra = (ms, is) => { const y = Y; Y.saat.push(setTimeout(() => { if (Y === y) is(); }, ms)); };

function yuz(g, bas, sinif) {
  return e('div', { sinif: `bc-yuz ${sinif}` }, [0, 1, 2].map((j) => {
    const i = bas + j, b = BASLIKLAR[i], s = e('div', { sinif: `bc-soru ${i === g.konu ? 'secili' : ''}` }, e('b', { metin: `${b.simge} ${b.ad}` }), e('span', { metin: SORULAR[i][g.kart[i]].soru }));
    s.style.setProperty('--renk', b.renk);
    return s;
  }));
}
function kartCiz(g, canli) {
  const arka = g.konu > 2, ic = e('div', { sinif: `bc-ic ${arka ? 'arka' : ''} ${canli ? 'canli' : ''}` }, yuz(g, 0, 'on'), yuz(g, 3, 'ters'));
  return e('div', { sinif: `bc-kart ${canli ? 'canli' : ''}` }, e('div', { sinif: 'bc-deste' }), ic);
}

export default {
  id: 'bilgi-carki', ad: 'Bilgi Çarkı', emoji: '🎯', ozet: 'Çark başlığı seçsin, karttaki soruyu sen bil!',
  nasil: 'Sıran gelince çarkı çevir: altı başlıktan biri çıkar. Desteden bir kart çekilir; ön yüzünde üç, arka yüzünde üç başlığın sorusu vardır ve sana çarkta çıkan başlığınki sorulur. Doğru yanıt 10 puan ve o başlığın rozetini kazandırır. Bilemezsen sıradaki oyuncu 5 puanlık fırsat yakalar; altı rozeti de toplayan 30 ek puan alır.',
  uzaktan: 'tam', veri: null, enAz: 2, enCok: 6, sonBekle: 900,
  ayarlar: [
    { id: 'soru', ad: 'Kişi başına soru', secenekler: [5, 8, 12, 20].map((n) => ({ deger: n, ad: String(n) })), varsayilan: 8 },
    { id: 'sure', ad: 'Yanıt süresi', secenekler: [{ deger: 0, ad: 'Süresiz' }, { deger: 20, ad: '20 sn' }, { deger: 40, ad: '40 sn' }], varsayilan: 0 },
  ],

  yeniMac(a, ctx) {
    const n = ctx.oyuncuSayisi;
    return { asama: 'cevir', sure: [0, 20, 40].includes(a.sure) ? a.sure : 0, hak: Array(n).fill([5, 8, 12, 20].includes(a.soru) ? a.soru : 8), oyunda: Array(n).fill(true), puan: Array(n).fill(0), rozet: Array.from({ length: n }, () => []), sira: ctx.baslayan % n,
      aci: 0, dilim: null, kart: null, konu: null, sik: [], dogru: null, elenen: [], cevaplayan: null, firsat: false, bilen: null, kartNo: 0, kartAn: 0, bitis: 0, olayNo: 0, olaylar: [], bitti: null };
  },

  hamle(d, o, h, ctx) {
    if (!d.oyunda[o] || d.bitti) return null;
    if (h.tip === 'cevir') {
      if (d.asama !== 'cevir' || d.sira !== o) return null;
      d.dilim = Math.floor(ctx.rastgele() * DILIM);
      d.aci = hedefAci(d.aci, d.dilim, DILIM, ctx.rastgele, Number.isFinite(h.guc) ? h.guc : 0.5);
      d.hak[o]--;
      d.asama = 'donuyor';
      d.bitis = ctx.simdi + DONUS + DURUS;
      return d;
    }
    if (h.tip === 'cevap') {
      if (d.asama !== 'soru' || d.cevaplayan !== o || !tamsayi(h.no, 0, 3) || d.elenen.includes(h.no)) return null;
      if (h.no !== d.dogru) return yanlis(d, o, h.no, ctx);
      const puan = d.firsat ? FIRSAT : DOGRU, yeni = !d.rozet[o].includes(d.konu);
      d.puan[o] += puan;
      d.bilen = o;
      if (yeni) d.rozet[o].push(d.konu);
      const hepsi = yeni && d.rozet[o].length === 6;
      if (hepsi) d.puan[o] += HEPSI;
      olayEkle(d, 'dogru', { o, puan, yeni, hepsi });
      return soruBitti(d, ctx);
    }
    return null;
  },

  zaman(d, ctx) {
    if (d.bitti || !d.bitis || ctx.simdi < d.bitis) return null;
    if (d.asama === 'donuyor') return kartCek(d, ctx);
    if (d.asama === 'cevap') return siradaki(d);
    return d.asama === 'soru' && d.sure ? yanlis(d, d.cevaplayan, null, ctx) : null;
  },

  ayril(d, o, ctx) {
    d.oyunda[o] = false;
    if (d.oyunda.filter(Boolean).length < 2) return macBitir(d);
    if (d.asama === 'soru') return d.cevaplayan === o ? soruBitti(d, ctx) : d;
    if (d.asama !== 'cevap' && d.sira === o) return siradaki(d);
    return d;
  },

  gorunum(d, o, ctx) {
    const soru = d.asama === 'soru' || d.asama === 'cevap', cevap = d.asama === 'cevap';
    return {
      asama: d.asama, adim: `${d.kartNo}:${d.asama}:${d.sira}:${d.elenen.length}:${d.cevaplayan}`, sira: d.sira, siraSende: !d.bitti && ((d.asama === 'cevir' && d.sira === o) || (d.asama === 'soru' && d.cevaplayan === o)),
      aci: d.aci, kart: soru ? d.kart : null, konu: soru ? d.konu : null, kartNo: d.kartNo, sik: soru ? d.sik : [], elenen: soru ? d.elenen : [], cevaplayan: soru ? d.cevaplayan : null, firsat: d.firsat, dogru: cevap ? d.dogru : null, bilen: cevap ? d.bilen : null,
      sureli: !!d.sure, kalanMs: Math.max(0, d.bitis - ctx.simdi), kartMs: d.asama === 'soru' ? Math.max(0, d.kartAn - ctx.simdi) : 0, puan: d.puan, rozet: d.rozet, hak: d.hak, oyunda: d.oyunda, olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti,
    };
  },

  ciz(kok, g, api) {
    const { ben, adlar } = api;
    if (!Y || Y.kok !== kok) {
      this.kapat();
      Y = { kok, saat: [], kartNo: null, cark: carkKur({ dilimler: Array.from({ length: DILIM }, (_, i) => { const b = BASLIKLAR[i % 6]; return { yazi: b.kisa, simge: b.simge, renk: b.renk }; }), cevir: (guc) => Y.cevir?.(guc) }) };
      Y.cark.koy(g.aci);
    }
    const yeniler = api.yeniOlaylar(g.olaylar), etkin = g.asama === 'soru' ? g.cevaplayan : g.asama === 'cevap' ? g.bilen : g.sira;
    const skor = e('div', { sinif: 'bc-skor' }, adlar.map((a, i) => e('div', { sinif: `${etkin === i ? 'sirada' : ''} ${g.oyunda[i] ? '' : 'yok'}`, 'data-o': i }, e('small', { metin: i === ben ? 'Sen' : a }), e('b', { metin: g.puan[i] }),
      e('span', { sinif: 'bc-rozetler', 'aria-label': `${g.rozet[i].length} rozet` }, BASLIKLAR.map((b, k) => { const s = e('i', { sinif: g.rozet[i].includes(k) ? 'var' : '', title: b.ad }); s.style.setProperty('--renk', b.renk); return s; })), e('small', { metin: `${g.hak[i]} soru kaldı` }))));
    if (g.kart) {
      const canli = yeniler.some((o) => o.ad === 'kart');
      if (Y.kartNo !== g.kartNo) { Y.kartNo = g.kartNo; Y.kart = kartCiz(g, canli); }
      const benim = g.asama === 'soru' && g.cevaplayan === ben, bitti = g.asama === 'cevap', sayac = g.sureli && g.asama === 'soru' ? e('b', { sinif: 'sayac bc-sayac' }) : null;
      const durum = bitti ? (g.bilen === null ? 'Kimse bilemedi' : g.bilen === ben ? 'Doğru bildin! 🎉' : `${adlar[g.bilen]} bildi!`) : `${g.firsat ? '⚡ Fırsat! ' : ''}${benim ? 'Sence hangisi?' : `${adlar[g.cevaplayan]} düşünüyor…`}`;
      const siklar = e('div', { sinif: `bc-siklar ${g.kartMs > 200 ? 'gec' : ''}` }, g.sik.map((s, i) => dugme('', () => api.hamle({ tip: 'cevap', no: i }), `bc-sik ${bitti && i === g.dogru ? 'dogru' : ''} ${g.elenen.includes(i) ? 'elendi' : ''}`, { disabled: !benim || g.elenen.includes(i) })));
      [...siklar.children].forEach((b, i) => b.append(e('i', { metin: 'ABCD'[i] }), e('span', { metin: g.sik[i] })));
      siklar.style.setProperty('--gec', `${g.kartMs}ms`);
      kok.replaceChildren(skor, Y.kart, e('p', { sinif: `orta ${benim || g.bilen === ben ? 'bc-sende' : 'soluk'}`, role: 'status' }, durum, sayac ? ' ' : null, sayac), siklar);
      if (sayac) api.efekt.sayac(sayac, g.kalanMs);
    } else {
      const benim = g.asama === 'cevir' && g.sira === ben && !g.bitti;
      kok.replaceChildren(skor, e('p', { sinif: `orta ${benim ? 'bc-sende' : 'soluk'}`, role: 'status', metin: g.asama === 'donuyor' ? 'Hangi başlık çıkacak?' : benim ? 'Sıra sende: çarkı parmağınla çevir' : `Sıra: ${adlar[g.sira]}` }), e('div', { sinif: 'bc-cark' }, Y.cark.el));
      Y.cevir = (guc) => { if (api.hamle({ tip: 'cevir', guc: Math.round(guc * 100) / 100 }) === false) Y.cark.izin(true); };
      if (g.asama === 'donuyor' && g.kalanMs > DURUS) Y.cark.don(g.aci, DONUS, Math.max(0, DONUS + DURUS - g.kalanMs)); else Y.cark.koy(g.aci);
      Y.cark.izin(benim);
    }
    for (const o of yeniler) {
      const kutu = kok.querySelector(`[data-o="${o.o}"]`);
      if (o.ad === 'kart') { cal('kart'); if (g.konu > 2) cal('kalk', { gec: 1050 }); }
      else if (o.ad === 'dogru') {
        cal(o.hepsi ? 'zafer' : 'dogru'); api.titret(o.o === ben ? [40, 40, 80] : [30]);
        if (kutu) { sahne.puan(kutu, `+${o.puan}`); const k = kutu.getBoundingClientRect(); api.efekt.parcacik(k.left + k.width / 2, k.top + 20, { adet: 18, renk: BASLIKLAR[g.konu ?? 0].renk, sekil: 'yildiz', boy: 7 }); }
        if (o.o === ben || o.hepsi) api.efekt.konfeti();
        if (o.hepsi && Y.kart) sahne.damga(Y.kart, { metin: '6 rozet! +30', ton: 'yesil', ses: false });
      } else if (o.ad === 'yanlis') { cal('yanlis'); api.titret([120]); if (Y.kart) api.efekt.salla(Y.kart); }
      else if (o.ad === 'sureBitti') { cal('zil'); if (Y.kart) sahne.damga(Y.kart, { metin: 'Süre doldu!', ses: false }); }
    }
    // Kart yerleşince canlandırma sınıfı kalkar ki yeniden çizimde baştan oynamasın.
    if (yeniler.some((o) => o.ad === 'kart')) { const k = Y.kart; sonra(KART_MS, () => { k.classList.remove('canli'); k.lastChild.classList.remove('canli'); }); }
  },

  kapat() { if (!Y) return; Y.saat.forEach(clearTimeout); Y.cark.kapat(); Y = null; },
};
