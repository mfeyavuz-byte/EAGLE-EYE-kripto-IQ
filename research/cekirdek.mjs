// Çekirdek Kasa'nın geçmişte koşturulması (bilgi; kurallar 6. turun sonucuna bakılarak seçildi, kanıt sayılmaz).
// Canlıdaki motorun (docs/core/cekirdek.mjs) kendisi koşar. Veri: 5. ve 1. turun önbelleği. Kullanım: node research/cekirdek.mjs
import { readFileSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
import { C, bosC, isleC } from "../docs/core/cekirdek.mjs";
const GUN = 864e5, VD = process.env.VADELI_DIR || join(tmpdir(), "kriptoiq-vadeli"), SD = process.env.VERI_DIR || join(tmpdir(), "kriptoiq-veri");
const oku = f => { const b = readFileSync(f); return new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, mum = (d, c) => { const a = oku(join(d, `${c}USDT_1d.bin`)), o = []; for (let i = 0; i < a.length; i += 6) o.push({ t: a[i], o: a[i + 1], c: a[i + 4] }); return o; };
const X = Object.fromEntries(C.COIN.map(c => { const s = mum(SD, c), v = mum(VD, c), f = oku(join(VD, `${c}USDT_fon.bin`)), F = []; for (let i = 0; i < f.length; i += 2) F.push([f[i], f[i + 1]]); return [c, { s, ys: new Map(s.map((x, i) => [x.t, i])), v: new Map(v.map(x => [x.t, x.o])), F }]; }));
const BAS = Date.UTC(2020, 0, 6), SON = Date.UTC(2026, 11, 20), BOL = Date.UTC(2020, 0, 1) + (SON - Date.UTC(2020, 0, 1)) * 0.6;
const D = bosC(BAS); D.fonT = BAS - 1; const E = []; let atla = 0;
for (let t = BAS; t < SON; t += GUN) {
  const fiy = {}, gun = {}, fon = {}; for (const c of C.COIN) { const x = X[c], i = x.ys.get(t); fiy[c] = { s: x.s[i]?.o, v: x.v.get(t) }; gun[c] = i == null ? [] : x.s.slice(Math.max(0, i - 120), i); fon[c] = x.F.filter(q => q[0] > t - 8 * GUN && q[0] <= t); }
  if (isleC(D, { t, fiy, gun, fon })) E.push([t, D.E, D.kar.trend, D.kar.fon]); else atla++;
}
const ist = L => { const r = []; for (let i = 7; i < L.length; i += 7) r.push(L[i][1] / L[i - 7][1] - 1); const m = r.reduce((a, b) => a + b, 0) / r.length, sd = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / r.length); let tp = 0, dd = 0; for (const x of L) { tp = Math.max(tp, x[1]); dd = Math.max(dd, 1 - x[1] / tp); } return { yil: +((L.at(-1)[1] / L[0][1]) ** (365 * GUN / (L.at(-1)[0] - L[0][0])) - 1).toFixed(4), sharpe: +(m / sd * Math.sqrt(52)).toFixed(2), dd: +dd.toFixed(4) }; };
const o = { tarih: "2026-12-20", ogren: ist(E.filter(x => x[0] < BOL)), test: ist(E.filter(x => x[0] >= BOL)) }; console.log(JSON.stringify(o), "atlanan gün", atla, "son", D.E.toFixed(0), JSON.stringify(D.kar));
for (let y = 2020; y <= 2026; y++) { const L = E.filter(x => new Date(x[0]).getUTCFullYear() === y); console.log(y, `%${(100 * (L.at(-1)[1] / L[0][1] - 1)).toFixed(1)}`, "düşüş", ist(L).dd); }
const f = new URL("../docs/veri/olcum.json", import.meta.url), j = JSON.parse(readFileSync(f, "utf8")); writeFileSync(f, JSON.stringify({ ...j, cekirdek: o }, null, 1));
