// Çarkıfelek (2-6 oyuncu): çarkı çevir, sessiz harf söyle, cümleyi bil. Süre sınırı yoktur.
// Cümlenin kapalı harfleri görünüme konmaz; çarkın sonucunu kurucu seçer.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, sonrakiKoltuk, orta } from '../cekirdek/ortak.js';
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';
import { carkKur, hedefAci, DONUS } from './cark.js';
import { SOZLER, duzelt } from './carkifelek-sozler.js';

export const SESLI = [...'AEIİOÖUÜ'], SESSIZ = [...'BCÇDFGĞHJKLMNPRSŞTVYZ'];
export const SESLI_UCRET = 200, BILME = 500;
const DURUS = 900, SATIR = 13;
const PALET = ['#c2263a', '#1f6fd0', '#e0861a', '#2a9850', '#7c43c8', '#0f94a3', '#d13c86'];
// Sayı: puan. iflas: tur puanı gider. pas: sıra geçer. simit: iflastan bir kez korur.
export const DILIM = ['iflas', 1000, 200, 400, 150, 'pas', 300, 600, 100, 'simit', 250, 500, 350, 750, 300, 1000];
const INCE = 10; // iflas ve iki yanindaki 1000 cok incedir; gelme olasiligi genislikle orantilidir
export const GENIS = DILIM.map((x) => (x === 'iflas' || x === 1000 ? INCE : (360 - 3 * INCE) / (DILIM.length - 3)));
const dilimSec = (r) => { let x = r * 360; const i = GENIS.findIndex((g) => (x -= g) < 0); return i < 0 ? DILIM.length - 1 : i; };
const AD = { iflas: 'İFLAS', pas: 'PAS', simit: 'CAN\nSİMİDİ' };

export function satirla(s) {
  const l = [''];
  for (const k of s.split(' ')) { if (l.at(-1) && l.at(-1).length + 1 + k.length > SATIR) l.push(k); else l[l.length - 1] += (l.at(-1) ? ' ' : '') + k; }
  return l;
}

// ---------------------------------------------------------------- kurallar

const say = (d, h) => [...d.soz].filter((c) => c === h).length;
const kapali = (d, l) => l.some((h) => d.soz.includes(h) && !d.harf.includes(h));
const sonraki = (d, i) => sonrakiKoltuk(i, d.oyunda.length, (k) => d.oyunda[k]);
const hepsiHazir = (d, ctx) => d.oyunda.every((o, i) => !o || d.hazir[i] || !ctx.bagli[i]);

function turKur(d, ctx) {
  const n = d.oyunda.length;
  d.turNo++;
  const eski = ctx.hafiza?.al('cikan') ?? [];
  let l = SOZLER.map((_, i) => i).filter((i) => !eski.includes(i) && !d.cikan.includes(i));
  if (!l.length) { l = SOZLER.map((_, i) => i).filter((i) => !d.cikan.includes(i)); ctx.hafiza?.koy('cikan', []); }
  const i = l[Math.floor(ctx.rastgele() * l.length)];
  d.cikan.push(i);
  ctx.hafiza?.koy('cikan', [...(ctx.hafiza.al('cikan') ?? []), i]);
  const bas = (d.baslayan + d.turNo - 1) % n;
  Object.assign(d, { soz: SOZLER[i].s, kat: SOZLER[i].kat, harf: [], para: Array(n).fill(0), simit: Array(n).fill(false), hazir: Array(n).fill(false), asama: 'cevir', bulan: null, kazanc: 0, dilim: null, sira: d.oyunda[bas] ? bas : sonraki(d, bas) });
  olayEkle(d, 'yeniTur');
  return d;
}

function siraGec(d) { d.sira = sonraki(d, d.sira); d.asama = 'cevir'; return d; }

function bildi(d, o) {
  d.kazanc = d.para[o] + BILME;
  d.kasa[o] += d.kazanc;
  d.bulan = o;
  d.asama = 'sonuc';
  olayEkle(d, 'bildi', { o });
  return d;
}

function carkDurdu(d) {
  const x = DILIM[d.dilim], o = d.sira;
  if (x === 'iflas') {
    if (d.simit[o]) { d.simit[o] = false; d.asama = 'cevir'; olayEkle(d, 'kurtuldu', { o }); return d; }
    olayEkle(d, 'iflas', { o, giden: d.para[o] });
    d.para[o] = 0;
    return siraGec(d);
  }
  if (x === 'pas') { olayEkle(d, 'pas', { o }); return siraGec(d); }
  if (x === 'simit') {
    olayEkle(d, 'simit', { o, vardi: d.simit[o] });
    if (d.simit[o]) d.para[o] += 200;
    d.simit[o] = true;
    d.asama = 'cevir';
    return d;
  }
  d.asama = 'harf';
  return d;
}

function macBitir(d) {
  const l = d.oyunda.flatMap((o, i) => (o ? [i] : [])), en = Math.max(...l.map((i) => d.kasa[i]));
  d.bitti = { kazananlar: l.filter((i) => d.kasa[i] === en), puanlar: [...d.kasa] };
  return d;
}
const ilerle = (d, ctx) => (d.turNo >= d.toplam ? macBitir(d) : turKur(d, ctx));

// ---------------------------------------------------------------- çizim

let Y = null;
const sonra = (ms, is) => { const y = Y; Y.saat.push(setTimeout(() => { if (Y === y) is(); }, ms)); };
const dilimler = () => { let r = 0; return DILIM.map((x, i) => ({ gen: GENIS[i], ...(x === 1000 ? { yazi: '1000', renk: '#f0b51e', yaziRenk: '#3a1500' } : x === 'iflas' ? { yazi: AD.iflas, renk: '#15161d', yaziRenk: '#ff6a6a' } : x === 'pas' ? { yazi: AD.pas, renk: '#e9e4d6', yaziRenk: '#2a1a00' } : x === 'simit' ? { yazi: AD.simit, renk: '#d99a1c', simge: '🛟' } : { yazi: String(x), renk: PALET[r++ % PALET.length] }) })); };

function panoCiz(g) {
  let i = 0;
  const yeni = Y.yeni;
  Y.yeni = null;
  return e('div', { sinif: 'cf-pano' }, e('p', { sinif: 'cf-kat', metin: g.kat }),
    e('div', { sinif: 'cf-satirlar', 'aria-label': g.desen.map((c) => c ?? 'boş').join(' ') }, g.satir.map((boy) => {
      const s = e('div', { sinif: 'cf-satir' }, Array.from({ length: boy }, (_, j) => {
        const c = g.desen[i + j], k = e('span', { sinif: c === ' ' ? 'ara' : `cf-goz ${c ? 'dolu' : ''} ${g.kacan.includes(i + j) ? 'kacan' : ''}`, metin: c === ' ' ? '' : c ?? '' });
        if (yeni && c === yeni) { k.classList.add('acildi'); k.style.animationDelay = `${(Y.sayac = (Y.sayac ?? -1) + 1) * 130}ms`; }
        return k;
      }));
      i += boy + 1; // satır sonundaki boşluk
      return s;
    })));
}

function tuslar(g, api, l, sinif, acik) {
  return e('div', { sinif: `cf-tuslar ${sinif}` }, l.map((h) => {
    const d = g.harf.find((x) => x.h === h);
    return e('button', { type: 'button', sinif: `cf-tus ${d ? (d.var ? 'var' : 'yok') : ''}`, disabled: !!d || !acik, metin: h, tikla: () => { Y.sesliAc = false; api.hamle({ tip: 'harf', harf: h }); } });
  }));
}

function cozFormu(api, yeniden) {
  const giris = e('input', { type: 'text', maxlength: 80, placeholder: 'Cümlenin tamamını yaz', 'aria-label': 'Cümle tahmini', autocomplete: 'off', enterkeyhint: 'send' });
  giris.value = Y.yazi ?? '';
  giris.addEventListener('input', () => { Y.yazi = giris.value; });
  const yolla = () => { if (!duzelt(giris.value)) { giris.focus(); return; } Y.coz = false; Y.yazi = ''; api.hamle({ tip: 'coz', metin: giris.value }); };
  giris.addEventListener('keydown', (o) => { if (o.key === 'Enter') yolla(); });
  if (Y.odak) { Y.odak = false; sonra(0, () => giris.focus()); }
  return e('div', { sinif: 'kart' }, giris, e('div', { sinif: 'satir' }, dugme('Vazgeç', () => { Y.coz = false; yeniden(); }), dugme('Söyle', yolla, 'dugme-ana')), e('p', { sinif: 'soluk kucuk', metin: 'Yanlış olursa sıra geçer. Büyük-küçük harf fark etmez.' }));
}

export default {
  id: 'carkifelek', ad: 'Çarkıfelek', emoji: '🎡', ozet: 'Çarkı çevir, harfi söyle, cümleyi ilk sen bil!',
  nasil: 'Sıran gelince çarkı çevir ve bir sessiz harf söyle: harf cümlede kaç kez geçiyorsa çarktaki puan o kadar katlanır ve sıra sende kalır. Harf yoksa, PAS gelirse sıra geçer; İFLAS o turdaki puanını siler, can simidi seni bir kez kurtarır. 200 puana sesli harf alabilirsin. Cümleyi bilen o turdaki puanını ve 500 ek puanı kasasına koyar, diğerlerinin tur puanı silinir.',
  uzaktan: 'tam', veri: null, enAz: 2, enCok: 6, sonBekle: 2600,
  ayarlar: [{ id: 'tur', ad: 'Kaç cümle?', secenekler: [2, 4, 6, 10].map((n) => ({ deger: n, ad: String(n) })), varsayilan: 4 }],

  yeniMac(a, ctx) {
    const n = ctx.oyuncuSayisi;
    return turKur({ toplam: [2, 4, 6, 10].includes(a.tur) ? a.tur : 4, turNo: 0, baslayan: ctx.baslayan % n, oyunda: Array(n).fill(true), kasa: Array(n).fill(0), cikan: [], aci: 0, bitis: 0, donusNo: 0, olayNo: 0, olaylar: [], bitti: null }, ctx);
  },

  hamle(d, o, h, ctx) {
    if (!d.oyunda[o] || d.bitti) return null;
    if (d.asama === 'sonuc') {
      if (h.tip !== 'hazir' || d.hazir[o]) return null;
      d.hazir[o] = true;
      return hepsiHazir(d, ctx) ? ilerle(d, ctx) : d;
    }
    if (d.sira !== o || d.asama === 'donuyor') return null;
    if (h.tip === 'cevir') {
      if (d.asama !== 'cevir' || !kapali(d, SESSIZ)) return null;
      d.dilim = dilimSec(ctx.rastgele());
      d.aci = hedefAci(d.aci, d.dilim, GENIS, ctx.rastgele, Number.isFinite(h.guc) ? h.guc : 0.5);
      d.donusNo++;
      d.asama = 'donuyor';
      d.bitis = ctx.simdi + DONUS + DURUS;
      return d;
    }
    if (h.tip === 'harf') {
      const sesli = SESLI.includes(h.harf);
      if ((!sesli && !SESSIZ.includes(h.harf)) || d.harf.includes(h.harf)) return null;
      if (sesli) {
        const ucret = kapali(d, SESSIZ) ? SESLI_UCRET : 0; // sessiz harf bitince sesliler bedava
        if (d.asama !== 'cevir' || d.para[o] < ucret) return null;
        d.para[o] -= ucret;
      } else if (d.asama !== 'harf') return null;
      const adet = say(d, h.harf), kazanc = sesli ? 0 : adet * DILIM[d.dilim];
      d.harf.push(h.harf);
      d.para[o] += kazanc;
      olayEkle(d, 'harf', { o, harf: h.harf, adet, kazanc });
      if (!kapali(d, SESLI) && !kapali(d, SESSIZ)) return bildi(d, o);
      if (!adet) return siraGec(d);
      d.asama = 'cevir';
      return d;
    }
    if (h.tip === 'coz') {
      const k = duzelt(h.metin);
      if (!k) return null;
      if (k.replaceAll(' ', '') === d.soz.replaceAll(' ', '')) return bildi(d, o);
      olayEkle(d, 'yanlisCoz', { o, metin: k.slice(0, 60) });
      return siraGec(d);
    }
    return null;
  },

  zaman(d, ctx) {
    if (d.bitti) return null;
    if (d.asama === 'donuyor') return ctx.simdi >= d.bitis ? carkDurdu(d) : null;
    return d.asama === 'sonuc' && d.hazir.some(Boolean) && hepsiHazir(d, ctx) ? ilerle(d, ctx) : null;
  },

  ayril(d, o) {
    d.oyunda[o] = false;
    if (d.oyunda.filter(Boolean).length < 2) return macBitir(d);
    if (d.asama !== 'sonuc' && d.sira === o) siraGec(d);
    return d;
  },

  gorunum(d, o, ctx) {
    const son = d.asama === 'sonuc', l = [...d.soz];
    return {
      asama: d.asama, adim: `${d.turNo}:${d.asama}:${d.harf.length}:${d.sira}:${d.donusNo}`, turNo: d.turNo, toplam: d.toplam, sira: d.sira, siraSende: !d.bitti && d.sira === o && (d.asama === 'cevir' || d.asama === 'harf'),
      kat: d.kat, satir: satirla(d.soz).map((s) => s.length), desen: l.map((c) => (c === ' ' || son || d.harf.includes(c) ? c : null)), kacan: son ? l.flatMap((c, i) => (c !== ' ' && !d.harf.includes(c) ? [i] : [])) : [],
      harf: d.harf.map((x) => ({ h: x, var: d.soz.includes(x) })), sessizVar: kapali(d, SESSIZ), sesliVar: kapali(d, SESLI), para: d.para, kasa: d.kasa, simit: d.simit, dilim: d.dilim, aci: d.aci,
      kalanMs: d.asama === 'donuyor' ? Math.max(0, d.bitis - ctx.simdi) : 0, bulan: d.bulan, kazanc: d.kazanc, hazir: d.hazir, oyunda: d.oyunda, olaylar: d.olaylar, olayNo: d.olayNo, bitti: d.bitti,
    };
  },

  ciz(kok, g, api) {
    const { ben, adlar } = api, yeniden = () => this.ciz(kok, g, api);
    if (!Y || Y.kok !== kok) {
      this.kapat();
      Y = { kok, saat: [], cark: carkKur({ dilimler: dilimler(), cevir: (guc) => Y.cevir?.(guc) }) };
      Y.cark.koy(g.aci);
    }
    if (Y.tur !== g.turNo) Object.assign(Y, { tur: g.turNo, coz: false, sesliAc: false, yazi: '' });
    const yeniler = api.yeniOlaylar(g.olaylar), acilan = yeniler.filter((o) => o.ad === 'harf' && o.adet).at(-1);
    if (acilan) { Y.yeni = acilan.harf; Y.sayac = -1; }
    const oynar = g.siraSende, x = g.dilim === null ? null : DILIM[g.dilim];
    const skor = e('div', { sinif: 'cf-skor' }, adlar.map((a, i) => e('div', { sinif: `${g.asama !== 'sonuc' && g.sira === i ? 'sirada' : ''} ${g.oyunda[i] ? '' : 'yok'}`, 'data-o': i },
      e('small', { metin: `${i === ben ? 'Sen' : a}${g.simit[i] ? ' 🛟' : ''}` }), e('b', { metin: g.para[i] }), e('small', { metin: `Kasa ${g.kasa[i]}` }))));
    const pano = panoCiz(g), parca = [skor, e('p', { sinif: 'soluk kucuk orta', metin: `Cümle ${g.turNo}/${g.toplam}` }), pano];
    let sar = null;
    if (g.asama === 'sonuc') {
      parca.push(e('div', { sinif: 'kart orta' }, e('p', { sinif: 'baslik', metin: g.bulan === ben ? 'Bildin! 🎉' : `${adlar[g.bulan]} bildi!` }), e('p', { metin: `Kasaya giren: ${g.kazanc} puan` })));
      if (!g.bitti) parca.push(g.hazir[ben] ? e('p', { sinif: 'orta soluk nabiz', metin: 'Diğerleri bekleniyor…' }) : dugme(g.turNo >= g.toplam ? 'Sonucu gör' : 'Sıradaki cümle', () => api.hamle({ tip: 'hazir' }), 'dugme-ana genis'));
    } else if (g.asama === 'harf') {
      parca.push(e('div', { sinif: 'cf-deger' }, e('b', { metin: x }), e('span', { metin: oynar ? 'Bir sessiz harf seç' : `${adlar[g.sira]} harf seçiyor…` })), tuslar(g, api, SESSIZ, '', oynar));
    } else if (Y.coz && oynar) parca.push(cozFormu(api, yeniden));
    else if (Y.sesliAc && oynar) {
      parca.push(e('p', { sinif: 'orta', metin: g.sessizVar ? `Hangi sesli harfi alıyorsun? (${SESLI_UCRET} puan)` : 'Yalnız sesli harfler kaldı, bedava!' }), tuslar(g, api, SESLI, 'sesli', true), dugme('Vazgeç', () => { Y.sesliAc = false; yeniden(); }, 'genis'));
    } else {
      sar = e('div', { sinif: 'cf-cark' }, Y.cark.el);
      parca.push(e('p', { sinif: `orta ${oynar ? 'cf-sende' : 'soluk'}`, role: 'status', metin: g.asama === 'donuyor' ? (g.sira === ben ? 'Dönüyor…' : `${adlar[g.sira]} çevirdi…`) : oynar ? (g.sessizVar ? 'Sıra sende: çarkı parmağınla çevir' : 'Sessiz harf kalmadı: sesli al ya da cümleyi bil') : `Sıra: ${adlar[g.sira]}` }), sar);
      if (oynar) parca.push(e('div', { sinif: 'satir' }, dugme(g.sessizVar ? `Sesli al (${SESLI_UCRET})` : 'Sesli harf (bedava)', () => { Y.sesliAc = true; yeniden(); }, '', { disabled: !g.sesliVar || (g.sessizVar && g.para[ben] < SESLI_UCRET) }), dugme('💡 Cümleyi biliyorum', () => { Y.coz = Y.odak = true; yeniden(); })));
    }
    kok.replaceChildren(...parca);
    Y.cevir = (guc) => { if (api.hamle({ tip: 'cevir', guc: Math.round(guc * 100) / 100 }) === false) Y.cark.izin(true); };
    if (g.asama === 'donuyor' && g.kalanMs > DURUS) Y.cark.don(g.aci, DONUS, Math.max(0, DONUS + DURUS - g.kalanMs)); else Y.cark.koy(g.aci);
    Y.cark.izin(!!sar && oynar && g.asama === 'cevir' && g.sessizVar);
    for (const o of yeniler) {
      const kim = o.o === ben ? 'Sen' : adlar[o.o], kutu = kok.querySelector(`[data-o="${o.o}"]`);
      if (o.ad === 'harf') {
        if (o.adet) {
          for (let i = 0; i < Math.min(o.adet, 8); i++) cal('puan', { gec: i * 130, hiz: 1 + i * 0.06 });
          api.titret([20, 30, 20]);
          kok.querySelectorAll('.acildi').forEach((y) => api.efekt.parcacik(...orta(y), { adet: 6, renk: '#ffcf5c', sekil: 'yildiz', boy: 6 }));
          if (o.kazanc && kutu) sahne.puan(kutu, `+${o.kazanc}`);
        } else { cal('yanlis'); api.titret([90]); sahne.damga(pano, { metin: `${o.harf} yok!`, renk: 'kirmizi' }); }
      } else if (o.ad === 'iflas') { cal('iflas'); api.titret([120, 60, 200]); api.efekt.salla(pano); sahne.damga(pano, { metin: o.giden ? `İFLAS! −${o.giden}` : 'İFLAS!', ses: false }); }
      else if (o.ad === 'pas') { cal('dus'); sahne.damga(pano, { metin: `${kim}: PAS`, ton: 'sari', ses: false }); }
      else if (o.ad === 'kurtuldu') { cal('dogru'); sahne.damga(pano, { metin: 'Can simidi kurtardı!', ton: 'yesil', ses: false }); }
      else if (o.ad === 'simit') { cal('puan'); sahne.damga(pano, { metin: o.vardi ? '+200 puan' : '🛟 Can simidi!', ton: 'yesil', ses: false }); }
      else if (o.ad === 'yanlisCoz') { cal('yanlis'); sahne.damga(pano, { metin: `${kim} bilemedi!`, ses: false }); }
      else if (o.ad === 'bildi') { cal('dogru', { gec: 250 }); sonra(300, () => api.efekt.konfeti()); }
      else if (o.ad === 'yeniTur') cal('kart');
    }
  },

  kapat() { if (!Y) return; Y.saat.forEach(clearTimeout); Y.cark.kapat(); Y = null; },
};
