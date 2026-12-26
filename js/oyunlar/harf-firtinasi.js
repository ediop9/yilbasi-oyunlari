// Harf Fırtınası: aynı harfle beş cevap, herkes aynı anda yazar. 2-6 oyuncu.
// 3+ kişide itiraz oylanır; 2 kişide oylama olamayacağından cevabın sahibi savunur.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, orta, tamsayi } from '../cekirdek/ortak.js';
import { damga } from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';
import {
  kopya, dizi, temizMetin, sade, etkinler, herkes, koltukKapat, macBitir, tazeSec, sahneYoneticisi, klavyeIzle, sayacKur, saatYaz, bekleyenYazi, hazirKutusu, kisiAdi, renk,
} from './uydur-bakalim.js';

const SURE = { harf: 2600, yaz: 90000, son: 15000, topla: 5000, kontrol2: 40000, kontrol: 60000, savunma: 20000, sonuc: 30000 };
const BOY = 40, KUTU = 5;

// ================================================================ Kurallar
const tumKategoriler = ctx => [...ctx.veri.harfFirtinasi.klasik, ...ctx.veri.harfFirtinasi.eglenceli];
function asamaKoy(d, ctx, asama, ms) { d.asama = asama; d.bitis = ctx.simdi + ms; }

// Klavye farkı yüzünden İ turunda I da geçer. C ile Ç, S ile Ş ayrıdır.
export function harfUygun(metin, harf) {
  const i = [...metin][0]?.toLocaleUpperCase('tr');
  return i === harf || (harf === 'İ' && i === 'I');
}
const gecerliYazi = (m, harf) => sade(m).length >= 2 && harfUygun(m, harf);

function turAc(d, ctx) {
  const n = d.aktif.length;
  Object.assign(d, { harf: d.harfler[d.turNo], cevaplar: dizi(n, null), gonderdi: dizi(n, false), ilk: null, itiraz: dizi(n, null), savunma: dizi(n, null),
    sonuclar: null, elPuan: dizi(n, 0), hazir: dizi(n, false) });
  asamaKoy(d, ctx, 'harf', SURE.harf);
  olayEkle(d, 'harf');
}

const itirazSay = (d, kat, hedef) => etkinler(d).filter(i => i !== hedef && d.itiraz[i]?.some(x => x[0] === kat && x[1] === hedef)).length;
const gecerliMi = (d, kat, o) => d.aktif[o] && gecerliYazi(d.cevaplar[o]?.[kat] ?? '', d.harf);

function puanla(d) {
  const n = d.aktif.length, kalan = etkinler(d).length;
  d.elPuan = dizi(n, 0);
  d.sonuclar = d.kategoriler.map((_, kat) => {
    const l = d.aktif.map((_, o) => {
      const metin = d.cevaplar[o]?.[kat] ?? '';
      if (!metin) return { metin, durum: 'bos', puan: 0 };
      if (!gecerliMi(d, kat, o)) return { metin, durum: 'harf', puan: 0 };
      const say = itirazSay(d, kat, o);
      if (kalan > 2) return { metin, durum: say >= Math.floor((kalan - 1) / 2) + 1 ? 'dustu' : 'gecerli', puan: 0 };
      return { metin, durum: !say ? 'gecerli' : d.savunma[o]?.[kat] === 'hakli' ? 'dustu' : 'israr', puan: 0 };
    });
    const iyi = l.filter(x => x.durum === 'gecerli' || x.durum === 'israr');
    for (const x of iyi) {
      x.ayni = iyi.filter(y => sade(y.metin) === sade(x.metin)).length > 1;
      x.tek = iyi.length === 1 && x.durum === 'gecerli';
      x.puan = (x.durum === 'israr' || x.ayni ? 5 : x.tek ? 15 : 10) * (kat === d.altin ? 2 : 1);
    }
    l.forEach((x, o) => { d.elPuan[o] += x.puan; });
    return l;
  });
  d.puan = d.puan.map((p, i) => p + d.elPuan[i]);
}

function kontrolAc(d, ctx) {
  asamaKoy(d, ctx, 'kontrol', etkinler(d).length === 2 ? SURE.kontrol2 : SURE.kontrol);
  olayEkle(d, 'ac');
}
function sonucAc(d, ctx) {
  puanla(d);
  asamaKoy(d, ctx, 'sonuc', SURE.sonuc);
  olayEkle(d, 'sonuc');
}
// 2 kişide itiraz alan kategoriler, sahibine göre.
const savunulacak = (d, o) => d.kategoriler.flatMap((_, kat) => (itirazSay(d, kat, o) ? [kat] : []));
const savunmaBitti = (d, o) => !savunulacak(d, o).length || d.savunma[o] !== null;

function ilerle(d, ctx) {
  if ((d.asama === 'yaz' || d.asama === 'topla') && herkes(d, i => d.gonderdi[i])) kontrolAc(d, ctx);
  else if (d.asama === 'kontrol' && herkes(d, i => d.itiraz[i] !== null)) {
    if (etkinler(d).length === 2 && !herkes(d, i => savunmaBitti(d, i))) { asamaKoy(d, ctx, 'savunma', SURE.savunma); olayEkle(d, 'itiraz'); }
    else sonucAc(d, ctx);
  } else if (d.asama === 'savunma' && herkes(d, i => savunmaBitti(d, i))) sonucAc(d, ctx);
  else if (d.asama === 'sonuc' && herkes(d, i => d.hazir[i])) sonraki(d, ctx);
  return d;
}
function sonraki(d, ctx) {
  if (d.turNo === d.harfler.length - 1) macBitir(d);
  else { d.turNo++; kategoriSec(d, ctx); turAc(d, ctx); }
}
function kategoriSec(d, ctx) {
  const v = ctx.veri.harfFirtinasi;
  const eglenceli = v.eglenceli.map(k => k.id).filter(k => !d.kullanilan.includes(k));
  const iki = tazeSec(ctx, 'eglenceli', eglenceli, 2);
  d.kullanilan.push(...iki);
  d.kategoriler = ctx.karistir([...ctx.karistir(v.klasik.map(k => k.id)).slice(0, KUTU - 2), ...iki]);
  d.altin = Math.floor(ctx.rastgele() * KUTU);
}

function gorunum(d, o, ctx) {
  const tum = tumKategoriler(ctx), son = d.asama === 'sonuc' || d.asama === 'bitti';
  const g = {
    adim: `${d.turNo}:${d.asama}`, asama: d.asama, turNo: d.turNo, toplam: d.harfler.length, harf: d.harf,
    aktif: d.aktif, puan: d.puan, kalanMs: Math.max(0, d.bitis - ctx.simdi), olaylar: d.olaylar, olayNo: d.olayNo, ilk: d.ilk, bitti: d.bitti,
    gonderdim: d.gonderdi[o], itirazVerdim: d.itiraz[o] !== null,
    tamam: d.asama === 'kontrol' ? d.itiraz.map(x => x !== null) : d.asama === 'savunma' ? d.aktif.map((_, i) => savunmaBitti(d, i)) : d.asama === 'sonuc' ? d.hazir : son ? [] : d.gonderdi,
  };
  if (d.asama !== 'harf') {                                                // çark dönerken kategoriler gizlidir
    g.altin = d.altin;
    g.kategoriler = d.kategoriler.map(id => { const k = tum.find(x => x.id === id); return { ad: k.ad, emoji: k.emoji }; });
  }
  if (d.asama === 'kontrol' || d.asama === 'savunma') {
    g.cevaplar = d.kategoriler.map((_, kat) => d.aktif.map((a, i) => ({ metin: a ? d.cevaplar[i]?.[kat] ?? '' : '', uygun: gecerliMi(d, kat, i) })));
  }
  if (d.asama === 'savunma') g.savunulacak = d.aktif.map((_, i) => savunulacak(d, i));
  if (son && d.sonuclar) {
    g.sonuclar = d.sonuclar; g.elPuan = d.elPuan;
    g.ornekler = d.kategoriler.map((id, kat) => (d.sonuclar[kat].some(x => x.puan) ? null : tum.find(x => x.id === id).ornek?.[d.harf] ?? null));
  }
  return g;
}

// ================================================================ Ekran
const S = sahneYoneticisi();
let doluluk = [];                                       // anlık: kimin kaç kutusu dolu
let sayfa = 0, itirazlar = new Set();

const katAdi = (g, i) => `${g.kategoriler[i].emoji} ${g.kategoriler[i].ad}`;
function ustKart(g) {
  return e('div', { sinif: 'kart hf-ust' }, e('div', { sinif: 'hf-harf', metin: g.harf }),
    e('div', { sinif: 'hf-bilgi' }, e('span', { sinif: 'rozet', metin: `Tur ${g.turNo + 1} / ${g.toplam}` }), S.baslik = e('strong')), S.saat = sayacKur());
}
const saatKur = (g, api) => saatYaz(S.saat, g, api);

function harfSahnesi(g, api, canli) {
  const harf = e('div', { sinif: 'hf-cark', metin: g.harf, role: 'status' });
  if (canli && !document.documentElement.classList.contains('hareket-az')) {
    // Çark yalnız süstür; harf kurucuda baştan bellidir.
    const l = 'KAMSYBTDEPGHCNOFİÇ';
    let i = 0;
    harf.classList.add('hf-doner');
    const don = () => {
      if (++i > 16) { harf.textContent = g.harf; harf.classList.replace('hf-doner', 'hf-carpar'); cal('damga'); S.api.titret(60); S.api.efekt.parcacik(...orta(harf), { adet: 22, renkler: ['#ffcf5c', '#e8944a', '#c4552d'] }); return; }
      harf.textContent = l[(i * 5 + g.turNo) % l.length];
      S.sonra(50 + i * 7, don);
    };
    don();
  }
  // Rüzgâr taşları savurur; istakadakiler tek tek yerine dizilir. Yalnız süs, harfi ele vermez.
  const taslar = (yazi, sinif) => e('div', { sinif, 'aria-hidden': 'true' }, [...yazi].map(h => e('span', { sinif: 'hf-tas', metin: h })));
  return { el: e('div', { sinif: 'hf-sahne orta' }, taslar('KASYBTDEPGHM', 'hf-ucar'), e('p', { sinif: 'rozet hf-tur', metin: `Tur ${g.turNo + 1} / ${g.toplam}` }), harf, e('p', { sinif: 'soluk', metin: 'Parmaklar klavyeye… harf geliyor!' }), taslar('FIRTINA', 'hf-raf')) };
}

function yazSahnesi(g, api) {
  const ad = `cevap:${g.turNo}`, taslak = api.ozel.al(ad) ?? [];
  const uyari = e('p', { sinif: 'uyari orta', role: 'alert' });
  let sonDolu = -1;
  const kutular = g.kategoriler.map((k, i) => {
    const b = e('input', { type: 'text', id: `hf-${i}`, maxlength: BOY, autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'next', placeholder: `${g.harf}…` });
    b.value = typeof taslak[i] === 'string' ? taslak[i] : '';
    b.addEventListener('input', () => { S.api.ozel.koy(ad, kutular.map(x => x.value.slice(0, BOY))); boya(); });
    b.addEventListener('keydown', o => {
      if (o.key !== 'Enter' || o.isComposing) return;
      o.preventDefault();
      const s = [...kutular.slice(i + 1), ...kutular.slice(0, i)].find(x => !x.value.trim());   // sonraki boş kutu, sona gelince başa döner
      if (s) s.focus(); else b.blur();
    });
    return b;
  });
  const bitti = dugme('Bitti!', () => { document.activeElement?.blur?.(); S.api.hamle({ tip: 'cevap', c: kutular.map(b => temizMetin(b.value, BOY)) }); }, 'dugme-ana genis');
  function boya() {
    let dolu = 0, yanlis = 0;
    const bos = kutular.filter(b => !b.value.trim());
    for (const b of kutular) {
      const m = temizMetin(b.value, BOY), kotu = m.length > 0 && !harfUygun(m, g.harf);
      if (sade(m).length >= 2) dolu++;
      if (kotu) yanlis++;
      b.classList.toggle('hf-kotu', kotu);
      b.enterKeyHint = bos.some(x => x !== b) ? 'next' : 'done';
    }
    uyari.textContent = yanlis ? `${g.harf} ile başlamayan cevap puan almaz.` : '';
    bitti.disabled = dolu < KUTU;
    if (dolu !== sonDolu && S.api.anlik({ t: 'd', s: dolu })) sonDolu = dolu;
  }
  const form = e('div', { sinif: 'hf-form' }, kutular.map((b, i) => e('div', { sinif: 'hf-satir' + (i === g.altin ? ' hf-altin' : ''), 'data-h': g.harf },
    e('label', { for: `hf-${i}`, metin: katAdi(g, i) + (i === g.altin ? '  ⭐ iki kat' : '') }), b)), uyari);
  const alt = e('div', { sinif: 'us-alt' }, bitti);
  const bekle = e('p', { sinif: 'soluk orta' });
  S.lamba = e('div', { sinif: 'hf-lambalar' });
  const sahneEl = e('div', { sinif: 'hf-sahne' }, ustKart(g), S.lamba, bekle, form, alt);
  klavyeIzle(S, sahneEl);
  return {
    el: sahneEl,
    yenile(y, a) {
      const kapali = y.gonderdim || y.asama === 'topla';
      form.classList.toggle('hf-kapali', kapali);
      for (const b of kutular) b.disabled = kapali;
      bitti.hidden = kapali;
      bekle.hidden = !kapali;
      bekle.textContent = y.asama === 'topla' ? 'Kalemler bırakıldı, kâğıtlar toplanıyor…' : bekleyenYazi(y, a);
      S.baslik.textContent = y.ilk === null ? `${y.harf} ile başlasın` : y.ilk === a.ben ? 'Fırtınayı sen koparttın!' : `${a.adlar[y.ilk]} bitirdi!`;
      lambaCiz(y, a);
      if (y.asama === 'yaz') { saatKur(y, a); if (!kapali) boya(); } else S.saat.hidden = true;
    },
  };
}
function lambaCiz(g, api) {
  S.lamba?.replaceChildren(...g.aktif.flatMap((a, i) => {
    if (!a || i === api.ben) return [];
    const s = g.tamam[i] ? KUTU : doluluk[i] ?? 0;
    const el = e('div', { sinif: 'hf-lamba', role: 'img', 'aria-label': `${api.adlar[i]}: ${s} kutu dolu` }, e('span', { sinif: 'us-ad', metin: api.adlar[i] }), Array.from({ length: KUTU }, (_, j) => e('i', { sinif: j < s ? 'yanik' : '' })));
    el.style.color = renk(i);
    return [el];
  }));
}

// Kategori sayfaları: kontrol ve sonuç aynı düzeni kullanır. sonDugme yalnız son sayfada görünür.
function sayfali(g, satirlar, sonDugme) {
  const baslik = e('h2', { sinif: 'hf-kat orta' }), govde = e('div', { sinif: 'hf-liste' });
  const noktalar = g.kategoriler.map((k, i) => e('button', { type: 'button', sinif: 'hf-nokta', 'aria-label': k.ad, metin: k.emoji, tikla: () => git(i) }));
  const ileri = dugme('Sonraki', () => git(sayfa + 1), 'dugme-ana genis');
  function git(i, sessiz) {
    sayfa = Math.max(0, Math.min(KUTU - 1, i));
    baslik.textContent = katAdi(g, sayfa) + (sayfa === g.altin ? '  ⭐' : '');
    noktalar.forEach((b, j) => b.classList.toggle('secili', j === sayfa));
    ileri.hidden = sayfa === KUTU - 1;
    if (sonDugme) sonDugme.hidden = sayfa !== KUTU - 1 || S.g.itirazVerdim;
    govde.replaceChildren(...satirlar(sayfa));
    if (!sessiz) S.api.titret(8);
  }
  git(sayfa, true);
  return { el: [e('div', { sinif: 'hf-noktalar' }, noktalar), baslik, govde], ileri, tazele: () => git(sayfa, true) };
}

function satir(o, metin, sag, soluk) {
  const el = e('div', { sinif: 'hf-cevap' + (soluk ? ' hf-soluk' : '') }, e('div', { sinif: 'hf-kim' }, e('small', { metin: kisiAdi(S.api, o) }), e('strong', { metin: metin || '—' })), sag);
  el.style.borderLeftColor = renk(o);
  return el;
}

function kontrolSahnesi(g) {
  const tamam = dugme('Kontrol Tamam', () => S.api.hamle({ tip: 'itiraz', l: [...itirazlar].map(x => x.split(',').map(Number)) }), 'dugme-ana genis');
  const bekle = e('p', { sinif: 'soluk orta' });
  let gonderildi = g.itirazVerdim;
  const s = sayfali(g, kat => g.cevaplar[kat].flatMap((c, o) => {
    if (!S.g.aktif[o]) return [];
    const ben = o === S.api.ben, k = `${kat},${o}`, var_ = itirazlar.has(k);
    const sag = ben || !c.uygun ? e('small', { sinif: 'soluk', metin: c.metin && !c.uygun ? `${g.harf} değil` : '' })
      : dugme(var_ ? 'İtiraz ✋' : 'İtiraz', () => {
        if (S.g.itirazVerdim) return;
        if (var_) itirazlar.delete(k); else itirazlar.add(k);
        s.tazele();
      }, 'kucuk-dugme' + (var_ ? ' secili' : ''), { 'aria-pressed': String(var_), disabled: S.g.itirazVerdim });
    return [satir(o, c.metin, sag, !c.uygun)];
  }), tamam);
  return {
    el: e('div', { sinif: 'hf-sahne' }, ustKart(g), s.el, e('div', { sinif: 'us-alt' }, s.ileri, tamam, bekle)),
    yenile(y, a) {
      S.baslik.textContent = 'Şüpheli cevap var mı?';
      if (y.itirazVerdim !== gonderildi) { gonderildi = y.itirazVerdim; s.tazele(); }
      bekle.hidden = !y.itirazVerdim;
      bekle.textContent = bekleyenYazi(y, a);
      saatKur(y, a);
    },
  };
}

function savunmaSahnesi(g, api) {
  const benim = g.savunulacak[api.ben], karar = {};
  const gonder = dugme('Savunmayı Bitir', () => S.api.hamle({ tip: 'savun', l: benim.map(k => [k, karar[k]]) }), 'dugme-ana genis', { disabled: true });
  const kartlar = benim.map(kat => {
    const sec = v => { karar[kat] = v; a.classList.toggle('secili', v === 'hakli'); b.classList.toggle('secili', v === 'israr'); gonder.disabled = !benim.every(k => karar[k]); };
    const a = dugme('Haklısın', () => sec('hakli')), b = dugme('Israr ediyorum', () => sec('israr'));
    return e('div', { sinif: 'kart' }, e('small', { sinif: 'soluk', metin: katAdi(g, kat) }), e('strong', { metin: g.cevaplar[kat][api.ben].metin }), e('div', { sinif: 'satir' }, a, b));
  });
  const form = e('div', { sinif: 'hf-form' }, e('p', { sinif: 'orta', metin: '✋ İtiraz var! Israr edersen cevap 5 puan eder.' }), kartlar, gonder);
  const bekle = e('p', { sinif: 'orta soluk', metin: 'Savunma hazırlanıyor…' });
  return {
    el: e('div', { sinif: 'hf-sahne' }, ustKart(g), form, bekle),
    yenile(y, a) {
      S.baslik.textContent = 'Hakem heyeti toplandı';
      form.hidden = y.tamam[a.ben];
      bekle.hidden = !y.tamam[a.ben];
      saatKur(y, a);
    },
  };
}

function sonucSahnesi(g, api, canli) {
  if (!g.sonuclar) return { el: e('div') };
  const bitti = g.asama === 'bitti', hazir = bitti ? null : hazirKutusu(S);
  const aciklama = x => ({ bos: 'Boş', harf: `${g.harf} değil`, dustu: 'İtirazla düştü', israr: 'Israrla geçti' }[x.durum] ?? (x.tek ? 'Tek sen!' : x.ayni ? 'Aynı cevap' : ''));
  const s = sayfali(g, kat => {
    const l = g.sonuclar[kat].flatMap((x, o) => (!g.aktif[o] && !x.metin ? [] : [
      satir(o, x.metin, e('div', { sinif: 'hf-puan' + (x.tek ? ' hf-tek' : '') }, e('b', { metin: x.puan ? `+${x.puan}` : '0' }), e('small', { metin: x.tek && o !== api.ben ? 'Tek bulan!' : aciklama(x) })), !x.puan)]));
    if (g.ornekler[kat]) l.push(e('p', { sinif: 'soluk orta', metin: `Örneğin: ${g.ornekler[kat]}` }));
    if (canli) l.forEach((x, i) => { x.classList.add('hf-cevir'); x.style.animationDelay = `${i * 60}ms`; });
    return l;
  });
  s.ileri.classList.remove('dugme-ana');
  s.ileri.textContent = 'Sonraki Kategori';
  if (canli && g.sonuclar.some(l => l[api.ben].tek)) S.sonra(300, () => { S.api.efekt.parcacik(...orta(S.kok), { sekil: 'yildiz', renk: '#ffcf5c', adet: 18 }); });
  return {
    el: e('div', { sinif: 'hf-sahne' }, bitti ? null : ustKart(g),
      e('div', { sinif: 'kart hf-toplam' }, e('strong', { metin: bitti ? 'Son turda' : 'Bu turda' }), e('span', {}, g.aktif.flatMap((a, i) => (a || g.elPuan[i] ? [e('span', { metin: `${kisiAdi(api, i)} +${g.elPuan[i]}` })] : [])))),
      s.el, e('div', { sinif: 'us-alt hf-iki' }, s.ileri, hazir?.el)),
    yenile(y, a) {
      if (bitti) return;
      S.baslik.textContent = 'Puanlar';
      S.saat.hidden = true;
      hazir.yenile(y, a);
    },
  };
}

export default {
  id: 'harf-firtinasi', ad: 'Harf Fırtınası', emoji: '🌪️', ozet: 'Tek harf, beş kategori, az zaman.',
  nasil: 'Herkes aynı harfle başlayan beş cevabı aynı anda yazar. İlk bitiren düğmeye basar, diğerlerine 15 saniye kalır. Farklı cevap 10, aynı cevap 5, yalnız senin bulabildiğin cevap 15 puandır. Şüpheli cevaba itiraz edebilirsiniz.',
  uzaktan: 'tam', sahne: 'sakin', veri: './veri/icerik-d.json', enAz: 2, enCok: 6,
  ayarlar: [{ id: 'tur', ad: 'Tur sayısı', varsayilan: 0, secenekler: [{ deger: 0, ad: 'Otomatik' }, { deger: 3, ad: '3' }, { deger: 5, ad: '5' }] }],

  yeniMac(ayarlar, ctx) {
    const n = ctx.oyuncuSayisi, tur = ayarlar.tur || (n <= 3 ? 4 : 3);
    const d = { turNo: 0, harfler: tazeSec(ctx, 'harf', ctx.veri.harfFirtinasi.harfler, tur), kullanilan: [], aktif: dizi(n, true), puan: dizi(n, 0), olaylar: [], olayNo: 0, bitti: null };
    kategoriSec(d, ctx);
    turAc(d, ctx);
    return d;
  },

  hamle(d0, o, h, ctx) {
    const d = kopya(d0);
    if (!d.aktif[o]) return null;
    if (h.tip === 'cevap' && (d.asama === 'yaz' || d.asama === 'topla') && !d.gonderdi[o]) {
      if (!Array.isArray(h.c) || h.c.length !== KUTU) return null;
      const c = h.c.map(x => temizMetin(x, BOY));
      if (d.asama === 'yaz' && c.some(x => sade(x).length < 2)) return null;
      d.cevaplar[o] = c;
      d.gonderdi[o] = true;
      if (d.asama === 'yaz' && d.ilk === null) {
        d.ilk = o;
        d.bitis = Math.min(d.bitis, ctx.simdi + SURE.son);
        olayEkle(d, 'bitti', { k: o });
      }
      return ilerle(d, ctx);
    }
    if (h.tip === 'itiraz' && d.asama === 'kontrol' && d.itiraz[o] === null) {
      if (!Array.isArray(h.l) || h.l.length > 25) return null;
      const gorulen = new Set();
      for (const x of h.l) {
        if (!Array.isArray(x) || x.length !== 2 || !tamsayi(x[0], 0, KUTU - 1) || !tamsayi(x[1], 0, d.aktif.length - 1) || x[1] === o || gorulen.has(String(x))) return null;
        gorulen.add(String(x));
      }
      // Boş, zaten geçersiz ya da o sırada ayrılmış birine yapılan itiraz sessizce düşer.
      d.itiraz[o] = h.l.filter(x => gecerliMi(d, x[0], x[1]));
      return ilerle(d, ctx);
    }
    if (h.tip === 'savun' && d.asama === 'savunma' && d.savunma[o] === null) {
      const k = savunulacak(d, o);
      if (!k.length || !Array.isArray(h.l) || h.l.length !== k.length) return null;
      const s = {};
      for (const x of h.l) {
        if (!Array.isArray(x) || !k.includes(x[0]) || x[0] in s || (x[1] !== 'hakli' && x[1] !== 'israr')) return null;
        s[x[0]] = x[1];
      }
      d.savunma[o] = s;
      return ilerle(d, ctx);
    }
    if (h.tip === 'hazir' && d.asama === 'sonuc' && !d.hazir[o]) { d.hazir[o] = true; return ilerle(d, ctx); }
    return null;
  },

  zaman(d0, ctx) {
    if (d0.bitti || ctx.simdi < d0.bitis) return null;
    const d = kopya(d0);
    if (d.asama === 'harf') { asamaKoy(d, ctx, 'yaz', SURE.yaz); olayEkle(d, 'yaz'); }
    else if (d.asama === 'yaz') asamaKoy(d, ctx, 'topla', SURE.topla);
    else if (d.asama === 'topla') kontrolAc(d, ctx);
    else if (d.asama === 'kontrol') { d.itiraz = d.itiraz.map(x => x ?? []); ilerle(d, ctx); }
    else if (d.asama === 'savunma') sonucAc(d, ctx);
    else if (d.asama === 'sonuc') sonraki(d, ctx);
    return d;
  },

  ayril(d0, o, ctx) {
    const d = kopya(d0);
    return koltukKapat(d, o) ? d : ilerle(d, ctx);
  },

  gorunum,

  ciz(kok, g, api) {
    const olaylar = api.yeniOlaylar(g.olaylar), oldu = ad => olaylar.some(o => o.ad === ad);
    const as = g.asama === 'topla' ? 'yaz' : g.asama, anahtar = `${g.turNo}:${as}`;
    const degisti = S.anahtar !== anahtar || S.kok !== kok;
    if (degisti) {
      sayfa = 0;
      if (as === 'harf' || as === 'yaz') { doluluk = []; itirazlar = new Set(); }
      S.lamba = null;
    }
    S.ciz(kok, g, api, anahtar, () => (as === 'harf' ? harfSahnesi(g, api, oldu('harf')) : as === 'yaz' ? yazSahnesi(g, api) : as === 'kontrol' ? kontrolSahnesi(g)
      : as === 'savunma' ? savunmaSahnesi(g, api) : sonucSahnesi(g, api, oldu('sonuc'))));
    S.serit.el.hidden = as === 'yaz';                      // klavye açıkken yer kalsın; lambalar aynı bilgiyi taşır
    if (degisti) {
      scrollTo(0, 0);
      if (as === 'yaz' && oldu('yaz')) kok.querySelector('input')?.focus({ preventScroll: true });
    }
    if (oldu('ac') || oldu('itiraz')) { cal('zil'); api.titret(60); }
    const b = olaylar.find(o => o.ad === 'bitti');
    if (b && g.asama === 'yaz') {
      api.efekt.parcacik(20, orta(S.saat)[1] + 40, { adet: 30, hiz: 420, sekil: 'serit', boy: 9, yercekimi: 60, omur: 1100, renkler: ['#c4552d', '#e8944a', '#ffcf5c'] });
      cal('ruzgar'); if (b.k !== api.ben) { api.titret([80, 40, 80]); damga(kok.querySelector('.hf-ust'), { metin: '15 saniye!', ton: 'sari', titresim: false }); }
    }
  },

  otomatik(g, api) {
    if (g.asama !== 'topla' || g.gonderdim || S.sonTopla === g.adim) return;
    S.sonTopla = g.adim;
    const t = api.ozel.al(`cevap:${g.turNo}`) ?? [];
    api.hamle({ tip: 'cevap', c: Array.from({ length: KUTU }, (_, i) => temizMetin(t[i] ?? '', BOY)) });
  },

  anlik(kok, oyuncu, olay, api) {
    if (S.kok !== kok || olay.t !== 'd' || !tamsayi(olay.s, 0, KUTU)) return;
    doluluk[oyuncu] = olay.s;
    if (S.g?.asama === 'yaz') lambaCiz(S.g, api);
  },
  kapat() { S.kapat(); S.sonTopla = null; S.lamba = null; doluluk = []; },
};
