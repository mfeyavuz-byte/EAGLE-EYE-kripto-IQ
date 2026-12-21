// Haftalık özet — saf. kiyas: [t, spot kasa, kaldıraçlı kasa, BTC, çekirdek kasa (sonradan eklendi; eski noktalarda yok)] saatlik noktaları (bot yazar)
const ort = x => (x.length ? x.reduce((a, b) => a + b, 0) / x.length : null);
export function kiyasEkle(K, t, spot, vadeli, btc, cek = null) { if (!(btc > 0) || (K.length && t - K.at(-1)[0] < 36e5)) return K; K.push([t, +spot.toFixed(2), +vadeli.toFixed(2), btc, ...(cek > 0 ? [+cek.toFixed(2)] : [])]); return K.length > 2000 ? K.filter((_, i) => i % 2 === 0 || i === K.length - 1) : K; }
export function haftaOzet(P, t, gun = 7) {
  const b = t - gun * 864e5, K = (P.kiyas || []).filter(x => x[0] >= b), a = K[0], z = K.at(-1), d = i => (K.length > 1 ? z[i] / a[i] - 1 : null), cek = K.filter(x => x[4] > 0), s = (P.defter?.kapali || []).filter(k => k.t1 >= b), v = (P.vadeli?.kapali || []).filter(k => k.t1 >= b);
  const g = L => ({ n: L.length, kaz: L.filter(k => k.net > 0).length, net: ort(L.map(k => k.net)) });
  return { sure: K.length > 1 ? (z[0] - a[0]) / 864e5 : 0, spotKasa: d(1), vadeliKasa: d(2), btc: d(3), cekirdek: cek.length > 1 ? cek.at(-1)[4] / cek[0][4] - 1 : null, spot: g(s), uzun: g(v.filter(k => k.yon > 0)), kisa: g(v.filter(k => k.yon < 0)) };
}
const yz = d => (d == null ? "—" : `${d >= 0 ? "+" : "−"}%${Math.abs(d * 100).toFixed(1).replace(".", ",")}`);
export const haftaMetni = h => `📅 Haftalık özet\nKâğıt kasa ${yz(h.spotKasa)} · kaldıraçlı ${yz(h.vadeliKasa)} · çekirdek ${yz(h.cekirdek)} · BTC elde tut ${yz(h.btc)}\n${[["Spot", h.spot], ["Uzun", h.uzun], ["Kısa", h.kisa]].map(([a, x]) => `${a}: ${x.n} işlem${x.n ? `, ${x.kaz} kârlı, ort. ${yz(x.net)}` : ""}`).join("\n")}`;
