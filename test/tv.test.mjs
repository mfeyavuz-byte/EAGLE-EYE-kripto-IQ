// TradingView eşitleme: Pine v5 tanımlarının birebir yeniden yazımı (ta.sma, ta.ema, ta.rma, ta.rsi, ta.atr, ta.macd) ile motorun göstergeleri aynı mı?
// Pine: ta.ema/ta.rma ilk değeri SMA ile tohumlar; rsi = 100 - 100 / (1 + rma(up) / rma(down)); atr = rma(tr).
import test from "node:test"; import assert from "node:assert/strict";
import { sma, ema, rma, rsi, atr, macd } from "../docs/core/gosterge.mjs";
let z = 11; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; const c = [], h = [], l = []; let p = 100; for (let i = 0; i < 400; i++) { p *= 1 + (r() - 0.5) * 0.04; const o = p * (1 + (r() - 0.5) * 0.01); c.push(p); h.push(Math.max(p, o) * (1 + r() * 0.01)); l.push(Math.min(p, o) * (1 - r() * 0.01)); }
const pSma = (x, n) => x.map((_, i) => { if (i < n - 1 || x.slice(i - n + 1, i + 1).some(v => v == null)) return null; return x.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n; });
const pUs = (x, n, a) => { const o = []; let s = null; const S = pSma(x, n); for (let i = 0; i < x.length; i++) { if (x[i] == null) { o.push(null); continue; } s = s == null ? S[i] : a * x[i] + (1 - a) * s; o.push(s); } return o; };
const yakin = (A, B, ad) => { let n = 0; for (let i = 0; i < A.length; i++) if (A[i] != null && B[i] != null) { n++; assert.ok(Math.abs(A[i] - B[i]) <= 1e-9 * Math.max(1, Math.abs(B[i])), `${ad} ${i}: ${A[i]} ≠ ${B[i]}`); } assert.ok(n > 300, ad + " karşılaştırılan " + n); };
test("SMA, EMA, RMA Pine ile aynı", () => { yakin(sma(c, 20), pSma(c, 20), "sma"); yakin(ema(c, 21), pUs(c, 21, 2 / 22), "ema"); yakin(rma(c, 14), pUs(c, 14, 1 / 14), "rma"); });
test("RSI, ATR, MACD Pine ile aynı", () => {
  const up = c.map((v, i) => (i ? Math.max(v - c[i - 1], 0) : null)), dn = c.map((v, i) => (i ? Math.max(c[i - 1] - v, 0) : null)), U = pUs(up, 14, 1 / 14), D = pUs(dn, 14, 1 / 14);
  yakin(rsi(c), U.map((u, i) => (u == null ? null : D[i] === 0 ? 100 : 100 - 100 / (1 + u / D[i]))), "rsi");
  const TR = h.map((v, i) => (i ? Math.max(v - l[i], Math.abs(v - c[i - 1]), Math.abs(l[i] - c[i - 1])) : v - l[i])); yakin(atr(h, l, c), pUs(TR, 14, 1 / 14), "atr");
  const m = pUs(c, 12, 2 / 13).map((v, i) => (v == null ? null : v - pUs(c, 26, 2 / 27)[i])); yakin(macd(c).line, m, "macd");
});
