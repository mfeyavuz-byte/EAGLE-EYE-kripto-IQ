// TradingView eşitleme: Pine v5 tanımlarının birebir yeniden yazımı (ta.sma, ta.ema, ta.rma, ta.rsi, ta.atr, ta.macd, ta.dmi/adx, ta.supertrend) ile motorun göstergeleri aynı mı?
// Pine: ta.ema/ta.rma ilk değeri SMA ile tohumlar; rsi = 100 - 100 / (1 + rma(up) / rma(down)); atr = rma(tr).
import test from "node:test"; import assert from "node:assert/strict";
import { sma, ema, rma, rsi, atr, macd, adx, supertrend } from "../docs/core/gosterge.mjs";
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
test("ADX (ta.dmi) ve Supertrend (ta.supertrend) Pine ile aynı", () => {
  const TR = h.map((v, i) => (i ? Math.max(v - l[i], Math.abs(v - c[i - 1]), Math.abs(l[i] - c[i - 1])) : null));
  const upM = h.map((v, i) => (i ? v - h[i - 1] : null)), dnM = l.map((v, i) => (i ? l[i - 1] - v : null));
  const pDM = upM.map((u, i) => (u == null ? null : u > dnM[i] && u > 0 ? u : 0));
  const mDM = dnM.map((d, i) => (d == null ? null : d > upM[i] && d > 0 ? d : 0));
  const rTR = pUs(TR, 14, 1 / 14), rP = pUs(pDM, 14, 1 / 14), rM = pUs(mDM, 14, 1 / 14);
  const pDI = rP.map((v, i) => (v == null ? null : rTR[i] ? 100 * v / rTR[i] : 0));
  const mDI = rM.map((v, i) => (v == null ? null : rTR[i] ? 100 * v / rTR[i] : 0));
  const dx = pDI.map((v, i) => (v == null ? null : v + mDI[i] ? 100 * Math.abs(v - mDI[i]) / (v + mDI[i]) : 0));
  const refAdx = pUs(dx, 14, 1 / 14), gotAdx = adx(h, l, c, 14);
  yakin(gotAdx.pdi, pDI, "pdi"); yakin(gotAdx.ndi, mDI, "ndi"); yakin(gotAdx.adx, refAdx, "adx");

  const TR0 = h.map((v, i) => (i ? Math.max(v - l[i], Math.abs(v - c[i - 1]), Math.abs(l[i] - c[i - 1])) : v - l[i]));
  const a10 = pUs(TR0, 10, 1 / 10), refSt = new Array(c.length).fill(null), refYon = new Array(c.length).fill(null);
  let fU = null, fL = null;
  for (let i = 0; i < c.length; i++) {
    if (a10[i] == null) continue;
    const mid = (h[i] + l[i]) / 2, bU = mid + 3 * a10[i], bL = mid - 3 * a10[i];
    if (fU == null) { fU = bU; fL = bL; refYon[i] = 1; refSt[i] = fL; continue; }
    fU = (bU < fU || c[i - 1] > fU) ? bU : fU;
    fL = (bL > fL || c[i - 1] < fL) ? bL : fL;
    refYon[i] = refYon[i - 1] === -1 ? (c[i] > fU ? 1 : -1) : (c[i] < fL ? -1 : 1);
    refSt[i] = refYon[i] === 1 ? fL : fU;
  }
  const gotSt = supertrend(h, l, c, 10, 3);
  yakin(gotSt.st, refSt, "supertrend"); yakin(gotSt.yon, refYon, "supertrend.yon");
});
