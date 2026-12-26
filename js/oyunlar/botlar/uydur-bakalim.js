// Uydur Bakalım botu: hazır yalanlardan birini söyler ve doğruyu bilmeden oy verir. Verideki doğru cevaba hiç bakmaz.
export default function bot(g, b) {
  const { ben, bellek: m } = b, sec = l => l[Math.floor(b.rastgele() * l.length)];
  if (m.adim !== g.adim) {
    const eskiYalan = m.yalan;
    for (const k of Object.keys(m)) delete m[k];
    Object.assign(m, { adim: g.adim, yalan: g.asama === 'topla' ? eskiYalan : undefined });
    if (g.asama === 'yaz') {
      // Koltuk numarası, birkaç bot varken aynı yalanın seçilmesini azaltır.
      const l = b.veri.uydurBakalim.sorular.find(s => s.soru === g.soru)?.sahte ?? [], kod = [...g.soru].reduce((t, h) => t + h.codePointAt(0), 0);
      m.yalan = l.length ? l[(kod + ben) % l.length] : 'eski bir oyun adı';
      m.an = Date.now() + 9000 + b.rastgele() * 14000;
      b.anlik({ t: 'y' });
    } else if (g.asama === 'oyla') {
      m.sid = sec(g.secenekler.filter(s => !s.benim))?.sid;
      m.an = Date.now() + 5000 + b.rastgele() * 9000;
    } else m.an = Date.now() + (g.asama === 'topla' ? 400 : 5000 + b.rastgele() * 2500);
  }
  const ms = Math.max(100, m.an - Date.now());
  if (g.asama === 'yaz' || g.asama === 'topla') return g.gonderdim ? null : { h: { tip: 'yalan', metin: m.yalan ?? '' }, ms };
  if (g.asama === 'oyla') return g.bildim || g.secimim !== null || !m.sid ? null : { h: { tip: 'sec', sid: m.sid }, ms };
  if (g.asama === 'sonuc') return g.tamam[ben] ? null : { h: { tip: 'hazir' }, ms };
  return null;
}
