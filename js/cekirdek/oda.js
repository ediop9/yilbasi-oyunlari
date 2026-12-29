// Oda: tanışma, kişiye özel kanallar, yetkili durum (kurucu) ve hamle iletimi (misafir).
import { sifreKur, ciftUret, ciftOku, kanalKur, onaltilik, kimlik, rastgele, karistir, izUret, isaretUret, odaKimligi, kanitUret } from './kripto.js';
import { agKur } from './ag.js';
import { SURUM } from './surum.js';
import { Botlar, botAdi } from './botlar.js';

// ---- Yerel depo. Aynı alan adındaki başka sayfaların verisine dokunmamak için önekli. ----
export function depoKur(onek) {
  return {
    onek,
    al(ad, yoksa = null) {
      try { const m = localStorage.getItem(onek + ad); return m === null ? yoksa : JSON.parse(m); } catch { return yoksa; }
    },
    koy(ad, deger) {
      try { localStorage.setItem(onek + ad, JSON.stringify(deger)); return true; } catch { return false; }
    },
    sil(ad) { try { localStorage.removeItem(onek + ad); } catch { /* depo kapalı */ } },
    adlar(bas = '') {
      const l = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k.startsWith(onek + bas)) l.push(k.slice(onek.length));
        }
      } catch { /* depo kapalı */ }
      return l;
    },
  };
}

export function odaVerisiSil(depo) { for (const a of ['oda', 'durum', 'bekleyen', 'sonCanli', ...depo.adlar('ozel:')]) depo.sil(a); }

export const EN_COK_KISI = 6;
// Telefonlar arası ileti biçimi uyumsuz değişince 1 artırılır. Tanışma zarfı (v, r, o, h, s, t, d.p) hiç değişmez;
// böylece farklı sürümler birbirini anlayamasa da farklı olduklarını söyleyebilir.
const PROTOKOL = 3;
const NABIZ = 4000, KOPUK = 11000, YENIDEN = 2000, HAMLE_SINIRI = 8192, ANLIK_SINIRI = 600, KONUS_SINIRI = 8192, PENCERE = 128;
const SESSIZ = 8000, SAHIPSIZ = 25000, SUSTUR = 60000;   // konuşmamış kanal, onaysız kanal, reddedilenin beklemesi
// Kopan oyuncu bu kadar beklenir (yalnız kurucunun uygulaması açık ve bağlıyken sayılır), sonra yeri kendiliğinden boşalır.
// Kurucu koparsa (3 ve daha çok kişi varken) oda yedek telefona geçer. Yedek bu kadar ses gelmeyince aday olur, ötekiler bu kadar sonra adayı dinler.
const ADAY_MS = 10000, ADAYI_DINLE = 5000, YEDEK_BEKLE = 45000, YEDEK_BOYU = 60000;
const DUSME = { mac: 30 * 60000, oda: 10 * 60000 };
const nesne = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const metin = (x, enCok, enAz = 0) => typeof x === 'string' && x.length <= enCok && x.length >= enAz;
const tam = (x, a, b) => Number.isSafeInteger(x) && x >= a && x <= b;
const kopya = x => JSON.parse(JSON.stringify(x));
const simdi = () => performance.now();
export const adDuzelt = a => String(a ?? '').replace(/[\p{Cc}\p{Cf}]/gu, '').trim().slice(0, 20);

// Saniyede en çok n olay.
function hizSiniri(n) {
  const l = [];
  return () => { const an = simdi(); while (l.length && an - l[0] > 1000) l.shift(); if (l.length >= n) return false; l.push(an); return true; };
}

export class Oda {
  // iz: davet bağlantısındaki kurucu anahtarı özeti; kod elle yazıldıysa yok.
  // s: {rol: 0|1, kod, iz, ad, cihaz, depo, oyunlar: Map, yerel, degisti(neden), bitti(neden), anlik(koltuk, olay), konus(pid, ileti)}
  constructor(s) {
    Object.assign(this, { surum: SURUM, protokol: PROTOKOL, dusme: DUSME }, s);
    this.surumFarki = null;           // 'bu': bu telefon eski, 'o': karşıdaki eski
    this.surumIzin = hizSiniri(2);
    this.oturum = kimlik(12);
    this.sayac = 0;
    this.kanallar = new Map();        // okuma etiketi -> kanal
    this.kuruluyor = new Set();
    this.bagli = false;               // misafir: kurucuya ulaşılıyor; kurucu: sunucuya bağlı
    this.ilk = true;                  // sıradaki görünüm yeniden bağlanma görünümü mü
    this.kapali = false;
    this.g = null;                    // bu telefonun ekranda gösterdiği görünüm
    this.alindi = 0;
    this.olayEsik = 0;
    this.sessiz = 0;                  // misafir: uygulama açıkken kurucudan ses gelmeyen süre
    this.sonTik = simdi();
    this.anlikIzin = hizSiniri(10);
    this.kanalIzin = hizSiniri(30);
    this.kayit = this.depo.al('oda');
    if (!nesne(this.kayit) || this.kayit.kod !== this.kod || this.kayit.rol !== this.rol) {
      this.odaSil();
      this.kayit = { kod: this.kod, rol: this.rol };
    }
    if (this.rol === 1 && this.iz) this.kayit.iz = this.iz;
    if (this.rol === 0) {
      this.istekler = [];             // kapıda bekleyenler: kanallar
      this.susturulan = new Map();    // reddedilen kimlik -> ne zaman
      this.d = this.depo.al('durum') ?? {
        surum: 1, sahne: 'menu', oyun: null, ayarlar: {}, mac: null, oneriler: {}, islenen: [], hafiza: {},
        kisiler: [{ pid: kimlik(6), cihaz: this.cihaz, ad: this.ad, galibiyet: 0 }],
      };
      this.d.kisiler[0].ad = this.ad;
      if (this.d.oyun && !this.oyunlar.has(this.d.oyun)) this._menuye();
      this.botlar = new Botlar(this);
    } else {
      this.evre = 'baglaniyor';       // 'baglaniyor' | 'bekliyor' (onay) | 'icerde'
      this.adaylar = new Map();       // kod elle yazıldıysa: kurucu anahtarı -> {isaret}
      this.elenen = new Set();        // "Hayır, Farklı" denen anahtarlar
      this.adayIzin = hizSiniri(2);
      this.selamlar = new Map();      // görülen kanal açılışları -> sıra numarası
      this.selamNo = 0;
      const b = this.depo.al('bekleyen', []);
      this.bekleyen = new Map((Array.isArray(b) ? b : []).filter(m => nesne(m) && metin(m.id, 64, 8)).map(m => [m.id, { m, son: 0 }]));
    }
  }

  async baslat() {
    if (this.rol === 0) this._yerelGorunum();
    this.sifre ??= await sifreKur(this.kod);
    this.gecici = await ciftUret();
    this.kalici = this.kayit.anahtar ? await ciftOku(this.kayit.anahtar) : await ciftUret(true);
    this.kayit.anahtar = this.kalici.jwk;
    if (this.rol === 0) {
      [this.iz, this.isaret] = await Promise.all([izUret(this.kalici.acik), isaretUret(this.kod, this.kalici.acik)]);
    }
    // Elle katılırken yanlış kurucu onaylandıysa sonradan açılan davet bağlantısı düzeltir.
    if (this.rol === 1 && this.iz && this.kayit.kurucu && !await this.kurucuUyar(this.iz)) {
      for (const a of ['kurucu', 'ilkKurucu', 'yedek', 'eskiIz']) delete this.kayit[a];
      this.bekleyen.clear();
      this.depo.sil('bekleyen');
    }
    if (this.kapali) return;
    this.depo.koy('oda', this.kayit);
    this._canliYaz();
    this.ag = agKur({
      konuYaz: this.sifre.konular[this.rol], konuOku: this.sifre.konular[1 - this.rol], yerel: this.yerel,
      al: b => this._gelen(b).catch(h => console.warn('İleti işlenemedi', h)),
      durum: () => {
        if (this.kapali) return;
        if (this.ag?.acik()) this._tanis();
        this._baglantiBak();
        this.degisti('ag');
      },
    });
    this.tik = setInterval(() => this._tik(), 250);
    setTimeout(() => { this.agBeklendi = true; if (!this.kapali) this.degisti('ag'); }, 6000);
    if (this.rol === 1) setTimeout(() => { this.uzadi = true; if (!this.kapali) this.degisti('ag'); }, 45000);
  }

  // Oda el değiştirdiyse eski kurucunun davet bağlantısı da aynı odayı gösterir.
  async kurucuUyar(iz) { return !!this.kayit.kurucu && (await izUret(this.kayit.kurucu) === iz || !!this.kayit.eskiIz?.includes(iz)); }

  uyandir() {
    if (!this.ag || this.kapali) return;
    this.ag.uyandir();
    if (this.rol === 1) this.ilk = true;
    this._tanis();
    this._nabiz();
  }

  // Odanın en son ne zaman canlı olduğu; uygulama saatler sonra açılınca bayat oda buradan anlaşılır.
  _canliYaz() {
    const m = this.g?.mac;
    this.sonCanli = simdi();
    this.canliMac = !!m && !m.bitti;
    this.depo.koy('sonCanli', { an: Date.now(), mac: this.canliMac });
  }
  _canliBak() {
    const canli = this.rol === 1 ? this.bagli && this.evre === 'icerde' : this.oynadi || this.d.kisiler.some((x, i) => i && !x.bot && this._pidBagli(x.pid));
    if (!canli || (simdi() - this.sonCanli < 20000 && this.canliMac === (!!this.g?.mac && !this.g.mac.bitti))) return;
    this.oynadi = false;
    this._canliYaz();
  }

  _tik() {
    const an = simdi();
    this._baglantiBak();
    this._canliBak();
    if (an - (this.sonNabiz ?? -Infinity) > NABIZ) this._nabiz();
    const gecen = Math.min(an - this.sonTik, 1500);
    this.sonTik = an;
    if (this.rol === 1) {
      this.sessiz = this.bagli ? 0 : this.sessiz + (this.ag?.acik() ? gecen : 0);
      this._adayBak();
      if (!this.bagli && an - (this.sonTanis ?? -Infinity) > 3000) this._tanis();
      for (const k of [...this.kanallar.values()]) {
        if (k !== this.aktif && !k.konustu && an - k.acilis > SESSIZ) this._kanalSil(k);
        else if ((!this.bagli || this.evre !== 'icerde') && an - k.sonGir > 3000) this._gir(k);
      }
      for (const b of this.bekleyen.values()) if (this.bagli && an - b.son > YENIDEN) { b.son = an; this._hamleYolla(b.m); }
      return;
    }
    for (const k of this.kanallar.values()) {
      if (k.pid) { if (an - k.sonGelen < KOPUK && k.surum !== this.d.surum && an - k.sonDurum > YENIDEN) this._durumYolla(k); }
      else if (an - k.sonGelen > (k.konustu ? SAHIPSIZ : SESSIZ)) this._kanalSil(k);
    }
    if (this.adaylik) return;
    this._yedekBak(an);
    this._yoklaBak(gecen);
    this._kopanBak(gecen);
    this.botlar.bak();
    const izi = this._bagliIzi();
    if (izi !== this.bagliIzi) { this.bagliIzi = izi; this._isle(); }
    const mac = this.d.mac;
    if (!mac || mac.durum.bitti) return;
    // Oyun saati yalnız herkes bağlıyken ilerler; kopma kimseye süre kaybettirmez.
    if (this._macBagli().every((b, i) => b || mac.ayrilan.includes(i))) mac.saat += gecen;
    let yeni = null;
    try { yeni = this._modul().zaman(kopya(mac.durum), this._ctx()); } catch (h) { console.error('zaman hatası', h); }
    if (yeni) { this._durumKoy(yeni); this._isle(); }
  }

  _baglantiBak() {
    const k = this.rol === 1 ? this.aktif : null;
    const b = this.rol === 0 ? !!this.ag?.acik() || this._botlaYeter() : !!this.ag?.acik() && !!k && simdi() - k.sonGelen < KOPUK;
    if (b === this.bagli) return;
    this.bagli = b;
    if (this.rol === 1 && !b) this.ilk = true;
    this.degisti('baglanti');
  }

  // ---- Tanışma: oda anahtarıyla; içinde yalnız rastgele oturum kimlikleri ve açık anahtarlar gider ----
  async _odaYolla(tur, hedef, veri = {}) {
    if (!this.ag?.acik() || this.kapali) return;
    const p = await this.sifre.sar(this.rol, { v: 1, r: this.rol, o: this.oturum, h: hedef, s: ++this.sayac, t: tur, d: { ...veri, p: this.protokol } });
    const b = new Uint8Array(1 + p.length);
    b.set(p, 1);
    this.ag?.gonder(b);
  }
  _tanis() {
    this.sonTanis = simdi();
    if (this.rol === 0) this._odaYolla('uyandim', '');
    else this._odaYolla('merhaba', '', { acik: this.gecici.acik });
  }

  // n: kurucunun her kanal açılışında yeniden ürettiği rastgele değer. Anahtarlar ona bağlıdır; silinen bir
  // kanal aynı oturumla yeniden açılsa bile kaydedilmiş eski paketler çözülemez.
  async _kanalAc(onunOturumu, n, ciftler, acikKurucu, acikGecici, acikMisafir) {
    const [kur, mis] = this.rol === 0 ? [this.oturum, onunOturumu] : [onunOturumu, this.oturum];
    const s = await kanalKur({ rol: this.rol, ciftler, tuz: this.sifre.tuz, baglam: [kur, mis, n, acikKurucu, acikGecici, acikMisafir].join('|') });
    const an = simdi();
    const k = { ...s, o: onunOturumu, n, sayac: 0, enSayac: 0, gorulen: new Set(), acilis: an, konustu: false, sonGelen: an, sonDurum: -Infinity, sonGir: -Infinity,
      surum: -1, pid: null, ad: '', anlikIzin: hizSiniri(12), konusIzin: hizSiniri(15), hamleIzin: hizSiniri(20), adIzin: hizSiniri(1) };
    this._yerAc(this.rol === 0 ? 24 : 8);
    this.kanallar.set(k.okuEtiketi, k);
    return k;
  }

  // Tablo dolduysa yeni gelen değil en eski sahipsiz kanal gider; onaylı oyuncununki hiç silinmez.
  _yerAc(sinir) {
    if (this.kanallar.size < sinir) return;
    const l = [...this.kanallar.values()].filter(k => !k.pid && k !== this.aktif);
    const k = l.find(x => !x.konustu) ?? l.find(x => !this.istekler?.includes(x)) ?? l[0];
    if (k) this._kanalSil(k);
  }
  _kurulabilir(o) { return !this.kuruluyor.has(o) && this.kuruluyor.size < 8 && this.kanalIzin(); }

  // Kod elle yazıldıysa kurucunun anahtarını oyuncu, iki ekrandaki işaretleri karşılaştırarak onaylar.
  // Onaydan önce kanal kurulmaz, ad bile yollanmaz.
  get aday() {
    if (this.kayit.kurucu || !this.adaylar) return null;
    // Ekrandaki aday yanıtlanana kadar değişmez; düğmeye basarken altından başkası çıkmasın.
    if (!this.adaylar.has(this.gosterilen)) this.gosterilen = [...this.adaylar].find(([, a]) => a.isaret)?.[0] ?? null;
    const a = this.adaylar.get(this.gosterilen);
    return a ? { acik: this.gosterilen, isaret: a.isaret, cok: this.adaylar.size + this.elenen.size > 1 } : null;
  }
  // Liste dolunca yeni gelen değil en eski aday düşer; gerçek kurucu her tanışmada yeniden yanıt verdiği için geri gelir.
  async _adayEkle(acik) {
    if (this.adaylar.has(acik) || this.elenen.has(acik) || !this.adayIzin()) return;
    if (this.adaylar.size >= 12) this.adaylar.delete([...this.adaylar.keys()].find(x => x !== this.gosterilen));
    const a = { isaret: null };
    this.adaylar.set(acik, a);
    a.isaret = await isaretUret(this.kod, acik);
    if (!this.kapali && this.adaylar.get(acik) === a) this.degisti('evre');
  }
  adayYanit(acik, ayni) {
    if (!this.adaylar.has(acik) || this.kayit.kurucu) return;
    if (ayni) this._sabitle(acik);
    else {
      this.adaylar.delete(acik);
      this.elenen.add(acik);
      if (this.elenen.size > 200) this.elenen.delete(this.elenen.values().next().value);
    }
    this._tanis();
    this.degisti('evre');
  }
  _sabitle(acik) { this.kayit.kurucu = acik; this.depo.koy('oda', this.kayit); }

  async _odaGeldi(paket) {
    const z = await this.sifre.ac(1 - this.rol, paket);
    if (this.kapali || !nesne(z) || z.v !== 1 || z.r !== 1 - this.rol || !metin(z.o, 64, 16) || !metin(z.h, 64) || !nesne(z.d)) return;
    if (this.yoklama && z.t !== 'selam') return;
    const p = tam(z.d.p, 0, 1e6) ? z.d.p : 0;
    if (p !== this.protokol) {
      if (this.rol === 1 && z.t === 'selam' && z.h !== this.oturum) return;
      if (this.rol === 0 && !this.surumIzin()) return;
      this.surumFarki = p > this.protokol ? 'bu' : 'o';
      if (this.rol === 0) this._odaYolla('surum', z.o);
      this.degisti('surum');
      return;
    }
    const var_ = [...this.kanallar.values()].find(k => k.o === z.o && (this.rol === 0 || z.t !== 'selam' || k.n === z.d.n));
    if (this.rol === 0) {
      if (z.t !== 'merhaba' || !metin(z.d.acik, 100, 80)) return;
      const selamla = async n => this._odaYolla('selam', z.o, { n, kalici: this.kalici.acik, gecici: this.gecici.acik,
        kanit: await kanitUret(this.kalici.ozel, z.d.acik, [this.oturum, z.o, n, this.gecici.acik].join('|')) });
      if (var_) {
        if (simdi() - (var_.sonSelam ?? -Infinity) > 800) { var_.sonSelam = simdi(); await selamla(var_.n); }
        return;
      }
      if (!this._kurulabilir(z.o)) return;
      this.kuruluyor.add(z.o);
      try {
        const k = await this._kanalAc(z.o, kimlik(16), [[this.kalici.ozel, z.d.acik], [this.gecici.ozel, z.d.acik]], this.kalici.acik, this.gecici.acik, z.d.acik);
        k.sonSelam = simdi();
        await selamla(k.n);
      } finally { this.kuruluyor.delete(z.o); }
      return;
    }
    if (z.t === 'uyandim') { if (!var_ && simdi() - (this.sonTanis ?? -Infinity) > 500) this._tanis(); return; }
    if (z.t !== 'selam' || z.h !== this.oturum || var_ || !metin(z.d.kalici, 100, 80) || !metin(z.d.gecici, 100, 80) || !metin(z.d.kanit, 32, 32) || !metin(z.d.n, 32, 32)
      || (this.kayit.kurucu && this.kayit.kurucu !== z.d.kalici && !this._yedekten(z.d.kalici))) return;
    if (await kanitUret(this.gecici.ozel, z.d.kalici, [z.o, this.oturum, z.d.n, z.d.gecici].join('|')) !== z.d.kanit) return;
    // Kurucunun anahtarı bağlantıdaki özetle ya da işaret karşılaştırmasıyla doğrulanır, sonra değişmez.
    if (!this.kayit.kurucu) {
      if (!this.kayit.iz) return this._adayEkle(z.d.kalici);
      if (await izUret(z.d.kalici) !== this.kayit.iz) return;
      this._sabitle(z.d.kalici);
    }
    // Yeni kanala geçildikten sonra, ondan önce görülmüş bir selam yalnız eski bir kaydın yinelenmesidir.
    const no = z.o + z.d.n;
    if (!this.selamlar.has(no)) this.selamlar.set(no, ++this.selamNo);
    if (this.selamlar.size > 200) this.selamlar.delete(this.selamlar.keys().next().value);
    if (this.selamlar.get(no) < (this.aktif?.selamNo ?? 0)) return;
    if ((this.kayit.kurucu !== z.d.kalici && !this._yedekten(z.d.kalici)) || !this._kurulabilir(no)) return;
    this.kuruluyor.add(no);
    try {
      const k = await this._kanalAc(z.o, z.d.n, [[this.gecici.ozel, z.d.kalici], [this.gecici.ozel, z.d.gecici]], z.d.kalici, z.d.gecici, this.gecici.acik);
      k.selamNo = this.selamlar.get(no);
      k.kalici = z.d.kalici;
      this._gir(k);
    } finally { this.kuruluyor.delete(no); }
  }

  // ---- Kişiye özel kanal ----
  _kanal() { return this.aktif ?? null; }
  async _gir(k) {
    k.sonGir = simdi();
    // Oda el değiştirse de kimlik ilk kurucuya bağlı kalır; yeni kurucu herkesi tanır.
    this.odaKimlik ??= odaKimligi(this.cihaz, this.kod, this.kayit.ilkKurucu ?? this.kayit.kurucu);
    this._yolla(k, 'gir', { cihaz: await this.odaKimlik, ad: this.ad, uyg: this.surum, acik: this.kalici.acik });
  }

  async _yolla(k, tur, veri = {}) {
    if (!k || !this.ag?.acik() || this.kapali) return;
    const p = await k.sar({ v: 1, r: this.rol, o: this.oturum, s: ++k.sayac, t: tur, d: veri });
    const b = new Uint8Array(9 + p.length);
    b[0] = 1;
    b.set(k.yazEtiketi, 1);
    b.set(p, 9);
    this.ag?.gonder(b);
  }

  _nabiz() {
    this.sonNabiz = simdi();
    if (this.rol === 1) this._yolla(this._kanal(), 'nabiz', { surum: this.ilk || !this.g ? -1 : this.g.surum, ad: this.ad, ...(this.yedekVeri && { y: this.yedekVeri.surum }) });
    else for (const k of this.kanallar.values()) if (k.konustu) this._yolla(k, 'nabiz');
  }

  async _gelen(b) {
    if (this.kapali || b.length < 40 || b.length > 65536) return;
    if (b[0] === 0) return this._odaGeldi(b.slice(1));
    if (b[0] !== 1) return;
    const k = this.kanallar.get(onaltilik(b.subarray(1, 9)));
    if (!k) return;                                  // başka oyuncunun kanalı: anahtarı bizde yok
    const z = await k.ac(b.slice(9));
    if (this.kapali || !nesne(z) || z.v !== 1 || z.r !== 1 - this.rol || z.o !== k.o || !tam(z.s, 1, Number.MAX_SAFE_INTEGER)
      || !metin(z.t, 16, 1) || !nesne(z.d) || !this.kanallar.has(k.okuEtiketi)) return;
    if (z.s <= k.enSayac - PENCERE || k.gorulen.has(z.s)) return;
    k.gorulen.add(z.s);
    if (z.s > k.enSayac) {
      k.enSayac = z.s;
      if (k.gorulen.size > PENCERE * 2) for (const s of k.gorulen) if (s <= k.enSayac - PENCERE) k.gorulen.delete(s);
    }
    k.sonGelen = simdi();
    k.konustu = true;
    if (this.rol === 0) this._misafirden(k, z.t, z.d);
    else this._kurucudan(k, z.t, z.d);
  }

  // ---- Kurucu: kapı ve kişiler ----
  _misafirden(k, tur, d) {
    if (tur === 'gir') {
      if (!metin(d.cihaz, 64, 64)) return;
      k.uyg = metin(d.uyg, 40) ? d.uyg : '';
      k.acik = metin(d.acik, 100, 80) ? d.acik : null;
      const ad = adDuzelt(typeof d.ad === 'string' ? d.ad : '') || 'Misafir';
      const kisi = this.d.kisiler.find(x => x.cihaz === d.cihaz);
      if (this.adaylik) {                            // odadan bir oyuncu daha kurucuyu yitirdi: oda bu telefona geçer
        if (!kisi || kisi === this.d.kisiler[0]) return;
        this.adaylik = false;
        this.onay();
      }
      if (kisi === this.d.kisiler[0]) return;
      if (kisi) { this._bagla(k, kisi); this._adIste(k, kisi, ad); return; }
      if (k.pid) return;                             // onaylı kanal kimlik değiştiremez
      if (simdi() - (this.susturulan.get(d.cihaz) ?? -Infinity) < SUSTUR) { this._yolla(k, 'son', { neden: 'red' }); return; }
      k.cihaz = d.cihaz; k.ad = ad;
      if (this.d.kisiler.filter(x => !x.bot).length >= EN_COK_KISI) { this._yolla(k, 'son', { neden: 'dolu' }); return; }
      const donen = this.d.eskiler?.find(x => x.cihaz === d.cihaz);
      if (donen && this.d.kisiler.length < EN_COK_KISI) {
        this.d.eskiler = this.d.eskiler.filter(x => x !== donen);
        const y = { ...donen, ad: '' };
        this.d.kisiler.push(y);
        k.pid = y.pid;
        this._adKoy(y, ad);
        return;
      }
      this._yolla(k, 'bekle');
      if (this.istekler.includes(k)) return;
      const eski = this.istekler.find(x => x.cihaz === k.cihaz);
      if (eski) this._kanalSil(eski, true);
      if (this.istekler.length >= 8) return;
      this.istekler.push(k);
      this.degisti('istek');
      return;
    }
    if (!k.pid) return;
    if (tur === 'nabiz') {
      const ad = adDuzelt(typeof d.ad === 'string' ? d.ad : ''), kisi = this._kisi(k.pid);
      if (ad && kisi) this._adIste(k, kisi, ad);
      if (Number.isSafeInteger(d.y)) this._yedekAlindi(k, d.y);
      if (Number.isSafeInteger(d.surum)) {
        k.surum = d.surum;
        if (k.surum !== this.d.surum && simdi() - k.sonDurum > 300) this._durumYolla(k);
      }
    } else if (tur === 'hamle') { if (k.hamleIzin()) this._hamleGeldi(k.pid, d, k); }
    else if (tur === 'anlik') {
      const i = this._koltuk(k.pid);
      if (i >= 0 && d.macId === this.d.mac.macId && k.anlikIzin() && this._anlikGecerli(d.o)) this._anlikDagit(i, d.o);
    } else if (tur === 'konus') { if (metin(d.h, 40) && this._konusGecerli(d.o) && k.konusIzin()) this._konusDagit(k.pid, d.h, d.o); }
    else if (tur === 'ayriliyor') this.cikar(k.pid, true);
  }

  _kisi(pid) { return this.d.kisiler.find(x => x.pid === pid); }
  _adIste(k, kisi, ad) { if (kisi.istenen !== ad && k.adIzin()) this._adKoy(kisi, ad); }
  _adKoy(kisi, ad) {
    if (kisi.istenen === ad) return;
    kisi.istenen = ad;
    let a = ad;
    for (let i = 2; this.d.kisiler.some(x => x !== kisi && x.ad === a); i++) a = `${ad.slice(0, 17)} ${i}`;
    if (kisi.ad === a) return;
    kisi.ad = a;
    this._isle();
  }
  _kanalSil(k, sessiz) {
    this.kanallar.delete(k.okuEtiketi);
    const i = this.istekler?.indexOf(k) ?? -1;
    if (i >= 0) { this.istekler.splice(i, 1); if (!sessiz) this.degisti('istek'); }
  }
  _bagla(k, kisi) {
    for (const x of [...this.kanallar.values()]) if (x !== k && x.pid === kisi.pid) this._kanalSil(x, true);
    if (k.pid === kisi.pid) { this._durumYolla(k); return; }
    k.pid = kisi.pid; k.surum = -1; k.sonGelen = simdi();
    this._durumYolla(k);
  }
  kabul(k) {
    if (!this.istekler.includes(k)) return;
    // Yer yoksa maçta oynamayan bir bot kalkar; hepsi oynuyorsa kurucu karar verir.
    if (this.d.kisiler.length >= EN_COK_KISI && this.d.kisiler.some(x => x.bot)) {
      const bos = this.d.kisiler.findLast(x => x.bot && (this._koltuk(x.pid) < 0 || this.d.mac.durum.bitti));
      if (!bos) { this.degisti('botDolu'); return; }
      this.cikar(bos.pid, true);
    }
    this.istekler.splice(this.istekler.indexOf(k), 1);
    if (this.d.kisiler.length >= EN_COK_KISI) { this._yolla(k, 'son', { neden: 'dolu' }); this.degisti('istek'); return; }
    const kisi = { pid: kimlik(6), cihaz: k.cihaz, ad: '', galibiyet: 0 };
    this.d.kisiler.push(kisi);
    k.pid = kisi.pid;
    this._adKoy(kisi, k.ad);                         // saklar, yollar, çizer
  }
  reddet(k) { this._sustur(k.cihaz); this._yolla(k, 'son', { neden: 'red' }).then(() => this._kanalSil(k)); }

  _sustur(cihaz) {
    this.susturulan.set(cihaz, simdi());
    if (this.susturulan.size > 50) this.susturulan.delete(this.susturulan.keys().next().value);
  }

  // Odadan çıkarır; maçtaysa koltuğu da boşalır.
  cikar(pid, kendi = false) {
    const i = this.d.kisiler.findIndex(x => x.pid === pid);
    if (this.rol !== 0 || i < 1) return;
    if (!kendi && !this.d.kisiler[i].bot) this._sustur(this.d.kisiler[i].cihaz);
    this._koltukBosalt(pid);
    this.d.kisiler.splice(i, 1);
    delete this.d.oneriler[pid];
    for (const k of [...this.kanallar.values()]) if (k.pid === pid) {
      k.pid = null;
      this._yolla(k, 'son', { neden: 'cikarildin' }).then(() => this._kanalSil(k));
    }
    this._isle();
  }
  // Uygulamasını kapatıp dönmeyen oyuncu oyunu ve odayı kilitlemesin. Kimliği saklanır: dönerse kapı çalmadan, skoruyla girer.
  _kopanBak(gecen) {
    if (!this.ag?.acik()) return;
    for (const x of this.d.kisiler.slice(1)) {
      if (x.bot) continue;
      if (this._pidBagli(x.pid)) { x.kopuk = 0; continue; }
      x.kopuk = (x.kopuk ?? 0) + gecen;
      if (x.kopuk > (this._koltuk(x.pid) >= 0 && !this.d.mac.durum.bitti ? this.dusme.mac : this.dusme.oda)) this._dusur(x);
    }
  }
  _dusur(kisi) {
    this._koltukBosalt(kisi.pid);
    this.d.kisiler.splice(this.d.kisiler.indexOf(kisi), 1);
    delete this.d.oneriler[kisi.pid];
    this.d.eskiler = [...(this.d.eskiler ?? []).filter(x => x.cihaz !== kisi.cihaz), { pid: kisi.pid, cihaz: kisi.cihaz, galibiyet: kisi.galibiyet }].slice(-10);
    for (const k of [...this.kanallar.values()]) if (k.pid === kisi.pid) this._kanalSil(k, true);
    this.dusen = kisi.ad;
    this._isle();
    this.degisti('dustu');
  }
  // ---- Botlar ----
  botEkle() {
    if (this.rol !== 0 || this.d.kisiler.length >= EN_COK_KISI) return false;
    this.d.kisiler.push({ pid: kimlik(6), cihaz: '', ad: botAdi(this.d.kisiler.map(x => x.ad)), galibiyet: 0, bot: true });
    this._isle();
    return true;
  }
  _botVar() { return !!this.oyunlar.get(this.d.oyun)?.bot; }
  // Karşıda yalnız bot varsa internet gerekmez: maçta oturanlara, maç dışında ulaşılabilen kişilere bakılır.
  _botlaYeter() {
    const { mac, kisiler } = this.d;
    if (!kisiler.some(x => x.bot)) return false;
    if (mac && !mac.durum.bitti) return mac.koltuklar.every((p, i) => p === kisiler[0].pid || mac.ayrilan.includes(i) || this._kisi(p)?.bot);
    return kisiler.every((x, i) => i === 0 || x.bot || !this._pidBagli(x.pid));
  }
  // Bot sürekli hata verdi: bu oyunda bot kapanır. Yeterince kişi varsa onlar sürdürür.
  botBozuk() {
    const giris = this.oyunlar.get(this.d.oyun), { mac } = this.d;
    if (!giris || !mac) return;
    giris.bot = null;
    this.botlar.dur();
    const oynayan = mac.koltuklar.filter(p => this._koltuk(p) >= 0), bot = oynayan.filter(p => this._kisi(p)?.bot);
    if (oynayan.length - bot.length < 2) this._menuye();
    else for (const p of bot) this._koltukBosalt(p);
    this._isle();
    this.degisti('botBozuk');
  }

  // "Onsuz devam et": odada kalır, bu maçtaki koltuğu boşalır.
  onsuz(pid) { if (this._koltukBosalt(pid)) this._isle(); }
  _koltukBosalt(pid) {
    const mac = this.d.mac, i = this._koltuk(pid);
    if (i < 0 || pid === this.d.kisiler[0].pid || mac.durum.bitti) return false;
    const m = this._modul();
    let yeni = null;
    try { yeni = m.ayril?.(kopya(mac.durum), i, this._ctx()) ?? null; } catch (h) { console.error('ayril hatası', h); }
    mac.ayrilan.push(i);
    if (yeni) this._durumKoy(yeni);
    else this._menuye();                             // modül sürdüremiyorsa maç sayılmadan biter
    return true;
  }

  siraKaristir() {
    this.d.kisiler = [this.d.kisiler[0], ...karistir(this.d.kisiler.slice(1))];
    this._isle();
  }

  _pidBagli(pid) {
    if (pid === this.d.kisiler[0].pid) return !!this.ag?.acik() || this._botlaYeter();
    if (this._kisi(pid)?.bot) return true;
    const an = simdi();
    for (const k of this.kanallar.values()) if (k.pid === pid && an - k.sonGelen < KOPUK) return true;
    return false;
  }
  _bagliIzi() { return this.d.kisiler.map(x => +this._pidBagli(x.pid)).join(''); }
  _macBagli() { return this.d.mac.koltuklar.map(p => this._pidBagli(p)); }
  // Maçta oynayan koltuk; izleyen ya da ayrılan için -1.
  _koltuk(pid) {
    const i = this.d.mac?.koltuklar.indexOf(pid) ?? -1;
    return i >= 0 && !this.d.mac.ayrilan.includes(i) ? i : -1;
  }
  // Uygulama sürümü bu telefondakinden farklı olan bağlı oyuncular.
  farkliSurum() {
    if (this.rol === 1) return this.g?.uyg && this.g.uyg !== this.surum ? [this.g.kisiler[0].ad] : [];
    return [...this.kanallar.values()].filter(k => k.pid && k.uyg !== this.surum && this._pidBagli(k.pid)).map(k => this._kisi(k.pid)?.ad).filter(Boolean);
  }
  hazirKisiler() { return this.d.kisiler.filter(x => this._pidBagli(x.pid)); }

  // ---- Kurucu: yetkili durum ----
  _modul() { return this.oyunlar.get(this.d.oyun).oyun; }
  _ctx() {
    const m = this.d.mac, haf = this.d.hafiza, id = this.d.oyun;
    return {
      simdi: m.saat, gercekSaat: Date.now(), rastgele, karistir, veri: this.oyunlar.get(id)?.veri ?? null,
      oyuncuSayisi: m.koltuklar.length, adlar: this._macAdlari(), bagli: this._macBagli(),
      ayrilan: [...m.ayrilan], baslayan: m.baslayan, yoneten: m.koltuklar.indexOf(this.d.kisiler[0].pid),
      hafiza: { al: ad => kopya(haf[`${id}:${ad}`] ?? null), koy: (ad, x) => { haf[`${id}:${ad}`] = kopya(x); } },
    };
  }
  _macAdlari() {
    const m = this.d.mac;
    m.koltuklar.forEach((p, i) => { const a = this._kisi(p)?.ad; if (a) m.adlar[i] = a; });
    return [...m.adlar];
  }

  _gorunum(pid) {
    const { surum, sahne, oyun, ayarlar, mac, oneriler, kisiler } = this.d;
    const g = {
      surum, sahne, oyun, ayarlar, oneriler, benPid: pid, mac: null, uyg: this.surum, yedek: this._insan() > 2 ? this.d.yedek ?? null : null,
      kisiler: kisiler.map(x => ({ pid: x.pid, ad: x.ad, galibiyet: x.galibiyet, bagli: this._pidBagli(x.pid), ...(x.bot && { bot: true }) })),
    };
    if (mac) {
      const ben = this._koltuk(pid);
      const v = ben >= 0 ? this._modul().gorunum(mac.durum, ben, this._ctx()) : null;
      g.mac = { macId: mac.macId, ben, adlar: this._macAdlari(), bagli: this._macBagli(), ayrilan: mac.ayrilan, koltuklar: mac.koltuklar,
        adim: String(v?.adim ?? mac.durum.adim ?? ''), rovans: mac.rovans, bitti: !!mac.durum.bitti, g: v };
    }
    return g;
  }

  _sakla() { return this.depo.koy('durum', this.d); }
  _durumYolla(k) {
    k.sonDurum = simdi();
    let v;
    try { v = this._gorunum(k.pid); } catch (h) { console.error('gorunum hatası', h); return; }
    this._yolla(k, 'durum', { ...v, onaylar: this.d.islenen.filter(i => i.p === k.pid).slice(-12).map(i => i.id) });
  }
  _yerelGorunum() {
    this.g = kopya(this._gorunum(this.d.kisiler[0].pid));
    this.alindi = simdi();
    this._olayHazirla();
  }
  // Değişikliği önce sakla, sonra yolla, sonra çiz.
  _isle() {
    this.d.surum++;
    this._sakla();
    for (const k of this.kanallar.values()) if (k.pid) this._durumYolla(k);
    this._yerelGorunum();
    this.degisti('gorunum');
    this.botlar.sonra();
  }

  _hamleGeldi(pid, m, k) {
    if (!nesne(m) || !metin(m.id, 64, 8) || !metin(m.macId, 64) || !metin(m.adim, 200) || !nesne(m.h)
      || JSON.stringify(m.h).length > HAMLE_SINIRI) return false;
    const sirali = k && m.sirali === true && m.macId === this.d.mac?.macId;
    if (sirali && k.siraMac !== m.macId) { k.siraMac = m.macId; k.sira = 0; }
    if (this.d.islenen.some(i => i.id === m.id && i.p === pid)) {
      if (sirali && m.q === k.sira + 1) k.sira = m.q;
      if (k) this._durumYolla(k);
      return false;
    }
    if (sirali) { if (m.q !== k.sira + 1) return false; k.sira = m.q; }
    let degisti = false;
    try { degisti = m.cekirdek === true ? this._cekirdek(pid, m) : this._oyunHamlesi(pid, m); }
    catch (h) { console.error('Hamle işlenemedi', h); }
    if (!this._kisi(pid)?.bot) this.d.islenen.push({ id: m.id, p: pid });
    if (this.d.islenen.length > 150) this.d.islenen.splice(0, this.d.islenen.length - 150);
    if (degisti) this._isle();
    else { this._sakla(); if (k) this._durumYolla(k); }
    return !!degisti;
  }

  _oyunHamlesi(pid, m) {
    const mac = this.d.mac, i = this._koltuk(pid);
    if (i < 0 || mac.macId !== m.macId || mac.durum.bitti) return false;
    if (this._gorunum(pid).mac.adim !== m.adim) return false;
    const yeni = this._modul().hamle(kopya(mac.durum), i, kopya(m.h), this._ctx());
    if (!yeni) return false;
    this._durumKoy(yeni);
    return true;
  }

  _durumKoy(yeni) {
    const mac = this.d.mac;
    mac.durum = yeni;
    const b = yeni.bitti;
    if (!b || mac.sayildi) return;
    mac.sayildi = true;
    const kz = Array.isArray(b.kazananlar) ? b.kazananlar : [];
    // Herkesin kazandığı maç beraberliktir, işbirlikçi oyunda kazanan sayılmaz.
    if (b.gecersiz || b.ortak || kz.length === mac.koltuklar.length) return;
    for (const i of kz) { const x = this._kisi(mac.koltuklar[i]); if (x) x.galibiyet++; }
  }

  _sahne(d) { return d.sahne + ':' + (d.mac?.macId ?? ''); }
  _menuye() { this.d.sahne = 'menu'; this.d.oyun = null; this.d.mac = null; this.d.ayarlar = {}; }

  // Çekirdek hamleleri: oyunu kurucu seçer; misafir öneri ve rövanş isteği yollar.
  _cekirdek(pid, m) {
    const d = this.d, h = m.h, kurucu = pid === d.kisiler[0].pid;
    if (m.adim !== this._sahne(d)) return false;
    if (h.tip === 'oner' && d.sahne === 'menu') {
      if (!this.oyunlar.has(h.oyun)) return false;
      if (d.oneriler[pid] === h.oyun) delete d.oneriler[pid]; else d.oneriler[pid] = h.oyun;
      return true;
    }
    if (h.tip === 'rovans' && d.sahne === 'mac' && d.mac.durum.bitti) {
      const { mac } = d;
      if (!mac.koltuklar.includes(pid)) return false;
      if (kurucu && h.hemen === true) return this._rovansKur();
      if (mac.rovans.includes(pid)) return false;
      mac.rovans.push(pid);
      // Bağlantısı bir an kopan oyuncu dışarıda kalmasın: beklenir, kurucu isterse beklemeden başlatır.
      if (mac.koltuklar.every((p, i) => mac.rovans.includes(p) || mac.ayrilan.includes(i) || !this._kisi(p) || this._kisi(p).bot)) this._rovansKur();
      return true;
    }
    if (!kurucu) return false;
    if (h.tip === 'sec' && d.sahne !== 'mac') {
      const o = this.oyunlar.get(h.oyun);
      if (!o) return false;
      d.sahne = 'lobi'; d.oyun = o.id;
      d.ayarlar = Object.fromEntries((o.oyun.ayarlar ?? []).map(a => [a.id, a.varsayilan]));
      return true;
    }
    if (h.tip === 'ayar' && d.sahne === 'lobi') {
      const a = this._modul().ayarlar?.find(x => x.id === h.id);
      const s = a?.secenekler.find(x => x.deger === h.deger);
      if (!s) return false;
      d.ayarlar[a.id] = s.deger;
      return true;
    }
    if (h.tip === 'basla' && d.sahne === 'lobi') return this._macKur(null);
    if (h.tip === 'menu' && d.sahne !== 'menu') { this._menuye(); return true; }
    if (h.tip === 'skorSifirla') { for (const x of d.kisiler) x.galibiyet = 0; return true; }
    return false;
  }

  _rovansKur() {
    const eski = this.d.mac;
    const sonraki = eski.koltuklar[(eski.baslayan + 1) % eski.koltuklar.length];
    if (this._macKur(sonraki)) return true;
    this.d.sahne = 'lobi'; this.d.mac = null;        // sayı artık uymuyor; lobide nedeni yazar
    return true;
  }

  _macKur(baslayanPid) {
    const m = this._modul(), eski = this.d.mac;
    const kisiler = this.hazirKisiler().filter(x => !x.bot || this._botVar()), n = kisiler.length;
    if (n < (m.enAz ?? 2) || n > (m.enCok ?? 2) || kisiler[0].pid !== this.d.kisiler[0].pid) return false;
    const i = kisiler.findIndex(x => x.pid === baslayanPid);
    this.d.mac = {
      macId: kimlik(10), koltuklar: kisiler.map(x => x.pid), adlar: kisiler.map(x => x.ad), ayrilan: [], rovans: [],
      baslayan: i >= 0 ? i : Math.floor(rastgele() * n), saat: Date.now(), sayildi: false, durum: {},
    };
    try { this.d.mac.durum = m.yeniMac(kopya(this.d.ayarlar), this._ctx()); }
    catch (h) { this.d.mac = eski; throw h; }
    this.d.sahne = 'mac';
    this.d.oneriler = {};
    return true;
  }

  // ---- Misafir ----
  _kurucudan(k, tur, d) {
    if (this.aktif !== k) {
      if (k.kalici !== this.kayit.kurucu) {
        if (!this._yedekten(k.kalici)) { this.kanallar.delete(k.okuEtiketi); return; }   // eski kurucu bu arada döndü
        this._kurucuDegis(k.kalici);
      }
      this.aktif = k;
      this.surumFarki = null;
      for (const x of [...this.kanallar.values()]) if (x !== k) this.kanallar.delete(x.okuEtiketi);
      this.ilk = true;
    }
    this._baglantiBak();
    if (tur === 'son') { this.bitti(['dolu', 'red', 'cikarildin', 'kapandi'].includes(d.neden) ? d.neden : 'kapandi'); return; }
    if (tur === 'bekle') { if (this.evre !== 'bekliyor') { this.evre = 'bekliyor'; this.degisti('evre'); } return; }
    if (tur === 'durum') this._durumGeldi(k, d);
    else if (tur === 'yedek') {
      if (!nesne(d.d) || !tam(d.d.surum, 1, Number.MAX_SAFE_INTEGER) || !Array.isArray(d.d.kisiler) || !d.d.kisiler.every(nesne)) return;
      this.yedekVeri = d.d;
      this._nabiz();
    }
    else if (tur === 'konus') { if (this.g && metin(d.k, 40, 4) && this._konusGecerli(d.o)) this.konus(d.k, d.o); }
    else if (tur === 'anlik') {
      const m = this.g?.mac;
      if (m && m.ben >= 0 && d.macId === m.macId && tam(d.k, 0, m.adlar.length - 1) && d.k !== m.ben && this._anlikGecerli(d.o)) this.anlik(d.k, d.o);
    }
  }

  _durumGecerli(d) {
    if (!tam(d.surum, 1, Number.MAX_SAFE_INTEGER) || !['menu', 'lobi', 'mac'].includes(d.sahne) || !nesne(d.ayarlar) || !nesne(d.oneriler)
      || !(d.oyun === null || metin(d.oyun, 40)) || !metin(d.benPid, 40, 4) || !Array.isArray(d.kisiler) || d.kisiler.length < 1 || d.kisiler.length > EN_COK_KISI
      || !d.kisiler.every(x => nesne(x) && metin(x.pid, 40, 4) && metin(x.ad, 40) && Number.isSafeInteger(x.galibiyet) && typeof x.bagli === 'boolean')) return false;
    if (d.sahne !== 'mac') return d.mac === null;
    const m = d.mac, n = m?.koltuklar?.length;
    return nesne(m) && metin(m.macId, 64, 8) && metin(m.adim, 200) && tam(n, 1, EN_COK_KISI) && tam(m.ben, -1, n - 1)
      && Array.isArray(m.adlar) && m.adlar.length === n && m.adlar.every(a => metin(a, 40))
      && Array.isArray(m.bagli) && m.bagli.length === n && Array.isArray(m.ayrilan) && Array.isArray(m.rovans)
      && (m.ben < 0 ? m.g === null : nesne(m.g));
  }

  _durumGeldi(k, d) {
    if (!this._durumGecerli(d)) return;
    let degisti = this.evre !== 'icerde';
    this.evre = 'icerde';
    if (Array.isArray(d.onaylar)) for (const id of d.onaylar) if (this.bekleyen.delete(id)) degisti = true;
    if (!this.g || d.surum > this.g.surum || (d.surum === this.g.surum && this.ilk)) {
      const { onaylar, yedek, ...g } = d;
      this.g = g;
      const y = nesne(yedek) && metin(yedek.pid, 40, 4) && metin(yedek.acik, 100, 80) ? { pid: yedek.pid, acik: yedek.acik } : null;
      if (JSON.stringify(y) !== JSON.stringify(this.kayit.yedek ?? null)) { this.kayit.yedek = y; this.depo.koy('oda', this.kayit); }
      this.alindi = simdi();
      for (const [id, b] of this.bekleyen) if (b.m.cekirdek ? b.m.adim !== this._sahne(g) : b.m.macId !== g.mac?.macId) this.bekleyen.delete(id);
      this._olayHazirla();
      this.ilk = false;
      degisti = true;
    }
    if (degisti) this.depo.koy('bekleyen', this._saklanacak());
    this._nabiz();                                   // aldığımızı bildir
    if (degisti) this.degisti('gorunum');
    if (this.yeniKurucu) { this.yeniKurucu = false; this.degisti('yeniKurucu'); }
  }
  _saklanacak() { return [...this.bekleyen.values()].filter(b => !b.m.cekirdek).map(b => b.m); }

  // Yeni maçta eski özel veriler silinir. Yeniden bağlanınca eski olaylar atlanır.
  _olayHazirla() {
    const mac = this.g.mac;
    if (!mac?.g) { this.macGorulen = null; if (this.rol === 0) this.ilk = false; return; }
    if (mac.macId !== this.macGorulen) {
      this.macGorulen = mac.macId;
      this.olayEsik = 0;
      for (const a of this.depo.adlar('ozel:')) if (!a.startsWith(`ozel:${mac.macId}:`)) this.depo.sil(a);
    }
    this.atla = this.ilk;
    if (this.ilk) {
      const l = Array.isArray(mac.g.olaylar) ? mac.g.olaylar : [];
      this.olayEsik = Math.max(this.olayEsik, Number(mac.g.olayNo) || 0, ...l.map(o => Number(o?.olayNo) || 0));
    }
    if (this.rol === 0) this.ilk = false;
  }
  yeniOlaylar(liste) {
    if (!Array.isArray(liste)) return [];
    const y = liste.filter(o => nesne(o) && o.olayNo > this.olayEsik).sort((a, b) => a.olayNo - b.olayNo);
    if (y.length) this.olayEsik = y.at(-1).olayNo;
    return y;
  }

  // ---- Hamle girişi (iki rolde de) ----
  hamle(h, { cekirdek = false, oto = false, sirali = false } = {}) {
    if (!this.g || this.kapali) return false;
    const m = { id: kimlik(9), macId: this.g.mac?.macId ?? '', adim: cekirdek ? this._sahne(this.g) : this.g.mac?.adim ?? '', h: kopya(h) };
    if (cekirdek) m.cekirdek = true;
    if (this.rol === 0) { this.oynadi = true; return this._hamleGeldi(this.d.kisiler[0].pid, m, null); }
    if (cekirdek && !this.bagli) return false;
    if (oto) m.oto = true;
    if (sirali) m.sirali = true;
    this.bekleyen.set(m.id, { m, son: simdi() });
    this.depo.koy('bekleyen', this._saklanacak());
    if (this.bagli) this._hamleYolla(m);
    this.degisti('bekleyen');
    return true;
  }
  get bekliyor() { return this.rol === 1 && [...this.bekleyen.values()].some(b => !b.m.oto && !b.m.sirali); }
  // Sıralı hamleler kanal içinde numara alır; kurucu numara atlatmaz, böylece sıra bozulmaz.
  _hamleYolla(m) {
    const k = this._kanal();
    if (!k) return;
    if (m.sirali && k.siraMac !== m.macId) { k.siraMac = m.macId; k.sira = 0; }
    if (m.sirali && m.kanal !== k.okuEtiketi) { m.kanal = k.okuEtiketi; m.q = ++k.sira; }
    const { kanal, ...y } = m;
    this._yolla(k, 'hamle', y);
  }

  // ---- Kurucu koparsa oda el değiştirir ----
  // Kurucu, odada en az üç kişi varken bir misafirin telefonunda odanın kopyasını tutar ve onun açık anahtarını herkese
  // bildirir. Kurucudan ses kesilince yedek aday olur; ancak kurucuyu yitirmiş bir oyuncu daha ona gelirse odayı devralır.
  // Böylece yalnız kendi interneti kesilen telefon odayı kapmaz. Dönen eski kurucu yedeğini yoklar, oda geçmişse misafir olur.
  _insan() { return this.d.kisiler.filter(x => !x.bot).length; }
  _ustlen(y) {
    y.depo = this.depo;
    for (const a of ['degisti', 'bitti', 'anlik', 'konus', 'gecis']) y[a] = this[a];
  }
  _bellekDepo(ilk) {
    const m = new Map(Object.entries(ilk).map(([a, x]) => [a, JSON.stringify(x)]));
    return { al: (a, yoksa = null) => (m.has(a) ? JSON.parse(m.get(a)) : yoksa), koy: (a, x) => { m.set(a, JSON.stringify(x)); return true; }, sil: a => m.delete(a), adlar: (bas = '') => [...m.keys()].filter(a => a.startsWith(bas)) };
  }
  _yanOda(ek) {
    const bos = () => {};
    return new Oda({ kod: this.kod, iz: null, ad: this.ad, cihaz: this.cihaz, oyunlar: this.oyunlar, yerel: this.yerel, surum: this.surum, protokol: this.protokol,
      dusme: this.dusme, sifre: this.sifre, degisti: bos, bitti: bos, anlik: bos, konus: bos, gecis: bos, ...ek });
  }

  // Kurucu: yedeği seçer ve kopyayı taze tutar.
  _yedekBak(an) {
    if (this._insan() < 3) return;
    const { d } = this, kanal = pid => [...this.kanallar.values()].find(k => k.pid === pid && k.acik && k.uyg === this.surum && an - k.sonGelen < KOPUK);
    this.yedekPid ??= d.yedek?.pid;
    this.yedekGorulen ??= an;
    let k = kanal(this.yedekPid);
    if (!k) {
      if (this.yedekPid && this._kisi(this.yedekPid) && an - this.yedekGorulen < YEDEK_BEKLE) return;
      const l = d.kisiler.slice(1).filter(x => !x.bot && kanal(x.pid)), x = l.find(y => this._koltuk(y.pid) >= 0) ?? l[0];
      if (!x) return;
      this.yedekPid = x.pid;
      k = kanal(x.pid);
    }
    this.yedekGorulen = an;
    if (k.yedekSurum === d.surum || an - (k.sonYedek ?? -Infinity) < (k.yedekGiden === d.surum ? 5000 : 1500)) return;
    k.sonYedek = an;
    k.yedekGiden = d.surum;
    this._yedekYolla(k).catch(h => console.warn('Yedek yollanamadı', h));
  }
  async _yedekYolla(k) {
    const { yedek, onceki, ...d } = kopya(this.d);
    d.kisiler[0].cihaz = await (this.benKimlik ??= odaKimligi(this.cihaz, this.kod, this.kayit.ilkKurucu ?? this.kalici.acik));
    const boy = () => new TextEncoder().encode(JSON.stringify(d)).length;
    if (boy() > YEDEK_BOYU) d.hafiza = {};
    if (boy() > YEDEK_BOYU) return;                  // sığmıyor: yedekte bir önceki kopya kalır
    this._yolla(k, 'yedek', { d });
  }
  _yedekAlindi(k, surum) {
    k.yedekSurum = surum;
    if (k.pid !== this.yedekPid || !k.acik || (this.d.yedek?.pid === k.pid && this.d.yedek.acik === k.acik)) return;
    this.d.yedek = { pid: k.pid, acik: k.acik };
    this._isle();
  }

  // Misafir: kurucu sustuysa bildirilen yedeğin anahtarı da geçerlidir.
  _yedekten(acik) { return !!this.kayit.kurucu && !this.bagli && this.sessiz > ADAYI_DINLE && this.kayit.yedek?.acik === acik && acik !== this.kalici.acik; }
  _kurucuDegis(acik) {
    const { kayit } = this, eski = kayit.kurucu;
    kayit.ilkKurucu ??= eski;
    kayit.kurucu = acik;
    kayit.yedek = null;
    this.yedekVeri = null;
    this.yeniKurucu = true;
    this.depo.koy('oda', kayit);
    Promise.all([izUret(eski), izUret(acik)]).then(([e, y]) => {
      if (this.kapali || kayit.kurucu !== acik) return;
      kayit.eskiIz = [...(kayit.eskiIz ?? []), e].slice(-6);
      kayit.iz = y;
      this.depo.koy('oda', kayit);
    });
  }

  // Yedek: kurucu dönene ya da bir oyuncu daha gelene kadar aday olarak bekler.
  _adayBak() {
    const ben = this.g?.benPid;
    if (this.yoklama || this.bagli || !this.yedekVeri || !ben || this.kayit.yedek?.pid !== ben) { this.devir?.durdur(); this.devir = null; return; }
    if (this.devir || this.sessiz < ADAY_MS) return;
    const d = kopya(this.yedekVeri), i = d.kisiler.findIndex(x => x.pid === ben);
    if (i < 1) return;
    const [kisi] = d.kisiler.splice(i, 1);
    d.kisiler.unshift({ ...kisi, cihaz: this.cihaz });
    for (const x of d.kisiler) x.kopuk = 0;
    d.surum += 1000;                                 // ötekilerin gördüğü son görünümden yeni sayılsın
    d.onceki = this.kayit.kurucu;
    this.devir = this._yanOda({ rol: 0, ad: kisi.ad, adaylik: true, onay: () => this._devral(),
      depo: this._bellekDepo({ durum: d, oda: { kod: this.kod, rol: 0, anahtar: this.kayit.anahtar, ilkKurucu: this.kayit.ilkKurucu ?? this.kayit.kurucu } }) });
    this.devir.baslat().catch(h => console.warn('Aday kurulamadı', h));
  }
  _devral() {
    const y = this.devir, bekleyen = [...this.bekleyen.values()].map(b => b.m).filter(m => !m.cekirdek);
    this.devir = null;
    this._ustlen(y);
    this.depo.sil('bekleyen');
    this.depo.koy('oda', y.kayit);
    y._sakla();
    y._canliYaz();
    this.durdur();
    this.gecis(y, 'devraldi');
    for (const m of bekleyen) y._hamleGeldi(y.d.kisiler[0].pid, m, null);
  }

  // Kurucu: yedeği uzun süre yoksa oda ona geçmiş olabilir; misafir gibi kapısını yoklar.
  _yoklaBak(gecen) {
    if (!this.ag?.acik()) return;
    const { yedek, onceki, kisiler } = this.d;
    this.yalniz = kisiler.some((x, i) => i && !x.bot && this._pidBagli(x.pid)) ? 0 : (this.yalniz ?? 0) + gecen;
    this.yedeksiz = yedek && !this._pidBagli(yedek.pid) ? (this.yedeksiz ?? 0) + gecen : 0;
    const hedef = this.yedeksiz > 3000 && (this.yalniz > 3000 || this.yedeksiz < 60000) ? yedek.acik : onceki && this.yalniz > 20000 ? onceki : null;
    if (hedef === (this.yokla?.hedef ?? null)) return;
    this.yokla?.oda.durdur();
    this.yokla = null;
    if (!hedef) return;
    const oda = this._yanOda({ rol: 1, yoklama: true, degisti: () => { if (oda.evre === 'icerde' && oda.g && this.yokla?.oda === oda) this._cekil(oda); },
      depo: this._bellekDepo({ oda: { kod: this.kod, rol: 1, anahtar: this.kayit.anahtar, kurucu: hedef, ilkKurucu: this.kayit.ilkKurucu ?? this.kalici.acik, eskiIz: [this.iz] } }) });
    this.yokla = { hedef, oda };
    oda.baslat().catch(h => console.warn('Yoklama kurulamadı', h));
  }
  _cekil(y) {
    this.yokla = null;
    this._ustlen(y);
    y.yoklama = false;
    this.durdur();
    this.depo.sil('durum');
    this.depo.koy('oda', y.kayit);
    y._canliYaz();
    this.gecis(y, 'cekildi');
  }

  // ---- Anlık (kalıcı olmayan) hareketler ----
  _anlikGecerli(o) { return nesne(o) && JSON.stringify(o).length <= ANLIK_SINIRI; }
  _anlikDagit(koltuk, o) {
    const { macId } = this.d.mac;
    for (const k of this.kanallar.values()) {
      const i = k.pid ? this._koltuk(k.pid) : -1;
      if (i >= 0 && i !== koltuk) this._yolla(k, 'anlik', { macId, k: koltuk, o });
    }
    if (koltuk !== this._koltuk(this.d.kisiler[0].pid)) this.anlik(koltuk, o);
  }
  anlikYolla(o) {
    const m = this.g?.mac;
    if (!m || m.ben < 0 || !this.bagli || !this._anlikGecerli(o) || !this.anlikIzin()) return false;
    if (this.rol === 0) this._anlikDagit(m.ben, kopya(o));
    else this._yolla(this._kanal(), 'anlik', { macId: m.macId, o });
    return true;
  }

  // ---- Sesli konuşmanın bağlantı iletileri: kurucu yalnız iletir, göndereni kanal anahtarından yazar. hedef '' = herkes ----
  _konusGecerli(o) { return nesne(o) && metin(o.t, 10, 1) && JSON.stringify(o).length <= KONUS_SINIRI; }
  _konusDagit(kimden, hedef, o) {
    for (const k of this.kanallar.values()) if (k.pid && k.pid !== kimden && (!hedef || k.pid === hedef)) this._yolla(k, 'konus', { k: kimden, o });
    const ben = this.d.kisiler[0].pid;
    if (kimden !== ben && (!hedef || hedef === ben)) this.konus(kimden, o);
  }
  konusYolla(hedef, o) {
    if (!this.g || this.kapali || !this._konusGecerli(o)) return;
    if (this.rol === 0) this._konusDagit(this.d.kisiler[0].pid, hedef, o);
    else if (this.evre === 'icerde') this._yolla(this._kanal(), 'konus', { h: hedef, o });
  }

  adDegistir(ad) {
    this.ad = ad;
    if (this.rol === 0) this._adKoy(this.d.kisiler[0], ad); else this._nabiz();
  }

  pagehide() { if (this.rol === 0 && !this.kapali) this._sakla(); }
  durdur() { this.kapali = true; this.devir?.durdur(); this.yokla?.oda.durdur(); this.botlar?.dur(); clearInterval(this.tik); this.ag?.kapat(); }

  // Kurucu: kodu geçersiz kılar. Misafir: odadan ayrılır.
  async odayiKapat() {
    const { ag } = this;
    if (this.rol === 0) for (const k of this.kanallar.values()) for (let i = 0; i < 2; i++) await this._yolla(k, 'son', { neden: 'kapandi' });
    else if (this.evre === 'icerde') await this._yolla(this._kanal(), 'ayriliyor');
    this.kapali = true;
    this.devir?.durdur(); this.yokla?.oda.durdur();
    this.botlar?.dur();
    clearInterval(this.tik);
    this.odaSil();
    setTimeout(() => ag?.kapat(), 300);
  }
  odaSil() { odaVerisiSil(this.depo); }
}
