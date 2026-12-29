// Çarkıfelek cümleleri. Yalnız Türkçe harf; sözcük en çok 13, cümle en çok 5 satır (satır 13 göz).
const GRUP = {
  '📜 Atasözü': `Damlaya damlaya göl olur
Sakla samanı gelir zamanı
Ayağını yorganına göre uzat
Bir elin nesi var iki elin sesi var
Gülme komşuna gelir başına
Ağaç yaşken eğilir
Son gülen iyi güler
Komşu komşunun külüne muhtaçtır
Tatlı dil yılanı deliğinden çıkarır
Üzüm üzüme baka baka kararır
Bakarsan bağ olur bakmazsan dağ olur
Sütten ağzı yanan yoğurdu üfleyerek yer
Dost kara günde belli olur
Armut dibine düşer
Bugünün işini yarına bırakma
Acele işe şeytan karışır
Mart kapıdan baktırır kazma kürek yaktırır
Yuvarlanan taş yosun tutmaz
Görünen köy kılavuz istemez
Horozu çok olan köyde sabah geç olur
Ne ekersen onu biçersin
Körle yatan şaşı kalkar
Denize düşen yılana sarılır
İşleyen demir ışıldar
Lafla peynir gemisi yürümez
Minareyi çalan kılıfını hazırlar
Su uyur düşman uyumaz
Taşıma su ile değirmen dönmez
Tencere yuvarlanmış kapağını bulmuş
Terzi kendi söküğünü dikemez
Vakit nakittir
Yalancının mumu yatsıya kadar yanar
Zararın neresinden dönülse kardır
Aç ayı oynamaz
Bir fincan kahvenin kırk yıl hatırı vardır
Çivi çiviyi söker
Dağ dağa kavuşmaz insan insana kavuşur
El elden üstündür
Gün doğmadan neler doğar
Güneş girmeyen eve doktor girer
Her kuşun eti yenmez
İki karpuz bir koltuğa sığmaz
İt ürür kervan yürür
Keskin sirke küpüne zarar
Mum dibine ışık vermez
Öfkeyle kalkan zararla oturur
Rüzgar eken fırtına biçer
Sabreden derviş muradına ermiş
Dervişin fikri neyse zikri de odur
Ateş olmayan yerden duman çıkmaz
Söz gümüşse sükut altındır
Balık baştan kokar
Bedava sirke baldan tatlıdır
Dikensiz gül olmaz
Hatasız kul olmaz
Nerde birlik orda dirlik
Akıl yaşta değil baştadır
Az veren candan çok veren maldan
Eşeğe altın semer vursan yine eşektir
Dereyi görmeden paçaları sıvama`,
  '💬 Deyim': `Pireyi deve yapmak
Ağzı kulaklarına varmak
Etekleri zil çalmak
Kulağına küpe olmak
Burnundan kıl aldırmamak
Göz var nizam var
İki ayağını bir pabuca sokmak
Saman altından su yürütmek
Kaş yaparken göz çıkarmak
Balık kavağa çıkınca
Dört gözle beklemek
Ateşle oynamak
Çam devirmek
Bir taşla iki kuş vurmak
Ağzından bal damlamak
Pabucu dama atılmak
Tereyağından kıl çeker gibi
Gözünü budaktan sakınmamak
Dilinde tüy bitmek
Küplere binmek
Devede kulak kalmak
İpe un sermek
Havanda su dövmek
Kedinin ciğere baktığı gibi bakmak
Suya sabuna dokunmamak
Ayaklarına kara sular inmek
Buluttan nem kapmak
Çorap söküğü gibi gitmek
Deveye hendek atlatmak
Eli ayağına dolaşmak
Göz açıp kapayıncaya kadar
Kırk yılda bir
Sinek avlamak
Tuzu kuru olmak
Yüzünden düşen bin parça
Maymun iştahlı olmak
Leb demeden leblebiyi anlamak
Kafayı yastığa koymak
Dut yemiş bülbüle dönmek
Eski çamlar bardak oldu`,
  '🎬 Film ya da dizi': `Hababam Sınıfı
Selvi Boylum Al Yazmalım
Babam ve Oğlum
Süt Kardeşler
Tosun Paşa
Neşeli Günler
Gülen Gözler
Kibar Feyzo
Çöpçüler Kralı
Aile Arasında
Her Şey Çok Güzel Olacak
Avrupa Yakası
Çocuklar Duymasın
Bizimkiler
Yedi Numara
Leyla ile Mecnun
Issız Adam
Organize İşler
Vizontele Tuuba
Yüzüklerin Efendisi
Karayip Korsanları
Evde Tek Başına
Geleceğe Dönüş
Aslan Kral
Buz Devri
Kayıp Balık Nemo
Arabalar
Hızlı ve Öfkeli
Yıldız Savaşları
Karlar Ülkesi`,
  '🎄 Yılbaşı': `Yeni yılın kutlu olsun
Gece yarısına on saniye kaldı
Bu yıl büyük ikramiye bize çıkacak
Kestaneler sobada çıtır çıtır
Mutlu yıllar sevgilim
Kardan adamın burnu havuçtan
Hediyeni açmadan önce tahmin et
Tombalada çinko yaptım
Ağacın tepesine yıldızı kim takacak
Yeni yıl yeni umutlar
Kar tanesi gibi eşsizsin
Hindi fırında pilav ocakta
Geri sayım başlasın
Gökyüzünde havai fişekler
Bir yaş daha büyüdük
Sıcak çikolata ve battaniye keyfi
Eldivenimin teki yine kayboldu
Yarın sabah erken kalkan yok
Bu sene spora kesin başlıyorum
Dilek tut ve mumu üfle`,
  '🗣️ Hep söyleriz': `Çaylar benden
Yolda bir şey olursa ara
Eve varınca haber ver
Beş dakikaya oradayım
Bir daha asla yemeyeceğim
Kumanda yine nerede
Telefonun şarjı bitiyor
Sen kapat hayır sen kapat
Pazartesi diyete başlıyorum
Ayakkabını kapıda çıkar
Üşütürsün üstüne bir şey al
Son bir bölüm daha izleyelim
Hesabı ben ödeyeceğim
Ben sana demiştim
Tabağında bir şey bırakma
Trafik yine kilit
Ellerine sağlık çok güzel olmuş
Kolay gelsin iyi çalışmalar
İnternet yine çekmiyor
Fotoğrafı bir daha çek gözüm kapalı`,
};
export const duzelt = (x) => (typeof x === 'string' && x.length <= 80 ? x.toLocaleUpperCase('tr-TR').replace(/Â/g, 'A').replace(/Î/g, 'İ').replace(/Û/g, 'U').replace(/[^A-ZÇĞİÖŞÜ ]/g, ' ').replace(/\s+/g, ' ').trim() : '');
export const SOZLER = Object.entries(GRUP).flatMap(([kat, l]) => l.split('\n').map((s) => ({ s: duzelt(s), kat })));
