// Ölçüm ortakları: önbellekli mum, havuz, haftalık kümeli bootstrap, BH, geçme şartı, 1. tur birleştirme.
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
import { gecmis, TF_MS } from "../docs/core/veri.mjs"; import { ISINMA } from "../docs/core/motor.mjs";
export const GUN = 864e5, SON = process.env.SON ? Date.parse(process.env.SON) : Date.UTC(2026, 11, 20), BAS = { "1d": Date.UTC(2018, 0, 1), "4h": Date.UTC(2020, 0, 1), "1h": Date.UTC(2023, 0, 1), "15m": Date.UTC(2025, 6, 1) };
const DIR = process.env.VERI_DIR || join(tmpdir(), "kriptoiq-veri");
export async function al(s, tf) {
  mkdirSync(DIR, { recursive: true }); const f = join(DIR, `${s}_${tf}_7.bin`);
  if (!existsSync(f)) { const m = await gecmis(s, tf, BAS[tf] - ISINMA * TF_MS[tf], SON), a = new Float64Array(m.length * 7); m.forEach((x, i) => a.set([x.t, x.o, x.h, x.l, x.c, x.q, x.aq ?? NaN], i * 7)); writeFileSync(f, new Uint8Array(a.buffer)); }
  const b = readFileSync(f), a = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), out = []; for (let i = 0; i < a.length; i += 7) out.push({ t: a[i], o: a[i + 1], h: a[i + 2], l: a[i + 3], c: a[i + 4], q: a[i + 5], aq: a[i + 6] }); return out;
}
export async function havuz(L, n, fn) { const q = [...L]; await Promise.all(Array.from({ length: n }, async () => { for (let x; (x = q.shift()) != null;) await fn(x); })); }
export const ort = x => (x.length ? x.reduce((a, b) => a + b, 0) / x.length : null);
// x: [zaman, değer] · H0: ortalama ≤ 0 · aynı haftadaki kayıtlar birlikte çekilir
export function pHafta(x, N = 4000) {
  const W = new Map(); for (const [t, v] of x) { const w = Math.floor(t / (7 * GUN)); W.set(w, (W.get(w) || 0) + v); } const A = [...W.values()]; if (A.length < 8) return 1;
  let z = 20261220, k = 0; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let n = 0; n < N; n++) { let s = 0; for (let i = 0; i < A.length; i++) s += A[(r() * A.length) | 0]; if (s <= 0) k++; } return (k + 1) / (N + 1);
}
export function bh(S, enAz = 0) { const sira = [...S].sort((a, b) => a.p - b.p), M = Math.max(enAz, S.length); let e = -1; sira.forEach((x, i) => { if (x.p <= 0.1 * (i + 1) / M) e = i; }); sira.forEach((x, i) => { x.bh = i <= e; }); return S; }
// 1. tur geçme şartı (ON-KAYIT-2026-12-20.md); BH bütün zaman dilimlerine birlikte uygulanır
export const karar1 = S => { bh(S, 48); for (const x of S) x.gecer = x.nT >= 30 && x.te >= 0.005 && x.kazT >= 0.52 && x.og > 0 && x.ucluk.every(u => u > 0) && x.bh; return S; };
export const JS = o => JSON.stringify(o, (k, v) => (typeof v === "number" && !Number.isInteger(v) ? +v.toFixed(5) : v), 1);
