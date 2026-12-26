// Ben Kimim botunun bilgisi (2): ünlüler ve karakterler. Biçim: ben-kimim-bilgi1.js başındaki açıklama.

export const UNLULER = `
. ünlü ünlüyüm
#turk|Türk müyüm?|=türk/türküm/türkiyeli/yerli/türkiye
+ Barış Manço, Tarkan, Kemal Sunal, Sezen Aksu, Cem Yılmaz, Şener Şen, Adile Naşit, Ajda Pekkan, Hadise, Türkan Şoray, Naim Süleymanoğlu, Müslüm Gürses, Beyazıt Öztürk, Arda Güler, Zeki Müren, Ata Demirer, Zeki Alasya, Ayşen Gruda, Murat Boz, Hakan Çalhanoğlu, Kenan Yıldız, Haluk Levent, Münir Özkul, Tarık Akan, Cüneyt Arkın, Filiz Akın, Halit Akçatepe, Hülya Koçyiğit, Kadir İnanır, Kıvanç Tatlıtuğ, Beren Saat, Kenan İmirzalıoğlu, Haluk Bilginer, Cem Karaca, Sertab Erener, Kenan Doğulu, Neşet Ertaş, Âşık Veysel, Eda Erdem, Perran Kutman, Yıldız Kenter, Ediz Hun, Şebnem Ferah, Teoman, Levent Yüksel, Melissa Vargas, Gazanfer Özcan, Aziz Sancar, Mimar Sinan, Yaşar Kemal, Orhan Veli Kanık, İdil Biret, Erkin Koray, Ara Güler, Mete Gazoz, Cahit Arf, Reşat Nuri Güntekin
#yabanci|Yabancı mıyım?|yabancı
+ *
- @turk, !Melissa Vargas
~ Melissa Vargas
#hayatta|Hayatta mıyım?|hayatta/yaşıyor/=sağ/=sağım/yaşayan
+ *
- Barış Manço, Kemal Sunal, Albert Einstein, Adile Naşit, Naim Süleymanoğlu, Müslüm Gürses, Zeki Müren, Zeki Alasya, Ayşen Gruda, Münir Özkul, Tarık Akan, Cüneyt Arkın, Filiz Akın, Halit Akçatepe, Cem Karaca, Neşet Ertaş, Âşık Veysel, Leonardo da Vinci, William Shakespeare, Pelé, Yıldız Kenter, Elvis Presley, Freddie Mercury, Neil Armstrong, Gazanfer Özcan, Mimar Sinan, Yaşar Kemal, Orhan Veli Kanık, Erkin Koray, Marie Curie, Nikola Tesla, Isaac Newton, Wolfgang Amadeus Mozart, Vincent van Gogh, Frida Kahlo, Audrey Hepburn, Ara Güler, Jules Verne, Ludwig van Beethoven, Galileo Galilei, Cahit Arf, Reşat Nuri Güntekin, Thomas Edison
#oldu|Vefat ettim mi?|vefat/=öldü/=ölmüş/=ölü/=öldüm/ölüyüm
- @hayatta
+ *
#kadin|Kadın mıyım?|kadın/=dişi/=bayan/=kız
+ Sezen Aksu, Adile Naşit, Ajda Pekkan, Hadise, Türkan Şoray, Ayşen Gruda, Filiz Akın, Hülya Koçyiğit, Beren Saat, Sertab Erener, Adele, Beyoncé, Eda Erdem, Perran Kutman, Yıldız Kenter, Şebnem Ferah, Melissa Vargas, Emma Watson, İdil Biret, Marie Curie, Frida Kahlo, Audrey Hepburn, Serena Williams
#erkek|Erkek miyim?|erkek/=adam
+ *
- @kadin
#oyuncu|Oyuncu muyum?|=oyuncu/=oyuncuyum/sinema oyuncu/film oyuncu/dizi oyuncu/aktör/aktris/artist
+ Kemal Sunal, Cem Yılmaz, Şener Şen, Adile Naşit, Türkan Şoray, Ata Demirer, Zeki Alasya, Ayşen Gruda, Münir Özkul, Tarık Akan, Cüneyt Arkın, Filiz Akın, Halit Akçatepe, Hülya Koçyiğit, Kadir İnanır, Kıvanç Tatlıtuğ, Beren Saat, Kenan İmirzalıoğlu, Haluk Bilginer, Leonardo DiCaprio, Tom Hanks, Perran Kutman, Yıldız Kenter, Ediz Hun, Emma Watson, Gazanfer Özcan, Audrey Hepburn
~ Beyazıt Öztürk, Elvis Presley, Murat Boz, Zeki Müren, Ajda Pekkan, Müslüm Gürses, Beyoncé, William Shakespeare, Hadise, Teoman, Barış Manço, Sezen Aksu, Adele, Kenan Doğulu
#sarkici|Şarkı söyler miyim?|=şarkı/şarkıcı/=türkü/solist
+ Barış Manço, Tarkan, Sezen Aksu, Ajda Pekkan, Hadise, Müslüm Gürses, Zeki Müren, Murat Boz, Haluk Levent, Cem Karaca, Sertab Erener, Kenan Doğulu, Neşet Ertaş, Âşık Veysel, Adele, Beyoncé, Şebnem Ferah, Teoman, Levent Yüksel, Elvis Presley, Freddie Mercury, Erkin Koray
~ Ata Demirer, Cem Yılmaz, Beyazıt Öztürk, Hülya Koçyiğit, Ayşen Gruda, Türkan Şoray
#muzik|Müzikle uğraşır mıyım?|müzik/müzisyen/müziğ/enstrüman/çalgı
+ @sarkici, İdil Biret, Wolfgang Amadeus Mozart, Ludwig van Beethoven
~ Ata Demirer, Albert Einstein
#klasik|Klasik müzikle mi tanınırım?|klasik müzik/klasik müziğ/besteci/piyanist/piyano
+ İdil Biret, Wolfgang Amadeus Mozart, Ludwig van Beethoven
~ Freddie Mercury
#rock|Rock müzik mi yaparım?|rock
+ Barış Manço, Haluk Levent, Cem Karaca, Şebnem Ferah, Teoman, Elvis Presley, Freddie Mercury, Erkin Koray
~ Levent Yüksel, Sertab Erener, Kenan Doğulu
#pop|Pop müzik mi yaparım?|=pop/popçu
+ Tarkan, Sezen Aksu, Ajda Pekkan, Hadise, Murat Boz, Sertab Erener, Kenan Doğulu, Adele, Beyoncé, Levent Yüksel
~ Barış Manço, Teoman, Freddie Mercury, Elvis Presley
#halk|Arabesk ya da halk müziği mi yaparım?|arabesk/halk müzi/ozan/bağlama/=saz
+ Müslüm Gürses, Neşet Ertaş, Âşık Veysel
~ Cem Karaca, Barış Manço, Haluk Levent, Erkin Koray, Zeki Müren
#eurovision|Eurovision'a katıldım mı?|eurovision
+ Ajda Pekkan, Hadise, Sertab Erener, Kenan Doğulu
#sporcu|Sporcu muyum?|sporcu/=spor/=sporla
+ Lionel Messi, Naim Süleymanoğlu, Arda Güler, Hakan Çalhanoğlu, Kenan Yıldız, Roger Federer, Eda Erdem, Pelé, Melissa Vargas, Usain Bolt, Rafael Nadal, Mete Gazoz, Serena Williams
#futbolcu|Futbolcu muyum?|futbol
+ Lionel Messi, Arda Güler, Hakan Çalhanoğlu, Kenan Yıldız, Pelé
#tenis|Tenis oynar mıyım?|tenis/raket
+ Roger Federer, Rafael Nadal, Serena Williams
#voleybol|Voleybolcu muyum?|voleybol/filenin sultan
+ Eda Erdem, Melissa Vargas
#olimpiyat|Olimpiyat altın madalyam var mı?|olimpiyat/altın madalya
+ Naim Süleymanoğlu, Lionel Messi, Roger Federer, Usain Bolt, Rafael Nadal, Mete Gazoz, Serena Williams
#bilim|Bilim insanı mıyım?|bilim/fizik/kimya/matemati/profesör
+ Albert Einstein, Aziz Sancar, Marie Curie, Nikola Tesla, Isaac Newton, Galileo Galilei, Cahit Arf
~ Leonardo da Vinci, Thomas Edison, Neil Armstrong
#mucit|Mucit miyim?|mucit/icat/buluş
+ Nikola Tesla, Thomas Edison, Leonardo da Vinci
~ Albert Einstein, Galileo Galilei, Isaac Newton, Marie Curie, Aziz Sancar, Cahit Arf, Mimar Sinan
#nobel|Nobel Ödülü aldım mı?|nobel
+ Albert Einstein, Aziz Sancar, Marie Curie
#ressam|Ressam mıyım?|ressam/resim yap/=tablo/tablolar
+ Leonardo da Vinci, Vincent van Gogh, Frida Kahlo
#yazar|Yazar ya da şair miyim?|=yazar/=yazarım/=şair/=şairim/=şiir/kitap yaz/=roman/edebiyat
+ William Shakespeare, Yaşar Kemal, Orhan Veli Kanık, Jules Verne, Reşat Nuri Güntekin
~ Âşık Veysel, Sezen Aksu, Neşet Ertaş, Zeki Müren, Barış Manço, Cem Yılmaz, Teoman, Yıldız Kenter, Isaac Newton, Galileo Galilei, Aziz Sancar, Albert Einstein, Tom Hanks, Tarık Akan, Hülya Koçyiğit, Ediz Hun, Ara Güler
#komedyen|Güldürmesiyle mi tanınırım?|komik/komedi/komedyen/güldür/mizah
+ Kemal Sunal, Cem Yılmaz, Şener Şen, Adile Naşit, Beyazıt Öztürk, Ata Demirer, Zeki Alasya, Ayşen Gruda, Münir Özkul, Halit Akçatepe, Perran Kutman, Gazanfer Özcan
~ Haluk Bilginer, Tom Hanks, Tarık Akan, Leonardo DiCaprio, Yıldız Kenter
#yesilcam|Yeşilçam oyuncusu muyum?|yeşilçam/eski türk film/hababam
+ Kemal Sunal, Şener Şen, Adile Naşit, Türkan Şoray, Zeki Alasya, Ayşen Gruda, Münir Özkul, Tarık Akan, Cüneyt Arkın, Filiz Akın, Halit Akçatepe, Hülya Koçyiğit, Kadir İnanır, Perran Kutman, Ediz Hun
~ Yıldız Kenter, Gazanfer Özcan, Zeki Müren, Müslüm Gürses, Ajda Pekkan
#dizi|Dizilerde oynadım mı?|=dizi/dizide/dizilerde
+ Kıvanç Tatlıtuğ, Beren Saat, Kenan İmirzalıoğlu, Haluk Bilginer, Perran Kutman, Gazanfer Özcan, Zeki Alasya, Ayşen Gruda, Şener Şen, Ata Demirer, Tarık Akan, Münir Özkul, Kadir İnanır, Halit Akçatepe
~ @oyuncu, Beyazıt Öztürk, Hadise, Murat Boz, Teoman, Zeki Müren
#film|Filmlerde oynadım mı?|=film/filmde/filmlerde/sinema/hollywood
+ @oyuncu, Zeki Müren, Müslüm Gürses, Elvis Presley, Ajda Pekkan, Beyoncé, Murat Boz, Beyazıt Öztürk
~ Barış Manço, Sezen Aksu, Teoman, Hadise, Pelé, Serena Williams, Cem Karaca, Lionel Messi, Âşık Veysel, Neşet Ertaş, Neil Armstrong
#oscar|Oscar'ım var mı?|oscar
+ Leonardo DiCaprio, Tom Hanks, Audrey Hepburn, Adele
#televizyon|Televizyon programı sundum mu?|televizyon/=tv/sunucu/talk show
+ Barış Manço, Beyazıt Öztürk
~ Hadise, Murat Boz, Kenan İmirzalıoğlu, Haluk Bilginer, Ajda Pekkan, Cem Yılmaz, Ata Demirer, Zeki Alasya, Perran Kutman, Adile Naşit, Kıvanç Tatlıtuğ, Haluk Levent, Zeki Müren, Hülya Koçyiğit, Gazanfer Özcan
#tiyatro|Tiyatroyla uğraştım mı?|tiyatro
+ Yıldız Kenter, Gazanfer Özcan, Haluk Bilginer, Zeki Alasya, Münir Özkul, Adile Naşit, William Shakespeare, Şener Şen, Ayşen Gruda, Perran Kutman, Kemal Sunal, Halit Akçatepe
~ Ata Demirer, Cem Yılmaz, Tom Hanks, Audrey Hepburn, Emma Watson, Ediz Hun, Tarık Akan, Zeki Müren, Cem Karaca, Kadir İnanır, Reşat Nuri Güntekin, Beren Saat, Hülya Koçyiğit
#tarihi|Yüz yıldan daha önce mi yaşadım?|yüz yıl/=100 yıl/=tarihi/eski çağ
+ Leonardo da Vinci, William Shakespeare, Mimar Sinan, Isaac Newton, Wolfgang Amadeus Mozart, Vincent van Gogh, Jules Verne, Ludwig van Beethoven, Galileo Galilei
~ Albert Einstein, Marie Curie, Nikola Tesla, Thomas Edison, Frida Kahlo, Âşık Veysel, Reşat Nuri Güntekin, Cahit Arf, Orhan Veli Kanık
#genc|Otuz yaşından küçük müyüm?|otuz yaş/=30 yaş/=genç/=gencim
+ Arda Güler, Kenan Yıldız, Mete Gazoz, Melissa Vargas
#amerikali|Amerikalı mıyım?|=amerikalı/=amerikalıyım/=abdli/=amerikada
+ Leonardo DiCaprio, Tom Hanks, Beyoncé, Elvis Presley, Neil Armstrong, Serena Williams, Thomas Edison
~ Albert Einstein, Nikola Tesla, Aziz Sancar, Lionel Messi, Pelé, Frida Kahlo
#ingiliz|İngiliz miyim?|ingiliz/ingiltere
+ William Shakespeare, Adele, Freddie Mercury, Emma Watson, Isaac Newton
~ Audrey Hepburn
#alman|Alman mıyım?|=alman/=almanım/almanya
+ Albert Einstein, Ludwig van Beethoven
~ Hakan Çalhanoğlu, Kenan Yıldız
#italyan|İtalyan mıyım?|italyan
+ Leonardo da Vinci, Galileo Galilei
#fransiz|Fransız mıyım?|fransız/fransa
+ Jules Verne
~ Marie Curie
#avrupali|Avrupalı mıyım?|avrupa
+ Albert Einstein, Leonardo da Vinci, William Shakespeare, Adele, Roger Federer, Freddie Mercury, Emma Watson, Marie Curie, Nikola Tesla, Isaac Newton, Wolfgang Amadeus Mozart, Vincent van Gogh, Audrey Hepburn, Rafael Nadal, Jules Verne, Ludwig van Beethoven, Galileo Galilei
~ @turk
#guneyamerika|Güney Amerikalı mıyım?|güney amerika/arjantin/brezilya
+ Lionel Messi, Pelé
#osmanli|Osmanlı döneminde mi yaşadım?|osmanlı
+ Mimar Sinan
~ Reşat Nuri Güntekin, Âşık Veysel, Cahit Arf, Orhan Veli Kanık
#mimar|Yapılarımla mı tanınırım?|mimar/yapılar/=cami
+ Mimar Sinan
#fotograf|Fotoğrafçı mıyım?|fotoğraf
+ Ara Güler
#uzay|Uzaya gittim mi?|uzay/ay yüz/=aya/astronot
+ Neil Armstrong
#biyik|Bıyığımla ya da sakalımla mı bilinirim?|bıyık/bıyığ/sakal
+ Barış Manço, Cem Karaca, Freddie Mercury, Müslüm Gürses, Kadir İnanır, Albert Einstein, Haluk Levent, Şener Şen, Leonardo da Vinci, Galileo Galilei, Jules Verne, William Shakespeare, Vincent van Gogh, Mimar Sinan, Aziz Sancar, Nikola Tesla, Münir Özkul, Ara Güler
- @kadin
? *
#uzunsac|Uzun saçlı bir erkek olarak mı bilinirim?|uzun saç
+ Barış Manço, Cem Karaca, Erkin Koray, Haluk Levent, Isaac Newton, Leonardo da Vinci
- @kadin, Kemal Sunal, Naim Süleymanoğlu, Aziz Sancar, Neil Armstrong, Usain Bolt, Zeki Alasya, Pelé, Mimar Sinan, Âşık Veysel, Ara Güler, Müslüm Gürses, Tom Hanks
? *
#kor|Görme engelli miydim?|=kör/=kördüm/görme engel
+ Âşık Veysel
#kral|Kral ya da kraliçe lakabım var mı?|=kral/=kralı/kraliçe/lakab/lakap
+ Elvis Presley, Pelé, Beyoncé
~ Türkan Şoray, Ajda Pekkan, Eda Erdem, Melissa Vargas, Naim Süleymanoğlu, Zeki Müren, Müslüm Gürses, Tarkan, Sezen Aksu, Serena Williams, Rafael Nadal, Erkin Koray, Barış Manço, Neşet Ertaş
- Aziz Sancar, Cahit Arf, Marie Curie, Tom Hanks, Emma Watson, Neil Armstrong, Orhan Veli Kanık
? *
> Barış Manço: 7'den 77'ye programını sundu / Domates Biber Patlıcan, Gülpembe
> Tarkan: Megastar denir / Şımarık, Kuzu Kuzu
> Kemal Sunal: Hababam'ın sevilen güldüreni / İnek Şaban, Tosun Paşa
> Sezen Aksu: Minik Serçe / Firuze, Hadi Bakalım, Gülümse
> Cem Yılmaz: Stand-up ustası / G.O.R.A., Arif, CMYLMZ
> Lionel Messi: Arjantinli, solak, on numara / Barcelona'nın efsanesi, Dünya Kupası aldı
> Albert Einstein: Dağınık beyaz saç, dil çıkaran fotoğraf / İzafiyet, E eşittir mc kare
> Şener Şen: Züğürt Ağa, Eşkıya / Badi Ekrem, Maho Ağa
> Adile Naşit: Uykudan Önce masalcısı, kahkahası ünlü / Hafize Ana
> Ajda Pekkan: Süperstar / Petrol ile Eurovision, Bambaşka Biri
> Hadise: Düm Tek Tek / Belçika doğumlu, O Ses jürisi
> Türkan Şoray: Sultan denir / Selvi Boylum Al Yazmalım, iri gözler
> Naim Süleymanoğlu: Cep Herkülü / Halterde üç olimpiyat altını
> Müslüm Gürses: Hayranları ona baba der / Affet, Nilüfer, arabesk
> Beyazıt Öztürk: Cuma gecesi sohbet programı / Beyaz Show
> Arda Güler: Real Madrid'in genç Türk'ü / Fenerbahçe'den gitti, sol ayaklı
> Zeki Müren: Sanat Güneşi, Paşa / Bodrum'da müzesi var, sahne kıyafetleri
> Ata Demirer: Eyyvah Eyvah / Klarnetli, Ege şivesi, Avrupa Yakası
> Zeki Alasya: Metin Akpınar'ın ortağı / Devekuşu Kabare
> Ayşen Gruda: Domates Güzeli / Hababam ve Süt Kardeşler'de güldürdü
> Murat Boz: Aşkı Bulamam Ben, Janti / O Ses'in koltuğunda, popçu erkek
> Hakan Çalhanoğlu: Milli takım kaptanı / Inter orta sahası, frikikçi
> Kenan Yıldız: Juventus'un on numarası / Almanya doğumlu genç milli
> Haluk Levent: Ahbap'ın kurucusu / Elfida, Adanalı rockçı
> Münir Özkul: Mahmut Hoca / Bizim Aile'nin babası Yaşar Usta
> Tarık Akan: Damat Ferit / Yakışıklı jön, Yol filmi
> Cüneyt Arkın: Trambolinle atlayan jön / Malkoçoğlu, Dünyayı Kurtaran Adam
> Filiz Akın: Zarif sarışın yıldız / Tatlı Dillim, Yeşilçam
> Halit Akçatepe: Güdük Necmi / Kısa boylu, Hababam öğrencisi
> Hülya Koçyiğit: Susuz Yaz'la başladı / Dört yapraklı yoncadan, Kurbağalar
> Kadir İnanır: Tatar Ramazan, sert bakış / Selvi Boylum'un İlyas'ı
> Kıvanç Tatlıtuğ: Mavi gözlü sarışın / Behlül, Kuzey, Kurt Seyit
> Beren Saat: Fatmagül'ün Suçu Ne / Bihter
> Kenan İmirzalıoğlu: Ezel, Karadayı / Milyoner sunucusu, uzun boylu
> Haluk Bilginer: Uluslararası Emmy aldı / Şahsiyet, Tatlı Hayat
> Cem Karaca: Tamirci Çırağı / Islak Islak, Namus Belası, Anadolu rock
> Sertab Erener: Everyway That I Can / Eurovision birincisi
> Kenan Doğulu: Shake It Up Şekerim / Çakkıdı, Eurovision dördüncüsü
> Neşet Ertaş: Bozkırın Tezenesi / Gönül Dağı, Kırşehirli abdal
> Âşık Veysel: Uzun ince bir yoldayım / Sivaslı görmeyen ozan, Kara Toprak
> Leonardo da Vinci: Mona Lisa / Rönesans dehası, Son Akşam Yemeği
> William Shakespeare: Olmak ya da olmamak / Romeo ve Juliet, Hamlet
> Leonardo DiCaprio: Titanic'in Jack'i / Inception, Diriliş'le Oscar
> Tom Hanks: Forrest Gump / Adada voleybol topuyla konuştu
> Adele: Someone Like You / Hello, Londralı güçlü ses
> Beyoncé: Single Ladies, Halo / Jay-Z'nin eşi, Queen B
> Roger Federer: İsviçreli kort efendisi / Yirmi Grand Slam, Wimbledon
> Eda Erdem: Filenin Sultanları kaptanı / Fenerbahçe'nin orta oyuncusu
> Pelé: Üç Dünya Kupası kazandı / Brezilyalı siyah inci
> Perran Kutman: Perihan Abla / Hayat Bilgisi'nin Afet Hocası
> Yıldız Kenter: Tiyatroya adını verdi / Müşfik'in kardeşi, sahnenin hocası
> Ediz Hun: Yeşilçam'ın kibar jönü / Çevre dersi verdi, Biyoloji okudu
> Şebnem Ferah: Can Kırıkları / Sil Baştan, Volvox, kadın rockçı
> Teoman: Paramparça / İstanbul'da Sonbahar, 17
> Levent Yüksel: Med Cezir / Yeter ki Onursuz Olmasın Aşk, Zalim
> Melissa Vargas: Küba doğumlu smaçör / Filenin sultanı, pasör çaprazı
> Elvis Presley: Rock'n roll'un kralı / Kalça sallayan, favorili Memphis'li
> Freddie Mercury: Queen'in solisti / Bohemian Rhapsody
> Emma Watson: Hermione'yi oynadı / Belle oldu, BM kürsüsünde konuştu
> Neil Armstrong: İnsanlık için büyük adım / Ay'a ilk ayak basan
> Gazanfer Özcan: Avrupa Yakası'nın Tahsin'i / Gönül Ülkü'nün eşi, tiyatrocu
> Aziz Sancar: Mardin Savurlu, Nobelli / DNA onarımını buldu
> Mimar Sinan: Süleymaniye, Selimiye / Osmanlı'nın baş yapı ustası
> Yaşar Kemal: İnce Memed / Çukurova'yı yazdı
> Orhan Veli Kanık: İstanbul'u dinliyorum gözlerim kapalı / Garip akımı şairi
> İdil Biret: Harika çocuk piyanist / Beethoven'ı, Chopin'i kaydeden Türk
> Erkin Koray: Fesuphanallah, Şaşkın / Baba lakaplı, Anadolu rock öncüsü
> Marie Curie: Radyumu buldu / İki Nobel'li Polonyalı kadın
> Nikola Tesla: Alternatif akım / Elektrikli araba markası adını aldı
> Isaac Newton: Başına elma düştü derler / Yer çekimi yasası
> Wolfgang Amadeus Mozart: Türk Marşı, Sihirli Flüt / Salzburglu harika çocuk besteci
> Vincent van Gogh: Kulağını kesti / Yıldızlı Gece, Ayçiçekleri
> Frida Kahlo: Bitişik kaşlı, çiçekli saç / Meksikalı, otoportreler
> Audrey Hepburn: Tiffany'de Kahvaltı / Küçük siyah elbise, inci kolye
> Usain Bolt: Şimşek hareketi yapar / Jamaikalı, yüz metre rekoru
> Rafael Nadal: Toprak kortun kralı / İspanyol solak, Roland Garros
> Ara Güler: İstanbul'un gözü / Siyah beyaz kareler, Galatasaray'da kafe
> Mete Gazoz: Yayını gerdi, altın aldı / Okçulukta olimpiyat şampiyonu
> Jules Verne: Seksen Günde Dünya Turu / Kaptan Nemo'yu yazdı
> Ludwig van Beethoven: Sağırken beste yaptı / Dokuzuncu Senfoni, Ay Işığı
> Galileo Galilei: Teleskopla baktı / Yine de dönüyor dedi
> Serena Williams: Venus'ün kardeşi / Yirmi üç Grand Slam'li Amerikalı
> Cahit Arf: On liranın arkasında / Türk matematikçi, halkalar
> Reşat Nuri Güntekin: Çalıkuşu / Yaprak Dökümü, Feride
> Thomas Edison: Ampulü yaygınlaştırdı / Gramofonu buldu, binlerce patent
`;

export const KARAKTERLER = `
. karakter karakteri karakteriyim hayali kurgu
#insan|İnsan mıyım?|insan
+ *
- Şirin Baba, Sünger Bob, Mickey Mouse, Garfield, Winnie the Pooh, Donald Duck, Bugs Bunny, Tom ve Jerry, Şirine, Shrek, Simba, Şimşek McQueen, Kayıp Balık Nemo, Pikachu, Çirkin Ördek Yavrusu, Casper, Gollum, Yoda, Çizmeli Kedi, Terminatör
~ Süpermen, Pinokyo, Hulk, Darth Vader, Gandalf, Voldemort, Wonder Woman, Karagöz, Hacivat, Pepee, Peter Pan, Barbie, Elsa
#hayvan|Hayvan mıyım?|hayvan
+ Mickey Mouse, Garfield, Winnie the Pooh, Donald Duck, Bugs Bunny, Tom ve Jerry, Simba, Kayıp Balık Nemo, Çirkin Ördek Yavrusu, Çizmeli Kedi
~ Pikachu, Sünger Bob
#kedi|Kedi ya da kedigil miyim?|=kedi/=kediyim/kedigil
+ Garfield, Simba, Çizmeli Kedi
~ Tom ve Jerry
#masal|Bir masaldan mı geliyorum?|masal
+ Keloğlan, Külkedisi, Pamuk Prenses, Kırmızı Başlıklı Kız, Pinokyo, Rapunzel, Uyuyan Güzel, Peter Pan, Alaaddin, Çirkin Ördek Yavrusu, Çizmeli Kedi, Kaptan Kanca, Alice
~ Nasreddin Hoca, Elsa, Shrek, Küçük Prens, Robin Hood, Kral Arthur, Dede Korkut, Heidi, Moana
#turk|Türk yapımı mıyım?|=türk/türküm/yerli/türkiye/anadolu
+ Keloğlan, Nasreddin Hoca, Hacivat, Karagöz, İnek Şaban, Pepee, Polat Alemdar, Behlül, Bihter, Hafize Ana, Mahmut Hoca, Burhan Altıntop, İsmail Abi, Tosun Paşa, Kara Murat, Dede Korkut, Battal Gazi
#guc|Özel güçlerim var mı?|özel güç/=gücüm/=güçlerim/doğaüstü/süper güç
+ Süpermen, Örümcek Adam, Harry Potter, Elsa, Şirin Baba, Temel Reis, Gargamel, Peter Pan, Darth Vader, Pikachu, Kaptan Amerika, Hulk, Wonder Woman, Dumbledore, Casper, Gandalf, Yoda, Voldemort, Hermione Granger, Rapunzel, Terminatör
~ Batman, Demir Adam, Moana, Asteriks, Pinokyo, Alaaddin, Joker, Willy Wonka, Kral Arthur, Tarzan, Şirine, Battal Gazi, Gollum, Red Kit, Kara Murat
#superkahraman|Süper kahraman mıyım?|süper kahraman/süperkahraman
+ Süpermen, Örümcek Adam, Batman, Kaptan Amerika, Hulk, Demir Adam, Wonder Woman
~ Zorro, Robin Hood
#marvel|Marvel karakteri miyim?|marvel/yenilmez/avengers
+ Örümcek Adam, Kaptan Amerika, Hulk, Demir Adam
#dc|DC karakteri miyim?|=dc/gotham
+ Süpermen, Batman, Joker, Wonder Woman
#kadin|Kadın ya da kız mıyım?|kadın/=kız/=kızım/=dişi
+ Külkedisi, Pamuk Prenses, Kırmızı Başlıklı Kız, Rapunzel, Elsa, Uyuyan Güzel, Şirine, Bihter, Hafize Ana, Wonder Woman, Moana, Alice, Barbie, Heidi, Hermione Granger
#erkek|Erkek miyim?|erkek/=adam/=oğlan
+ *
- @kadin
~ Pikachu, Tom ve Jerry
#cocuk|Çocuk muyum?|çocuk
+ Kırmızı Başlıklı Kız, Pinokyo, Pepee, Peter Pan, Heidi, Küçük Prens, Alice
~ Harry Potter, Keloğlan, Hermione Granger, Kayıp Balık Nemo, Simba, Çirkin Ördek Yavrusu, Casper, Moana, Alaaddin, Külkedisi, Pamuk Prenses, Rapunzel, Tarzan
#cizgifilm|Çizgi film ya da animasyon karakteri miyim?|çizgi film/animasyon/çizgi dizi/çizgi karakter
+ Şirin Baba, Sünger Bob, Mickey Mouse, Rapunzel, Elsa, Garfield, Temel Reis, Winnie the Pooh, Donald Duck, Bugs Bunny, Tom ve Jerry, Pepee, Şirine, Gargamel, Shrek, Simba, Şimşek McQueen, Kayıp Balık Nemo, Pikachu, Moana, Casper, Heidi, Külkedisi, Pamuk Prenses, Pinokyo, Uyuyan Güzel, Peter Pan, Alaaddin, Red Kit, Asteriks, Çizmeli Kedi, Keloğlan
~ Süpermen, Örümcek Adam, Batman, Kırmızı Başlıklı Kız, Tarzan, Zorro, Robin Hood, Alice, Barbie, Kaptan Kanca, Küçük Prens, Hulk, Demir Adam, Kaptan Amerika, Joker, Wonder Woman, Çirkin Ördek Yavrusu, Nasreddin Hoca, Hacivat, Karagöz, Notre Dame'ın Kamburu, Mr. Bean, Kral Arthur, Dede Korkut, Darth Vader, Yoda
#film|Sinema filmlerinde var mıyım?|=film/filmde/filmler/sinema
+ Süpermen, Örümcek Adam, Batman, Harry Potter, İnek Şaban, Elsa, Hafize Ana, Mahmut Hoca, Tarzan, Shrek, Jack Sparrow, Darth Vader, Joker, Zorro, Robin Hood, Simba, Şimşek McQueen, Kayıp Balık Nemo, Mr. Bean, Asteriks, Kaptan Amerika, Hulk, Demir Adam, Wonder Woman, Moana, Dumbledore, Gandalf, Yoda, Gollum, Voldemort, Hermione Granger, James Bond, Indiana Jones, Tosun Paşa, Kara Murat, Rocky Balboa, Terminatör, Willy Wonka, Battal Gazi, Rapunzel, Külkedisi, Pamuk Prenses, Pinokyo, Uyuyan Güzel, Alaaddin, Çizmeli Kedi, Sherlock Holmes, Hercule Poirot, Barbie, Casper, Alice, Peter Pan, Kaptan Kanca, Kral Arthur, Garfield, Red Kit, Notre Dame'ın Kamburu, Keloğlan, Şirin Baba, Şirine, Gargamel, Robinson Crusoe
~ *
#dizi|Dizi karakteri miyim?|=dizi/dizide/dizilerde
+ Polat Alemdar, Behlül, Bihter, Burhan Altıntop, İsmail Abi, Mr. Bean, Pepee, Sünger Bob, Pikachu
~ Sherlock Holmes, Tom ve Jerry, Şirin Baba, Şirine, Gargamel, Bugs Bunny, Mickey Mouse, Donald Duck, Garfield, Temel Reis, Red Kit, Heidi, Süpermen, Batman, Örümcek Adam, Hulk, Hercule Poirot, Zorro, Robin Hood, Winnie the Pooh, Casper, Wonder Woman, Harry Potter, Yoda, Darth Vader, Joker, Hermione Granger, Dumbledore, Voldemort, Hafize Ana, Mahmut Hoca, İnek Şaban, Tarzan
#cizgiroman|Çizgi romandan mı çıktım?|çizgi roman
+ Süpermen, Örümcek Adam, Batman, Joker, Garfield, Temel Reis, Red Kit, Şirin Baba, Şirine, Gargamel, Asteriks, Kaptan Amerika, Hulk, Demir Adam, Wonder Woman
~ Casper, Mickey Mouse, Donald Duck, Tarzan, Kara Murat, Zorro, Keloğlan
#kitap|Aslım bir kitaptan mı?|kitap/kitab/=romandan/edebiyat
+ Harry Potter, Winnie the Pooh, Pinokyo, Sherlock Holmes, Peter Pan, Behlül, Bihter, Mahmut Hoca, Hafize Ana, İnek Şaban, Tarzan, Alice, Dumbledore, Heidi, Gandalf, Gollum, Voldemort, Hermione Granger, James Bond, Don Kişot, Notre Dame'ın Kamburu, Kaptan Kanca, Küçük Prens, Hercule Poirot, Robinson Crusoe, Willy Wonka, Dede Korkut
~ @masal, Zorro, Shrek, Robin Hood, Kral Arthur, Nasreddin Hoca, Battal Gazi, Polat Alemdar, @cizgiroman
#kotu|Kötü karakter miyim?|=kötü/=kötüyüm/zalim
+ Gargamel, Darth Vader, Joker, Voldemort, Kaptan Kanca
~ Gollum, Terminatör, Shrek, Bihter, Behlül, Jack Sparrow, Hulk, Polat Alemdar
#pelerin|Pelerin takar mıyım?|pelerin
+ Süpermen, Batman, Kırmızı Başlıklı Kız, Darth Vader, Zorro, Dumbledore, Gandalf, Voldemort
~ Harry Potter, Hermione Granger, Külkedisi, Pamuk Prenses, Elsa, Küçük Prens, Kral Arthur, Gargamel, Yoda, Battal Gazi, Çizmeli Kedi, Robin Hood, Sherlock Holmes
#maske|Maske takar mıyım?|maske/yüzüm kapalı
+ Örümcek Adam, Batman, Darth Vader, Zorro, Demir Adam, Kaptan Amerika
~ Joker, Voldemort
#sihir|Büyü yapar mıyım?|sihir/büyü/=asa/=asam
+ Harry Potter, Elsa, Şirin Baba, Gargamel, Dumbledore, Gandalf, Voldemort, Hermione Granger
~ Alaaddin, Külkedisi, Yoda, Darth Vader, Peter Pan, Rapunzel, Moana, Kral Arthur, Uyuyan Güzel, Pinokyo, Gollum
#prenses|Kraliyetten, yani prens, prenses ya da kral mıyım?|prens/kraliçe/=kral/=kralım/kraliyet
+ Külkedisi, Pamuk Prenses, Rapunzel, Elsa, Uyuyan Güzel, Küçük Prens, Kral Arthur, Wonder Woman
~ Alaaddin, Simba, Moana, Barbie, Shrek
#disney|Disney karakteri miyim?|disney/pixar
+ Mickey Mouse, Donald Duck, Winnie the Pooh, Rapunzel, Elsa, Simba, Moana, Külkedisi, Pamuk Prenses, Uyuyan Güzel, Alaaddin, Peter Pan, Pinokyo, Şimşek McQueen, Kayıp Balık Nemo, Alice, Kaptan Kanca, Tarzan, Jack Sparrow
~ Darth Vader, Yoda, Örümcek Adam, Hulk, Demir Adam, Kaptan Amerika, Robin Hood, Notre Dame'ın Kamburu, Indiana Jones, Zorro, Kral Arthur, Çirkin Ördek Yavrusu
#ucar|Uçabilir miyim?|uçabil/uçar/uçuyor/uçan/=uçma
+ Süpermen, Peter Pan, Demir Adam, Casper
~ Wonder Woman, Harry Potter, Alaaddin, Voldemort, Hermione Granger, Dumbledore, Batman, Örümcek Adam, Darth Vader, Donald Duck, Çirkin Ördek Yavrusu, Gandalf
#komik|Komik miyim?|komik/güldür/esprili/komedi
+ Nasreddin Hoca, Sünger Bob, Hacivat, Karagöz, Garfield, İnek Şaban, Donald Duck, Bugs Bunny, Tom ve Jerry, Shrek, Mr. Bean, Burhan Altıntop, İsmail Abi, Tosun Paşa, Asteriks, Çizmeli Kedi, Jack Sparrow, Keloğlan, Mickey Mouse, Red Kit, Temel Reis
- Darth Vader, Voldemort, Bihter, Behlül, Polat Alemdar, Gollum, Notre Dame'ın Kamburu, Terminatör, Kara Murat, Battal Gazi, Rocky Balboa, Robinson Crusoe, Batman, Tarzan, James Bond, Kral Arthur, Dede Korkut, Külkedisi, Pamuk Prenses, Uyuyan Güzel, Rapunzel
~ *
#kilic|Kılıç kullanır mıyım?|kılıç/kılıc
+ Jack Sparrow, Zorro, Kaptan Kanca, Kral Arthur, Battal Gazi, Kara Murat, Çizmeli Kedi, Gandalf, Darth Vader, Yoda, Peter Pan, Wonder Woman
~ Robin Hood, Don Kişot, Asteriks, Harry Potter, Alaaddin, Küçük Prens
#silah|Silah taşır mıyım?|silah/tabanca
+ Polat Alemdar, Red Kit, James Bond, Terminatör, Indiana Jones, Jack Sparrow, Joker, Zorro, Kara Murat, Battal Gazi, Robin Hood, Kral Arthur, Kaptan Kanca
~ Batman, Darth Vader, Yoda, Demir Adam, Kaptan Amerika, Wonder Woman, Sherlock Holmes, Hercule Poirot, Robinson Crusoe, Don Kişot, Peter Pan, Gandalf, Çizmeli Kedi, Tarzan, Asteriks, Bugs Bunny
#yesil|Yeşil miyim?|yeşil
+ Shrek, Hulk, Yoda
~ Peter Pan, Robin Hood, Joker
#mavi|Mavi miyim?|=mavi/=maviyim/şirinler
+ Şirin Baba, Şirine
~ Donald Duck, Elsa, Alice, Süpermen, Külkedisi, Kaptan Amerika, Pepee
#sari|Sarı mıyım?|=sarı/=sarıyım
+ Sünger Bob, Pikachu, Winnie the Pooh
~ Simba, Garfield, Asteriks, Küçük Prens, Rapunzel, Barbie, Tom ve Jerry, Donald Duck, Çirkin Ördek Yavrusu, Elsa, Alice, Şirine, Pinokyo, Uyuyan Güzel, Külkedisi, Red Kit
#sarisin|Sarışın mıyım?|sarışın/sarı saç
+ Külkedisi, Rapunzel, Elsa, Uyuyan Güzel, Şirine, Alice, Barbie, Küçük Prens, Asteriks
~ Behlül, Kaptan Amerika
#kirmizigiyer|Kırmızı giyer miyim?|kırmızı
+ Şirin Baba, Süpermen, Örümcek Adam, Kırmızı Başlıklı Kız, Mickey Mouse, Winnie the Pooh, Demir Adam, Kaptan Kanca, Wonder Woman, Şimşek McQueen
~ Pinokyo, Pamuk Prenses, Karagöz, Red Kit, Jack Sparrow, Heidi, Kaptan Amerika, Terminatör, Rocky Balboa, Mr. Bean, Külkedisi, Pikachu, Asteriks, Donald Duck, Harry Potter, Uyuyan Güzel, Peter Pan
#sapka|Başımda şapka ya da kavuk var mı?|şapka/kavuk/külah/kasket
+ Nasreddin Hoca, Şirin Baba, Hacivat, Karagöz, Temel Reis, Donald Duck, Red Kit, Sherlock Holmes, Şirine, Peter Pan, Jack Sparrow, Zorro, Robin Hood, Asteriks, Gandalf, Indiana Jones, Çizmeli Kedi, Kaptan Kanca, Willy Wonka, Hercule Poirot, Tosun Paşa, Pinokyo
~ Harry Potter, Dumbledore, Alaaddin, Don Kişot, Kara Murat, Battal Gazi, Dede Korkut, İnek Şaban, Pepee, Robinson Crusoe, Hermione Granger, Kral Arthur, Keloğlan, Winnie the Pooh, Kırmızı Başlıklı Kız
#sakal|Sakallı ya da bıyıklı mıyım?|sakal/bıyık/bıyığ
+ Nasreddin Hoca, Şirin Baba, Hacivat, Karagöz, Mahmut Hoca, Jack Sparrow, Zorro, Robin Hood, Asteriks, Dumbledore, Gandalf, Don Kişot, Kaptan Kanca, Hercule Poirot, Robinson Crusoe, Dede Korkut, Battal Gazi, Kara Murat, Tosun Paşa
~ Demir Adam, Kral Arthur, Indiana Jones, Polat Alemdar, İsmail Abi, Burhan Altıntop, Garfield, Tom ve Jerry, Çizmeli Kedi, Simba, Willy Wonka, Behlül
#kel|Kel miyim?|=kel/=kelim/saçsız
+ Keloğlan, Voldemort
~ Gargamel, Gollum, Yoda, Şirin Baba, Karagöz, Shrek, Dede Korkut, Mahmut Hoca, Casper, Temel Reis, Hercule Poirot
#dedektif|Dedektif miyim?|dedektif
+ Sherlock Holmes, Hercule Poirot
~ James Bond, Batman
#korsan|Korsan mıyım?|korsan
+ Jack Sparrow, Kaptan Kanca
#denizde|Denizle ilgili bir hikâyem mi var?|deniz/okyanus/su altı
+ Sünger Bob, Kayıp Balık Nemo, Jack Sparrow, Kaptan Kanca, Temel Reis, Moana
~ Robinson Crusoe, Donald Duck, İsmail Abi, Peter Pan, Pinokyo
#uzay|Uzayda mı geçiyor hikâyem?|uzay/gezegen/yıldız savaş
+ Darth Vader, Yoda, Küçük Prens
~ Süpermen, Demir Adam, Hulk, Kaptan Amerika
#eski|Hikâyem eski zamanlarda mı geçiyor?|eski zaman/=tarihi/yüzyıl/orta çağ/osmanlı/geçmişte
+ Keloğlan, Nasreddin Hoca, Hacivat, Karagöz, Külkedisi, Pamuk Prenses, Uyuyan Güzel, Rapunzel, Zorro, Robin Hood, Asteriks, Kral Arthur, Dede Korkut, Battal Gazi, Kara Murat, Tosun Paşa, Don Kişot, Notre Dame'ın Kamburu, Robinson Crusoe, Jack Sparrow, Kaptan Kanca, Red Kit, Alaaddin, Çizmeli Kedi, Kırmızı Başlıklı Kız, Sherlock Holmes, Hercule Poirot
~ Heidi, Behlül, Bihter, Indiana Jones, Pinokyo, Peter Pan, Tarzan, Moana, Elsa, Shrek, Alice, Gandalf, Gollum, Wonder Woman, Kaptan Amerika, Şirin Baba, Şirine, Gargamel, Darth Vader, Yoda
#gercek|Gerçekten yaşamış biri olabilir miyim?|gerçek/yaşamış
+ Nasreddin Hoca
~ Battal Gazi, Dede Korkut, Kral Arthur, Robin Hood, Hacivat, Karagöz, Mr. Bean, Kara Murat, Robinson Crusoe
#zengin|Zengin miyim?|zengin
+ Batman, Demir Adam, Behlül, Bihter, Willy Wonka, Tosun Paşa, Barbie, Kral Arthur
- Keloğlan, Nasreddin Hoca, Karagöz, Külkedisi, Pinokyo, Tarzan, Gollum, Robinson Crusoe, İnek Şaban, Heidi, Notre Dame'ın Kamburu, İsmail Abi, Gargamel, Mr. Bean, Kayıp Balık Nemo, Çirkin Ördek Yavrusu
? *
#asik|Bir aşk hikâyesiyle mi tanınırım?|=aşk/=aşık/=aşığım
+ Behlül, Bihter, Külkedisi, Uyuyan Güzel, Pamuk Prenses
- Pepee, Pikachu, Terminatör, Sünger Bob, Nasreddin Hoca, Winnie the Pooh, Heidi, Gollum, Yoda, Voldemort, Gargamel, Willy Wonka, Kırmızı Başlıklı Kız, Tom ve Jerry
~ *
#hayalet|Hayalet miyim?|hayalet/=ruh
+ Casper
#robot|Robot ya da makine miyim?|robot/makine/=araba/=arabayım
+ Terminatör, Şimşek McQueen
~ Demir Adam, Darth Vader
#okul|Hikâyem okulda mı geçer?|okul/öğretmen/öğrenci
+ İnek Şaban, Hafize Ana, Mahmut Hoca, Harry Potter, Dumbledore, Hermione Granger
~ Voldemort, Örümcek Adam, Pinokyo
> Keloğlan: Kafası parlak, anası var / Saf ama kurnaz Anadolu delikanlısı
> Nasreddin Hoca: Göle maya çalar / Eşeğe ters biner, Akşehirli
> Külkedisi: Camdan ayakkabısını düşürür / Gece on ikide arabası balkabağı olur
> Şirin Baba: Köyün kırmızı şapkalı bilgesi / Mavi minikleri yönetir
> Pamuk Prenses: Yedi cücesi vardır / Zehirli elma yer
> Kırmızı Başlıklı Kız: Ninesine sepet götürür / Kurtla ormanda karşılaşır
> Süpermen: Göğsünde S harfi / Kriptonlu, Clark Kent
> Örümcek Adam: Duvara tırmanır, ağ fırlatır / Peter Parker
> Batman: Yarasa kostümlü / Gotham'ı korur, Robin yardımcısı
> Harry Potter: Alnında şimşek izi / Hogwarts'lı gözlüklü büyücü
> Sünger Bob: Ananasın içinde yaşar / Yengeç burger pişirir, Patrick arkadaşı
> Mickey Mouse: Kocaman yuvarlak kulaklar / Disney'in faresi, Minnie sevgilisi
> Pinokyo: Yalan söyleyince burnu uzar / Gepetto'nun tahta kuklası
> Rapunzel: Kulede kapalı / Upuzun saçını aşağı sarkıtır
> Elsa: Buz kraliçesi, Let It Go / Anna'nın ablası, Karlar Ülkesi
> Hacivat: Okumuş, sakallı / Yıktın perdeyi eyledin viran der, gölge oyunu
> Karagöz: Lafı yanlış anlar, döver / Perdede kukla, hayal oyunu
> Garfield: Lazanya sever, pazartesiyi sevmez / Turuncu tembel kedi
> İnek Şaban: Hababam'ın saf öğrencisi / Kemal Sunal oynadı
> Temel Reis: Ispanak yiyince güçlenir / Safinaz'ı sever, pipolu denizci
> Winnie the Pooh: Bal küpüne düşkün ayıcık / Piglet ve Tigger arkadaşı
> Donald Duck: Sinirli, vak vak konuşur / Denizci gömleği giyer, Daisy sevgilisi
> Bugs Bunny: N'aber moruk der / Havuç kemiren gri tavşan
> Tom ve Jerry: Hiç bitmeyen kovalamaca / Kedi ile fare
> Pepee: Şuşu ve Bebee arkadaşı / Okul öncesi çocukların Türk çizgi filmi
> Red Kit: Gölgesinden hızlı silah çeker / Düldül'ün sahibi, Daltonları kovalar
> Uyuyan Güzel: Parmağına iğ batar / Yüz yıl sonra öpücükle uyanır
> Sherlock Holmes: Baker Sokağı 221B / Watson'ın büyüteçli dostu
> Şirine: Köyün tek kızıydı / Sarı saçlı, beyaz elbiseli mavi
> Gargamel: Kedisi Azman / Mavi minikleri yakalamak ister
> Peter Pan: Hiç büyümez / Tinker Bell ile Varolmayan Ülke'de uçar
> Alaaddin: Sihirli lamba bulur / Uçan halı, cin, Yasemin
> Polat Alemdar: Kurtlar Vadisi'nin başı / Memati ve Abdülhey yanında, takım elbiseli
> Behlül: Aşk-ı Memnu'da kaçar / Adnan Bey'in yeğeni
> Bihter: Yasak aşkın kurbanı / Adnan Bey'in genç eşi, Ziyagil yalısı
> Hafize Ana: Okulun zilini çalar / Hababam'ın sevilen hademesi
> Mahmut Hoca: Kel Mahmut / Hababam Sınıfı'nın sert müdür yardımcısı
> Tarzan: Maymunlar büyüttü / Sarmaşıkla sallanır, Jane sevgilisi
> Shrek: Bataklıkta yaşayan dev / Eşek arkadaşı, Fiona eşi
> Jack Sparrow: Siyah İnci'nin sahibi / Karayipli, yalpalayarak yürür
> Darth Vader: Hırıltılı nefes, siyah miğfer / Ben senin babanım der
> Joker: Palyaço makyajlı kahkaha / Batman'in baş belası
> Zorro: Kılıcıyla Z çizer / Siyah maskeli atlı
> Robin Hood: Zenginden alıp yoksula verir / Sherwood'un okçusu
> Simba: Mufasa'nın oğlu / Hakuna Matata, aslan yavrusu
> Şimşek McQueen: Kırmızı yarış arabası, 95 numara / Mater arkadaşı, Arabalar
> Kayıp Balık Nemo: Babası Marlin onu arar / Turuncu palyaço balığı, Dory
> Pikachu: Elektrik verir, sarı / Ash'in Pokémon'u
> Mr. Bean: Neredeyse hiç konuşmaz, ayıcığı var / Mini kullanan sakar İngiliz
> Asteriks: İksir içince Romalıları döver / Oburiks'in kısa dostu, Galyalı
> Kaptan Amerika: Yıldızlı kalkan / Steve Rogers
> Hulk: Kızınca büyür, gömleği yırtılır / Bruce Banner
> Demir Adam: Zırhını kendi yapar / Tony Stark
> Wonder Woman: Amazon prensesi, bilezikli / Gerçeği söyleten kement, Diana
> Moana: Okyanus onu seçti / Maui ile Te Fiti'nin kalbi
> Çirkin Ördek Yavrusu: Kardeşlerine benzemez, dışlanır / Büyüyünce kuğu olur
> Alice: Beyaz tavşanın deliğine düşer / Harikalar Diyarı
> Barbie: Pembe evli sarışın bebek / Ken sevgilisi, oyuncak
> Dumbledore: Hogwarts müdürü / Yarım ay gözlüklü uzun sakallı
> Heidi: Alpler'de dedesiyle yaşar / Peter keçi güder, Clara arkadaşı
> Casper: Beyaz, uçan, arkadaş canlısı / Sevimli hayalet
> Gandalf: Buradan geçemezsin der / Gri büyücü, Frodo'ya yol gösterir
> Yoda: Ters cümle kurar / Küçük yeşil Jedi ustası
> Gollum: Kıymetlimiss der / Yüzük peşinde, Sméagol
> Voldemort: Adı anılmaz, burnu yok / Harry'nin baş düşmanı
> Hermione Granger: Ders çalışkanı cadı / Ron ve Harry'nin arkadaşı
> James Bond: 007 / Martini içen gizli ajan
> Indiana Jones: Kamçı ve fötr / Hazine arayan arkeolog, yılandan korkar
> Don Kişot: Yel değirmenine saldırır / Sancho Panza ile gezer
> Notre Dame'ın Kamburu: Paris'te çan çalar / Quasimodo, Esmeralda'yı sever
> Çizmeli Kedi: Şapkalı, kılıçlı miyav / Büyük gözlerle bakar, Shrek'te de var
> Burhan Altıntop: Avrupa Yakası'nın Kayserilisi / Engin Günaydın oynadı
> İsmail Abi: Leyla ile Mecnun'un sahil bekçisi / Gemi bekler, Serkan Keskin
> Tosun Paşa: Yeşil Vadi için sahte paşa / Seferoğulları ve Tellioğulları
> Kara Murat: Fatih'in fedaisi / Cüneyt Arkın'ın akıncı rolü
> Kaptan Kanca: Eli yerine demir / Timsahtan korkar, Peter Pan düşmanı
> Küçük Prens: Gülü ve tilkisi var / B612 gezegeninden, pilotla konuşur
> Rocky Balboa: Merdivenleri koşarak çıkar / Philadelphialı boksör, Stallone
> Terminatör: Geri döneceğim der / Gelecekten gelen makine, Schwarzenegger
> Hercule Poirot: Belçikalı, bıyığı cilalı / Doğu Ekspresi cinayetini çözer
> Robinson Crusoe: Issız adada yıllar geçirir / Cuma adlı arkadaşı
> Willy Wonka: Altın bilet dağıtır / Çikolata fabrikası sahibi
> Kral Arthur: Taştan kılıç çeker / Yuvarlak Masa, Excalibur
> Dede Korkut: Boy boylar, soy soylar / Kopuz çalan Oğuz bilgesi
> Battal Gazi: Seyyid, Bizans'a karşı savaşır / Malatyalı destan yiğidi, Seyitgazi'de türbesi
`;
