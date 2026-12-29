// Ekranları kuran işlevler. Kullanıcıdan gelen her metin textContent ile basılır.
import { kodGoster } from './kripto.js';

// e('button', {sinif:'dugme', metin:'Tamam', tikla: f, disabled:true}, ...cocuklar)
export function e(etiket, oz = {}, ...cocuk) {
  const n = document.createElement(etiket);
  for (const [a, d] of Object.entries(oz)) {
    if (d === undefined || d === null || d === false) continue;
    if (a === 'sinif') n.className = d;
    else if (a === 'metin') n.textContent = d;
    else if (a === 'tikla') n.addEventListener('click', d);
    else n.setAttribute(a, d === true ? '' : d);
  }
  n.append(...cocuk.flat().filter(c => c !== null && c !== undefined && c !== false));
  return n;
}
export const dugme = (metin, tikla, sinif = '', oz = {}) =>
  e('button', { type: 'button', sinif: ('dugme ' + sinif).trim(), metin, tikla, ...oz });

// ---- Pencereler ----
export function pencere(baslik, icerik, { kapatYazi = 'Kapat' } = {}) {
  const d = e('dialog', { sinif: 'pencere', 'aria-label': baslik });
  const kapat = () => { if (d.open) d.close(); };
  // Odak başlıkta başlar: yoksa tarayıcı ilk kutuyu seçer ve telefonda klavye kendiliğinden açılır.
  const parcalar = [e('h2', { sinif: 'baslik', metin: baslik, tabindex: '-1', autofocus: '' }), ...(typeof icerik === 'function' ? icerik(kapat) : icerik), kapatYazi ? dugme(kapatYazi, kapat, 'genis') : null];
  d.append(...parcalar.flat().filter(Boolean));
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}

export function onayla(soru, evet, hayir = 'Vazgeç') {
  return new Promise(t => {
    let yanit = false;
    const d = pencere(soru, kapat => [
      e('div', { sinif: 'satir' }, dugme(hayir, kapat), dugme(evet, () => { yanit = true; kapat(); t(true); }, 'dugme-tehlike')),
    ], { kapatYazi: null });
    d.addEventListener('close', () => t(yanit));
  });
}

let bildirimSaati;
export function bildir(metin) {
  document.querySelector('.bildirim')?.remove();
  clearTimeout(bildirimSaati);
  const b = e('div', { sinif: 'bildirim', role: 'status', metin });
  (document.querySelector('dialog[open]') ?? document.body).append(b);
  bildirimSaati = setTimeout(() => b.remove(), 3500);
}

export const GIZLILIK = [
  'Telefonlarınız iki genel mesaj sunucusu (HiveMQ ve EMQX) üzerinden konuşur. Her mesaj telefonda şifrelenir; sunucular ve aynı sunucuyu izleyen başkaları adları, oyunu ve yanıtları okuyamaz.',
  'Her oyuncu ile odayı kuran arasında ayrı bir anahtar vardır; odadaki başka bir oyuncu senin kartlarını ya da yanıtlarını çözemez.',
  'Sunucular IP adresini, bağlantı zamanını ve şifreli mesajların yaklaşık boyunu görebilir. Kodu bilen kişi kapını çalabilir ama kurucu “Al” demeden içeri giremez. Kodu ve bağlantıyı yalnız oynayacağın kişilere ver; gece bitince odayı kapatırsan kod da geçersiz olur.',
  'Odayı kuranın telefonunda oyunun gizli bilgileri (örneğin diğer oyuncuların zarları) teknik olarak bulunur; ekranda gösterilmez. Üç ve daha çok kişiyseniz, kurucu koparsa oyun sürsün diye odadaki bir telefon daha bu bilgilerin şifreli kanaldan gelen kopyasını tutar. Amiral Battı’da gemi yerleri oyun bitene kadar yalnız kendi telefonunuzdadır.',
  'Sesli konuşma isteğe bağlıdır: mikrofon yalnız “Konuşmaya Katıl” deyince açılır, ayrılınca kapanır. Konuşmadakiler birbirinin mikrofonunu kapatabilir; kendi kapattığın mikrofon ise sana sorulmadan açılmaz. Ses kaydedilmez; telefondan telefona doğrudan ve şifreli gider. Doğrudan bağlanamazsa oyun iletileri gibi, yalnız odadakilerin çözebildiği şifreli paketlerle aynı genel ileti sunucularından geçer. Doğrudan bağlantı için konuşmaya katılanların telefonları birbirinin IP adresini, adres bulmaya yarayan Google ve Cloudflare sunucuları da seninkini görür.',
  'Adınız, skorlar ve süren oyun yalnız telefonlarınızda saklanır. Kamera, konum ve rehber izni istenmez; reklam ve izleme yoktur.',
];

// ---- Ekranlar ----
export function karsilama({ ad, kod, kur, katil, botla, hepsiniSil }) {
  const adKutu = e('input', { type: 'text', id: 'ad', maxlength: 20, autocomplete: 'off', placeholder: 'Örneğin: Yıldız', enterkeyhint: 'done' });
  const kodKutu = e('input', { type: 'text', id: 'kod', maxlength: 500, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'XXXX-XXXX-XXXX', sinif: 'kod-kutu' });
  adKutu.value = ad;
  const uyari = e('p', { sinif: 'uyari', role: 'alert' });
  const dene = is => () => { uyari.textContent = is(adKutu.value, kodKutu.value) ?? ''; };
  return e('section', { sinif: 'ekran karsilama' },
    e('img', { sinif: 'ana-sahne', src: './gorsel/ana-sahne.svg', alt: '' }),
    e('h1', { sinif: 'baslik', metin: 'Yılbaşı Oyunları' }),
    e('p', { sinif: 'soluk', metin: '2–6 telefon, tek masa, uzun bir gece.' }),
    e('div', { sinif: 'kart' }, e('label', { for: 'ad', metin: 'Adın' }), adKutu, uyari),
    kod ? e('div', { sinif: 'kart' }, e('p', { metin: 'Bir odaya davet edildin.' }),
      e('p', { sinif: 'kod', metin: kodGoster(kod) }), dugme('Odaya Katıl', dene(katil), 'dugme-ana genis')) : null,
    kod ? null : e('div', { sinif: 'kart' }, e('p', { metin: 'Bir kişi odayı kurar, diğerleri kodla katılır.' }),
      dugme('Oda Kur', dene(kur), 'dugme-ana genis'), dugme('🤖 Botla Dene', dene(botla), 'genis')),
    kod ? dugme('Kendi odamı kuracağım', dene(kur), 'genis') : e('div', { sinif: 'kart' },
      e('label', { for: 'kod', metin: 'Oda kodun var mı?' }), kodKutu, dugme('Katıl', dene(katil), 'genis')),
    e('button', { type: 'button', sinif: 'baglanti', metin: 'Gizlilik notu', tikla: gizlilikAc }),
    e('button', { type: 'button', sinif: 'baglanti sil-baglanti', metin: 'Tüm verileri sil', tikla: () => silSor(hepsiniSil) }));
}
async function silSor(sil) {
  if (!await onayla('Adın, skorlar, süren oyun ve oyun kayıtları bu telefondan silinsin mi? Geri alınamaz.', 'Hepsini Sil')) return false;
  sil();
  return true;
}

// Özgür lisanslar, fotoğrafı çekenin ve lisansın uygulamada görünmesini ister.
async function fotoKaynakAc() {
  let l = [];
  try { l = (await (await fetch('./veri/foto-kaynak.json')).json()).fotograflar; } catch { /* bağlantı yok */ }
  pencere('Fotoğraf Kaynakları', [
    e('p', { metin: l.length ? 'Ben Kimim’deki ünlü fotoğrafları Wikimedia Commons’tan (commons.wikimedia.org) alındı, yüze göre kırpılıp küçültüldü. Her fotoğraf kendi lisansıyla kullanılır.' : 'Liste açılamadı, bağlantını denetle.' }),
    ...l.map(x => e('p', { sinif: 'kucuk kaynak', metin: `${x.ad}: ${x.yapan} · ${x.lisans}${x.adres ? ` (${x.adres})` : ''} · ${x.dosya}` }))]);
}
export const gizlilikAc = () => pencere('Gizlilik', GIZLILIK.map(m => e('p', { metin: m })));

const isaretler = l => e('p', { sinif: 'isaretler', metin: l.join(' ') });
const kodKarti = ({ kod, isaret, paylas, kopyala }) => e('div', { sinif: 'kart' },
  e('p', { sinif: 'soluk orta', metin: 'Oda kodu' }), e('p', { sinif: 'kod', metin: kodGoster(kod) }),
  dugme('Bağlantıyı Paylaş', paylas, 'dugme-ana genis', { disabled: !isaret }), dugme('Bağlantıyı Kopyala', kopyala, 'genis', { disabled: !isaret }),
  isaret ? [e('p', { sinif: 'soluk kucuk orta', metin: 'Kodu elle yazan, kendi ekranında şu işaretleri görmeli:' }), isaretler(isaret)] : null);

// Kod elle yazıldıysa: bağlanılan telefonun gerçekten kurucu olduğunu oyuncu doğrular.
export const isaretSor = s => e('section', { sinif: 'ekran davet' }, e('div', { sinif: 'amblem', 'aria-hidden': 'true', metin: '🔎' }),
  e('h1', { sinif: 'baslik', metin: 'Doğru oda mı?' }),
  s.cok ? e('p', { sinif: 'orta uyari', metin: 'Bu koda birden çok telefon yanıt veriyor. En sağlamı, kurucudan davet bağlantısını istemek.' }) : null,
  e('div', { sinif: 'kart' }, isaretler(s.isaret), e('p', { sinif: 'orta', metin: 'Odayı kuranın ekranında, oda kodunun altında da aynı işaretler aynı sırada mı?' }),
    dugme('Evet, Aynı', s.ayni, 'dugme-ana genis'), dugme('Hayır, Farklı', s.farkli, 'genis')),
  dugme('Vazgeç', s.vazgec, 'genis'));

// Kapıda bekleyenler. s.istekler: [{ad}], s.kabul(k), s.reddet(k)
export function istekKarti(s) {
  if (!s.istekler?.length) return null;
  return e('div', { sinif: 'kart istekler' }, s.istekler.map(k => e('div', { sinif: 'istek' },
    e('p', { metin: `🚪 ${k.ad} katılmak istiyor` }),
    e('div', { sinif: 'satir' }, dugme('Reddet', () => s.reddet(k)), dugme('Al', () => s.kabul(k), 'dugme-ana')))));
}

export function davet(s) {
  return e('section', { sinif: 'ekran davet' },
    e('div', { sinif: 'amblem', 'aria-hidden': 'true', metin: '📨' }),
    e('h1', { sinif: 'baslik', metin: 'Oyuncuları çağır' }),
    istekKarti(s), kodKarti(s), s.istekler.length ? null : dugme('🤖 Beklerken Botla Oyna', s.botEkle, 'genis'),
    s.istekler.length ? null : e('p', { sinif: 'soluk nabiz', metin: 'Biri kapıyı çalınca burada göreceksin…' }),
    e('p', { sinif: 'soluk kucuk', metin: 'Oyun boyunca bu telefon açık kalmalı; odayı o yönetiyor. Üç ve daha çok kişiyseniz, koparsan oda başka bir oyuncuya geçer.' }),
    e('button', { type: 'button', sinif: 'baglanti', metin: 'Odayı kapat', tikla: s.kapat }));
}

export const yeniSurum = tikla => e('button', { type: 'button', sinif: 'dugme genis ust-ek yeni-surum', metin: '✨ Yeni sürüm hazır: Güncelle', tikla });
export const surumUyarisi = metin => e('p', { sinif: 'kart ust-ek surum-uyarisi', role: 'status', metin });

export function bekleme({ metin, dugmeler = [] }) {
  return e('section', { sinif: 'ekran davet' }, e('div', { sinif: 'amblem nabiz', 'aria-hidden': 'true', metin: '❄️' }),
    e('p', { sinif: 'orta', metin }), dugmeler);
}

export function kisiler(g, ekle = () => null) {
  return e('ul', { sinif: 'kisiler' }, g.kisiler.map((k, i) => e('li', { sinif: k.bagli ? '' : 'uzakta' },
    e('span', { sinif: 'nokta', 'aria-hidden': 'true' }),
    e('span', { sinif: 'kisi-ad', metin: k.ad + (k.pid === g.benPid ? ' (sen)' : '') + (i === 0 ? ' 👑' : '') }),
    k.bagli ? null : e('small', { metin: 'bağlı değil' }),
    e('span', { sinif: 'rozet', 'aria-label': `${k.galibiyet} galibiyet`, metin: `🏆 ${k.galibiyet}` }), ekle(k, i))));
}

const botCikar = (k, cikar) => dugme('✕', () => cikar(k.pid), 'kucuk-dugme', { 'aria-label': `${k.ad} çıkarılsın` });

export function odaPenceresi(s, tazele) {
  const govde = e('div', { sinif: 'oda-govde' });
  const kur = () => {
    const g = s.g();
    if (!g) return;
    govde.replaceChildren(...[
      s.kurucu ? istekKarti({ ...s, istekler: s.istekler() }) : null,
      kisiler(g, (k, i) => (s.kurucu && i > 0 ? dugme('Çıkar', async () => {
        if (await onayla(`${k.ad} odadan çıkarılsın mı?`, 'Çıkar')) s.cikar(k.pid);
      }, 'kucuk-dugme') : null)),
      s.kurucu && g.kisiler.length < 6 ? dugme('🤖 Bot Ekle', s.botEkle, 'genis') : null,
      s.kurucu ? kodKarti(s) : null].filter(Boolean));
  };
  kur();
  const d = pencere('Oda', [govde]);
  tazele(kur);
  d.addEventListener('close', () => tazele(null));
  return d;
}

// Sesli konuşma: kendi mikrofonun ve herkes için ayrı ses düğmesi.
const KONUS_DURUM = { yok: 'konuşmada değil', var: 'konuşmada', kuruluyor: 'bağlanıyor…', bagli: 'bağlı', yedek: 'bağlı (yedek yoldan, ses biraz geç gelir)', olmuyor: 'ses bağlantısı kurulamadı' };
export const konusDugmesi = tikla => dugme('🎙️ Sesli Konuşma', tikla, 'genis konus-dugme', { hidden: true });
export function konusmaPenceresi(s, tazele) {
  const govde = e('div', { sinif: 'oda-govde' });
  const kur = () => {
    const k = s.k(), g = s.g();
    if (!k || !g) return;
    const digerleri = g.kisiler.filter(x => !x.bot && x.pid !== g.benPid), durumlar = digerleri.map(x => k.durum(x.pid));
    govde.replaceChildren(...[
      k.icinde ? dugme(k.mikAcik ? '🎙️ Mikrofonum Açık' : '🚫 Mikrofonum Kapalı', () => k.mikrofon(!k.mikAcik), 'genis' + (k.mikAcik ? ' secili' : ''), { 'aria-pressed': String(k.mikAcik) })
        : dugme('🎙️ Konuşmaya Katıl', s.katil, 'dugme-ana genis'),
      e('div', { sinif: 'satir', role: 'group', 'aria-label': 'Ses nereden gelsin?' }, [[false, '📱 Telefon'], [true, '🎧 Kulaklık']].map(([d, yazi]) =>
        dugme(yazi, () => s.kulaklik(d), !!k.kulaklik === d ? 'secili' : '', { 'aria-pressed': String(!!k.kulaklik === d) }))),
      e('p', { sinif: 'soluk kucuk', metin: k.kulaklik ? 'Ses kulaklıktan gelir, sesin telefonun mikrofonundan alınır. Kulaklık takılı değilse “Telefon”u seç, yoksa ses çınlar.' : 'Kulaklık takılıysa “Kulaklık”ı seç.' }),
      e('ul', { sinif: 'kisiler konusanlar' }, digerleri.map((x, i) => {
        const sus = k.sessiz.has(x.pid), orada = durumlar[i] !== 'yok', mik = orada && !k.mikKapali(x.pid);
        return e('li', { sinif: durumlar[i] === 'yok' ? 'uzakta' : '' },
          e('span', { sinif: 'kisi-ad' }, x.ad, e('small', { metin: KONUS_DURUM[durumlar[i]] })),
          dugme(mik || !orada ? '🎙️ Mikrofonu' : '🚫 Mikrofonu', () => k.uzaktanMik(x.pid, !mik), 'kucuk-dugme' + (orada && !mik ? ' sessiz' : ''), { disabled: !k.icinde || !orada, 'aria-label': `${x.ad}: ${mik ? 'mikrofonunu herkes için kapat' : 'mikrofonunu aç'}` }),
          dugme(sus ? '🔇 Sesi' : '🔊 Sesi', () => k.sustur(x.pid, !sus), 'kucuk-dugme' + (sus ? ' sessiz' : ''), { 'aria-pressed': String(sus), 'aria-label': `${x.ad}: ${sus ? 'sesini aç' : 'sesini kapat'}` }));
      })),
      durumlar.includes('olmuyor') ? e('p', { sinif: 'uyari', metin: 'Telefonlar doğrudan bağlanamadı. Yedek yol için herkeste uygulamanın son sürümü olmalı: uygulamayı kapatıp yeniden açın. Olmazsa biriniz Wi‑Fi’ye geçsin.' }) : null,
      e('p', { sinif: 'soluk kucuk', metin: '🎙️ Mikrofonu: kapatırsan onu kimse duymaz. 🔊 Sesi: kapatırsan yalnız sen duymazsın. Yan yana oturanlar birbirinin sesini kapatsın, yoksa ses çınlar.' }),
      k.icinde ? dugme('Konuşmadan Ayrıl', () => k.ayril(), 'genis dugme-tehlike') : null].filter(Boolean));
  };
  kur();
  const d = pencere('Sesli Konuşma', [duzey('Konuşma sesi', Math.round((s.k()?.duzey ?? 1) * 100), x => s.k()?.duzeySec(x / 100), 200), govde]);
  tazele(kur);
  d.addEventListener('close', () => tazele(null));
  return d;
}

// gorsel/kapak-<id>.svg yüklenirse emojinin yerini alır.
function kapak(o) {
  const r = new Image();
  r.alt = '';
  r.addEventListener('load', () => { r.hidden = false; r.parentNode?.replaceChildren(r); });
  r.addEventListener('error', () => r.remove());
  r.hidden = true;
  r.src = `./gorsel/kapak-${o.id}.svg`;
  return r;
}

// Oyuncu sayısı uymuyorsa nedeni, uyuyorsa null.
export const oynayacaklar = (g, botVar) => g.kisiler.filter(k => k.bagli && (botVar || !k.bot));
export function sayiEngeli(o, g, botVar) {
  const n = oynayacaklar(g, botVar).length, a = o.enAz ?? 2, b = o.enCok ?? 2;
  if (n >= a && n <= b) return null;
  return `${!botVar && g.kisiler.some(k => k.bot) ? '🤖 Bu oyunda bot yok. ' : ''}${a === b ? a : `${a}–${b}`} kişilik; şu an ${n} kişi bağlı`;
}

export function menu({ g, kurucu, oyunlar, sec, ayarlar, odaAc, istekler, kabul, reddet, botEkle, cikar, internetYok, konus }) {
  return e('section', { sinif: 'ekran' },
    e('header', { sinif: 'ust' }, e('h1', { sinif: 'baslik', metin: 'Yılbaşı Oyunları' }),
      e('div', { sinif: 'satir' },
        e('button', { type: 'button', sinif: 'simge-dugme', 'aria-label': 'Oda ve oyuncular', metin: '👥', tikla: odaAc }),
        e('button', { type: 'button', sinif: 'simge-dugme', 'aria-label': 'Ayarlar', metin: '⚙️', tikla: ayarlar }))),
    kurucu ? istekKarti({ istekler, kabul, reddet }) : null,
    e('div', { sinif: 'kart' }, kisiler(g, k => (kurucu && k.bot ? botCikar(k, cikar) : null)),
      kurucu ? e('div', { sinif: 'satir kisi-ekle' }, g.kisiler.length < 6 ? dugme('🤖 Bot Ekle', botEkle) : null, dugme('📨 Davet Et', odaAc)) : null,
      konusDugmesi(konus),
      internetYok ? e('p', { sinif: 'soluk kucuk orta', metin: 'İnternet yok: şimdilik yalnız botlarla oynanır.' }) : null),
    kurucu ? null : e('p', { sinif: 'soluk orta kucuk', metin: `Oyunu ${g.kisiler[0].ad} başlatır; istediğin oyuna dokunup önerebilirsin.` }),
    e('div', { sinif: 'oyun-liste' }, [...oyunlar.values()].map(({ oyun: o, bot }) => {
      const engel = sayiEngeli(o, g, !!bot);
      const isteyen = g.kisiler.filter(k => g.oneriler[k.pid] === o.id).map(k => k.ad);
      return e('button', { type: 'button', sinif: 'dugme oyun-kart' + (engel ? ' uymaz' : ''), disabled: !!engel, tikla: () => sec(o.id) },
        e('span', { sinif: 'oyun-emoji', 'aria-hidden': 'true', metin: o.emoji }, kapak(o)),
        e('span', { sinif: 'oyun-yazi' }, e('b', { metin: o.ad }), e('small', { metin: engel ?? o.ozet }),
          isteyen.length ? e('small', { sinif: 'rozet', metin: `✋ ${isteyen.join(', ')} istiyor` }) : null,
          o.uzaktan === 'arama' ? e('small', { sinif: 'rozet', metin: '🎙️ Uzaktayken konuşmayı açın' }) : null));
    })),
    oyunlar.size ? null : e('p', { sinif: 'orta', metin: 'Oyunlar yüklenemedi. Bağlantını denetleyip sayfayı yenile.' }));
}

// nasil: metin ya da oyuncu sayısını alan işlev.
export const nasilMetni = (o, n) => (typeof o.nasil === 'function' ? o.nasil(n) : o.nasil);

export function lobi({ g, kurucu, oyun: o, botVar, ayarla, basla, geri, karistir, konus }) {
  const secenek = (a, s) => {
    const secili = g.ayarlar[a.id] === s.deger;
    return dugme(s.ad, () => ayarla(a.id, s.deger), secili ? 'secili' : '', { 'aria-pressed': String(secili), disabled: !kurucu });
  };
  const engel = sayiEngeli(o, g, botVar), oynayan = oynayacaklar(g, botVar);
  let takimlar = null;
  if (!engel && typeof o.takimAta === 'function') try { takimlar = o.takimAta(oynayan.length, g.ayarlar); } catch { takimlar = null; }
  return e('section', { sinif: 'ekran lobi' },
    e('div', { sinif: 'amblem', 'aria-hidden': 'true', metin: o.emoji }),
    e('h1', { sinif: 'baslik', metin: o.ad }),
    e('div', { sinif: 'kart' }, e('p', { metin: nasilMetni(o, oynayan.length) })),
    o.uzaktan === 'arama' ? e('p', { sinif: 'rozet orta', metin: 'Ayrı yerlerdeyseniz önce konuşmayı açın' }) : null,
    konusDugmesi(konus),
    // goster: ayar yalnız başka bir seçime bağlıysa (ör. Ünlüler seçilince yerli/yabancı).
    (o.ayarlar ?? []).filter(a => !a.goster || a.goster(g.ayarlar)).map(a => e('div', { sinif: 'kart' }, e('p', { sinif: 'soluk', metin: a.ad }),
      e('div', { sinif: 'satir secenekler' }, a.secenekler.map(s => secenek(a, s))))),
    takimlar ? e('div', { sinif: 'kart' }, takimlar.map((t, i) => e('p', { metin: `Takım ${i + 1}: ${t.map(k => oynayan[k]?.ad ?? '').join(', ')}` })),
      kurucu && oynayan.length > 2 ? dugme('Takımları Karıştır', karistir, 'genis') : null)
      : oynayan.length > 2 ? e('p', { sinif: 'soluk orta', metin: `Oynayanlar: ${oynayan.map(k => k.ad).join(', ')}` }) : null,
    engel ? e('p', { sinif: 'uyari orta', metin: engel }) : null,
    kurucu ? dugme('Başla', basla, 'dugme-ana genis', { disabled: !!engel }) : e('p', { sinif: 'orta nabiz', metin: `${g.kisiler[0].ad} oyunu başlatacak…` }),
    kurucu ? dugme('Oyunlara Dön', geri, 'genis') : null);
}

// Maçta bağlantısı kopan koltuklar için kart; kurucu onsuz sürdürebilir.
export function kopanlar({ g, kurucu, onsuz }) {
  const { mac } = g;
  const l = mac.bitti ? [] : mac.adlar.map((ad, i) => ({ ad, i })).filter(({ i }) => mac.koltuklar[i] !== g.kisiler[0].pid && i !== mac.ben && !mac.bagli[i] && !mac.ayrilan.includes(i));
  if (!l.length) return null;
  return e('div', { sinif: 'kart kopanlar' }, l.map(({ ad, i }) => e('div', { sinif: 'satir' },
    e('p', { metin: `${ad} bağlantısını kaybetti, bekleniyor… 30 dakika dönmezse yeri kendiliğinden boşalır.` }),
    kurucu ? dugme('Onsuz Devam Et', async () => {
      if (await onayla(`${ad} bu maçtan çıkarılsın mı?`, 'Çıkar')) onsuz(mac.koltuklar[i]);
    }, 'kucuk-dugme') : null)));
}

// Ad ile sayı birlikte durur; satırlar yalnız kişiler arasında bölünür.
const skorlar = l => e('p', { sinif: 'skorlar' }, l.map(([ad, p]) => e('span', {}, `${ad}\u00a0`, e('b', { metin: p }))));

export function sonuc({ g, kurucu, rovans, menuye }) {
  const { mac } = g, { ben, adlar } = mac;
  const { kazananlar = [], puanlar, gecersiz, ortak, ortakPuan } = mac.g.bitti;
  const kazandim = kazananlar.includes(ben), adli = l => l.map(i => adlar[i]).join(', ');
  const [emoji, baslik] = gecersiz ? ['🧐', 'Maç sayılmadı']
    : ortak ? ['🌟', ortakPuan === undefined || ortakPuan === null ? 'Birlikte bitirdiniz!' : `Birlikte ${ortakPuan} puan!`]
      : kazananlar.length === 0 || kazananlar.length === adlar.length ? ['🤝', 'Berabere!']
        : kazandim ? ['🏆', kazananlar.length > 1 ? `Kazandınız: ${adli(kazananlar)}` : 'Kazandın!'] : ['🎖️', `Kazanan: ${adli(kazananlar)}`];
  const sira = Array.isArray(puanlar) && !gecersiz && !ortak
    ? adlar.map((ad, i) => ({ ad, i, p: puanlar[i] })).sort((a, b) => b.p - a.p) : [];
  const benPid = mac.koltuklar[ben], bastim = mac.rovans.includes(benPid);
  const isteyen = mac.rovans.filter(p => p !== benPid).map(p => adlar[mac.koltuklar.indexOf(p)]);
  return {
    baslik,
    kazandim: kazandim && !gecersiz && kazananlar.length < adlar.length,
    ust: e('div', { sinif: 'kart sonuc-ust ' + (kazandim ? 'kazandin' : '') },
      emoji === '🏆' ? e('img', { sinif: 'kupa', src: './gorsel/kupa.svg', alt: '' }) : e('span', { sinif: 'amblem', 'aria-hidden': 'true', metin: emoji }), e('h2', { sinif: 'baslik', metin: baslik }),
      sira.length ? skorlar(sira.map(x => [x.ad, x.p])) : null,
      e('p', { sinif: 'soluk kucuk gece-skoru', metin: 'Gece skoru' }), skorlar(g.kisiler.map(k => [k.ad, k.galibiyet]))),
    alt: e('div', { sinif: 'sonuc-alt' },
      isteyen.length && !bastim ? e('p', { sinif: 'orta', metin: `✋ ${isteyen.join(', ')} yeniden oynamak istiyor` }) : null,
      e('div', { sinif: 'satir' }, kurucu ? dugme('Menü', menuye) : null,
        bastim && kurucu ? dugme('Beklemeden Başla', () => rovans(true), 'dugme-ana')
          : dugme(bastim ? 'Diğerleri bekleniyor…' : 'Tekrar Oyna', () => rovans(false), 'dugme-ana', { disabled: bastim }))),
  };
}

const duzey = (yazi, deger, degis, enCok = 100) => {
  const yaz = v => (v ? `%${v}` : 'Kapalı'), b = e('b', { metin: yaz(deger) });
  const k = e('input', { type: 'range', min: 0, max: enCok, step: 5, 'aria-label': yazi });
  k.value = deger;
  k.addEventListener('input', () => { b.textContent = yaz(Number(k.value)); degis(Number(k.value), false); });
  k.addEventListener('change', () => degis(Number(k.value), true));
  return e('label', { sinif: 'anahtar duzey' }, e('span', { metin: yazi }), b, k);
};

export function ayarPenceresi(s) {
  const adKutu = e('input', { type: 'text', id: 'ayar-ad', maxlength: 20, autocomplete: 'off' });
  adKutu.value = s.ad;
  adKutu.addEventListener('change', () => { adKutu.value = s.adDegis(adKutu.value); });
  const anahtar = (yazi, acik, degis) => {
    const k = e('input', { type: 'checkbox' });
    k.checked = acik;
    k.addEventListener('change', () => degis(k.checked));
    return e('label', { sinif: 'anahtar' }, e('span', { metin: yazi }), k);
  };

  return pencere('Ayarlar', kapat => [
    e('label', { for: 'ayar-ad', metin: 'Adın' }), adKutu,
    duzey('Ses düzeyi', s.ses, s.sesDegis),
    duzey('Arka plan sesi (deniz, rüzgâr)', s.ortam, s.ortamDegis),
    s.tamEkran === null ? null : anahtar('Tam ekran', s.tamEkran, x => { if (x) kapat(); s.tamEkranDegis(x); }),
    anahtar('Titreşim', s.titresim, s.titresimDegis),
    anahtar('Hareketi azalt', s.hareketAz, s.hareketDegis),
    s.kurucu ? dugme('Skoru Sıfırla', async () => { if (await onayla('Gece skoru sıfırlansın mı?', 'Sıfırla')) s.skorSifirla(); }, 'genis') : null,
    dugme('Gizlilik Notu', gizlilikAc, 'genis'),
    dugme('Fotoğraf Kaynakları', fotoKaynakAc, 'genis'),
    dugme(s.kurucu ? 'Odayı Kapat' : 'Odadan Ayrıl', async () => {
      if (await onayla(s.kurucu ? 'Oda kapansın mı? Bu kod bir daha çalışmaz, süren oyun ve skor herkes için silinir. Üç ve daha çok kişiyseniz ve ötekiler oynamayı sürdürecekse bunun yerine uygulamayı kapatman yeter.' : 'Odadan ayrılmak istiyor musun?', s.kurucu ? 'Odayı Kapat' : 'Ayrıl')) { kapat(); s.odaKapat(); }
    }, 'genis dugme-tehlike'),
    dugme('Tüm Verileri Sil', async () => {
      if (await silSor(s.hepsiniSil)) kapat();
    }, 'genis dugme-tehlike'),
  ]);
}
