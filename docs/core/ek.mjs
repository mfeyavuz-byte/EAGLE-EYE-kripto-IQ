// kriptoIQ ek güvenlik, risk/korelasyon ve trader asistanı yardımcıları (site + bot + ölçüm ortak çekirdek).
// Tüm sinyal/risk işlevleri saf ve gölge/bilgi amaçlıdır; canlı alım-satım kararını değiştirmez.

const med = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n ? +((b[(n - 1) >> 1] + b[n >> 1]) / 2).toFixed(4) : null; };
const retsOf = (m, win) => { const c = (m || []).filter(x => x?.c > 0).slice(-(win + 1)).map(x => x.c); const r = []; for (let i = 1; i < c.length; i++) r.push(c[i] / c[i - 1] - 1); return r; };

// 1) Stop kalitesi (ABD/BIST stopk.mjs karşılığı): medyan MAE, MFE, ilk 2 mumda erken stop, 1R kârdan dönüş, 10 mumda geri dönüş
export const SK = { SONRA: 10, ERKEN: 2, MIN: 5 };
export function stopYol(k, mumlar) {
  if (!k || !(k.giris > 0) || !k.t || !k.t1) return null;
  const i = (mumlar || []).findIndex(m => m.t >= k.t); if (i < 0) return null;
  let lo = k.giris, hi = k.giris, n = 0, j = i + 1;
  for (; j < mumlar.length && mumlar[j].t <= k.t1; j++) { n++; lo = Math.min(lo, mumlar[j].l); hi = Math.max(hi, mumlar[j].h); }
  const son = mumlar.slice(j, j + SK.SONRA), R = k.stop > 0 && k.stop < k.giris ? k.giris - k.stop : k.giris * 0.05;
  return { stop: k.neden === "stop", n, mae: +(lo / k.giris - 1).toFixed(4), mfe: +(hi / k.giris - 1).toFixed(4), kar1: hi - k.giris >= R, erken: n <= SK.ERKEN, geri: son.length >= SK.SONRA ? son.some(b => b.h >= k.giris) : null };
}
export function stopKalite(kapali, mumOf) {
  const xs = (kapali || []).map(k => stopYol(k, mumOf?.(k.coin, k.tf) || [])).filter(Boolean);
  if (xs.length < SK.MIN) return xs.length ? { n: xs.length, az: 1 } : null;
  const s = xs.filter(x => x.stop), g = s.filter(x => x.geri != null), pay = (a, f) => (a.length ? +(a.filter(f).length / a.length).toFixed(3) : null);
  return { n: xs.length, mae: med(xs.map(x => x.mae)), mfe: med(xs.map(x => x.mfe)), stop: s.length, erken: pay(s, x => x.erken), kar1: pay(s, x => x.kar1), geriN: g.length, geri: pay(g, x => x.geri) };
}

// 2) Stablecoin de-peg bekçisi: USDCUSDT, FDUSDUSDT vb. |fiyat - 1| > esik (vars. %0,5)
export function depegDenetle(pariteler, esik = 0.005) {
  const L = [];
  for (const [parite, px] of Object.entries(pariteler || {})) {
    const p = +px; if (!(p > 0)) continue;
    const sapma = p - 1;
    if (Math.abs(sapma) > esik) L.push({ parite, fiyat: p, sapma: +(sapma * 100).toFixed(2), metin: `⚠️ Stabil Sapma: ${parite} $${p.toFixed(4)} (${sapma >= 0 ? "+" : ""}${(sapma * 100).toFixed(2)}%)` });
  }
  return L;
}

// 3) Ani fitil (wick avı) + hacim çöküşü (delist/askı erken uyarısı)
export function anomaliDenetle(coin, mumlar, { fitilEsik = 0.08, hacimOran = 0.15 } = {}) {
  const m = (mumlar || []).filter(x => x?.kapali !== false && x?.c > 0);
  if (m.length < 21) return null;
  const son = m.at(-1), v20 = m.slice(-21, -1).reduce((s, x) => s + (+x.q || +x.v || 0), 0) / 20;
  const govdeAlt = Math.min(son.o, son.c), govdeUst = Math.max(son.o, son.c);
  const altFitil = son.c > 0 ? (govdeAlt - son.l) / son.c : 0;
  const ustFitil = son.c > 0 ? (son.h - govdeUst) / son.c : 0;
  const maxFitil = Math.max(altFitil, ustFitil);
  const sonHacim = +son.q || +son.v || 0, hOran = v20 > 0 ? sonHacim / v20 : 1;
  return {
    coin,
    fitil: maxFitil >= fitilEsik,
    fitilPct: +(maxFitil * 100).toFixed(2),
    hacimCokus: v20 > 0 && hOran <= hacimOran,
    hacimOran: +hOran.toFixed(3),
  };
}

// 4) RS 52H erken kırılım gölge etiketi: fiyat henüz 52H zirveyi kırmadan Coin/BTC oranı 52H zirvede
export function rsZirve52(coinMum, btcMum, win = 252) {
  const n = Math.min(coinMum?.length || 0, btcMum?.length || 0); if (n < 60) return null;
  const a = coinMum.slice(-Math.min(n, win)), b = btcMum.slice(-Math.min(n, win));
  const m = Math.min(a.length, b.length), rs = [];
  for (let i = 0; i < m; i++) if (a[i]?.c > 0 && b[i]?.c > 0) rs.push(a[i].c / b[i].c);
  if (rs.length < 60) return null;
  const rsSon = rs.at(-1), rsMaxOnceki = Math.max(...rs.slice(0, -1));
  const pxSon = a.at(-1).c, pxMaxOnceki = Math.max(...a.slice(0, -1).map(x => x.h || x.c));
  return { kirilim: rsSon > rsMaxOnceki && pxSon < pxMaxOnceki, rsYeni: rsSon > rsMaxOnceki, fiyatZirveUzak: +((pxSon / pxMaxOnceki - 1) * 100).toFixed(2) };
}

// 5) Açık portföy ağırlıklı BTC-Beta bütçesi
export function btcBetaButce(pozlar, kasaDeger, mumOf, btcMum, { win = 60, esik = 1.5 } = {}) {
  if (!pozlar?.length || !(kasaDeger > 0)) return { beta: 0, uyari: false, detay: [] };
  const rb = retsOf(btcMum, win); if (rb.length < 15) return null;
  const mb = rb.reduce((s, v) => s + v, 0) / rb.length, vb = rb.reduce((s, v) => s + (v - mb) ** 2, 0);
  if (!(vb > 0)) return null;
  let top = 0; const detay = [];
  for (const p of pozlar) {
    const w = (p.tutar || 0) / kasaDeger; if (!(w > 0)) continue;
    let beta = p.coin === "BTC" ? 1 : null;
    if (beta == null) {
      const rc = retsOf(mumOf?.(p.coin), win), n = Math.min(rc.length, rb.length);
      if (n >= 15) {
        const x = rc.slice(-n), y = rb.slice(-n), mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
        let cov = 0, vy = 0; for (let i = 0; i < n; i++) { cov += (x[i] - mx) * (y[i] - my); vy += (y[i] - my) ** 2; }
        beta = vy > 0 ? +(cov / vy).toFixed(2) : 1;
      } else beta = 1;
    }
    top += w * beta; detay.push({ coin: p.coin, pay: +(w * 100).toFixed(1), beta });
  }
  return { beta: +top.toFixed(2), uyari: top > esik, detay };
}

// 6) Seviyeye %1 kala ön bildirim
export function yaklasmaUyari(hedefler, pxOf, esik = 0.01) {
  const out = [];
  for (const h of hedefler || []) {
    const px = +pxOf?.(h.coin); if (!(px > 0) || !(h.seviye > 0)) continue;
    const f = Math.abs(px - h.seviye) / h.seviye;
    if (f > 0 && f <= esik) out.push({ coin: h.coin, tip: h.tip || "seviye", seviye: h.seviye, px, uzakPct: +(f * 100).toFixed(2), metin: `🔔 ${h.coin} ${h.tip || "seviye"} ($${h.seviye}) yaklaştı: $${px} (%${(f * 100).toFixed(2)})` });
  }
  return out;
}

// 7) Kayıp otopsisi özeti (defter.mjs k.oto alanlarından)
const OTO_AD = { stopavi: "Stop avı (sonra döndü)", sure: "Süre dolumu", karsi: "Ters yön", spread: "Geniş spread", funding: "Kalabalık funding", riskkapali: "Risk kapalı", haftasonu: "Hafta sonu", incedefter: "İnce defter" };
export function otopsiOzet(kapali, sonN = 60) {
  const L = (kapali || []).filter(k => k.net < 0 && Array.isArray(k.oto) && k.oto.length).slice(-sonN);
  if (!L.length) return "🔬 Kayıp Otopsisi: henüz yeterli kapanmış zararlı işlem yok.";
  const C = {}; for (const k of L) for (const o of k.oto) C[o] = (C[o] || 0) + 1;
  const s = Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return [`🔬 Kayıp Otopsisi (Son ${L.length} Kayıp)`, ...s.map(([k, n]) => `• ${OTO_AD[k] || k}: ${n} (%${Math.round(n / L.length * 100)})`)].join("\n");
}

// 8) /hesap COIN GİRİŞ STOP [RİSK%] — spot ALIM pozisyon boyutlayıcı
export function hesapKomut(args, kasa = 10000) {
  const [c0, g0, s0, r0] = String(args || "").trim().split(/\s+/);
  const coin = (c0 || "").toUpperCase().replace(/USDT$/, ""), g = +String(g0 || "").replace(",", "."), s = +String(s0 || "").replace(",", ".");
  const riskPct = r0 ? Math.min(5, Math.max(0.1, +String(r0).replace(",", "."))) : 1;
  if (!coin || !(g > 0) || !(s > 0) || s >= g) return "Kullanım: /hesap BTC 95000 91000 [risk%]\n(Spot ALIM için stop < giriş olmalı; varsayılan risk %1)";
  const eq = kasa > 0 ? kasa : 10000, riskUsd = eq * (riskPct / 100), diff = g - s;
  const adet = riskUsd / diff, tutar = adet * g, pay = (tutar / eq) * 100;
  return [
    `🧮 Pozisyon Hesabı · ${coin}`,
    `Giriş $${g} · Stop $${s} (mesafe −%${((diff / g) * 100).toFixed(1)})`,
    `Risk %${riskPct} ($${Math.round(riskUsd)}) → ${+adet.toPrecision(5)} ${coin} · $${Math.round(tutar)} (kasa %${pay.toFixed(1)})`,
    `Hedefler: 2R $${+(g + 2 * diff).toPrecision(6)} · 3R $${+(g + 3 * diff).toPrecision(6)}`
  ].join("\n");
}

// 9) Kişisel işlem günlüğü & disiplin karnesi (plan / fomo / erken / haber)
export const ETIKETLER = ["plan", "fomo", "erken", "haber"];
export function gunlukEkle(P, raw, gun = new Date().toISOString().slice(0, 10)) {
  const p = String(raw || "").trim().split(/\s+/);
  const coin = (p[0] || "").toUpperCase().replace(/USDT$/, ""), ret = +String(p[1] || "").replace(",", ".").replace("%", ""), tag = (p[2] || "plan").toLowerCase().replace(/^#/, "");
  if (!coin || !Number.isFinite(ret) || !ETIKETLER.includes(tag)) return `Kullanım: /gunluk ekle BTC +4.2 plan\nEtiketler: ${ETIKETLER.join(", ")}`;
  P.gunluk = [...(P.gunluk || []), { d: gun, coin, ret: +ret.toFixed(2), tag }].slice(-500);
  return `📓 Kaydedildi: ${coin} ${ret >= 0 ? "+" : ""}${ret.toFixed(2)}% (#${tag})`;
}
export function gunlukKarne(P) {
  const L = P?.gunluk || []; if (!L.length) return "📓 Günlük boş. Ekle: /gunluk ekle BTC +4.2 plan (etiketler: plan, fomo, erken, haber)";
  const by = {}; for (const x of L) { (by[x.tag] ||= []).push(x.ret); }
  return [`📓 İşlem Günlüğü (${L.length} Kayıt)`, ...Object.entries(by).map(([k, a]) => {
    const win = Math.round(a.filter(v => v > 0).length / a.length * 100), ort = a.reduce((s, v) => s + v, 0) / a.length;
    return `• #${k}: ${a.length} işlem · isabet %${win} · ort ${ort >= 0 ? "+" : ""}${ort.toFixed(2)}%`;
  })].join("\n");
}

// 10) Volatilite hedefli pozisyon çarpanı (gölge/ölçüm: 20 bar gerçekleşen kasa oynaklığı)
export function volHedefCarpan(egri, hedefVol = 0.25, win = 20) {
  const eq = (egri || []).map(x => +(x?.[1] ?? x?.eq ?? x)).filter(v => v > 0);
  if (eq.length < win + 1) return { carpan: 1, gercekVol: null };
  const sl = eq.slice(-(win + 1)), r = [];
  for (let i = 1; i < sl.length; i++) r.push(Math.log(sl[i] / sl[i - 1]));
  const m = r.reduce((s, v) => s + v, 0) / r.length;
  const v = Math.sqrt(r.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, r.length - 1)) * Math.sqrt(365);
  if (!(v > 0)) return { carpan: 1, gercekVol: 0 };
  return { carpan: +Math.min(1, Math.max(0.35, hedefVol / v)).toFixed(2), gercekVol: +(v * 100).toFixed(1) };
}

// 11) Gerçek kayma (slippage) defteri (bps; pozitif = aleyhte kayma)
export function kaymaKaydet(P, { coin, sinyalPx, dolumPx, tarih = new Date().toISOString().slice(0, 10) } = {}) {
  if (!P || !coin || !(sinyalPx > 0) || !(dolumPx > 0)) return null;
  const bps = +(((dolumPx - sinyalPx) / sinyalPx) * 10000).toFixed(1);
  P.kayma = [...(P.kayma || []), { d: tarih, coin, bps }].slice(-400);
  return { d: tarih, coin, bps };
}
export function kaymaKarne(P, obj = false) {
  const L = P?.kayma || [];
  if (!L.length) return obj ? null : "📉 Kayma defteri boş (henüz kaydedilmiş dolum yok).";
  const ort = L.reduce((s, x) => s + x.bps, 0) / L.length;
  const son = L.slice(-30), ort30 = son.reduce((s, x) => s + x.bps, 0) / son.length;
  const kotu = [...L].sort((a, b) => b.bps - a.bps)[0];
  if (obj) return { n: L.length, ort: +ort.toFixed(1), ort30: +ort30.toFixed(1) };
  return `📉 Kayma Karnesi (${L.length} işlem)\nOrt. kayma: ${ort >= 0 ? "+" : ""}${ort.toFixed(1)} bps · son ${son.length}: ${ort30 >= 0 ? "+" : ""}${ort30.toFixed(1)} bps\nEn yüksek: ${kotu.coin} ${kotu.bps >= 0 ? "+" : ""}${kotu.bps} bps (${kotu.d})`;
}

// 12) Kasa mutabakat bekçisi (nakit + açık pozisyon ↔ son kasa eğrisi)
export function kasaMutabakat(D, fiyatOf, tolPct = 0.03) {
  const K = D?.kasa; if (!K) return { ok: true, fark: 0, farkPct: 0, metin: null };
  const sorun = [];
  if (!Number.isFinite(K.nakit) || K.nakit < -1) sorun.push(`negatif nakit ($${Math.round(K.nakit || 0)})`);
  let acikDeger = 0;
  for (const p of K.poz || []) {
    if (!(p.tutar > 0 && p.giris > 0)) { sorun.push(`bozuk pozisyon (${p.coin})`); continue; }
    const f = +fiyatOf?.(p.coin) || p.giris;
    acikDeger += p.tutar * (f / p.giris);
  }
  const eq = K.nakit + acikDeger, son = (K.egri || []).at(-1)?.[1];
  const fark = son > 0 ? eq - son : 0, farkPct = son > 0 ? Math.abs(fark) / son : 0;
  const ok = !sorun.length && farkPct <= tolPct;
  return { ok, eq: +eq.toFixed(2), fark: +fark.toFixed(2), farkPct: +(farkPct * 100).toFixed(2), metin: ok ? null : `⚠️ Kasa mutabakat farkı: ${sorun.length ? sorun.join(", ") : `${fark >= 0 ? "+" : "−"}$${Math.abs(fark).toFixed(0)} (%${(farkPct * 100).toFixed(1)})`}` };
}

// 13) Çapraz bot kalp atışı (sessiz arıza bekçisi)
export function caprazKalpAtisi(kaynaklar, now = Date.now(), maxSaat = 72) {
  const uyar = [];
  for (const k of kaynaklar || []) {
    if (!k?.ad) continue;
    if (!(k.ts > 0)) { uyar.push({ ad: k.ad, saat: null, metin: `⚠️ ${k.ad} verisi okunamadı` }); continue; }
    const saat = (now - k.ts) / 36e5;
    if (saat > (k.maxSaat || maxSaat)) uyar.push({ ad: k.ad, saat: +saat.toFixed(1), metin: `⚠️ ${k.ad} ${saat.toFixed(1)} saattir güncellenmedi` });
  }
  return uyar;
}

// 14) /kiyas COIN1 COIN2 — iki coinin 1H/1A getiri, oynaklık ve 30g korelasyon kıyası
export function kiyasKomut(aSym, bSym, mumA, mumB, d24 = {}) {
  const cA = (mumA || []).filter(m => m?.c > 0).map(m => m.c), cB = (mumB || []).filter(m => m?.c > 0).map(m => m.c);
  if (cA.length < 20 || cB.length < 20) return `Kıyas için yeterli günlük mum yok: ${aSym} / ${bSym}`;
  const ret = c => { const r = []; for (let i = 1; i < c.length; i++) r.push(c[i] / c[i - 1] - 1); return r; };
  const rA = ret(cA.slice(-31)), rB = ret(cB.slice(-31)), n = Math.min(rA.length, rB.length);
  const x = rA.slice(-n), y = rB.slice(-n), mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
  let num = 0, dx = 0, dy = 0; for (let i = 0; i < n; i++) { const vx = x[i] - mx, vy = y[i] - my; num += vx * vy; dx += vx * vx; dy += vy * vy; }
  const corr = dx > 0 && dy > 0 ? num / Math.sqrt(dx * dy) : null;
  const st = (c, sym) => {
    const g7 = c.length > 7 ? (c.at(-1) / c.at(-8) - 1) * 100 : null;
    const g30 = c.length > 30 ? (c.at(-1) / c.at(-31) - 1) * 100 : null;
    const r = ret(c.slice(-31)), m = r.reduce((s, v) => s + v, 0) / r.length;
    const vol = Math.sqrt(r.reduce((s, z) => s + (z - m) ** 2, 0) / Math.max(1, r.length - 1)) * Math.sqrt(365) * 100;
    const f = v => v == null ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`;
    return `• ${sym}: $${+c.at(-1).toPrecision(5)} · 7g ${f(g7)} · 30g ${f(g30)} · oynaklık %${vol.toFixed(0)}${d24[sym] != null ? ` · 24s ${f(d24[sym] * 100)}` : ""}`;
  };
  return [`⚖️ Kıyas · ${aSym} vs ${bSym}`, st(cA, aSym), st(cB, bSym), `• 30g korelasyon: ${corr != null ? corr.toFixed(2) : "—"}`].join("\n");
}

// 15) /karar Telegram satır içi butonları + onay/beklet kaydı
export function kararButonlari() {
  return { inline_keyboard: [[
    { text: "📊 Kasa", callback_data: "kom:kasa" },
    { text: "🔬 Otopsi", callback_data: "kom:otopsi" },
    { text: "☀️ Brifing", callback_data: "kom:brifing" }
  ]] };
}

// 16) Kâğıt kasa açık stop riski, BTC-küme maruziyeti ve haftalık −%8 fren mesafesi
export function kasaRiskOzet(D, fiyatOf, korFn = null) {
  const K = D?.kasa; if (!K) return { riskPct: 0, btcPct: 0, haftaD: 0, frenKalan: 8, metin: "" };
  let acikVal = 0, riskUsd = 0, btcVal = 0;
  for (const p of K.poz || []) {
    if (!(p.tutar > 0 && p.giris > 0)) continue;
    const f = +fiyatOf?.(p.coin) || p.giris;
    const val = p.tutar * (f / p.giris);
    acikVal += val;
    if (p.stop > 0 && p.stop < p.giris) riskUsd += p.tutar * (p.giris - p.stop) / p.giris;
    const btcKor = p.coin === "BTC" ? 1 : (korFn?.(p.coin, "BTC") ?? 0);
    if (btcKor >= 0.7) btcVal += val;
  }
  const deger = Math.max(1, (K.nakit || 0) + acikVal);
  const riskPct = +(riskUsd / deger * 100).toFixed(1);
  const btcPct = +(btcVal / deger * 100).toFixed(0);
  const haftaD = K.hafta?.bas > 0 ? +((deger / K.hafta.bas - 1) * 100).toFixed(1) : 0;
  const frenKalan = Math.max(0, +(haftaD + 8).toFixed(1));
  return {
    riskPct, btcPct, haftaD, frenKalan,
    metin: `🛡 Risk: açık stop %${riskPct.toFixed(1)}/6 · BTC-küme %${btcPct} · haftalık −%8 frene ${frenKalan} puan (bu hafta ${haftaD >= 0 ? "+" : "−"}%${Math.abs(haftaD).toFixed(1)})`
  };
}

// 17) Önümüzdeki 48 saatte ≥ %1 cliff kilit açılımı + ertesi gün FOMC ön uyarısı
const FOMC_2027 = ["2027-01-27", "2027-03-17", "2027-04-28", "2027-06-09", "2027-07-28", "2027-09-15", "2027-11-17"];
export function yarinKilitUyari(kilitObj, now = Date.now()) {
  const uy = [];
  for (const [sym, arr] of Object.entries(kilitObj || {})) {
    if (sym === "t" || !Array.isArray(arr)) continue;
    for (const k of arr) {
      if (k?.p >= 0.01 && k.t >= now && k.t <= now + 48 * 36e5) {
        uy.push(`${sym} %${(k.p * 100).toFixed(1)}`);
      }
    }
  }
  const yarin = new Date(now + 864e5).toISOString().slice(0, 10);
  const out = [];
  if (uy.length) out.push(`🔓 48s kilit açılımı: ${uy.slice(0, 5).join(" · ")}`);
  if (FOMC_2027.includes(yarin)) out.push(`📅 Yarın FOMC faiz kararı (${yarin.slice(8, 10)}.${yarin.slice(5, 7)})`);
  return out.length ? out.join("\n") : null;
}
