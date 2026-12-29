// Timsah botu: kötü dişi bilmez, rastgele basar; Cesaret türünde risk büyüyünce puanı alır.
const DIS = 13;
export default function bot(g, b) {
  if (g.bitti || !g.siraSende) return null;
  if (b.bellek.adim === g.adim) return b.bellek.y; // aynı adımda karar değişmez
  const acik = Array.from({ length: DIS }, (_, i) => i).filter((i) => !g.basili.includes(i)), ms = 1300 + Math.round(b.rastgele() * 1300);
  // Bir sonraki dişten beklenen kazanç, ısırılınca gidecek puandan azsa durur.
  const dur = g.mod === 'cesaret' && g.seri > 0 && (g.kasa[b.ben] + g.cep >= g.hedef || (g.seri + 1) * (acik.length - 1) < g.cep * (1.3 + b.rastgele()) || acik.length < 3);
  Object.assign(b.bellek, { adim: g.adim, y: { h: dur ? { tip: 'gec' } : { tip: 'bas', no: acik[Math.floor(b.rastgele() * acik.length)] }, ms } });
  return b.bellek.y;
}
