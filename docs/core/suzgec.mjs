// Sinyal süzgeci: özellikler + puan. Ölçüm, bot ve site AYNI dosyayı kullanır. Tanım: research/ON-KAYIT-TUR8.md (özellik değişirse yeni ön kayıt + yeni model)
export const KUR = ["KIRILIM", "TREND", "GERICEK", "DIP", "SIKISMA"];
export const OZ = ["akis3", "akis20", "oynak", "oynakDeg", "ema200", "ema50", "rsi", "adx", "hacim", "hareket", "rs", "btcUzak", "btc28", "genis", "likit", "yas", "kalabalik", ...KUR];
export const OZ_AD = { akis3: "Son alıcı akışı", akis20: "Alıcı akışı", oynak: "Oynaklık", oynakDeg: "Oynaklık değişimi", ema200: "EMA 200 uzaklığı", ema50: "EMA 50 uzaklığı", rsi: "RSI", adx: "Trend gücü", hacim: "Hacim", hareket: "Son hareket", rs: "Göreli güç", btcUzak: "BTC'nin yeri", btc28: "BTC yönü", genis: "Piyasa genişliği", likit: "Likidite", yas: "Coinin yaşı", kalabalik: "Aynı anda çıkan sinyal" };
const pay = (G, a, b) => { let x = 0, y = 0; for (let i = a; i <= b; i++) { if (!Number.isFinite(G.aq?.[i])) return NaN; x += G.aq[i]; y += G.q[i]; } return y > 0 ? x / y : NaN; };
// Günlük bağlam: d = { SEMBOL: kapanmış günlük mumlar } → coin: 28 günlük getiri, 30 günlük hacim, yaş · piyasa: ortanca getiri, EMA yerine SMA 50 üstü oranı, BTC
export function gunBaglam(D, btcAd = "BTC") {
  const coin = {}, R = []; let ust = 0, n = 0; for (const [c, m] of Object.entries(D)) { const i = m.length - 1; if (i < 50) continue; const g = i >= 28 ? m[i].c / m[i - 28].c - 1 : NaN; let h = 0, s = 0; for (let k = i - 29; k <= i; k++) h += m[k].q; for (let k = i - 49; k <= i; k++) s += m[k].c; coin[c] = { g28: g, hac: h / 30, yas: i + 1 }; if (Number.isFinite(g)) R.push(g); n++; if (m[i].c > s / 50) ust++; }
  const b = D[btcAd], j = b ? b.length - 1 : -1; let s = 0; if (j >= 199) for (let k = j - 199; k <= j; k++) s += b[k].c; R.sort((x, y) => x - y);
  return { coin, med: R.length ? R[R.length >> 1] : NaN, genis: n ? ust / n : NaN, btcUzak: j >= 199 ? b[j].c / (s / 200) - 1 : NaN, btc28: j >= 28 ? b[j].c / b[j - 28].c - 1 : NaN };
}
// i: sinyal mumu (kapanmış) · B: gunBaglam · kal: aynı anda sinyal veren coin oranı
export function ozellik(G, i, k, c, B, kal) {
  const a = G.atr[i], z = B?.coin?.[c]; let o = 0; for (let j = i - 99; j <= i; j++) o += G.atr[j] / G.c[j];
  return [pay(G, i - 2, i) - pay(G, i - 49, i), pay(G, i - 19, i) - 0.5, a / G.c[i], a / G.c[i] / (o / 100), (G.c[i] - G.ema200[i]) / a, (G.c[i] - G.ema50[i]) / a, G.rsi[i], G.adx[i], Math.log(Math.max(1e-3, G.q[i] / G.hacim20[i])), (G.c[i] - G.c[i - 20]) / a,
    z ? z.g28 - B.med : NaN, B?.btcUzak ?? NaN, B?.btc28 ?? NaN, B?.genis ?? NaN, z ? Math.log10(Math.max(1, z.hac)) : NaN, z ? Math.log(z.yas) : NaN, kal ?? NaN, ...KUR.map(x => (x === k ? 1 : 0))].map(v => (Number.isFinite(v) ? v : NaN));
}
// Model: { med: [...], taban, agac: [[kök özellik, eşik, [ö, e, sol, sağ], [ö, e, sol, sağ]]], esik } · eksik özellik ortanca sayılır
const dal = (d, x) => (x[d[0]] <= d[1] ? d[2] : d[3]);
export const puanla = (M, x0) => { const x = x0.map((v, j) => (Number.isFinite(v) ? v : M.med[j])); let s = M.taban; for (const [f, e, l, r] of M.agac) s += x[f] <= e ? dal(l, x) : dal(r, x); return s; };
// Puanı en çok yükselten ve düşüren özellikler: özelliği ortancaya çekince puan ne kadar değişiyor
export function nedenler(M, x, n = 2) { const p = puanla(M, x), L = OZ.map((o, j) => [o, p - puanla(M, x.map((v, k) => (k === j ? M.med[j] : v)))]).filter(y => OZ_AD[y[0]] && Math.abs(y[1]) > 0.005).sort((a, b) => b[1] - a[1]); return { arti: L.filter(y => y[1] > 0).slice(0, n).map(y => y[0]), eksi: L.filter(y => y[1] < 0).slice(-n).reverse().map(y => y[0]) }; }
