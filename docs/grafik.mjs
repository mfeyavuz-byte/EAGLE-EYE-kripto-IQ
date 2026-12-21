// Mum grafiği (bağımlılık yok): mum + EMA 21/50/200 + Bollinger, hacim, RSI · sürükle = kaydır, tekerlek / iki parmak = yakınlaştır, üstüne gel / bas = artı imleç
import { vwapSabit, hacimProfil, ichimoku } from "./core/gosterge.mjs";
export class Grafik {
  constructor(kutu, fmt) {
    this.kutu = kutu; this.fmt = fmt; kutu.innerHTML = '<canvas></canvas><div class="lgd"></div>'; this.cv = kutu.firstChild; this.lg = kutu.lastChild; this.n = innerWidth < 600 ? 70 : 120; this.sag = 0; this.im = null; this.p = new Map();
    const c = this.cv, kos = () => { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => this.ciz()); };
    c.onwheel = e => { e.preventDefault(); this.yakin(e.deltaY > 0 ? 1.12 : 0.89); kos(); };
    c.onpointerdown = e => { this.p.set(e.pointerId, e.offsetX); if (e.pointerType === "mouse") c.setPointerCapture(e.pointerId); this.im = [e.offsetX, e.offsetY]; kos(); };
    c.onpointermove = e => { const o = this.p.get(e.pointerId); if (this.p.size === 2 && o != null) { const A = [...this.p.entries()], d0 = Math.abs(A[0][1] - A[1][1]); this.p.set(e.pointerId, e.offsetX); const B = [...this.p.values()], d1 = Math.abs(B[0] - B[1]); if (d1 > 8 && d0 > 8) this.yakin(d0 / d1); } else if (o != null) { const dx = e.offsetX - o, w = this.bw || 6; if (Math.abs(dx) >= w) { const k = Math.trunc(dx / w); this.kay(k); this.p.set(e.pointerId, o + k * w); } } this.im = [e.offsetX, e.offsetY]; kos(); };
    c.onpointerup = c.onpointercancel = e => { this.p.delete(e.pointerId); if (e.pointerType !== "mouse") this.im = null; kos(); }; c.onpointerleave = e => { this.p.delete(e.pointerId); this.im = null; kos(); };
    // seviye çizimi: çizim modunda kısa dokunuş/tık → o fiyatta yatay seviye (onSeviye)
    c.addEventListener("pointerdown", e => { this.dn = [e.offsetX, e.offsetY]; }); c.addEventListener("pointerup", e => { if (this.cizMod && this.dn && this.yf && Math.hypot(e.offsetX - this.dn[0], e.offsetY - this.dn[1]) < 6) { if (this.cizMod === "trend") { const n = [this.xf(e.offsetX), this.yf(e.offsetY)]; if (!this.tr0) { this.tr0 = n; kos(); } else { const [a, b] = [this.tr0, n].sort((u, v) => u[0] - v[0]); this.tr0 = null; if (b[0] > a[0]) this.onTrend?.({ t1: a[0], p1: a[1], t2: b[0], p2: b[1] }); } } else this.onSeviye?.(this.yf(e.offsetY)); } this.dn = null; });
    this.ro = new ResizeObserver(kos); this.ro.observe(kutu);
  }
  yakin(k) { this.n = Math.max(20, Math.min(this.G ? this.G.c.length : 500, Math.round(this.n * k) || 20)); this.kay(0); }
  kay(k) { this.sag = Math.max(0, Math.min(Math.max(0, (this.G?.c.length || 0) - this.n), this.sag + k)); }
  veri(G, seviye = [], gun = false, kat = {}) { if (this.G !== G) { this.ek = null; } this.G = G; this.sev = seviye; this.gun = gun; this.kat = kat; this.ciz(); }
  // katmanlar (isteğe bağlı): VWAP (haftalık, aylık, son büyük dip), Ichimoku — G değişince bir kez hesaplanır
  ekler() { const G = this.G; if (this.ek) return this.ek; const n = G.c.length, gun = t => new Date(t), haf = G.t.findIndex(t => t >= (() => { const d = gun(G.t[n - 1]); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return +d; })()), ay = G.t.findIndex(t => t >= Date.UTC(gun(G.t[n - 1]).getUTCFullYear(), gun(G.t[n - 1]).getUTCMonth(), 1));
    let dip = Math.max(0, n - 200); for (let i = dip; i < n; i++) if (G.l[i] < G.l[dip]) dip = i;
    return (this.ek = { vh: haf >= 0 ? vwapSabit(G.h, G.l, G.c, G.q, haf) : null, va: ay >= 0 ? vwapSabit(G.h, G.l, G.c, G.q, ay) : null, vd: vwapSabit(G.h, G.l, G.c, G.q, dip), ich: ichimoku(G.h, G.l, G.c) }); }
  sil() { this.ro.disconnect(); cancelAnimationFrame(this.raf); }
  ciz() {
    const G = this.G, c = this.cv, W = c.clientWidth, H = c.clientHeight; if (!G || !W) return; const dpr = devicePixelRatio || 1; if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.font = '11px "Mona Sans", sans-serif';
    const son = G.c.length - this.sag, bas = Math.max(0, son - this.n), say = son - bas, PX = 62, w = (W - PX) / (say + 1.5), hP = H * 0.66, hV = H * 0.11, yR = hP + hV + 10, hR = H - yR - 20; this.bw = w; const X = i => (i - bas + 0.75) * w;
    let hi = -Infinity, lo = Infinity, mv = 0; for (let i = bas; i < son; i++) { hi = Math.max(hi, G.h[i]); lo = Math.min(lo, G.l[i]); mv = Math.max(mv, G.q[i]); }
    for (const s of this.sev) if (s.y > lo * 0.8 && s.y < hi * 1.2) { hi = Math.max(hi, s.y); lo = Math.min(lo, s.y); }
    const pay = (hi - lo) * 0.06 || hi * 0.01; hi += pay; lo -= pay; const Y = v => 22 + (hP - 26) * (hi - v) / (hi - lo);
    x.textAlign = "left"; x.lineWidth = 1; for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * (k + 0.5) / 5, y = Y(v); x.strokeStyle = "#efefef"; x.beginPath(); x.moveTo(0, y); x.lineTo(W - PX, y); x.stroke(); x.fillStyle = "rgba(35,31,32,.55)"; x.fillText(this.fmt(v), W - PX + 5, y + 4); }
    const cizgi = (a, renk, kal = 1.3, f = Y) => { x.strokeStyle = renk; x.lineWidth = kal; x.beginPath(); let b = false; for (let i = bas; i < son; i++) { if (a[i] == null) { b = false; continue; } const y = f(a[i]); b ? x.lineTo(X(i), y) : x.moveTo(X(i), y); b = true; } x.stroke(); };
    x.save(); x.beginPath(); x.rect(0, 0, W - PX, hP); x.clip();
    cizgi(G.bb.u, "rgba(10,49,97,.18)", 1); cizgi(G.bb.l, "rgba(10,49,97,.18)", 1); const K = this.kat || {}, EK = K.vwap || K.ichi ? this.ekler() : null;
    if (K.ichi) { const I = EK.ich; for (let i = Math.max(bas, 1); i < son; i++) { const a0 = I.spanA[i - 1], b0 = I.spanB[i - 1], a1 = I.spanA[i], b1 = I.spanB[i]; if ([a0, b0, a1, b1].some(v => v == null)) continue; x.fillStyle = a1 >= b1 ? "rgba(56,119,68,.10)" : "rgba(213,77,77,.10)"; x.beginPath(); x.moveTo(X(i - 1), Y(a0)); x.lineTo(X(i), Y(a1)); x.lineTo(X(i), Y(b1)); x.lineTo(X(i - 1), Y(b0)); x.closePath(); x.fill(); } cizgi(I.tenkan, "rgba(10,150,199,.8)", 1); cizgi(I.kijun, "rgba(160,60,60,.8)", 1); }
    if (K.profil) { const P = hacimProfil(G.h, G.l, G.c, G.q, bas, son, 30); if (P) { const mx = Math.max(...P.kova.map(k => k.v)), gw = (W - PX) * 0.22; for (const k of P.kova) { const y1 = Y(k.ust), y2 = Y(k.alt), wd = gw * k.v / mx; x.fillStyle = k.alt >= P.val && k.ust <= P.vah ? "rgba(10,49,97,.16)" : "rgba(10,49,97,.07)"; x.fillRect(W - PX - wd, y1 + 0.5, wd, Math.max(1, y2 - y1 - 1)); } x.strokeStyle = "rgba(10,49,97,.6)"; x.setLineDash([2, 3]); x.beginPath(); x.moveTo(0, Y(P.poc)); x.lineTo(W - PX, Y(P.poc)); x.stroke(); x.setLineDash([]); x.fillStyle = "rgba(10,49,97,.8)"; x.fillText("POC " + this.fmt(P.poc), 6, Y(P.poc) - 4); } }
    for (let i = bas; i < son; i++) { const yk = G.c[i] >= G.o[i], r = yk ? "#387744" : "#d54d4d", g = Math.max(1, w * 0.68); x.strokeStyle = x.fillStyle = r; x.lineWidth = 1; x.beginPath(); x.moveTo(X(i), Y(G.h[i])); x.lineTo(X(i), Y(G.l[i])); x.stroke(); const a = Y(Math.max(G.o[i], G.c[i])), b = Y(Math.min(G.o[i], G.c[i])); x.fillRect(X(i) - g / 2, a, g, Math.max(1, b - a)); }
    cizgi(G.ema21, "#e0a030"); cizgi(G.ema50, "#0996c7"); cizgi(G.ema200, "#7a4fb5", 1.6); if (K.vwap) { x.setLineDash([6, 3]); if (EK.vh) cizgi(EK.vh, "#c2185b", 1.4); if (EK.va) cizgi(EK.va, "#6d4c41", 1.4); cizgi(EK.vd, "#00897b", 1.4); x.setLineDash([]); } x.restore();
    // geçmiş sinyaller: girişte ▲ (yeşil kazandı, kırmızı kaybetti, gri açık)
    for (const s of K.isaret || []) { let a = 0, b = G.t.length - 1; if (s.t < G.t[0]) continue; while (a < b) { const m = (a + b + 1) >> 1; if (G.t[m] <= s.t) a = m; else b = m - 1; } if (a < bas || a >= son) continue; const y = Y(G.l[a]) + 6, xx = X(a); x.fillStyle = s.net == null ? "#8a8a8a" : s.net > 0 ? "#387744" : "#d54d4d"; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx - 5, y + 8); x.lineTo(xx + 5, y + 8); x.closePath(); x.fill(); }
    for (let i = bas; i < son; i++) { x.fillStyle = G.c[i] >= G.o[i] ? "rgba(56,119,68,.35)" : "rgba(213,77,77,.35)"; const h = mv ? hV * G.q[i] / mv : 0; x.fillRect(X(i) - w * 0.34, hP + hV - h, Math.max(1, w * 0.68), h); }
    const YR = v => yR + hR * (100 - v) / 100; x.strokeStyle = "#e6e6e6"; for (const v of [30, 70]) { x.beginPath(); x.moveTo(0, YR(v)); x.lineTo(W - PX, YR(v)); x.stroke(); x.fillStyle = "rgba(35,31,32,.5)"; x.fillText("RSI " + v, W - PX + 5, YR(v) + 4); } cizgi(G.rsi, "#224729", 1.3, YR);
    const etk = (y, yazi, renk, kesik) => { if (y < 14 || y > hP) return; x.strokeStyle = renk; x.setLineDash(kesik ? [5, 4] : []); x.lineWidth = 1; x.beginPath(); x.moveTo(0, y); x.lineTo(W - PX, y); x.stroke(); x.setLineDash([]); x.fillStyle = renk; x.fillRect(W - PX, y - 8, PX, 16); x.fillStyle = "#fff"; x.fillText(yazi, W - PX + 4, y + 4); };
    // trend çizgileri (zaman-fiyat uzayında saklanır → her zaman diliminde aynı yerde), sağa doğru uzatılır
    const dt = G.t.at(-1) - G.t.at(-2) || 1, iT = t => G.c.length - 1 + (t - G.t.at(-1)) / dt; this.xf = px => G.t.at(-1) + (px / w - 0.75 + bas - (G.c.length - 1)) * dt;
    x.save(); x.beginPath(); x.rect(0, 0, W - PX, hP); x.clip(); x.strokeStyle = "#ef6c00"; x.lineWidth = 1.5;
    for (const r of K.trend || []) { const x1 = X(iT(r.t1)), x2 = X(iT(r.t2)), y1 = Y(r.p1), y2 = Y(r.p2), e = W - PX, ye = y1 + (y2 - y1) * (e - x1) / (x2 - x1 || 1); x.beginPath(); x.moveTo(x1, y1); x.lineTo(e, ye); x.stroke(); x.fillStyle = "#ef6c00"; for (const [a, b] of [[x1, y1], [x2, y2]]) { x.beginPath(); x.arc(a, b, 3, 0, 7); x.fill(); } }
    if (this.cizMod === "trend" && this.tr0) { x.fillStyle = "#ef6c00"; x.beginPath(); x.arc(X(iT(this.tr0[0])), Y(this.tr0[1]), 4, 0, 7); x.fill(); } x.restore();
    for (const s of this.sev) { etk(Y(s.y), this.fmt(s.y), s.renk, true); x.fillStyle = s.renk; if (Y(s.y) > 14 && Y(s.y) < hP) x.fillText(s.ad, 6, Y(s.y) - 4); }
    etk(Y(G.c.at(-1)), this.fmt(G.c.at(-1)), G.c.at(-1) >= G.o.at(-1) ? "#387744" : "#d54d4d", true);
    x.fillStyle = "rgba(35,31,32,.55)"; x.textAlign = "center"; const adim = Math.ceil(say / Math.max(2, Math.floor((W - PX) / 90))); for (let i = son - 1 - ((adim / 2) | 0); i > bas; i -= adim) x.fillText(new Date(G.t[i]).toLocaleString("tr-TR", this.gun ? { day: "2-digit", month: "short", year: "2-digit" } : { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }), Math.max(40, Math.min(W - PX - 40, X(i))), H - 5);
    let j = son - 1; if (this.im) { j = Math.max(bas, Math.min(son - 1, Math.round(this.im[0] / w - 0.75) + bas)); x.strokeStyle = "rgba(35,31,32,.35)"; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(X(j), 0); x.lineTo(X(j), H - 18); x.stroke(); x.setLineDash([]); x.textAlign = "left"; if (this.im[1] < hP) etk(this.im[1], this.fmt(lo + (hi - lo) * (1 - (this.im[1] - 22) / (hP - 26))), "#231f20", true); }
    this.yf = y => lo + (hi - lo) * (1 - (y - 22) / (hP - 26)); const f = v => (v == null ? "—" : this.fmt(v)); this.lg.textContent = `A ${f(G.o[j])}  Y ${f(G.h[j])}  D ${f(G.l[j])}  K ${f(G.c[j])}  ${((G.c[j] / G.o[j] - 1) * 100).toFixed(2)}%  ·  RSI ${G.rsi[j]?.toFixed(0) ?? "—"}`;
  }
}

// Çizgi grafiği (ABD/BIST görünümü): aralık başından bugüne tek çizgi, yön rengi, başlangıç seviyesi kesik çizgi, parmakla/fareyle gezdirince fiyat · değişim · tarih
const AY = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
export const tarihYaz = (t, gunIci) => { const d = new Date(t), s = `${d.getDate()} ${AY[d.getMonth()]}`; return gunIci ? `${s} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : `${s} ${d.getFullYear()}`; };
export class Cizgi {
  constructor(kutu, fmt) {
    this.kutu = kutu; this.fmt = fmt; kutu.innerHTML = '<canvas></canvas><div class="lgd"></div>'; this.cv = kutu.firstChild; this.lg = kutu.lastChild; this.im = null;
    const c = this.cv, kos = () => { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => this.ciz()); };
    c.onpointerdown = c.onpointermove = e => { this.im = e.offsetX; kos(); }; c.onpointerleave = c.onpointercancel = e => { this.im = null; kos(); }; c.onpointerup = e => { if (e.pointerType !== "mouse") { this.im = null; kos(); } };
    this.ro = new ResizeObserver(kos); this.ro.observe(kutu);
  }
  veri(P, gunIci) { this.P = P; this.gunIci = gunIci; this.ciz(); }
  sil() { this.ro.disconnect(); cancelAnimationFrame(this.raf); }
  ciz() {
    const P = this.P, c = this.cv, W = c.clientWidth, H = c.clientHeight; if (!P?.length || !W) return; const dpr = devicePixelRatio || 1; if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.font = '11px "Mona Sans", sans-serif';
    const n = P.length, b0 = P[0].c, PX = 62, ust = 34, alt = H - 24; let hi = -Infinity, lo = Infinity; for (const p of P) { hi = Math.max(hi, p.c); lo = Math.min(lo, p.c); }
    const pay = (hi - lo) * 0.08 || hi * 0.01; hi += pay; lo -= pay; const X = i => 4 + (W - PX - 8) * (n === 1 ? 1 : i / (n - 1)), Y = v => ust + (alt - ust) * (hi - v) / (hi - lo);
    const yon = P[n - 1].c >= b0, renk = yon ? "#387744" : "#d54d4d";
    x.textAlign = "left"; x.fillStyle = "#8a8a8a"; x.strokeStyle = "#f0f0f0"; x.lineWidth = 1;
    for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * (k + 0.5) / 4, y = Y(v); x.beginPath(); x.moveTo(0, y); x.lineTo(W - PX, y); x.stroke(); x.fillText(this.fmt(v), W - PX + 6, y + 4); }
    x.textAlign = "center"; for (let k = 0; k < 4; k++) { const i = Math.round((n - 1) * (k + 0.5) / 4); x.fillText(tarihYaz(P[i].t, this.gunIci).replace(/ \d{4}$/, m => (this.gunIci ? "" : m)), X(i), H - 6); }
    x.setLineDash([3, 4]); x.strokeStyle = "#b9b9b9"; x.beginPath(); x.moveTo(0, Y(b0)); x.lineTo(W - PX, Y(b0)); x.stroke(); x.setLineDash([]);
    const gr = x.createLinearGradient(0, ust, 0, alt); gr.addColorStop(0, yon ? "rgba(56,119,68,.18)" : "rgba(213,77,77,.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(X(i), Y(p.c)) : x.moveTo(X(i), Y(p.c)))); x.lineTo(X(n - 1), alt); x.lineTo(X(0), alt); x.closePath(); x.fillStyle = gr; x.fill();
    x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(X(i), Y(p.c)) : x.moveTo(X(i), Y(p.c)))); x.strokeStyle = renk; x.lineWidth = 1.8; x.lineJoin = "round"; x.stroke();
    const son = P[n - 1]; x.fillStyle = renk; x.fillRect(W - PX + 2, Y(son.c) - 9, PX - 4, 18); x.fillStyle = "#fff"; x.textAlign = "left"; x.fillText(this.fmt(son.c), W - PX + 6, Y(son.c) + 4);
    let i = n - 1; if (this.im != null) { i = Math.max(0, Math.min(n - 1, Math.round((this.im - 4) / (W - PX - 8) * (n - 1)))); x.strokeStyle = "#9a9a9a"; x.lineWidth = 1; x.beginPath(); x.moveTo(X(i), ust - 6); x.lineTo(X(i), alt); x.stroke(); x.fillStyle = renk; x.beginPath(); x.arc(X(i), Y(P[i].c), 4, 0, 7); x.fill(); }
    const d = (P[i].c / b0 - 1) * 100; this.lg.innerHTML = `<b>${this.fmt(P[i].c)}</b> <span style="color:${d >= 0 ? "#387744" : "#d54d4d"}">${d >= 0 ? "+" : "−"}%${Math.abs(d).toFixed(2).replace(".", ",")}</span> · ${tarihYaz(P[i].t, this.gunIci)}`;
  }
}
