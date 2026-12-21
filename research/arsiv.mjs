// Arşiv soruları — ön kayıt: research/ON-KAYIT-ARSIV.md. Yalnız GitHub Actions; 60 gün dolmadan hesap yapmaz.
import { readFileSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { pathToFileURL } from "node:url"; import { GUN, JS, ort, pHafta, bh } from "./ortak.mjs";
export const ENAZ_GUN = 60, SORU = ["funding", "açık pozisyon", "tasfiye"];
// satır: { t, c: { COIN: [fiyat, spread, alış, satış, funding, açık pozisyon $, uzun tasfiye $, kısa tasfiye $] } } → soru başına [[t, seçilen − ortalama], …]
export function gunler(L) {
  const M = new Map(L.map(x => [x.t, x.c])), bul = g => [0, 1, 2].map(h => M.get(g * GUN + h * 36e5)).find(Boolean), G = [...new Set(L.map(x => Math.floor(x.t / GUN)))].sort((a, b) => a - b), o = Object.fromEntries(SORU.map(s => [s, []]));
  for (const g of G) {
    const a = bul(g), s = bul(g + 1), d = bul(g - 1); if (!a || !s) continue; const son24 = Array.from({ length: 24 }, (_, i) => M.get(g * GUN - i * 36e5)), P = {
      funding: c => (a[c][4] == null ? null : -a[c][4]),
      "açık pozisyon": c => (a[c][5] > 0 && d?.[c]?.[5] > 0 && d[c][0] > 0 ? -(Math.log(a[c][5] / d[c][5]) - Math.log(a[c][0] / d[c][0])) : null),
      tasfiye: c => { const v = son24.map(x => x?.[c]?.[6]).filter(x => x != null); return v.length >= 20 && a[c][5] > 0 ? v.reduce((p, q) => p + q, 0) / a[c][5] : null; } };
    for (const k of SORU) { const X = Object.keys(a).filter(c => a[c][0] > 0 && s[c]?.[0] > 0).map(c => ({ v: P[k](c), r: s[c][0] / a[c][0] - 1 })).filter(x => x.v != null); if (X.length < 15) continue; X.sort((x, y) => y.v - x.v); o[k].push([g * GUN, ort(X.slice(0, Math.max(2, Math.floor(X.length / 5))).map(x => x.r)) - ort(X.map(x => x.r))]); }
  }
  return o;
}
export function cevap(L) { const o = gunler(L), gun = Math.min(...SORU.map(k => o[k].length)); if (gun < ENAZ_GUN) return { gun, hazir: false }; const S = bh(SORU.map(k => { const x = o[k], h = x.length >> 1, v = x.map(y => y[1]); return { k, n: x.length, ort: ort(v), y1: ort(v.slice(0, h)), y2: ort(v.slice(h)), p: pHafta(x) }; })); return { gun, hazir: true, sonuc: S.map(x => ({ ...x, gecer: x.bh && x.y1 > 0 && x.y2 > 0 })) }; }
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1e9 }); git("fetch", "-q", "--depth", "1", "origin", "arsiv"); const L = git("ls-tree", "-r", "--name-only", "FETCH_HEAD").split("\n").filter(f => f.startsWith("veri/")).flatMap(f => git("show", "FETCH_HEAD:" + f).trim().split("\n").map(x => JSON.parse(x))), x = cevap(L); console.log(JSON.stringify(x)); if (!x.hazir) { console.error(`Erken: ${x.gun} / ${ENAZ_GUN} gün. Ara sonuç gösterilmez.`); process.exit(1); }
  const f = new URL("../docs/veri/olcum.json", import.meta.url), O = JSON.parse(readFileSync(f, "utf8")); writeFileSync(f, JS({ ...O, arsiv: { tarih: new Date().toISOString().slice(0, 10), ...x } }));
}
