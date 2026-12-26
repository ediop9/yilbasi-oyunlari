// Ben Kimim botunun soru anlama bölümü. Yalnız soru metnine ve sorulan karta bakar; anlamadığı soruya "bilmiyorum" der.
import { AGIRLIK, HAYVANLAR, MESLEKLER } from './ben-kimim-bilgi1.js';
import { KARAKTERLER, UNLULER } from './ben-kimim-bilgi2.js';
import { ASK, ESYALAR, YERLER, YILBASI, YIYECEKLER } from './ben-kimim-bilgi3.js';

const METIN = {
  hayvanlar: HAYVANLAR, meslekler: MESLEKLER, unluler: UNLULER, karakterler: KARAKTERLER, yiyecekler: YIYECEKLER,
  esyalar: ESYALAR, yerler: YERLER, yilbasi: YILBASI, ask: ASK
};
const ISARET = { '+': 'evet', '~': 'kismen', '?': 'bilinmez', '-': 'hayir' };

export const sade = (s) => String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/['’`]/g, '');
export const kelimeler = (s) => sade(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
export const bitisik = (s) => kelimeler(s).join('');

// ---------------------------------------------------------------- tablo

const bolumler = new Map();

function bolumKur(metin) {
  const b = { ozellik: [], bul: new Map(), ipucu: new Map(), tam: new Map(), kart: [], dur: new Set() };
  let o = null;
  for (const satir of metin.split('\n')) {
    if (!satir) continue;
    const ek = satir.slice(1).trim();
    if (satir[0] === '.') ek.split(' ').forEach((x) => b.dur.add(sade(x)));
    else if (satir[0] === '#') {
      const [id, soru, ...kalip] = ek.split('|');
      o = { id, soru, kalip: kalip.join('|').split('/').map((k) => k.trim().split(' ').map((x) => (x[0] === '=' ? { tam: true, x: sade(x.slice(1)) } : { tam: false, x: sade(x) }))), satir: [] };
      b.ozellik.push(o);
      b.bul.set(id, o);
    } else if (satir[0] === '>') {
      const i = ek.indexOf(':');
      const kart = ek.slice(0, i).trim();
      b.kart.push(kart);
      b.ipucu.set(kart, ek.slice(i + 1).split(' / ').map((x) => x.trim()));
    } else o.satir.push([ISARET[satir[0]], ek]);
  }
  for (const x of b.ozellik) {
    x.deger = new Map();
    x.hatali = [];
    let kalan = 'hayir';
    for (const [deger, liste] of x.satir) {
      const kume = new Set();
      for (const ad of liste.split(',').map((y) => y.trim()).filter(Boolean)) {
        if (ad === '*') kalan = deger;
        else if (ad[0] === '@') { const k = b.bul.get(ad.slice(1)); if (k) for (const [kart, d] of k.evet || new Map()) if (d) kume.add(kart); if (!k || !k.evet) x.hatali.push(ad); }
        else if (ad[0] === '!') kume.delete(ad.slice(1));
        else { if (!b.ipucu.has(ad)) x.hatali.push(ad); kume.add(ad); }
      }
      // Önce yazılan kazanır: + satırı ~ satırından, o da ötekilerden öndedir.
      for (const k of kume) if (!x.deger.has(k)) x.deger.set(k, deger);
    }
    for (const k of b.kart) if (!x.deger.has(k)) x.deger.set(k, kalan);
    x.evet = new Map([...x.deger].filter(([, d]) => d === 'evet').map(([k]) => [k, true]));
    x.kendi = new Set(kelimeler(x.soru));
    b.tam.set(bitisik(x.soru), x);
    delete x.satir;
  }
  return b;
}

export function bolum(mod) {
  if (!bolumler.has(mod)) bolumler.set(mod, METIN[mod] ? bolumKur(METIN[mod]) : null);
  return bolumler.get(mod);
}

// ---------------------------------------------------------------- tahmin edilen kart

const ES = {
  hayvanlar: { hipopotam: 'Su aygırı', kopekbaligi: 'Köpek balığı', deveguesi: 'Deve kuşu', tavuskusu: 'Tavus kuşu', kedicik: 'Kedi', medusa: 'Denizanası', ayicik: 'Ayı', serce: null },
  meslekler: {
    polismemuru: 'Polis', disci: 'Diş hekimi', disdoktoru: 'Diş hekimi', hostes: 'Kabin memuru', taksici: 'Taksi şoförü', tamirci: 'Oto tamircisi', arabatamircisi: 'Oto tamircisi', hakem: 'Futbol hakemi',
    yargic: 'Hâkim', bilimadami: 'Bilim insanı', bilimkadini: 'Bilim insanı', tercuman: 'Çevirmen', programci: 'Yazılımcı', yazilimgelistirici: 'Yazılımcı', guvenlik: 'Güvenlik görevlisi', guvenlikci: 'Güvenlik görevlisi',
    tiyatrocu: 'Tiyatro oyuncusu', yonetmen: 'Film yönetmeni', kaptan: 'Gemi kaptanı', antrenor: 'Spor eğitmeni', sporhocasi: 'Spor eğitmeni', rehber: 'Tur rehberi', turistrehberi: 'Tur rehberi', ahci: 'Aşçı', sair: null,
    hoca: 'Öğretmen', veterinerhekim: 'Veteriner', kuafor: 'Berber', illuzyonist: 'Sihirbaz', orkestrasefi: 'Orkestra şefi', maestro: 'Orkestra şefi', camci: 'Cam ustası', vincci: 'Vinç operatörü', radyocu: 'Radyo programcısı', model: 'Manken', heykelci: 'Heykeltıraş'
  },
  unluler: { beyaz: 'Beyazıt Öztürk', davinci: 'Leonardo da Vinci', vangogh: 'Vincent van Gogh' },
  karakterler: {
    sindirella: 'Külkedisi', spiderman: 'Örümcek Adam', superman: 'Süpermen', ironman: 'Demir Adam', captainamerica: 'Kaptan Amerika', mikifare: 'Mickey Mouse', miki: 'Mickey Mouse', nemo: 'Kayıp Balık Nemo',
    popeye: 'Temel Reis', saban: 'İnek Şaban', quasimodo: 'Notre Dame\'ın Kamburu', tomvejerry: 'Tom ve Jerry', luckyluke: 'Red Kit', yesildev: 'Hulk'
  },
  yiyecekler: { kahve: 'Türk kahvesi', patates: 'Patates kızartması', sarma: 'Yaprak sarma', midye: 'Midye dolma', salgam: 'Şalgam suyu', tarhana: 'Tarhana çorbası', hiyar: 'Salatalık', adana: 'Adana kebap', fasulye: 'Kuru fasulye', bulgur: 'Bulgur pilavı', tulumba: 'Tulumba tatlısı', burger: 'Hamburger', sushi: 'Suşi' },
  esyalar: {
    supurge: 'Elektrikli süpürge', fonmakinesi: 'Saç kurutma makinesi', elbisedolabi: 'Gardırop', gardrop: 'Gardırop', kamera: 'Fotoğraf makinesi', aski: 'Elbise askısı', alarm: 'Çalar saat', satranc: 'Satranç takımı',
    falcata: 'Maket bıçağı', televizyonkumandasi: 'Kumanda', ceptelefonu: 'Telefon', tv: 'Televizyon', caydan: 'Çaydanlık', bavul: 'Valiz', lamba: 'Ampul'
  },
  yerler: { urfa: 'Şanlıurfa', antep: 'Gaziantep', newyorkcity: 'New York', la: 'Los Angeles', britanya: 'İngiltere', birlesikkrallik: 'İngiltere', kore: 'Güney Kore' },
  yilbasi: {
    noelagaci: 'Yılbaşı ağacı', camagaci: 'Yılbaşı ağacı', santa: 'Noel Baba', millipiyango: 'Piyango bileti', piyango: 'Piyango bileti', bot: 'Kış botu', hindi: 'Hindi dolması', kestane: 'Kestane kebabı', pasta: 'Yılbaşı pastası', cicekliagac: null,
    hediye: 'Hediye paketi', kar: 'Kar yağışı', geyik: 'Ren geyiği', corap: 'Kırmızı çorap', kurabiye: 'Zencefilli kurabiye', kurdele: 'Kırmızı kurdele', ajanda: 'Yeni ajanda', aralik: 'Aralık ayı', ocak: 'Ocak ayı', celenk: 'Kapı süsü'
  },
  ask: { kaynana: 'Kayınvalide', ondortsubat: 'Sevgililer Günü', '14subat': 'Sevgililer Günü', opusmek: 'Öpücük', opmek: 'Öpücük', cupid: 'Eros', gul: 'Kırmızı gül', yuzuk: 'Nişan yüzüğü', teklif: 'Evlilik teklifi', buket: 'Çiçek buketi', kina: 'Kına gecesi' }
};

const EK = /^(?:y?[iu]m|y?[iu]mdir|s[iu]n)$/;
const ekli = (soz, kok) => soz === kok || (soz.startsWith(kok) && EK.test(soz.slice(kok.length)));

export function uzaklik(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let once = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const yeni = [i];
    for (let j = 1; j <= b.length; j++) yeni[j] = Math.min(once[j] + 1, yeni[j - 1] + 1, once[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    once = yeni;
  }
  return once[b.length];
}

// Yazılan adın hangi kart olduğu; emin değilse null.
export function tahminKarti(mod, metin) {
  const b = bolum(mod);
  if (!b) return null;
  const soz = kelimeler(metin).filter((x) => x !== 'ben' && x !== 'bir' && x !== 'galiba' && x !== 'sanirim' && x !== 'bence');
  if (!soz.length) return null;
  const t = soz.join('');
  const tam = b.kart.find((k) => bitisik(k) === t) || b.kart.find((k) => ekli(t, bitisik(k)));
  if (tam) return tam;
  const es = ES[mod] || {};
  const e = Object.keys(es).find((k) => ekli(t, k));
  if (e) return es[e];
  // Yazım yanlışı: tek ve yeterince uzun adayda.
  const esik = t.length >= 9 ? 2 : t.length >= 5 ? 1 : 0;
  const yakin = esik ? b.kart.filter((k) => bitisik(k).length >= 5 && uzaklik(t, bitisik(k)) <= esik) : [];
  if (yakin.length === 1) return yakin[0];
  // "Einstein", "Messi", "süpürge": adın yalnız o karta özgü parçası.
  const parca = b.kart.filter((k) => { const kk = kelimeler(k); return kk.length > 1 && soz.every((s) => s.length >= 4 && kk.some((x) => ekli(s, x))); });
  return parca.length === 1 ? parca[0] : null;
}

export const tahminDogru = (mod, metin, kart) => bitisik(metin) === bitisik(kart) || tahminKarti(mod, metin) === kart;

// ---------------------------------------------------------------- soru

const SORU_EKI = /^(?:mi|mu)(?:y?[iu]m|y?[iu]z|s[iu]n|d[iu]r|yd[iu]\w*|ym[iu]s\w*|)$/;
const OLUMSUZ = /(?:maz|mez|mam|mem|mayan|meyen|madan|meden|miyor\w*|muyor\w*|mazlar|mezler)$/;
const OLUMSUZ_SOZ = new Set(['degil', 'yok', 'hic', 'asla', 'haric']);
const OLUMSUZ_DISI = /^(?:hamam|imam|adam|tamam|madam|fransiz|issiz|hirsiz|sacsiz|sessiz|kablosuz|deniz|yaln)/;
const DUR = new Set(('acaba ben bana benim beni benden peki yani genellikle genelde genel normalde olarak var cok bir biri birisi birisiyim sey seyim olan olur olurum olabilir olabilirim olabiliyor bulunur bulunurum '
  + 'yasar yasarim yasiyor kendi kendim sence bence bu ile ilgili alakali icin ait edilir edilirim sahip sahibi sahibim rengim renginde renk turunden sinifindan uzerimde ustumde vucudumda icinde icimde olusur '
  + 'kullanilir kullanilirim kullanir kullanirim kullanilan calisir calisirim calisiyor takar takarim giyer giyerim tasir tasirim yapar yaparim yapilir yapilirim yapilmis eder ederim yer yerim gorulur gorulurum gorunur '
  + 'gecer gecerim geciyor hikayem gelir gelirim geliyorum taninir taninirim bilinir bilinirim biliniyor biliniyorum insanlar insanlarin insan kisi herhangi turlu tur ait gereken gerekir gerek konur satilir satilirim '
  + 'bulunuyor bulunuyorum oluyor oluyorum yasanir yasanirim ettim oynadim oynar oynarim aldim yaptim yapan yapanlar verir veririm ozel dogustan aslinda gercekten').split(' '));
// Anlamı değiştirmeyen fiiller her çekimiyle atlanır (olumsuzları daha önce elenir).
const DUR_KOK = /^(?:yasi?y|yasar|yasa(?:rim|yan)|calis(?:iy|ir|an|ma)|bulun|kullan|beslen|yapiy|yapar|yapil|bilin|taninir|taniniy|ugras|gerek|gorul|gorun|olur|oluy|olabil|olan|geciy|icer|sayil|takil|yerles)/;
const durMu = (b, x) => DUR.has(x) || b.dur.has(x) || DUR_KOK.test(x);
// Yan yana gelince ikisi de aranan sınıf adları: "Türk şarkıcı", "Avrupa ülkesi".
const SINIF = new Set('turk yabanci kadin erkek insan hayvan ulke sehir avrupa asya afrika amerika ada baskent meyve sebze tatli corba oyuncu sarkici futbolcu sporcu yazar ressam komedyen kus memeli bocek balik surungen evcil kisi cocuk cizgifilm film dizi superkahraman mobilya elektrik icilir hamur'.split(' '));
const SAYI = { bir: 1, tek: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, onbir: 11, oniki: 12 };
const uyar = (soz, e) => (e.tam ? ekli(soz, e.x) : soz.startsWith(e.x));
const harfler = (s) => Array.from(String(s).toLocaleLowerCase('tr')).filter((x) => /[\p{L}\p{N}]/u.test(x));

// Harf ve kelime sayısı soruları yazılıştan kesin yanıtlanır.
function yaziSorusu(ham, soz) {
  if (!soz.some((x) => /^(harf|kelime|sozcuk)/.test(x))) return null;
  const tek = (String(ham).toLocaleLowerCase('tr').match(/(?<![\p{L}\p{N}])\p{L}(?![\p{L}\p{N}])/u) || [])[0];
  if (tek) {
    if (soz.some((x) => /^(basl|ilk|bas$|basharf)/.test(x))) return { id: `bas:${tek}`, cevap: (k) => harfler(k)[0] === tek };
    if (soz.some((x) => /^(bit|son)/.test(x))) return { id: `son:${tek}`, cevap: (k) => harfler(k).at(-1) === tek };
    if (soz.some((x) => /^(var|gec|icer|bulun)/.test(x))) return { id: `harf:${tek}`, cevap: (k) => harfler(k).includes(tek) };
    return null;
  }
  const s = soz.map((x) => (/^\d{1,2}$/.test(x) ? Number(x) : SAYI[x])).find((x) => x);
  if (!s) return null;
  const say = soz.some((x) => /^harf/.test(x)) ? (k) => harfler(k).length : (k) => kelimeler(k).length;
  if (soz.some((x) => /^(fazla|uzun|cok)/.test(x))) return { id: `cok:${s}`, cevap: (k) => say(k) > s };
  if (soz.some((x) => /^(az$|kisa)/.test(x))) return { id: `az:${s}`, cevap: (k) => say(k) < s };
  if (soz.some((x) => /(den|dan|ten|tan)$/.test(x))) return null;
  return { id: `sayi:${s}`, cevap: (k) => say(k) === s };
}

const BUYUK = /^(buyuk|iri|agir)/;
const KUCUK = /^(kucuk|minik|ufak|hafif)/;
const oran = (x) => (x > 1.6 ? 'evet' : x < 0.625 ? 'hayir' : 'kismen');

function boySorusu(soz, dur) {
  const yon = soz.find((x) => BUYUK.test(x) || KUCUK.test(x) || /^(kocaman|dev|devasa)$/.test(x));
  const kalan = soz.filter((x) => x !== yon && !dur(x) && x !== 'daha');
  if (soz.some((x) => /^avuc/.test(x)) || (soz.some((x) => /^sig/.test(x)) && soz.some((x) => /^el/.test(x)))) return { id: 'avuc', cevap: (k) => (AGIRLIK[k] < 0.3 ? 'evet' : AGIRLIK[k] < 1.2 ? 'kismen' : 'hayir') };
  if (!yon) return null;
  const buyuk = !KUCUK.test(yon);
  if (!kalan.length) {
    return buyuk ? { id: 'buyuk', cevap: (k) => (AGIRLIK[k] >= 150 ? 'evet' : AGIRLIK[k] >= 15 ? 'kismen' : 'hayir') }
      : { id: 'kucuk', cevap: (k) => (AGIRLIK[k] <= 2 ? 'evet' : AGIRLIK[k] <= 20 ? 'kismen' : 'hayir') };
  }
  const ref = kalan.join('').replace(/(?:d|t)[ae]n$/, '');
  if (ref === kalan.join('')) return null;
  const kg = /^(sen|siz|insan|insanlar|ben|cocuk)$/.test(ref) ? 70 : AGIRLIK[Object.keys(AGIRLIK).find((k) => bitisik(k) === ref || (k === 'Köpek balığı' && ref === 'kopekbaligin'))];
  if (!kg) return null;
  return { id: `boy:${ref}:${buyuk}`, cevap: (k) => (AGIRLIK[k] === kg ? 'hayir' : oran(buyuk ? AGIRLIK[k] / kg : kg / AGIRLIK[k])) };
}

// Tek bir özelliği anlatan söz dizisi. Açıklanamayan kelime kalırsa anlamadı sayılır: yanlış cevaptan iyidir.
function tekil(b, soz, atla = null) {
  const dur = (x) => durMu(b, x);
  let en = null;
  for (const o of b.ozellik) {
    if (o.id === atla) continue;
    const kap = new Set();
    let uzun = 0;
    for (const kalip of o.kalip) {
      const kul = new Set();
      const tamam = kalip.every((e) => { const i = soz.findIndex((x, n) => !kul.has(n) && uyar(x, e)); if (i < 0) return false; kul.add(i); return true; });
      if (tamam) { kul.forEach((i) => kap.add(i)); uzun = Math.max(uzun, kalip.reduce((t, e) => t + e.x.length + (e.tam ? 1 : 0), 0)); }
    }
    // Özelliğin kendi örnek sorusundaki öteki kelimeler de anlam değiştirmez.
    if (!kap.size || soz.some((x, i) => !kap.has(i) && !dur(x) && !o.kendi.has(x))) continue;
    const puan = kap.size * 100 + uzun;
    if (!en || puan > en.puan) en = { puan, o };
  }
  return en ? { id: en.o.id, cevap: (k) => en.o.deger.get(k) ?? 'bilinmez' } : null;
}

function ikili(b, soz) {
  for (let i = 0; i < soz.length; i++) {
    const bir = tekil(b, [soz[i]]);
    if (!bir || !SINIF.has(bir.id)) continue;
    const iki = tekil(b, soz.filter((_, j) => j !== i), bir.id);
    if (!iki || !SINIF.has(iki.id)) continue;
    return { id: `${bir.id}&${iki.id}`, cevap: (k) => { const c = [bir.cevap(k), iki.cevap(k)]; return ['hayir', 'bilinmez', 'kismen'].find((x) => c.includes(x)) || 'evet'; } };
  }
  return null;
}

function birParca(mod, b, ham, soz) {
  const dur = (x) => durMu(b, x);
  const yazi = yaziSorusu(ham, soz);
  if (yazi) return { ...yazi, cevap: (k) => (yazi.cevap(k) ? 'evet' : 'hayir') };
  const t = tekil(b, soz);
  if (t) return t;
  const cift = ikili(b, soz);
  if (cift) return cift;
  if (mod === 'hayvanlar') { const y = boySorusu(soz, dur); if (y) return y; }
  // "Kedi miyim?": kart adı doğrudan sorulduysa.
  const ad = soz.every((x) => b.dur.has(x)) ? null : tahminKarti(mod, soz.filter((x) => !['var', 'acaba', 'yoksa'].includes(x)).join(' '));
  return ad ? { id: `ad:${ad}`, ad, cevap: (k) => (k === ad ? 'evet' : 'hayir') } : null;
}

const olumsuz = (x) => !OLUMSUZ_DISI.test(x) && (OLUMSUZ.test(x) || /[^aeiou](?:siz|suz)(?:y?[iu]m)?$|[aeiou](?:siz|suz)(?:y?[iu]m)?$/.test(x));

// Sorudan { id, cevap(kart) } çıkarır; anlamazsa null.
export function coz(mod, metin) {
  const b = bolum(mod);
  if (!b || typeof metin !== 'string') return null;
  const tam = b.tam.get(bitisik(metin));
  if (tam) return { id: tam.id, cevap: (k) => tam.deger.get(k) ?? 'bilinmez' };
  const tum = kelimeler(metin);
  const ekSayi = tum.filter((x) => SORU_EKI.test(x)).length;
  const soz = tum.filter((x) => !SORU_EKI.test(x));
  if (!soz.length || soz.some((x) => OLUMSUZ_SOZ.has(x) || olumsuz(x) || x === 'yoksa')) return null;
  if (ekSayi > 1) return null; // "kara mı deniz mi": evet-hayır sorusu değil
  const bagsiz = soz.filter((x) => !['ya', 'da', 'yada', 'veya', 've', 'hem', 'de', 'yahut'].includes(x));
  const butun = birParca(mod, b, metin, bagsiz);
  if (butun) return butun;
  const metin2 = sade(metin);
  const ya = /\s(?:ya da|yada|veya|yahut)\s/;
  const ve = /\sve\s|\shem de\s/;
  const ayir = ya.test(metin2) ? ya : ve.test(metin2) ? ve : null;
  if (!ayir) return null;
  const parca = metin2.split(ayir).map((x) => {
    const s = kelimeler(x).filter((y) => !SORU_EKI.test(y) && y !== 'hem' && y !== 'de' && y !== 'da');
    return s.length ? birParca(mod, b, x, s) : null;
  });
  if (parca.length > 3 || parca.some((x) => !x)) return null;
  const veya = ayir === ya;
  return {
    id: parca.map((x) => x.id).join(veya ? '|' : '&'),
    cevap(k) {
      const c = parca.map((x) => x.cevap(k));
      if (veya) return c.includes('evet') ? 'evet' : c.includes('kismen') ? 'kismen' : c.includes('bilinmez') ? 'bilinmez' : 'hayir';
      return c.includes('hayir') ? (c.includes('evet') ? 'kismen' : 'hayir') : c.includes('bilinmez') ? 'bilinmez' : c.includes('kismen') ? 'kismen' : 'evet';
    }
  };
}

// Kart için dürüst cevap: evet, hayir, kismen ya da bilmiyorum.
export function yanit(mod, metin, kart) {
  const c = coz(mod, metin);
  const d = c && bolum(mod).ipucu.has(kart) ? c.cevap(kart) : 'bilinmez';
  return d === 'bilinmez' ? 'bilmiyorum' : d;
}

// Ekrandaki yazım yardımı: bot bu soruyu anlar mı? Karta bakmaz.
export const anlar = (mod, metin) => coz(mod, metin) !== null;

// Botun kesin anladığı örnek sorular.
export const oneriler = (mod) => (bolum(mod)?.ozellik || []).filter((o) => o.id !== 'bizim').map((o) => o.soru);

// Öneri olarak gösterilmeye değer mi? Botun hep "bilmiyorum" diyeceği soru önerilmez.
export const oneriOlur = (mod, metin) => { const c = coz(mod, metin); return !!c && c.id !== 'bizim'; };
