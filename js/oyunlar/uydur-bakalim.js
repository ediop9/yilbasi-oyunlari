// Uydur Bakalım: tuhaf soruya herkes bir yalan uydurur, sonra gerçek cevap aranır. 2-6 oyuncu.
// Bilinen sınır: soru bankası her telefondadır; dosyayı açıp bakan cevabı bulabilir. Görünüm ise açılıştan
// önce cevabı, seçeneklerin türünü ve yazarlarını taşımaz.
import { e, dugme } from '../cekirdek/arayuz.js';
import { olayEkle, orta } from '../cekirdek/ortak.js';
import * as sahne from '../cekirdek/sahne.js';
import { cal } from '../cekirdek/ses.js';

// ================================================================ Üç oyunun ortak yardımcıları
export const kopya = x => JSON.parse(JSON.stringify(x));
export const dizi = (n, x) => Array.from({ length: n }, () => x);

export function temizMetin(s, enCok) {
  if (typeof s !== 'string' || s.length > enCok * 4) return '';
  return s.replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, enCok).trim();
}
// Yalnız karşılaştırma için: "Çam Ağacı" -> "camagaci"
export const sade = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[^a-z0-9]/g, '');

export const etkinler = d => d.aktif.flatMap((a, i) => (a ? [i] : []));
export const herkes = (d, kosul) => etkinler(d).every(kosul);

// Oyuncu ayrıldı: yeterli kişi kalmadıysa maçı bitirir (true).
export function koltukKapat(d, o) {
  d.aktif[o] = false;
  if (etkinler(d).length >= 2) return false;
  d.asama = 'bitti';
  d.bitti = { kazananlar: [], puanlar: [...d.puan], gecersiz: true };
  return true;
}
export function macBitir(d) {
  const enCok = Math.max(...etkinler(d).map(i => d.puan[i]));
  d.asama = 'bitti';
  d.bitti = { kazananlar: etkinler(d).filter(i => d.puan[i] === enCok), puanlar: [...d.puan] };
}

// Havuzdan daha önce çıkmamış n öğe; yetmezse hafızayı sıfırlar.
export function tazeSec(ctx, ad, kimlikler, n) {
  let eski = ctx.hafiza?.al(ad) ?? [];
  let aday = kimlikler.filter(k => !eski.includes(k));
  if (aday.length < n) { eski = []; aday = kimlikler; }
  const s = ctx.karistir(aday).slice(0, n);
  ctx.hafiza?.koy(ad, [...eski, ...s]);
  return s;
}

const RENK = ['#ffcf5c', '#7fb8ff', '#ff8f9a', '#6fdca4', '#d0a2ff', '#ffb27a'];
export const renk = i => RENK[i % RENK.length];

// Üstteki puan şeridi. tamam[i]: o oyuncu bu aşamada işini bitirdi.
export function seritKur(n) {
  const cipler = Array.from({ length: n }, (_, i) => {
    const c = { isim: e('span', { sinif: 'us-ad' }), puan: e('b'), im: e('span', { sinif: 'us-im', 'aria-hidden': 'true' }) };
    const nokta = e('i', { sinif: 'us-nokta' });
    nokta.style.background = renk(i);
    c.el = e('div', { sinif: 'us-cip' }, nokta, c.isim, c.im, c.puan);
    return c;
  });
  const el = e('div', { sinif: `us-serit us-${n > 3 ? 'cok' : 'az'}` }, cipler.map(c => c.el));
  return {
    el, cipler,
    yenile(g, api, puan = g.puan) {
      cipler.forEach((c, i) => {
        c.isim.textContent = i === api.ben ? 'Sen' : api.adlar[i];
        c.puan.textContent = puan[i];
        c.durum = !g.aktif[i] ? '' : api.bagli?.[i] === false ? '📵' : g.tamam?.[i] ? '✓' : '';
        c.im.textContent = c.durum || (c.yaziyor > performance.now() ? '✍️' : '');
        c.el.classList.toggle('us-cikti', !g.aktif[i]);
      });
    },
    yaziyor(i) {
      const c = cipler[i];
      if (!c || c.durum) return;
      c.yaziyor = performance.now() + 2600;
      c.im.textContent = '✍️';
      setTimeout(() => { if (!c.durum && c.yaziyor <= performance.now()) c.im.textContent = ''; }, 2700);
    },
  };
}

// Sahne yöneticisi: anahtar değişmedikçe ekran yeniden kurulmaz, yalnız yenilenir (imleç ve klavye korunur).
export function sahneYoneticisi() {
  const s = { kok: null, anahtar: null, g: null, api: null, oto: null, serit: null, sahne: null, saatler: new Set() };
  s.sonra = (ms, is) => { const z = setTimeout(() => { s.saatler.delete(z); is(); }, ms); s.saatler.add(z); };
  s.temizle = () => { for (const z of s.saatler) clearTimeout(z); s.saatler.clear(); };
  s.ciz = (kok, g, api, anahtar, kur) => {
    s.g = g; s.api = api;
    if (s.kok !== kok) { s.kok = kok; s.anahtar = null; s.oto = null; s.serit = seritKur(api.adlar.length); }
    const yeni = s.anahtar !== anahtar;
    if (yeni) {
      s.temizle();
      s.cozKlavye?.();
      s.anahtar = anahtar;
      s.sahne = kur();
      kok.replaceChildren(s.serit.el, s.sahne.el);
    }
    s.serit.yenile(g, api, s.puanGoster ?? g.puan);
    s.sahne.yenile?.(g, api);
    return yeni;
  };
  s.kapat = () => { s.temizle(); s.cozKlavye?.(); Object.assign(s, { kok: null, anahtar: null, g: null, api: null, oto: null, serit: null, sahne: null, puanGoster: null }); };
  // En çok 2 saniyede bir "yazıyor" haberi; metin taşımaz.
  let sonHaber = 0;
  s.yaziyorum = () => { const an = performance.now(); if (an - sonHaber > 2000) { sonHaber = an; s.api?.anlik({ t: 'y' }); } };
  return s;
}

// Telefon klavyesi açılınca sahne, görünen alanı tam kaplayan bir panele dönüşür (.us-klavye). Klavyenin sayfayı
// küçülttüğü de yalnız örttüğü de olur; ikisinde de doğru ölçü visualViewport'tur. s.cozKlavye dinlemeyi bırakır.
export function klavyeIzle(s, sahne) {
  s.cozKlavye?.();
  const vv = window.visualViewport;
  if (!vv) return;
  const yazan = () => (sahne.contains(document.activeElement) && document.activeElement.tagName === 'INPUT' ? document.activeElement : null);
  const olc = () => {
    const kutu = yazan(), acik = !!kutu?.getClientRects().length && !kutu.disabled && vv.height < 520 && vv.scale < 1.1, yeni = acik && !sahne.classList.contains('us-klavye');
    sahne.style.setProperty('--us-yuk', `${Math.round(vv.height)}px`);
    sahne.style.setProperty('--us-ust', `${Math.round(vv.offsetTop)}px`);
    sahne.classList.toggle('us-klavye', acik);
    if (yeni) kutu.scrollIntoView({ block: 'center' });
  };
  const sonra = () => setTimeout(olc, 60);                 // kutudan kutuya geçerken panel kapanıp açılmasın
  vv.addEventListener('resize', olc); vv.addEventListener('scroll', olc);
  sahne.addEventListener('focusin', sonra); sahne.addEventListener('focusout', sonra);
  s.cozKlavye = () => { vv.removeEventListener('resize', olc); vv.removeEventListener('scroll', olc); s.cozKlavye = null; };
}

export const kisiAdi = (api, i) => (i === api.ben ? 'Sen' : api.adlar[i]);
export const sayacKur = () => e('span', { sinif: 'sayac us-sayac', 'aria-label': 'Kalan süre' });
// Biri ya da bu telefon koptuğunda maç saati durur; sayaç da ⏸ gösterir, dönünce sürer.
export function saatYaz(el, g, api) {
  api.efekt.sayac(el, g.kalanMs, api.alindi, () => api.cevrimici === false || g.aktif.some((a, i) => a && api.bagli?.[i] === false));
}
export function bekleyenYazi(g, api) {
  const l = g.aktif.flatMap((a, i) => (a && !g.tamam[i] && i !== api.ben ? [api.adlar[i]] : []));
  return l.length > 2 ? `${l.length} kişi bekleniyor…` : l.length ? `${l.join(' ve ')} bekleniyor…` : 'Bir saniye…';
}
export function hazirKutusu(s, yazi = 'Devam') {
  const d = dugme(yazi, () => s.api.hamle({ tip: 'hazir' }), 'dugme-ana genis'), b = e('p', { sinif: 'soluk orta' });
  return { el: e('div', { sinif: 'us-alt' }, d, b), yenile(g, api) { const t = g.tamam[api.ben]; d.hidden = t; b.hidden = !t; b.textContent = bekleyenYazi(g, api); } };
}

// ================================================================ Kurallar
const SURE = { yaz: 60000, topla: 5000, oyla: 40000, bekleyis: 2500, sonBekleyis: 4000, sonuc: 30000 };
const YALAN_BOYU = 60;
// Bütün seçenekler aynı biçimde görünür; büyük harf ya da nokta yazarı ele vermez.
const bicim = s => temizMetin(s, YALAN_BOYU).toLocaleLowerCase('tr').replace(/[.\s]+$/, '').replace(/^./u, h => h.toLocaleUpperCase('tr'));
const soruBul = (d, ctx) => ctx.veri.uydurBakalim.sorular.find(s => s.id === d.sorular[d.soruNo]);
const sonMu = d => d.soruNo === d.sorular.length - 1;

function asamaKoy(d, ctx, asama, ms) { d.asama = asama; d.bitis = ctx.simdi + ms; }

function soruAc(d, ctx) {
  const n = d.aktif.length;
  Object.assign(d, { yalanlar: dizi(n, null), gonderdi: dizi(n, false), bildi: dizi(n, false), secenekler: [], secim: dizi(n, null),
    elPuan: dizi(n, 0), puanOnce: [...d.puan], durust: [], hazir: dizi(n, false) });
  asamaKoy(d, ctx, 'yaz', SURE.yaz);
  olayEkle(d, 'soru');
}

function oylamaAc(d, ctx) {
  const s = soruBul(d, ctx), n = etkinler(d).length;
  const l = [{ metin: bicim(s.dogru), tur: 'dogru', yazarlar: [] }];
  d.yalanlar.forEach((m, i) => {
    if (!m || !d.aktif[i]) return;
    const ayni = l.find(x => x.tur === 'oyuncu' && sade(x.metin) === sade(m));
    if (ayni) ayni.yazarlar.push(i); else l.push({ metin: m, tur: 'oyuncu', yazarlar: [i] });
  });
  for (const m of ctx.karistir(s.sahte)) {
    if (l.length >= Math.max(5, n + 1)) break;
    if (!l.some(x => sade(x.metin) === sade(m))) l.push({ metin: bicim(m), tur: 'uygulama', yazarlar: [] });
  }
  d.secenekler = ctx.karistir(l).map((x, i) => ({ sid: `s${i}`, ...x }));
  asamaKoy(d, ctx, 'oyla', SURE.oyla);
  olayEkle(d, 'oyla');
}

function puanla(d) {
  const kat = sonMu(d) ? 2 : 1, kandirma = d.aktif.length === 2 ? 2 : 1;
  const el = d.bildi.map(b => (b ? 2 : 0)), kanan = dizi(el.length, 0);
  d.secim.forEach((sid, i) => {
    const x = d.secenekler.find(y => y.sid === sid);
    if (!x) return;
    if (x.tur === 'dogru' || dogruSayilir(d, x)) el[i] += 2;
    else for (const y of x.yazarlar) { el[y] += kandirma; kanan[y]++; }
  });
  d.elPuan = el.map(p => p * kat);
  d.elKanan = kanan;
  d.puan = d.puanOnce.map((p, i) => p + d.elPuan[i]);
}
const dogruSayilir = (d, x) => x.tur === 'oyuncu' && x.yazarlar.every(y => d.durust.includes(y));

// Aşamanın bütün beklenenleri tamamsa ilerletir.
function ilerle(d, ctx) {
  if ((d.asama === 'yaz' || d.asama === 'topla') && herkes(d, i => d.gonderdi[i])) {
    oylamaAc(d, ctx);
    if (herkes(d, i => d.bildi[i])) bekleyisAc(d, ctx);
  } else if (d.asama === 'oyla' && herkes(d, i => d.bildi[i] || d.secim[i] !== null)) bekleyisAc(d, ctx);
  else if (d.asama === 'sonuc' && herkes(d, i => d.hazir[i])) sonraki(d, ctx);
  return d;
}
function bekleyisAc(d, ctx) {
  asamaKoy(d, ctx, 'bekleyis', sonMu(d) ? SURE.sonBekleyis : SURE.bekleyis);
  olayEkle(d, 'bekleyis');
}
function sonraki(d, ctx) {
  d.kandirdi = d.kandirdi.map((k, i) => k + d.elKanan[i]);
  if (sonMu(d)) macBitir(d);
  else { d.soruNo++; soruAc(d, ctx); }
}

function gorunum(d, o, ctx) {
  const s = soruBul(d, ctx), acik = d.asama === 'sonuc' || d.asama === 'bitti';
  const g = {
    adim: `${d.soruNo}:${d.asama}`, asama: d.asama, soruNo: d.soruNo, toplam: d.sorular.length, son: sonMu(d), soru: s.soru, tur: s.tur,
    aktif: d.aktif, puan: d.puan, kalanMs: Math.max(0, d.bitis - ctx.simdi), olaylar: d.olaylar, olayNo: d.olayNo,
    gonderdim: d.gonderdi[o], bildim: d.bildi[o], yalanim: d.yalanlar[o], secimim: d.secim[o],
    // "Zaten biliyordu" olan, ✓ almayarak kendini ele vermez.
    tamam: d.asama === 'oyla' ? d.secim.map(x => x !== null) : d.asama === 'sonuc' ? d.hazir : acik ? [] : d.gonderdi,
    secenekler: [], bitti: d.bitti,
  };
  if (d.asama === 'oyla' || d.asama === 'bekleyis') {
    g.secenekler = d.secenekler.map(x => ({ sid: x.sid, metin: x.metin, benim: x.yazarlar.includes(o) }));
  }
  if (acik) {
    Object.assign(g, {
      puanOnce: d.puanOnce, elPuan: d.elPuan, bilenler: d.bildi, durust: d.durust, kandirdi: d.kandirdi,
      secenekler: d.secenekler.map(x => ({
        sid: x.sid, metin: x.metin, tur: x.tur, yazarlar: x.yazarlar, dogru: x.tur === 'dogru' || dogruSayilir(d, x),
        secenler: d.secim.flatMap((y, i) => (y === x.sid ? [i] : [])),
      })),
      durustOlabilir: d.asama === 'sonuc' && !d.durust.includes(o) && d.secenekler.some(x => x.yazarlar.includes(o)),
    });
  }
  return g;
}

// ================================================================ Ekran
const S = sahneYoneticisi();
const rastSoz = l => l[Math.floor(Math.random() * l.length)]; // yalnız süs
let soruAnahtari = '';

function soruKarti(g) {
  return e('div', { sinif: 'kart ub-soru' + (g.son ? ' ub-son' : '') },
    e('div', { sinif: 'satir ub-ust' }, e('span', { sinif: 'rozet', metin: `Soru ${g.soruNo + 1} / ${g.toplam}` }),
      g.son ? e('span', { sinif: 'rozet ub-kat', metin: 'Puanlar iki kat!' }) : null, S.saat = sayacKur()),
    e('p', { sinif: 'ub-metin', metin: g.soru }));
}
const saatKur = (g, api) => saatYaz(S.saat, g, api);

function yazSahnesi(g, api) {
  const ad = `yalan:${g.soruNo}`;
  const kutu = e('input', { type: 'text', maxlength: YALAN_BOYU, autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'send',
    placeholder: 'İnandırıcı bir yalan yaz…', 'aria-label': 'Uydurduğun cevap' });
  kutu.value = api.ozel.al(ad) ?? '';
  const uyari = e('p', { sinif: 'uyari', role: 'alert' });
  const gonder = () => {
    const metin = temizMetin(kutu.value, YALAN_BOYU);
    if (metin.length < 2) { uyari.textContent = 'En az iki harf yaz.'; S.api.efekt.salla(kutu); return; }
    if (!sade(metin)) { uyari.textContent = 'Yalnız emoji ya da işaret olmaz, birkaç harf de yaz.'; S.api.efekt.salla(kutu); return; }
    kutu.blur();
    S.api.hamle({ tip: 'yalan', metin });
  };
  kutu.addEventListener('input', () => { S.api.ozel.koy(ad, kutu.value.slice(0, YALAN_BOYU)); uyari.textContent = ''; S.yaziyorum(); });
  kutu.addEventListener('keydown', o => { if (o.key === 'Enter' && !o.isComposing) { o.preventDefault(); gonder(); } });
  const form = e('div', { sinif: 'kart' }, kutu, uyari, e('p', { sinif: 'soluk kucuk ub-ipucu', metin: '💡 ' + rastSoz(['Kısa ve ciddi yaz, daha inandırıcı olur.', 'Sözlük gibi konuş.', 'Fazla komik olursa yakalanırsın.']) }),
    dugme('Mühürle', gonder, 'dugme-ana genis'));
  const muhurMetni = e('p', { sinif: 'ub-yalanim' }), bekle = e('p', { sinif: 'soluk orta' });
  const zarf = e('div', { sinif: 'ub-zarf' }, e('div', { sinif: 'ub-muhur', 'aria-hidden': 'true', metin: '🤫' }), muhurMetni);
  // Panoya iğnelenmiş fotoğraflar: zarfını veren kişinin üstüne zarf konur.
  const masa = e('div', { sinif: 'ub-masa', 'aria-hidden': 'true' });
  const fotolar = g.aktif.map((_, i) => e('div', { sinif: 'ub-foto' }, e('img', { src: `./gorsel/karakter-${i % 8 + 1}.svg`, alt: '' }), e('span', { metin: kisiAdi(api, i) }), e('b', { metin: '🤫' })));
  masa.append(...fotolar);
  const sahneEl = e('div', { sinif: 'ub-sahne' }, soruKarti(g), form, zarf, bekle, masa);
  klavyeIzle(S, sahneEl);
  return {
    el: sahneEl,
    yenile(y, a) {
      form.hidden = y.gonderdim || y.asama === 'topla';
      zarf.hidden = !y.gonderdim;
      bekle.hidden = !y.gonderdim && y.asama !== 'topla';
      muhurMetni.textContent = !y.yalanim && !y.bildim ? 'Bu soruda yalanın yok.' : y.bildim ? 'Doğruyu zaten yazdın! +2 cebinde, kimseye belli etme.' : `“${y.yalanim}”`;
      bekle.textContent = y.asama === 'topla' ? 'Zarflar toplanıyor…' : bekleyenYazi(y, a);
      fotolar.forEach((f, i) => { f.hidden = !y.aktif[i]; f.classList.toggle('ub-verdi', !!y.tamam[i]); });
      if (y.asama === 'yaz') saatKur(y, a); else if (S.saat) S.saat.hidden = true;
    },
  };
}

function oySahnesi(g) {
  let secili = null;
  const kararli = dugme('Kararım Bu', () => { if (secili) S.api.hamle({ tip: 'sec', sid: secili }); }, 'dugme-ana genis');
  const baslik = e('p', { sinif: 'orta ub-baslik' });
  const liste = g.secenekler.map((x, i) => {
    const b = dugme('', () => { if (S.g.secimim !== null || S.g.bildim) return; secili = x.sid; S.api.titret(10); boya(); }, 'ub-secenek');
    b.append(e('span', { metin: x.metin }), x.benim ? e('small', { metin: 'Senin yalanın' }) : '');
    b.style.animationDelay = `${i * 70}ms`;
    return { x, b };
  });
  function boya() {
    const y = S.g, son = y.secimim ?? secili;
    for (const { x, b } of liste) {
      b.classList.toggle('secili', x.sid === son);
      b.setAttribute('aria-pressed', x.sid === son);
      b.disabled = x.benim || y.bildim || y.secimim !== null;
    }
    kararli.disabled = !secili;
    kararli.hidden = y.secimim !== null || y.bildim || y.asama !== 'oyla';
  }
  const kutu = e('div', { sinif: 'ub-sahne' }, soruKarti(g), baslik, e('div', { sinif: 'ub-liste' }, liste.map(l => l.b)), e('div', { sinif: 'us-alt' }, kararli));
  return {
    el: kutu,
    yenile(y, a) {
      const bekleyis = y.asama === 'bekleyis';
      baslik.textContent = bekleyis ? 'Cevaplar açılıyor…' : y.bildim ? 'Doğruyu zaten yazdın. Keyfini çıkar!' : y.secimim !== null ? bekleyenYazi(y, a) : 'Gerçek hangisi?';
      boya();
      if (bekleyis) { S.saat.hidden = true; S.sonra(0, () => sahne.bekleyis(liste.find(l => l.x.sid === y.secimim)?.b ?? baslik, { kalanMs: y.kalanMs, metin: 'Bakalım kim kandı…', titresim: false })); } else saatKur(y, a);
    },
  };
}

function sonucSahnesi(g, api, canli) {
  const b = g.asama === 'bitti';
  // Önce yalanlar düşer, en son gerçek parlar. Gerçek en üstte durur ki kaydırmadan görünsün.
  const sirali = [...g.secenekler].sort((x, y) => (x.tur === 'dogru') - (y.tur === 'dogru') || x.secenler.length - y.secenler.length);
  const bas = 900, adim = Math.min(200, 1100 / Math.max(1, sirali.length));   // ilk 0,9 sn doğru/yanlış sahnesinindir
  const kartlar = sirali.map((x, i) => {
    const kisiler = x.secenler.map(k => kisiAdi(api, k)).join(', ');
    const kim = x.tur === 'dogru' ? 'Gerçek cevap' : x.tur === 'uygulama' ? 'Uygulamanın yalanı' : `${x.yazarlar.map(k => (k === api.ben ? 'Senin' : api.adlar[k])).join(' ve ')} ${x.yazarlar.includes(api.ben) && x.yazarlar.length === 1 ? 'yalanın' : '· yalan'}${x.dogru ? ' (doğru sayıldı)' : ''}`;
    const k = e('div', { sinif: `ub-acik ${x.dogru ? 'ub-dogru' : 'ub-yanlis'}` },
      e('div', { sinif: 'ub-acik-ust' }, e('strong', { metin: x.metin }), e('span', { sinif: 'ub-damga', metin: x.dogru ? 'GERÇEK' : 'YALAN' })),
      e('small', { metin: kim }), kisiler ? e('small', { sinif: 'ub-kanan', metin: `${x.dogru ? '🎯 Bulan' : '🎣 Kanan'}: ${kisiler}` }) : null);
    if (canli) { k.classList.add('ub-gir'); k.style.animationDelay = `${bas + i * adim}ms`; }
    return k;
  });
  const bilen = g.bilenler.flatMap((x, i) => (x ? [kisiAdi(api, i)] : []));
  const puanlar = e('p', { sinif: 'orta ub-elpuan', metin: g.aktif.flatMap((a, i) => (a || g.elPuan[i] ? [`${kisiAdi(api, i)} +${g.elPuan[i]}`] : [])).join('  ·  ') });
  const durust = dugme('Benimki de doğruydu', () => S.api.hamle({ tip: 'durust' }), 'genis');
  const hazir = hazirKutusu(S);
  const enIyi = Math.max(0, ...g.kandirdi);
  const soz = e('p', { sinif: 'orta ub-soz' });
  const benimki = g.secenekler.find(x => x.yazarlar.includes(api.ben)), dogruBulan = g.secenekler.some(x => x.dogru && x.secenler.length);
  soz.textContent = benimki && !benimki.dogru && benimki.secenler.length ? rastSoz(['Oltaya geldi! Yalan ustası iş başında.', 'İnandı! Bu yüz ifadesi ödülü hak ediyor.', 'Yuttu! Hem de çiğnemeden.'])
    : g.bilenler[api.ben] || g.secenekler.some(x => x.dogru && x.secenler.includes(api.ben)) ? rastSoz(['Doğruyu buldun. Yalan sana işlemiyor.', 'Kanmadın!', 'İçgüdü tam isabet.'])
      : !dogruBulan && !bilen.length ? 'Kimse bilemedi, ama artık biliyorsunuz.' : 'Bu sefer kandın. Rövanş yakındır!';
  const sonra = e('div', { sinif: 'ub-sonra' }, soz, bilen.length ? e('p', { sinif: 'orta soluk', metin: `🧠 Doğruyu kendisi yazan: ${bilen.join(', ')}` }) : null, puanlar);
  const bitis = canli ? bas + sirali.length * adim + 350 : 0;
  if (canli) {
    sonra.classList.add('ub-gir');
    sonra.style.animationDelay = `${bitis}ms`;
    S.puanGoster = g.puanOnce;
    S.sonra(bitis, () => {
      S.puanGoster = null;
      S.serit.yenile(S.g, S.api);
      const dogru = kartlar.at(-1);
      if (!dogru?.isConnected) return;
      S.api.efekt.parcacik(...orta(dogru), { sekil: 'yildiz', renk: '#ffcf5c', adet: 20 });
    });
  }
  return {
    el: e('div', { sinif: 'ub-sahne' }, soruKarti(g), b && enIyi && !g.bitti.gecersiz ? e('div', { sinif: 'kart orta' }, e('strong', { metin: `🤥 Gecenin yalan ustası: ${g.kandirdi.flatMap((k, i) => (k === enIyi ? [kisiAdi(api, i)] : [])).join(', ')}` }), e('span', { sinif: 'soluk', metin: `${enIyi} kez kandırdı` })) : null,
      e('div', { sinif: 'ub-liste' }, [...kartlar].reverse()), sirali.length ? sonra : null, b ? null : durust, b ? null : hazir.el),
    yenile(y, a) {
      S.saat.hidden = true;
      durust.hidden = !y.durustOlabilir;
      if (!b) hazir.yenile(y, a);
    },
  };
}

export default {
  id: 'uydur-bakalim', ad: 'Uydur Bakalım', emoji: '🤥', ozet: 'Tuhaf soruya yalan uydur, gerçeği bul.',
  nasil: 'Herkese aynı tuhaf soru gelir ve herkes inandırıcı bir yalan uydurur. Sonra gerçek cevap, uydurmalarla karışık açılır. Doğruyu bulan ve yalanına birini inandıran puan alır. Son soruda puanlar ikiye katlanır.',
  uzaktan: 'tam', sahne: 'sakin', veri: './veri/icerik-d.json', enAz: 2, enCok: 6,
  ayarlar: [{ id: 'soru', ad: 'Soru sayısı', varsayilan: 0, secenekler: [{ deger: 0, ad: 'Otomatik' }, { deger: 5, ad: '5' }, { deger: 8, ad: '8' }, { deger: 12, ad: '12' }] }],

  yeniMac(ayarlar, ctx) {
    const n = ctx.oyuncuSayisi, adet = ayarlar.soru || (n <= 3 ? 8 : 6);
    const tur = t => ctx.veri.uydurBakalim.sorular.filter(s => s.tur === t).map(s => s.id);
    const ilk = ctx.rastgele() < 0.5 ? 'kelime' : 'bilgi', iki = ilk === 'kelime' ? 'bilgi' : 'kelime';
    const a = tazeSec(ctx, ilk, tur(ilk), Math.ceil(adet / 2)), b = tazeSec(ctx, iki, tur(iki), Math.floor(adet / 2));
    const d = { soruNo: 0, sorular: Array.from({ length: adet }, (_, i) => (i % 2 ? b : a)[i >> 1]), aktif: dizi(n, true), puan: dizi(n, 0),
      kandirdi: dizi(n, 0), elKanan: dizi(n, 0), olaylar: [], olayNo: 0, bitti: null };
    soruAc(d, ctx);
    return d;
  },

  hamle(d0, o, h, ctx) {
    const d = kopya(d0);
    if (!d.aktif[o]) return null;
    if (h.tip === 'yalan' && (d.asama === 'yaz' || d.asama === 'topla') && !d.gonderdi[o]) {
      const m = bicim(h.metin), olur = m.length >= 2 && !!sade(m);         // yalnız emoji ya da işaret yalan sayılmaz
      if (!olur && d.asama === 'yaz') return null;
      d.gonderdi[o] = true;
      if (olur) {
        const s = soruBul(d, ctx);
        if ([s.dogru, ...s.kabul].some(x => sade(x) === sade(m))) d.bildi[o] = true;
        else d.yalanlar[o] = m;
      }
      olayEkle(d, 'muhur', { k: o });
      return ilerle(d, ctx);
    }
    if (h.tip === 'sec' && d.asama === 'oyla' && !d.bildi[o] && d.secim[o] === null) {
      const x = d.secenekler.find(y => y.sid === h.sid);
      if (!x || x.yazarlar.includes(o)) return null;
      d.secim[o] = x.sid;
      olayEkle(d, 'secti', { k: o });
      return ilerle(d, ctx);
    }
    if (h.tip === 'durust' && d.asama === 'sonuc' && !d.durust.includes(o) && d.secenekler.some(x => x.yazarlar.includes(o))) {
      d.durust.push(o);
      d.hazir = dizi(d.hazir.length, false);
      puanla(d);
      return d;
    }
    if (h.tip === 'hazir' && d.asama === 'sonuc' && !d.hazir[o]) { d.hazir[o] = true; return ilerle(d, ctx); }
    return null;
  },

  zaman(d0, ctx) {
    if (d0.bitti || ctx.simdi < d0.bitis) return null;
    const d = kopya(d0);
    if (d.asama === 'yaz') asamaKoy(d, ctx, 'topla', SURE.topla);
    else if (d.asama === 'topla') { d.gonderdi = dizi(d.gonderdi.length, true); ilerle(d, ctx); }
    else if (d.asama === 'oyla') bekleyisAc(d, ctx);
    else if (d.asama === 'bekleyis') { puanla(d); asamaKoy(d, ctx, 'sonuc', SURE.sonuc); olayEkle(d, 'acilis'); }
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
    const acik = g.asama === 'sonuc' || g.asama === 'bitti';
    const anahtar = g.asama === 'topla' || g.asama === 'yaz' ? `yaz:${g.soruNo}` : acik ? `sonuc:${g.asama}:${g.soruNo}:${g.durust}` : `oy:${g.soruNo}`;
    if (S.kok !== kok || S.anahtar !== anahtar) S.puanGoster = null;
    S.ciz(kok, g, api, anahtar, () => (acik ? sonucSahnesi(g, api, oldu('acilis')) : g.asama === 'oyla' || g.asama === 'bekleyis' ? oySahnesi(g) : yazSahnesi(g, api)));
    if (soruAnahtari !== anahtar) { soruAnahtari = anahtar; if (g.asama !== 'yaz') scrollTo(0, 0); }
    if (oldu('bekleyis') && g.asama === 'bekleyis') api.titret([80, 420, 80, 420, 80, 320, 80, 320, 80, 220, 80]);
    if (oldu('acilis') && g.asama === 'sonuc') {
      const kart = kok.querySelector('.ub-soru'), x = g.secenekler.find(y => y.secenler.includes(api.ben));
      if (g.bilenler[api.ben] || x?.dogru) sahne.dogru(kart, g.bilenler[api.ben] ? 'Zaten biliyordun!' : 'Doğruyu buldun!');
      else sahne.yanlis(kart, x ? 'Kandın!' : 'Seçim yapmadın');
    }
    if (oldu('soru') || oldu('oyla')) { cal('sira'); api.titret(60); }
    for (const o of olaylar) if (o.ad === 'muhur' && o.k === api.ben) api.titret(30);
  },

  otomatik(g, api) {
    if (g.asama !== 'topla' || g.gonderdim || S.sonTopla === g.adim) return;
    S.sonTopla = g.adim;
    api.hamle({ tip: 'yalan', metin: temizMetin(api.ozel.al(`yalan:${g.soruNo}`) ?? '', YALAN_BOYU) });
  },

  anlik(kok, oyuncu, olay) { if (olay.t === 'y' && S.kok === kok) S.serit?.yaziyor(oyuncu); },
  kapat() { S.kapat(); S.sonTopla = null; soruAnahtari = ''; },
};
