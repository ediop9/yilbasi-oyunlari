// Harf Fırtınası botu: her tur birkaç kelime aklına gelir, bazısı hiç gelmez. Ara sıra anlamsız cevaba itiraz eder.
const SOZLUK = {
  isim: `Ayşe, Ali, Arda, Aslı, Alper, Asuman, Burak, Büşra, Barış, Berk, Bahar, Ceren, Can, Cem, Canan, Cihan, Çağla, Çınar, Çiğdem, Çetin, Çağatay, Deniz, Derya, Doğan, Defne, Demet, Emre, Elif, Ece, Eren, Esra,
    Fatma, Furkan, Ferhat, Figen, Fikret, Gizem, Gökhan, Gül, Gamze, Güven, Hakan, Hande, Hasan, Hülya, Halil, İrem, İlker, İpek, İsmail, İnci, Kerem, Kaan, Kübra, Kemal, Kadir, Merve, Murat, Melis, Mert, Mustafa,
    Nazlı, Nihat, Nermin, Nil, Necati, Onur, Okan, Oya, Orhan, Ozan, Pelin, Pınar, Poyraz, Perihan, Selin, Serkan, Sinem, Sedat, Sude, Tolga, Tuğba, Tarık, Tülay, Tuna, Yasemin, Yusuf, Yiğit, Yeliz, Yavuz`,
  sehir: `Ankara, Antalya, Adana, Artvin, Amasya, Alanya, Bursa, Balıkesir, Bodrum, Bolu, Bartın, Cizre, Ceyhan, Cihanbeyli, Cide, Çanakkale, Çorum, Çankırı, Çeşme, Çorlu, Denizli, Diyarbakır, Datça, Düzce, Didim, Edirne, Erzurum, Eskişehir, Elazığ, Edremit,
    Fethiye, Fatsa, Foça, Finike, Gaziantep, Giresun, Gümüşhane, Gebze, Göreme, Hopa, Hatay, Hakkari, Hendek, İzmir, İstanbul, Isparta, İznik, İnebolu, Konya, Kayseri, Kars, Kütahya, Kaş, Mersin, Muğla, Malatya, Manisa, Mardin, Marmaris,
    Niğde, Nevşehir, Nazilli, Nizip, Ordu, Osmaniye, Of, Orhangazi, Polatlı, Pazar, Pendik, Pamukova, Samsun, Sivas, Sinop, Sakarya, Siirt, Trabzon, Tokat, Tunceli, Tekirdağ, Tarsus, Yalova, Yozgat, Yatağan, Yüksekova`,
  hayvan: `Aslan, Arı, At, Ahtapot, Ayı, Akbaba, Balina, Baykuş, Bıldırcın, Balık, Bukalemun, Ceylan, Civciv, Cırcır böceği, Çakal, Çita, Çekirge, Çulluk, Deve, Domuz, Denizatı, Dinozor, Devekuşu, Eşek, Engerek, Erkeç, Fil, Fare, Fok, Flamingo,
    Geyik, Goril, Gergedan, Güvercin, Gelincik, Hamsi, Horoz, Hindi, Hipopotam, İnek, İstakoz, İguana, İmpala, Kaplan, Kedi, Köpek, Kartal, Kirpi, Kurbağa, Maymun, Martı, Manda, Mürekkep balığı, Midye, Narval, Nil timsahı, Orangutan, Orkinos, Oğlak, Orka,
    Penguen, Papağan, Panda, Pelikan, Pire, Sincap, Serçe, Su samuru, Salyangoz, Sülün, Tilki, Tavşan, Timsah, Tavuk, Turna, Yılan, Yengeç, Yunus, Yarasa, Yaban domuzu`,
  bitki: `Ayva, Armut, Ananas, Avokado, Ayçiçeği, Biber, Bezelye, Bamya, Brokoli, Böğürtlen, Ceviz, Cennet hurması, Çilek, Çınar, Çam, Çiğdem, Çuha çiçeği, Domates, Dut, Dereotu, Defne, Elma, Enginar, Erik, Ebegümeci, Fesleğen, Fasulye, Fındık, Fıstık, Fulya,
    Gül, Greyfurt, Gelincik, Gardenya, Havuç, Hurma, Hanımeli, Hıyar, İncir, Ispanak, İğde, Ihlamur, Karpuz, Kavun, Kiraz, Kabak, Kestane, Karanfil, Marul, Muz, Mandalina, Maydanoz, Menekşe, Nar, Nane, Nilüfer, Nergis, Nohut, Orkide, Ortanca, Okaliptüs,
    Papatya, Patates, Portakal, Pırasa, Patlıcan, Soğan, Sarımsak, Salatalık, Semizotu, Sardunya, Turp, Turunç, Tere, Taze fasulye, Yasemin, Yonca, Yer elması, Yulaf`,
  esya: `Ayna, Askı, Anahtar, Abajur, Ataş, Bardak, Bavul, Battaniye, Bıçak, Cetvel, Cezve, Ceket, Cımbız, Çatal, Çanta, Çekiç, Çaydanlık, Çarşaf, Dolap, Defter, Davul, Düdük, Elek, Eldiven, Etek, Ekmek kutusu, Fırça, Fincan, Fener, Fotoğraf makinesi, Fiş,
    Gözlük, Gardırop, Gömlek, Gitar, Halı, Havlu, Halat, Hesap makinesi, İğne, İp, İskemle, İbrik, Kaşık, Kitap, Koltuk, Kalem, Kumanda, Masa, Makas, Mum, Mandal, Matkap, Nevresim, Nazar boncuğu, Nota sehpası, Oklava, Oyuncak, Orak, Olta,
    Perde, Priz, Pense, Pusula, Paspas, Sandalye, Saat, Süpürge, Sehpa, Sepet, Tabak, Tencere, Tava, Terazi, Tornavida, Yastık, Yelpaze, Yüzük, Yorgan, Yatak`,
  yiyecek: `Aşure, Ayran, Arnavut ciğeri, Adana kebap, Ayva tatlısı, Baklava, Börek, Bulgur pilavı, Boza, Bal, Cacık, Ceviz sucuğu, Cağ kebabı, Çorba, Çay, Çikolata, Çiğ köfte, Çiğ börek, Dolma, Döner, Dondurma, Domates çorbası, Ekmek, Et sote, Erişte, Ezogelin çorbası,
    Fava, Fırın makarna, Fındık ezmesi, Fasulye pilaki, Gözleme, Güllaç, Gazoz, Güveç, Hoşaf, Helva, Hünkârbeğendi, Haydari, İmambayıldı, İskender, İrmik helvası, İçli köfte, İşkembe çorbası, Köfte, Karnıyarık, Künefe, Kısır, Kahve, Mantı, Menemen, Makarna, Mercimek çorbası, Musakka,
    Nohutlu pilav, Nane limon, Omlet, Oralet, Orman kebabı, Pilav, Pide, Poğaça, Pizza, Peynir, Sütlaç, Simit, Sucuk, Sarma, Salep, Tarhana çorbası, Tulumba, Tost, Turşu, Tavuk göğsü, Yoğurt, Yaprak sarma, Yumurta, Yayla çorbası`,
  meslek: `Avukat, Aşçı, Astronot, Arkeolog, Anahtarcı, Berber, Bakkal, Balıkçı, Bankacı, Bekçi, Cerrah, Cankurtaran, Camcı, Çiftçi, Çiçekçi, Çoban, Çilingir, Çevirmen, Doktor, Dalgıç, Dansçı, Dişçi, Dedektif, Eczacı, Elektrikçi, Emlakçı, Editör, Eğitmen,
    Fırıncı, Fotoğrafçı, Futbolcu, Fizikçi, Garson, Gazeteci, Gemici, Grafiker, Hemşire, Hakem, Heykeltıraş, Hamal, İtfaiyeci, İnşaatçı, İmam, İç mimar, İşletmeci, Kasap, Kuaför, Kaptan, Kameraman, Kütüphaneci, Mimar, Manav, Marangoz, Muhasebeci, Müzisyen,
    Noter, Nakliyeci, Nalbur, Oyuncu, Oduncu, Optisyen, Organizatör, Pilot, Polis, Psikolog, Postacı, Pastacı, Savcı, Sunucu, Sporcu, Sekreter, Seramikçi, Terzi, Tesisatçı, Tamirci, Taksici, Tercüman, Yazar, Yönetmen, Yargıç, Yüzücü, Yazılımcı`,
  // Eğlenceli kategoriler
  sey: `Ayak kokusu, Anneannemin terliği, Aşure kâsesi, Buruşuk fatura, Bayat simit, Boş pil, Bozuk ütü, Cımbız, Cebir kitabı, Cam bilye, Çürük domates, Çorap teki, Çiğnenmiş sakız, Delik çorap, Diş fırçası, Düğün davetiyesi, Eski kumanda, Ekşimiş yoğurt, Elektrik faturası,
    Fare kapanı, Fiş yığını, Fazla vida, Gıcırdayan terlik, Gazoz kapağı, Geçen yılın takvimi, Hamsi kafası, Halamın düdüklüsü, Horoz tüyü, İpsiz balon, İkinci el diş ipi, İncir çekirdeği, Kumbara, Kırık şemsiye, Kepçe, Küflü peynir, Mandal, Matematik sınavı, Mayo, Mor peruk,
    Nohut tanesi, Nane şekeri, Naftalin, Otobüs bileti, Ortası yenmiş poğaça, Oynar takma diş, Pul biber, Pişmaniye, Plastik ördek, Paslı çivi, Sarımsak, Soğan kabuğu, Sahte bıyık, Sönük balon, Tek eldiven, Turşu suyu, Tuzluk, Toz bezi, Yarım mandalina, Yırtık fiş, Yün kazak, Yanık ampul`,
  ad: `Ay Işığı, Aslan Paşa, Azgın Dalga, Bay Bilgiç, Barbar Dayı, Batan Güneş, Cesur Kaptan, Cimcime, Cengâver, Çılgın Fırtına, Çatlak Çömlek, Demir Yumruk, Deli Rüzgâr, Doçent, Ekselans, Efendi Bey, Ebedi Fırtına, Fırtına, Filozof, Fiyakalı, Gece Kuşu, Genel Müdür, Gürleyen Gök,
    Hırçın Hamsi, Hâkim Bey, Hoplayan Hoca, İhtiyar Kurt, İmparator, İnatçı Keçi, Kara İnci, Kaymakam, Kıvrak Köfte, Mavi Şimşek, Müdür Bey, Müsteşar, Nazlı Dalga, Noter Bey, Nane Molla, Oynak Omuz, Osman Bey, Okyanus Canavarı, Profesör, Paytak Penguen, Paslı Çapa,
    Sayın Başkan, Sallanan Salça, Son Umut, Tatlı Bela, Topal Martı, Titreyen Jöle, Yedi Deniz, Yargıç, Yavaş Çekim`,
  soz: `Ağlamak, Aman düşüyoruz, Ayakkabımı bulamadım, Börek açmak, Bağıra çağıra şarkı, Bu gece uyumak yok, Cıvıldamak, Cam silmek, Çok yemek, Çamaşır asmak, Çığlık atmak, Dedikodu yapmak, Düşüyoruz galiba, Davul çalmak, Elektrik gitti, Erken kalkmak, Esnemek,
    Fısıldamak, Fazla mesai, Fena sıkıştım, Gıdıklamak, Geç yatmak, Gül gibi kokmak, Horlamak, Hapşırmak, Her gün spor, İp atlamak, İşi bırakmak, İtiraz etmek, Kapı gıcırtısı, Kedim izin vermedi, Koşmak, Matkap çalıştırmak, Mars trafiği vardı, Masal anlatmak, Nefes tutmak, Ne kokuyor burada,
    Otobüs kaçtı, Oflayıp puflamak, Orkestra yönetmek, Pilates yapmak, Patronun taklidi, Pil bitti, Saatim durdu, Sabah koşusu, Sır söylemek, Tavanı süpürmek, Tuvaletim geldi, Tatlıyı bırakmak, Yalan söylemek, Yıldız saymak, Yavaş yürümek`,
  yer: `Adliye, Alışveriş merkezi, Banka, Bakanlık, Cenaze, Cami avlusu, Çarşı, Çalışma toplantısı, Düğün, Dişçi, Eczane, Emniyet, Fakülte, Fuar, Gala gecesi, Gemi turu, Hastane, Havaalanı, İş görüşmesi, İtfaiye, Kına gecesi, Kaymakamlık, Mahkeme, Müze, Nikâh dairesi, Nüfus müdürlüğü,
    Okul, Opera, Piknik, Postane, Sınav salonu, Saray, Tapu dairesi, Tiyatro, Yüzme havuzu, Yemin töreni`,
};
const KUME = { e04: 'soz', e05: 'meslek', e07: 'soz', e08: 'ad', e09: 'soz', e11: 'soz', e13: 'soz', e14: 'ad', e15: 'yiyecek', e18: 'soz', e19: 'soz', e21: 'ad', e26: 'yer', e29: 'bitki' };

const listeler = {};
export function kelimeler(ad, harf) {
  const l = listeler[ad] ??= SOZLUK[ad].split(',').map(s => s.trim().replace(/\s+/g, ' '));
  return l.filter(s => { const i = [...s][0]; return i === harf || (harf === 'İ' && i === 'I'); });
}

// Sesli harfi olmayan ya da aynı harfi üst üste yığan yazı
const sacma = s => !/[aeıioöuüâîû]/i.test(s) || /(.)\1\1/u.test(s);

export default function bot(g, b) {
  const { ben, bellek: m, veri: { harfFirtinasi: v } } = b;
  if (g.asama === 'harf' || g.bitti || !g.aktif[ben]) return null;
  const tum = [...v.klasik, ...v.eglenceli], kim = kat => tum.find(k => k.ad === g.kategoriler[kat].ad), simdi = Date.now();
  if (m.tur !== g.turNo) {
    // Bütün tur bir kez kararlaştırılır: hangi kelime, kaçıncı saniyede akla gelir. Gelmeyen kelime boş kalır.
    let t = 4000 + b.rastgele() * 4000;
    const dendi = [];
    m.c = g.kategoriler.map((_, kat) => {
      const k = kim(kat), klasik = v.klasik.includes(k), l = kelimeler(klasik ? k.id : KUME[k.id] ?? 'sey', g.harf).filter(s => !dendi.includes(s));
      t += 6000 + b.rastgele() * 9000;
      if (!l.length || b.rastgele() < 0.17) return { s: '', t };
      dendi.push(l[Math.floor(b.rastgele() * l.length)]);
      return { s: dendi.at(-1), t };
    });
    Object.assign(m, { tur: g.turNo, bas: simdi, adim: null });
  }
  if (m.adim !== g.adim) Object.assign(m, { adim: g.adim, an: simdi, ek: b.rastgele(), l: null });
  const sonra = ms => Math.max(100, m.an + ms - simdi);
  if (g.asama === 'yaz') {
    if (g.gonderdim || m.c.some(x => !x.s)) return null;                   // boşu olan süre bitene dek düşünür
    return { h: { tip: 'cevap', c: m.c.map(x => x.s) }, ms: Math.max(100, m.bas + m.c.at(-1).t + 3000 - simdi) };
  }
  if (g.asama === 'topla') {
    if (g.gonderdim) return null;
    m.l ??= m.c.map(x => (m.bas + x.t < simdi ? x.s : ''));
    return { h: { tip: 'cevap', c: m.l }, ms: sonra(300 + m.ek * 900) };
  }
  if (g.asama === 'kontrol') {
    if (g.itirazVerdim) return null;
    m.l ??= g.cevaplar.flatMap((s, kat) => s.flatMap((x, o) => (o !== ben && x.uygun && sacma(x.metin) ? [[kat, o]] : [])));
    return { h: { tip: 'itiraz', l: m.l }, ms: sonra(6000 + m.ek * 6000) };
  }
  if (g.asama === 'savunma') {
    const l = g.savunulacak[ben];
    if (!l.length || g.tamam[ben]) return null;
    // Sözlükten gelen cevabın arkasında durur; şaka cevabında bazen pes eder.
    m.l ??= l.map(kat => [kat, v.klasik.includes(kim(kat)) || b.rastgele() < 0.6 ? 'israr' : 'hakli']);
    return { h: { tip: 'savun', l: m.l }, ms: sonra(3000 + m.ek * 3000) };
  }
  if (g.asama === 'sonuc') return g.tamam[ben] ? null : { h: { tip: 'hazir' }, ms: sonra(5000 + m.ek * 3000) };
  return null;
}
