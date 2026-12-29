// Başlangıç: ayarlar, ekran geçişleri, oyun modüllerini çalıştırma.
import { kodUret, davetCoz, kimlik, izUret } from './kripto.js';
import { Oda, depoKur, adDuzelt, odaVerisiSil } from './oda.js';
import { oyunlariYukle, efektYukle } from './oyunlar.js';
import { sunucuCokert } from './ag.js';
import { Konusma } from './konusma.js';
import * as ar from './arayuz.js';
import * as sahne from './sahne.js';
import * as ses from './ses.js';

const { e, dugme } = ar;
const uyg = document.getElementById('uyg'), serit = document.getElementById('serit');

// ---- Sınama seçenekleri yalnız yerel makinede geçerlidir ----
// ?yerel=1: ağ yerine sekmeler arası kanal. &telefon=1..6: her sekme ayrı telefon gibi ayrı depo kullanır.
const sorgu = new URLSearchParams(location.search);
const makine = ['localhost', '127.0.0.1'].includes(location.hostname);
const oran = (ad, enCok) => Math.min(enCok, Math.max(0, Number(sorgu.get(ad)) || 0));
const yerel = makine && sorgu.get('yerel') === '1'
  ? { gecikme: oran('gecikme', 5000), cift: sorgu.get('cift') === '1', kayip: oran('kayip', 0.9) } : null;
// &coken=1|2&cokme=saniye: MQTT sunucularından birini düşürür.
if (makine && /^[12]$/.test(sorgu.get('coken') ?? '')) sunucuCokert(Number(sorgu.get('coken')), oran('cokme', 600) * 1000);
// &yayin=1: önbellek yayındaki gibi davranır. &surum=, &protokol=: farklı sürümlü telefon taklidi.
const yayin = makine && sorgu.get('yayin') === '1';
const taklit = makine ? { ...(sorgu.get('surum') && { surum: sorgu.get('surum') }), ...(sorgu.get('protokol') && { protokol: oran('protokol', 99) }) } : {};
let telefon = makine && /^[1-9]\d?$/.test(sorgu.get('telefon') ?? '') ? sorgu.get('telefon') : '';
let depo;

const TITRE = { sira: [30, 60, 30] };
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
let ayar, oda = null, oyunlar = new Map(), efekt = {}, davet = null, uyku = null, ekran = '', kok = null, calisan = null;
let sonIstek = -Infinity;
let siraVardi = false, bittiGorulen = '', sonDokunma = performance.now(), seritSaati = null, odaTazele = null;

function ayarOku() { ayar = { ad: '', titresim: true, hareketAz: false, sesDuzeyi: 70, ortamDuzeyi: 70, tamEkran: false, ...(depo.al('ayar') ?? {}) }; hareketUygula(); ses.ayarla(ayar); }
function ayarYaz(y) { Object.assign(ayar, y); depo.koy('ayar', ayar); hareketUygula(); ses.ayarla(ayar); }
function hareketUygula() {
  document.documentElement.classList.toggle('hareket-az', !!ayar.hareketAz || azHareket.matches);
  sahne.hareketiAzalt(!!ayar.hareketAz);
  efekt.hareketiAzalt?.(!!ayar.hareketAz);
}
azHareket.addEventListener('change', hareketUygula);

// ---- Tam ekran ----
// Tarayıcı tam ekranı yalnız dokunuşla açar: ayar açıkken uygulama yeniden açılınca ya da ekrandan çıkılınca ilk dokunuşta geçilir.
const tamEkranVar = () => !!document.fullscreenEnabled;
function tamEkranUygula() {
  if (!ayar || !tamEkranVar() || ayar.tamEkran === !!document.fullscreenElement) return;
  const s = ayar.tamEkran ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }) : document.exitFullscreen();
  s?.catch(() => { /* izin verilmedi; sonraki dokunuşta yeniden denenir */ });
}
function tamEkranDegis(tamEkran) { ayarYaz({ tamEkran }); tamEkranUygula(); }
// Pencere açıkken geçilmez: tam ekran olan sayfa pencerenin önüne çıkabilir.
document.addEventListener('click', () => { if (ayar?.tamEkran && !document.querySelector('dialog[open]')) tamEkranUygula(); });
document.addEventListener('fullscreenchange', () => {
  document.documentElement.classList.toggle('tam-ekran', !!document.fullscreenElement);
  if (document.fullscreenElement && !ayar?.tamEkran) tamEkranUygula();
});

function titret(desen) {
  if (!ayar.titresim || document.hidden || !navigator.vibrate || !navigator.userActivation?.hasBeenActive) return;
  try { navigator.vibrate(desen); } catch { /* desteklenmiyor */ }
}

// ---- Oda açma ----
function davetOku() {
  if (!location.hash) return;
  const d = location.hash.startsWith('#k=') ? davetCoz(location.hash) : null;
  history.replaceState(history.state, '', location.pathname + location.search);
  if (d) davet = d;
}

function cihaz() {
  let c = depo.al('cihaz');
  if (typeof c !== 'string' || c.length !== 32) { c = kimlik(16); depo.koy('cihaz', c); }
  return c;
}

function odaAc(rol, kod, iz = null, botla = false) {
  konusmaBirak();
  oda?.durdur();
  davet = null;
  ekran = '';
  kilitAl();
  if (!history.state?.yo) history.pushState({ yo: 1 }, '');
  const o = oda = new Oda({ rol, kod, iz, ad: ayar.ad, cihaz: cihaz(), depo, oyunlar, yerel, ...taklit, degisti, gecis: odaGecti, bitti: odaBitti, anlik: anlikGeldi, konus: (pid, x) => konusma?.gelen(pid, x) });
  konusmaKur(o);
  if (botla) oda.botEkle();
  oda.baslat().then(ciz, h => { console.error(h); hata('Bu tarayıcı güvenli bağlantıyı kuramadı. Güncel Chrome ile dene.'); });
  ciz();
}

// Kurucu koptu ya da geri döndü: aynı oda bu telefonda başka rolle sürer. Maç ekranı ve sesli konuşma kesilmez.
function odaGecti(yeni, neden) {
  oda = yeni;
  if (!calisan) ekran = '';
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  degisti(neden);
  ar.bildir(neden === 'devraldi' ? '👑 Kurucu koptu, odayı artık senin telefonun yönetiyor. Uygulamayı açık tut.' : `Sen yokken oyun sürdü. Odayı şimdi ${yeni.g.kisiler[0].ad} yönetiyor.`);
}

// ---- Bayat oda ----
// Oda yalnız telefonlarda durur. Saatlerdir kimsenin olmadığı oda kendiliğinden kapanır; yarım maç varsa önce sorulur.
const BAYAT = 3 * 3600000;
const bayatYazi = 'Saatlerdir boş duran eski oda kapatıldı.';
const bayatSor = sure => ar.onayla(`Son odan ${Math.floor(sure / 3600000)} saattir boş ama yarım kalmış bir oyun var. O oda kapatılıp yeni baştan başlansın mı?`, 'Yeni Başla', 'Oyuna Devam Et');
let gizlendi = 0;
async function bayatBak(sure, yarim) {
  const o = oda;
  if (!o || sure < BAYAT || konusma?.icinde) return;
  // Misafirin arkadaşları hâlâ oynuyor olabilir: önce kurucuya ulaşmaya çalışılır.
  if (o.rol === 1) {
    await new Promise(t => setTimeout(t, 45000));
    if (o !== oda || o.bagli || document.hidden) return;
  }
  if (yarim && !await bayatSor(sure) || o !== oda || (o.rol === 1 && o.bagli)) return;
  await odayiKapat();
  ar.bildir(bayatYazi);
}

const BITIS = {
  dolu: 'Bu oda dolu; en çok 6 telefon alıyor.', red: 'Kurucu bu sefer kabul etmedi.',
  cikarildin: 'Kurucu seni odadan çıkardı.', kapandi: 'Oda kapatıldı. Yeni bir kodla yeniden buluşabilirsiniz.',
};
function odaBitti(neden) {
  konusmaBirak();
  oda.durdur();
  oda.odaSil();
  oyunuBirak();
  oda = null;
  hata(BITIS[neden]);
}

function hata(metin, yazi = 'Başa Dön', is = () => { ekran = ''; ciz(); }) {
  ekran = 'hata';
  serit.hidden = true;
  document.body.classList.remove('kopuk'); gonderiyorCiz(false);
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  uyg.replaceChildren(ar.bekleme({ metin, dugmeler: [dugme(yazi, is, 'dugme-ana genis')] }));
}

// Aynı oda aynı telefonda iki pencerede birden yönetilmesin: son açılan kazanır.
let kilitli = false;
const kilitAdi = t => 'yilbasi-oyunlari' + (t ? ':t' + t : '');
function kilitAl() {
  if (!navigator.locks || kilitli) return;
  kilitli = true;
  navigator.locks.request(kilitAdi(telefon), { steal: true }, () => new Promise(() => {})).catch(() => {
    konusmaBirak();
    oda?.durdur();
    oyunuBirak();
    oda = null;
    hata('Oyun başka bir pencerede açıldı.', 'Burada Sürdür', () => location.reload());
  });
}
// Sınama kipinde numara verilmemişse boştaki ilk telefon numarası alınır.
async function telefonSec() {
  if (!yerel || telefon) return;
  const { held } = await navigator.locks.query();
  for (let i = 1; i <= 9 && !telefon; i++) if (!held.some(k => k.name === kilitAdi(i))) telefon = String(i);
  sorgu.set('telefon', telefon);
  history.replaceState(history.state, '', '?' + sorgu + location.hash);
  kilitAl();
}

const davetAdresi = () => location.origin + location.pathname + (yerel ? '?yerel=1' : '') + '#k=' + oda.kod + '.' + oda.iz;
async function kopyala() {
  try { await navigator.clipboard.writeText(davetAdresi()); ar.bildir('Bağlantı kopyalandı. Yalnız oynayacağın kişilere gönder.'); }
  catch { ar.bildir('Kopyalanamadı; kodu elle yazabilirsin.'); }
}
async function paylas() {
  if (!navigator.share) return kopyala();
  try { await navigator.share({ title: 'Yılbaşı Oyunları', text: 'Yılbaşı oyunlarına gel! 🎄', url: davetAdresi() }); }
  catch (h) { if (h?.name !== 'AbortError') kopyala(); }
}

function karsila() {
  const adAl = ad => { const a = adDuzelt(ad); if (a) ayarYaz({ ad: a }); return a; };
  uyg.replaceChildren(ar.karsilama({
    ad: ayar.ad, kod: davet?.kod, hepsiniSil,
    botla: ad => { if (!adAl(ad)) adAl('Oyuncu'); odaAc(0, kodUret(), null, true); },
    kur: ad => { if (!adAl(ad)) return 'Önce adını yaz.'; odaAc(0, kodUret()); },
    katil: (ad, kod) => {
      const d = davet ?? davetCoz(kod);
      if (!adAl(ad)) return 'Önce adını yaz.';
      if (!d) return 'Kod 12 harf ve rakamdan oluşur; O, 0, I ve 1 bulunmaz.';
      odaAc(1, d.kod, d.iz);
    },
  }));
  ustEkler();
}

// ---- Sesli konuşma ----
// STUN sunucusu yalnız telefonun dış adresini söyler; ses ondan geçmez. Yerel sınamada gerekmez.
const BUZ = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
let konusma = null, konusTazele = null;
const insanlar = () => (oda?.g?.kisiler ?? []).filter(x => !x.bot);
function konusmaKur(o) {
  if (!window.RTCPeerConnection || !navigator.mediaDevices?.getUserMedia) return;
  const eski = depo.al('sessiz');
  konusma = new Konusma({
    buz: yerel ? [] : BUZ, ben: () => oda?.g?.benPid ?? '', kisiler: () => (oda?.g?.kisiler ?? []).filter(x => !x.bot).map(x => x.pid),
    yolla: (hedef, x) => oda?.konusYolla(hedef, x), degisti: konusCiz,
    katildi: pid => ar.bildir(`🎙️ ${oda?.g?.kisiler.find(x => x.pid === pid)?.ad} sesli konuşmada`),
    uzaktan: (ne, pid) => mikUzaktan(ne, oda?.g?.kisiler.find(x => x.pid === pid)?.ad ?? 'Bir oyuncu'),
    sessizler: eski?.kod === o.kod && Array.isArray(eski.l) ? eski.l : [], sakla: l => depo.koy('sessiz', { kod: o.kod, l }),
    kulaklik: depo.al('kulaklik') ?? null, kulaklikSakla: x => depo.koy('kulaklik', x),
    duzey: Math.min(2, Math.max(0, Number(depo.al('konusmaSesi') ?? 1) || 0)), duzeySakla: x => depo.koy('konusmaSesi', x),
  });
}
// Başka bir oyuncu bu telefonun mikrofonuna dokundu.
let mikSoru = false, sonMikSoru = -Infinity;
async function mikUzaktan(ne, ad) {
  if (ne !== 'iste') { ar.bildir(ne === 'kapatti' ? `🚫 ${ad} mikrofonunu kapattı` : `🎙️ ${ad} mikrofonunu açtı`); titret([30]); return; }
  if (mikSoru || performance.now() - sonMikSoru < 10000) return;
  mikSoru = true;
  const k = konusma;
  if (await ar.onayla(`${ad} mikrofonunu açmanı istiyor. Açılsın mı?`, 'Aç', 'Kapalı Kalsın') && k === konusma && k?.icinde) k.mikrofon(true);
  mikSoru = false; sonMikSoru = performance.now();
}
function konusmaBirak() { konusma?.kapat(); konusma = null; }
const konusKatil = () => mikDene(() => konusma?.katil()), kulaklikSec = x => mikDene(() => konusma?.kulaklikSec(x));
async function mikDene(is) {
  try { await is(); } catch (h) {
    ar.bildir(h?.name === 'NotAllowedError' ? 'Mikrofon izni verilmedi. Chrome’da bu sitenin izinlerinden mikrofonu açabilirsin.' : 'Mikrofon açılamadı. Başka bir uygulama ya da arama kullanıyor olabilir.');
  }
}
function konusPenceresi() {
  if (!konusma) { ar.bildir('Bu tarayıcıda sesli konuşma yok. Güncel Chrome ile dene.'); return; }
  ar.konusmaPenceresi({
    k: () => konusma, g: () => oda?.g, katil: konusKatil, kulaklik: kulaklikSec,
  }, f => { konusTazele = f; });
}
// Düğmeler ekranla birlikte yeniden kurulduğu için durumları hep buradan yazılır.
function konusCiz() {
  const icinde = !!konusma?.icinde, kapali = icinde && !konusma.mikAcik, yok = insanlar().length < 2;
  for (const b of document.querySelectorAll('.konus-dugme')) {
    const yazi = (kapali ? '🔇' : '🎙️') + (b.classList.contains('genis') ? (icinde ? ' Konuşmadasın' : ' Sesli Konuşma') : '');
    b.hidden = yok;
    b.classList.toggle('konusuyor', icinde);
    if (b.textContent !== yazi) b.textContent = yazi;
  }
  konusTazele?.();
}

// ---- Çizim ----
const cek = h => { if (!oda?.hamle(h, { cekirdek: true }) && oda && !oda.bagli) ar.bildir('Bağlantı bekleniyor…'); };
const kapi = () => ({ istekler: oda.istekler ?? [], kabul: k => oda?.kabul(k), reddet: k => oda?.reddet(k), botEkle: () => oda?.botEkle(), cikar: pid => oda?.cikar(pid) });

function degisti(neden) {
  if (neden === 'istek' && calisan && oda.istekler.length && performance.now() - sonIstek > 5000) {
    sonIstek = performance.now();
    ar.bildir(`🚪 ${oda.istekler.at(-1).ad} katılmak istiyor`); titret([30]); }
  if (neden === 'botDolu') ar.bildir('Oda dolu ve botlar oynuyor. Yeni oyuncu için bir botu çıkar.');
  if (neden === 'yeniKurucu') ar.bildir(`👑 Kurucu koptu, odayı artık ${oda.g.kisiler[0].ad} yönetiyor. Oyun sürüyor.`);
  if (neden === 'dustu') ar.bildir(`${oda.dusen} uzun süre dönmedi, yeri boşaldı. Aynı odaya dönerse kendiliğinden girer.`);
  if (neden === 'botBozuk') ar.bildir('Bot takıldı; bu oyunda bot kapatıldı.');
  if (neden === 'surum' && oda.rol === 0 && performance.now() - sonSurum > 10000) {
    sonSurum = performance.now();
    ar.bildir(oda.surumFarki === 'bu' ? 'Katılmak isteyen telefonda daha yeni sürüm var. Bu telefonda uygulamayı güncelle.' : 'Katılmak isteyen telefonda eski sürüm var. Orada uygulama güncellenmeli.');
  }
  ciz();
  ustEkler();
  konusCiz();
  odaTazele?.();
}

// ---- Sürüm ----
// Yeni sürüm arka planda iner ve bekler. Sayfa yalnız oyuncu düğmeye basınca yenilenir; maçta düğme görünmez.
let kayit = null, sonSurum = -Infinity, sonBakis = 0, guncelleniyor = false;
const bekleyenSurum = () => (navigator.serviceWorker?.controller ? kayit?.waiting ?? null : null);
// Yeni sürüm inince uygulama kendiliğinden yenilenir; maçı, konuşmayı, açık pencereyi, yazılan yazıyı ve bekleyen daveti bölmez.
// Yenileme işe yaramazsa döngüye girmesin diye on dakikada bir denenir; düğme her zaman durur.
let otomatikSaat = null;
const guncellenebilir = () => bekleyenSurum() && !guncelleniyor && !calisan && !konusma?.icinde && !davet && !document.hidden && !document.querySelector('dialog[open]') && !document.activeElement?.matches('input, textarea');
function otomatikGuncelle() {
  if (otomatikSaat || !guncellenebilir()) return;
  otomatikSaat = setTimeout(() => {
    otomatikSaat = null;
    if (!guncellenebilir()) return;
    try {
      if (Date.now() - Number(sessionStorage.getItem('yo:otomatik') ?? 0) < 600000) return;
      sessionStorage.setItem('yo:otomatik', String(Date.now()));
    } catch { return; }
    guncelle();
  }, 1200);
}
setInterval(otomatikGuncelle, 5000);
function ustEkler() {
  otomatikGuncelle();
  const yer = calisan ? null : uyg.querySelector('.karsilama > .kart, .ekran > .oyun-liste, .lobi > .kart');
  if (!yer) return;
  const farkli = oda?.farkliSurum() ?? [], imza = `${!!bekleyenSurum()}|${farkli.join()}`;
  if (yer.parentNode.dataset.ek === imza) return;
  yer.parentNode.dataset.ek = imza;
  yer.parentNode.querySelectorAll('.ust-ek').forEach(x => x.remove());
  if (bekleyenSurum()) yer.before(ar.yeniSurum(guncelle));
  if (farkli.length) yer.before(ar.surumUyarisi(`Telefonlardaki sürümler farklı (${farkli.join(', ')}). Oyun yanlış görünebilir; herkes menüdeki “Güncelle” düğmesine bassın ya da uygulamayı kapatıp yeniden açsın.`));
}
async function guncelle() {
  if (calisan || guncelleniyor) return;
  guncelleniyor = true;
  document.querySelectorAll('.yeni-surum, .guncelle').forEach(b => { b.disabled = true; b.textContent = 'Güncelleniyor…'; });
  if (kayit && !kayit.waiting) {
    try { await kayit.update(); } catch { /* çevrim dışı */ }
    for (let i = 0; i < 100 && kayit.installing; i++) await new Promise(t => setTimeout(t, 200));
  }
  if (!kayit?.waiting) { location.reload(); return; }
  kayit.waiting.postMessage('gec');
  setTimeout(() => location.reload(), 5000);
}
async function surumKur() {
  if (!('serviceWorker' in navigator) || (yerel && !yayin)) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (guncelleniyor) location.reload(); });
  kayit = await navigator.serviceWorker.register('./sw.js' + (yayin ? '?yayin=1' : ''), { updateViaCache: 'none' });
  sonBakis = performance.now();
  const izle = y => y?.addEventListener('statechange', () => { if (y.state === 'installed') setTimeout(ustEkler, 0); });
  izle(kayit.installing);
  kayit.addEventListener('updatefound', () => izle(kayit.installing));
  ustEkler();
  (await navigator.serviceWorker.ready).active.postMessage('doldur');
}
// Uygulama uzun süre açık kalırsa öne gelince yeni sürüme bakılır.
function surumeBak() {
  if (!kayit || performance.now() - sonBakis < 600000) return;
  sonBakis = performance.now();
  kayit.update().catch(() => {});
}

function ciz() {
  if (ekran === 'hata') return;
  if (!oda) {
    if (ekran !== 'karsilama') { ekran = 'karsilama'; serit.hidden = true; document.body.classList.remove('kopuk'); gonderiyorCiz(false); karsila(); }
    return;
  }
  const { g, rol } = oda, kurucu = rol === 0;
  document.body.classList.toggle('kopuk', !oda.bagli);
  gonderiyorCiz(oda.bekliyor);
  seritCiz();
  const kapida = kurucu ? oda.istekler.map(k => k.okuEtiketi).join() : '';
  if (kurucu && oda.d.kisiler.length === 1) {
    oyunuBirak();
    gec(`davet:${!!oda.iz}:${kapida}`, () => ar.davet({ kod: oda.kod, isaret: oda.isaret, paylas, kopyala, ...kapi(), kapat: async () => { if (await ar.onayla('Oda kapansın mı?', 'Odayı Kapat')) odayiKapat(); } }), 'davet');
    return;
  }
  if (!kurucu && oda.evre !== 'icerde' && !g) {
    const { aday } = oda;
    if (aday) {
      gec('aday:' + aday.acik + aday.cok, () => ar.isaretSor({ isaret: aday.isaret, cok: aday.cok, ayni: () => oda?.adayYanit(aday.acik, true), farkli: () => oda?.adayYanit(aday.acik, false), vazgec: odayiKapat }));
      return;
    }
    if (oda.surumFarki) {
      const bu = oda.surumFarki === 'bu';
      gec('surum:' + bu, () => ar.bekleme({
        metin: bu ? 'Bu telefonda uygulamanın eski sürümü var, kurucuyla konuşamıyor. Güncelleyince odaya kendiliğinden bağlanır.'
          : 'Kurucunun telefonunda uygulamanın eski sürümü var. Orada uygulama güncellenince kendiliğinden bağlanacaksın.',
        dugmeler: [bu ? dugme('Güncelle', guncelle, 'dugme-ana genis guncelle') : null, dugme('Vazgeç', odayiKapat, 'genis')],
      }));
      return;
    }
    const onay = oda.evre === 'bekliyor';
    gec('bekle:' + onay + !!oda.uzadi, () => ar.bekleme({
      metin: onay ? 'Kapıyı çaldın! Kurucunun seni içeri almasını bekliyorsun…'
        : oda.uzadi ? 'Kurucuya ulaşılamıyor. Uygulaması kapalı ya da oda kapanmış olabilir. Açınca kendiliğinden bağlanırsın; oda kapandıysa Vazgeç’e basıp yeni kodla katıl.' : 'Odaya bağlanılıyor… Kurucunun telefonunda uygulama açık olmalı.',
      dugmeler: [dugme('Vazgeç', odayiKapat, 'genis')],
    }));
    return;
  }
  if (!g) return;
  if (g.sahne === 'mac' && g.mac.ben >= 0) { macCiz(g, kurucu, kapida); return; }
  oyunuBirak();
  if (g.sahne === 'mac') {
    gec('izle:' + g.mac.macId + g.mac.bitti + kurucu, () => ar.bekleme({ metin: g.mac.bitti ? 'Maç bitti, yeni oyun bekleniyor…' : 'Şu an bir maç sürüyor. Bitince sen de katılacaksın.', dugmeler: [dugme('Oda', odaPenceresi, 'genis'), kurucu ? dugme('Oyunu Bitir', async () => { if (oda?.g?.mac?.bitti || await ar.onayla('Maç sayılmadan bitsin mi?', 'Bitir')) cek({ tip: 'menu' }); }, 'genis') : null] }));
  } else if (g.sahne === 'lobi' && oyunlar.has(g.oyun)) {
    gec('lobi:' + g.surum, () => ar.lobi({
      g, kurucu, oyun: oyunlar.get(g.oyun).oyun, botVar: !!oyunlar.get(g.oyun).bot, ayarla: (id, deger) => cek({ tip: 'ayar', id, deger }),
      basla: () => cek({ tip: 'basla' }), geri: () => cek({ tip: 'menu' }), karistir: () => oda.siraKaristir(), konus: konusPenceresi,
    }), 'lobi:' + g.oyun);
  } else if (g.sahne === 'lobi') eksikOyun(kurucu);
  else {
    const internetYok = kurucu && oda.bagli && !oda.ag?.acik() && oda.agBeklendi;
    gec(`menu:${g.surum}:${kapida}:${internetYok}`, () => ar.menu({ internetYok,
      g, kurucu, oyunlar, ...kapi(), sec: oyun => cek({ tip: kurucu ? 'sec' : 'oner', oyun }), ayarlar: ayarlarAc, odaAc: odaPenceresi, konus: konusPenceresi,
    }), 'menu');
  }
}

let ekranTuru = '';
function gec(anahtar, kur, tur = anahtar) {
  if (ekran === anahtar) return;
  ekran = anahtar;
  sahne.sahneMod('menu');
  uyg.replaceChildren(kur());
  ustEkler();
  if (tur !== ekranTuru) { sahne.durHepsi(); scrollTo(0, 0); if (ekranTuru) sahne.gecis(uyg.firstElementChild, { tur: 'kay' }); }
  ekranTuru = tur;
}

function eksikOyun(kurucu) {
  gec('eksik', () => ar.bekleme({ metin: 'Bu oyun bu telefonda yüklenemedi. Sayfayı yenileyip yeniden deneyin.',
    dugmeler: [dugme('Yenile', () => location.reload(), 'dugme-ana genis'), kurucu ? dugme('Oyunlara Dön', () => cek({ tip: 'menu' }), 'genis') : null] }));
}

// Modül isteğe bağlı bir arka plan kipi verebilir (sahne: 'savas'). sahne.js tanımıyorsa olağan kip kullanılır. Sonuç ekranında da kalır.
function oyunSahnesi(kip, olagan = 'oyun') {
  if (typeof kip === 'string' && /^[a-z]{1,20}$/.test(kip)) {
    sahne.sahneMod(kip);
    if (document.querySelector('.sa-mod-' + kip)) return;
  }
  sahne.sahneMod(olagan);
}

function oyunuBirak() {
  if (!calisan) return;
  try { calisan.oyun.kapat?.(); } catch (h) { console.error('kapat hatası', h); }
  sahne.durHepsi();
  efekt.temizle();
  ses.ortam(null);
  calisan = null; kok = null; siraVardi = false;
  uykuBirak();
  document.body.classList.remove('macta');
}

function macCiz(g, kurucu, kapida) {
  const k = oyunlar.get(g.oyun);
  if (!k) { oyunuBirak(); eksikOyun(kurucu); return; }
  const { mac } = g;
  if (calisan?.macId !== mac.macId) {
    oyunuBirak();
    kok = e('div', { sinif: `oyun oyun-${g.oyun}` });
    calisan = { macId: mac.macId, oyun: k.oyun, cizilen: null, kopan: e('div'), ust: e('div'), alt: e('div'), ipucu: e('small', { sinif: 'acele-yok', hidden: true, metin: 'Sıra sende, acele yok 🙂' }),
      kapi: e('button', { type: 'button', sinif: 'simge-dugme yeni-istek', 'aria-label': 'Katılmak isteyen var', metin: '🚪', tikla: odaPenceresi }) };
    ekran = 'mac'; ekranTuru = 'mac';
    uyg.replaceChildren(e('section', { sinif: 'ekran mac' },
      e('header', { sinif: 'ust' }, e('div', { sinif: 'mac-baslik' }, e('h1', { sinif: 'mac-ad', metin: `${k.oyun.emoji} ${k.oyun.ad}` }), calisan.ipucu),
        e('div', { sinif: 'satir' }, calisan.kapi, e('button', { type: 'button', sinif: 'simge-dugme konus-dugme', 'aria-label': 'Sesli konuşma', metin: '🎙️', hidden: true, tikla: konusPenceresi }),
          e('button', { type: 'button', sinif: 'simge-dugme', 'aria-label': 'Oyun menüsü', metin: '☰', tikla: () => oyunMenusu(k.oyun) }))),
      calisan.kopan, calisan.ust, kok, calisan.alt));
    scrollTo(0, 0);
    oyunSahnesi(k.oyun.sahne);
    ses.ortam(mac.g.bitti ? null : k.oyun.sahne);
    sahne.gecis(uyg.firstElementChild, { tur: 'kar' });
    document.body.classList.add('macta');
    uykuAl();
  }
  calisan.kapi.hidden = !kapida;
  if (calisan.cizilen === g) return;                // görünüm değişmedi; yalnız bağlantı durumu değişti
  const ilkCizim = !calisan.cizilen;
  calisan.cizilen = g;
  calisan.kopan.replaceChildren(...[ar.kopanlar({ g, kurucu, onsuz: pid => oda?.onsuz(pid) })].filter(Boolean));
  try { k.oyun.ciz(kok, mac.g, apiKur(g)); } catch (h) { console.error('ciz hatası', h); }

  const sende = mac.g.siraSende === true && !mac.g.bitti;
  kok.classList.toggle('sira-sende', sende);
  if (sende && !siraVardi) { sonDokunma = performance.now(); if (!ilkCizim) { titret(TITRE.sira); if (ses.ortamda()) ses.cal('can', { gec: 1500, guc: 0.8 }); else ses.cal('sira'); } }
  siraVardi = sende;

  if (mac.g.bitti) {
    const s = ar.sonuc({ g, kurucu, rovans: hemen => cek({ tip: 'rovans', hemen }), menuye: () => cek({ tip: 'menu' }) });
    calisan.ust.replaceChildren(s.ust);
    calisan.alt.replaceChildren(s.alt);
    if (bittiGorulen !== mac.macId) {
      bittiGorulen = mac.macId;
      oyunSahnesi(k.oyun.sahne, 'son');
      setTimeout(() => { if (calisan?.macId === mac.macId) ses.ortam(null); }, 1500);
      scrollTo(0, 0);
      if (!oda.atla && !mac.g.bitti.gecersiz) {
        const b = mac.g.bitti, sakin = b.ortak || !b.kazananlar?.length || b.kazananlar.length === mac.adlar.length;
        // Oyunun son açılışı görülsün diye kısa bir an beklenir.
        setTimeout(() => {
          if (calisan?.macId !== mac.macId) return;
          (s.kazandim ? sahne.kazandin : sakin ? sahne.berabere : sahne.kaybettin)(document.body, { baslik: s.baslik });
        }, k.oyun.sonBekle ?? 600);
      }
    }
  }
  if (typeof k.oyun.otomatik === 'function') {
    const oto = apiKur(g, true);
    // Hamle işlemesinin içinden yeniden girilmesin diye ayrı görevde.
    setTimeout(() => {
      if (calisan?.cizilen !== g) return;
      try { k.oyun.otomatik(mac.g, oto); } catch (h) { console.error('otomatik hatası', h); }
    }, 0);
  }
}

function apiKur(g, oto = false) {
  const { macId, ben, adlar, ayrilan } = g.mac, o = oda;
  const anahtar = ad => `ozel:${macId}:${String(ad)}`, gecerli = () => o === oda && o.g?.mac?.macId === macId;
  return {
    ben, adlar, ayrilan, oyuncuSayisi: adlar.length, efekt, titret, alindi: o.alindi,
    get bagli() { return gecerli() ? o.g.mac.bagli : g.mac.bagli; },
    get yoneten() { const x = gecerli() ? o.g : g; return x.mac.koltuklar.indexOf(x.kisiler[0].pid); },   // odayı yöneten koltuk; kurucu koparsa değişir
    get cevrimici() { return o.bagli; },            // bu telefonun kendi bağlantısı
    // kilitleme: false -> onay beklerken arayüz kilitlenmez; bu hamleler gönderildikleri sırayla işlenir.
    hamle: (h, { kilitleme = true } = {}) => gecerli() && o.hamle(h, { oto, sirali: !kilitleme }),
    anlik: olay => gecerli() && o.anlikYolla(olay),
    ozel: { al: ad => depo.al(anahtar(ad)), koy: (ad, x) => depo.koy(anahtar(ad), x) },
    // Sözleşmeye ek kolaylıklar:
    yeniOlaylar: liste => o.yeniOlaylar(liste),     // [{olayNo,...}] içinden henüz oynatılmamışlar
    kalici: { al: ad => depo.al(`oyun:${g.oyun}:${ad}`), koy: (ad, x) => depo.koy(`oyun:${g.oyun}:${ad}`, x) },
  };
}

function anlikGeldi(koltuk, olay) {
  const g = oda?.g;
  if (!calisan || !g?.mac || calisan.macId !== g.mac.macId || typeof calisan.oyun.anlik !== 'function') return;
  try { calisan.oyun.anlik(kok, koltuk, olay, apiKur(g)); } catch (h) { console.error('anlik hatası', h); }
}

// Kopma üst şeritte, "acele yok" hatırlatması oyun adının altında görünür.
function seritCiz() {
  const kopuk = !!oda && !oda.bagli && (oda.rol === 0 || oda.evre === 'icerde' || !!oda.kayit.kurucu) && ekran !== 'hata';
  if (calisan) calisan.ipucu.hidden = kopuk || !oda?.bagli || !siraVardi || performance.now() - sonDokunma <= 20000;
  if (!kopuk) { clearTimeout(seritSaati); seritSaati = null; serit.hidden = true; return; }
  // Açılışta ve öne dönüşte kısa süren kopmada yanıp sönmesin.
  if (serit.hidden) seritSaati ??= setTimeout(() => { seritSaati = null; if (oda && !oda.bagli) seritYaz(); }, 2500);
  else seritYaz();
}
function seritYaz() {
  const yazi = oda.rol === 1 && (!oda.ag || oda.ag.acik()) ? (oda.kayit.yedek ? 'Kurucuya ulaşılamıyor… Dönmezse oda birazdan başka bir oyuncuya geçer.' : 'Bağlantı bekleniyor… Kurucunun telefonuna ulaşılamıyor.') : 'Bağlantı bekleniyor… İnternetini denetle.';
  if (serit.textContent !== yazi) serit.textContent = yazi;
  serit.hidden = false;
}

// Hamle yoldayken yeniden basılamaz ama ekran solmaz; yalnız basılan düğme belli olur. Uzarsa ötekiler soluklaşır.
let basilan = null, gecikmeSaati = null;
addEventListener('click', o => { if (!document.body.classList.contains('gonderiyor')) basilan = o.target.closest?.('.oyun button') ?? null; }, true);
function gonderiyorCiz(acik) {
  const b = document.body.classList;
  if (acik === b.contains('gonderiyor')) return;
  b.toggle('gonderiyor', acik);
  clearTimeout(gecikmeSaati);
  b.remove('gecikti');
  document.querySelectorAll('.basili').forEach(x => x.classList.remove('basili'));
  if (!acik) return;
  basilan?.classList.add('basili');
  gecikmeSaati = setTimeout(() => b.add('gecikti'), 400);
}
setInterval(seritCiz, 1000);
addEventListener('pointerdown', () => { sonDokunma = performance.now(); }, { passive: true });

// ---- Pencereler ----
function odaPenceresi() {
  if (!oda) return;
  ar.odaPenceresi({
    g: () => oda?.g, kurucu: oda.rol === 0, kod: oda.kod, isaret: oda.isaret, paylas, kopyala, ...kapi(), istekler: () => oda?.istekler ?? [],
  }, f => { odaTazele = f; });
}

function oyunMenusu(o) {
  const kurucu = oda?.rol === 0;
  ar.pencere(o.ad, kapat => [
    e('p', { metin: ar.nasilMetni(o, oda?.g?.mac?.adlar.length ?? 2) }),
    dugme('Oda ve Oyuncular', () => { kapat(); odaPenceresi(); }, 'genis'),
    tamEkranVar() ? dugme(ayar.tamEkran ? 'Tam Ekrandan Çık' : 'Tam Ekran', () => { kapat(); tamEkranDegis(!ayar.tamEkran); }, 'genis') : null,
    dugme('Ayarlar', () => { kapat(); ayarlarAc(); }, 'genis'),
    kurucu ? dugme('Oyunu Bitir', async () => {
      kapat();
      if (oda?.g?.mac?.bitti || await ar.onayla('Maç sayılmadan bitsin mi?', 'Bitir')) cek({ tip: 'menu' });
    }, 'genis dugme-tehlike') : null,
  ], { kapatYazi: 'Oyuna Dön' });
}

function ayarlarAc() {
  if (!oda) return;
  ar.ayarPenceresi({
    kurucu: oda.rol === 0, ad: ayar.ad, titresim: ayar.titresim, hareketAz: ayar.hareketAz, ses: ayar.sesDuzeyi, ortam: ayar.ortamDuzeyi,
    adDegis: a => { const ad = adDuzelt(a); if (ad) { ayarYaz({ ad }); oda?.adDegistir(ad); } return ayar.ad; },
    titresimDegis: titresim => ayarYaz({ titresim }), hareketDegis: hareketAz => ayarYaz({ hareketAz }),
    tamEkran: tamEkranVar() ? ayar.tamEkran : null, tamEkranDegis,
    // Parmak kalkınca örnek ses çalar ki düzey duyulsun.
    sesDegis: (x, son) => { ayarYaz({ sesDuzeyi: x }); if (son) ses.cal(ses.ortamda() ? 'top' : 'dogru'); },
    ortamDegis: (x, son) => { ayarYaz({ ortamDuzeyi: x }); if (son && !ses.ortamda()) ses.cal('uzakTop', { guc: x / 70 }); },
    skorSifirla: () => cek({ tip: 'skorSifirla' }), odaKapat: odayiKapat, hepsiniSil,
  });
}

async function odayiKapat() {
  const o = oda;
  if (!o) return;
  konusmaBirak();
  oda = null;
  oyunuBirak();
  await o.odayiKapat();
  ekran = '';
  ciz();
}

async function hepsiniSil() {
  const o = oda;
  konusmaBirak();
  oda = null;
  oyunuBirak();
  await o?.odayiKapat();
  for (const a of depo.adlar()) depo.sil(a);
  if (window.caches) for (const ad of await caches.keys()) if (ad.startsWith('yilbasi-oyunlari-')) await caches.delete(ad);
  const kayit = await navigator.serviceWorker?.getRegistration('./').catch(() => null);
  await kayit?.unregister();
  setTimeout(() => location.reload(), 400);
}

// ---- Ekran açık kalsın ----
async function uykuAl() {
  if (uyku || document.hidden || !navigator.wakeLock) return;
  try {
    uyku = await navigator.wakeLock.request('screen');
    uyku.addEventListener('release', () => { uyku = null; });
    if (!calisan) uykuBirak();
  } catch { uyku = null; }
}
function uykuBirak() { uyku?.release().catch(() => {}); uyku = null; }

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { gizlendi = Date.now(); oda?.pagehide(); return; }
  oda?.uyandir();
  const m = oda?.g?.mac;
  if (gizlendi) bayatBak(Date.now() - gizlendi, !!m && !m.bitti);
  gizlendi = 0;
  surumeBak();
  if (calisan) uykuAl();
});
addEventListener('pagehide', () => { konusma?.ayril(); oda?.pagehide(); });
addEventListener('pageshow', o => { if (o.persisted) location.reload(); });
addEventListener('online', () => oda?.uyandir());

// Geri tuşu oyunu kapatmaz: pencereyi kapatır, maçta oyun menüsünü açar, lobide menüye döner.
addEventListener('popstate', () => {
  if (!oda) return;
  const p = [...document.querySelectorAll('dialog[open]')].at(-1), lobide = oda.g?.sahne === 'lobi' && oda.rol === 0;
  if (!p && !calisan && !lobide) return;            // ana menüde bir kez daha basınca çıkar
  history.pushState({ yo: 1 }, '');
  if (p) p.close();
  else if (calisan) oyunMenusu(calisan.oyun);
  else cek({ tip: 'menu' });
});

const gecSor = () => ar.onayla('Şimdiki odadan çıkıp davet edildiğin odaya geçilsin mi?', 'Geç');
// Kod aynı olsa da bağlantı başka kurucuyu gösteriyorsa sormadan geçilmez. Kurucusu daha belli olmayan odada
// (elle yazılan kod, onay beklerken) bağlantı zaten daha güvenilirdir; soru gerekmez.
async function kurucuSor(kayit, iz) {
  const bilinen = kayit.kurucu ? await izUret(kayit.kurucu) : kayit.iz;
  return !bilinen || bilinen === iz || kayit.eskiIz?.includes(iz)
    || ar.onayla('Bu bağlantı aynı kodu taşıyor ama başka bir kurucunun odasına götürüyor. Şimdiki odadan çıkıp ona geçilsin mi? Bağlantıyı gönderene güvenmiyorsan odada kal.', 'Geç', 'Odada Kal');
}
let basladi = false;
addEventListener('hashchange', async () => {
  davetOku();
  if (!davet || !basladi) return;
  if (davet.kod === oda?.kod) {
    const { kod, iz } = davet, simdiki = oda;
    davet = null;
    // Aynı odanın bağlantısı: kurucu ona uymuyorsa (elle katılırken yanlış kurucu onaylanmış olabilir) sorup geç.
    if (!iz || oda.rol !== 1 || await oda.kurucuUyar(iz) || !await kurucuSor(oda.kayit, iz)) return;
    if (oda === simdiki) odaAc(1, kod, iz);
    return;
  }
  const yeni = davet;
  if (oda) {
    if (!await gecSor()) { davet = null; return; }
    await odayiKapat();
    davet = yeni;
  }
  ekran = '';
  ciz();
});

// ---- Başlat ----
(async () => {
  await telefonSec();
  depo = depoKur('yo:' + (telefon ? `t${telefon}:` : ''));
  ayarOku();
  davetOku();
  sahne.sahneKur();
  [oyunlar, efekt] = await Promise.all([oyunlariYukle(), efektYukle()]);
  sahne.sahneBagla({ titret, efekt });
  hareketUygula();
  const k = depo.al('oda');
  const gecerli = k && (k.rol === 0 || k.rol === 1) && typeof k.kod === 'string' && davetCoz(k.kod)?.kod === k.kod;
  const son = depo.al('sonCanli'), bosSure = gecerli && Number.isFinite(son?.an) ? Date.now() - son.an : 0, bayat = bosSure > BAYAT;
  // Soru ekrandayken başka bir bağlantı açılırsa yanıt ona sayılmaz, yeniden bakılır.
  let d, don;
  do {
    d = davet;
    if (!gecerli) don = null;
    else if (!d) don = bayat && k.rol === 0 && (!son.mac || await bayatSor(bosSure)) ? null : {};
    else if (d.kod !== k.kod && bayat && !son.mac) don = null;
    else if (d.kod !== k.kod) don = await gecSor() ? null : {};
    else don = !d.iz || k.rol === 0 || await kurucuSor(k, d.iz) ? { iz: d.iz } : {};
  } while (davet !== d);
  basladi = true;
  if (don) {
    odaAc(k.rol, k.kod, don.iz ?? null);
    if (k.rol === 1 && !d) bayatBak(bosSure, !!son?.mac);
  }
  else {
    if (gecerli) odaVerisiSil(depo);
    ciz();
    if (bayat && !davet) ar.bildir(bayatYazi);
  }
  surumKur().catch(h => console.info('Çevrim dışı kopya kurulamadı', h));
})().catch(h => { console.error(h); hata('Uygulama açılamadı.', 'Yenile', () => location.reload()); });
