// 9. tur — ön kayıt: research/ON-KAYIT-TUR9.md. Yalnız GitHub Actions: node research/tur9.mjs 1d
import { readFileSync, writeFileSync } from "node:fs"; import { pathToFileURL } from "node:url"; import { al, GUN, SON, JS } from "./ortak.mjs"; import { kademe, SC } from "../docs/core/spot-cekirdek.mjs";
export const istat = r => { const n = r.length, o = r.reduce((a, b) => a + b, 0) / n, s = Math.sqrt(r.reduce((a, b) => a + (b - o) ** 2, 0) / n); let e = 1, z = 1, dd = 0; for (const x of r) { e *= 1 + x; z = Math.max(z, e); dd = Math.max(dd, 1 - e / z); } return { yil: e ** (365 / n) - 1, sh: s ? o / s * Math.sqrt(365) : 0, dd }; };
// r: günlük getiri dizileri (coin başına), w: aynı uzunlukta paylar (o günün getirisine uygulanan)
export const kosu = (R, W, k = 0, mal = SC.MAL) => { const n = R[0].length; return Array.from({ length: n }, (_, i) => R.reduce((s, r, c) => { const w = W[c], a = w[(i + k) % n], b = w[(i + k - 1 + n) % n]; return s + (a * r[i] - Math.abs(a - (i ? b : 0)) * mal) / R.length; }, 0)); };
export function sinav(R, W, mal = SC.MAL) {
  const n = R[0].length, ort = W.map(w => w.reduce((a, b) => a + b, 0) / n), S = W.map((w, c) => w.map(() => ort[c])), sabit = Array.from({ length: n }, (_, i) => R.reduce((s, r, c) => s + S[c][i] * r[i], 0) / R.length), tut = Array.from({ length: n }, (_, i) => R.reduce((s, r) => s + r[i], 0) / R.length), g = kosu(R, W, 0, mal), a = istat(g), b = istat(sabit), h = n >> 1, yari = [[0, h], [h, n]].map(([x, y]) => [istat(g.slice(x, y)), istat(sabit.slice(x, y))]);
  let dd = 0, sh = 0, m = 0; for (let k = 30; k <= n - 30; k++) { const x = istat(kosu(R, W, k, mal)); m++; if (x.dd <= a.dd) dd++; if (x.sh >= a.sh) sh++; }
  return { n, pay: ort.reduce((s, x) => s + x, 0) / ort.length, kural: a, sabit: b, tut: istat(tut), yari: yari.map(([x, y]) => ({ dd: x.dd, ddS: y.dd, sh: x.sh, shS: y.sh })), pDd: (dd + 1) / (m + 1), pSh: (sh + 1) / (m + 1) };
}
export const paylar = (c, ORT) => c.slice(200).map((_, i) => kademe(c.slice(Math.max(0, i + 200 - 300), i + 200), ORT));
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const M = new Map(); for (const s of ["BTCUSDT", "ETHUSDT"]) { const m = await al(s, "1d"); for (let i = 1; i < m.length; i++) if (m[i].t - m[i - 1].t !== GUN) throw new Error("boşluk " + s); M.set(s, m); }
  const bas = Math.max(...[...M.values()].map(m => m[0].t)), C = [...M.values()].map(m => m.filter(x => x.t >= bas).map(x => x.c)), G = C.map(c => c.slice(200).map((x, i) => x / c[i + 199] - 1)), ad = { BTC: [0], ETH: [1], "BTC + ETH": [0, 1] }, kos = (O, L) => sinav(L.map(j => G[j]), L.map(j => paylar(C[j], O)));
  const S = Object.entries(ad).map(([k, L]) => ({ k, ...kos(SC.ORT, L) })), T = S.flatMap(x => [["düşüş", x.pDd, x], ["sharpe", x.pSh, x]]).sort((a, b) => a[1] - b[1]); let e = -1; T.forEach((x, i) => { if (x[1] <= 0.1 * (i + 1) / 6) e = i; });
  T.forEach(([m, p, x], i) => { const bh = i <= e; if (m === "düşüş") x.gecerDd = bh && x.kural.dd <= x.sabit.dd * 2 / 3 && x.yari.every(y => y.dd < y.ddS); else x.gecerSh = bh && x.yari.every(y => y.sh > y.shS); });
  const tes = [0.8, 1.2].map(q => ({ q, sonuc: Object.entries(ad).map(([k, L]) => { const O = SC.ORT.map(v => Math.round(v * q)), Oz = O.map(v => Math.min(v, 200)), x = kos(Oz, L); return { k, dd: x.kural.dd, ddS: x.sabit.dd, sh: x.kural.sh, shS: x.sabit.sh, pDd: x.pDd, pSh: x.pSh }; }) }));
  for (const x of S) console.log(x.k, JSON.stringify(x)); console.log(JSON.stringify(tes));
  const f = new URL("../docs/veri/olcum.json", import.meta.url), O = JSON.parse(readFileSync(f, "utf8")); writeFileSync(f, JS({ ...O, tur9: { tarih: new Date(SON).toISOString().slice(0, 10), bas: new Date(bas + 200 * GUN).toISOString().slice(0, 10), not: "Kademeli trend riski gerçekten azaltıyor mu, yoksa yalnız daha az coin mi tutuyor? Ön kayıt: research/ON-KAYIT-TUR9.md", sonuc: S, teshis: tes } }));
}
