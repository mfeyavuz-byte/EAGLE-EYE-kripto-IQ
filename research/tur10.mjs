// 10. tur — ön kayıt: research/ON-KAYIT-TUR10.md. Yalnız GitHub Actions: node research/tur10.mjs 1d
import { readFileSync, writeFileSync } from "node:fs"; import { pathToFileURL } from "node:url"; import { GUN, JS } from "./ortak.mjs"; import { sinav, paylar } from "./tur9.mjs"; import { SC } from "../docs/core/spot-cekirdek.mjs";
export const SINIR = Date.UTC(2018, 0, 1);
const js = async u => { for (let k = 0; ; k++) { try { const r = await fetch(u); if (!r.ok) throw new Error(r.status + " " + u); return await r.json(); } catch (e) { if (k >= 4) throw e; await new Promise(z => setTimeout(z, 3000 * (k + 1))); } } };
// Kapanmış günler, artan; en çok 2 eksik gün önceki kapanışla dolar
export function duzelt(L, enCok = 2) { const M = new Map(L.filter(x => x.t < SINIR && x.c > 0).map(x => [x.t, x.c])), t = [...M.keys()].sort((a, b) => a - b), o = []; let bos = 0; for (let g = t[0]; g <= t.at(-1); g += GUN) { if (!M.has(g)) bos++; o.push({ t: g, c: M.get(g) ?? o.at(-1).c }); } if (bos > enCok) throw new Error("eksik gün " + bos); return Object.assign(o, { bos }); }
export async function bitstamp(p) { const L = []; let t = Date.UTC(2011, 7, 18); while (t < SINIR) { const D = (await js(`https://www.bitstamp.net/api/v2/ohlc/${p}/?step=86400&limit=1000&start=${t / 1000}`)).data.ohlc; if (!D.length) break; for (const x of D) L.push({ t: +x.timestamp * 1000, c: +x.close }); const s = +D.at(-1).timestamp * 1000 + GUN; if (s <= t) break; t = s; } return duzelt(L); }
export async function bitfinex(p) { const L = []; let t = 0; while (t < SINIR) { const D = await js(`https://api-pub.bitfinex.com/v2/candles/trade:1D:${p}/hist?sort=1&limit=1000&start=${t}`); if (!D.length) break; for (const x of D) L.push({ t: x[0], c: x[2] }); const s = D.at(-1)[0] + GUN; if (s <= t) break; t = s; await new Promise(z => setTimeout(z, 2500)); } return duzelt(L, 7); }   // 2016-08-03…09: borsa saldırı sonrası kapalıydı
export const getir = m => m.slice(200).map((x, i) => x.c / m[i + 199].c - 1);
const gun = t => new Date(t).toISOString().slice(0, 10);
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const kos = (m, mal) => ({ bas: gun(m[200].t), son: gun(m.at(-1).t), bos: m.bos, ...sinav([getir(m)], [paylar(m.map(x => x.c), SC.ORT)], mal) }), B = await bitstamp("btcusd"), x = kos(B);
  const [k, b] = [Math.min(x.pDd, x.pSh), Math.max(x.pDd, x.pSh)], esik = b <= 0.1 ? 0.1 : k <= 0.05 ? 0.05 : 0; x.gecerSh = x.pSh <= esik && x.yari.every(y => y.sh > y.shS); x.gecerDd = x.pDd <= esik && x.kural.dd <= x.sabit.dd * 2 / 3 && x.yari.every(y => y.dd < y.ddS);
  const teshis = [{ k: "BTC, maliyet %0,50", ...kos(B, 0.005) }, { k: "BTC, Bitfinex", ...kos(await bitfinex("tBTCUSD")) }, { k: "ETH, Bitfinex", ...kos(await bitfinex("tETHUSD")) }];
  console.log(JSON.stringify(x)); for (const y of teshis) console.log(JSON.stringify(y));
  const f = new URL("../docs/veri/olcum.json", import.meta.url), O = JSON.parse(readFileSync(f, "utf8")); writeFileSync(f, JS({ ...O, tur10: { not: "9. turun kuralı, hiç kullanılmamış 2018 öncesi veride. Ön kayıt: research/ON-KAYIT-TUR10.md", sonuc: { k: "BTC", ...x }, teshis } }));
}
