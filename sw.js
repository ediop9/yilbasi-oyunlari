// Yayında: her sürüm kendi önbelleğinde bütün hâlde durur ve oradan açılır; yeni sürüm arka planda iner, oyuncu
// "Güncelle" deyince ya da uygulama kapanıp açılınca geçilir. Dosyalar özetiyle denetlenir, iki sürüm karışmaz.
// localhost'ta: önce ağ, böylece geliştirirken hep son dosya görünür (?yayin=1 ile yayındaki gibi).
// Aşağıdaki bölümü araclar/yayin-hazirla.ps1 yazar; elle değiştirme.
// <liste>
const SURUM = '87fe55c289c9';
const DOSYALAR = {
  './': '47f377b66306fb71',
  './css/masa.css': '959b0b8fb3d72da0',
  './css/ortak.css': '4343306e3483ea2c',
  './css/oyunlar/adam-asmaca.css': '4270aae8a8ba3751',
  './css/oyunlar/amiral-batti.css': '53b8082f804fd58d',
  './css/oyunlar/ayni-frekans.css': '8ad92d7a6fe5348b',
  './css/oyunlar/ben-kimim.css': '9c9ab99ce8e744b8',
  './css/oyunlar/beni-taniyor-musun.css': '10d675334e7e311a',
  './css/oyunlar/bilgi-carki.css': '84c748ced2a4d379',
  './css/oyunlar/cark.css': 'd184bf05ef359d8f',
  './css/oyunlar/carkifelek.css': '05d6408e5269a4c3',
  './css/oyunlar/ciz-tahmin.css': '5c491ab20a270aef',
  './css/oyunlar/emlak.css': '5e02b488672fa135',
  './css/oyunlar/gizli-teklif.css': '0a96040fdaf72eca',
  './css/oyunlar/harf-firtinasi.css': '7ce4de716d383024',
  './css/oyunlar/kargasa.css': '75b7b04872dec218',
  './css/oyunlar/ortak-anlatma.css': 'dad7b07c3f31cec3',
  './css/oyunlar/simsek-duello.css': '808a814ce881da1c',
  './css/oyunlar/timsah.css': 'f8d53205e6cb0f7d',
  './css/oyunlar/tombala.css': 'e586901f2a0ebab9',
  './css/oyunlar/uydur-bakalim.css': '70fb3718bb288c4d',
  './css/oyunlar/yalanci-zar.css': '0424eb49daea8dd7',
  './css/oyunlar/yasak-kelime.css': 'a36e06aa457de19a',
  './css/sahne.css': 'ee83d135b3290ccb',
  './gorsel/altin.svg': 'b84da8c1091e1303',
  './gorsel/ana-sahne.svg': '84d00e4edf645edd',
  './gorsel/batik.svg': '6dfd395150b9a5d6',
  './gorsel/doku-ahsap.svg': '49c45408ffdfea55',
  './gorsel/doku-kagit.svg': 'e19af2c71a27c562',
  './gorsel/doku-kumas.svg': '393d6f44281633f1',
  './gorsel/doku-mantar.svg': 'a6c7ed4f47da100e',
  './gorsel/doku-meyhane.svg': '38bc2d9a3692d5bd',
  './gorsel/doku-su.svg': 'b20f9420e2072ce8',
  './gorsel/doku-tahta.svg': 'f5dc4cb17173b2e8',
  './gorsel/ev-1.svg': '3c142a89c5570293',
  './gorsel/ev-2.svg': '50fff2456e803834',
  './gorsel/gemi-2.svg': 'f852f05d36b30900',
  './gorsel/gemi-3.svg': '4d85e4450f07a80a',
  './gorsel/gemi-4.svg': 'f3c6439520f38d99',
  './gorsel/gemi-5.svg': '45ff9d594e4c7714',
  './gorsel/isabet.svg': 'fc32a4a854ef482f',
  './gorsel/iska.svg': 'c1163f55851de57d',
  './gorsel/kapak-adam-asmaca.svg': '413c43bacbe86c0a',
  './gorsel/kapak-amiral-batti.svg': '2256cfb5ddd1395f',
  './gorsel/kapak-ayni-frekans.svg': '0b9fe6e492d6e350',
  './gorsel/kapak-ben-kimim.svg': '3f841908ca30ae2c',
  './gorsel/kapak-beni-taniyor-musun.svg': 'eea640209955ce88',
  './gorsel/kapak-bilgi-carki.svg': '8b58e373283c5455',
  './gorsel/kapak-carkifelek.svg': 'c3cb23d275d27990',
  './gorsel/kapak-ciz-tahmin.svg': 'd53f5771dfa5255f',
  './gorsel/kapak-emlak.svg': '907ade23874e6519',
  './gorsel/kapak-gizli-teklif.svg': '3d025a1175dbf752',
  './gorsel/kapak-harf-firtinasi.svg': '0d2653cdf4c77c29',
  './gorsel/kapak-kargasa.svg': '2aa4413f9bf19540',
  './gorsel/kapak-simsek-duello.svg': '435bddcd5b704ea0',
  './gorsel/kapak-timsah.svg': '79904d7ef8959294',
  './gorsel/kapak-tombala.svg': 'e30cbdda1f9ed39c',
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
  './gorsel/kare-avcilar.svg': '26d60276f3ac8473',
  './gorsel/kare-bagcilar.svg': 'e41850f6d10fcc35',
  './gorsel/kare-bakirkoy.svg': '2f8fcc72033ba66e',
  './gorsel/kare-balat.svg': '56e113f9da4aed9f',
  './gorsel/kare-bariyer.svg': 'c12e0a6fd554e7c1',
  './gorsel/kare-besiktas.svg': 'f473e5bb33c04f4c',
  './gorsel/kare-beylikduzu.svg': 'e05289bfface16f1',
  './gorsel/kare-cay.svg': '392e0ad8cdb9132f',
  './gorsel/kare-esenler.svg': '24532a5ebebf1fb4',
  './gorsel/kare-ev.svg': 'e0dcc3f22cfc35dc',
  './gorsel/kare-fatura.svg': 'bd8287237f8d434a',
  './gorsel/kare-florya.svg': '14d60fba4160bc98',
  './gorsel/kare-gungoren.svg': '6e27730b057a8026',
  './gorsel/kare-kadikoy.svg': '504f5f53b18a4e60',
  './gorsel/kare-kar.svg': '9abc737c03069441',
  './gorsel/kare-kartal.svg': '23508d649181c42b',
  './gorsel/kare-kemer.svg': '3c0a5456bd66cc1e',
  './gorsel/kare-kumbara.svg': 'f5c239fb972c5d2a',
  './gorsel/kare-metrobus.svg': '2458dd7390b98ba6',
  './gorsel/kare-moda.svg': '840802ac7883bb25',
  './gorsel/kare-nisantasi.svg': '7edf76eaeccfb66b',
  './gorsel/kare-paket.svg': '6b78d83f041d11da',
  './gorsel/kare-pendik.svg': '9e5823cc8f7ef02c',
  './gorsel/kare-sisli.svg': 'f5415e209709eb97',
  './gorsel/kare-taksim.svg': 'b2d6e0a6dd96c1ce',
  './gorsel/kare-tren.svg': '09d28ca37063c816',
  './gorsel/kare-uskudar.svg': '871b134d0760fae7',
  './gorsel/kare-vapur.svg': '92914842eefb8744',
  './gorsel/kare-yali.svg': 'c3e82a415cca00a6',
  './gorsel/kare-yesilkoy.svg': '39ace41159ef3287',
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
  './gorsel/muhur.svg': '1f096e8a9a1fd5e7',
  './gorsel/mum.svg': 'a41f4dfd5b3bbdfc',
  './gorsel/nazar.svg': '8cee7275ee1bf807',
  './gorsel/neon-bul.svg': '51684decb256616b',
  './gorsel/neon-fisek.svg': '2bb3146bc51f40b0',
  './gorsel/neon-isik.svg': '0474e448207f4f86',
  './gorsel/neon-saat.svg': '56d6898d133620c7',
  './gorsel/neon-sirala.svg': '1b18bb1a6e2e0743',
  './gorsel/oda.svg': 'd5ea44868cfb1c07',
  './gorsel/odul-sandik.svg': '2ecbf2c22ff0106e',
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
  './gorsel/tokmak.svg': '0b32719cae71f7de',
  './gorsel/unluler.jpg': '1ee96a1cc1b8a1e0',
  './gorsel/uygulama-simgesi.svg': '651bc8fb23a76db5',
  './gorsel/zar-1.svg': '1cd3ce06b6833eb0',
  './gorsel/zar-2.svg': 'c2cda258ad57d79c',
  './gorsel/zar-3.svg': '4770693aba53e69b',
  './gorsel/zar-4.svg': '21556ebda6c87d5e',
  './gorsel/zar-5.svg': 'f86f3c0b138a75ca',
  './gorsel/zar-6.svg': '40ec58b953f0c800',
  './gorsel/zar-kabi.svg': '0e124930223e9857',
  './gorsel/zarf.svg': '2fdaf2ace7a57d32',
  './gorsel/zemin-firtina.svg': '5749270ea4a5a2a3',
  './gorsel/zemin-salon.svg': 'da2f2dd2e5fa6a14',
  './gorsel/zemin-studyo.svg': 'f7b6cd5c01df2a49',
  './js/cekirdek/ag.js': 'b411076e1bf00023',
  './js/cekirdek/aktarma-mikrofon.js': 'b0981131ac2d975e',
  './js/cekirdek/aktarma.js': 'c6f6dab310b3adb1',
  './js/cekirdek/arayuz.js': 'e19cef60870ec379',
  './js/cekirdek/botlar.js': '12313387f53016f7',
  './js/cekirdek/efekt.js': 'e7c4e1afb8d37700',
  './js/cekirdek/guclendir.js': 'b1ea2f7bb5422f1e',
  './js/cekirdek/konusma.js': 'fadab8bdf2adb0da',
  './js/cekirdek/kripto.js': '3aa1a051d1701c1b',
  './js/cekirdek/masa.js': '65517783ae7e5b37',
  './js/cekirdek/oda.js': '36aa5bcc4fbb4cc4',
  './js/cekirdek/ortak.js': 'fb7cb3f5c9eee848',
  './js/cekirdek/oyunlar.js': '502d24d671c0506d',
  './js/cekirdek/sahne.js': '27996465a6900099',
  './js/cekirdek/ses.js': 'aaae022e89e97f22',
  './js/cekirdek/surum.js': 'd4c3da144c00ff72',
  './js/cekirdek/uygulama.js': 'a87af6add8d87927',
  './js/oyunlar/adam-asmaca.js': '9ce9fad0ce4ff8ea',
  './js/oyunlar/amiral-batti.js': 'e570bebffc6ea411',
  './js/oyunlar/anlatma-motoru.js': '9330035e6e3d2034',
  './js/oyunlar/anlatma-yazili.js': '3a18ac965e7b0525',
  './js/oyunlar/ayni-frekans.js': '91948106bb8c7206',
  './js/oyunlar/ben-kimim-foto.js': 'f5e17b0fbfdc28e5',
  './js/oyunlar/ben-kimim-masa.js': '7a0c1bd0ab04c091',
  './js/oyunlar/ben-kimim-sahne.js': '13857e3e900195a4',
  './js/oyunlar/ben-kimim-tahta.js': 'f97eaf17ef77cb18',
  './js/oyunlar/ben-kimim.js': '05457de2f9130b3e',
  './js/oyunlar/beni-taniyor-musun.js': '2214e28c51abb351',
  './js/oyunlar/bilgi-carki-sorular.js': '950821e9ba9b6021',
  './js/oyunlar/bilgi-carki.js': '10d8d01d029e3cf3',
  './js/oyunlar/botlar/adam-asmaca.js': 'b7dd3e1481ce85b8',
  './js/oyunlar/botlar/amiral-batti.js': '7b6b0f27b33c2f12',
  './js/oyunlar/botlar/anlatma-bot.js': 'bec5d87933eafb76',
  './js/oyunlar/botlar/ayni-frekans-bilgi.js': '5ec74bf66045f7e3',
  './js/oyunlar/botlar/ayni-frekans.js': '2c9d26438c558cb1',
  './js/oyunlar/botlar/ben-kimim-anla.js': '255894a22abb14a1',
  './js/oyunlar/botlar/ben-kimim-bilgi1.js': 'dee57832f3df989f',
  './js/oyunlar/botlar/ben-kimim-bilgi2.js': '1604bd21bdc2c327',
  './js/oyunlar/botlar/ben-kimim-bilgi3.js': '11d780630037ab4a',
  './js/oyunlar/botlar/ben-kimim.js': '5b814ca4fdd40669',
  './js/oyunlar/botlar/beni-taniyor-musun.js': '844eb01631cf642b',
  './js/oyunlar/botlar/bilgi-carki.js': '2e3e990e1d66d4fb',
  './js/oyunlar/botlar/carkifelek.js': 'cdadd61ce9546844',
  './js/oyunlar/botlar/ciz-tahmin-cizimler.js': 'bd19415a32d61f73',
  './js/oyunlar/botlar/ciz-tahmin.js': '7e05bea7006e940e',
  './js/oyunlar/botlar/emlak.js': 'aa9ec05fc709270a',
  './js/oyunlar/botlar/gizli-teklif.js': '203647aa3bbc142c',
  './js/oyunlar/botlar/harf-firtinasi.js': 'edd3cfe920a5adef',
  './js/oyunlar/botlar/kargasa.js': 'a0e818389a5c944c',
  './js/oyunlar/botlar/simsek-duello.js': 'a9bd97601bd5016e',
  './js/oyunlar/botlar/timsah.js': 'bed695d60bec9849',
  './js/oyunlar/botlar/tombala.js': '0fe5565f21468c0f',
  './js/oyunlar/botlar/uydur-bakalim.js': '4f90e8dba33bed6c',
  './js/oyunlar/botlar/yalanci-zar.js': '1b21dbc785576eff',
  './js/oyunlar/botlar/yasak-kelime-bilgi.js': '69b32f9beb20857f',
  './js/oyunlar/botlar/yasak-kelime-cagrisim.js': '61380c2c755d5fa0',
  './js/oyunlar/botlar/yasak-kelime.js': '85a7d86d008182c9',
  './js/oyunlar/cark.js': '01186489a42eba40',
  './js/oyunlar/carkifelek-sozler.js': 'a14ff6bdf68b5b30',
  './js/oyunlar/carkifelek.js': 'f56de6be9320f7b6',
  './js/oyunlar/ciz-motoru.js': 'f2b17b45418446f8',
  './js/oyunlar/ciz-tahmin.js': '85ed2010f13a4a87',
  './js/oyunlar/emlak-3b.js': '1c9216f98a742366',
  './js/oyunlar/emlak-tas.js': '61f4a38f5ee36972',
  './js/oyunlar/emlak.js': '54b094dccd5394e9',
  './js/oyunlar/gizli-teklif.js': 'ec4c641cb933308b',
  './js/oyunlar/harf-firtinasi.js': '1f1e9a9c07bf1853',
  './js/oyunlar/kargasa-arena-model.js': 'd11232d3796c0b22',
  './js/oyunlar/kargasa-arena.js': '3dd8cc2e8eb0925b',
  './js/oyunlar/kargasa-cizici.js': 'c1a4ea02ef352c3f',
  './js/oyunlar/kargasa-kural.js': '13c7587641d22c2a',
  './js/oyunlar/kargasa-mini.js': 'e097ad75017cf260',
  './js/oyunlar/kargasa-model.js': '9c04e5687061d25a',
  './js/oyunlar/kargasa.js': '588d7ca1c08b9ce4',
  './js/oyunlar/ortak-anlatma.js': '783d394948b200d2',
  './js/oyunlar/simsek-duello.js': 'd0311c79c0f42446',
  './js/oyunlar/timsah-model.js': 'd6b1f44c138a9e71',
  './js/oyunlar/timsah.js': 'd2cd7320b84d07bf',
  './js/oyunlar/tombala-model.js': '841892c25dbbb077',
  './js/oyunlar/tombala.js': '28ab4b0cc03f4398',
  './js/oyunlar/uydur-bakalim.js': '6af482563c7e09f3',
  './js/oyunlar/yalanci-zar.js': '1c6eb78cae74eee8',
  './js/oyunlar/yasak-kelime.js': '37f1498f48ca7ec6',
  './manifest.webmanifest': '29837ec0ba5440ba',
  './simge/simge-192.png': '4a4aa97c386c043c',
  './simge/simge-512.png': '2b9ab0b102a9f4d3',
  './simge/simge-maske-512.png': '2b9ab0b102a9f4d3',
  './veri/foto-kaynak.json': 'b7fa910950432912',
  './veri/icerik-a.json': '1db3afabd8765cd8',
  './veri/icerik-b.json': 'eb485ead5a0421c9',
  './veri/icerik-c.json': '4c88535377ecec82',
  './veri/icerik-d.json': '909b964f90f729ad',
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
