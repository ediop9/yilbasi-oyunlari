// Ben Kimim botunun bilgisi (1): hayvanlar ve meslekler.
// Özellik: "#kimlik|soru|kalıplar"; altında + evet, ~ kısmen, ? bilinmez, - hayır. Yazılmayan kart hayırdır.
// "*" yazılmayanların hepsi, "@kimlik" o özelliğin evetleri, "!Kart" listeden çıkar. Kalıpta "/" ya da, boşluk ve, "=" tam kelime.
// ">" satırları: Hızlı Anlat ipuçları (Kart: ipucu / ipucu). "." satırı: o modda anlam taşımayan kelimeler.

export const HAYVANLAR = `
. hayvan hayvanım canlı canlıyım tür cins
#kus|Kuş muyum?|=kuş/=kuşum/kuşlar/kuşgil/kanatlı hayvan
+ Penguen, Tavuk, Ördek, Güvercin, Martı, Baykuş, Papağan, Horoz, Leylek, Kartal, Karga, Kuğu, Flamingo, Tavus kuşu, Pelikan, Deve kuşu
#bocek|Böcek miyim?|böce/haşere
+ Kelebek, Arı, Sinek, Karınca, Uğur böceği, Ateş böceği
~ Örümcek, Akrep
#memeli|Memeli miyim?|memeli/doğurur/doğurarak/doğum yap/yavrumu emzir/yavrularımı emzir
+ Kedi, Köpek, Aslan, Fil, Zürafa, Maymun, Tavşan, İnek, At, Koyun, Ayı, Balina, Kaplan, Fare, Kuzu, Kirpi, Deve, Zebra, Kanguru, Sincap, Tilki, Kurt, Yunus, Eşek, Keçi, Koala, Panda, Leopar, Çita, Geyik, Hamster, Fok, Gergedan, Su aygırı, Kunduz, Yarasa, Vaşak, Lama, Rakun, Orangutan, Tembel hayvan, Karıncayiyen, Porsuk, Bizon, Ornitorenk
#surungen|Sürüngen miyim?|sürüng
+ Kaplumbağa, Yılan, Timsah, Bukalemun, Kertenkele
#balik|Balık mıyım?|=balık/=balığım/balıkgil
+ Köpek balığı, Deniz atı
#kedigil|Kedigillerden miyim?|kedigil/kedi aile/kedi tür/kedi familya/büyük kedi
+ Kedi, Aslan, Kaplan, Leopar, Çita, Vaşak
#kopekgil|Köpekgillerden miyim?|köpekgil/köpek aile/köpek familya
+ Köpek, Tilki, Kurt
#ucar|Uçabilir miyim?|uçabil/uçar/uçuyor/uçan/=uçma
+ @kus, !Penguen, !Tavuk, !Horoz, !Deve kuşu, !Tavus kuşu, Kelebek, Arı, Sinek, Uğur böceği, Ateş böceği, Yarasa
~ Tavuk, Horoz, Tavus kuşu, Karınca
#kanat|Kanatlarım var mı?|kanat/kanad
+ @kus, Kelebek, Arı, Sinek, Uğur böceği, Ateş böceği, Yarasa
~ Karınca
#gaga|Gagam var mı?|gaga
+ @kus
~ Ornitorenk, Ahtapot, Kaplumbağa, Mürekkep balığı
#yuzer|Yüzebilir miyim?|yüzebil/yüzer/yüzüyor/yüzme
+ Penguen, Köpek, Kaplumbağa, Kurbağa, Ördek, Balina, Fil, Ayı, Kaplan, Ahtapot, Timsah, Yunus, Köpek balığı, Kuğu, Fok, Deniz atı, Kunduz, Denizanası, Pelikan, Martı, Mürekkep balığı, Ornitorenk, Geyik
~ Su aygırı, Yengeç, Istakoz, Yılan, Kedi, At, İnek, Zebra, Deve, Aslan, Fare, Kurt
- Tavuk, Horoz, Kelebek, Arı, Sinek, Karınca, Uğur böceği, Ateş böceği, Güvercin, Baykuş, Papağan, Karga, Akrep, Örümcek, Salyangoz, Tavus kuşu, Solucan
? *
#suda|Suda yaşar mıyım?|suda/su altı/sualtı/su hayvan/suyun iç/suyun alt
+ Balina, Ahtapot, Yunus, Köpek balığı, Yengeç, Istakoz, Deniz atı, Denizanası, Mürekkep balığı
~ Penguen, Kaplumbağa, Kurbağa, Ördek, Timsah, Kuğu, Fok, Su aygırı, Kunduz, Ornitorenk, Flamingo, Pelikan, Martı
#denizde|Denizde yaşar mıyım?|=deniz/denizde/denizler/okyanus
+ @suda
~ Penguen, Kaplumbağa, Fok, Martı, Pelikan, Timsah, Yılan
#karada|Karada yaşar mıyım?|karada/kara hayvan
+ *
- @suda, !Yengeç
~ Penguen, Kaplumbağa, Kurbağa, Ördek, Timsah, Kuğu, Fok, Su aygırı, Kunduz, Ornitorenk, Flamingo, Pelikan, Martı, Yengeç
#evde|Evde beslenir miyim?|=evde/ev hayvan/evimde/evlerde
+ Kedi, Köpek, Tavşan, Hamster, Papağan
~ Kaplumbağa, Fare, Güvercin, Bukalemun, Yılan, Kertenkele, Örümcek, Kirpi, Maymun, Deniz atı, Sinek, Karınca, Salyangoz
#evcil|Evcil miyim?|evcil
+ Kedi, Köpek, Tavşan, Hamster, İnek, At, Tavuk, Koyun, Ördek, Kuzu, Eşek, Keçi, Horoz, Lama, Deve
~ Papağan, Güvercin, Arı, Kaplumbağa, Fare, Fil, Tavus kuşu, Deve kuşu, Kuğu, Geyik, Kirpi, Bukalemun, Yılan, Kertenkele, Örümcek
#ciftlik|Çiftlikte yaşar mıyım?|çiftli/köyde/ahır/kümes
+ İnek, At, Tavuk, Koyun, Ördek, Kuzu, Eşek, Keçi, Horoz
~ Köpek, Kedi, Tavşan, Arı, Deve, Güvercin, Lama, Fare, Tavus kuşu, Deve kuşu, Sinek, Karga
#vahsi|Vahşi bir hayvan mıyım?|vahşi/yabani/yırtıcı
+ Aslan, Ayı, Kaplan, Timsah, Kurt, Köpek balığı, Leopar, Çita, Vaşak
~ Fil, Zürafa, Tilki, Gergedan, Su aygırı, Zebra, Bizon, Kartal, Baykuş, Yılan, Orangutan, Maymun, Geyik, Kanguru, Rakun, Porsuk, Akrep, Panda, Deve kuşu, Fok, Balina
- @evcil
? *
#tehlikeli|İnsanlar için tehlikeli miyim?|tehlike/korkutucu/insana saldır/insanlara saldır/öldürebil
+ Aslan, Kaplan, Ayı, Yılan, Timsah, Kurt, Köpek balığı, Leopar, Akrep, Su aygırı, Gergedan
~ Fil, Köpek, Arı, Örümcek, Maymun, Çita, Denizanası, Vaşak, Bizon, Orangutan, Deve kuşu, At, İnek, Deve, Geyik, Kanguru, Zebra, Zürafa, Sinek, Ahtapot, Ornitorenk, Balina, Kartal, Fare, Kuğu, Panda, Tilki, Rakun, Fok, Yarasa, Karınca, Porsuk, Karıncayiyen, Eşek, Keçi, Kedi
#zehirli|Zehirli miyim?|zehir
+ Akrep
~ Yılan, Örümcek, Arı, Denizanası, Ahtapot, Kurbağa, Ornitorenk, Mürekkep balığı, Karınca, Kertenkele, Kelebek, Uğur böceği, Ateş böceği, Salyangoz
#sokar|İnsanı sokar mıyım?|=sokar/=sokabilir/=iğnem/=iğneli
+ Arı, Akrep
~ Karınca, Denizanası, Sinek, Yılan
#etcil|Et yer miyim?|=et ye/=etle/etçil/etobur/avcı/avlan/avlar
+ Kedi, Köpek, Aslan, Penguen, Yılan, Balina, Kaplan, Örümcek, Martı, Timsah, Baykuş, Tilki, Kurt, Yunus, Köpek balığı, Leylek, Leopar, Çita, Akrep, Kartal, Fok, Vaşak, Pelikan, Ahtapot, Mürekkep balığı, Denizanası
~ Kurbağa, Yarasa, Ayı, Kirpi, Karga, Rakun, Porsuk, Tavuk, Horoz, Ördek, Fare, Maymun, Kaplumbağa, Yengeç, Istakoz, Karınca, Sinek, Bukalemun, Uğur böceği, Ateş böceği, Deniz atı, Karıncayiyen, Ornitorenk, Kertenkele, Flamingo, Hamster, Sincap, Deve kuşu, Tavus kuşu, Orangutan, Salyangoz
#otcul|Otçul muyum?|otçul/otobur/=ot ye/=otla/=otlar/bitki ye/bitkiyle/yaprak ye
+ Fil, Zürafa, Tavşan, İnek, At, Koyun, Kuzu, Deve, Zebra, Kanguru, Eşek, Keçi, Koala, Panda, Geyik, Gergedan, Su aygırı, Kunduz, Lama, Bizon, Tembel hayvan
~ Maymun, Ayı, Kaplumbağa, Fare, Ördek, Tavuk, Horoz, Güvercin, Papağan, Sincap, Hamster, Kirpi, Karga, Orangutan, Kuğu, Deve kuşu, Tavus kuşu, Salyangoz, Rakun, Porsuk, Karınca, Flamingo, Yarasa, Kelebek, Arı, Sinek, Yengeç, Solucan, Kertenkele, Istakoz, Tilki, Bukalemun
#dortayak|Dört ayaklı mıyım?|dört ayak/dört ayağ/dört bacak/dört bacağ/=4 ayak/=4 ayağ/=4 bacak/=4 bacağ
+ @memeli, !Maymun, !Balina, !Yunus, !Fok, !Yarasa, !Kanguru, !Orangutan, Kaplumbağa, Kurbağa, Timsah, Bukalemun, Kertenkele
~ Maymun, Orangutan, Kanguru, Yarasa
#ikiayak|İki ayaklı mıyım?|iki ayak/iki ayağ/iki bacak/iki bacağ/=2 ayak/=2 ayağ/=2 bacak/=2 bacağ
+ @kus
~ Kanguru, Maymun, Orangutan, Yarasa, Ayı
#cokayak|Dörtten fazla ayağım mı var?|dörtten fazla/dörtten çok/4ten fazla/altı ayak/altı bacak/altı bacağ/altı ayağ/=6 bacak/=6 bacağ/=6 ayak
+ @bocek, Örümcek, Akrep, Yengeç, Istakoz
~ Ahtapot, Mürekkep balığı
#sekizayak|Sekiz bacağım mı var?|sekiz bacak/sekiz bacağ/sekiz ayak/sekiz ayağ/sekiz kol/=8 bacak/=8 bacağ/=8 ayak/=8 kol
+ Örümcek, Akrep
~ Yengeç, Istakoz, Mürekkep balığı, Ahtapot
#ayak|Ayaklarım var mı?|ayak/ayağ/bacak/bacağ/yürü
+ *
- Yılan, Balina, Yunus, Köpek balığı, Deniz atı, Solucan, Denizanası
~ Salyangoz, Fok, Ahtapot, Mürekkep balığı
#kuyruk|Kuyruğum var mı?|kuyru
+ *
- Kurbağa, Kelebek, Arı, Sinek, Örümcek, Karınca, Uğur böceği, Ateş böceği, Salyangoz, Ahtapot, Solucan, Denizanası, Orangutan, Mürekkep balığı, Yengeç
~ Koala, Hamster, Ayı, Tembel hayvan, Istakoz, Yarasa, Kirpi, Panda
#boynuz|Boynuzum var mı?|boynuz
+ İnek, Keçi, Geyik, Gergedan, Bizon
~ Zürafa, Koyun, Salyangoz
#tuy|Tüylü müyüm?|tüylü/tüylerim/tüyüm
+ @memeli, @kus, !Balina, !Yunus, !Fil, !Gergedan, !Su aygırı, !Fok, !Kirpi
~ Fil, Fok, Kirpi, Arı, Kelebek, Örümcek, Gergedan, Su aygırı
#kurk|Kürküm var mı?|kürk
+ Kedi, Köpek, Aslan, Maymun, Tavşan, Ayı, Kaplan, Fare, Kanguru, Sincap, Tilki, Kurt, Koala, Panda, Leopar, Çita, Hamster, Kunduz, Vaşak, Rakun, Orangutan, Tembel hayvan, Karıncayiyen, Porsuk, Bizon, Ornitorenk
~ At, İnek, Koyun, Kuzu, Zürafa, Zebra, Kirpi, Eşek, Deve, Lama, Yarasa, Keçi, Geyik, Fok
#yun|Yünüm var mı?|=yünüm/=yünlü/=yün
+ Koyun, Kuzu, Lama
~ Keçi, Deve, Tavşan
#yele|Yelem var mı?|=yelem/=yeleli
+ Aslan, At
~ Zebra, Eşek, Zürafa, Bizon
#boyun|Uzun bir boynum var mı?|uzun boyun/uzun boynu/boynum uzun
+ Zürafa, Deve kuşu, Kuğu, Flamingo, Leylek, Deve, Lama
~ At, Pelikan, Tavus kuşu
#kulak|Uzun kulaklarım var mı?|uzun kulak/büyük kulak/kulaklarım uzun/kulaklarım büyük/kulaklarım kocaman
+ Tavşan, Fil, Eşek
~ Yarasa, Koala, Kanguru, Fare, At, Tilki, Keçi, Lama, Vaşak, Geyik, İnek, Çita, Koyun
#yumurta|Yumurtlar mıyım?|yumurtla/yumurta
+ @kus, !Horoz, @surungen, @bocek, Kurbağa, Örümcek, Ahtapot, Salyangoz, Yengeç, Istakoz, Mürekkep balığı, Ornitorenk, Solucan
~ Köpek balığı, Deniz atı, Denizanası
#sut|Süt verir miyim?|=süt/sütüm/sağıl
+ İnek, Keçi, Koyun, Deve
~ @memeli
#yenir|Etim yenir mi?|etim ye/etimi ye/yenir/yenen/yeniyor/yenilir/yenebil/eti ye/insanlar beni ye/sofra
+ Tavuk, İnek, Koyun, Kuzu, Ördek, Keçi
~ Horoz, Deve, Tavşan, Ahtapot, Yengeç, Istakoz, Geyik, Kurbağa, Salyangoz, Köpek balığı, Mürekkep balığı, Deve kuşu, Güvercin, Bizon, Timsah, At, Kanguru, Yılan, Balina, Kaplumbağa, Lama, Eşek, Denizanası, Karınca, Akrep, Fok, Ayı
#binilir|Üstüme binilir mi?|binil/=binebil/binici/yük taşı
+ At, Eşek, Deve
~ Fil, Lama, Deve kuşu, İnek
#cizgili|Çizgili miyim?|çizgil/çizgim/çizgiler
+ Kaplan, Zebra, Arı
~ Kedi, Sincap, Rakun, Porsuk, Yılan, Hamster
#benekli|Benekli miyim?|benek/puantiye
+ Leopar, Çita, Uğur böceği, Zürafa
~ Köpek, İnek, Geyik, Vaşak, Kedi, Kurbağa, Tavuk, Kertenkele, Kelebek, Yılan, Baykuş, Fok, Bukalemun, At
#siyahbeyaz|Siyah beyaz mıyım?|siyah beyaz
+ Zebra, Panda, Penguen
~ İnek, Leylek, Kedi, Köpek, Porsuk, Tavşan, Keçi, At, Martı
#orman|Ormanda yaşar mıyım?|orman
+ Ayı, Geyik, Kurt, Tilki, Sincap, Baykuş, Maymun, Koala, Panda, Kaplan, Vaşak, Orangutan, Tembel hayvan, Porsuk, Rakun, Papağan
~ Fil, Leopar, Yılan, Kelebek, Karınca, Örümcek, Kurbağa, Kaplumbağa, Yarasa, Bukalemun, Karıncayiyen, Karga, Kertenkele, Arı, Kartal, Ateş böceği, Uğur böceği, Tavşan, Salyangoz, Solucan, Akrep, Fare, Sinek, Kunduz, Tavus kuşu, Bizon, Kirpi, Güvercin
#afrika|Afrika'da yaşar mıyım?|afrika/savan
+ Aslan, Fil, Zürafa, Zebra, Çita, Gergedan, Su aygırı, Deve kuşu, Timsah, Leopar, Deve, Maymun
- Kanguru, Koala, Panda, Kaplan, Ornitorenk, Lama, Bizon, Rakun, Orangutan, Tembel hayvan, Karıncayiyen, Kunduz, Ayı
~ Penguen, Flamingo, Bukalemun, Leylek
? *
#avustralya|Avustralya'ya mı özgüyüm?|avustralya
+ Kanguru, Koala, Ornitorenk
? Penguen, Timsah, Papağan, Deve, Yılan, Örümcek, Pelikan, Kuğu, Balina, Fok, Yarasa, Kaplumbağa, Kertenkele
#turkiye|Türkiye'de yaşar mıyım?|türkiye/ülkemiz/bizim ülke
+ *
- Aslan, Fil, Zürafa, Penguen, Maymun, Kaplan, Zebra, Kanguru, Timsah, Koala, Panda, Çita, Gergedan, Su aygırı, Lama, Rakun, Orangutan, Tembel hayvan, Karıncayiyen, Bizon, Ornitorenk
~ Papağan, Leopar, Balina, Hamster, Deve kuşu, Tavus kuşu, Kunduz, Deve
#kutup|Kutuplarda yaşar mıyım?|kutup/kutb/buzul/buzda/soğuk yer/soğukta/soğuk iklim
+ Penguen, Fok
~ Ayı, Balina, Geyik, Martı, Kurt, Tilki, Baykuş, Tavşan
#col|Çölde yaşar mıyım?|=çöl/çölde/çöller
+ Deve, Akrep
~ Yılan, Kertenkele, Tilki, Fare, Kaplumbağa, Deve kuşu, Aslan, Kedi, Çita, Örümcek
#hizli|Hızlı mıyım?|=hızlı/=hızlıyım/koşabil/=koşar
+ At, Tavşan, Çita, Aslan, Kaplan, Leopar, Köpek, Zebra, Geyik, Kartal, Deve kuşu, Kanguru, Yunus, Kurt, Tilki, Köpek balığı, Vaşak, Kedi
- Kaplumbağa, Salyangoz, Koala, Tembel hayvan, Solucan, Denizanası, Panda, Penguen, Deniz atı, Uğur böceği, Kirpi, Bukalemun
~ *
#yavas|Yavaş mıyım?|=yavaş
+ Kaplumbağa, Salyangoz, Koala, Tembel hayvan, Solucan, Denizanası, Deniz atı, Bukalemun
- @hizli
~ *
#gececi|Geceleri mi ortaya çıkarım?|gece
+ Baykuş, Yarasa, Ateş böceği, Kirpi, Hamster, Rakun, Porsuk, Fare, Akrep
- Tavuk, Horoz, İnek, Koyun, Kuzu, Keçi, At, Eşek, Kelebek, Arı, Kartal, Güvercin, Martı, Karga, Leylek, Papağan, Maymun, Sincap, Zürafa, Penguen, Uğur böceği, Çita, Orangutan, Köpek, Deve kuşu, Tavus kuşu
~ *
#kisuykusu|Kış uykusuna yatar mıyım?|kış uyku/=kışın uyu
+ Ayı, Kirpi
~ Kaplumbağa, Yılan, Kurbağa, Sincap, Hamster, Yarasa, Salyangoz, Porsuk, Kertenkele, Rakun, Uğur böceği, Arı, Karınca, Akrep, Kelebek
#ziplar|Zıplayarak mı gezerim?|zıpla/sıçra
+ Kanguru, Tavşan, Kurbağa
- Fil, Kaplumbağa, Yılan, Salyangoz, Solucan, Gergedan, Su aygırı, Tembel hayvan, Denizanası, Ahtapot, Yengeç, Deniz atı, Tavuk, Horoz, Deve, İnek, Zürafa, Akrep, Timsah
~ *
#agac|Ağaca tırmanır mıyım?|ağaç/ağac/tırman
+ Maymun, Sincap, Koala, Orangutan, Tembel hayvan, Leopar, Kedi, Panda, Bukalemun
~ Ayı, Yılan, Kertenkele, Rakun, Vaşak, Karınca, Salyangoz, Örümcek, Baykuş, Papağan, Karga, Kartal, Kurbağa, Arı, Leylek, Güvercin, Karıncayiyen, Tavuk, Yarasa, Uğur böceği, Kelebek, Aslan, Fare, Ateş böceği, Sinek, Keçi, Tavus kuşu
#kabuk|Kabuğum var mı?|kabuk/kabuğ/evimi sırtım
+ Kaplumbağa, Salyangoz, Yengeç, Istakoz
~ Uğur böceği, Akrep, Mürekkep balığı
#kese|Kesem var mı?|=kesem/=keseli
+ Kanguru, Koala
~ Pelikan, Deniz atı
#diken|Dikenli miyim?|diken
+ Kirpi
#hortum|Hortumum var mı?|hortum
+ Fil
~ Kelebek, Sinek
#bal|Bal yapar mıyım?|=bal/balım
+ Arı
#konusur|Konuşmayı taklit eder miyim?|konuş/taklit
+ Papağan
~ Karga
#siyah|Siyah mıyım?|siyah/kapkara
+ Karga
~ Kedi, Köpek, Penguen, Panda, Zebra, İnek, Karınca, At, Yarasa, Örümcek, Akrep, Sinek, Ayı, Koyun, Keçi, Leylek, Porsuk, Tavuk, Yılan, Kuğu, Leopar, Balina, Arı, Uğur böceği, Horoz, Tavşan, Güvercin, Deve kuşu, Fok, Kelebek, Kurt, Ördek, Fare, Orangutan, Karıncayiyen, Kaplan, Maymun, Ateş böceği, Sincap, Bukalemun, Eşek, Kuzu, Kertenkele, Kartal
#beyaz|Beyaz mıyım?|beyaz/bembeyaz
+ Kuğu, Koyun, Kuzu
~ Penguen, Panda, Zebra, Leylek, Tavşan, İnek, Kedi, Köpek, At, Tavuk, Güvercin, Martı, Keçi, Ördek, Fare, Pelikan, Lama, Ayı, Baykuş, Kelebek, Fok, Kurt, Tilki, Kartal, Papağan, Hamster, Tavus kuşu, Denizanası, Horoz, Geyik, Eşek, Porsuk, Yunus, Aslan, Kaplan
#gri|Gri miyim?|=gri/=griyim
+ Fil, Gergedan, Yunus, Koala
~ Fare, Güvercin, Kurt, Eşek, Kedi, Köpek balığı, Tavşan, Sincap, Karga, Su aygırı, Rakun, Baykuş, Balina, Fok, Köpek, Kirpi, Porsuk, Deve kuşu, Martı, Papağan, At, Kertenkele, Maymun, Yılan, Örümcek, Hamster, Karıncayiyen, Tembel hayvan, Timsah, Kuzu, Koyun, Keçi, Leylek, Kanguru
#yesil|Yeşil miyim?|yeşil/yemyeşil
+ Kurbağa, Timsah
~ Papağan, Kaplumbağa, Bukalemun, Kertenkele, Yılan, Tavus kuşu, Ördek, Sinek, Kelebek
#sari|Sarı mıyım?|=sarı/=sarıyım/sapsarı
+ Aslan
~ Zürafa, Arı, Çita, Leopar, Köpek, Kelebek, Papağan, Yılan, Ördek, Deve, Kedi, Tavuk, Hamster, Akrep, Kurbağa, Deniz atı, Kertenkele, Bukalemun, Maymun, Örümcek, Salyangoz, At, Ateş böceği, Kanguru, Güvercin
#kirmizi|Kırmızı mıyım?|kırmızı/kıpkırmızı/kızıl
+ Uğur böceği
~ Horoz, Papağan, Yengeç, Istakoz, Karınca, Kelebek, Flamingo, Tilki, Orangutan, Yılan, Sincap, Kurbağa, Bukalemun, Panda, Ahtapot, Solucan, Kanguru, Kertenkele
#pembe|Pembe miyim?|pembe
+ Flamingo
~ Solucan, Papağan, Kelebek, Denizanası, Ahtapot, Pelikan, Su aygırı
#turuncu|Turuncu muyum?|turuncu
+ Kaplan, Tilki, Orangutan
~ Kedi, Kelebek, Yengeç, Papağan, Aslan, Köpek, Hamster, Uğur böceği, Istakoz, Flamingo, Deniz atı, Sincap, Horoz, Tavuk, Bukalemun
#kahverengi|Kahverengi miyim?|kahverengi
+ Ayı, Geyik, Kunduz, Bizon
- Penguen, Zebra, Flamingo, Fil, Karga, Kuğu, Martı, Uğur böceği, Köpek balığı, Yunus, Pelikan, Papağan, Leylek, Gergedan
~ *
#renkli|Rengârenk miyim?|renkli/rengar
+ Papağan, Kelebek, Tavus kuşu, Bukalemun, Uğur böceği
- Fil, Kurt, Ayı, Karga, Fare, Koyun, Kuzu, Deve, Gergedan, Su aygırı, Yunus, Balina, Köpek balığı, Eşek, Penguen, Zebra, Panda, Aslan, Geyik, Kirpi, Fok, Karınca, Kunduz, Bizon, Koala, Kanguru, Porsuk, Rakun, Yarasa, Martı, Leylek, Kuğu, Pelikan
~ *
#hayvanat|Hayvanat bahçesinde görülür müyüm?|hayvanat bahçe
+ Aslan, Fil, Zürafa, Penguen, Maymun, Ayı, Kaplan, Yılan, Deve, Zebra, Kanguru, Timsah, Papağan, Leopar, Flamingo, Gergedan, Su aygırı, Lama, Deve kuşu, Tavus kuşu, Panda, Fok, Orangutan, Koala, Çita, Vaşak, Pelikan
- Sinek, Karınca, Solucan, Fare, Balina, Uğur böceği, Ateş böceği, Arı, Salyangoz
~ *
#suru|Sürü hâlinde yaşar mıyım?|sürü/koloni
+ Karınca, Arı, Koyun, Kurt, Zebra, Penguen, Fil, Aslan, Bizon, Flamingo, Yunus, Kuzu, Keçi
- Kirpi, Akrep, Örümcek, Kaplan, Leopar, Tembel hayvan, Orangutan, Ahtapot, Bukalemun, Koala, Panda, Porsuk, Karıncayiyen, Ornitorenk, Vaşak, Salyangoz
~ *
#omurga|Omurgam var mı?|omurga/kemiğim/kemikler
+ @memeli, @kus, @surungen, @balik, Kurbağa
#renkdegis|Renk değiştirir miyim?|renk değiş/rengimi değiş
+ Bukalemun, Ahtapot, Mürekkep balığı
~ Kertenkele, Kurbağa, Deniz atı, Tilki, Tavşan
#yavru|Bir hayvanın yavrusu muyum?|yavrusu/=yavru/=yavruyum/bebek
+ Kuzu
#sevimli|Sevimli miyim?|sevimli/şirin/tatlı
- Akrep, Sinek, Timsah
~ *
> Kedi: Miyavlar, mırıldanır / Fare kovalar, kumunu eşeler
> Köpek: Havlar, sahibine sadıktır / Kemik sever, evi korur
> Aslan: Ormanlar kralı denir / Yeleli büyük kedi, kükrer
> Fil: Karada yaşayan en iri hayvan / Hortumuyla su püskürtür
> Zürafa: Boynu upuzun / En yüksek dallara uzanır, benekli
> Penguen: Smokin giymiş gibi durur / Buzda paytak yürüyen kuş
> Maymun: Muz sever, daldan dala atlar / Bize çok benzer, taklitçidir
> Tavşan: Havuç sever, zıplar / Uzun kulaklı, kabarık kuyruklu
> İnek: Möö der, otlar / Sütünü sağarız
> At: Dört nala koşar, kişner / Üstüne eyer vurulur, nalı vardır
> Tavuk: Gıdaklar / Kümeste yumurtlar
> Koyun: Meler, yünü kırkılır / Uyumak için sayılır
> Ayı: Bal sever, iri yapılıdır / Kışın mağarasında uyur
> Kaplumbağa: Evini sırtında taşır / Ağır ağır yürür, çok yaşar
> Yılan: Sürünür, tıslar / Ayağı yoktur, deri değiştirir
> Kurbağa: Vraklar, zıplar / Masalda öpülünce prens olur
> Ördek: Vak vak der / Gölde yüzer, perde ayaklı
> Balina: Dünyanın en büyük canlısı / Sırtından su fışkırtır
> Kelebek: Önce tırtıldır / Çiçekten çiçeğe konan renkli kanatlar
> Arı: Vızıldar, sarı siyah çizgili / Bal yapar, iğnesi vardır
> Kaplan: Turuncu, siyah çizgili yırtıcı / Asya ormanlarının büyük kedisi
> Fare: Peynir sever, kediden kaçar / Minik, kapana yakalanır
> Örümcek: Ağ örer / Sekiz bacaklı
> Sinek: Vızır vızır döner, camdan çıkamaz / Yazın yemeğe konar
> Güvercin: Meydanlarda yem yer / Barışın simgesi, mektup taşırdı
> Martı: Vapurun peşinden uçar / Deniz kenarında simit kapar
> Kuzu: Minik, meler / Koyunun yavrusu
> Kirpi: Top gibi kapanır / Sırtı dikenlidir
> Ahtapot: Sekiz kollu / Denizde mürekkep püskürtür
> Deve: Hörgücü vardır / Çölde günlerce susuz gider
> Zebra: Çizgili ata benzer / Yaya geçidine adını verir
> Kanguru: Kesesinde yavrusunu taşır / Avustralya'da zıplayarak gezer
> Timsah: Ağzı uzun, dişleri korkunç / Sahte gözyaşlarıyla ünlü
> Baykuş: Gece uçar, başını çevirir / Bilgeliğin simgesi, iri gözlü
> Papağan: Ne dersen tekrarlar / Rengârenk, korsanın omzunda durur
> Sincap: Kabarık kuyruklu, ağaçta gezer / Fındık, palamut saklar
> Tilki: Masallarda kurnazdır / Kızıl, kümese girer
> Kurt: Dolunayda ulur / Kırmızı Başlıklı Kız'ı kandırır
> Yunus: Sudan sıçrayan zeki memeli / Gemilerle yarışır, gösteri yapar
> Karınca: Kendinden ağırını taşır, çalışkan / Ağustos böceğinin komşusu
> Salyangoz: Evi sırtında, sümüklü iz bırakır / Yağmurdan sonra çıkar
> Köpek balığı: Yüzgeci görününce kaçılır / Denizlerin korkulan avcısı, Jaws
> Eşek: Anırır, inatçıdır / Nasreddin Hoca'nın bineği
> Keçi: Sakallı, kayalara tırmanır / İnatçı, sütünden peynir yapılır
> Horoz: Sabahları öter / Kümesin ibikli erkeği
> Yengeç: Yan yan yürür / Kıskaçlı, bir burç adı
> Leylek: Uzun bacaklı, bacaya yuva yapar / Bebek getirdiği anlatılır
> Koala: Ağaca sarılıp uyur / Okaliptüs yer
> Panda: Siyah beyaz ayı / Bambu yer, Çin'in simgesi
> Leopar: Benekli büyük kedi / Avını ağaca çıkarır, desen adı
> Çita: En hızlı koşan / Benekli, gözünden siyah çizgi iner
> Geyik: Dallı boynuzlu / Bambi, muhabbeti de olur
> Hamster: Çarkta koşar / Yanaklarında yem saklar
> Akrep: Kuyruğuyla sokar / Bir burç, çölde yaşar
> Kartal: Keskin gözlü, zirvede uçar / Beşiktaş'ın simgesi
> Karga: Gak der, simsiyah / Masalda peynirini tilkiye kaptırır
> Kuğu: Bembeyaz, zarif, uzun boyunlu / Çirkin ördek yavrusu aslında oydu
> Fok: Bıyıklı, buzda sürünür / Burnunda top çevirir, alkışlar
> Istakoz: Koca kıskaçlı, lüks lokanta yemeği / Pişince kızarır
> Solucan: Toprağın altında kıvrılır / Oltaya takılan yem
> Uğur böceği: Kırmızı, siyah benekli / Eline konarsa dilek tut
> Bukalemun: Renk değiştirir / Dilini uzatıp böcek yakalar
> Flamingo: Tek ayak üstünde durur / Pembe, uzun bacaklı
> Gergedan: Burnunda boynuz / Kalın derili, iri, Afrikalı
> Su aygırı: Kocaman ağzını açar / Nehirde serinleyen iri otçul
> Deniz atı: Dik yüzer / Yavrusunu babası taşır, satranç taşına benzer
> Kunduz: Baraj yapar / Yassı kuyruklu, ağaç kemirir
> Yarasa: Baş aşağı uyur / Gece uçan memeli, mağarada
> Ateş böceği: Geceleri yanıp söner / Işık saçan minik böcek
> Tavus kuşu: Kuyruğunu yelpaze gibi açar / Gösterişli, mavi yeşil
> Vaşak: Kulak uçları püsküllü yaban kedisi / Anadolu dağlarında gizlenir
> Lama: Tükürür / Peru dağlarında yük taşır
> Denizanası: Saydam, jöle gibi / Yüzerken değerse yakar
> Rakun: Hırsız maskeli yüz / Çöp karıştırır, ellerini yıkar gibi
> Orangutan: Kızıl tüylü iri maymun / Adı orman insanı demek, Borneo
> Pelikan: Gagasının altında torba / Balığı keseye doldurur
> Deve kuşu: Uçamaz ama koşar / Başını kuma gömdüğü söylenir, en büyük kuş
> Tembel hayvan: Günün çoğunu uyuyarak geçirir / Çok ağır hareket eder, dalda asılı
> Karıncayiyen: Uzun burunlu, yapışkan dilli / Yuvalara dilini sokar
> Porsuk: Yüzü siyah beyaz çizgili, toprağı kazar / Eskişehir'den geçen çayın adı
> Bizon: Amerika'nın tüylü sığırı / Kızılderililer avlardı
> Mürekkep balığı: Kaçarken suyu karartır / Adı balık, kendi yumuşakça
> Ornitorenk: Gagalı memeli / Hem yumurtlar hem süt verir
> Kertenkele: Kuyruğunu bırakıp kaçar / Duvarda güneşlenen sürüngen
`;

// Yaklaşık ağırlık (kg): büyüklük soruları bununla yanıtlanır.
export const AGIRLIK = {
  Kedi: 4, Köpek: 25, Aslan: 180, Fil: 5000, Zürafa: 1000, Penguen: 20, Maymun: 15, Tavşan: 3, İnek: 600, At: 500, Tavuk: 2.5, Koyun: 60, Ayı: 250,
  Kaplumbağa: 5, Yılan: 3, Kurbağa: 0.1, Ördek: 1.5, Balina: 40000, Kelebek: 0.0005, Arı: 0.0001, Kaplan: 200, Fare: 0.03, Örümcek: 0.001, Sinek: 0.00002,
  Güvercin: 0.35, Martı: 1, Kuzu: 15, Kirpi: 0.8, Ahtapot: 10, Deve: 500, Zebra: 350, Kanguru: 60, Timsah: 400, Baykuş: 1, Papağan: 0.5, Sincap: 0.4,
  Tilki: 7, Kurt: 45, Yunus: 180, Karınca: 0.000005, Salyangoz: 0.02, 'Köpek balığı': 500, Eşek: 200, Keçi: 50, Horoz: 3, Yengeç: 0.5, Leylek: 3.5,
  Koala: 9, Panda: 110, Leopar: 60, Çita: 50, Geyik: 150, Hamster: 0.1, Akrep: 0.005, Kartal: 5, Karga: 0.5, Kuğu: 10, Fok: 200, Istakoz: 1,
  Solucan: 0.005, 'Uğur böceği': 0.00002, Bukalemun: 0.15, Flamingo: 3, Gergedan: 2000, 'Su aygırı': 1700, 'Deniz atı': 0.01, Kunduz: 20, Yarasa: 0.02,
  'Ateş böceği': 0.00005, 'Tavus kuşu': 5, Vaşak: 20, Lama: 130, Denizanası: 1, Rakun: 8, Orangutan: 75, Pelikan: 8, 'Deve kuşu': 110, 'Tembel hayvan': 5,
  Karıncayiyen: 35, Porsuk: 12, Bizon: 700, 'Mürekkep balığı': 2, Ornitorenk: 1.5, Kertenkele: 0.05
};

export const MESLEKLER = `
. meslek okumak okumam okudum şart mesleğim iş işi işim işimde işimi işle yap yapar yaparım yapıyor çalış çalışır çalışırım çalışıyor
#uniforma|Üniforma giyer miyim?|üniforma/önlük/özel kıyafet/iş kıyafet/forma giy
+ Doktor, Polis, Pilot, Garson, İtfaiyeci, Aşçı, Futbolcu, Asker, Güvenlik görevlisi, Kabin memuru, Futbol hakemi, Hâkim, Gemi kaptanı, Diş hekimi, Astronot, Postacı, Jokey, Avukat, Eczacı, Veteriner
~ Berber, Fırıncı, Kasap, Pastacı, Barista, Cankurtaran, Kurye, Palyaço, Boksör, Arıcı, Dalgıç, Madenci, Orkestra şefi, Bilim insanı, Oto tamircisi, Elektrikçi, Tesisatçı, Boyacı, Manav, Bakkal, Spor eğitmeni, Taksi şoförü, Vinç operatörü, Hava trafik kontrolörü
#acikhava|Açık havada mı çalışırım?|açık hava/dışarıda/dışarda/sokakta/doğada/=tarlada
+ Çiftçi, Postacı, Çoban, Bahçıvan, Balıkçı, Cankurtaran, Tur rehberi, Kurye, Arkeolog, Arıcı, Futbolcu, Futbol hakemi, Jokey
~ Polis, Asker, İtfaiyeci, Taksi şoförü, Fotoğrafçı, Gazeteci, Dedektif, Film yönetmeni, Mimar, Emlakçı, Dalgıç, Dublör, Gemi kaptanı, Vinç operatörü, Güvenlik görevlisi, Boyacı, Elektrikçi, Palyaço, Manav, Çiçekçi, Ressam, Heykeltıraş, Bilim insanı, Spor eğitmeni, Veteriner, Şarkıcı, Astronot, Manken
#el|Ellerimi çok kullanır mıyım?|=el/=eller/ellerim/=elimi/=elimle/=elle
+ Doktor, Berber, Aşçı, Fırıncı, Kasap, Çiftçi, Bahçıvan, Pastacı, Çiçekçi, Diş hekimi, Terzi, Oto tamircisi, Marangoz, Ressam, Sihirbaz, Barista, Elektrikçi, Tesisatçı, Boyacı, Heykeltıraş, Saatçi, Kuyumcu, Cam ustası, Boksör, Arkeolog, Madenci, Dalgıç, DJ, Garson, Veteriner, Orkestra şefi
- Şarkıcı, Hâkim, Psikolog, Futbol hakemi, Futbolcu, Noter
~ *
#gece|Gece çalıştığım olur mu?|gece/nöbet/vardiya
+ Doktor, Polis, Pilot, Garson, İtfaiyeci, Taksi şoförü, Şarkıcı, Fırıncı, Asker, Güvenlik görevlisi, Kabin memuru, DJ, Gazeteci, Tiyatro oyuncusu, Hava trafik kontrolörü, Gemi kaptanı, Eczacı, Balıkçı, Madenci, Dedektif, Astronot
- Berber, Manav, Bahçıvan, Çiftçi, Postacı, Noter, Emlakçı, Kütüphaneci, Diş hekimi, Kuyumcu, Saatçi, Hâkim, Terzi, Cankurtaran, Antikacı, Diyetisyen
~ *
#saglik|Sağlıkla ilgili bir iş mi yaparım?|sağlı/hasta/hastane/tedavi/tıp/ameliyat/iyileştir
+ Doktor, Diş hekimi, Eczacı, Psikolog, Diyetisyen, Veteriner
~ Spor eğitmeni, Cankurtaran, Bilim insanı
#yiyecek|Yiyecek ya da içecekle mi uğraşırım?|yiyecek/yemek/gıda/mutfak/içecek/pişir
+ Garson, Aşçı, Fırıncı, Kasap, Manav, Bakkal, Pastacı, Barista, Diyetisyen, Çiftçi, Balıkçı, Arıcı
~ Çoban, Kurye, Kabin memuru, Bahçıvan
#sanat|Sanatçı mıyım?|sanat
+ Şarkıcı, Dansçı, Ressam, Tiyatro oyuncusu, Heykeltıraş, Orkestra şefi, Yazar, Film yönetmeni
~ Fotoğrafçı, Mimar, Sihirbaz, DJ, Cam ustası, Palyaço, Kuyumcu, Manken, Terzi, Marangoz, Çevirmen, Dublör
#spor|Sporla ilgili miyim?|spor/sahada/=maç/maçta
+ Futbolcu, Futbol hakemi, Boksör, Spor eğitmeni, Jokey
~ Dansçı, Dalgıç, Cankurtaran, Dublör, Gazeteci
#sahne|Seyirci önüne çıkar mıyım?|sahne/seyirci/izleyici/gösteri
+ Şarkıcı, Palyaço, Dansçı, Tiyatro oyuncusu, Sihirbaz, Orkestra şefi, DJ, Manken
~ Futbolcu, Boksör, Futbol hakemi, Hava durumu sunucusu, Jokey, Dublör, Radyo programcısı
#muzik|Müzikle ilgili miyim?|müzik/şarkı söyle/enstrüman/müziğ
+ Şarkıcı, Orkestra şefi, DJ, Dansçı
~ Radyo programcısı
#tv|Televizyonla ya da sinemayla ilgili miyim?|televizyon/=tv/sinema/=film/filmde/dizide/ekranda/kamera
+ Film yönetmeni, Hava durumu sunucusu, Dublör
~ Tiyatro oyuncusu, Şarkıcı, Futbolcu, Gazeteci, Manken, Dansçı, Yazar, Fotoğrafçı, Aşçı, Palyaço, Sihirbaz, Çevirmen, Futbol hakemi, Boksör
#tehlike|İşim tehlikeli mi?|tehlike/riskli/cesur/cesaret
+ Polis, İtfaiyeci, Asker, Astronot, Dublör, Madenci, Dalgıç, Boksör
~ Pilot, Güvenlik görevlisi, Elektrikçi, Cankurtaran, Vinç operatörü, Taksi şoförü, Kurye, Balıkçı, Jokey, Gemi kaptanı, Dedektif, Gazeteci, Arıcı, Çiftçi, Oto tamircisi, Marangoz, Boyacı, Cam ustası, Kasap, Tesisatçı, Futbolcu, Veteriner, Çoban
#universite|Üniversite okumam gerekir mi?|üniversite/diploma/fakülte
+ Doktor, Öğretmen, Diş hekimi, Avukat, Veteriner, Mimar, Eczacı, Psikolog, Hâkim, Bilim insanı, Arkeolog, Diyetisyen, Noter, Astronot
~ Pilot, Polis, Asker, Gazeteci, Muhasebeci, Çevirmen, Kütüphaneci, Orkestra şefi, Yazılımcı, Gemi kaptanı, Hava trafik kontrolörü, Film yönetmeni, Tiyatro oyuncusu, Spor eğitmeni, Tur rehberi, Heykeltıraş, Ressam, Dansçı, Hava durumu sunucusu
#ofis|Masa başında mı çalışırım?|masa baş/ofis/büro/oturarak
+ Muhasebeci, Yazılımcı, Avukat, Mimar, Çevirmen, Noter, Yazar, Hava trafik kontrolörü, Psikolog
~ Doktor, Öğretmen, Gazeteci, Dedektif, Hâkim, Bilim insanı, Kütüphaneci, Emlakçı, Diyetisyen, Radyo programcısı, Eczacı, Saatçi, Kuyumcu, Film yönetmeni, Polis, Fotoğrafçı, Terzi, Hava durumu sunucusu, Tur rehberi, Güvenlik görevlisi
#bilgisayar|İşimi bilgisayarla mı yaparım?|bilgisayar/kod yaz
+ Yazılımcı, Muhasebeci, Mimar, Hava trafik kontrolörü, Çevirmen, Gazeteci
~ Avukat, Fotoğrafçı, DJ, Yazar, Noter, Kütüphaneci, Bilim insanı, Radyo programcısı, Film yönetmeni, Hava durumu sunucusu, Doktor, Öğretmen, Diyetisyen, Emlakçı, Eczacı, Psikolog, Polis, Diş hekimi, Hâkim, Pilot, Dedektif, Saatçi, Astronot, Arkeolog, Postacı, Veteriner, Güvenlik görevlisi
#hayvan|Hayvanlarla mı çalışırım?|hayvan
+ Çoban, Veteriner, Jokey, Arıcı, Çiftçi, Balıkçı
~ Kasap, Bilim insanı, Sihirbaz, Polis, Asker
#cocuk|Çocuklarla mı çalışırım?|çocuk/öğrenci/okulda/sınıf
+ Öğretmen, Palyaço
~ Doktor, Psikolog, Spor eğitmeni, Sihirbaz, Diş hekimi, Kütüphaneci, Cankurtaran, Fotoğrafçı, Berber
#arac|Araç kullanır mıyım?|=araç kullan/araba/direksiyon/taşıt
+ Pilot, Taksi şoförü, Kurye, Gemi kaptanı, Vinç operatörü
~ Polis, İtfaiyeci, Asker, Postacı, Astronot, Çiftçi, Oto tamircisi, Emlakçı, Dublör, Balıkçı, Tur rehberi, Dedektif, Güvenlik görevlisi
#ucak|Uçakla ilgili miyim?|uçak/uçar/havaalan/uçuş/uçağ/gökyüzü
+ Pilot, Kabin memuru, Hava trafik kontrolörü
~ Astronot, Asker
#deniz|Denizle ya da suyla ilgili miyim?|deniz/=suda/=suyla/=su/plaj/havuz
+ Balıkçı, Cankurtaran, Dalgıç, Gemi kaptanı
~ Tesisatçı, İtfaiyeci, Asker, Bahçıvan
#musteri|Müşterilerim olur mu?|müşteri/satış/satar/satıcı/ticaret
+ Berber, Garson, Taksi şoförü, Fırıncı, Kasap, Manav, Bakkal, Pastacı, Çiçekçi, Terzi, Oto tamircisi, Marangoz, Fotoğrafçı, Eczacı, Barista, Emlakçı, Saatçi, Kuyumcu, Antikacı, Tesisatçı, Elektrikçi, Boyacı, Avukat, Muhasebeci, Mimar
~ Balıkçı, Kurye, Diş hekimi, Veteriner, Psikolog, Diyetisyen, Tur rehberi, Spor eğitmeni, Kabin memuru, Noter, Çiftçi, Arıcı, Cam ustası, Yazılımcı, Çevirmen, Dedektif, Heykeltıraş, Ressam, DJ, Palyaço, Aşçı, Bahçıvan
#dukkan|Dükkânım olur mu?|dükkan/mağaza/esnaf
+ Berber, Fırıncı, Kasap, Manav, Bakkal, Pastacı, Çiçekçi, Terzi, Oto tamircisi, Eczacı, Kuyumcu, Saatçi, Antikacı
~ Marangoz, Fotoğrafçı, Barista, Cam ustası, Emlakçı, Elektrikçi, Tesisatçı, Balıkçı, Arıcı, Aşçı, Boyacı
#devlet|Devlet memuru muyum?|devlet/=memur/=memurum/kamu
+ Polis, Asker, Hâkim, İtfaiyeci
~ Doktor, Öğretmen, Postacı, Kütüphaneci, Hava trafik kontrolörü, Bilim insanı, Arkeolog, Diş hekimi, Veteriner, Psikolog, Noter, Diyetisyen, Astronot, Orkestra şefi, Tiyatro oyuncusu, Muhasebeci, Mimar, Dansçı, Avukat
#silah|Silah taşır mıyım?|silah/tabanca
+ Polis, Asker
~ Güvenlik görevlisi, Dedektif, Çoban
#guvenlik|İnsanları korumak ya da kurtarmak işim mi?|=koru/korur/korumak/kurtar/güvenlik
+ Polis, İtfaiyeci, Asker, Güvenlik görevlisi, Cankurtaran, Doktor
~ Dedektif, Hâkim, Avukat, Veteriner, Hava trafik kontrolörü, Eczacı
#hukuk|Hukukla ilgili miyim?|hukuk/mahkeme/adalet/kanun
+ Avukat, Hâkim, Noter
~ Polis, Dedektif
#tamir|Bir şeyleri tamir eder miyim?|tamir/onarır/onarım
+ Oto tamircisi, Marangoz, Elektrikçi, Tesisatçı, Saatçi
~ Terzi, Cam ustası, Kuyumcu, Antikacı, Boyacı, Astronot, Arkeolog
#alet|Alet kullanır mıyım?|=alet/=aletle/aletler/araç gereç
+ Oto tamircisi, Marangoz, Elektrikçi, Tesisatçı, Saatçi, Heykeltıraş, Madenci, Arkeolog, Diş hekimi, Kuyumcu, Cam ustası, Bahçıvan, Terzi, Berber, Boyacı, Çiftçi, Aşçı, Kasap, Doktor
- Şarkıcı, Avukat, Hâkim, Psikolog, Çevirmen
~ *
#uretir|Elle tutulur bir şey üretir miyim?|üret/imalat/elle tutul
+ Fırıncı, Pastacı, Aşçı, Çiftçi, Terzi, Marangoz, Ressam, Heykeltıraş, Kuyumcu, Cam ustası, Arıcı, Barista
~ Mimar, Fotoğrafçı, Yazar, Çiçekçi, Yazılımcı, Film yönetmeni, Bahçıvan, Eczacı, Bilim insanı, Saatçi, Çoban, Madenci, Boyacı
#boya|Boya kullanır mıyım?|=boya/=boyayla/boyar
+ Ressam, Boyacı
~ Palyaço, Marangoz, Heykeltıraş, Berber, Oto tamircisi, Mimar, Cam ustası
#yazi|Yazı yazmak işimin parçası mı?|=yazı/kitap/metin/kalem
+ Yazar, Gazeteci, Çevirmen
~ Öğretmen, Avukat, Hâkim, Noter, Bilim insanı, Radyo programcısı, Dedektif, Yazılımcı, Doktor, Film yönetmeni, Şarkıcı, Muhasebeci, Polis, Kütüphaneci
#bitki|Bitkilerle mi uğraşırım?|bitki/çiçek/toprak/tarla/tarım/bahçe
+ Çiftçi, Bahçıvan, Çiçekçi
~ Manav, Eczacı, Arkeolog, Arıcı, Bilim insanı, Çoban, Madenci
#guc|Fiziksel güç gerekir mi?|fiziksel/bedensel/güç gerek/=güçlü/yorucu
+ İtfaiyeci, Futbolcu, Asker, Boksör, Madenci, Çiftçi, Spor eğitmeni, Dublör, Dansçı, Marangoz, Oto tamircisi, Cankurtaran, Dalgıç
- Muhasebeci, Yazar, Çevirmen, Noter, Psikolog, Kütüphaneci, Yazılımcı, Radyo programcısı, Hâkim, Avukat, Hava durumu sunucusu, Eczacı, Emlakçı, Hava trafik kontrolörü, Saatçi, Diyetisyen
~ *
#gezer|İşim gereği seyahat eder miyim?|seyahat/=gezer/yolculuk/yurt dış
+ Pilot, Kabin memuru, Tur rehberi, Gemi kaptanı, Astronot
~ Şarkıcı, Futbolcu, Gazeteci, Fotoğrafçı, Arkeolog, Orkestra şefi, DJ, Film yönetmeni, Boksör, Tiyatro oyuncusu, Çevirmen, Manken, Taksi şoförü, Asker, Bilim insanı, Futbol hakemi, Dansçı, Dalgıç, Sihirbaz, Antikacı, Jokey, Dublör, Mimar
#bilim|Bilimle ilgili miyim?|bilim/laboratuvar/deney
+ Bilim insanı, Arkeolog, Astronot, Eczacı, Doktor
~ Veteriner, Diş hekimi, Psikolog, Diyetisyen, Yazılımcı, Dedektif, Gazeteci, Öğretmen, Hava durumu sunucusu
#konusur|Çok konuşmam gerekir mi?|konuş
+ Öğretmen, Şarkıcı, Avukat, Tur rehberi, Radyo programcısı, Hava durumu sunucusu, Psikolog, Tiyatro oyuncusu, Emlakçı, Hava trafik kontrolörü
- Ressam, Heykeltıraş, Dalgıç, Saatçi, Yazar, Marangoz, Boyacı, Arıcı, Çoban, Madenci, Terzi, Bahçıvan, Balıkçı, Yazılımcı, Dansçı, Manken, Boksör
~ *
#unlu|Bu işi yapanlar ünlü olabilir mi?|=ünlü/şöhret/meşhur/hayran
+ Futbolcu, Şarkıcı, Tiyatro oyuncusu, Manken, Yazar, Film yönetmeni, Boksör, Ressam, DJ, Dansçı
~ Astronot, Aşçı, Sihirbaz, Orkestra şefi, Mimar, Bilim insanı, Fotoğrafçı, Gazeteci, Heykeltıraş, Hava durumu sunucusu, Radyo programcısı, Futbol hakemi, Jokey, Pastacı, Doktor, Avukat, Terzi, Dedektif, Palyaço, Dublör
#para|Parayla ya da değerli eşyayla mı uğraşırım?|=para/=parayla/=altın/değerli
+ Muhasebeci, Kuyumcu
~ Bakkal, Emlakçı, Antikacı, Noter, Kasap, Manav, Saatçi, Güvenlik görevlisi, Taksi şoförü, Garson
#sac|Saçla ilgili miyim?|=saç/=saçla/=saçlarla/makas
+ Berber
~ Terzi, Çiçekçi, Bahçıvan
#ates|Ateşle mi çalışırım?|ateş/fırın/alev/yangın
+ İtfaiyeci, Fırıncı, Aşçı, Cam ustası, Pastacı
~ Kuyumcu, Tesisatçı, Madenci
#ayakta|Ayakta mı çalışırım?|ayakta
+ Garson, Berber, Aşçı, Fırıncı, Kasap, Manav, Barista, Pastacı, Öğretmen, Dansçı, Futbol hakemi, Futbolcu, Orkestra şefi, Boksör, Güvenlik görevlisi, Tur rehberi, Boyacı, Şarkıcı
- Taksi şoförü, Pilot, Muhasebeci, Yazılımcı, Noter, Vinç operatörü, Yazar, Hava trafik kontrolörü, Psikolog, Hâkim, Çevirmen, Jokey
~ *
#maske|Kask, maske gibi özel ekipman takar mıyım?|ekipman/kask/maske
+ İtfaiyeci, Astronot, Dalgıç, Madenci, Arıcı, Asker, Boksör, Vinç operatörü, Jokey, Diş hekimi
~ Doktor, Pilot, Dublör, Kurye, Cam ustası, Oto tamircisi, Elektrikçi, Marangoz, Aşçı, Mimar, Boyacı, Veteriner, Bilim insanı, Palyaço, Kasap, Bahçıvan, Polis, Heykeltıraş
#eglence|İnsanları eğlendirir miyim?|eğlen/güldür/komik
+ Palyaço, Şarkıcı, Dansçı, Sihirbaz, Tiyatro oyuncusu, DJ
~ Radyo programcısı, Futbolcu, Film yönetmeni, Yazar, Orkestra şefi, Boksör, Tur rehberi, Jokey, Dublör
> Doktor: Stetoskopla dinler, reçete yazar / Muayene eder, hastayı iyileştirir
> Öğretmen: Tahtaya yazar, ödev verir / Karne dağıtır, 24 Kasım onun günü
> Polis: Suçlu kovalar, sireni vardır / Hırsız yakalar, kelepçe takar
> Berber: Saçınızı keser, sıhhatler olsun der / Usturayla sakal tıraşı yapar
> Pilot: Kokpitte oturur / Uçağı havalandırır, indirir
> Garson: Siparişi alır, hesabı getirir / Tepsiyle masaya servis yapar
> İtfaiyeci: Kırmızı araçla yetişir, merdiven uzatır / Yangını hortumla söndürür
> Aşçı: Beyaz şapkalı, tarif bilir / Lokantada yemek pişirir
> Taksi şoförü: Nereye gidiyoruz diye sorar / Taksimetreyi açar, sarı araba sürer
> Futbolcu: Gol atar, forma giyer / Sahada top koşturur
> Şarkıcı: Mikrofonla konser verir / Albüm çıkarır, sesi güzeldir
> Fırıncı: Sabahın köründe hamur yoğurur / Ekmek ve pide pişirir
> Kasap: Satırla et keser / Kıyma çeker, pirzola tartar
> Çiftçi: Traktör sürer, tarlayı eker / Hasat yapar, ürün yetiştirir
> Postacı: Kapı kapı mektup dağıtır / Zarf ve pul onun işi
> Palyaço: Kırmızı burunlu / Sirkte çocukları güldürür
> Manav: Tezgâhında domates, elma dizer / Meyve ve sebze satar
> Asker: Nöbet tutar, vatanı korur / Kışlada kamuflaj giyer
> Dansçı: Müziğe ayak uydurur / Bale, tango ya da halk oyunu sahneler
> Çoban: Kaval çalar, kangalı vardır / Koyunları otlatır
> Bakkal: Mahallenin küçük marketi, veresiye defteri tutar / Ekmek, süt, sakız satar
> Güvenlik görevlisi: AVM girişinde çantana bakar / Kapıda bekler, kamera izler
> Bahçıvan: Çimleri biçer, gül budar / Bahçeyi sular, bakımını yapar
> Pastacı: Krema sıkar, kek süsler / Doğum günü pastası yapar
> Çiçekçi: Buket hazırlar / Gül ve papatya satar
> Diş hekimi: Koltuğa yatırır, ağzını aç der / Dolgu yapar, çürük temizler
> Avukat: Cübbe giyer, müvekkilini savunur / Mahkemede itiraz eder
> Astronot: Yer çekimsiz ortamda çalışır / Roketle uzaya gider
> Terzi: Mezurayla ölçü alır / Elbise diker, paça kısaltır
> Oto tamircisi: Kaputu açar, motoru dinler / Bozulan arabayı onarır
> Marangoz: Testere ve rende kullanır / Ahşaptan dolap, masa yapar
> Veteriner: Hastası konuşamaz / Kedine, köpeğine aşı yapar
> Fotoğrafçı: Gülümseyin der / Deklanşöre basar, vesikalık çeker
> Dedektif: Büyüteçle iz sürer / Sherlock gibi gizemi çözer
> Balıkçı: Ağ atar, oltası vardır / Hamsi, levrek tutar satar
> Kabin memuru: Emniyet kemerinizi bağlayın der / Uçakta ikram yapar
> Gazeteci: Haber peşinde koşar, röportaj yapar / Köşe yazısı yazar, muhabirdir
> Ressam: Şövale ve paletle çalışır / Tuvale tablo yapar
> Mimar: Bina tasarlar, plan çizer / Sinan'ın mesleği
> Tiyatro oyuncusu: Rol yapar, repliği ezberler / Perde açılınca alkış alır
> Sihirbaz: Şapkadan tavşan çıkarır / Abrakadabra der, kart numarası yapar
> Eczacı: Reçeteni okur / İlaç satar
> Cankurtaran: Sahilde kulede oturur, düdük çalar / Boğulanı kurtarır
> Futbol hakemi: Düdük çalar, kart gösterir / Penaltıyı o verir, VAR'a bakar
> Boksör: Ringe çıkar, eldiven takar / Nakavt eder, yumruk atar
> Barista: Süt köpürtür, bardağa adını yazar / Latte, espresso hazırlar
> Psikolog: Koltuğunda dert dinler / Terapi yapar, ruh sağlığına bakar
> Spor eğitmeni: Bir tekrar daha der / Salonda şınav, mekik yaptırır
> Tur rehberi: Bayrak kaldırıp grubu gezdirir / Müzeyi, tarihi turiste anlatır
> Kurye: Motorla kapına paket getirir / Siparişi teslim eder, zile basar
> Film yönetmeni: Motor ve kestik der / Set onundur, oyuncuyu yönlendirir
> Muhasebeci: Gelir gider tutar, fatura işler / Vergi, bordro hesaplar
> Elektrikçi: Kabloyu bağlar, sigortayı onarır / Çarpılmamak için şalteri indirir
> Tesisatçı: Damlayan musluğu onarır / Tıkalı boruyu, gideri açar
> Manken: Podyumda yürür / Defilede kıyafet tanıtır
> Yazar: Roman, öykü kaleme alır / İmza gününde okurla buluşur
> Boyacı: Rulo ve merdivenle gelir / Duvarların rengini değiştirir
> Hâkim: Tokmağı vardır, cübbe giyer / Mahkemede kararı açıklar
> Bilim insanı: Laboratuvarda deney yapar / Beyaz önlüklü, keşif ve buluş peşinde
> Arkeolog: Fırçayla toprağı temizler / Kazıda eski uygarlık bulur, Indiana Jones
> Orkestra şefi: Elinde ince değnek / Kemanları, flütleri yönetir
> Çevirmen: İki dil bilir / Kitabı bir dilden ötekine aktarır, tercüman
> Kütüphaneci: Sessiz olun der / Rafları düzenler, kitap ödünç verir
> Hava durumu sunucusu: Haritanın önünde durur / Yarın yağmur var der
> Arıcı: Kovana bakar, maskeli başlık takar / Bal toplar
> Dalgıç: Tüp ve paletle iner / Suyun altında çalışır
> Dublör: Yıldızın yerine atlar, düşer / Tehlikeli sahneleri çeker
> Emlakçı: Kiralık, satılık ev gösterir / Tapu gününde komisyon alır
> Saatçi: Minik çarkları cımbızla tutar / Akrep ve yelkovanı onarır, pil değiştirir
> Madenci: Baretinde lamba vardır / Yerin altında kömür çıkarır
> Diyetisyen: Haftalık liste verir, tartar / Kalori sayar, kilo verdirir
> Gemi kaptanı: Dümeni tutar / Limana yanaşır, güvertede emir verir
> Heykeltıraş: Mermeri yontar / Keski ve çekiçle büst yapar
> Yazılımcı: Kod yazar, hata ayıklar / Uygulama ve program geliştirir
> DJ: Kulaklığı tek kulağında / Partide parçaları birbirine karıştırır
> Jokey: Hipodromda yarışır, hafiftir / Atın üstünde birinciliğe koşar
> Radyo programcısı: Sesini duyarsın, yüzünü görmezsin / Yayında istek parça çalar
> Noter: Araba satışı onda yapılır, mühür basar / Belgeyi, imzayı onaylar
> Kuyumcu: Çeyrek ve bilezik satar / Altın tartar, yüzük ölçüsü alır
> Cam ustası: Üfleyerek vazo şekillendirir / Kırılan pencereyi takar
> Vinç operatörü: Yüksekteki kabinde oturur / İnşaatta ağır yükü kaldırır
> Hava trafik kontrolörü: Kulede radara bakar / Uçaklara iniş izni verir
> Antikacı: Eski gramofon, konsol satar / Dükkânı asırlık eşya doludur
`;
