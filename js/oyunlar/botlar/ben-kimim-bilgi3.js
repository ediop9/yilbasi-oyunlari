// Ben Kimim botunun bilgisi (3): yiyecekler, eşyalar, yerler, yılbaşı, aşk. Biçim: ben-kimim-bilgi1.js başındaki açıklama.

export const YIYECEKLER = `
. yiyecek yiyeceğim gıda besin yenir yenirim yenen yeniyor servis tüketilir tüketilirim satılan pişer pişirilir yemeği yemeğiyim yemek
#tatli|Tatlı mıyım?|=tatlı/=tatlıyım/şekerli/tatlı türü
+ Baklava, Karpuz, Dondurma, Çikolata, Muz, Üzüm, Künefe, Bal, Lokum, Sütlaç, Pamuk şeker, Revani, Aşure, Kazandibi, Cezerye, Tulumba tatlısı, Pişmaniye, Ananas, Güllaç, Trileçe, Hurma, Tiramisu, Waffle, Çilek, Şeftali, Salep, Limonata
~ Elma, Portakal, Nar, Kivi, Boza
#tatlicesidi|Yemekten sonra yenen bir tatlı mıyım?|yemekten sonra/=desert/tatlıcı/pastane
+ Baklava, Dondurma, Künefe, Sütlaç, Revani, Aşure, Kazandibi, Tulumba tatlısı, Güllaç, Trileçe, Tiramisu, Lokum, Waffle, Pişmaniye, Cezerye
~ Çikolata, Karpuz, Türk kahvesi, Çay, Elma, Portakal, Muz, Çilek, Üzüm, Kivi, Ananas, Şeftali, Nar, Hurma, Poğaça, Pamuk şeker
#sicak|Sıcak mı servis edilirim?|sıcak
+ Lahmacun, Mantı, Döner, Pizza, Hamburger, Türk kahvesi, Çay, Makarna, Patates kızartması, Menemen, Tost, Köfte, Künefe, İskender, Su böreği, Pide, Kokoreç, Mercimek çorbası, Karnıyarık, Kuru fasulye, Salep, Kumpir, Sucuk, Gözleme, Tantuni, Adana kebap, Sucuklu yumurta, Waffle, Tarhana çorbası, Keşkek, Kapuska, Bulgur pilavı
~ Simit, Ekmek, Poğaça, Yumurta, Brokoli, Yaprak sarma, Midye dolma, Aşure, Baklava, Tulumba tatlısı, Çikolata, Enginar, Revani, Sütlaç, Kereviz, İmambayıldı
#soguk|Soğuk mu yenir ya da içilirim?|=soğuk/=soğukum/buz gibi/buzdolab
+ Ayran, Dondurma, Karpuz, Limonata, Cacık, Tiramisu, Trileçe, Güllaç, Turşu, Humus, Şalgam suyu, Boza, İmambayıldı, Suşi, Çiğ köfte, Kazandibi, Sütlaç, Peynir
~ Aşure, Yaprak sarma, Midye dolma, Enginar, Zeytin, Baklava, Revani, Kereviz, Üzüm, Çilek, Kivi, Ananas, Şeftali, Portakal, Elma, Nar, Avokado, Salatalık, Domates, Pancar, Çay, Tulumba tatlısı, Çikolata, Hurma, Yumurta
#icilir|İçilir miyim?|içil/içecek/içerler/=içer/içebil
+ Ayran, Türk kahvesi, Çay, Salep, Şalgam suyu, Limonata, Boza
~ Mercimek çorbası, Tarhana çorbası, Cacık
#kahvalti|Kahvaltıda yenir miyim?|kahvaltı/sabahları
+ Simit, Yumurta, Menemen, Domates, Salatalık, Ekmek, Peynir, Zeytin, Tost, Bal, Sucuk, Sucuklu yumurta, Çay, Su böreği, Gözleme, Poğaça
~ Pide, Çikolata, Muz, Portakal, Türk kahvesi, Avokado, Waffle, Patates kızartması, Elma, Kivi, Çilek, Mercimek çorbası, Hurma, Üzüm
#meyve|Meyve miyim?|meyve
+ Karpuz, Muz, Elma, Limon, Üzüm, Portakal, Çilek, Nar, Şeftali, Ananas, Kivi, Hurma, Avokado
~ Domates, Zeytin, Salatalık
#sebze|Sebze miyim?|sebze
+ Domates, Salatalık, Enginar, Brokoli, Pancar, Kereviz
~ Avokado, Kapuska, Yaprak sarma, İmambayıldı, Karnıyarık, Patates kızartması, Kumpir, Turşu, Zeytin
#et|İçimde et var mı?|=et/=etli/=etim/=etten/kırmızı et/kıyma
+ Lahmacun, Döner, Hamburger, Köfte, İskender, Kokoreç, Karnıyarık, Sucuk, Tantuni, Adana kebap, Sucuklu yumurta, Mantı, Keşkek
~ Pizza, Pide, Yaprak sarma, Su böreği, Tost, Kumpir, Çiğ köfte, Kuru fasulye, Kapuska, Makarna, Gözleme, Tarhana çorbası, Bulgur pilavı, Poğaça, Midye dolma, Suşi
#hamur|Hamur işi miyim?|hamur/undan/=unlu/=unum
+ Lahmacun, Baklava, Mantı, Simit, Pizza, Makarna, Ekmek, Tost, Su böreği, Pide, Gözleme, Poğaça, Tulumba tatlısı, Waffle, Revani
~ Hamburger, Künefe, Güllaç, Trileçe, Tiramisu, Döner, Tantuni, İskender, Tarhana çorbası, Pişmaniye, Çiğ köfte
#sut|Süt ürünü müyüm ya da sütlü müyüm?|=süt/=sütlü/sütlüyüm/sütten/süt ürün/yoğurt
+ Ayran, Peynir, Dondurma, Sütlaç, Salep, Cacık, Kazandibi, Güllaç, Trileçe, Tiramisu
~ Çikolata, Künefe, Mantı, İskender, Su böreği, Pizza, Tost, Waffle, Kumpir, Poğaça, Çay, Türk kahvesi, Revani, Tarhana çorbası, Gözleme, Pide, Makarna, Baklava, Hamburger, Menemen
#sokak|Sokakta satılır mıyım?|=sokak/sokakta/seyyar/tezgah
+ Simit, Döner, Midye dolma, Kokoreç, Kumpir, Pamuk şeker, Tantuni, Dondurma, Çiğ köfte, Lahmacun, Tost, Limonata, Salep, Boza
~ Ayran, Hamburger, Pizza, Gözleme, Waffle, Poğaça, Çay, Muz, Karpuz, Çilek, Kivi, Elma, Üzüm, Portakal, Şeftali, Nar, Köfte, Sucuk, Patates kızartması, Şalgam suyu, Turşu, Tulumba tatlısı, Bal, Pişmaniye, Lokum, Limon, Domates, Salatalık, Enginar
#turk|Türk mutfağından mıyım?|=türk/=türküm/türkiye/geleneksel/yerli
+ Lahmacun, Baklava, Ayran, Mantı, Döner, Simit, Türk kahvesi, Menemen, Künefe, İskender, Yaprak sarma, Su böreği, Pide, Midye dolma, Kokoreç, Çiğ köfte, Mercimek çorbası, İmambayıldı, Karnıyarık, Kuru fasulye, Lokum, Sütlaç, Salep, Şalgam suyu, Kumpir, Sucuk, Cacık, Gözleme, Poğaça, Tantuni, Adana kebap, Revani, Sucuklu yumurta, Aşure, Kazandibi, Tarhana çorbası, Boza, Keşkek, Cezerye, Tulumba tatlısı, Pişmaniye, Kapuska, Güllaç, Bulgur pilavı, Köfte, Çay
~ Tost, Turşu, Humus, Trileçe, Ekmek, Peynir, Zeytin, Pamuk şeker, Dondurma, Limonata, Patates kızartması, Bal, Yumurta
#yabanci|Yabancı bir mutfaktan mıyım?|yabancı/italya/dünya mutfa
+ Pizza, Hamburger, Makarna, Suşi, Waffle, Humus, Tiramisu, Trileçe
~ Çikolata, Patates kızartması, Ananas, Avokado, Kivi, Tost, Muz, Brokoli, Hurma, Dondurma
#aci|Acı olur muyum?|=acı/=acıyım/=acılı/baharat
+ Adana kebap, Çiğ köfte
~ Lahmacun, Kokoreç, Tantuni, Sucuk, Şalgam suyu, Döner, Köfte, Menemen, Turşu, Mantı, Humus, Mercimek çorbası, Sucuklu yumurta, Midye dolma, Tarhana çorbası, Kapuska, Yaprak sarma, Kumpir, Bulgur pilavı, Pizza, Kuru fasulye, Pide, İskender, Karnıyarık, Makarna
#eksi|Ekşi miyim?|ekşi
+ Limon, Turşu, Limonata
~ Şalgam suyu, Nar, Kivi, Portakal, Ananas, Çilek, Elma, Üzüm, Ayran, Boza, Tarhana çorbası, Yaprak sarma, Domates, Şeftali, Humus, Çiğ köfte
#tuzlu|Tuzlu muyum?|=tuzlu/=tuzluyum
+ Peynir, Zeytin, Turşu, Patates kızartması, Ayran, Sucuk, Şalgam suyu
- @tatli, Elma, Portakal, Nar, Kivi, Boza, Türk kahvesi, Çay, Limon
~ *
#peynir|İçimde peynir var mı?|peynir
+ Pizza, Peynir, Tost, Künefe, Su böreği, Tiramisu, Kumpir
~ Pide, Gözleme, Poğaça, Hamburger, Makarna, Menemen, Lahmacun, Baklava, Waffle
#yumurtali|İçimde yumurta var mı?|yumurta
+ Yumurta, Menemen, Sucuklu yumurta, Revani, Tiramisu, Trileçe, Waffle, Su böreği
~ Mantı, Makarna, Köfte, Poğaça, Tulumba tatlısı, Pide, Dondurma, Hamburger, Simit, Baklava, Avokado, Kazandibi, Gözleme
#pirinc|İçimde pirinç var mı?|pirin
+ Yaprak sarma, Sütlaç, Midye dolma, Suşi
~ Aşure, Kazandibi, Kapuska, Kereviz, Enginar, Mercimek çorbası, Tarhana çorbası, Güllaç
#bakliyat|Bakliyat mıyım?|bakliyat/baklagil/fasulye/nohut/mercimek
+ Kuru fasulye, Mercimek çorbası, Humus
~ Aşure, Keşkek, Boza
#denizurunu|Deniz ürünü müyüm?|deniz/=balık
+ Midye dolma, Suşi
#kirmizi|Kırmızı mıyım?|kırmızı/kıpkırmızı
+ Domates, Çilek, Nar, Sucuk, Şalgam suyu
~ Karpuz, Elma, Üzüm, Lahmacun, Pizza, Menemen, Pancar, Çiğ köfte, Adana kebap, Mercimek çorbası, Tarhana çorbası, Şeftali, İskender, Makarna, Kuru fasulye, Lokum, Köfte, Kapuska, Tantuni, Bulgur pilavı, Hurma, Cezerye
#yesil|Yeşil miyim?|yeşil/yemyeşil
+ Salatalık, Yaprak sarma, Kivi, Brokoli, Avokado, Enginar
~ Karpuz, Elma, Üzüm, Zeytin, Limon, Turşu, Cacık, Kereviz, Lokum, Baklava, Muz, Kapuska, Güllaç, Çay, Ananas
#sari|Sarı mıyım?|=sarı/=sarıyım/sapsarı
+ Muz, Limon, Patates kızartması, Ananas, Limonata, Bal
~ Yumurta, Üzüm, Elma, Makarna, Mercimek çorbası, Revani, Peynir, Şeftali, Kumpir, Sucuklu yumurta, Kivi, Künefe, Humus, Boza, Lokum, Tulumba tatlısı, Domates, Hurma, Menemen, Bulgur pilavı, Waffle, Su böreği, Poğaça, Baklava, Salep, Kazandibi
#turuncu|Turuncu muyum?|turuncu
+ Portakal, Cezerye
~ Künefe, Mercimek çorbası, Şeftali, Tarhana çorbası, Kumpir
#beyaz|Beyaz mıyım?|beyaz/bembeyaz
+ Ayran, Peynir, Sütlaç, Salep, Cacık, Güllaç, Pişmaniye
~ Yumurta, Dondurma, Ekmek, Mantı, Pamuk şeker, Lokum, Kazandibi, Trileçe, Tiramisu, Suşi, Kereviz, Üzüm, Muz, Çikolata, Humus, Boza, Makarna, Şeftali, Enginar, Kumpir, Kuru fasulye
#kahverengi|Kahverengi miyim?|kahverengi
+ Türk kahvesi, Çikolata, Köfte, Hurma, Tulumba tatlısı
~ Çay, Simit, Ekmek, Döner, Baklava, Kokoreç, Pide, Sucuk, Lahmacun, Tiramisu, Kazandibi, Waffle, Tost, Aşure, Dondurma, Karnıyarık, İmambayıldı, Hamburger, Keşkek, Poğaça, Pizza, Kivi, Bal, Trileçe, Çiğ köfte, Adana kebap, İskender, Tantuni, Zeytin
#siyah|Siyah mıyım?|siyah
~ Zeytin, Çay, Türk kahvesi, Üzüm, Çikolata, Midye dolma, Suşi, Karpuz, Hurma
#corba|Çorba mıyım?|çorba
+ Mercimek çorbası, Tarhana çorbası
#ekmekarasi|Ekmek ya da dürüm arasında yenir miyim?|ekmek ara/ekmeğin ara/dürüm/sandviç/arasında
+ Döner, Köfte, Kokoreç, Sucuk, Tantuni, Hamburger, Tost, Adana kebap
~ Çiğ köfte, Peynir, Yumurta, Domates, Salatalık, Sucuklu yumurta, Zeytin, Çikolata, Lahmacun, Patates kızartması, Turşu, Bal, Menemen, Humus
#elle|Elle yenir miyim?|=elle/=elimle/=elde/parmakla
+ Lahmacun, Simit, Pizza, Hamburger, Muz, Elma, Ekmek, Zeytin, Tost, Üzüm, Pide, Midye dolma, Çiğ köfte, Lokum, Çilek, Pamuk şeker, Gözleme, Poğaça, Hurma, Pişmaniye, Cezerye, Tulumba tatlısı, Çikolata, Portakal
- @icilir, Mantı, Türk kahvesi, Makarna, Mercimek çorbası, Tarhana çorbası, Sütlaç, Aşure, Kazandibi, Keşkek, Kuru fasulye, İskender, Karnıyarık, İmambayıldı, Güllaç, Trileçe, Tiramisu, Kapuska, Bulgur pilavı, Kumpir, Cacık, Künefe
~ *
#kasik|Kaşıkla yenir miyim?|kaşık
+ Mantı, Mercimek çorbası, Tarhana çorbası, Sütlaç, Aşure, Kazandibi, Keşkek, Kuru fasulye, Cacık, Kumpir, Bulgur pilavı, Dondurma, Kapuska
~ Tiramisu, Trileçe, Güllaç, Bal, Boza, Salep, Makarna, Avokado, Nar, Kivi, Humus, Revani, Kereviz, İmambayıldı, Karnıyarık, Menemen, Yumurta, Enginar, Türk kahvesi, Çikolata, Karpuz, Turşu
#cekirdek|Çekirdeğim var mı?|çekirde
+ Karpuz, Elma, Limon, Portakal, Zeytin, Nar, Şeftali, Avokado, Hurma, Üzüm, Kivi, Domates, Salatalık, Çilek
~ Muz, Türk kahvesi, Çikolata, Limonata, Karnıyarık, İmambayıldı, Turşu, Ananas
#kabuk|Kabuğum soyulur ya da ayrılır mı?|kabuk/kabuğ/soyul
+ Karpuz, Muz, Portakal, Yumurta, Nar, Ananas, Kivi, Avokado, Midye dolma
~ Elma, Salatalık, Limon, Domates, Şeftali, Enginar, Kereviz, Pancar, Peynir, Kumpir, Patates kızartması, Üzüm, Ekmek
#cig|Çiğ yenir miyim?|=çiğ/pişmeden/pişirilmeden
+ Karpuz, Muz, Elma, Üzüm, Portakal, Domates, Salatalık, Çilek, Nar, Şeftali, Ananas, Kivi, Avokado, Limon
~ Suşi, Çiğ köfte, Brokoli, Kereviz, Pancar, Hurma, Bal, Turşu, Enginar, Zeytin
#pisirilir|Fırında pişer miyim?|fırın
+ Lahmacun, Baklava, Simit, Pizza, Ekmek, Su böreği, Pide, Revani, Poğaça, Kumpir, Karnıyarık
~ Köfte, Künefe, Trileçe, Sütlaç, Makarna, Patates kızartması, İmambayıldı, Kuru fasulye, Güllaç, Kazandibi, Keşkek, Tost, Elma, Domates, Brokoli, Döner
#kizartma|Yağda kızartılır mıyım?|kızart/=yağda
+ Patates kızartması, Tulumba tatlısı
~ Köfte, Karnıyarık, İmambayıldı, Yumurta, Sucuklu yumurta, Sucuk, Hamburger, Gözleme, Menemen, Tost, Ekmek, Peynir, Domates, Mantı
#serbet|Şerbetli miyim?|şerbet
+ Baklava, Künefe, Revani, Tulumba tatlısı
~ Trileçe, Güllaç
#cikolatali|İçimde çikolata ya da kakao var mı?|çikolata/kakao
+ Çikolata, Tiramisu
~ Waffle, Dondurma, Baklava, Lokum, Cezerye, Poğaça
#kuruyemis|İçimde ceviz, fıstık gibi kuruyemiş olur mu?|ceviz/fıstık/fındık/kuruyemiş
+ Baklava, Aşure, Cezerye
~ Künefe, Lokum, Güllaç, Pişmaniye, Çikolata, Dondurma, Waffle, Revani, Kazandibi, Midye dolma, Sütlaç, Salep, Humus, Hurma, Çiğ köfte, Yaprak sarma, Tulumba tatlısı, Boza, Poğaça
#fastfood|Fast food muyum?|fast food/fastfood/hazır yemek
+ Hamburger, Pizza, Patates kızartması
~ Döner, Lahmacun, Tost, Kumpir, Tantuni, Kokoreç, Pide, Waffle, Dondurma, Çiğ köfte
#saglikli|Sağlıklı mıyım?|sağlıklı/diyet/=vitamin/vitaminli
+ Elma, Domates, Salatalık, Enginar, Brokoli, Kereviz, Pancar, Kivi, Portakal, Avokado, Nar, Çilek, Limon, Muz, Şeftali, Üzüm, Yumurta, Mercimek çorbası, Tarhana çorbası, Kuru fasulye, Zeytin
- Hamburger, Patates kızartması, Pamuk şeker, Baklava, Künefe, Tulumba tatlısı, Waffle, Pizza, Sucuk, Çikolata, Lokum, Pişmaniye
~ *
#kis|Kışın mı akla gelirim?|kışın/=kış/kışlık
+ Salep, Boza, Portakal, Mercimek çorbası, Tarhana çorbası, Kapuska, Kereviz, Pancar, Brokoli, Nar, Kivi
- Karpuz, Limonata, Dondurma, Şeftali, Çilek, Üzüm
~ *
#yaz|Yazın mı akla gelirim?|yazın/=yaz/yazlık
+ Karpuz, Limonata, Dondurma, Şeftali, Üzüm, Ayran, Cacık
- Salep, Boza, Portakal, Mercimek çorbası, Tarhana çorbası, Kapuska, Kereviz, Pancar, Brokoli, Nar, Kivi
~ *
#ramazan|Ramazan'da öne çıkar mıyım?|ramazan/iftar/sahur
+ Güllaç, Hurma, Pide
~ *
- Hamburger, Suşi, Waffle, Tiramisu, Ananas, Avokado, Pamuk şeker, Kokoreç, Midye dolma
#sekerleme|Şekerleme miyim?|şekerleme/=şeker/=şekerim
+ Lokum, Pamuk şeker, Pişmaniye, Cezerye
~ Çikolata, Bal
#ictigimiz|Kafeinli miyim, uykuyu açar mıyım?|kafein/uyku/uyan
+ Türk kahvesi, Çay
~ Çikolata, Tiramisu
#buyuk|Tek elle kaldırması zor mu?|büyük/kocaman/=ağır
+ Karpuz
~ Ananas, Kereviz, Ekmek
#yag|Benden yağ çıkarılır mı?|=yağ/=yağım/zeytinyağ
+ Zeytin
~ Avokado, Limon, Portakal, Peynir
> Lahmacun: Limon sıkıp dürülür, ince hamur üstü kıyma / Yanında ayranla, maydanozlu
> Baklava: Kat kat yufka, fıstıklı / Antep'in şerbetli gururu
> Karpuz: Dışı yeşil, içi kırmızı / Yazın peynirle, çekirdekli dev
> Ayran: Yoğurt, su, tuz / Köpüklü, kebabın yanında içilir
> Mantı: Minik bohça, üstü yoğurtlu / Kayseri'nin kaşığa kırk sığanı
> Döner: Şişte ağır ağır pişer / Yaprak yaprak kesilir, dürüm olur
> Simit: Susamlı halka / Martılar da sever, çayla iyi gider
> Pizza: İtalyan, üçgen dilim / Yuvarlak hamur, uzayan mozzarella
> Hamburger: Yuvarlak ekmek, köfte, turşu / Patatesle menü olur
> Dondurma: Külahta yalanır / Maraş'ınki keçi sütlü, eriyen serinlik
> Çikolata: Kakaolu kare kare tablet / Sevgiliye kutuda gider
> Türk kahvesi: Cezvede köpürür, telvesi kalır / Fala bakılır, kız istemede tuzlu
> Çay: İnce belli bardakta / Rize'nin demli içeceği
> Muz: Maymun sever, soyulur / Kavisli sarı meyve, Anamur
> Elma: Newton'un başına düştü / Günde bir tane doktoru uzak tutar
> Yumurta: Rafadan, haşlama, sahanda / Tavuktan çıkar, sarısı vardır
> Makarna: Öğrencinin can dostu / Spagetti, penne, sosla yenir
> Patates kızartması: Çıtır çubuklar, ketçaplı / Hamburgerin yanına gelir
> Limon: Yüz ekşitir, salataya sıkılır / Kolonyası da olur, sarı
> Menemen: Soğanlı mı soğansız mı tartışılır / Domates, biber, yumurta sahanda
> Üzüm: Salkım salkım, bağda yetişir / Kurusu da olur, şırası da
> Portakal: Suyu sıkılır, C vitamini / Finike'nin turuncu narenciyesi
> Domates: Salça olur, menemene girer / Kırmızı, çoban salatanın başı
> Salatalık: Cacığın yeşili / Hıyar da derler, dilimi göze konur
> Ekmek: Fırından somun alınır / Dilimlenir, sofranın temeli
> Peynir: Beyazı, kaşarı, tulumu var / Farenin sevdiği, sütten yapılır
> Zeytin: Siyahı yeşili var, çekirdekli / Ege'nin ağacı, kahvaltıda
> Tost: Kaşarlı, sucuklu, makinede basılır / Ayvalık'ı meşhur
> Köfte: Yoğrulup ızgaraya atılır / İnegöl, Tekirdağ, piyazla
> Künefe: Hatay'ın sıcak peynirli tatlısı / Kadayıfı çıtır, peyniri uzar
> İskender: Pidenin üstünde döner, tereyağı / Bursa'nın yoğurtlu kebabı
> Yaprak sarma: Asma yaprağı içinde pirinç / Kalem gibi ince, zeytinyağlı
> Su böreği: Yufkası haşlanır, tepside / Peynirli maydanozlu kat kat
> Pide: Karadeniz'in kayık biçimlisi / Kıymalı, kaşarlı, yumurtalı
> Turşu: Kavanozda beklenir, ekşi / Lahana, salatalık, sirke mi limon mu
> Bal: Arının emeği / Kaymağın yanı, petekli
> Midye dolma: Kabuğuyla kaşıklanır, limonlu / Gece yarısı sayarak yenir
> Kokoreç: Yarım ekmek, bol baharat, bağırsak / Maç çıkışı ızgarada döner
> Çiğ köfte: Yoğrulur, marulla yenir / Urfa'nın isotlu, tavana atılanı
> Mercimek çorbası: Limon sıkılır, sarı kırmızı / Lokantada ilk söylenen
> İmambayıldı: Zeytinyağlı patlıcan, soğanlı / Adında din görevlisi bayılır
> Karnıyarık: Ortası açılan patlıcana kıyma / Yanına pilav cacık
> Kuru fasulye: Pilavın ezeli ortağı / Asker yemeği, soğanla
> Lokum: Pudra şekerli küp / Kahvenin yanında, Safranbolu'da
> Sütlaç: Üstü yanık, pirinçli / Hamsiköy'ün kâsedeki tatlısı
> Salep: Orkide kökünden, tarçınlı / Kışın vapurda içilir
> Şalgam suyu: Mor kırmızı, acılı / Adana kebabın yanında, havuçlu
> Kumpir: Ortaköy'de içi doldurulur / Kocaman patates, kaşar, mısır
> Çilek: Reçeli yapılır, kırmızı / Üstü benek benek, kremayla
> Nar: Tane tane ayıklanır / Ekşisi salataya, yılbaşında kırılır
> Sucuk: Mangalda cızırdar / Afyon, sarımsaklı kangal
> Pamuk şeker: Çubukta pembe bulut / Lunaparkta dağılıp yapışır
> Suşi: Japon, çubukla yenir / Pirinç, yosun, çiğ somon
> Cacık: Nane, sarımsak, yoğurt / Sulu, buzlu, salatalıklı
> Gözleme: Sacda açılır, köy kadını yapar / Ispanaklı, patatesli yufka
> Poğaça: Pastaneden sabah alınır / Yuvarlak, peynirli zeytinli
> Tantuni: Mersin'in sacda pişen dürümü / Kuşbaşından ufak et, sumaklı soğan
> Adana kebap: Zırhla çekilir, şişe sarılır / Acılı, güneyin kebabı
> Revani: İrmikli, sarı, kare kesilir / Şerbetli kek, Vefa'nın
> Şeftali: Tüylü kabuklu, sulu / Bursa'nın yaz meyvesi
> Limonata: Nane yaprağı, buz / Yazın bardakta, ekşi tatlı serinlik
> Sucuklu yumurta: Sahanda kahvaltı kralı / Afyon'un kangalı üstüne kırılır
> Waffle: Kareli sıcak hamur / Üstüne çikolata, meyve, Bebek sahili
> Humus: Nohut, tahin / Hatay'ın mezesi, ekmek banılır
> Aşure: Nuh'un gemisinden / Komşuya kâseyle dağıtılır, buğdaylı
> Kazandibi: Altı yanık muhallebi / Tencereye yapışan süt tatlısı
> Tarhana çorbası: Kurutulmuş yoğurt, un / Köyde çarşafa serilir, Maraş, Uşak
> Boza: Vefa'da leblebiyle içilir / Darıdan, koyu, tarçınlı
> Enginar: Çiçek gibi, çanağı yenir / Karaciğere iyi, Urla'nın bezelyelisi
> Avokado: Guacamole olur, kremamsı yeşil / Ortasında dev çekirdek, tosta sürülür
> Keşkek: Düğünde dövülür / Buğday ve et, tokmakla
> Cezerye: Mersin'in havuç tatlısı / Hindistan cevizli şekerleme
> Tulumba tatlısı: Yıldız ağızlı sıkılır, kızarır / Şerbete atılan parmak hamur
> Pişmaniye: Tel tel dağılır / İzmit'ten alınır, yiyen de yemeyen de pişman
> Ananas: Taç yapraklı, dikenli kabuk / Sünger Bob'un evi, tropik
> Kivi: Tüylü kahverengi, içi yeşil / Yeni Zelanda kuşunun adaşı
> Kapuska: Lahana yemeği / Trakya'da, adı Slavca
> Brokoli: Minik ağaca benzer / Çocukların kaçtığı yeşil
> Güllaç: Gül suyu, nar taneleri / İftar sofrasının sütlü yaprakları
> Trileçe: Üç sütlü, karamelli / Balkanlardan gelen ıslak kek
> Bulgur pilavı: Pirinci değil, buğdaylı, salçalı / Köylünün, çiğ köftenin de tanesi
> Pancar: Eli mor boyar / Şekeri çıkar, borç çorbası
> Kereviz: Kökü ve yaprağı kokulu / Portakallı zeytinyağlısı, seveni az
> Hurma: Oruç onunla açılır / Çölün palmiyesinden, Medine
> Tiramisu: Kedi dili, mascarpone / İtalyan, kahveli katmanlı
`;

export const ESYALAR = `
. eşya eşyayım nesne alet aletim
#ev|Evde bulunur muyum?|=evde/=evlerde/ev eşya
+ *
~ Kask, Pusula, Dürbün, Zımba, Mikroskop, Daktilo, Metronom, Abaküs, Matkap, Pergel, Kum saati, Raptiye
#elektrik|Elektrikle mi çalışırım?|elektrik/=fiş/=fişe/=fişim/=prize
+ Buzdolabı, Telefon, Televizyon, Elektrikli süpürge, Ampul, Ütü, Saç kurutma makinesi, Bulaşık makinesi, Klavye, Priz, Tost makinesi, Mikser, Hoparlör, Çamaşır makinesi, Matkap
~ Kumanda, Kol saati, Çaydanlık, Diş fırçası, Bisiklet, Kulaklık, Çalar saat, Fotoğraf makinesi, Termometre, Battaniye, Mikroskop, Metronom, Yatak, Tava, Perde, Tornavida, Daktilo, Ayna
#pil|Pille mi çalışırım?|=pil/=pille/=pilli/şarj
+ Kumanda, Telefon
~ Kol saati, Çalar saat, Kulaklık, Diş fırçası, Klavye, Hoparlör, Fotoğraf makinesi, Termometre, Metronom, Bisiklet, Matkap, Tornavida, Elektrikli süpürge
#cep|Cebe sığar mıyım?|=cebe/=cepte/=cebime/=cebe
+ Telefon, Anahtar, Kol saati, Kalem, Cüzdan, Tespih, Mandal, Cımbız, Raptiye, Ataş, Pusula, Kulaklık
~ Gözlük, Kumanda, Diş fırçası, Tarak, Çorap, Makas, Sabun, Ampul, Kaşık, Büyüteç, Tornavida, Zımba, Maket bıçağı, Pergel, Termometre, Kum saati, Çalar saat, Fotoğraf makinesi, Dürbün, Kitap, Ayna, Top, Huni
#hergun|Her gün kullanılır mıyım?|her gün/hergün/günlük/=sürekli
+ Buzdolabı, Diş fırçası, Ayna, Kumanda, Telefon, Yastık, Battaniye, Gözlük, Anahtar, Kol saati, Çaydanlık, Kaşık, Sandalye, Terlik, Masa, Yatak, Bardak, Çanta, Sabun, Tarak, Cüzdan, Perde, Halı, Duş başlığı, Priz, Tuvalet kâğıdı, Çorap, Gardırop, Tencere, Havlu, Ampul, Kalem, Televizyon
- Pusula, Dürbün, Valiz, Merdiven, Çekiç, Pergel, Daktilo, Abaküs, Matkap, Mikroskop, Kum saati, Şemsiye, Huni, Maket bıçağı, Raptiye, Zımba, Metronom, Vazo, Fotoğraf makinesi
~ *
#mutfak|Mutfakta mıyım?|mutfak/yemek yap/pişir
+ Buzdolabı, Çaydanlık, Kaşık, Bardak, Tava, Bulaşık makinesi, Termos, Tost makinesi, Mikser, Tencere, Rende, Huni, Cezve, Oklava, Sürahi
~ Masa, Sandalye, Makas, Ampul, Priz, Havlu, Sabun, Perde, Termometre, Çamaşır makinesi, Halı, Televizyon, Terlik
#banyo|Banyoda mıyım?|banyo/tuvalet/=duş/duşta/lavabo
+ Diş fırçası, Ayna, Sabun, Duş başlığı, Tuvalet kâğıdı, Çamaşır makinesi, Havlu, Şampuan, Tarak
~ Saç kurutma makinesi, Terlik, Makas, Cımbız, Ampul, Priz, Perde, Bardak, Halı, Mandal
#yatakodasi|Yatak odasında mıyım?|yatak oda
+ Yastık, Battaniye, Yatak, Gardırop, Elbise askısı, Çalar saat
~ Ayna, Terlik, Perde, Halı, Televizyon, Ampul, Priz, Tarak, Çorap, Telefon, Kitap, Gözlük, Saç kurutma makinesi, Ütü, Kol saati, Kumanda, Çanta, Valiz, Havlu, Cımbız, Sandalye, Hoparlör, Kulaklık, Masa
#okul|Okulda ya da ofiste kullanılır mıyım?|okul/ofis/kırtasiye/öğrenci
+ Kitap, Kalem, Klavye, Zımba, Raptiye, Pergel, Ataş, Abaküs, Mikroskop, Sandalye, Masa, Büyüteç, Maket bıçağı
~ Makas, Çanta, Telefon, Kulaklık, Televizyon, Hoparlör, Daktilo, Ampul, Priz, Top, Bardak, Termos, Metronom, Merdiven, Perde, Gözlük, Kol saati, Satranç takımı, Pusula, Termometre, Çaydanlık, Sabun, Tuvalet kâğıdı, Ayna, Anahtar
#metal|Metalden mi yapılırım?|metal/demir/çelik
+ Makas, Anahtar, Kaşık, Çekiç, Tava, Tencere, Cımbız, Rende, Tornavida, Cezve, Raptiye, Ataş, Bisiklet, Çaydanlık, Merdiven, Zımba, Matkap, Pergel, Maket bıçağı
~ Buzdolabı, Kol saati, Şemsiye, Ütü, Termos, Fotoğraf makinesi, Duş başlığı, Ampul, Gözlük, Sandalye, Masa, Yatak, Elbise askısı, Tost makinesi, Mikser, Hoparlör, Çamaşır makinesi, Bulaşık makinesi, Pusula, Mikroskop, Daktilo, Dürbün, Büyüteç, Çalar saat, Huni, Telefon, Kalem, Tarak, Mandal, Metronom, Televizyon, Kulaklık, Vazo, Termometre, Sürahi, Bardak, Priz, Elektrikli süpürge, Saç kurutma makinesi, Abaküs, Kum saati, Valiz
#tahta|Tahtadan mı yapılırım?|tahta/ahşap/odun
+ Oklava, Gardırop, Masa
~ Kaşık, Sandalye, Yatak, Kalem, Merdiven, Elbise askısı, Satranç takımı, Mandal, Abaküs, Tarak, Metronom, Tespih, Çekiç, Kum saati, Hoparlör, Tornavida, Ayna
#kumas|Kumaştan mı yapılırım?|kumaş/=bez/=bezden/örgü/dikil
+ Yastık, Battaniye, Perde, Halı, Çorap, Havlu, Çanta
~ Şemsiye, Terlik, Valiz, Yatak, Cüzdan, Sandalye, Kask, Kulaklık
#cam|Camdan mı yapılırım?|=cam/=camdan/=camım
+ Ayna, Bardak, Büyüteç, Kum saati
~ Gözlük, Vazo, Sürahi, Ampul, Termometre, Dürbün, Mikroskop, Telefon, Televizyon, Kol saati, Çaydanlık, Fotoğraf makinesi, Pusula, Masa, Termos, Tencere, Çalar saat, Tespih, Satranç takımı
#plastik|Plastikten mi yapılırım?|plastik
+ Diş fırçası, Kumanda, Tarak, Klavye, Mandal
~ *
- Yastık, Battaniye, Kitap, Makas, Anahtar, Ayna, Havlu, Çorap, Tuvalet kâğıdı, Sabun, Tava, Cezve, Halı, Ataş, Oklava, Perde
#kagit|Kâğıttan mı yapılırım?|kağıt
+ Kitap, Tuvalet kâğıdı
~ Kalem
#giyilir|Vücuda takılır ya da giyilir miyim?|giyil/=takılır/takılan/üstüme/vücuda/=giyer/kıyafet/aksesuar
+ Gözlük, Kol saati, Terlik, Çorap, Kask
~ Çanta, Kulaklık, Tespih, Havlu, Battaniye
#kesici|Kesici ya da sivri miyim?|kesici/keskin/=keser/sivri/=batar/kesmek
+ Makas, Maket bıçağı, Raptiye, Rende
~ Cımbız, Tornavida, Pergel, Matkap, Mikser, Kalem, Ataş, Zımba, Anahtar, Şemsiye
#buyuk|Tek kişi taşımakta zorlanır mı?|=büyük/=büyüğüm/=büyük/taşın/=ağır/=ağırım/kocaman
+ Buzdolabı, Yatak, Bulaşık makinesi, Gardırop, Çamaşır makinesi
~ Televizyon, Masa, Halı, Merdiven, Bisiklet, Valiz, Elektrikli süpürge, Hoparlör
#mobilya|Mobilya mıyım?|mobilya
+ Sandalye, Masa, Yatak, Gardırop
~ Ayna, Halı, Merdiven
#makine|Makine miyim?|makine
+ Buzdolabı, Elektrikli süpürge, Saç kurutma makinesi, Bulaşık makinesi, Tost makinesi, Mikser, Fotoğraf makinesi, Çamaşır makinesi, Matkap, Ütü, Daktilo
~ Televizyon, Telefon, Bisiklet, Kol saati, Çalar saat, Klavye, Hoparlör, Metronom, Zımba, Mikroskop
#tekerlek|Tekerleğim var mı?|teker
+ Bisiklet, Valiz, Elektrikli süpürge
~ Sandalye, Yatak, Masa, Çanta, Buzdolabı
#temizlik|Temizlikle ilgili miyim?|temiz/yıka/hijyen
+ Diş fırçası, Elektrikli süpürge, Sabun, Bulaşık makinesi, Duş başlığı, Tuvalet kâğıdı, Çamaşır makinesi, Şampuan, Havlu
~ Mandal, Tarak, Ütü, Cımbız
#tamir|Tamirat işinde kullanılır mıyım?|tamir/inşaat/usta
+ Çekiç, Tornavida, Matkap, Merdiven, Maket bıçağı
~ Makas, Kask, Cımbız, Huni, Kalem, Büyüteç
#su|Suyla ilgili miyim?|=su/=suyla/=suya/=suda/=ıslak/ıslanır/ıslanan
+ Şemsiye, Diş fırçası, Çaydanlık, Bardak, Sabun, Bulaşık makinesi, Duş başlığı, Çamaşır makinesi, Şampuan, Havlu, Sürahi, Termos, Vazo
~ Ütü, Tencere, Cezve, Huni, Tuvalet kâğıdı, Buzdolabı, Kaşık, Mandal, Tava
#sivi|İçime sıvı konur mu?|sıvı/içime su/içine su/doldurul
+ Çaydanlık, Bardak, Termos, Vazo, Tencere, Cezve, Sürahi
~ Kaşık, Ütü, Çamaşır makinesi, Bulaşık makinesi, Huni, Tava, Mikser, Termometre
#icine|İçime bir şey konur mu?|içime/içine/=saklanır/saklamak/=taşımak
+ Buzdolabı, Çaydanlık, Bardak, Çanta, Cüzdan, Valiz, Vazo, Bulaşık makinesi, Termos, Çamaşır makinesi, Gardırop, Tencere, Cezve, Sürahi, Tava, Tost makinesi
~ Ütü, Zımba, Elektrikli süpürge, Huni, Kask, Yastık, Kaşık, Terlik, Çorap, Fotoğraf makinesi, Kumanda, Telefon, Mikser, Daktilo
#ekran|Ekranım var mı?|ekran
+ Telefon, Televizyon
~ Kol saati, Çalar saat, Fotoğraf makinesi, Termometre, Buzdolabı, Bulaşık makinesi, Çamaşır makinesi, Mikroskop, Kumanda, Metronom
#ses|Ses çıkarır mıyım?|=ses/=sesim/=sesli/gürültü/müzik
+ Telefon, Televizyon, Elektrikli süpürge, Saç kurutma makinesi, Kulaklık, Çalar saat, Mikser, Hoparlör, Çamaşır makinesi, Matkap, Metronom, Daktilo, Bulaşık makinesi
~ Buzdolabı, Çaydanlık, Kol saati, Çekiç, Klavye, Fotoğraf makinesi, Zımba, Makas, Tespih, Duş başlığı, Top, Ütü, Terlik, Abaküs
#isi|Isınır ya da ısıtır mıyım?|=ısı/ısın/ısıt/=sıcak
+ Çaydanlık, Ütü, Saç kurutma makinesi, Tava, Tost makinesi, Tencere, Cezve, Battaniye
~ Ampul, Bulaşık makinesi, Çamaşır makinesi, Termos, Telefon, Televizyon, Çorap, Yastık, Yatak, Mikser, Terlik, Kaşık, Matkap, Halı
#isik|Işık verir miyim?|ışık/aydınlat
+ Ampul
~ Telefon, Televizyon, Fotoğraf makinesi, Buzdolabı, Klavye, Mikroskop, Bisiklet, Çalar saat, Kol saati, Kumanda, Priz, Ayna
#yumusak|Yumuşak mıyım?|yumuşak
+ Yastık, Battaniye, Yatak, Çorap, Havlu, Tuvalet kâğıdı, Halı
~ Perde, Terlik, Sabun, Çanta, Top, Kulaklık, Diş fırçası, Cüzdan, Sandalye
#kirilir|Düşünce kırılır mıyım?|=kırılır/kırılgan
+ Ayna, Gözlük, Bardak, Ampul, Vazo, Sürahi, Kum saati, Termometre
- Yastık, Battaniye, Çorap, Havlu, Halı, Perde, Tuvalet kâğıdı, Çekiç, Anahtar, Kaşık, Top, Kitap, Makas, Tornavida, Ataş, Cımbız, Raptiye, Yatak, Terlik, Cüzdan
~ *
#zaman|Zamanı gösterir ya da ölçer miyim?|zaman/=saat/=saati/saat göster
+ Kol saati, Çalar saat, Kum saati
~ Telefon, Metronom, Televizyon
#olcer|Bir şey ölçer miyim?|=ölçer/ölçüm/=ölçmek/=ölçerim
+ Kol saati, Termometre, Kum saati
~ Pusula, Metronom, Çalar saat, Telefon, Pergel, Kaşık, Bardak
#sac|Saçla ilgili miyim?|=saç/=saçla/=saçlar/=saça
+ Saç kurutma makinesi, Tarak, Şampuan
~ Makas, Havlu, Ayna, Cımbız
#uyku|Uykuyla ilgili miyim?|uyku/=uyur/uyurken/=yatar
+ Yastık, Battaniye, Yatak, Çalar saat
~ Perde
#oyun|Oyun ya da spor için miyim?|oyun/spor/eğlence/oyna
+ Bisiklet, Top, Satranç takımı
~ Telefon, Televizyon, Kask, Klavye, Kumanda, Kum saati
#yolculuk|Yolculukta işe yarar mıyım?|yolculuk/seyahat/tatil/kamp
+ Valiz, Pusula, Dürbün, Termos, Çanta, Fotoğraf makinesi, Telefon, Cüzdan, Gözlük, Bisiklet, Kask, Kulaklık
- Buzdolabı, Televizyon, Yatak, Gardırop, Bulaşık makinesi, Çamaşır makinesi, Halı, Perde, Masa, Vazo, Priz, Oklava, Abaküs, Daktilo, Elektrikli süpürge, Duş başlığı, Mikser, Rende
~ *
#eski|Eskiden kalma bir şey miyim?|eskiden/=eski/=antika/modası geç/=nostalji
+ Daktilo, Abaküs, Kum saati
~ Pusula, Cezve, Tespih, Çalar saat, Pergel, Oklava, Metronom, Fotoğraf makinesi, Kol saati, Satranç takımı, Raptiye
#goz|Gözle ya da görmeyle ilgili miyim?|=göz/=gözle/=göze/görme/=bakılır/=bakmak
+ Gözlük, Dürbün, Büyüteç, Mikroskop, Ayna
~ Fotoğraf makinesi, Televizyon, Ampul, Telefon, Cımbız
#ayak|Ayakla ilgili miyim?|=ayak/=ayağa/=ayakla/ayağıma
+ Terlik, Çorap
~ Bisiklet, Top, Halı
#duvar|Duvarda ya da tavanda olur muyum?|=duvar/=duvarda/=duvara/tavan/=asılır
+ Priz, Ayna, Ampul, Duş başlığı
~ Televizyon, Perde, Havlu, Halı, Termometre, Raptiye
#yazi|Yazmakla ilgili miyim?|=yazar/yazmak/=yazı/=yazılır
+ Kalem, Klavye, Daktilo
~ Kitap, Telefon, Zımba, Ataş, Pergel, Raptiye
#yuvarlak|Yuvarlak mıyım?|yuvarlak/=top
+ Top
~ Tava, Kol saati, Bardak, Tencere, Pusula, Büyüteç, Çalar saat, Ampul, Duş başlığı, Tespih, Çaydanlık, Cezve, Tuvalet kâğıdı, Ayna, Masa, Kask, Oklava, Raptiye, Halı, Hoparlör, Huni, Sürahi, Termos
#pahali|Pahalı mıyım?|pahalı/=değerli
+ Buzdolabı, Telefon, Televizyon, Bulaşık makinesi, Çamaşır makinesi, Fotoğraf makinesi, Gardırop, Mikroskop, Yatak
- Diş fırçası, Makas, Anahtar, Kaşık, Terlik, Bardak, Kalem, Ampul, Sabun, Tarak, Tuvalet kâğıdı, Çorap, Mandal, Cımbız, Rende, Raptiye, Huni, Ataş, Zımba, Priz, Oklava, Maket bıçağı, Elbise askısı, Tornavida, Pergel, Çekiç
~ *
> Şemsiye: Yağmurda açılır / Rüzgârda ters döner, otobüste unutulur
> Buzdolabı: Gece gizlice açılır, ışığı yanar / Üstünde magnet, içinde süt
> Diş fırçası: Sabah akşam ağıza girer / Macunla köpürür, üç ayda değişir
> Ayna: Sana aynen bakar / Kırılırsa yedi yıl uğursuzluk
> Kumanda: Koltuk arasında kaybolur / Kanal değiştirir
> Telefon: Elden düşmez, şarjı biter / Arar, mesaj atar, selfie çeker
> Televizyon: Karşısında çekirdek yenir / Dizi, haber, maç gösterir
> Yastık: Başının altında / Kılıfı var, savaşı yapılır
> Battaniye: Film gecesinin örtüsü / Üşüyünce üstüne çekersin
> Gözlük: Camı buğulanır / Buruna oturur, uzağı yakını netler
> Makas: İki parmakla açılır kapanır / Terzi ve berberde, keser
> Anahtar: Kapıda kalırsan çilingir gelir / Kilide girer, çevrilir
> Kol saati: Bilekte tıkırdar / Akrep, yelkovan, kayışlı
> Çaydanlık: Alt üst iki katlı / Demlik üstünde, fokurdar
> Elektrikli süpürge: Tozu yutar, gürültülü / Kediler ondan kaçar, hortumlu
> Kaşık: Çorba onunla içilir / Çatalın arkadaşı, yoğurda dalar
> Sandalye: Dört bacaklı ama yürümez / Üstüne oturulur, masanın yanında
> Kitap: Sayfa sayfa okunur / Ayracı, kapağı, yazarı vardır
> Terlik: Annenin uçan silahı / Evde ayağa geçirilir
> Bisiklet: Pedal çevrilir / İki tekerli, zinciri atar
> Masa: Etrafında yemek yenir / Örtü serilir, dört ayaklı düz
> Yatak: Sabah ayrılması zor / Üstünde çarşaf, yaylı, uyunur
> Bardak: Su içerken elinde / Çayın ince bellisi, dolar boşalır
> Çanta: Omza asılır, içi karışık / Fermuarlı, okula da gider
> Kalem: Ucu biter, silgisi olur / Deftere iz bırakır, kurşun, tükenmez
> Top: Zıplar, yuvarlanır / Futbolun olmazsa olmazı
> Ampul: Fikir gelince başında yanar / Edison, tavanda ışık
> Sabun: Köpürür, elden kayar / Mikropları kırar, banyoda kalıp
> Ütü: Gömleği düzeltir / Buharlı, kırışık düşmanı
> Saç kurutma makinesi: Sıcak hava üfler / Duştan sonra, fön çeker
> Tarak: Dişleri var ısırmaz / Saçı ayırır, düzeltir
> Cüzdan: Para ve kimlik taşır / Arka cepte, ay sonu boş
> Valiz: Havaalanında banttan alınır / Tekerlekli, tatilden önce toplanır
> Kulaklık: Kablosuzun teki kaybolur / Müziği yalnız sana duyurur
> Vazo: Çiçek konur / Orta sehpada, kırılınca suç kedide
> Perde: Güneşi keser, pencerede / Tiyatroda da açılır, tül
> Merdiven: Altından geçmek uğursuz / Basamak basamak yükseltir
> Çekiç: Çivi çakar / Thor'un silahı, parmağa vurur
> Tava: Yumurta kırılır, yapışmaz / Saplı, ocakta cızırdatır
> Bulaşık makinesi: Tabakları köpürtür / Tablet atılır, dizmesi tartışma çıkarır
> Termos: Sıcağı saklar / Piknikte çay taşır
> Klavye: Q ya da F olur / Harflere basarsın, bilgisayara bağlı
> Çalar saat: Sabahın en sevilmeyen sesi / Ertele düğmesi vardır
> Elbise askısı: Dolapta omuz gibi durur / Gömlek ona takılır
> Halı: Uçanı masalda / Yere serilir, püsküllü, Isparta
> Duş başlığı: Yukarıdan yağdırır / Banyoda şarkıya eşlik eder, delikli
> Priz: İki deliklidir, duvarda / Şarj aleti ona takılır, çocuk kapağı
> Tuvalet kâğıdı: Rulo, pandemide kapışıldı / Bitince seslenirsin
> Çorap: Teki hep kaybolur / Ayakkabının içinde, deliği utandırır
> Tost makinesi: Kaşarı eritir / İki sıcak plaka, ekmeği basar
> Mikser: Çırpar, yumurta köpürtür / Kek yaparken döner
> Hoparlör: Müziği yükseltir / Bas verir, komşuyu kızdırır, bluetooth
> Fotoğraf makinesi: Peynir de / Flaş patlar, lensi vardır
> Satranç takımı: Şah mat / Otuz iki taş, kale, piyon
> Gardırop: Giyecek bir şeyim yok dedirtir / Kapaklı, Narnia'ya açılır
> Çamaşır makinesi: Döner döner sıkar / Çorap yutar, deterjan ister
> Tencere: Kapağını bulur / İki kulplu, dolma pişer
> Havlu: Duştan sonra sarılınır / Kurutur, plajda serilir, ringe atılır
> Şampuan: Gözü yakar / Saça sürülür, kepek düşmanı
> Kask: Motorcunun canı / Başı korur, çeneden bağlanır
> Pusula: Kuzeyi gösterir / İzcinin ibresi, yön bulur
> Dürbün: Uzağı yaklaştırır / İki gözle bakılır, kuş gözlemcisinde
> Mandal: Çamaşırı ipe tutturur / Yaylı küçük kıskaç, balkonda
> Cımbız: Kaş alır / Kıymık çıkarır, minik maşa
> Rende: Havucu, kaşarı ufalar / Delikli, parmağa dikkat
> Tespih: Tane tane çekilir / Otuz üçlük, elde şıkırdar
> Termometre: Koltuk altında bekler / Ateşin kaç, derece
> Büyüteç: Karıncayı kocaman yapar / Dedektif elinde, saplı mercek
> Zımba: Kâğıtları tel ile tutturur / Tık diye basılır, ofiste
> Huni: Şişeye doldururken / Koni biçimli, delinin başında çizilir
> Tornavida: Vidayı döndürür / Yıldız ya da düz uçlu
> Cezve: Köpüğü taşırma / Ocakta küçük saplı, kahve
> Matkap: Pazar sabahı komşuda / Duvarı deler, uçları var
> Raptiye: Panoya kâğıt tutturur / Minik, sandalyede tuzak
> Kum saati: Ters çevrilince akar / İnce belli, süre tutar, cam
> Mikroskop: Bakteriyi gösterir / Laboratuvarda lam lamel
> Pergel: Daire çizer / Bir bacağı sivri, geometri
> Daktilo: Eski yazarın tuşları / Şaryosu kayar, çıt çıt yazar
> Abaküs: Boncuklu sayma / Hesap makinesinin atası, ilkokulda
> Oklava: Yufka açar / Uzun ince sopa, babaanneden kork
> Maket bıçağı: Ucu kırılarak yenilenir / Karton keser, sürgülü falçata
> Metronom: Tik tak tempo tutar / Piyanonun üstünde sallanır
> Ataş: Bükülmüş tel, kâğıt birleştirir / Word'ün eski yardımcısı
> Sürahi: Sofrada su ondan dökülür / Kulplu, bardaktan büyük
`;

export const YERLER = `
. yer yerim yeri
#turkiye|Türkiye'de miyim?|türkiye/türkiyede/yurt içi/yurtiçi/ülkemiz
+ Türkiye, İstanbul, Antalya, Ankara, İzmir, Trabzon, Adana, Muğla, Marmaris, Kapadokya, Bodrum, Gaziantep, Konya, Pamukkale, Çanakkale, Bursa, Eskişehir, Safranbolu, Fethiye, Diyarbakır, Kayseri, Samsun, Kars, Mardin, Rize, Van, Edirne, Bolu, Sinop, Artvin, Şanlıurfa
#yurtdisi|Yurt dışında mıyım?|yurt dış/yurtdış/yabancı
+ *
- @turkiye
#ulke|Bir ülke miyim?|=ülke/=ülkesi/=ülkeyim/=devlet/=devletim
+ Türkiye, Japonya, Mısır, İtalya, İspanya, Çin, Brezilya, Almanya, Hindistan, Fransa, İngiltere, Rusya, Yunanistan, Meksika, Avustralya, Kanada, Arjantin, İsviçre, Norveç, Güney Kore, Tayland, Portekiz, İsveç, Hollanda, Endonezya, İzlanda, Fas, Küba, Peru, Maldivler, Madagaskar, Kenya, Finlandiya, Nepal, Danimarka, Vietnam, Şili, Singapur, Moğolistan
#sehir|Şehir miyim?|şehir/şehri/=kent
+ *
- @ulke
~ Singapur, Kapadokya, Pamukkale, Safranbolu, Marmaris, Bodrum, Fethiye
#il|Türkiye'nin bir ili miyim?|=il/=ilim/=ili/=ilçe/=ilçeyim
+ İstanbul, Antalya, Ankara, İzmir, Trabzon, Adana, Muğla, Gaziantep, Konya, Çanakkale, Bursa, Eskişehir, Diyarbakır, Kayseri, Samsun, Kars, Mardin, Rize, Van, Edirne, Bolu, Sinop, Artvin, Şanlıurfa
#deniz|Denize kıyım var mı?|deniz/sahil/=kıyı/plaj/=kıyım/okyanus
+ *
- Paris, Ankara, Kapadokya, Gaziantep, Konya, Pamukkale, Eskişehir, İsviçre, Safranbolu, Berlin, Diyarbakır, Kayseri, Kars, Prag, Viyana, Mardin, Van, Nepal, Budapeşte, Şanlıurfa, Moğolistan
~ Roma, Londra, Amsterdam, Bolu, Lizbon, Edirne, Atina, Tokyo
#avrupa|Avrupa'da mıyım?|avrupa
+ Paris, İtalya, Londra, İspanya, Almanya, Roma, Fransa, İngiltere, Amsterdam, Venedik, Barselona, Yunanistan, İsviçre, Norveç, Portekiz, İsveç, Hollanda, Berlin, Atina, İzlanda, Prag, Viyana, Lizbon, Finlandiya, Budapeşte, Danimarka, Edirne
~ Türkiye, İstanbul, Rusya, Çanakkale
#asya|Asya'da mıyım?|asya
+ Japonya, Çin, Hindistan, Dubai, Tokyo, Güney Kore, Tayland, Endonezya, Maldivler, Nepal, Vietnam, Singapur, Moğolistan, @turkiye, !Türkiye, !İstanbul, !Çanakkale, !Edirne
~ Türkiye, İstanbul, Rusya, Çanakkale, Mısır
#afrika|Afrika'da mıyım?|afrika
+ Mısır, Fas, Madagaskar, Kenya
#amerika|Amerika kıtasında mıyım?|amerika
+ New York, Brezilya, Meksika, Kanada, Arjantin, Los Angeles, Küba, Peru, Şili
#guneyamerika|Güney Amerika'da mıyım?|güney amerika/latin
+ Brezilya, Arjantin, Peru, Şili
#abd|Amerika Birleşik Devletleri'nde miyim?|=abd/=abdde/birleşik devlet
+ New York, Los Angeles
#ada|Ada mıyım?|=ada/=adayım/=adası/adalar
+ Japonya, İngiltere, Endonezya, İzlanda, Küba, Maldivler, Madagaskar, Singapur
~ Avustralya, Danimarka, Yunanistan
#baskent|Başkent miyim?|başkent
+ Paris, Londra, Ankara, Roma, Amsterdam, Tokyo, Berlin, Atina, Prag, Viyana, Lizbon, Budapeşte
~ Singapur
#sicak|Sıcak iklimli miyim?|=sıcak/=sıcağım/sıcak iklim/tropik
+ Mısır, Antalya, Brezilya, Hindistan, Adana, Muğla, Marmaris, Bodrum, Meksika, Avustralya, Gaziantep, Dubai, Tayland, Fethiye, Diyarbakır, Endonezya, Fas, Küba, Maldivler, Madagaskar, Mardin, Kenya, Vietnam, Singapur, Şanlıurfa, İspanya, İzmir, Los Angeles, Atina, Yunanistan
- Rusya, Kanada, İsviçre, Norveç, İsveç, Kars, İzlanda, Finlandiya, Danimarka, Moğolistan, Bolu, Londra, Berlin, Prag, Almanya, İngiltere, Hollanda, Amsterdam, Nepal
~ *
#soguk|Soğuk iklimli miyim?|soğuk/=karlı/=kar
+ Rusya, Kanada, İsviçre, Norveç, İsveç, Kars, İzlanda, Finlandiya, Moğolistan
- @sicak
~ *
#karadeniz|Karadeniz'de miyim?|karadeniz
+ Trabzon, Samsun, Rize, Bolu, Sinop, Artvin, Safranbolu
~ Türkiye, İstanbul, Rusya
#akdeniz|Akdeniz'e kıyım var mı?|akdeniz
+ Türkiye, Antalya, Adana, Mısır, İtalya, İspanya, Fransa, Yunanistan, Barselona, Fas, Fethiye, Marmaris, Muğla
~ Roma, Venedik, Atina
#ege|Ege'de miyim?|=ege/egede/egeli
+ İzmir, Muğla, Marmaris, Bodrum, Yunanistan, Atina, Pamukkale, Fethiye
~ Türkiye, Çanakkale
#marmara|Marmara Bölgesi'nde miyim?|marmara/trakya
+ İstanbul, Bursa, Çanakkale, Edirne
~ Türkiye
#icanadolu|İç Anadolu'da mıyım?|iç anadolu
+ Ankara, Kapadokya, Konya, Eskişehir, Kayseri
~ Türkiye
#dogu|Doğu ya da Güneydoğu Anadolu'da mıyım?|=doğu/=doğuda/doğu anadolu/güneydoğu
+ Gaziantep, Diyarbakır, Kars, Mardin, Van, Şanlıurfa
~ Türkiye
#anadolu|Anadolu'da mıyım?|anadolu
+ @turkiye, !Edirne, !İstanbul, !Türkiye, !Çanakkale
~ İstanbul, Türkiye, Çanakkale
#musluman|Nüfusumun çoğu Müslüman mı?|müslüman/islam
+ @turkiye, Mısır, Dubai, Endonezya, Fas, Maldivler
- Paris, İtalya, Londra, İspanya, Almanya, Roma, Fransa, İngiltere, Japonya, Çin, New York, Brezilya
#ingilizce|İngilizce mi konuşulur bende?|ingilizce
+ Londra, New York, İngiltere, Avustralya, Los Angeles
~ Kanada, Singapur, Hindistan, Kenya
#ispanyolca|İspanyolca mı konuşulur bende?|ispanyolca
+ İspanya, Meksika, Arjantin, Küba, Peru, Şili, Barselona
#kalabalik|Kalabalık mıyım?|kalabalık/nüfus
+ İstanbul, Çin, Hindistan, Tokyo, New York, Brezilya, Endonezya, Japonya, Rusya, Londra, Mısır, Meksika, Los Angeles, Türkiye
- Safranbolu, İzlanda, Kars, Artvin, Sinop, Bolu, Maldivler, Moğolistan, Pamukkale
~ *
#tatil|Deniz tatili için gidilir miyim?|deniz tatil/tatil/yazlık/güneşlen
+ Antalya, Muğla, Marmaris, Bodrum, Fethiye, Maldivler, Yunanistan, İspanya, Tayland, Barselona, Küba, Türkiye, İtalya, Portekiz, Endonezya, Brezilya, Dubai, İzmir
- Ankara, Konya, Kayseri, Kars, Moğolistan, Nepal, Berlin, Prag, Viyana, Budapeşte, Diyarbakır, Eskişehir, Gaziantep, Mardin, Şanlıurfa, İsviçre, Kapadokya, Finlandiya, İzlanda, Safranbolu, Londra, Paris, Bolu
~ *
#komsu|Türkiye'nin komşusu muyum?|komşu/sınır
+ Yunanistan
~ Rusya
#ab|Avrupa Birliği'nde miyim?|avrupa birliği/=ab/=abde
+ Paris, İtalya, İspanya, Almanya, Roma, Fransa, Amsterdam, Venedik, Barselona, Yunanistan, Portekiz, İsveç, Hollanda, Berlin, Atina, Prag, Viyana, Lizbon, Finlandiya, Budapeşte, Danimarka
#dunyakupasi|Futbolda Dünya Kupası kazandım mı?|dünya kupası/dünya kupasını
+ İtalya, İspanya, Brezilya, Almanya, Fransa, İngiltere, Arjantin
#kirmizibayrak|Bayrağımda kırmızı var mı?|bayrak/bayrağ
+ Türkiye, Japonya, Mısır, İtalya, İspanya, Çin, Almanya, Fransa, İngiltere, Rusya, Meksika, Avustralya, Kanada, İsviçre, Norveç, Güney Kore, Tayland, Portekiz, Hollanda, Endonezya, İzlanda, Fas, Küba, Peru, Maldivler, Madagaskar, Kenya, Nepal, Danimarka, Vietnam, Şili, Singapur, Moğolistan
- Brezilya, Hindistan, Yunanistan, Arjantin, İsveç, Finlandiya
? *
#kral|Kralım, kraliçem ya da imparatorum var mı?|=kral/=kralı/=kralım/kraliçe/krallık/imparator
+ Japonya, İspanya, İngiltere, Norveç, Tayland, İsveç, Hollanda, Fas, Danimarka
~ Londra, Amsterdam, Barselona, Tokyo, Avustralya, Kanada, Dubai
#yemek|Yemeğiyle ünlü müyüm?|yemek/yemeğ/mutfağ/lezzet
+ Gaziantep, İtalya, Adana, Meksika, Japonya, Fransa, Kayseri, Türkiye, Çin, Hindistan, Şanlıurfa, Tayland, Bursa, Diyarbakır, Bolu, Roma, Trabzon
~ *
#nehir|İçimden ünlü bir nehir geçer mi?|nehir/=ırmak/nehri
+ Paris, Londra, Roma, Mısır, Budapeşte, Prag, Viyana, Berlin, Brezilya, Edirne, Diyarbakır, Adana, Eskişehir, New York, Fransa, Almanya, Çin, Hindistan, Lizbon, Rusya, Türkiye, İtalya
~ *
#kule|Ünlü bir kulem var mı?|kule
+ Paris, Fransa, İstanbul, Londra, İtalya, Dubai, Tokyo, İngiltere, Kanada, Berlin, Türkiye, Ankara, Japonya, Almanya
~ *
#gol|Gölümle mi bilinirim?|=göl/=gölü/=gölüm/=gölümle
+ Van, Bolu, Trabzon, Kenya, Finlandiya, Kanada, İsviçre
~ *
#dag|Dağlık mıyım?|=dağ/=dağlık/=dağım/=dağlar/=dağları
+ Nepal, İsviçre, Peru, Şili, Artvin, Rize, Trabzon, Norveç, Bursa, Kayseri, Türkiye, Japonya, İzlanda, Van, Kars, Bolu
- Hollanda, Amsterdam, Venedik, Maldivler, Danimarka, Londra, Paris, Berlin, Singapur, Edirne
~ *
#col|Çölüm var mı?|=çöl/=çölüm/çölde
+ Mısır, Dubai, Fas, Moğolistan, Avustralya, Çin, Şili, Peru, Meksika, Kenya, Hindistan, Arjantin
~ Los Angeles, İspanya
#piramit|Piramidim var mı?|pirami
+ Mısır, Meksika
~ Paris, Peru
#cay|Çayımla mı ünlüyüm?|=çay/=çayım/=çayımla
+ Rize, Hindistan, Çin, Kenya
~ İngiltere, Japonya, Türkiye, Londra, Trabzon, Artvin, Fas
#kanal|Kanallarımla mı ünlüyüm?|kanal
+ Venedik, Amsterdam, Hollanda
~ Mısır
#cokbuyuk|Yüzölçümüm çok mu büyük?|yüzölçüm/=büyük/=büyüğüm/geniş
+ Rusya, Çin, Kanada, Brezilya, Avustralya, Hindistan, Arjantin
- Singapur, Maldivler, Venedik, Safranbolu, Danimarka, Hollanda, İsviçre, Pamukkale, Amsterdam, Atina, Lizbon, Paris
~ *
#kuzey|İskandinav mıyım?|iskandinav/kuzey ülke
+ Norveç, İsveç, Danimarka
~ Finlandiya, İzlanda
#guneyyarim|Güney yarım kürede miyim?|güney yarım
+ Avustralya, Arjantin, Madagaskar, Şili, Peru
~ Brezilya, Endonezya, Kenya, Maldivler
#osmanlibaskent|Osmanlı'ya başkentlik yaptım mı?|osmanlı
+ İstanbul, Bursa, Edirne
> Türkiye: İki kıtaya yayılan ay yıldızlı / Çay, kebap, Anadolu
> İstanbul: Boğazı, Kız Kulesi / Martısı ve trafiği bol, iki yakalı
> Paris: Eyfel'in altında kruvasan / Aşıklar kenti, Louvre
> Japonya: Sakura, samuray / Güneşin doğduğu ada, suşi
> Mısır: Piramitler, Nil / Firavun ve sfenks, patlatılanı da var
> İtalya: Çizmeye benzer / Pizza, makarna, Pisa
> Antalya: Düden, Kaleiçi, Konyaaltı / Turizmin başı, seralar
> Londra: Big Ben, iki katlı kırmızı otobüs / Thames, metrosu yaşlı
> İspanya: Flamenko, boğa güreşi / Real Madrid, siesta
> Çin: Seddi uzaydan konuşulur / Panda, ejderha, Pekin
> New York: Özgürlük Heykeli / Sarı taksi, Times Meydanı, Manhattan
> Ankara: Anıtkabir / Simidi, kedisi, meclisi
> İzmir: Saat kulesi, boyoz / Kordon, gevrek, çiğdem
> Brezilya: Samba, karnaval / Amazon, beş yıldızlı forma, Rio
> Almanya: Berlin, otoban, sosis / Gurbetçilerin yolu, BMW
> Roma: Kolezyum, Trevi çeşmesi / Bütün yollar ona çıkar, Vatikan
> Hindistan: Tac Mahal, köri / Bollywood, kutsal inek
> Trabzon: Uzungöl, Sümela / Bordo mavi, hamsi, Akçaabat
> Fransa: Kruvasan, peynir, şarap / Mavi beyaz kırmızı, horoz
> İngiltere: Kraliyet, beş çayı / Beatles, Premier Lig
> Rusya: Matruşka, Kızıl Meydan / En geniş ülke, Sibirya
> Adana: Şalgam, kebap, Seyhan / 01 plaka, taş köprü, sıcak
> Muğla: Bodrum, Datça ona bağlı / 48 plaka, begonvil
> Marmaris: Gemi yaptı da battı derler / İçmeler, marina, çam balı
> Kapadokya: Sıcak hava balonu, peribacası / Nevşehir, yer altı şehri
> Bodrum: Kale, begonvil, bar sokağı / Halikarnas, beyaz ev, mandalina
> Amsterdam: Bisiklet ve lale / Kanallar, Anne Frank, Van Gogh müzesi
> Venedik: Gondolla gezilir / Maske karnavalı, San Marco
> Barselona: Gaudi, La Sagrada Familia / Messi'nin eski takımı, Katalan
> Yunanistan: Santorini, sirtaki / Ege'nin öbür yakası, Zeus
> Meksika: Sombrero, taco / Kaktüs, ölüler günü, tekila
> Avustralya: Kanguru, koala / Sidney opera binası
> Kanada: Akçaağaç yaprağı / Niagara, buz hokeyi, Toronto
> Arjantin: Tango, Messi / Buenos Aires, Maradona
> Gaziantep: Baklava, Zeugma / Fıstık, katmer, 27 plaka
> Konya: Mevlana, sema / Etli ekmek, en geniş il
> Pamukkale: Bembeyaz traverten / Denizli'nin sıcak suyu, Hierapolis
> Çanakkale: Truva atı, şehitlik / 1915 köprüsü, aynalı çarşı
> Dubai: Burç Halife / Palmiye ada, lüks arabalı çöl
> Bursa: Uludağ, İskender / Yeşil, kestane şekeri, Cumalıkızık
> Eskişehir: Porsuk, gondol, öğrenci / Odunpazarı, çi börek, lületaşı
> Tokyo: Shibuya kavşağı / Neonlu, metrosu tıklım, anime
> İsviçre: Çikolata, saat, banka / Alp'ler, çakı, tarafsız
> Norveç: Fiyort, somon / Oslo, viking, kuzey ışığı
> Güney Kore: K-pop, kimchi / Seul, Gangnam, Kore dizisi
> Tayland: Bangkok, tuk tuk / Phuket, fil, masaj
> Safranbolu: Ahşap Osmanlı evleri / Karabük, lokum, mor çiçek
> Portekiz: Ronaldo, fado / Lizbon, Porto, denizci kâşifler
> İsveç: IKEA, ABBA / Stockholm, köfte, Volvo
> Hollanda: Yel değirmeni, lale / Turuncu forma, bisiklet
> Berlin: Duvarı yıkıldı / Brandenburg kapısı, Alman, dönerci
> Atina: Akropolis, Parthenon / Sokrates, ilk modern olimpiyat
> Fethiye: Ölüdeniz, yamaç paraşütü / Kelebekler Vadisi, kaya mezarı
> Diyarbakır: Surlar, dev karpuz / On gözlü köprü, Dicle
> Kayseri: Pastırma, mantı, Erciyes / Pazarlıkçı esnaf, 38
> Samsun: 19 Mayıs / Bandırma vapuru, pide, tütün
> Kars: Doğu Ekspresi, gravyer / Ani harabeleri, kaz
> Los Angeles: Hollywood tepesi / Oscar töreni, Kaliforniya
> Endonezya: Bali / Komodo ejderi, binlerce ada, Cakarta
> İzlanda: Gayzer, volkan, buzul / Reykjavik, az nüfus, futbolda viking alkışı
> Fas: Kazablanka, tajin / Marakeş, Atlas aslanları
> Küba: Puro, klasik araba / Havana, Che, salsa
> Prag: Karl Köprüsü, astronomik saat / Çek, Kafka
> Viyana: İki kez kuşatıldı / Vals, şnitzel, Mozart
> Peru: Machu Picchu / Lama, İnka, Lima
> Maldivler: Su üstü bungalov / Balayı adası, atol, mercan
> Madagaskar: Lemur, baobab / Animasyon filminin adı, dev ada
> Mardin: Taş evler, Dara / Süryani, telkâri, Mezopotamya'ya bakar
> Rize: Çay bahçesi / Ayder, laz, en yağışlı
> Van: Bir gözü mavi kedisi / Akdamar, inci kefali, kahvaltı
> Edirne: Selimiye, ciğer / Kırkpınar, sınır kapısı
> Lizbon: Sarı tramvay / Belem tatlısı, yokuşlu, fado
> Kenya: Safari, Masai / Nairobi, maratoncu
> Finlandiya: Noel Baba'nın köyü, sauna / Nokia, bin göl, Helsinki
> Nepal: Everest / Katmandu, dikdörtgen olmayan bayrak
> Budapeşte: Tuna, zincirli köprü / Macar, gulaş, kaplıca
> Danimarka: LEGO, Andersen / Kopenhag, küçük deniz kızı
> Vietnam: Pho çorbası, koni şapka / Hanoi, motosiklet seli
> Şili: Upuzun incecik ülke / Atakama, Santiago, Neruda
> Singapur: Marina Bay, sakız yasak / Aslan balık heykeli, şehir devlet
> Bolu: Abant, Yedigöller / Mengen aşçıları, tüneli, Köroğlu
> Sinop: En mutlu il, tarihi cezaevi / Diyojen, en kuzey uç
> Artvin: Karagöl, boğa güreşi / Yusufeli barajı, Macahel, Gürcistan'a komşu
> Şanlıurfa: Göbeklitepe, balıklı göl / İsot, peygamberler şehri
> Moğolistan: Cengiz Han, yurt çadırı / Gobi, bozkır, Ulan Batur
`;

export const YILBASI = `
. yılbaşı yılbaşında şey
#canli|Canlı mıyım?|=canlı/=canlıyım/nefes al
+ Ren geyiği
~ Noel Baba, Elf, Ökse otu, Yılbaşı ağacı, Çam iğnesi, Kış uykusu, Kardan adam
#kisi|Bir kişi ya da karakter miyim?|=kişi/=kişiyim/insan/karakter/=biri
+ Noel Baba, Elf
~ Kardan adam, Ren geyiği
#yenir|Yenir ya da içilir miyim?|=yenir/=içilir/yiyecek/=yenen/yenil/içecek/yemek
+ Hindi dolması, Kestane kebabı, Yılbaşı pastası, Kuruyemiş, Sıcak çikolata, Zencefilli kurabiye, Mandalina, Yılın ilk kahvaltısı
~ Yılbaşı sofrası, Havuç burun, Hediye paketi, Buz sarkıtı
#tatli|Tatlı mıyım?|=tatlı/=tatlıyım/şekerli
+ Yılbaşı pastası, Sıcak çikolata, Zencefilli kurabiye, Mandalina
~ Yılbaşı sofrası, Yılın ilk kahvaltısı, Kestane kebabı
#ev|Evde bulunur muyum?|=evde/=evlerde/ev içi/=içeride
+ Hindi dolması, Yılbaşı ağacı, Hediye paketi, Tombala, Takvim, Kırmızı çorap, Atkı, Eldiven, Bere, Yılbaşı pastası, Yılbaşı sofrası, Kış botu, Mont, Yıldız süsü, Işıklı süsler, Kuruyemiş, Sıcak çikolata, Zencefilli kurabiye, Mandalina, Yılbaşı pijaması, Kar küresi, Kapı süsü, Yeni ajanda, Termal içlik, Yılın ilk kahvaltısı, Balon
~ Kestane kebabı, Piyango bileti, Konfeti, Parti düdüğü, Parti şapkası, Kartpostal, Şömine, Çam kozalağı, Baca, Çan, Hediye listesi, Kar maskesi, Kayak, Soba, Fotoğraf köşesi, Yılbaşı şarkı listesi, Hediye değişim fişi, Kırmızı kurdele, Kar küreği, Çam iğnesi, Çinko, Yılbaşı gecesi, Geri sayım, Maytap, Hediye çekilişi, Yılbaşı özel programı, Son dakika hediyesi, Kızak, Noel Baba'nın çuvalı, Ökse otu, Kar lastiği, Havuç burun
#soguk|Soğuk muyum?|=soğuk/=soğuğum/=buz/=buzdan/üşüt
+ Kardan adam, Kar topu, Kar yağışı, Kar tanesi, Buz sarkıtı, Buz pisti, Kuzey Kutbu, Kar fırtınası
~ Aralık ayı, Ocak ayı, Kızak, Kayak, Yılbaşı gecesi, Gece yarısı, Kar küreği, Havuç burun, Yılın son günü, Kar tatili, Ren geyiği, Times Meydanı
#sicak|Sıcak mıyım ya da ısıtır mıyım?|sıcak/ısıt/=sıcağım
+ Kestane kebabı, Atkı, Eldiven, Bere, Mont, Sıcak çikolata, Şömine, Soba, Termal içlik, Kış botu, Hindi dolması
~ Kırmızı çorap, Yılbaşı pijaması, Baca, Kar maskesi, Yılbaşı sofrası, Maytap, Zencefilli kurabiye, Yılın ilk kahvaltısı, Işıklı süsler, Kış uykusu
#giyilir|Giyilir ya da takılır mıyım?|giyil/=takılır/=giyer/kıyafet/=takarız/=giyeriz
+ Kırmızı çorap, Atkı, Eldiven, Bere, Kış botu, Mont, Parti şapkası, Yılbaşı pijaması, Kar maskesi, Termal içlik
~ Kayak, Kar lastiği, Kırmızı kurdele
#sus|Süs müyüm?|süs/dekor
+ Yılbaşı ağacı, Yıldız süsü, Işıklı süsler, Kapı süsü, Konfeti, Balon, Kırmızı kurdele, Kar küresi, Çam kozalağı, Ökse otu
~ Kırmızı çorap, Çan, Kardan adam, Hediye paketi, Fotoğraf köşesi, Kar tanesi, Parti şapkası, Şömine, Buz sarkıtı, Kartpostal, Zencefilli kurabiye, Havuç burun
#isik|Işık saçar mıyım?|ışık/=parlar/parlak/=parlarım
+ Havai fişek, Işıklı süsler, Maytap
~ Yılbaşı ağacı, Yıldız süsü, Şömine, Times Meydanı, Konfeti, Kar küresi, Fotoğraf köşesi, Yılbaşı gecesi, Soba, Kapı süsü, Kar tanesi
#ses|Ses çıkarır mıyım?|=ses/=sesim/=sesli/gürültü/müzik
+ Havai fişek, Parti düdüğü, Çan, Maytap, Yılbaşı şarkı listesi, Yılbaşı özel programı
~ Geri sayım, Noel Baba, Balon, Şömine, Kar fırtınası, Yılbaşı gecesi, Times Meydanı, Tombala, Ren geyiği, Soba, Elf, Çinko
#tutulur|Elle tutulur muyum?|elle tut/=tutulur/dokunul/=somut/=eşya/=eşyayım/=nesne
+ *
- Geri sayım, Yılbaşı gecesi, Gece yarısı, Yeni yıl dileği, Yeni yıl kararları, Yılbaşı özel programı, Aralık ayı, Ocak ayı, Kuzey Kutbu, Kar tatili, Yılın son günü, Kış uykusu, Kar fırtınası, Hediye çekilişi, Yılbaşı alışverişi, Times Meydanı, Yılbaşı şarkı listesi
~ Kar yağışı, Yeni yıl mesajı, Noel Baba, Ren geyiği, Elf, Çinko, Fotoğraf köşesi, Yılbaşı sofrası, Buz pisti, Baca, Yılın ilk kahvaltısı
#zaman|Bir zaman dilimi miyim?|zaman/=gün/=günüm/=tarih/=saat/=ay/=ayım
+ Yılbaşı gecesi, Gece yarısı, Aralık ayı, Ocak ayı, Kar tatili, Yılın son günü
~ Geri sayım, Takvim, Yılın ilk kahvaltısı, Kış uykusu
#etkinlik|Yapılan bir etkinlik miyim?|etkinlik/=olay/=olayım/aktivite/yapılan
+ Geri sayım, Hediye çekilişi, Yılbaşı alışverişi, Yılbaşı gecesi
~ Tombala, Yılbaşı özel programı, Kayak, Kar topu, Yılın ilk kahvaltısı, Yılbaşı sofrası, Kış uykusu, Kar tatili, Yeni yıl dileği, Yeni yıl kararları, Yılın son günü, Fotoğraf köşesi, Buz pisti, Çinko, Havai fişek, Kar yağışı, Kar fırtınası
#yer|Bir yer miyim?|=yer/=yerim/=mekan/gidilen
+ Times Meydanı, Buz pisti, Kuzey Kutbu, Fotoğraf köşesi
~ Baca, Şömine, Yılbaşı sofrası
#disarida|Dışarıda mı görülürüm?|dışarı/açık hava/sokakta
+ Kardan adam, Kar topu, Kar yağışı, Kızak, Ren geyiği, Kar tanesi, Baca, Buz sarkıtı, Kayak, Times Meydanı, Buz pisti, Kuzey Kutbu, Kar küreği, Kar lastiği, Kar fırtınası, Havai fişek, Çam kozalağı, Kış uykusu
~ *
- Tombala, Hindi dolması, Yılbaşı pastası, Yılbaşı sofrası, Yılbaşı pijaması, Yılbaşı özel programı, Kuruyemiş, Zencefilli kurabiye, Şömine, Soba, Takvim, Yeni ajanda, Kar küresi, Hediye listesi
#kar|Karla ilgili miyim?|=kar/=karla/=kardan/=karlı/=karım
+ Kardan adam, Kar topu, Kızak, Kar yağışı, Kar tanesi, Kar küresi, Kayak, Kar küreği, Kar lastiği, Kar fırtınası, Kar tatili, Havuç burun, Kar maskesi, Kış botu
~ Mont, Bere, Atkı, Eldiven, Ren geyiği, Noel Baba, Buz sarkıtı, Kuzey Kutbu, Termal içlik, Aralık ayı, Ocak ayı, Buz pisti, Yılbaşı ağacı
#kayar|Üstünde ya da benimle kayılır mı?|kayıl/=kayar/=kaymak
+ Kızak, Kayak, Buz pisti
~ Kar yağışı, Kar topu
#gokten|Gökyüzünde görülür müyüm?|=gök/gökyüzü/gökten/havada
+ Havai fişek, Kar yağışı, Kar tanesi, Kar fırtınası
~ Balon, Konfeti, Yıldız süsü, Noel Baba, Ren geyiği, Kızak, Maytap
#hediye|Hediyeyle ilgili miyim?|hediye
+ Noel Baba, Hediye paketi, Hediye çekilişi, Noel Baba'nın çuvalı, Hediye listesi, Yılbaşı alışverişi, Son dakika hediyesi, Hediye değişim fişi, Kırmızı kurdele
~ Yılbaşı ağacı, Kırmızı çorap, Elf, Atkı, Eldiven, Bere, Kar küresi, Ren geyiği, Yılbaşı gecesi, Kızak, Baca, Yeni ajanda, Yılbaşı pijaması
#oyun|Oyun ya da şans işi miyim?|=oyun/=oyunum/şans/oynan/kazan
+ Tombala, Piyango bileti, Hediye çekilişi, Çinko
~ Kar topu, Ökse otu
#noelbaba|Noel Baba'yla ilgili miyim?|=noel/=noelle
+ Noel Baba, Ren geyiği, Kızak, Kırmızı çorap, Baca, Elf, Noel Baba'nın çuvalı, Kuzey Kutbu, Hediye listesi, Hediye paketi
~ Yılbaşı ağacı, Şömine, Çan, Kapı süsü, Zencefilli kurabiye, Yıldız süsü, Yılbaşı gecesi, Ökse otu
#kirmizi|Kırmızı mıyım?|kırmızı
+ Noel Baba, Kırmızı çorap, Kırmızı kurdele, Noel Baba'nın çuvalı
~ Hediye paketi, Atkı, Eldiven, Bere, Balon, Mont, Yılbaşı pijaması, Kapı süsü, Kızak, Konfeti, Parti şapkası, Işıklı süsler, Yılbaşı sofrası, Yılbaşı pastası, Elf, Kar küresi, Maytap, Kartpostal, Kar küreği, Parti düdüğü, Piyango bileti, Kış botu, Yeni ajanda, Ökse otu, Havai fişek, Soba, Hindi dolması, Yılbaşı ağacı
#beyaz|Beyaz mıyım?|beyaz/bembeyaz
+ Kardan adam, Kar topu, Kar yağışı, Kar tanesi, Kar fırtınası
~ Noel Baba, Kuzey Kutbu, Buz pisti, Yılbaşı pastası, Kar küresi, Atkı, Eldiven, Bere, Mont, Balon, Konfeti, Kış botu, Termal içlik, Işıklı süsler, Hediye paketi, Buz sarkıtı, Kar maskesi, Takvim, Kartpostal, Parti şapkası, Yıldız süsü, Ökse otu
#yesil|Yeşil miyim?|yeşil
+ Yılbaşı ağacı, Çam iğnesi, Ökse otu
~ Kapı süsü, Elf, Hediye paketi, Balon, Konfeti, Işıklı süsler, Atkı, Eldiven, Bere, Yılbaşı pijaması, Mont, Çam kozalağı, Parti şapkası, Havai fişek
#agac|Ağaçla ilgili miyim?|=ağaç/=ağaca/=ağaçla/=çam/=ağaçta
+ Yılbaşı ağacı, Çam kozalağı, Çam iğnesi, Yıldız süsü, Işıklı süsler, Ökse otu
~ Kapı süsü, Hediye paketi, Mandalina, Şömine, Kırmızı kurdele, Soba, Kestane kebabı, Çan
#ates|Ateşle ilgili miyim?|=ateş/=ateşle/=alev/=yanar/=yakılır/yanıcı
+ Havai fişek, Kestane kebabı, Şömine, Maytap, Soba
~ Baca, Yılbaşı pastası
#kagit|Kâğıttan mıyım?|kağıt
+ Piyango bileti, Takvim, Kartpostal, Hediye değişim fişi, Hediye listesi, Yeni ajanda
~ Hediye paketi, Konfeti, Parti şapkası, Tombala, Parti düdüğü, Yıldız süsü, Yeni yıl mesajı, Yeni yıl kararları, Çinko
#yazili|Üstümde yazı ya da sayı olur mu?|=yazı/yazılı/sayı/=yazılır/rakam
+ Tombala, Piyango bileti, Takvim, Kartpostal, Hediye listesi, Yeni yıl mesajı, Hediye değişim fişi, Yeni ajanda, Geri sayım, Yeni yıl kararları
~ Hediye paketi, Balon, Yılbaşı pastası, Yeni yıl dileği, Yılbaşı şarkı listesi, Fotoğraf köşesi, Parti şapkası, Çinko, Yılbaşı pijaması, Hediye çekilişi, Aralık ayı, Ocak ayı
#gece12|Gece on ikiyle ilgili miyim?|gece yarı/on iki/gece on/=12
+ Geri sayım, Yılbaşı gecesi, Gece yarısı, Havai fişek
~ Konfeti, Parti düdüğü, Yılın son günü, Yeni yıl dileği, Yeni yıl mesajı, Maytap, Times Meydanı, Yılbaşı özel programı, Piyango bileti
#parti|Partide ya da kutlamada kullanılır mıyım?|parti/kutlama/eğlence
+ Konfeti, Balon, Parti düdüğü, Parti şapkası, Maytap, Fotoğraf köşesi, Yılbaşı şarkı listesi, Yılbaşı pastası, Havai fişek
~ *
- Kar lastiği, Kar küreği, Kış uykusu, Kar fırtınası, Hediye değişim fişi, Termal içlik, Kar maskesi, Buz sarkıtı, Kuzey Kutbu, Baca, Soba, Kış botu, Mont, Kar tatili, Kar yağışı
#yalnizyilbasi|Yılbaşı dışında da görülür müyüm?|=dışında/yıl boyu/her zaman/bütün yıl
- Yılbaşı ağacı, Yılbaşı pastası, Yılbaşı gecesi, Yılbaşı sofrası, Yeni yıl dileği, Yeni yıl mesajı, Yılbaşı pijaması, Yılbaşı alışverişi, Yeni yıl kararları, Yılbaşı özel programı, Yılbaşı şarkı listesi, Yılın son günü, Yılın ilk kahvaltısı, Aralık ayı, Ocak ayı
~ Noel Baba, Elf, Ren geyiği, Noel Baba'nın çuvalı, Kırmızı çorap, Işıklı süsler, Yıldız süsü, Hindi dolması, Tombala, Çinko, Kapı süsü, Zencefilli kurabiye, Kar küresi, Hediye çekilişi, Geri sayım, Ökse otu, Kardan adam
+ *
#mutfak|Mutfakla ya da sofrayla ilgili miyim?|mutfak/sofra
+ @yenir, Yılbaşı sofrası
~ Soba, Havuç burun
#erir|Erir miyim?|=erir/=eririm/=erimek/=eriyen
+ Kardan adam, Kar topu, Kar yağışı, Kar tanesi, Buz sarkıtı
~ Buz pisti, Kuzey Kutbu, Kar fırtınası, Sıcak çikolata
#cocuk|En çok çocukları mı sevindiririm?|çocuk
+ Noel Baba, Kardan adam, Kar topu, Hediye paketi, Kızak, Balon, Kar tatili, Elf, Kırmızı çorap, Ren geyiği
~ *
- Soba, Baca, Kar lastiği, Kar küreği, Termal içlik, Hediye değişim fişi, Piyango bileti
#araba|Arabayla ya da yolla ilgili miyim?|=araba/=arabayla/=trafik/=yolla
+ Kar lastiği
~ Kar küreği, Kızak, Kar fırtınası, Kar yağışı
#bas|Başa takılır mıyım?|=başa/=başta/=kafaya/=baş
+ Bere, Parti şapkası, Kar maskesi
~ Mont
#el|Ele takılır ya da elde tutulur muyum?|=ele/=elde/=elime/parmak
+ Eldiven, Maytap, Parti düdüğü, Kar topu, Kar küreği, Kartpostal, Piyango bileti, Hediye paketi
~ *
- Atkı, Bere, Mont, Kış botu, Kırmızı çorap, @zaman, @yer, Kar yağışı, Kar fırtınası, Baca, Soba, Şömine, Yılbaşı ağacı, Termal içlik
#sonra|Yılbaşı gecesinden sonra mı gelirim?|=sonra/yılbaşından sonra
+ Ocak ayı, Yılın ilk kahvaltısı, Hediye değişim fişi
~ Yeni yıl kararları, Kar tatili, Yeni ajanda, Takvim, Kar yağışı, Kar fırtınası, Kış uykusu
> Noel Baba: Ho ho ho der / Beyaz sakallı, bacadan girer
> Kardan adam: Gözleri kömür / Güneş çıkınca erir, atkısı var
> Tombala: Torbadan numara çekilir / Kartını doldur, çinko yap
> Havai fişek: Gökte patlayan renkler / Köpekleri korkutan gece gösterisi
> Hindi dolması: Sofranın iri kuşu / İç pilavlı, fırından gelir
> Yılbaşı ağacı: Tepesinde yıldız / Altına paket konan yeşil
> Hediye paketi: Kurdeleli, içi merak / Sallayıp tahmin edersin
> Geri sayım: On, dokuz, sekiz / Hep bir ağızdan sıfıra
> Kar topu: Avuçta yuvarla, fırlat / Beyaz savaşın mermisi
> Ren geyiği: Rudolf kırmızı burunlu / Kızağı çeken boynuzlu
> Kestane kebabı: Sokakta külahta satılır / Çizilir, sobada patlar
> Piyango bileti: Büyük ikramiye hayali / Çeyrek, yarım, tam, amorti
> Takvim: Yaprak yaprak biter / Duvarda on iki sayfa, saatli maarif
> Kırmızı çorap: Şömineye asılır, içi dolar / Uğur getirsin diye giyilir, ayakta
> Kızak: Yokuş aşağı kayılır / Geyiklerin çektiği araç
> Atkı: Boyna dolanır / Anneannenin ördüğü yün
> Eldiven: On parmağa birer yuva / Teki kaybolur, üşüyen eller
> Bere: Kulaklara kadar çekilir / Ponponlu, saçı bozar
> Konfeti: Havaya atılan renkli kırpıntı / Süpürmesi günler sürer
> Yılbaşı pastası: Üstünde yıl yazar / Kremalı dilim, kütük biçimli
> Kar yağışı: Pencereden seyredilir, lapa lapa / Okullar kapansın diye beklenir
> Yılbaşı gecesi: 31'i 1'e bağlar / Herkes geç yatar, sarılır
> Yılbaşı sofrası: Mezeler, tabaklar, kalabalık / Etrafında aile toplanır
> Kış botu: Kaymaz taban, içi kürklü / Çamurda ayağı kuru tutar
> Balon: Üflenir, iğneden korkar / Uçan, ipli, partide
> Mont: Fermuarı çeneye kadar / Askıda kabarık, kapüşonlu
> Parti düdüğü: Üfleyince dili uzar / Zart diye öter
> Yıldız süsü: Çamın en tepesinde / Beş köşeli, parlak
> Işıklı süsler: Kablosu hep dolanır / Yanıp söner, balkonda
> Kuruyemiş: Fındık, fıstık, leblebi / Kâsede çıtır çıtır
> Parti şapkası: Koni, lastiği çeneyi sıkar / Kartondan, başa takılır
> Hediye çekilişi: Kurayla isim çıkar / Ofiste kime ne alacağım
> Kartpostal: Pullu, arkası yazılı / Uzaktan yollanan manzara
> Sıcak çikolata: Marşmelovlu kupa / Kakaolu, dili yakar
> Zencefilli kurabiye: Adam biçimli / Baharatlı, Shrek'te konuşur
> Şömine: Odun çıtırdar, taş duvarda / Karşısında battaniye keyfi
> Kar tanesi: Hiçbiri ötekine benzemez / Altı köşeli, dile konar
> Mandalina: Soyması kolay, dilim dilim / Kış turuncusu, kabuğu sobaya
> Gece yarısı: Saat 00.00 / Külkedisi kaçar, gün değişir
> Yılbaşı pijaması: Geyikli, ekose takım / Aile aynısını giyip poz verir
> Yeni yıl dileği: Sağlık, mutluluk, bol para / Gözünü kapatıp içinden geçir
> Çam kozalağı: Pul pul, yere düşer / Fıstık saklar, sincap sever
> Kar küresi: Salla, içi yağsın / Cam yuvarlakta minik kasaba
> Baca: Çatıda tüter / Leylek yuvası, hediyeci girişi
> Elf: Sivri kulaklı yardımcı / Oyuncak atölyesinde çalışır
> Maytap: Elde tutulan kıvılcım / Pastada cızırdar, çubuk
> Çan: Ding dong / Jingle bells, kulede sallanır
> Noel Baba'nın çuvalı: Sırtta taşınır, dipsiz / Bütün çocukların paketi içinde
> Kapı süsü: Yuvarlak çelenk / Misafiri zilin üstünde karşılar
> Buz sarkıtı: Saçaktan aşağı sivri / Damlaya damlaya donar
> Havuç burun: Turuncu, yüzün ortasında / Tavşan yerse koku alamaz
> Hediye listesi: Kime ne alınacak / Mektup gibi yazılır, tek tek çizilir
> Yeni yıl mesajı: Gece 12'de telefona yağar / Kopyala yapıştır iyi seneler
> Kar maskesi: Yalnız gözler açık / Soyguncu da takar, kayakçı da
> Yılbaşı alışverişi: AVM kalabalık, kasada kuyruk / Son günlerde indirim kovalanır
> Kayak: İki uzun tahta, baton / Uludağ'da pistten inilir
> Soba: Borulu, kömür odun yer / Üstünde çaydanlık, evin tek sıcağı
> Fotoğraf köşesi: Komik gözlük ve bıyık çubuğu / Fonun önünde poz verilir
> Termal içlik: Kazağın altındaki sır / Uzun don, bacağı saran
> Yeni yıl kararları: Spora başlayacağım / Şubatta unutulur, kendine söz
> Yılbaşı özel programı: Dansöz, şarkıcı, skeç / Televizyonda gece boyu
> Times Meydanı: New York'ta top iner / Dev ekranlar, binlerce kişi bekler
> Ökse otu: Altında öpüşülür / Kapıya asılan yapraklı gelenek
> Buz pisti: Patenle dönülür / Kaygan, düşmemek için kenara tutun
> Son dakika hediyesi: Unuttum, benzinlikten aldım / 31 Aralık akşamı panikle
> Hediye değişim fişi: Bedeni olmadı / Paketin içinden çıkan küçük kâğıt
> Aralık ayı: On ikinci / Kışın başı, yılın kapanışı
> Ocak ayı: Birincisi / Zam ve maaş bekleyen, 31 çeken ilk
> Kuzey Kutbu: Buzulların tepesi / Kutup ayısı, pusulanın gösterdiği
> Çam iğnesi: Halıdan aylarca çıkar / Yeşil, ince, batar
> Yılbaşı şarkı listesi: Mariah Carey başı çeker / Partide sırayla çalar
> Kar tatili: Vali açıkladı / Okul yok, çocuklar bayram eder
> Kırmızı kurdele: Fiyonk yapılır / Makasla açılış, paketin üstünde
> Çinko: Kartta bir sıra dolunca / Birinci, ikinci, sonra tombala
> Yeni ajanda: İlk sayfası özenle yazılır / Tertemiz günler, planlar
> Kar küreği: Kapının önünü açar / Saplı, belediyecinin elinde
> Yılın son günü: 31'i, yarım gün çalışılır / Muhasebe yapılır, yarın yeni
> Yılın ilk kahvaltısı: 1 Ocak öğlen, uykulu / Dünden kalanlar ve çay
> Kar lastiği: Aralıkta takmak zorunlu / Araba kaymasın
> Kış uykusu: Ayının uzun tatili / Bahara kadar inde
> Kar fırtınası: Göz gözü görmez, yollar kapanır / Tipi, rüzgârla savrulur
`;

export const ASK = `
. aşk aşkla ilişki şey
#insan|Bir insan mıyım?|insan/=kişi/=kişiyim/=biri
+ Kayınvalide, Kıskanç sevgili, Gelin, Damat, Çöpçatan, Ruh eşi, Yorganı çalan sevgili, Sağdıç, Nedime
~ Eros
#kadin|Kadın mıyım?|kadın/=kız
+ Kayınvalide, Gelin, Nedime
~ Kıskanç sevgili, Ruh eşi, Yorganı çalan sevgili, Çöpçatan
#erkek|Erkek miyim?|erkek/=adam
+ Damat, Eros, Sağdıç
~ Kıskanç sevgili, Ruh eşi, Yorganı çalan sevgili, Çöpçatan
#tutulur|Elle tutulur muyum?|elle tut/=tutulur/dokunul/=somut/=eşya/=eşyayım/=nesne
+ Kırmızı gül, Nişan yüzüğü, Aşk mektubu, Çiçek buketi, Tuzlu kahve, Gelin buketi, Aşk iksiri, Köprüdeki aşk kilidi
~ Kalp, Kayınvalide, Kıskanç sevgili, Gelin, Damat, Ruh eşi, Yorganı çalan sevgili, Sağdıç, Nedime, Çift dövmesi, Çift selfiesi, Romantik akşam yemeği, Çöpçatan
#olay|Bir olay mıyım?|=olay/=olayım/etkinlik/yaşanan/=tören
+ İlk buluşma, Evlilik teklifi, Balayı, Düğün, Öpücük, Sarılmak, El ele tutuşmak, İlk dans, Yıl dönümü, Romantik akşam yemeği, Kız isteme, Sürpriz doğum günü, İlk görüşte aşk, Film gecesi, Trip atmak, Barışmak, Görüntülü arama, Gün batımı, Serenat, Kına gecesi, Kahve falı, Papatya falı, Sevgililer Günü
~ Platonik aşk, Uzak mesafe ilişkisi, Karındaki kelebekler, Görücü usulü, Günaydın mesajı, Çift selfiesi, Romantik komedi
- Kayınvalide, Kıskanç sevgili, Gelin, Damat
#bizim|Bizim başımıza geldi mi?|başımız/bizde/bizim/=sizde/=başına
? *
#gun|Belli bir günü olan bir şey miyim?|=gün/=günüm/tarih/özel gün
+ Sevgililer Günü, Yıl dönümü, Düğün, Sürpriz doğum günü, Kına gecesi
~ Balayı, İlk buluşma, Kız isteme, Evlilik teklifi, Film gecesi, Gün batımı, Romantik akşam yemeği, İlk dans
#dugun|Düğünle ilgili miyim?|düğün/nikah
+ Düğün, Gelin, Damat, İlk dans, Sağdıç, Nedime, Gelin buketi, Kına gecesi
~ Balayı, Nişan yüzüğü, Kayınvalide, Çiçek buketi, Evlilik teklifi, Kız isteme, Görücü usulü, Yıl dönümü, Öpücük
#evlilik|Evlilikle ilgili miyim?|evlilik/evlen/=evli/=evliler
+ @dugun, Evlilik teklifi, Balayı, Kayınvalide, Nişan yüzüğü, Kız isteme, Görücü usulü, Tuzlu kahve
~ Yıl dönümü, Yorganı çalan sevgili, Ruh eşi, Çöpçatan, Çiçek buketi
#yenir|Yenir ya da içilir miyim?|=yenir/=içilir/yiyecek/içecek/yemek
+ Romantik akşam yemeği, Tuzlu kahve, Aşk iksiri
~ Kahve falı, Kız isteme, Sürpriz doğum günü, Film gecesi, Düğün
#kahve|Kahveyle ilgili miyim?|kahve
+ Tuzlu kahve, Kahve falı, Kız isteme
~ İlk buluşma, Görücü usulü
#cicek|Çiçekle ilgili miyim?|çiçek/=gül/bitki
+ Kırmızı gül, Çiçek buketi, Gelin buketi, Papatya falı
~ Sevgililer Günü, Yıl dönümü, Kız isteme, Gelin, Nedime, Düğün, Romantik akşam yemeği, Evlilik teklifi
#hediye|Hediye edilir miyim?|hediye/=verilir/satın al
+ Kırmızı gül, Nişan yüzüğü, Çiçek buketi, Aşk mektubu
~ Tuzlu kahve, Romantik akşam yemeği, Sürpriz doğum günü, Köprüdeki aşk kilidi, Ortak çalma listesi, Sevgililer Günü, Yıl dönümü, Kalp, Gelin buketi, Serenat, Aşk şarkısı
#dokunma|Dokunmakla ilgili miyim?|=dokunma/temas/=ten/=beden
+ Öpücük, Sarılmak, El ele tutuşmak, İlk dans
~ Çift dövmesi, Barışmak, Çift selfiesi, Yorganı çalan sevgili, Düğün, Film gecesi
#muzik|Müzikle ilgili miyim?|müzik/şarkı/melodi
+ İlk dans, Serenat, Aşk şarkısı, Ortak çalma listesi
~ Düğün, Kına gecesi, Romantik akşam yemeği, Romantik komedi
#telefon|Telefonla ilgili miyim?|telefon/=internet/dijital/=mesaj/=ekranda
+ Günaydın mesajı, Görüntülü arama, Çift selfiesi, Ortak çalma listesi, Uzak mesafe ilişkisi
~ Trip atmak, Barışmak, Kıskanç sevgili, Çöpçatan, Film gecesi, Romantik komedi
#yazi|Yazılı mıyım?|=yazı/yazılı/=yazılır/=kağıt
+ Aşk mektubu, Günaydın mesajı
~ Çift dövmesi, Köprüdeki aşk kilidi, Aşk şarkısı, Romantik komedi, Sevgiliye takılan lakap, Ortak çalma listesi
#uzucu|Üzücü ya da sinir bozucu olabilir miyim?|üzücü/=üzer/sinir/=kötü/kavga/tartış
+ Platonik aşk, Uzak mesafe ilişkisi, Trip atmak, Kıskanç sevgili, Yorganı çalan sevgili
~ Kayınvalide, Barışmak, Aşk şarkısı, Aşk mektubu, Papatya falı, Görücü usulü, Tuzlu kahve, Evlilik teklifi, Kahve falı, İlk buluşma, Sevgiliye takılan lakap, Romantik komedi
#kirmizi|Kırmızı mıyım?|kırmızı
+ Kırmızı gül, Kalp
~ Çiçek buketi, Sevgililer Günü, Kına gecesi, Öpücük, Gün batımı, Gelin buketi, Aşk iksiri, Aşk mektubu, Köprüdeki aşk kilidi, Çift dövmesi, Gelin
#gelenek|Gelenek miyim?|gelenek/=adet/=adetim
+ Kız isteme, Tuzlu kahve, Kına gecesi, Görücü usulü, Sağdıç, Gelin buketi, Düğün, Nişan yüzüğü
~ Balayı, İlk dans, Kahve falı, Nedime, Papatya falı, Köprüdeki aşk kilidi, Serenat, Sevgililer Günü, Yıl dönümü, Evlilik teklifi, Çöpçatan, Kayınvalide
#duygu|Bir duygu muyum?|=duygu/=duyguyum/=his/=hissedilir
+ Platonik aşk, İlk görüşte aşk, Karındaki kelebekler
~ Trip atmak, Ruh eşi, Kalp, Kıskanç sevgili, Barışmak, Uzak mesafe ilişkisi
#gece|Gece mi yaşanırım?|=gece/=geceleri/=akşam/=akşamları
+ Romantik akşam yemeği, Kına gecesi, Film gecesi, Yorganı çalan sevgili
~ *
- Günaydın mesajı, Nişan yüzüğü, Çift dövmesi, Köprüdeki aşk kilidi, Kayınvalide, Kırmızı gül, Ruh eşi, Sağdıç, Nedime, Papatya falı
#fal|Fal mıyım?|=fal/=falım/=falı
+ Kahve falı, Papatya falı
#gercekdisi|Hayal ürünü müyüm?|hayal/gerçek dışı/mitoloji/=masal/=efsane
+ Eros, Aşk iksiri
~ Ruh eşi, Karındaki kelebekler, Romantik komedi, Kahve falı, Papatya falı
#film|Filmle ilgili miyim?|=film/=filmle/sinema/izlen
+ Film gecesi, Romantik komedi
~ Gün batımı, İlk buluşma
#her|Her gün yaşanabilir miyim?|her gün/=günlük/=sık/=sıkça
+ Öpücük, Sarılmak, El ele tutuşmak, Günaydın mesajı, Görüntülü arama, Gün batımı, Trip atmak, Barışmak, Sevgiliye takılan lakap, Yorganı çalan sevgili
- Düğün, Balayı, Evlilik teklifi, İlk buluşma, Yıl dönümü, Sevgililer Günü, Kız isteme, Kına gecesi, İlk dans, Sürpriz doğum günü, İlk görüşte aşk, Gelin, Damat, Sağdıç, Nedime, Gelin buketi, Çift dövmesi, Tuzlu kahve, Nişan yüzüğü, Görücü usulü
~ *
#ilk|Bir kez mi yaşanırım?|=ilk/bir kez/bir defa/=ilkim
+ İlk buluşma, İlk dans, İlk görüşte aşk, Balayı, Kız isteme, Evlilik teklifi, Düğün, Kına gecesi, Tuzlu kahve
- Öpücük, Sarılmak, El ele tutuşmak, Yıl dönümü, Sevgililer Günü, Günaydın mesajı, Görüntülü arama, Gün batımı, Film gecesi, Trip atmak, Barışmak, Romantik akşam yemeği, Kahve falı, Papatya falı
? *
#takilir|Takı mıyım?|=takı/takılır/=yüzük/=mücevher
+ Nişan yüzüğü
#kalabalik|Kalabalıkla mı olur?|kalabalık/=davetli/=misafir/=aile
+ Düğün, Kız isteme, Kına gecesi, Sürpriz doğum günü
~ İlk dans, Kayınvalide, Gelin, Damat, Sağdıç, Nedime, Gelin buketi, Görücü usulü, Yıl dönümü, Evlilik teklifi
#doga|Doğayla ilgili miyim?|doğa/=güneş/gökyüzü
+ Gün batımı, Papatya falı, Kırmızı gül, Çiçek buketi
~ Karındaki kelebekler, Gelin buketi, Balayı
#kalici|Kalıcı bir iz bırakır mıyım?|kalıcı/=iz/=ömürlük
+ Çift dövmesi
~ *
- Öpücük, Gün batımı, Kahve falı, Papatya falı, Tuzlu kahve, Günaydın mesajı, Trip atmak, Film gecesi, Çiçek buketi, Kırmızı gül
#komik|Güldürür müyüm?|komik/güldür/=eğlenceli
+ Romantik komedi, Tuzlu kahve, Yorganı çalan sevgili, Sevgiliye takılan lakap
~ *
- Aşk mektubu, Gün batımı, Kırmızı gül, Nişan yüzüğü, Kalp, Platonik aşk
> İlk buluşma: Ne giysem telaşı, avuç terler / Bir kahve içelim mi ile başlar
> Evlilik teklifi: Diz çökülür, evet beklenir / Benimle bir ömür sorusu
> Balayı: Düğünden sonra tatil / Maldivler'e bavul, yeni çift
> Düğün: Takı kuyruğu, halay, pasta / Salonda davul zurna
> Kayınvalide: Eşinin annesi / Gelin ile çekişmesi dizilere konu
> Kıskanç sevgili: O kimdi, niye baktın / Telefonuna göz atar
> Kırmızı gül: Dikenli ama romantik / Tek dalı bile yeter, 14 Şubat
> Sevgililer Günü: 14 Şubat / Restoranlar dolu, bekârlar dertli
> Nişan yüzüğü: Tek taş, kutudan çıkar / Kurdeleyle bağlanır, parmağa
> Gelin: Beyaz duvaklı / Buketi arkaya atar
> Damat: Smokin, papyon, heyecanlı / Tıraşı arkadaşları yapar, bileğine kına
> Aşk mektubu: Zarfta kalp, parfümlü satırlar / Eskiden postayla giderdi
> Öpücük: Yanağa ya da dudağa / Uyuyan Güzel'i uyandırır, muck
> Sarılmak: Kollar dolanır / Üzgünken en iyi ilaç, sımsıkı
> El ele tutuşmak: Parmaklar kenetlenir / Sahilde yürürken, terlese de bırakma
> İlk dans: Pistte iki kişi, herkes izler / Gelinle damat yavaşça döner
> Kalp: Küt küt atar / Emoji, göğsün solunda, kırılır
> Günaydın mesajı: Uyanınca ilk bildirim / Canım, iyi uyudun mu
> Yıl dönümü: Unutan yandı / Tanışalı tam bir sene
> Romantik akşam yemeği: Mum ışığında iki tabak / Şık masa, keman
> Çiçek buketi: Papatya, gül, lale bir arada / Kurdeleli, kapıda uzatılır
> Kız isteme: Allah'ın emriyle / Çikolata, büyükler, oturma odası
> Tuzlu kahve: Damat yüzünü buruşturmaz / Fincanda şeker yerine sınav
> Sürpriz doğum günü: Işıklar açılır, hep birden bağırılır / Saklanın geliyor, pasta
> Platonik aşk: Karşılıksız, uzaktan / Onun haberi bile yok
> İlk görüşte aşk: Göz göze geldik, vuruldum / Bir bakışta yıldırım
> Uzak mesafe ilişkisi: Farklı şehirler, otobüs biletleri / Özlem ve ekran
> Film gecesi: Battaniye, mısır / Ne izleyeceğiz diye bir saat
> Trip atmak: Bir şeyim yok der ama var / Surat asıp susmak
> Barışmak: Küslük biter / Özür dilerim, gel buraya
> Eros: Okuyla kalbi vurur / Yunan tanrısı, Cupid, kanatlı
> Sevgiliye takılan lakap: Aşkım, böceğim, bebişim / Herkesin içinde söyleyince utandırır
> Çöpçatan: İki kişiyi tanıştırır / Bak sana birini buldum der, Esra Erol
> Görüntülü arama: Kamerayı aç / Sesin geliyor, donuyorsun
> Gün batımı: Güneş ufukta kızıla döner / Sahilde sarılıp seyredilir
> Karındaki kelebekler: Heyecandan midede uçuşma / Onu görünce kıpır kıpır
> Serenat: Pencerenin altında gitar / Balkondakine şarkı söylenir
> Ruh eşi: Bir elmanın öteki yarısı / Benim için yaratılmış
> Yorganı çalan sevgili: Gece üşüyerek uyanırsın / Yatakta örtüyü üstüne sarar
> Sağdıç: Damadın yanındaki dost / Yüzüğü taşır, bekârlığa veda düzenler
> Nedime: Gelinin aynı elbiseli arkadaşı / Buketi tutar, peşinden yürür
> Kına gecesi: Avuca altın, bindallı / Yüksek yüksek tepelere, ağlatılır
> Gelin buketi: Arkaya atılır, kapan evlenir / Bekârlar sıraya girer
> Aşk şarkısı: Radyoda çalınca o akla gelir / Nakaratı sevda, Sezen'den
> Aşk iksiri: İçen âşık olur / Cadı kazanından küçük şişe
> Görücü usulü: Büyükler tanıştırır / Bir çay içip karar verilen evlilik
> Köprüdeki aşk kilidi: İsimler kazınır, anahtar nehre / Paris'te demirlere takılır
> Ortak çalma listesi: Spotify'da ikimizin parçaları / Birlikte ekleriz, yolda dinleriz
> Çift dövmesi: İkisinin teninde aynı desen / Ayrılınca lazerle silinir
> Kahve falı: Fincanı kapat, soğusun / Telvede yol ve kısmet
> Papatya falı: Seviyor, sevmiyor / Yaprakları tek tek koparılır
> Romantik komedi: Önce kavga, sonra havaalanı sahnesi / Hem güldüren hem sevdiren film
> Çift selfiesi: Yanak yanağa kol uzatılır / Birlikte poz, hikâyede paylaşılır
`;
