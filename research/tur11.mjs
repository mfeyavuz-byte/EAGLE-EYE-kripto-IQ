// 11. tur — ön kayıt: research/ON-KAYIT-TUR11.md. Yalnız GitHub Actions: node research/tur11.mjs 1d
import { readFileSync, writeFileSync } from "node:fs"; import { pathToFileURL } from "node:url"; import { al, GUN, SON, JS } from "./ortak.mjs"; import { istat, kosu, sinav, paylar } from "./tur9.mjs"; import { bitstamp, getir } from "./tur10.mjs"; import { SC } from "../docs/core/spot-cekirdek.mjs"; import { HEDEF_VOL, volCarpan } from "../docs/core/cekirdek.mjs";
// c: kapanışlar; dönen pay i, c[i + 200] gününün getirisine uygulanır ve yalnız önceki kapanışları görür
export const frenli = c => paylar(c, SC.ORT).map((w, i) => w * volCarpan(HEDEF_VOL, c.slice(i + 169, i + 200)));
export function fren(C) {
  const R = C.map(c => getir(c.map(x => ({ c: x })))), W = C.map(frenli), Y = C.map(c => paylar(c, SC.ORT)), x = sinav(R, W), ort = w => w.reduce((a, b) => a + b, 0) / w.length;
  return { ...x, frensiz: istat(kosu(R, Y)), kucuk: istat(kosu(R, Y.map((y, j) => { const q = ort(W[j]) / ort(y); return y.map(v => v * q); }))) };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const M = []; for (const s of ["BTCUSDT", "ETHUSDT"]) { const m = await al(s, "1d"); for (let i = 1; i < m.length; i++) if (m[i].t - m[i - 1].t !== GUN) throw new Error("boşluk " + s); M.push(m); }
  const bas = Math.max(...M.map(m => m[0].t)), C = M.map(m => m.filter(x => x.t >= bas).map(x => x.c)), S = Object.entries({ BTC: [0], ETH: [1], "BTC + ETH": [0, 1] }).map(([k, L]) => ({ k, ...fren(L.map(j => C[j])) }));
  const T = S.flatMap(x => [["d", x.pDd, x], ["s", x.pSh, x]]).sort((a, b) => a[1] - b[1]); let e = -1; T.forEach((x, i) => { if (x[1] <= 0.1 * (i + 1) / 6) e = i; });
  T.forEach(([m, , x], i) => { if (m === "d") x.gecerDd = i <= e && x.kural.dd <= x.sabit.dd * 2 / 3 && x.yari.every(y => y.dd < y.ddS); else x.gecerSh = i <= e && x.yari.every(y => y.sh > y.shS); });
  const eski = fren([(await bitstamp("btcusd")).map(x => x.c)]), uygula = S[2].gecerDd && eski.kural.dd < eski.sabit.dd; for (const x of S) console.log(JSON.stringify(x)); console.log("eski", JSON.stringify(eski), "uygula", uygula);
  const f = new URL("../docs/veri/olcum.json", import.meta.url), O = JSON.parse(readFileSync(f, "utf8")); writeFileSync(f, JS({ ...O, tur11: { tarih: new Date(SON).toISOString().slice(0, 10), not: "Oynaklık freni düşüşü yeterince azaltıyor mu? Ön kayıt: research/ON-KAYIT-TUR11.md", sonuc: S, eski, uygula } }));
}
