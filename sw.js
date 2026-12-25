// Yayında: her sürüm kendi önbelleğinde bütün hâlde durur ve oradan açılır; yeni sürüm arka planda iner, oyuncu
// "Güncelle" deyince ya da uygulama kapanıp açılınca geçilir. Dosyalar özetiyle denetlenir, iki sürüm karışmaz.
// localhost'ta: önce ağ, böylece geliştirirken hep son dosya görünür (?yayin=1 ile yayındaki gibi).
// Aşağıdaki bölümü araclar/yayin-hazirla.ps1 yazar; elle değiştirme.
// <liste>
const SURUM = '96327f6dbec5';
const DOSYALAR = {
  './': '47f377b66306fb71',
  './css/masa.css': '959b0b8fb3d72da0',
  './css/ortak.css': '31d6d801de52720a',
  './css/oyunlar/amiral-batti.css': '5fe4d81a0eea9697',
  './css/oyunlar/ayni-frekans.css': '10d8fda9b6fa8065',
  './css/oyunlar/ben-kimim.css': 'b3f88f509d94200b',
  './css/oyunlar/beni-taniyor-musun.css': '90139a4be30128cd',
  './css/oyunlar/ciz-tahmin.css': 'd3df2ce77c2f797d',
  './css/oyunlar/emlak.css': 'b193de4ba018d2f0',
  './css/oyunlar/gizli-teklif.css': 'd3f260b4750ce018',
  './css/oyunlar/harf-firtinasi.css': '7327c65275ef6478',
  './css/oyunlar/ortak-anlatma.css': 'c9d7eeddad502ca1',
  './css/oyunlar/simsek-duello.css': '18e1e16d99ffeb9d',
  './css/oyunlar/uydur-bakalim.css': 'f2dcf46f9708e00b',
  './css/oyunlar/yalanci-zar.css': '2519d0bdd62b14ee',
  './css/oyunlar/yasak-kelime.css': 'e5826b806b320e2b',
  './css/sahne.css': 'ee83d135b3290ccb',
  './gorsel/altin.svg': 'b84da8c1091e1303',
  './gorsel/ana-sahne.svg': '84d00e4edf645edd',
  './gorsel/batik.svg': '6dfd395150b9a5d6',
  './gorsel/ev-1.svg': '3c142a89c5570293',
  './gorsel/ev-2.svg': '50fff2456e803834',
  './gorsel/gemi-2.svg': 'f852f05d36b30900',
  './gorsel/gemi-3.svg': '4d85e4450f07a80a',
  './gorsel/gemi-4.svg': 'f3c6439520f38d99',
  './gorsel/gemi-5.svg': '45ff9d594e4c7714',
  './gorsel/isabet.svg': 'fc32a4a854ef482f',
  './gorsel/iska.svg': 'c1163f55851de57d',
  './gorsel/kapak-amiral-batti.svg': '2256cfb5ddd1395f',
  './gorsel/kapak-ayni-frekans.svg': '0b9fe6e492d6e350',
  './gorsel/kapak-ben-kimim.svg': '3f841908ca30ae2c',
  './gorsel/kapak-beni-taniyor-musun.svg': 'eea640209955ce88',
  './gorsel/kapak-ciz-tahmin.svg': 'd53f5771dfa5255f',
  './gorsel/kapak-emlak.svg': '907ade23874e6519',
  './gorsel/kapak-gizli-teklif.svg': '3d025a1175dbf752',
  './gorsel/kapak-harf-firtinasi.svg': '0d2653cdf4c77c29',
  './gorsel/kapak-simsek-duello.svg': '435bddcd5b704ea0',
  './gorsel/kapak-uydur-bakalim.svg': '94dd896297b4f828',
  './gorsel/kapak-yalanci-zar.svg': 'd97a073b6458b505',
  './gorsel/kapak-yasak-kelime.svg': 'e8fc6faeec09051d',
  './gorsel/kar-kuregi.svg': '115dcc8464f7ac19',
  './gorsel/karakter-1-mutlu.svg': '7210241506e978c4',
  './gorsel/karakter-1-saskin.svg': '712a1190a3ac182b',
  './gorsel/karakter-1.svg': 'ddba7cdf757a7f64',
  './gorsel/karakter-2-mutlu.svg': 'bd24171bcc26f6d6',
  './gorsel/karakter-2-saskin.svg': '0d108cc0af6eeef5',
  './gorsel/karakter-2.svg': 'b1042a8507b57987',
  './gorsel/karakter-3-mutlu.svg': '5c5d7deb4223c4e5',
  './gorsel/karakter-3-saskin.svg': 'd19d418f9ae2a666',
  './gorsel/karakter-3.svg': 'f0918d2ad32b939d',
  './gorsel/karakter-4-mutlu.svg': '18e426a4f1538cad',
  './gorsel/karakter-4-saskin.svg': 'b8274e9dfb5e7a89',
  './gorsel/karakter-4.svg': '0142c25a9d8cee5d',
  './gorsel/karakter-5-mutlu.svg': '3e422699357a0f15',
  './gorsel/karakter-5-saskin.svg': '52487d557185101b',
  './gorsel/karakter-5.svg': '9f7090f9d17296c0',
  './gorsel/karakter-6-mutlu.svg': '7b75a3614f70ed01',
  './gorsel/karakter-6-saskin.svg': 'ed98d6eb5cd83c5a',
  './gorsel/karakter-6.svg': 'af6732fd0ef793fa',
  './gorsel/karakter-7-mutlu.svg': '225d0679d95d3c36',
  './gorsel/karakter-7-saskin.svg': '202909baa34c2376',
  './gorsel/karakter-7.svg': 'fa00840410ee89fe',
  './gorsel/karakter-8-mutlu.svg': '5f349a0a59dec17f',
  './gorsel/karakter-8-saskin.svg': '237b0a73d3f1a9a5',
  './gorsel/karakter-8.svg': 'f2ba2ad7a30046a9',
  './gorsel/kare-ampul.svg': 'd642a4f58395ed19',
  './gorsel/kare-ayicik.svg': 'b95a537078d3d028',
  './gorsel/kare-baklava.svg': '518efcbc2ddd4d8a',
  './gorsel/kare-bariyer.svg': 'c12e0a6fd554e7c1',
  './gorsel/kare-cay.svg': '392e0ad8cdb9132f',
  './gorsel/kare-dag.svg': '0a8a331992f5ea25',
  './gorsel/kare-ev.svg': 'e0dcc3f22cfc35dc',
  './gorsel/kare-fatura.svg': 'bd8287237f8d434a',
  './gorsel/kare-film.svg': '69074e563981ece5',
  './gorsel/kare-fincan.svg': '51e7cb6dd56760f4',
  './gorsel/kare-kar.svg': '9abc737c03069441',
  './gorsel/kare-kemer.svg': '3c0a5456bd66cc1e',
  './gorsel/kare-kestane.svg': 'eb62bbad0890379d',
  './gorsel/kare-kubbe.svg': '7282ecb5fca693d1',
  './gorsel/kare-kumbara.svg': 'f5c239fb972c5d2a',
  './gorsel/kare-lokma.svg': 'e974ef6fa05dc620',
  './gorsel/kare-paket.svg': '6b78d83f041d11da',
  './gorsel/kare-paten.svg': '604263d8a9e73bc0',
  './gorsel/kare-simit.svg': 'd53d33099be83dff',
  './gorsel/kare-tren.svg': '09d28ca37063c816',
  './gorsel/kare-vapur.svg': '92914842eefb8744',
  './gorsel/kare-yali.svg': 'c3e82a415cca00a6',
  './gorsel/kart-arkasi.svg': 'f18210d9b2e50261',
  './gorsel/konak.svg': '645baef6e95002c9',
  './gorsel/kupa.svg': '6ea6454ee1307a8f',
  './gorsel/kupon.svg': 'd78e46880c94af6c',
  './gorsel/mod-ask.svg': 'e776f002abed28ab',
  './gorsel/mod-esyalar.svg': '5837aa627faedb10',
  './gorsel/mod-hayvanlar.svg': '52987703db579dfa',
  './gorsel/mod-karakterler.svg': '26fa80a081d421fb',
  './gorsel/mod-karisik.svg': '70794762761c77ec',
  './gorsel/mod-meslekler.svg': '56f13c829c3dd88e',
  './gorsel/mod-unluler.svg': 'cecaabdd96cf7ad5',
  './gorsel/mod-yerler.svg': 'e30e74e0ac5b7806',
  './gorsel/mod-yilbasi.svg': 'ec68c0b5c63641ea',
  './gorsel/mod-yiyecekler.svg': 'e4571f8b518a8abb',
  './gorsel/nazar.svg': '8cee7275ee1bf807',
  './gorsel/oda.svg': 'd5ea44868cfb1c07',
  './gorsel/piyon-1.svg': '12d13fe3aebe971f',
  './gorsel/piyon-2.svg': 'f79b8bdc739dc0e9',
  './gorsel/piyon-3.svg': 'de5bcbe53139ea45',
  './gorsel/piyon-4.svg': '0843026fb723ef93',
  './gorsel/piyon-5.svg': '31f30ba0ed3d768e',
  './gorsel/piyon-6.svg': '01c6ad0a3a22053d',
  './gorsel/rozet-1.svg': '99e759619522377b',
  './gorsel/rozet-2.svg': '0f7df7169d8faee5',
  './gorsel/rozet-3.svg': '6f732578967076b1',
  './gorsel/rozet-4.svg': '19c223a9799085e8',
  './gorsel/rozet-5.svg': '315279b99871c51b',
  './gorsel/rozet-6.svg': '82b73741ff374f63',
  './gorsel/uygulama-simgesi.svg': '651bc8fb23a76db5',
  './gorsel/zar-1.svg': '1cd3ce06b6833eb0',
  './gorsel/zar-2.svg': 'c2cda258ad57d79c',
  './gorsel/zar-3.svg': '4770693aba53e69b',
  './gorsel/zar-4.svg': '21556ebda6c87d5e',
  './gorsel/zar-5.svg': 'f86f3c0b138a75ca',
  './gorsel/zar-6.svg': '40ec58b953f0c800',
  './gorsel/zar-kabi.svg': 'ee40a09cab33f9ae',
  './js/cekirdek/ag.js': 'b411076e1bf00023',
  './js/cekirdek/arayuz.js': '19468de0742f72ae',
  './js/cekirdek/efekt.js': '2edad2deb19d98d2',
  './js/cekirdek/kripto.js': '3aa1a051d1701c1b',
  './js/cekirdek/masa.js': 'f8a7ec4cda362c8a',
  './js/cekirdek/oda.js': 'ee4515261098e29d',
  './js/cekirdek/ortak.js': 'fb7cb3f5c9eee848',
  './js/cekirdek/oyunlar.js': '37e3d7be7c13e226',
  './js/cekirdek/sahne.js': 'a1e2cdb90049453a',
  './js/cekirdek/surum.js': '349605f4032ebe5d',
  './js/cekirdek/uygulama.js': 'dbcf817db7e415c2',
  './js/oyunlar/amiral-batti.js': '646b0a2f2f651dbf',
  './js/oyunlar/anlatma-motoru.js': 'dde68827ac6e57c8',
  './js/oyunlar/ayni-frekans.js': 'c64d0d111d0bc11d',
  './js/oyunlar/ben-kimim-masa.js': '2d0985c3f7bda042',
  './js/oyunlar/ben-kimim-sahne.js': '33eec76485b7cd4a',
  './js/oyunlar/ben-kimim.js': '4b7b0a65e9b3d355',
  './js/oyunlar/beni-taniyor-musun.js': '1fb98a7391a1010b',
  './js/oyunlar/ciz-tahmin.js': 'be52a8fd9d475836',
  './js/oyunlar/emlak.js': '8f440b15c78b85d0',
  './js/oyunlar/gizli-teklif.js': '45886871cea08325',
  './js/oyunlar/harf-firtinasi.js': 'b6f05fa724324b5e',
  './js/oyunlar/ortak-anlatma.js': 'c53f65fed3d01cd1',
  './js/oyunlar/simsek-duello.js': 'd21112415acf143d',
  './js/oyunlar/uydur-bakalim.js': '537bbe6839adeda8',
  './js/oyunlar/yalanci-zar.js': '739c4fa26b631c1a',
  './js/oyunlar/yasak-kelime.js': '6e64ee89f13a699d',
  './manifest.webmanifest': '29837ec0ba5440ba',
  './simge/simge-192.png': '4a4aa97c386c043c',
  './simge/simge-512.png': '2b9ab0b102a9f4d3',
  './simge/simge-maske-512.png': '2b9ab0b102a9f4d3',
  './veri/icerik-a.json': '1db3afabd8765cd8',
  './veri/icerik-b.json': 'eb485ead5a0421c9',
  './veri/icerik-c.json': '23789dc109e154af',
  './veri/icerik-d.json': '7a8139e9e2d57469',
};
// </liste>
const ONEK = 'yilbasi-oyunlari-';
const DEPO = ONEK + SURUM;
const YAYIN = !['localhost', '127.0.0.1'].includes(self.location.hostname) || new URL(self.location.href).searchParams.get('yayin') === '1';
const KOK = new URL('./', self.registration.scope).href;

self.addEventListener('install', e => {
  if (!YAYIN) self.skipWaiting();
  e.waitUntil(doldur(false));
});
self.addEventListener('message', e => {
  if (e.data === 'gec') self.skipWaiting();
  // Uygulama her açılışta ister: silinen ya da yarım kalan önbellek tamamlanır.
  if (e.data === 'doldur') e.waitUntil(doldur(true));
});

// Satır sonu farkı (CRLF/LF) özeti değiştirmesin diye 13 numaralı baytlar sayılmaz.
async function ozet(tampon) {
  const o = await crypto.subtle.digest('SHA-256', new Uint8Array(tampon).filter(b => b !== 13));
  return Array.from(new Uint8Array(o, 0, 8), b => b.toString(16).padStart(2, '0')).join('');
}

async function doldur(onarim) {
  const depo = await caches.open(DEPO);
  const sorunlu = [], sira = Object.entries(DOSYALAR);
  const isci = async () => {
    for (let is = sira.shift(); is; is = sira.shift()) {
      const [yol, beklenen] = is;
      try {
        if (onarim && await depo.match(yol)) continue;
        const y = await fetch(yol, { cache: 'no-cache' });
        if (y.status === 404) { console.warn('Dosya yok', yol); continue; }      // eksik dosya kurulumu bozmaz
        if (!y.ok || (YAYIN && await ozet(await y.clone().arrayBuffer()) !== beklenen)) throw new Error(String(y.status));
        await depo.put(yol, y);
      } catch { sorunlu.push(yol); }
    }
  };
  await Promise.all(Array.from({ length: 8 }, isci));
  // Yayın yarım yüklenmişse ya da ağ koptuysa kurulum bırakılır: eski sürüm çalışır, sonra yeniden denenir.
  if (sorunlu.length && YAYIN && !onarim) {
    await caches.delete(DEPO);
    throw new Error('Sürüm bütün inmedi: ' + sorunlu.slice(0, 5).join(', '));
  }
}

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const ad of await caches.keys()) if (ad.startsWith(ONEK) && ad !== DEPO) await caches.delete(ad);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const adres = new URL(e.request.url);
  if (e.request.method !== 'GET' || !adres.href.startsWith(KOK)) return;
  const sayfa = e.request.mode === 'navigate', yol = adres.origin + adres.pathname;
  // Açılış sayfası yalnız kökten saklanır; başka bir dosyayı doğrudan açmak onun yerine geçemez.
  if (sayfa && yol !== KOK && yol !== KOK + 'index.html') return;
  e.respondWith((YAYIN ? once : oncelikAg)(e, sayfa ? KOK : yol, sayfa));
});

async function once(e, anahtar) {
  return await caches.match(anahtar, { cacheName: DEPO }) ?? fetch(e.request);
}

async function oncelikAg(e, anahtar, sayfa) {
  const agdan = fetch(sayfa ? e.request : new Request(e.request, { cache: 'no-cache' }));
  e.waitUntil(agdan.then(async y => {
    if (!y.ok || y.type !== 'basic') return;
    const kopya = y.clone();                       // sayfa gövdeyi okumadan önce kopyalanmalı
    await (await caches.open(DEPO)).put(anahtar, kopya);
  }).catch(() => {}));
  const eski = await caches.match(anahtar, { cacheName: DEPO });
  if (!eski) return agdan;
  return agdan.then(y => (y.status >= 500 ? eski : y)).catch(() => eski);
}
