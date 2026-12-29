// Bilgi Çarkı soruları: soru | doğru | yanlış | yanlış | yanlış. Kartın ön yüzü ilk üç, arka yüzü son üç başlıktır.
const HAM = [
  { ad: 'Sinema & Dizi', kisa: 'Sinema\n& Dizi', simge: '🎬', renk: '#d93a72', l: `"Titanik" filminde gemi neye çarpar?|Buzdağına|Kayalığa|Başka gemiye|Balinaya
"Hababam Sınıfı"nda İnek Şaban'ı kim oynar?|Kemal Sunal|Şener Şen|Tarık Akan|Halit Akçatepe
"Yüzüklerin Efendisi"nde yüzüğü taşıyan hobbit kimdir?|Frodo|Legolas|Gandalf|Aragorn
Harry Potter'ın okulunun adı nedir?|Hogwarts|Narnia|Gotham|Asgard
"Aslan Kral"daki yavru aslanın adı nedir?|Simba|Mufasa|Timon|Baloo
"Kayıp Balık Nemo"da Nemo ne tür bir balıktır?|Palyaço balığı|Köpek balığı|Japon balığı|Kılıç balığı
Batman'in yaşadığı şehir hangisidir?|Gotham|Metropolis|New York|Springfield
Örümcek Adam'ın gerçek adı nedir?|Peter Parker|Bruce Wayne|Clark Kent|Tony Stark
"Buz Devri"nde meşe palamudunun peşinden koşan sincap kimdir?|Scrat|Sid|Manny|Diego
"Evde Tek Başına"da evde unutulan çocuğun adı nedir?|Kevin|Harry|Marv|Buzz
Sinema ödülü Oscar'lar hangi ülkede verilir?|ABD|Fransa|İngiltere|İtalya
"Selvi Boylum Al Yazmalım"da Asya'yı kim oynar?|Türkan Şoray|Fatma Girik|Hülya Koçyiğit|Filiz Akın
"Karayip Korsanları"nda Jack Sparrow'u kim canlandırır?|Johnny Depp|Brad Pitt|Tom Cruise|Orlando Bloom
Shrek ne renktir?|Yeşil|Mavi|Mor|Turuncu
"Oyuncak Hikâyesi"ndeki kovboyun adı nedir?|Woody|Buzz|Rex|Andy
"Matrix"te gerçeği görmek için hangi renk hap seçilir?|Kırmızı|Mavi|Yeşil|Sarı
"Jurassic Park" filminde hangi hayvanlar yeniden canlandırılır?|Dinozorlar|Mamutlar|Ejderhalar|Kılıç dişli kaplanlar
"G.O.R.A." filminin başrolü ve senaristi kimdir?|Cem Yılmaz|Ata Demirer|Yılmaz Erdoğan|Şahan Gökbakar
"Vizontele" filminde köye ilk kez ne gelir?|Televizyon|Telefon|Tren|Buzdolabı
"Friends" dizisi hangi şehirde geçer?|New York|Londra|Los Angeles|Chicago
"Game of Thrones"ta herkesin peşinde olduğu taht neden yapılmıştır?|Demirden kılıçlardan|Altından|Buzdan|Ejderha kemiğinden
"La Casa de Papel"de soyguncular hangi ressamın maskesini takar?|Salvador Dalí|Pablo Picasso|Van Gogh|Leonardo da Vinci
"Karlar Ülkesi"nde buz gücü olan kraliçe kimdir?|Elsa|Anna|Moana|Bella
"Yıldız Savaşları"nda Luke'un babası kimdir?|Darth Vader|Obi-Wan|Han Solo|Yoda
Charlie Chaplin'in ünlü karakteri nasıl anılır?|Şarlo|Zorro|Tarzan|Pinokyo
"Pinokyo"nun yalan söyleyince neresi uzar?|Burnu|Kulağı|Ayağı|Saçı
"Avatar" (2009) filmindeki Na'vi halkı ne renktir?|Mavi|Yeşil|Kırmızı|Gri
Sherlock Holmes'un yardımcısı kimdir?|Dr. Watson|Robin|Poirot|Moriarty
"Ratatouille"de aşçı olmak isteyen hayvan hangisidir?|Fare|Kedi|Ayı|Tavşan
James Bond'un kod numarası kaçtır?|007|001|700|911
"Süt Kardeşler" filminde evdekileri korkutan nedir?|Gulyabani|Vampir|Mumya|Kurt adam
"Tosun Paşa"da iki aile ne için kavga eder?|Yeşil Vadi|Altın maden|Bir konak|Bir at
"Kuzuların Sessizliği"ndeki ünlü doktor kimdir?|Hannibal Lecter|Dr. House|Dr. Jekyll|Frankenstein
"Forrest Gump"ı kim oynar?|Tom Hanks|Tom Cruise|Jim Carrey|Robin Williams
"Maske" filminde yeşil yüzlü karakteri kim oynar?|Jim Carrey|Adam Sandler|Ben Stiller|Will Smith
"Avrupa Yakası" dizisi hangi semtte geçer?|Nişantaşı|Kadıköy|Balat|Üsküdar
Thor'un silahı nedir?|Çekiç|Kalkan|Ok|Mızrak
Kaptan Amerika en çok ne taşır?|Kalkan|Balta|Yay|Kırbaç
"Çelik Adam" hangi süper kahramandır?|Superman|Batman|Flash|Hulk
"Küçük Deniz Kızı" Ariel'in saçı ne renktir?|Kırmızı|Sarı|Siyah|Mavi` },
  { ad: 'Genel Kültür', kisa: 'Genel\nKültür', simge: '🧠', renk: '#7d4fd6', l: `Gökkuşağında kaç renk sayılır?|7|5|6|9
Satrançta oyuna kaç piyonla başlanır?|8|6|10|16
"Mona Lisa"yı kim yapmıştır?|Leonardo da Vinci|Van Gogh|Picasso|Michelangelo
Bir düzine kaç tanedir?|12|10|6|24
İstiklal Marşı'nın şairi kimdir?|Mehmet Akif Ersoy|Yahya Kemal Beyatlı|Nâzım Hikmet|Orhan Veli
Piyanoda toplam kaç tuş bulunur?|88|66|72|100
Türk alfabesinde kaç harf vardır?|29|28|26|31
"Romeo ve Juliet"i kim yazmıştır?|Shakespeare|Tolstoy|Victor Hugo|Cervantes
Sushi hangi ülkenin yemeğidir?|Japonya|Çin|Kore|Tayland
Pizzanın anavatanı neresidir?|İtalya|Yunanistan|İspanya|ABD
Japonya'nın para birimi nedir?|Yen|Yuan|Won|Dolar
Bir gün kaç saattir?|24|12|20|36
Hangi ay bazen 29 gün çeker?|Şubat|Nisan|Haziran|Kasım
Noel Baba'nın kızağını hangi hayvanlar çeker?|Ren geyikleri|Atlar|Köpekler|Kurtlar
Nasreddin Hoca eşeğine nasıl binmesiyle ünlüdür?|Ters|Ayakta|Yan yatarak|Zıplayarak
Humus hangi baklagilden yapılır?|Nohut|Mercimek|Fasulye|Bezelye
Tavlada toplam kaç pul vardır?|30|24|32|40
Olimpiyat bayrağında kaç halka vardır?|5|4|6|7
"Cin Ali" kitaplarında çocuklar en çok neyi öğrenir?|Okumayı|Yüzmeyi|Yemek yapmayı|Araba kullanmayı
Standart bir iskambil destesinde jokersiz kaç kart vardır?|52|48|54|40
"Sefiller" romanının yazarı kimdir?|Victor Hugo|Balzac|Dostoyevski|Dickens
"Suç ve Ceza"yı kim yazmıştır?|Dostoyevski|Tolstoy|Çehov|Gogol
"İnce Memed"in yazarı kimdir?|Yaşar Kemal|Orhan Pamuk|Sabahattin Ali|Aziz Nesin
"Kürk Mantolu Madonna"nın yazarı kimdir?|Sabahattin Ali|Reşat Nuri Güntekin|Orhan Kemal|Peyami Safa
Nobel Edebiyat Ödülü alan Türk yazar kimdir?|Orhan Pamuk|Yaşar Kemal|Aziz Nesin|Elif Şafak
Kırmızı ile sarı karışınca hangi renk olur?|Turuncu|Mor|Yeşil|Kahverengi
Mavi ile sarı karışınca hangi renk olur?|Yeşil|Mor|Turuncu|Pembe
Kemanın normalde kaç teli vardır?|4|6|5|3
Ayçiçekleri tablolarıyla ünlü ressam kimdir?|Van Gogh|Picasso|Rembrandt|Dalí
Bir asır kaç yıldır?|100|10|50|1000
Dünyada en çok konuşulan ana dil hangisidir?|Çince (Mandarin)|İngilizce|İspanyolca|Fransızca
Baklavanın içine en çok hangisi konur?|Antep fıstığı|Kuru üzüm|Badem ezmesi|Kestane
Tango hangi ülkeyle özdeşleşmiştir?|Arjantin|Meksika|Portekiz|Küba
Facebook'u kim kurmuştur?|Mark Zuckerberg|Bill Gates|Steve Jobs|Elon Musk
Karagöz'ün gölge oyunundaki arkadaşı kimdir?|Hacivat|Keloğlan|Kavuklu|Pişekâr
Bağlama hangi tür çalgıdır?|Telli|Üflemeli|Vurmalı|Tuşlu
"Küçük Prens"in gezegeninde özenle baktığı çiçek hangisidir?|Gül|Papatya|Lale|Karanfil
Bir yılda kaç mevsim vardır?|4|3|6|12
Hangisi bir üflemeli çalgıdır?|Flüt|Gitar|Davul|Keman
Barış simgesi olarak bilinen kuş hangisidir?|Güvercin|Kartal|Karga|Baykuş` },
  { ad: 'Spor', kisa: 'Spor', simge: '⚽', renk: '#ee7d1a', l: `Futbolda bir takım sahaya kaç kişiyle çıkar?|11|10|9|12
Basketbolda bir takımdan sahada kaç kişi olur?|5|6|7|4
Voleybolda bir takımdan sahada kaç kişi olur?|6|5|7|8
Teniste sıfır puana ne denir?|Love|Set|Net|Ace
Basketbolda çizginin gerisinden atılan uzun atış kaç sayıdır?|3|2|1|4
Futbolda bir maç uzatmasız kaç dakikadır?|90|80|60|100
Türkiye 2002 Dünya Kupası'nı kaçıncı bitirdi?|Üçüncü|Birinci|İkinci|Dördüncü
Yaz Olimpiyatları kaç yılda bir yapılır?|4|2|3|5
Galatasaray UEFA Kupası'nı hangi yıl kazandı?|2000|1996|2002|2008
Usain Bolt hangi sporun yıldızıdır?|Atletizm (koşu)|Yüzme|Boks|Tenis
Michael Jordan hangi sporla ünlüdür?|Basketbol|Beyzbol|Golf|Futbol
Muhammed Ali hangi sporun efsanesidir?|Boks|Güreş|Judo|Basketbol
Naim Süleymanoğlu hangi sporda dünya rekorları kırdı?|Halter|Güreş|Koşu|Okçuluk
Futbolda kaleci hariç hangi vücut bölümüyle oynamak yasaktır?|El ve kol|Baş|Göğüs|Diz
Fenerbahçe'nin renkleri nelerdir?|Sarı lacivert|Sarı kırmızı|Siyah beyaz|Bordo mavi
Beşiktaş'ın simgesi hangi kuştur?|Kartal|Kanarya|Şahin|Baykuş
Trabzonspor'un renkleri nelerdir?|Bordo mavi|Sarı kırmızı|Yeşil beyaz|Siyah beyaz
Futbolda kırmızı kart gören oyuncu ne olur?|Oyundan atılır|Uyarılır|10 dakika bekler|Penaltı atar
Bowlingde ilk atışta bütün lobutları devirmeye ne denir?|Strike|Spare|Smaç|Gol
Bowlingde kaç lobut dizilir?|10|9|12|8
Maraton yaklaşık kaç kilometredir?|42|21|10|60
Wimbledon hangi sporun turnuvasıdır?|Tenis|Golf|Kriket|Polo
Lionel Messi hangi ülkenin millî oyuncusudur?|Arjantin|Brezilya|İspanya|Portekiz
Cristiano Ronaldo hangi ülkenin millî oyuncusudur?|Portekiz|Brezilya|İspanya|İtalya
Kırkpınar'da hangi spor yapılır?|Yağlı güreş|Cirit|Okçuluk|At yarışı
Kırkpınar hangi ilde düzenlenir?|Edirne|Bursa|Konya|Antalya
Pelé hangi ülkenin efsane futbolcusudur?|Brezilya|Arjantin|Portekiz|İtalya
2022 Dünya Kupası'nı hangi ülke kazandı?|Arjantin|Fransa|Hırvatistan|Fas
2022 Dünya Kupası nerede oynandı?|Katar|Rusya|Brezilya|Güney Afrika
"Smaç" hangi sporda sık kullanılan bir terimdir?|Voleybol|Yüzme|Güreş|Eskrim
Golfte topu sokmaya çalıştığınız yere ne denir?|Delik|Kale|Pota|File
Formula 1'de ne yarıştırılır?|Otomobil|Motosiklet|Bisiklet|Tekne
Fransa Bisiklet Turu'nda lider hangi renk mayo giyer?|Sarı|Kırmızı|Yeşil|Mavi
Judoda en üst düzey bilinen kuşak rengi hangisidir?|Siyah|Beyaz|Sarı|Yeşil
Buz hokeyinde vurulan diske ne denir?|Pak|Top|Şut|Raket
Yüzmede sırtüstü yapılan stil hangisidir?|Sırtüstü|Kelebek|Serbest|Kurbağalama
Türkiye Kadın Voleybol Millî Takımı'nın lakabı nedir?|Filenin Sultanları|12 Dev Adam|Potanın Perileri|Ay Yıldızlılar
"12 Dev Adam" hangi sporun millî takımıdır?|Basketbol|Futbol|Voleybol|Hentbol
Futbolda penaltı noktası kaleye yaklaşık kaç metredir?|11|9|7|16
Bir oyuncunun aynı maçta 3 gol atmasına ne denir?|Hat-trick|Derbi|Ofsayt|Asist` },
  { ad: 'Tarih', kisa: 'Tarih', simge: '📜', renk: '#a9742a', l: `İstanbul hangi yıl fethedildi?|1453|1071|1299|1517
İstanbul'u fetheden padişah kimdir?|Fatih Sultan Mehmet|Yavuz Sultan Selim|Kanuni Sultan Süleyman|Osman Bey
Türkiye Cumhuriyeti ne zaman ilan edildi?|29 Ekim 1923|23 Nisan 1920|30 Ağustos 1922|19 Mayıs 1919
Malazgirt Savaşı hangi yıl yapıldı?|1071|1453|1176|1243
Osmanlı Beyliği'nin kurucusu kimdir?|Osman Bey|Orhan Bey|Ertuğrul Gazi|Murat Bey
TBMM ne zaman açıldı?|23 Nisan 1920|29 Ekim 1923|19 Mayıs 1919|30 Ağustos 1922
Atatürk Samsun'a hangi gün çıktı?|19 Mayıs 1919|23 Nisan 1920|10 Kasım 1938|30 Ağustos 1922
Atatürk nerede doğdu?|Selanik|Manastır|İstanbul|Ankara
Mısır piramitleri kimler için yapılmıştır?|Firavunlar|Askerler|Tüccarlar|Rahipler
Amerika'ya 1492'de ulaşan denizci kimdir?|Kristof Kolomb|Macellan|Vasco da Gama|Piri Reis
Ünlü dünya haritasını çizen Osmanlı denizcisi kimdir?|Piri Reis|Barbaros Hayrettin|Turgut Reis|Seydi Ali Reis
I. Dünya Savaşı hangi yıl başladı?|1914|1918|1939|1905
II. Dünya Savaşı hangi yıl bitti?|1945|1939|1918|1950
Çanakkale Deniz Zaferi hangi gün kutlanır?|18 Mart|30 Ağustos|29 Ekim|19 Mayıs
Berlin Duvarı hangi yıl yıkıldı?|1989|1961|1975|1999
Ay'a ilk ayak basan insan kimdir?|Neil Armstrong|Yuri Gagarin|Buzz Aldrin|Laika
Ay'a ilk insan hangi yıl indi?|1969|1959|1979|1989
Uzaya çıkan ilk insan kimdir?|Yuri Gagarin|Neil Armstrong|John Glenn|Valentina Tereşkova
Sultanahmet Camii hangi padişah zamanında yapıldı?|I. Ahmet|Fatih|II. Abdülhamit|IV. Murat
Süleymaniye Camii'nin mimarı kimdir?|Mimar Sinan|Mimar Kemaleddin|Sedefkâr Mehmet Ağa|Vedat Tek
Truva Savaşı'nda şehre ne ile girildiği anlatılır?|Tahta at|Tünel|Balon|Merdiven
Truva antik kenti hangi ilimizdedir?|Çanakkale|İzmir|Muğla|Aydın
Efes Antik Kenti hangi ilimizdedir?|İzmir|Antalya|Denizli|Mersin
Hititlerin başkenti neresiydi?|Hattuşa|Truva|Efes|Sardes
Lidyalılar en çok neyi bulmalarıyla bilinir?|Parayı|Tekerleği|Yazıyı|Pusulayı
Yazıyı ilk kullananlar kimlerdir?|Sümerler|Romalılar|Hititler|Persler
Fransız İhtilali hangi yıl başladı?|1789|1492|1914|1689
Titanik hangi yıl battı?|1912|1905|1923|1945
Kadınlara milletvekili seçme ve seçilme hakkı Türkiye'de hangi yıl verildi?|1934|1923|1950|1946
Harf Devrimi hangi yıl yapıldı?|1928|1923|1934|1938
Soyadı Kanunu hangi yıl çıktı?|1934|1924|1928|1945
Kanuni Sultan Süleyman'ın ünlü eşi kimdir?|Hürrem Sultan|Kösem Sultan|Mihrimah Sultan|Safiye Sultan
Roma'yı yaktığı söylenen imparator kimdir?|Neron|Sezar|Augustus|Traianus
Çin Seddi en çok ne amaçla yapıldı?|Savunma|Su taşıma|Tarım|Tören
Galata Kulesi'nden kanatla uçtuğu anlatılan kişi kimdir?|Hezarfen Ahmet Çelebi|Evliya Çelebi|Lagari Hasan Çelebi|Kâtip Çelebi
Ünlü "Seyahatname" kimin eseridir?|Evliya Çelebi|Kâtip Çelebi|Piri Reis|Mevlana
Atatürk'ün annesinin adı nedir?|Zübeyde|Makbule|Latife|Fatma
Kurtuluş Savaşı'nın son büyük zaferi hangi bayramla kutlanır?|30 Ağustos|19 Mayıs|23 Nisan|29 Ekim
Napolyon hangi ülkenin imparatoruydu?|Fransa|İtalya|İspanya|Avusturya
Dünyanın ilk uçağını uçuran kardeşler kimlerdir?|Wright kardeşler|Grimm kardeşler|Lumière kardeşler|Marx kardeşler` },
  { ad: 'Coğrafya', kisa: 'Coğrafya', simge: '🌍', renk: '#1f8fd6', l: `Türkiye'nin başkenti neresidir?|Ankara|İstanbul|İzmir|Bursa
Türkiye'nin en yüksek dağı hangisidir?|Ağrı Dağı|Erciyes|Uludağ|Kaçkar
Türkiye'nin en büyük gölü hangisidir?|Van Gölü|Tuz Gölü|Beyşehir Gölü|İznik Gölü
Türkiye'nin kaç ili vardır?|81|79|67|80
Dünyanın en yüksek dağı hangisidir?|Everest|K2|Ağrı|Mont Blanc
Dünyanın en büyük okyanusu hangisidir?|Büyük Okyanus|Atlas Okyanusu|Hint Okyanusu|Arktik Okyanusu
Fransa'nın başkenti neresidir?|Paris|Lyon|Marsilya|Nice
Avustralya'nın başkenti neresidir?|Canberra|Sidney|Melbourne|Perth
Kapadokya'nın ünlü oluşumları nelerdir?|Peribacaları|Şelaleler|Buzullar|Mercanlar
Pamukkale hangi ilimizdedir?|Denizli|Aydın|Afyonkarahisar|Muğla
Eyfel Kulesi hangi şehirdedir?|Paris|Londra|Roma|Brüksel
Pisa Kulesi hangi ülkededir?|İtalya|İspanya|Fransa|Yunanistan
İstanbul Boğazı hangi iki denizi bağlar?|Karadeniz ve Marmara|Ege ve Marmara|Akdeniz ve Ege|Karadeniz ve Ege
Sümela Manastırı hangi ilimizdedir?|Trabzon|Rize|Artvin|Ordu
Nemrut Dağı heykelleri hangi ilimizdedir?|Adıyaman|Malatya|Şanlıurfa|Mardin
En çok çay hangi ilimizle özdeşleşmiştir?|Rize|Konya|Edirne|Muğla
Fındığıyla ünlü ilimiz hangisidir?|Giresun|Kayseri|Burdur|Sivas
Kayısısıyla ünlü ilimiz hangisidir?|Malatya|Rize|Zonguldak|Edirne
Dünyanın en büyük sıcak çölü hangisidir?|Sahra|Gobi|Kalahari|Atacama
Piramitler hangi ülkededir?|Mısır|Fas|Suudi Arabistan|İran
Çizmeye benzeyen ülke hangisidir?|İtalya|Portekiz|Norveç|Yunanistan
Brezilya'da hangi dil konuşulur?|Portekizce|İspanyolca|Fransızca|İngilizce
Dünyanın yüz ölçümü en büyük ülkesi hangisidir?|Rusya|Çin|Kanada|ABD
Amazon Ormanları en çok hangi ülkededir?|Brezilya|Peru|Meksika|Arjantin
Hangi il hem Asya'da hem Avrupa'da topraklara sahiptir?|İstanbul|Ankara|İzmir|Bursa
Türkiye'nin en uzun nehri hangisidir?|Kızılırmak|Sakarya|Seyhan|Gediz
Uludağ hangi ilimizdedir?|Bursa|Kayseri|Erzurum|Bolu
Erciyes Dağı hangi ilimizdedir?|Kayseri|Konya|Niğde|Sivas
Tuz Gölü hangi bölgemizdedir?|İç Anadolu|Ege|Karadeniz|Akdeniz
Penguenler doğada en çok nerede yaşar?|Antarktika|Kuzey Kutbu|Grönland|Sibirya
Mısır'dan geçip Akdeniz'e dökülen nehir hangisidir?|Nil|Amazon|Tuna|Fırat
Japonya'nın başkenti neresidir?|Tokyo|Osaka|Seul|Pekin
Almanya'nın başkenti neresidir?|Berlin|Münih|Hamburg|Köln
Yunanistan'ın başkenti neresidir?|Atina|Selanik|Rodos|Girit
İspanya'nın başkenti neresidir?|Madrid|Barselona|Sevilla|Valencia
Kanguru hangi ülkenin simgesidir?|Avustralya|Güney Afrika|Hindistan|Kanada
Bayrağında akçaağaç yaprağı olan ülke hangisidir?|Kanada|Lübnan|İsviçre|Finlandiya
Türkiye'nin kaç coğrafi bölgesi vardır?|7|6|5|8
Balıklı Göl hangi ilimizdedir?|Şanlıurfa|Van|Gaziantep|Diyarbakır
Özgürlük Heykeli hangi şehirdedir?|New York|Washington|Los Angeles|Boston` },
  { ad: 'Bilim & Doğa', kisa: 'Bilim\n& Doğa', simge: '🔬', renk: '#259b5c', l: `Suyun kimyasal formülü nedir?|H2O|CO2|O2|NaCl
Güneş'e en yakın gezegen hangisidir?|Merkür|Venüs|Mars|Dünya
"Kızıl Gezegen" hangisidir?|Mars|Jüpiter|Venüs|Satürn
Güneş Sistemi'nin en büyük gezegeni hangisidir?|Jüpiter|Satürn|Dünya|Neptün
Halkalarıyla ünlü gezegen hangisidir?|Satürn|Mars|Merkür|Venüs
Yer çekimiyle ilgili elma hikâyesi hangi bilim insanına aittir?|Newton|Einstein|Galileo|Edison
Dünyanın en büyük hayvanı hangisidir?|Mavi balina|Fil|Köpek balığı|Zürafa
Karada en hızlı koşan hayvan hangisidir?|Çita|Aslan|At|Tazı
En uzun boylu hayvan hangisidir?|Zürafa|Fil|Deve|Devekuşu
Örümceğin kaç bacağı vardır?|8|6|10|12
Böceklerin kaç bacağı vardır?|6|8|4|10
Arılar ne üretir?|Bal|İpek|Süt|İnci
İpeği hangi canlı üretir?|İpek böceği|Örümcek|Arı|Karınca
Su kaç derecede kaynar (deniz seviyesinde)?|100|90|80|120
Su kaç derecede donar?|0|10|4|32
İnsan vücudunda kanı pompalayan organ hangisidir?|Kalp|Akciğer|Karaciğer|Böbrek
Yetişkin insanda genellikle kaç diş bulunur?|32|28|30|36
İnsan vücudunun en büyük organı hangisidir?|Deri|Karaciğer|Beyin|Akciğer
Bitkiler besin üretirken havadan ne alır?|Karbondioksit|Azot|Helyum|Hidrojen
Uçan balonlara genellikle hangi gaz konur?|Helyum|Oksijen|Azot|Karbondioksit
Uçabilen tek memeli hangisidir?|Yarasa|Sincap|Penguen|Baykuş
Hangi kuş uçamaz?|Devekuşu|Serçe|Kartal|Leylek
Ahtapotun kaç kolu vardır?|8|6|10|5
Yunus hangi canlı grubundandır?|Memeli|Balık|Sürüngen|Kuş
Kurbağanın yavrusuna ne denir?|İribaş|Tırtıl|Civciv|Kuzu
Tırtıl büyüyünce neye dönüşür?|Kelebeğe|Kurbağaya|Örümceğe|Solucana
Altının simgesi nedir?|Au|Ag|Fe|Al
Ampulle özdeşleşen mucit kimdir?|Thomas Edison|Isaac Newton|Marie Curie|Darwin
Telefonun mucidi olarak bilinen kişi kimdir?|Graham Bell|Edison|Tesla|Marconi
İzafiyet teorisi kime aittir?|Albert Einstein|Isaac Newton|Stephen Hawking|Galileo
Dünya'nın uydusu hangisidir?|Ay|Güneş|Mars|Titan
Dünya, Güneş çevresini ne kadar sürede dolanır?|1 yılda|1 günde|1 ayda|10 yılda
Yaprağa yeşil rengini veren nedir?|Klorofil|Melanin|Hemoglobin|Kafein
Depremin büyüklüğünü ölçen alet hangisidir?|Sismograf|Barometre|Termometre|Pusula
Ses en hızlı hangisinde yayılır?|Çelikte|Havada|Suda|Boşlukta
Mıknatıs hangisini çeker?|Demir|Tahta|Cam|Plastik
Kaplumbağanın sırtındaki sert yapıya ne denir?|Kabuk|Zırh|Pul|Boynuz
Rengini değiştirmesiyle ünlü sürüngen hangisidir?|Bukalemun|Timsah|Kaplumbağa|Yılan
C vitamini en çok hangisinde bulunur?|Portakal|Pirinç|Ekmek|Yumurta
Pandalar en çok ne yer?|Bambu|Balık|Bal|Havuç` },
];
export const BASLIKLAR = HAM.map(({ ad, kisa, simge, renk }) => ({ ad, kisa, simge, renk }));
export const SORULAR = HAM.map((h) => h.l.split('\n').map((s) => { const [soru, ...sik] = s.split('|'); return { soru, sik }; }));
