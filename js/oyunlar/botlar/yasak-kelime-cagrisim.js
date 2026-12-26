// Bot tahmin ederken kullandığı çağrışımlar: insanın ipucunda geçmesi beklenen sözler. Yasak kelimeler de bulunabilir, puanlamada önemsizdir.
export default `
Kar: kış beyaz soğuk gökten yağan lapa kartopu erimek erir ayaz küremek kızak mevsim ocak donmak
Yılbaşı: aralık ocak kutlama eğlence takvim parti 31 geri sayım hindi yılın son günü başlangıç kutlanır çam ağaç
Noel Baba: sakallı kırmızı geyik kızak hediye dağıtan dede şişman yaşlı baca çocuklara kutup ho çuval getirir
Tombala: oyun numara torba çinko kart yılbaşında oynanır taş çekilir rakam sayı doksan aile
Hediye: doğum gününde verilir sürpriz paket kurdele alınır armağan sevindirir kutu özel günlerde
Çam ağacı: yeşil iğne yapraklı orman yılbaşında süslenir kozalak yıldız ışıklı top asılır
Kardan adam: havuç burun kış çocuklar yapar beyaz erir kömür göz atkı süpürge kartopu bahçe
Havai fişek: gökyüzü patlar renkli gece kutlama ışık gürültü patlama yılbaşında atılır gösteri düğün
Takvim: gün ay yıl tarih duvar yaprak gösterir masa asılır hafta randevu
Piyango: bilet çekiliş büyük ikramiye şans para kazanmak zengin numara milli talih kumar
Eldiven: el parmak kış soğuk giyilir takılır üşümek sıcak tutar yün deri bulaşık boksör kaleci
Kestane: kabuk kış soba közde sokakta kebap kahverengi satılır şeker ağaç yenir
Şemsiye: yağmur ıslanmamak açılır kapanır sap korur güneş plaj yağınca elde taşınır rüzgar
Çay: bardak sıcak içecek demlik rize içilir şeker kahvaltı bitki yaprak ince belli karadeniz demlenir
Kahve: fincan fal içecek köpük sabah uyandırır kafein cezve sütlü sade acı içilir çekirdek kahverengi
Simit: susam halka yuvarlak sokak satıcı çay kahvaltı martı ankara fırın gevrek ekmek
Baklava: tatlı şerbet fıstık ceviz antep bayram yufka dilim tepsi hamur
Döner: et tavuk ekmek dürüm iskender şiş kesilir ayran kebap fast food sokak usta bıçak
Karpuz: yaz meyve yeşil kırmızı çekirdek kesilir sulu büyük peynir diyarbakır serinletir yuvarlak ağır
Dondurma: soğuk yaz külah top erir çikolatalı vanilya maraş yalanır tatlı süt serinletir
Pizza: italya italyan peynir hamur dilim yuvarlak sipariş fast food mantar sucuk fırın kutu üçgen
Yumurta: tavuk sarısı beyazı kahvaltı kabuk kırılır haşlanır omlet protein sahanda yumurtlar oval
Limon: ekşi sarı meyve salata sıkılır limonata çorba kolonya vitamin su narenciye
Bal: arı tatlı kahvaltı kovan petek kaymak sarı yapışkan çiçek ayı kavanoz
Çikolata: kakao tatlı sütlü bitter kahverengi sevgili kare yenir mutluluk fındıklı kutu şeker abur cubur
Patlamış mısır: sinema film tuzlu yağ patlar beyaz kova tencere atıştırmalık yenir koçan
Turşu: ekşi salatalık lahana sirke kavanoz tuzlu biber suyu kış kurulur
Çorba: sıcak kaşık kase mercimek tarhana yemek başlangıç içilir sulu tencere ezogelin
Kedi: miyav miyavlar tüylü evcil hayvan fare mırlar patili tırmalar nankör süt pati mama yavru dört ayaklı bıyık
Köpek: havlar hav evcil hayvan sadık kemik tasma dost bekçi kuyruk gezdirilir dört ayaklı mama koku
Penguen: buz kutup siyah beyaz kuş uçamaz soğuk yüzer paytak smokin güney balık hayvan
Zürafa: uzun boyun boyunlu afrika benekli sarı hayvan yaprak yüksek uzun bacaklı
Fil: hortum büyük gri kocaman hayvan dişi kulak afrika hindistan ağır kara
Horoz: sabah öter ötüşü uyandırır tavuk kümes ibik erkek denizli çiftlik hayvan üürüü
Arı: bal sokar sarı siyah kovan vızıldar böcek çiçek iğne uçar kraliçe petek polen
Kaplumbağa: yavaş kabuk kabuklu uzun yaşar hayvan sürüngen tavşan yarış caretta ev sırtında
Papağan: konuşan konuşur kuş renkli tekrar eder taklit kafes tropikal tüylü yeşil korsan
Balina: deniz okyanus en büyük memeli mavi su dev yüzer hayvan fışkırtır
Aslan: orman kralı yele kükrer yırtıcı afrika vahşi hayvan kedigil galatasaray burç etçil
Sivrisinek: kan emer kaşıntı vızıldar yaz gece uçar ısırır böcek sokar tatlı uykumu kaçırır
Doktor: hastane hasta muayene ilaç meslek beyaz önlük ameliyat tedavi eder iyileştirir reçete sağlık
Öğretmen: okul sınıf ders öğrenci meslek tahta öğretir not anlatır sınav eğitim
İtfaiyeci: yangın söndürür hortum su kırmızı araç kurtarır ateş merdiven meslek alev
Pilot: uçak kullanır uçurur gökyüzü havaalanı kaptan meslek kokpit iner kalkar
Berber: saç keser traş erkek sakal makas dükkan jilet kuaför meslek
Garson: restoran sipariş tepsi servis bahşiş kafe lokanta yemek getirir meslek menü hesap
Astronot: uzay ay roket gezegen giysi uzaya gider meslek dünya nasa yerçekimi yıldız
Hırsız: çalar çalan polis suç ev para maske gece yakalanır soygun hapis suçlu
Hakem: maç düdük kart sarı kırmızı futbol saha faul penaltı yönetir basketbol karar
Sihirbaz: şapka tavşan numara sihir değnek gösteri büyü kart kaybeder illüzyon asa
Buzdolabı: mutfak soğuk soğutur yiyecek saklar beyaz eşya kapı dondurucu buz yemek elektrikli büyük bozulmasın
Çamaşır makinesi: yıkar kıyafet deterjan kirli banyo elektrikli beyaz eşya döner temiz su giysi
Televizyon: izlenir izleriz kanal kumanda ekran dizi film haber salon seyretmek program elektrikli
Telefon: aramak konuşmak mesaj cep ekran şarj numara alo cihaz internet akıllı ararız
Ayna: kendini görürsün yansıma cam bakmak banyo bakarsın yüz makyaj pamuk prenses kırılır yansıtır
Yastık: uyku uyurken baş yatak yumuşak kafa koyarız kılıf tüy
Çalar saat: sabah uyandırır alarm uyku çalar zil erken kalkmak ses öter
Gözlük: göz görmek görme cam takılır burun okumak numara güneş çerçeve miyop
Diş fırçası: ağız macun temizlik sabah akşam dişler banyo temizler fırçalamak kıl
Anahtar: kapı açar açmak kilit ev araba metal çevirmek çilingir cep
Asansör: kat bina yukarı aşağı çıkar iner apartman düğme merdiven yerine kabin
Merdiven: basamak çıkmak inmek yukarı kat bina asansör yorar tırmanmak
Halı: yer yere serilir ev desen salon ayak kilim uçan dokunur süpürülür zemin
Mum: ışık ateş yanar erir pasta doğum günü romantik karanlık elektrik kesilince üflenir balmumu
Çorap: ayak giyilir ayakkabı içine teki kaybolur kokar yün çift kış
Terlik: ayak ev giyilir anne plaj banyo ayakkabı fırlatır evde rahat
Valiz: tatil seyahat bavul eşya kıyafet tekerlek havaalanı toplanır taşınır çanta büyük yolculuk
Pasaport: yurt dışı seyahat vize kimlik ülke gümrük havaalanı belge sınır damga
Bisiklet: pedal iki teker tekerlek tekerlekli sürmek zincir çocuk binilir spor gidon ulaşım
Taksi: sarı araba şoför durak taksimetre ücret müşteri binilir ulaşım çağırmak araç
Trafik ışığı: kırmızı sarı yeşil dur geç yaya araba kavşak lamba renk bekleriz yol
Vapur: deniz iskele boğaz martı istanbul kadıköy yolcu ulaşım feribot karşıya gemi
Metro: yeraltı yer altı tren istasyon raylı ulaşım hızlı vagon şehir durak tünel
Düğün: gelin damat evlilik evlenirken halay takı salon nikah gelinlik davetli altın eğlence kutlama
Balayı: evlenince tatil yeni evliler çift düğünden sonra otel romantik seyahat gidilir
Öpücük: dudak sevgi yanak aşk sevgili muck romantik ağız
Kıskançlık: sevgili duygu başkası paylaşamamak aşk kavga çekememek haset his
Nişan yüzüğü: parmak evlilik takı söz altın pırlanta teklif takılır elmas tektaş nişanlı
Sevgililer Günü: şubat aşk kalp çiçek gül hediye 14 on dört romantik çift özel
Randevu: buluşma saat sevgili doktor berber sözleşmek tarih almak görüşme plan
Doğum günü: pasta mum hediye yaş kutlama parti yaşlanmak dilek üfler yılda bir doğduğun yeni yaş
Selfie: fotoğraf telefon kendini çekmek kamera poz öz çekim çubuk instagram ön
Karaoke: şarkı söylemek mikrofon ekran söz eğlence müzik bar ses japon
Sinema: film izlemek salon bilet perde mısır karanlık koltuk vizyon büyük ekran gidilir
Tiyatro: sahne oyun oyuncu perde canlı izleyici bilet alkış dekor rol sanat
Halay: düğün oynanır dans mendil kol kola davul zurna sıra el ele omuz halk oyunu
Davul: ramazan zurna çalgı vurmak tokmak düğün ritim müzik ses sahur enstrüman
Gitar: tel telli çalmak müzik enstrüman çalgı akor rock şarkı konser klasik
Futbol: gol saha maç takım spor kale hakem galatasaray fenerbahçe messi ronaldo ayak on bir çim
Yüzmek: havuz deniz su mayo kulaç yaz spor boğulmak suda kolluk dalmak
Saklambaç: çocuk oyun oyunu ebe saklanmak saymak bulmak gizlenmek sobe
Satranç: şah mat vezir piyon at kale tahta taş siyah beyaz zeka oyun oyunu strateji
Lunapark: dönme dolap çarpışan araba eğlence çocuk hız treni atlıkarınca park pamuk şeker oyuncak
Plaj: deniz kum güneş yaz güneşlenmek havlu şemsiye tatil yüzmek mayo sahil kumsal
Kapadokya: balon peri bacaları nevşehir turist göreme kaya anadolu uçan gezi
Paris: eyfel fransa kule aşk şehir romantik fransız başkent moda
İstanbul: boğaz köprü şehir kalabalık trafik kız kulesi galata 34 büyük türkiye megakent
Hamam: su sıcak kese göbek taşı yıkanmak köpük buhar tellak türk temizlenmek gelin
Pazar: sebze meyve tezgah alışveriş gün hafta sonu tatil satıcı ucuz haftanın son
Gökkuşağı: yağmur güneş renk renkli yedi gök kemer gökyüzü mor kırmızı sonrası
Yıldız: gece gökyüzü parlak parlar ay uzay kaymak dilek ışık uzak
Rüzgâr: eser esmek esinti hava fırtına serin uçurur saç yel sert soğuk
Rüya: uyku uyurken görülür gece kabus yatak hayal görürüz
Horlamak: uyku uyurken ses gürültü gece burun eş baba yatak rahatsız
Hıçkırık: su nefes tutmak korkutmak ses diyafram hık durmaz geçmez içmek
Hapşırmak: burun grip hasta nezle çok yaşa toz mendil alerji ses soğuk algınlığı
Uçurtma: ip rüzgar gökyüzü çocuk uçar uçurmak kuyruk kağıt bahar hava
Dedikodu: arkasından konuşmak laf komşu kadınlar gıybet altın günü başkaları söylenti arkadaş
Şaka: gülmek komik nisan bir güldürmek eğlence yapmak espri kandırmak ciddi değil
Korku filmi: korkmak hayalet sinema izlemek gece çığlık karanlık kan zombi testere gerilim
Kumanda: televizyon kanal değiştirmek düğme pil koltuk uzaktan basmak ses
Kelebek: tırtıl kanat kanatlı uçar renkli çiçek böcek koza kısa ömür güzel
Çilek: kırmızı meyve reçel pasta tatlı bahar küçük çekirdekli kokulu
Muz: sarı maymun meyve soyulur kabuk uzun anamur tropikal kaymak
Elma: kırmızı yeşil meyve amasya newton ağaç adem havva kurt apple ısırmak
Nar: tane taneli kırmızı meyve ekşi yılbaşı kış kabuk bereket suyu
Soğan: ağlatır gözyaşı göz yaşartır koku doğramak yemek kabuk sebze acı mutfak
Sarımsak: koku ağız kokar diş vampir yoğurt beyaz yemek tat sağlıklı kaçırır
Domates: kırmızı salça salata sebze meyve menemen sos sulu ketçap yuvarlak
Patates: kızartma cips toprak püre sebze haşlama kumpir sarı soyulur
Peynir: süt beyaz kahvaltı kaşar fare delikli ekmek tuzlu inek keçi
Zeytin: siyah yeşil kahvaltı yağ çekirdek ağaç ege tuzlu dal
Ekmek: fırın un buğday kahvaltı dilim somun fırıncı hamur sofra beyaz sandviç
Makarna: italyan spagetti sos haşlanır öğrenci hamur ketçap salça un yemek
Köfte: kıyma et ızgara yuvarlak patates ekmek arası izmir yoğurmak baharat
Lahmacun: kıyma hamur limon maydanoz ayran ince antep urfa yuvarlak acılı kebapçı
Mantı: kayseri yoğurt hamur kıyma küçük sarımsak sos haşlanır yemek
Künefe: hatay peynir tatlı kadayıf şerbet sıcak fıstık peynirli antakya
Lokum: tatlı pudra şeker türk ikram kahve renkli yumuşak fıstıklı bayram turist
Ayran: yoğurt su tuz köpük içecek beyaz kebap döner soğuk içilir milli
Aşure: nuh buğday tatlı komşu dağıtmak nohut kuru meyve ay nar kase
Midye: deniz kabuklu kabuk pilav limon dolma sokak siyah izmir yenir
Menemen: yumurta domates biber soğan kahvaltı tava ekmek izmir
Sakız: çiğnemek ağız balon şişirmek nane yapışır yutulmaz çiğnenir
Sandviç: ekmek arası peynir salam hızlı yemek okul piknik iki dilim
Yoğurt: süt beyaz mayalanır ayran cacık kase inek ekşi kaymak kahvaltı
Sincap: fındık ceviz ağaç kuyruk kabuklu hayvan küçük kahverengi park orman
Kanguru: avustralya zıplar zıplayan kese keseli yavru hayvan cep
Timsah: nehir diş dişli yeşil sürüngen tehlikeli afrika nil ağız çanta hayvan
Yunus: deniz akıllı zıplar memeli balık gösteri sevimli gri hayvan yüzer şair emre
Ahtapot: sekiz kol kollu deniz mürekkep vantuz hayvan yumuşak su
Yengeç: kıskaç deniz yan yan yürür kum kabuklu burç kırmızı hayvan
Baykuş: gece kuş büyük gözlü göz uğursuz öter bilge kafa döner hayvan
Karınca: küçük çalışkan yuva böcek toplar kış ağustos böceği siyah kraliçe
Örümcek: ağ sekiz bacak böcek örer korkutucu adam duvar köşe zehirli
Tavşan: havuç zıplar uzun kulak beyaz hayvan hızlı kaplumbağa sihirbaz şapka paskalya
Eşek: anırır inatçı uzun kulaklı yük hayvan at çiftlik köy nasreddin hoca sıpa gri
Deve: çöl hörgüç su susuz hayvan yük arap güreş sıcak uzun
Kurbağa: vırak yeşil zıplar göl prens öpücük su hayvan bataklık sinek dil
Salyangoz: yavaş kabuk sümüklü böcek yağmur sırtında ev spiral iz bahçe
Yarasa: gece mağara baş aşağı kan vampir uçar batman memeli karanlık kör
Kirpi: diken dikenli ok top küçük hayvan batar sonic yuvarlanır
Köpek balığı: deniz diş yüzgeç tehlikeli yırtıcı okyanus kan jaws keskin yüzer hayvan
Maymun: muz ağaç hayvan taklit insan orman atlar şempanze goril akıllı
Panda: çin bambu siyah beyaz ayı hayvan tembel sevimli nesli
Ördek: vak vak göl yüzer kuş sarı yavru gaga paytak hayvan su lastik
Avukat: mahkeme dava savunur hukuk hakim suçlu cübbe meslek adliye savunma
Terzi: dikiş kumaş iğne iplik elbise diker makas kıyafet meslek söküğünü
Ressam: resim boya fırça tablo çizer tuval sanatçı picasso meslek
Aşçı: yemek mutfak pişirir şef restoran lokanta şapka tencere meslek
Kasap: et bıçak keser kıyma dana kuzu dükkan satar meslek
Postacı: mektup dağıtır zarf kapı mahalle getirir ptt meslek kargo
Dedektif: suç ipucu cinayet sherlock büyüteç araştırır iz polis katil çözer meslek
Veteriner: hayvan doktoru kedi köpek aşı hasta tedavi meslek klinik
Cankurtaran: plaj deniz havuz boğulan kurtarır simit yüzme ambulans sahil can
Palyaço: sirk kırmızı burun komik çocuk güldürür makyaj balon korkutucu boyalı
Kaptan: gemi takım lider dümen denizci pazubant deniz yönetir futbol pilot
Arkeolog: kazı tarih eski toprak eser fosil kemik müze antik meslek bulur
Bahçıvan: çiçek bahçe bitki sular toprak ağaç budar meslek çim makas
Dublör: film tehlikeli sahne oyuncu yerine atlar aksiyon sinema meslek
Komedyen: güldürür komik espri sahne şaka gülmek cem yılmaz meslek gösteri
Makas: keser kesmek kağıt saç terzi kumaş iki bıçak keskin taş berber
Çekiç: çivi vurmak çakar alet thor demir tahta marangoz tamir duvar
Ütü: kırışık kıyafet sıcak buhar gömlek düzeltir elektrikli kumaş yakar
Süpürge: temizlik toz cadı yer elektrikli ev temizler çöp kir
Battaniye: üşümek sıcak örtü yatak kanepe kış yumuşak sarılmak uyku ısıtır yorgan
Kulaklık: müzik dinlemek kulak telefon kablo ses bluetooth takılır şarkı
Klavye: yazmak bilgisayar tuş harf fare parmak basmak yazı enter
Yazıcı: kağıt çıktı mürekkep bilgisayar ofis basar belge toner
Cüzdan: para cep kart kimlik taşınır deri bozuk erkek nakit
Çanta: taşımak okul omuz kadın eşya sırt kol içine fermuar kitap
Saat: zaman kol gösterir akrep yelkovan duvar dakika takılır vakit kaç
Düdük: hakem üflemek ses polis maç öttürmek çalmak trafik
Tava: kızartma yumurta mutfak yağ pişirmek ocak yapışmaz sap demir
Çatal: kaşık bıçak yemek batırmak sofra mutfak diş metal makarna
Bulaşık: yıkamak tabak deterjan mutfak kirli yemek sonrası makine sünger köpük
Musluk: su akar açmak kapatmak lavabo damlatır banyo mutfak çeşme
Priz: elektrik fiş duvar takmak şarj delik çarpar kablo
Ampul: ışık lamba elektrik aydınlatır edison tavan fikir yanar patlar oda
Pil: enerji kumanda şarj biter oyuncak elektrik el feneri takılır küçük
Tornavida: vida sıkar alet tamir sökmek yıldız usta çevirmek takım
Dürbün: uzak uzağı yakın yakınlaştırır göz bakmak kuş görmek asker
Pusula: yön kuzey gösterir gösteren ibre harita kaybolmak denizci mıknatıs
Çadır: kamp doğa uyumak kurmak orman kazık açık hava izci bez
Salıncak: sallanmak çocuk park ip zincir ileri geri oturmak
Balon: şişirmek hava uçar patlar doğum günü renkli çocuk parti helyum üflemek
Oyuncak: çocuk oynar bebek araba lego eğlence pelüş oynamak dükkan
Yapboz: parça parçalı birleştirmek resim puzzle tamamlamak masa sabır
Kaykay: tekerlek dört tahta gençler park binmek kaymak denge
Şapka: baş kafa giyilir güneş takılır kovboy kep saç sihirbaz
Kravat: takım elbise boyun gömlek erkek iş adamı bağlamak düğüm resmi
Atkı: boyun kış sarmak örgü sıcak yün soğuk takılır üşümek takım
Mayo: deniz havuz yüzmek yaz giyilir plaj kıyafet bikini
Pijama: gece uyku yatarken giyilir ev rahat yatak uyurken
Küpe: kulak takı takılır delik altın halka kadın çift sallanan
Tren: ray raylı istasyon vagon lokomotif uzun ulaşım yolcu bilet düdük gar hızlı
Uçak: pilot havaalanı gökyüzü uçar kanat hostes yolcu bilet hızlı seyahat uçmak
Gemi: deniz kaptan liman yelken titanik büyük su batar okyanus ulaşım yolcu
Motosiklet: iki teker kask motor hızlı kurye gaz tehlikeli binilir harley
Kamyon: yük taşır büyük şoför nakliye araba ağır araç kasa uzun yol
Otobüs: durak yolcu şoför toplu taşıma kalabalık uzun belediye bilet şehir ayakta araç
Denizaltı: su altında deniz dip periskop asker savaş sarı torpido gizli
Helikopter: pervane uçar havada gökyüzü pilot hava iner ses kurtarma
Köprü: nehir geçmek boğaz iki yaka karşıya araba bağlar üstünden sırat asma
Trafik: araba sıkışık yol kalabalık korna kırmızı polis kaza sıkışmak işe geç
Benzin: araba yakıt pompa istasyon pahalı depo zam petrol almak
Ehliyet: araba kullanmak sınav sürücü kurs belge polis 18 on sekiz direksiyon kart
Okul: öğrenci öğretmen ders sınıf çocuk zil teneffüs eğitim gidilir sıra
Sınav: soru not okul çalışmak cevap kağıt kopya test üniversite geçmek
Karne: not okul tatil dönem öğrenci zayıf ders sonu takdir teşekkür
Kütüphane: kitap sessiz okumak raf ödünç ders çalışmak öğrenci
Kitap: okumak okunur sayfa roman yazar kapak hikaye kütüphane bilgi okuruz
Gazete: haber okumak kağıt manşet günlük köşe yazarı basın sabah bulmaca
Müze: tarih eser sergi eski gezmek antik heykel tablo sanat bilet
Hastane: doktor hasta hemşire ameliyat acil sağlık ambulans yatak tedavi bina
Eczane: ilaç reçete sağlık nöbetçi eczacı hasta satılır
Market: alışveriş kasa sepet yiyecek satın bakkal raf araba süper poşet
Otel: tatil oda konaklamak resepsiyon yatak kalmak yıldız seyahat havuz
Hayvanat bahçesi: kafes aslan maymun hayvan gezmek çocuk ziyaret zürafa
Sirk: palyaço çadır gösteri aslan akrobat hayvan cambaz eğlence
Müzik: şarkı dinlemek nota ses enstrüman kulaklık konser melodi ritim ruhun gıdası
Konser: şarkıcı sahne müzik bilet kalabalık canlı şarkı seyirci grup
Piyano: tuş tuşlu siyah beyaz çalmak müzik enstrüman klasik nota mozart çalgı
Basketbol: pota top uzun boylu spor nba smaç saha beş takım
Voleybol: file top spor smaç el servis kadın takım plaj
Kayak: kar dağ uludağ kaymak kış spor soğuk pist baton
Güreş: yağlı minder spor pehlivan ata iki kişi tutmak yenmek kırkpınar
Tavla: zar pul oyun oyunu kahvehane tahta kapı iki kişi mars
Penaltı: gol kaleci futbol ceza vuruş maç hakem on bir kale top
Yoga: esnemek nefes mat rahatlamak meditasyon spor hint sakin duruş
Güneş: sarı sıcak gökyüzü ışık gündüz yaz ısıtır yakar doğar batar dünya yıldız
Ay: gece gökyüzü dünya uydusu hilal dolunay yuvarlak beyaz parlak parlar takvim otuz gün uydu
Bulut: gökyüzü beyaz yağmur pamuk hava gri yumuşak gök
Şimşek: gök gürültüsü yağmur ışık fırtına çakar hızlı elektrik sarı yıldırım gökyüzü parlar
Yağmur: su ıslanmak şemsiye bulut damla gökten gökyüzü sonbahar ıslak yağar hava
Deniz: su mavi tuzlu yüzmek yaz balık dalga plaj kum tatil gemi yüzeriz
Ada: deniz su etrafı çevrili kara parçası kıbrıs ıssız büyükada tatil
Volkan: lav patlar dağ yanardağ sıcak ateş püskürür duman magma
Çöl: kum sıcak deve susuz kurak sahra kaktüs mısır sıcaklık
Orman: ağaç yeşil hayvan doğa yangın oksijen ağaçlar kurt yaprak
Dinozor: nesli tükenmiş eski büyük fosil hayvan jurassic milyon yıl kemik sürüngen
Uzaylı: yeşil ufo gezegen uzay mars yaratık dünya dışı başka canlı
Robot: metal makine yapay zeka insan benzeri teknoloji programlanır demir kablo
Hayalet: korku ruh beyaz çarşaf ölü görünmez ev perili korkutucu
Vampir: kan emer diş dişli gece dracula sarımsak yarasa ölümsüz korku
Süper kahraman: pelerin güç batman kurtarır dünya superman film çizgi roman uçar
Prenses: kral kız kızı saray prens taç masal elbise kraliçe disney
Korsan: gemi deniz hazine göz bandı bant kanca papağan yağma soygun
Hazine: korsan altın sandık harita gömülü ada define değerli bulmak
Esnemek: uyku uykusu gelince ağız açmak yorgun bulaşıcı sıkılmak el
Gıdıklamak: gülmek güldürür ayak koltuk altı dokunmak parmak kaşımak huylanmak
Ağlamak: gözyaşı üzülmek üzgün göz bebek mendil hüzün mutsuz ıslak acı
Fısıldamak: sessiz kulak sır kısık ses konuşmak gizli yavaş alçak
Alkış: el eller çırpmak tebrik ses sahne tiyatro beğenmek vurmak
Nazar boncuğu: mavi göz kötü korur koruma bebek cam kem takılır inanış
Fal: kahve gelecek fincan kısmet falcı bakmak tarot tahmin yorum
Tatil: deniz yaz dinlenmek otel gezmek okul iş izin seyahat bavul yok
Bayram: şeker el öpmek harçlık tatil ramazan kurban çocuk ziyaret aile kutlama
Komşu: yan ev kapı apartman daire mahalle oturan karşı üst kat yakın
İnternet: bilgisayar bağlantı wifi site telefon sosyal medya arama ağ modem girmek
Şifre: gizli parola hesap giriş rakam harf unutmak telefon güvenlik banka
Kolonya: limon el koku bayram misafir ferah alkol dökmek ikram temizlik
Geri sayım: on dokuz sekiz üç iki bir yılbaşı roket sıfır saniye sayı tersten
Konfeti: renkli kağıt parti kutlama atmak patlatmak parça küçük yılbaşı şampiyon
Kızak: kar kaymak noel baba geyik kış çocuk yokuş çeker köpek tahta
Şömine: ateş odun sıcak ev kış baca oturmak romantik yanar ısıtır salon
`;
