// Canlı tarama (terminal): node tools/canli.mjs [saniye] [coin sayısı] — akışı bağlar, son kapanan mumların sinyallerini ve ölçülen gecikmeyi yazar.
import { Akis, evren, mumlar, spread, tabanOf } from "../docs/core/veri.mjs";
import { tara, rejim, KURULUMLAR } from "../docs/core/motor.mjs";
const SN = +(process.argv[2] || 30), N = +(process.argv[3] || 40), f = x => +x.toPrecision(6);
const btc = (await mumlar("BTCUSDT", "1d", 400)).filter(m => m.kapali).map(m => m.c), R = rejim(btc), E = await evren({ enCok: N });
console.log(`Rejim: ${R.durum} — ${R.not}\nEvren: ${E.length} coin (24s hacim ≥ 10M$)`);
const S = new Map(), say = { mum: 0, fiyat: 0, gec: [] }; let hata = 0;
const A = new Akis({ semboller: E.map(x => x.s), olay: {
  durum: d => console.log("akış:", d), hata: (s, tf, e) => { hata++; console.log("veri yok", s, tf, e.message); }, fiyat: () => say.fiyat++,
  mum: (s, tf, d) => { say.mum++; for (const x of [...S.keys()]) if (x.startsWith(`${tabanOf(s)}|${tf}|`)) S.delete(x); for (const x of tara(tabanOf(s), tf, d)) S.set(x.id, x); },
} });
const t0 = Date.now(); await A.baslat(); console.log(`geçmiş yüklendi: ${((Date.now() - t0) / 1000).toFixed(1)} sn · ${A.seri.size} seri`);
setTimeout(async () => {
  const L = [...S.values()].sort((a, b) => b.kesin - a.kesin || b.t - a.t);
  console.log(`${SN} sn: ${say.mum} mum, ${say.fiyat} fiyat güncellemesi · ${hata} hata\nSinyal: ${L.filter(x => x.kesin).length} kesin, ${L.filter(x => !x.kesin).length} oluşuyor`);
  for (const x of L.slice(0, 15)) { const sp = await spread(x.coin + "USDT"); console.log(`${x.kanit ? "✅" : "ℹ️"} ${x.kesin ? "●" : "○"} ${x.coin} ${x.tf} ${KURULUMLAR[x.kurulum].ad} · giriş ${f(x.giris)} · stop ${f(x.stop)} · hedef ${f(x.hedef)} · spread %${(sp * 100).toFixed(3)}`); }
  A.dur(); process.exit(0);
}, SN * 1000);
