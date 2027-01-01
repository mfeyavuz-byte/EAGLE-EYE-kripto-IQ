// 7/24 bot: canlı akış → sinyal defteri, karne, kâğıt kasa, haber, bildirim → DURUM_DIR/panel.json (iş akışı "durum" dalına iter).
// SURE_DK dolunca temiz kapanır, zincir yeni turu başlatır. Aradaki mumlar açılışta REST'ten işlenir (defter.mjs).
import { tmpdir } from "node:os";
import { appendFileSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, renameSync, copyFileSync, readdirSync, unlinkSync, existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { join } from "node:path";
import { Akis, enHizli, evren, evrenTemiz, hisseMi, iste, mumlar, okxVadeli, tabanOf } from "../docs/core/veri.mjs";
import { KURULUMLAR, rejim, rsPuan, rsSirala, hesapla, SURUM } from "../docs/core/motor.mjs";
import { ETIKET, etiketle } from "../docs/core/etiket.mjs";
import { ayikla, bos, isle, kasaDeger, KASA, bosYaris, yarisIsle } from "../docs/core/defter.mjs";
import { bosC, isleC, HEDEF_VOL } from "../docs/core/cekirdek.mjs";
import { gercekMaliyet, gunKur, surumle } from "../docs/core/sayim.mjs";
import { ligKur, nobetKur, puanVer, PUAN_SR } from "../docs/core/aday.mjs";
import { bosK, isleK } from "../docs/core/kirilim-aday.mjs";
import { sagla } from "../docs/core/saglama.mjs";
import { bosS, isleS, spotMetni } from "../docs/core/spot-cekirdek.mjs";
import { arsivSatiri, bosSaat, gunlereBol, okxLik } from "./veri-arsivi.mjs";
import { bosV, isleV, fonla, degerV, vadeliFiyat, vadeliGerek } from "../docs/core/vadeli-defter.mjs";
import { kiyasEkle, haftaOzet, haftaMetni } from "../docs/core/hafta.mjs";
import { haberler } from "./haber.mjs";
import { bildirHazir, gece, gonder, gonderilir, satir, susar } from "./bildir.mjs";
import { vapid, aboneler } from "./push.mjs";
import { alarmOku, denetle, alarmMetni } from "../docs/core/alarm.mjs";
import { createHash } from "node:crypto";
import { muhurle } from "./muhur.mjs";
import { hmmBtc } from "../docs/core/hmm.mjs";
import { cevap } from "./komut.mjs";
import { anomaliDenetle, caprazKalpAtisi, depegDenetle, kararButonlari, kasaMutabakat, kasaRiskOzet, kaymaKaydet, yaklasmaUyari, yarinKilitUyari } from "../docs/core/ek.mjs";
// Alarmlar: depo değişkeni ALARMLAR (ör. "BTC fiyat< 45000; ETH rsi4h< 30"); durum panel.json'a özet anahtarla yazılır, seviyeler açığa çıkmaz
const AL = alarmOku(process.env.ALARMLAR).map(a => ({ ...a, k: createHash("sha1").update(a.k).digest("hex").slice(0, 10) }));

const DIR = process.env.DURUM_DIR || "durum", SURE = +(process.env.SURE_DK || 330) * 6e4, BILGI = process.env.BILDIRIM_BILGI === "1", t0 = Date.now(), dosya = join(DIR, "panel.json"); mkdirSync(DIR, { recursive: true });
let P; try { P = JSON.parse(readFileSync(dosya, "utf8")); } catch (e) { if (e.code !== "ENOENT") { console.error("durum dosyası okunamadı, üzerine yazılmaz:", e.message); process.exit(1); } P = { defter: bos(Date.now()), haber: [], bil: {} }; }
const D = P.defter, KV = (P.vadeli ??= bosV(Date.now())), KC = (P.cekirdek ??= bosC(Date.now())), KB = (P.cekirdekB ??= bosC(Date.now(), HEDEF_VOL)), VF = { t: 0, px: {}, fon: {} }, F = new Map(), fund = {}, sp = new Map(); let fng = null, rs = {}, rej = null, hata = 0, akis = "";
const js = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
async function funding() {   // OKX tek istekte bütün sözleşmeler; eksik coin Binance'ten (ABD'den kapalı). Oranlar 8 saate çevrilir. Yalnız okuma.
  const ad = c => c.replace(/^1000+(?=[A-Z])/, ""), y = {}; let hataO = null;
  try { for (const x of (await js("https://www.okx.com/api/v5/public/funding-rate?instId=ANY")).data || []) { const m = /^(.+)-USDT-SWAP$/.exec(x.instId), h = (x.nextFundingTime - x.fundingTime) / 36e5, f = parseFloat(x.fundingRate); if (m && Number.isFinite(f)) y[ad(m[1])] = f * 8 / (h > 0 ? h : 8); } } catch (e) { hataO = e; }
  try { const [P1, I] = await Promise.all([js("https://fapi.binance.com/fapi/v1/premiumIndex"), js("https://fapi.binance.com/fapi/v1/fundingInfo")]), S = new Map(I.map(x => [x.symbol, x.fundingIntervalHours])); for (const x of P1) if (/USDT$/.test(x.symbol) && x.lastFundingRate !== "") y[ad(x.symbol.slice(0, -4))] ??= +x.lastFundingRate * 8 / (S.get(x.symbol) || 8); } catch {}
  if (!Object.keys(y).length) throw hataO || new Error("funding boş"); Object.assign(fund, y);
}
// Vadeli işaret fiyatı (OKX, tek istek) → spota fark (KV.baz). Fark > %5 = aynı kodlu başka coin: funding'i de vadeli fiyatı da kullanılmaz.
async function vadeliler() {
  const [M, T] = await Promise.all([js("https://www.okx.com/api/v5/public/mark-price?instType=SWAP"), iste("/api/v3/ticker/price")]), sf = new Map(T.map(x => [x.symbol, +x.price])), baz = {}; if (!M.data?.length) throw new Error("işaret fiyatı boş");
  for (const x of M.data) { const c = /^(.+)-USDT-SWAP$/.exec(x.instId)?.[1], s = c && sf.get(c + "USDT"), v = +x.markPx; if (!(s > 0 && v > 0)) continue; if (Math.abs(v / s - 1) > 0.05) { delete fund[c]; delete KV.fund[c]; } else baz[c] = +(v / s - 1).toFixed(6); if (c === "BTC" || c === "ETH") VF.px[c] = { s, v }; }
  KV.baz = baz; VF.t = Date.now();
}
const fonGecmis = async () => { for (const c of ["BTC", "ETH"]) { const j = await js(`https://www.okx.com/api/v5/public/funding-rate-history?instId=${c}-USDT-SWAP&limit=100`); if (j.data?.length) VF.fon[c] = j.data.map(x => [+x.fundingTime, +(x.realizedRate || x.fundingRate)]).sort((a, b) => a[0] - b[0]); } };
// Çekirdek kâğıt kasa: fiyat tazeyse işler (BTC + ETH trendi ve funding geliri)
function cekirdek() { if (!hazir || Date.now() - VF.t > 9e5) return; const gun = {}; for (const c of ["BTC", "ETH"]) gun[c] = (A.al(c + "USDT", "1d") || []).filter(m => m.kapali).map(m => ({ t: m.t, c: m.c })); for (const k of [KC, KB]) isleC(k, { t: VF.t, fiy: VF.px, gun, fon: VF.fon }); }
// Spot Çekirdek Kasa: yalnız spot fiyat ister, vadeli veri gelmese de işler
function spotKasa() { if (!hazir) return; const gun = {}, fiy = {}; for (const c of ["BTC", "ETH"]) { gun[c] = (A.al(c + "USDT", "1d") || []).filter(m => m.kapali).map(m => ({ t: m.t, c: m.c })); fiy[c] = F.get(c) || A.al(c + "USDT", "1d")?.at(-1)?.c; } isleS((P.spot ??= bosS(Date.now())), { t: Date.now(), fiy, gun }); }
// Veri arşivi: saatte bir satır (durum dalı → veri/AY.ndjson). Geçmişi sonradan alınamayan veriler
async function veriArsivi() {
  const H = Math.floor(Date.now() / 36e5) * 36e5; if (P.arsV === H || Date.now() - H < 9e4) return; const oi = {}; for (const x of (await js("https://www.okx.com/api/v5/public/open-interest?instType=SWAP")).data || []) { const m = /^([A-Z0-9]+)-USDT-SWAP$/.exec(x.instId); if (m) oi[m[1]] = +x.oiUsd; }
  const L = E.map(x => x.coin), lik = await okxLik(L.filter(c => oi[c] > 0 && fund[c] != null), H - 36e5, H, js), s = arsivSatiri({ t: H, coinler: L, px: c => F.get(c) || A.al(c + "USDT", "1h")?.at(-1)?.c, sp: c => sp.get(c + "USDT"), der: P.der, fund, oi, lik, fng });
  mkdirSync(join(DIR, "veri"), { recursive: true }); appendFileSync(join(DIR, "veri", new Date(H).toISOString().slice(0, 7) + ".ndjson"), JSON.stringify(s) + "\n"); P.arsV = H; P.arsN = (P.arsN || 0) + 1;
}
// Kalıcı kopya: bitmiş günler ve kapanmış işlem defteri "arsiv" dalına eklenir (tools/arsiv.sh; günde bir). durum dalı tek kayıttır, silinirse kopya kalır.
async function arsivKopya() {
  const g = new Date().toISOString().slice(0, 10), V = join(DIR, "veri"); if (!existsSync(V) || P.arsK === g) return; const b = gunlereBol(readdirSync(V).filter(f => f.endsWith(".ndjson")).sort().slice(-2).map(f => readFileSync(join(V, f), "utf8")).join("\n"), Date.now()); P.arsBas ??= b.bas;
  P.arsB = bosSaat(b, Date.now()); if (P.arsB?.eksik >= 3 && P.arsU !== P.arsB.g && !gece(Date.now())) { P.arsU = P.arsB.g; await gonder(`⚠️ Veri arşivinde boşluk\nDün 24 saatin ${P.arsB.eksik} tanesi kaydedilmedi.`); }
  if (!process.env.IT) return; const K = mkdtempSync(join(tmpdir(), "ars-")); mkdirSync(join(K, "veri")); for (const [d, L] of Object.entries(b.gunler)) writeFileSync(join(K, "veri", d + ".ndjson"), L.join("\n") + "\n"); const Y = join(DIR, "arsiv"); if (existsSync(Y)) { mkdirSync(join(K, "defter")); for (const f of readdirSync(Y)) copyFileSync(join(Y, f), join(K, "defter", f)); }
  await new Promise((r, x) => execFile("bash", ["tools/arsiv.sh", K], (e, o, h) => (e ? x(new Error(String(h).slice(-300))) : r()))); if (P.arsB?.eksik >= 3 && P.arsU !== P.arsB.g) return; P.arsK = g;
}
// Spot Çekirdek payı değişince haber (gece kapanışta değişir, sabah 08:00'den sonra gider)
async function spotHaber() { P.spotBil ??= Date.now(); if (gece(Date.now())) return; const L = (P.spot?.olay || []).filter(o => o.t > P.spotBil && o.once != null); if (!L.length) return; P.spotBil = Date.now(); await gonder(spotMetni(L), { url: "#/port/pKasa" }); }
// açık pozisyon (OKX, yalnız okuma): son değer 30 günün tepesinin %2 yakınında mı · dolar endeksi (Yahoo) · piyasa değeri (CoinGecko)
async function acikPoz() { if (Date.now() - (P.oiT || 0) < 36e5) return; const o = {}, o7 = {}; for (const x of E.slice(0, 50)) { try { const j = await js(`https://www.okx.com/api/v5/rubik/stat/contracts/open-interest-volume?ccy=${x.coin}&period=1D`), v = (j.data || []).slice(0, 30).map(r => +r[1]); if (v.length >= 20) { o[x.coin] = v[0] >= 0.98 * Math.max(...v); if (v[7] > 0) o7[x.coin] = v[0] / v[7] - 1; } } catch {} await new Promise(r => setTimeout(r, 450)); } P.oi = o; P.oi7 = o7; P.oiT = Date.now(); }
// Emir defteri derinliği (±%2, USDT) · 10 dk'da bir, ilk 80 coin
async function derinlik() { const o = {}; for (const x of E) { try { const j = await iste(`/api/v3/depth?symbol=${x.s}&limit=500`), b = j.bids.map(r => [+r[0], +r[1]]), a = j.asks.map(r => [+r[0], +r[1]]), m = (b[0][0] + a[0][0]) / 2;
  const top = (L, f) => L.filter(([p]) => f(p)).reduce((s, [p, q]) => s + p * q, 0); o[x.coin] = { b2: top(b, p => p >= m * 0.98), a2: top(a, p => p <= m * 1.02), ulasti: b.at(-1)[0] <= m * 0.98 && a.at(-1)[0] >= m * 1.02 }; } catch {} await new Promise(r => setTimeout(r, 60)); } P.der = o; }
// Stabil koin arzı (DefiLlama, günde bir): toplam dolar sabitli arz ve 30 günlük değişim
// Nakitte bekleme getirisi (ℹ️): Aave v3 Ethereum USDT/USDC havuzlarının en büyüğünün yıllık getirisi (DefiLlama, günde bir)
async function nakitGetiri() { if (Date.now() - (P.nakit?.t || 0) < 432e5) return; const L = (await js("https://yields.llama.fi/pools")).data.filter(x => x.project === "aave-v3" && x.chain === "Ethereum" && ["USDT", "USDC"].includes(x.symbol)).sort((a, b) => b.tvlUsd - a.tvlUsd); if (L[0]) P.nakit = { apy: L[0].apy / 100, sym: L[0].symbol, t: Date.now() }; }
// Kilit açılımı takvimi: DefiLlama açık veri seti (anahtarsız), önümüzdeki 30 günün toplu (cliff) açılımları, sembol başına; p = dolaşımdaki arza oran
async function kilit() { if (Date.now() - (P.kilit?.t || 0) < 432e5) return; const L = (await js("https://defillama-datasets.llama.fi/emissionsIndex")).data, o = {}, simdi = Date.now() / 1e3, sy = v => Array.isArray(v) ? v.reduce((a, b) => a + sy(b), 0) : +v || 0;
  for (const x of L) { const sym = x.tokenPrice?.[0]?.symbol?.toUpperCase(), fiyat = +x.tokenPrice?.[0]?.price || 0, cs = sy(x.circSupply); if (!sym || !cs) continue; const G = {};
    for (const e of x.events || []) if (e.unlockType === "cliff" && e.timestamp > simdi && e.timestamp < simdi + 30 * 864e2) { const gun = Math.floor(e.timestamp / 864e2) * 864e5, n = sy(e.noOfTokens); (G[gun] ??= { t: gun, n: 0 }).n += n; }
    const K = Object.values(G).map(g => ({ t: g.t, p: +(g.n / cs).toFixed(4), usd: Math.round(g.n * fiyat) })).filter(g => g.p >= 0.002); if (K.length) o[sym] = K.sort((a, b) => a.t - b.t); }
  P.kilit = { ...o, t: Date.now() }; }
async function stabil() { if (Date.now() - (P.stabil?.t || 0) < 432e5) return; const j = await js("https://stablecoins.llama.fi/stablecoincharts/all"), v = j.map(x => x.totalCirculatingUSD?.peggedUSD).filter(x => x > 0); if (v.length > 31) P.stabil = { son: v.at(-1), d30: v.at(-1) / v.at(-31) - 1, t: Date.now() }; }
// Likidasyon akışı (Binance vadeli, yalnız okuma): son 1 saatteki uzun/kısa tasfiye; sunucu ABD'de engellenirse sessizce kapanır
const LIK = []; function likAkis() { try { const w = new WebSocket("wss://fstream.binance.com/ws/!forceOrder@arr"); w.onmessage = e => { try { const o = JSON.parse(e.data).o; LIK.push({ t: o.T, c: o.s.replace(/USDT$/, "").replace(/^1000+(?=[A-Z])/, ""), u: o.S === "SELL", v: +o.ap * +o.z }); } catch {} }; w.onerror = () => {}; w.onclose = () => setTimeout(likAkis, 6e4); } catch {} }
const likSon = () => { const t = Date.now() - 36e5; while (LIK.length && LIK[0].t < t) LIK.shift(); const o = {}; for (const x of LIK) { const y = (o[x.c] ??= { uzun: 0, kisa: 0 }); y[x.u ? "uzun" : "kisa"] += x.v; } return o; };
async function likTaze() { const l = likSon(); if (Object.keys(l).length) { P.lik = l; return; } if (Date.now() - (P.likT || 0) < 6e5) return; const son = Date.now(), o = await okxLik(E.slice(0, 20).map(x => x.coin), son - 36e5, son, js, 80); if (Object.keys(o).length) { P.lik = o; P.likT = son; } }
// Korelasyon (kâğıt kasa sınırı için): son 30 günlük getiriler
const kor = (a, b) => { const g = c => A.al(c + "USDT", "1d")?.filter(m => m.kapali).slice(-31).map(m => m.c); const x = g(a), y = g(b); if (!x || !y || x.length < 31 || y.length < 31) return null; const r = v => v.slice(1).map((p, i) => Math.log(p / v[i])), X = r(x), Y = r(y), mx = X.reduce((s, q) => s + q, 0) / 30, my = Y.reduce((s, q) => s + q, 0) / 30; let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < 30; i++) { sxy += (X[i] - mx) * (Y[i] - my); sx += (X[i] - mx) ** 2; sy += (Y[i] - my) ** 2; } return sx && sy ? sxy / Math.sqrt(sx * sy) : null; };
Object.defineProperty(D, "kor", { value: kor, enumerable: false });
async function dolar() { const j = await js("https://query1.finance.yahoo.com/v8/finance/chart/DX-Y.NYB?range=3mo&interval=1d"), c = j.chart.result[0].indicators.quote[0].close.filter(v => v > 0), n = c.length - 1, m = c.slice(-20).reduce((a, b) => a + b, 0) / 20; P.dxy = { yukari: c[n] > m && c[n] > c[n - 5], son: c[n] }; }
async function degerler() { if (Date.now() - (P.mcapT || 0) < 216e5) return; const m = {}; for (const p of [1, 2]) for (const x of await js(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=250&page=${p}`)) m[x.symbol.toUpperCase()] ??= x.market_cap; P.mcap = m; P.mcapT = Date.now(); }
const spreadler = async () => { const par = {}; for (const x of await iste("/api/v3/ticker/bookTicker")) { const a = +x.askPrice, b = +x.bidPrice; if (a > 0 && b > 0) { sp.set(x.symbol, (a - b) / ((a + b) / 2)); if (/^(USDC|FDUSD|TUSD)USDT$/.test(x.symbol)) par[x.symbol] = (a + b) / 2; } } P.depeg = depegDenetle(par); if (P.depeg.length && Date.now() - (P.depegT || 0) > 72e5) { P.depegT = Date.now(); await gonder(P.depeg.map(d => d.metin).join("\n") + " (bilgi, sinyal değil)"); } };
const dene = async (ad, f) => { try { await f(); } catch (e) { hata++; console.log("veri:", ad, e.message || e); } };

console.log("sunucu", await enHizli()); const E0 = await evren({ enAzHacim: 1e7, enCok: 120 }), Et = evrenTemiz(E0, { ilk: P.ilk, enAzHacim: 2e7 }), E = (Et.length >= 30 ? Et : E0).slice(0, 80), sem = [...new Set([...E.map(x => x.s), "BTCUSDT", "ETHUSDT", ...D.acik.map(a => a.coin + "USDT"), ...AL.map(a => a.c + "USDT")])];
// Aday Ligi: dondurulmuş süzgeç yoksa lig çalışmaz
let bilBek = [], SN = null, SZ = null; try { SZ = JSON.parse(readFileSync(new URL("../docs/veri/suzgec.json", import.meta.url), "utf8")); } catch {}
try { SN = JSON.parse(readFileSync(new URL("../docs/veri/suzgec-aday.json", import.meta.url), "utf8")); } catch {}
// Coinin ilk işlem günü (bir kez alınır): süzgeçteki yaş, ölçümdeki gibi gerçek yaştır
async function ilkGun() { if (!SZ) return; P.ilk ??= {}; for (const { s, coin } of E) if (!P.ilk[coin]) { const k = await iste(`/api/v3/klines?symbol=${s}&interval=1d&startTime=0&limit=1`); if (k[0]) P.ilk[coin] = +k[0][0]; } }
// Geniş evrenin günlük mumları: gün dönünce bir kez iner. Süzgeç bağlamı ve Günlük Kırılım Adayı bunu kullanır.
let GN = null, gnDene = 0;
async function genis() {
  const n = Date.now(), g = Math.floor(n / 864e5) * 864e5; if (GN?.g === g || n - g < 2e4 || n - gnDene < 6e4) return; gnDene = n;
  const L = (await evren({ enAzHacim: 3e6, enCok: 400 })).map(x => x.s); if (!L.includes("BTCUSDT")) L.push("BTCUSDT"); const o = {}; let i = 0, yok = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (i < L.length) { const s = L[i++]; try { const m = (await mumlar(s, "1d", 500)).filter(x => x.t < g); if (m.length) o[tabanOf(s)] = m; } catch { yok++; } } }));
  if (yok > L.length * 0.05 || o.BTC?.at(-1).t !== g - 864e5) throw new Error(`eksik ${yok} / ${L.length}`);
  GN = { g, D: o }; P.kirAday = isleK(P.kirAday ?? bosK(g - 864e5), g, o); P.genis = { g, n: L.length }; console.log("geniş evren:", L.length, "coin · kırılım adayı açık", Object.keys(P.kirAday.acik).length);
}
// Günlük sağlama: 00:20'den sonra bir kez
async function saglama() {
  const n = Date.now(), g = Math.floor(n / 864e5) * 864e5; if (P.saglama?.g === g || n - g < 12e5) return; const t = { g, mum: 0, sinyal: 0, eksik: [], fazla: [], alinamayan: 0 }, kayit = [...D.acik, ...D.kapali];
  for (const [an, son] of Object.entries(D.son)) { const [c, tf] = an.split("|"); if (son < g - 864e5) continue; let m; try { m = (await mumlar(c + "USDT", tf, 700)).filter(x => x.kapali); } catch { t.alinamayan++; continue; }
    const r = sagla(c, tf, m, { bas: g - 864e5, bit: g, ilk: D.ilkM?.[an] ?? son, son, kayit }); t.mum += r.mum; t.sinyal += r.sinyal; t.eksik.push(...r.eksik); t.fazla.push(...r.fazla); }
  P.saglama = t; console.log(`sağlama: ${t.mum} mum · ${t.sinyal} sinyal · eksik ${t.eksik.length} · fazla ${t.fazla.length}`);
  if (t.eksik.length + t.fazla.length) await gonder(`Günlük sağlama: ${t.eksik.length} kaçan, ${t.fazla.length} farklı sinyal\n${[...t.eksik, ...t.fazla].slice(0, 5).map(x => `${x.coin} ${x.tf} ${KURULUMLAR[x.k].ad}`).join("\n")}`, { url: "#/karne" });
}
function aday() { if (SZ) for (const a of puanVer(D, SZ, { simdi: Date.now(), izlenen: E.map(x => x.coin), evren: GN, al: (c, tf) => A.al(c + "USDT", tf), ilk: P.ilk }, SN)) if (a.sec) console.log("seçilmiş:", a.coin, a.tf, a.kurulum, a.pyz); }
const A = new Akis({ semboller: sem, gecmisMum: 500, olay: { durum: d => { akis = d; console.log("akış", d); }, hata: (s, tf, e) => { hata++; console.log("mum", s, tf, e.message); }, fiyat: L => { for (const x of L) F.set(tabanOf(x.s), x.c); }, mum: (s, tf, d, k) => { if (k) sira.set(s + tf, [s, tf]); } } });
const sira = new Map(), vDene = new Map(); let hazir = false, cikti = 0;
function guncelle() { const b = A.al("BTCUSDT", "1d")?.filter(m => m.kapali); if (b) { rej = rejim(b.map(m => m.c)); if (Date.now() - (P.hmm?.t || 0) > 36e5) { const h = hmmBtc(b.map(m => m.c)); if (h) P.hmm = { ...h, t: Date.now() }; } } const p = {}; for (const { s, coin } of E) { const d = A.al(s, "1d"); if (d?.length > 70) p[coin] = rsPuan(d.map(m => m.c)); } rs = rsSirala(p); }
const yok = Object.keys(ETIKET), likit = new Set(E.map(x => x.coin));
async function bosalt() {
  if (!hazir) return; const ac = []; fonla(KV, fund, Date.now());   // KV: kaldıraçlı kâğıt kasa (ayrı defter, bildirim yok)
  for (const [k, [s, tf]] of sira) { sira.delete(k); const c = tabanOf(s), d = A.al(s, tf); if (!d) continue; const gun = A.al(s, "1d") || [], btc = A.al("BTCUSDT", "1d") || [], son = D.kapali.find(x => x.coin === c && x.neden === "stop");
    // ay. mum işlenirken bugünkü rejim/funding yalnız son mum için doğrudur; geride kalan mumlar etiketsiz sayılır
    const r = isle(D, c, tf, d, (G, i, a) => { a.rj = rej?.durum; if (Date.now() - a.t0 > 9e5) return { var: [], yok: [] }; const gm = gercekMaliyet(sp.get(s), P.der?.[c]); if (gm != null) a.mal = gm; const e = etiketle(G, i, { ...a, t: a.t }, { gun, btc, rs: rs[c], fng, funding: fund[c], spread: sp.get(s), sonStop: son && { t: son.t1, giris: son.giris }, haber: P.haber, hmm: P.hmm?.durum, derinlik: P.der?.[c], oi7: P.oi7?.[c], likUzun: (P.lik?.[c]?.uzun ?? likSon()[c]?.uzun), stabil30: P.stabil?.d30, kilit: P.kilit?.[c], dxy: P.dxy?.yukari, oiZirve: P.oi?.[c], mcap: P.mcap?.[c] }); return { var: e, yok: yok.filter(x => !e.includes(x)) }; });
    try { let vs = null; if (vadeliGerek(KV, c, tf, d)) try { vs = await okxVadeli(s, tf); } catch (e) { const n = (vDene.get(k) || 0) + 1; vDene.set(k, n); if (n < 4) { setTimeout(() => sira.set(k, [s, tf]), 6e4); continue; } console.log("vadeli mum yok, spot fiyatla:", s, tf, e.message); }
      vDene.delete(k); isleV(KV, c, tf, d, kor, vs); } catch (e) { hata++; console.log("vadeli:", s, tf, e.message); }
    ac.push(...r.ac.filter(a => likit.has(a.coin) && Date.now() - a.t0 < 9e5)); cikti += r.ac.length; }
  try { aday(); yarisIsle(D, Date.now()); } catch (e) { hata++; console.log("aday:", e.message); }
  for (const a of ac) { muhurle(P, a); const fp = F.get(a.coin); if (a.giris > 0 && fp > 0 && Math.abs(fp / a.giris - 1) < 0.05) kaymaKaydet(P, { coin: a.coin, sinyalPx: a.giris, dolumPx: fp }); }
  bilBek.push(...ac); const gid = bilBek.filter(a => bildirHazir(a, Date.now(), SZ)); bilBek = bilBek.filter(a => !gid.includes(a));
  for (const a of gid) if (!susar(a) && gonderilir(a, P.bil, Date.now(), BILGI)) { P.bil[a.coin] = Date.now(); await gonder(satir(a, KURULUMLAR[a.kurulum].ad), { url: "#/c/" + a.coin }); }
}
function yaz() {
  const t = Date.now(), K = D.kasa, v = kasaDeger(D, c => F.get(c)); if (!K.egri.length || t - K.egri.at(-1)[0] >= 36e5) { K.egri.push([t, +v.toFixed(2)]); if (K.egri.length > 2000) K.egri = K.egri.filter((_, i) => i % 2 === 0); }
  if (D.yaris) for (const X of [D.yaris.A, D.yaris.B]) if (!X.egri.length || t - X.egri.at(-1)[0] >= 36e5) { X.egri.push([t, +kasaDeger({ kasa: X }, c => F.get(c)).toFixed(2)]); if (X.egri.length > 2000) X.egri = X.egri.filter((_, i) => i % 2 === 0); }
  const Q = KV.kasa, w = degerV(KV, c => vadeliFiyat(KV, c, F.get(c))); if (!Q.egri.length || t - Q.egri.at(-1)[0] >= 36e5) { Q.egri.push([t, +w.toFixed(2)]); if (Q.egri.length > 2000) Q.egri = Q.egri.filter((_, i) => i % 2 === 0); }
  P.kiyas = kiyasEkle(P.kiyas || [], t, v, w, F.get("BTC"), KC.t ? KC.E : null);
  const mut = kasaMutabakat(D, c => F.get(c)); P.mutabakat = !mut.ok ? mut : null;
  const anm = []; for (const { s, coin } of E.slice(0, 30)) { const an = anomaliDenetle(coin, A.al(s, "4h") || []); if (an && (an.fitil || an.hacimCokus)) anm.push(an); } P.anomali = anm.slice(0, 10);
  Object.assign(P, { t, rej, fng, saglik: { akis, hata, seri: A.seri.size, acik: D.acik.length, bas: t0 }, push: { pub: vapid()?.pub || null, abone: aboneler().length, alarm: AL.length } }); writeFileSync(dosya + ".yeni", JSON.stringify(P)); renameSync(dosya + ".yeni", dosya);
}
// mühür satırlarını "muhur" dalına ekle (yalnız Actions'ta MUHUR betiği varsa); başarısızsa satırlar bekler
const muhurIt = () => { const b = P.muhur?.bek; if (!process.env.MUHUR || !b?.length) return null; const L = b.splice(0); return new Promise(r => { const p = execFile("bash", [process.env.MUHUR], (e, o, h) => { if (e) { hata++; b.unshift(...L); console.log("mühür:", String(h).slice(-300)); } r(); }); p.stdin.end(L.join("\n") + "\n"); }); };
const it = () => process.env.IT ? new Promise(r => execFile("bash", [process.env.IT], (e, o, h) => { if (e) { hata++; console.log("itme:", String(h).slice(-300)); } r(); })) : null;
// Defter arşivi (durum dalında arsiv/AAAA-AA.json, kapanış ayına göre) + haftalık panel yedeği (yedek/, son 8 hafta)
function arsivle() { const B = D.arsivBek; if (!B?.length) return; mkdirSync(join(DIR, "arsiv"), { recursive: true }); const G = {}; for (const k of B) (G[new Date(k.t1).toISOString().slice(0, 7)] ??= []).push(k);
  for (const [ay, L] of Object.entries(G)) { const f = join(DIR, "arsiv", ay + ".json"); let o = []; try { o = JSON.parse(readFileSync(f, "utf8")); } catch {} const ids = new Set(o.map(k => k.id + k.t1)); writeFileSync(f, JSON.stringify([...o, ...L.filter(k => !ids.has(k.id + k.t1))])); } D.arsivBek = []; }
function yedekle() { const w = Math.floor((Date.now() + 3 * 864e5) / 6048e5); if (P.yedekW === w || !existsSync(dosya)) return; const Y = join(DIR, "yedek"); mkdirSync(Y, { recursive: true }); copyFileSync(dosya, join(Y, `panel-${w}.json`)); P.yedekW = w; for (const f of readdirSync(Y).sort().slice(0, -8)) unlinkSync(join(Y, f)); }
let sonAlarm = 0;
async function alarmlar() { if (!AL.length || Date.now() - sonAlarm < 6e4) return; sonAlarm = Date.now(); P.alarm ??= {};
  const cal = denetle(AL, P.alarm, a => { const d = a.tf ? A.al(a.c + "USDT", a.tf) : null; return { px: F.get(a.c), G: d?.length > 210 ? hesapla(d) : null }; });
  for (const a of cal) await gonder(alarmMetni(a, F.get(a.c)), { url: "#/c/" + a.c });
  const gun = new Date().toISOString().slice(0, 10), yList = AL.filter(a => a.hedef > 0).map(a => ({ coin: a.c, tip: "alarm", seviye: a.hedef }));
  for (const y of yaklasmaUyari(yList, c => F.get(c))) if (P.yakD?.[y.coin] !== gun) { P.yakD = { ...(P.yakD || {}), [y.coin]: gun }; await gonder(y.metin, { url: "#/c/" + y.coin }); } }
// 24 saatlik değişim (komutlar ve sabah brifingi için, 10 dk'da bir)
let d24 = {}; const gunluk24 = async () => { const o = {}, L = new Set(E.map(x => x.s)); for (const x of await iste("/api/v3/ticker/24hr?type=MINI")) if (L.has(x.symbol) && +x.openPrice > 0) o[tabanOf(x.symbol)] = +x.lastPrice / +x.openPrice - 1; d24 = o; };
// Sabah brifingi (TR 09:00): rejim, gece hareketleri, funding uçları, açık sinyaller, kâğıt kasa
async function ozet() { const g = new Date(Date.now() + 108e5).toISOString().slice(0, 10), s = new Date(Date.now() + 108e5).getUTCHours(); if (s < 9 || P.ozet === g) return; P.ozet = g; const v = kasaDeger(D, c => F.get(c)), y = D.kapali.filter(k => Date.now() - k.t1 < 864e5), yz = d => `${d >= 0 ? "+" : "−"}%${Math.abs(d * 100).toFixed(1)}`;
  const H = Object.entries(d24).sort((a, b) => b[1] - a[1]), Fu = Object.entries(fund).filter(([c]) => likit.has(c)).sort((a, b) => b[1] - a[1]), ac = D.acik.filter(a => a.tf === "4h" || a.tf === "1d").slice(-5).map(a => `${a.coin} ${a.tf}`).join(", ");
  const rk = kasaRiskOzet(D, c => F.get(c), kor).metin, yk = yarinKilitUyari(P.kilit, Date.now());
  await gonder(`☀️ EAGLE EYE: kriptoIQ · sabah brifingi\n${rej?.durum ?? ""}${fng != null ? ` · korku-açgözlülük ${fng}` : ""}${d24.BTC != null ? ` · BTC 24s ${yz(d24.BTC)}` : ""}\nYükselen: ${H.slice(0, 3).map(([c, d]) => `${c} ${yz(d)}`).join(", ")}\nDüşen: ${H.slice(-3).reverse().map(([c, d]) => `${c} ${yz(d)}`).join(", ")}${Fu.length ? `\nFunding uçları: ${Fu.slice(0, 2).map(([c, f]) => `${c} %${(f * 100).toFixed(3)}`).join(", ")} · ${Fu.slice(-2).map(([c, f]) => `${c} %${(f * 100).toFixed(3)}`).join(", ")}` : ""}\nAçık sinyal ${D.acik.length}${ac ? ` (${ac})` : ""} · son 24 saatte kapanan ${y.length} (${y.filter(k => k.net > 0).length} kârlı)\nKâğıt kasa $${v.toFixed(0)} (%${((v / KASA.BAS - 1) * 100).toFixed(1)})${rk ? "\n" + rk : ""}${yk ? "\n" + yk : ""}`); }
// Haftalık özet: pazartesi TR 09:00'dan sonra bir kez
async function haftalik() { const y = new Date(Date.now() + 108e5), g = y.toISOString().slice(0, 10); if (y.getUTCDay() !== 1 || y.getUTCHours() < 9 || P.haftaG === g) return; const h = haftaOzet(P, Date.now()); if (h.sure < 5) return; P.haftaG = g; await gonder(haftaMetni(h)); }
// Telegram komutları: yalnız TG_CHAT sohbetinden gelen mesajlara cevap (20 sn'de bir)
let sonKom = 0;
async function komutlar() { const T = process.env.TG_TOKEN, C = process.env.TG_CHAT; if (!T || !C || Date.now() - sonKom < 2e4) return; sonKom = Date.now();
  const j = await js(`https://api.telegram.org/bot${T}/getUpdates?timeout=0&offset=${(P.tgOff || 0) + 1}`);
  const baglam = () => ({ F, D, P, rej, fng, kasa: kasaDeger(D, k => F.get(k)), KASA_BAS: KASA.BAS, ad: k => KURULUMLAR[k]?.ad || k, alarmlar: AL.map(a => alarmMetni(a)), d24, fund, mum: c => A.al(c + "USDT", "1d") || [] });
  for (const u of j.result || []) { P.tgOff = u.update_id;
    if (u.callback_query && String(u.callback_query.message?.chat?.id) === String(C)) {
      const cq = u.callback_query, m = /^kom:(kasa|otopsi|brifing)$/.exec(cq.data || "");
      await fetch(`https://api.telegram.org/bot${T}/answerCallbackQuery`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ callback_query_id: cq.id }), signal: AbortSignal.timeout(10000) }).catch(() => {});
      if (m) { const c = cevap("/" + m[1], baglam()); if (c) await gonder(c); } continue;
    }
    const m = u.message; if (!m?.text || String(m.chat.id) !== String(C)) continue;
    const c = cevap(m.text, baglam()); if (!c) continue;
    if (/^\/karar\b/i.test(m.text.trim())) { await fetch(`https://api.telegram.org/bot${T}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: C, text: c, reply_markup: kararButonlari() }), signal: AbortSignal.timeout(12000) }).catch(() => {}); }
    else await gonder(c); } }
// Erken uyarı / şok (ℹ️, sinyal değil): BTC 15 dakikada ≤ −%3 → bildirim, 2 saatte en çok bir kez; site panelde P.sok ile şerit gösterir
const btcIz = []; async function sok() { const p = F.get("BTC"); if (!(p > 0)) return; const t = Date.now(); btcIz.push([t, p]); while (btcIz.length && t - btcIz[0][0] > 9e5) btcIz.shift(); if (t - btcIz[0][0] < 6e5) return;
  const d = p / btcIz[0][1] - 1; if (d <= -0.03 && t - (P.sok?.t || 0) > 72e5) { P.sok = { t, d }; await gonder(`⚠️ Piyasa şoku: BTC 15 dakikada ${(d * 100).toFixed(1)}% · yeni alımda temkinli ol (bilgi, sinyal değil)`); } }

const yan = async () => { await dene("korku", async () => { fng = +(await js("https://api.alternative.me/fng/?limit=1")).data[0].value; }); await dene("spread", spreadler); await dene("haber", async () => { const h = await haberler(); if (h.length) P.haber = h; }); await dene("funding", funding); await dene("vadeli fiyat", vadeliler); await dene("funding geçmişi", fonGecmis); await dene("çekirdek", cekirdek); await dene("24s", gunluk24); await dene("derinlik", derinlik); await dene("stabil", stabil); await dene("kilit", kilit); await dene("nakit", nakitGetiri); await dene("likidasyon", likTaze); await dene("açık pozisyon", acikPoz); await dene("dolar", dolar); await dene("piyasa değeri", degerler); };
likAkis(); await yan(); await A.baslat(); console.log(`${sem.length} coin · ${A.seri.size} seri · ${((Date.now() - t0) / 1000) | 0} sn`); if (A.seri.size < sem.length * 2) { console.error("mum verisi gelmedi"); process.exit(1); }
guncelle(); hazir = true; for (const x of [D, KV]) { gunKur(x); surumle(x, SURUM); } ligKur(D, SZ); SN = nobetKur(D, SZ, SN); if (SZ && D.yaris?.v !== PUAN_SR) D.yaris = bosYaris(Date.now()); D.ilkM ??= { ...D.son }; await dene("geniş evren", genis); await dene("ilk gün", ilkGun); const sil = ayikla(D, hisseMi); if (sil) console.log("hisse tokenı kaydı ayıklandı:", sil); await dene("çekirdek", cekirdek); await dene("spot kasa", spotKasa); await dene("veri arşivi", veriArsivi); await dene("arşiv kopyası", arsivKopya); await dene("spot haber", spotHaber); const eskiRej = P.rej?.durum; await bosalt(); if (eskiRej && rej && eskiRej !== rej.durum) await gonder(`Rejim değişti: ${eskiRej} → ${rej.durum}\n${rej.not}`);
yaz(); await it(); let sonIt = Date.now(), sonYan = Date.now();
// main değişince turu temiz bitir → zincir yeni kodla başlar
const yeniKod = () => new Promise(r => process.env.GITHUB_SHA ? execFile("git", ["ls-remote", "origin", "refs/heads/main"], { timeout: 20000 }, (e, o) => r(!e && !!o && !o.startsWith(process.env.GITHUB_SHA))) : r(false));
while (Date.now() - t0 < SURE) {
  await new Promise(r => setTimeout(r, 2000)); await dene("geniş evren", genis); await bosalt(); await alarmlar(); await sok(); await dene("komut", komutlar);
  if (Date.now() - sonYan > 6e5) { sonYan = Date.now(); await yan(); const e = rej?.durum; guncelle(); if (e && e !== rej?.durum) await gonder(`Rejim değişti: ${e} → ${rej.durum}\n${rej.not}`); await ozet(); await haftalik(); await dene("sağlama", saglama); await dene("spot kasa", spotKasa); await dene("veri arşivi", veriArsivi); await dene("arşiv kopyası", arsivKopya); await dene("spot haber", spotHaber);
    if (!P.hbAt || Date.now() - P.hbAt > 216e5) { P.hbAt = Date.now(); const bp = await js("https://gist.githubusercontent.com/mfeyavuz-byte/1ed22561b2f2803380f3dfb99cda53e7/raw/feybot_paper.json?t=" + Date.now()).catch(() => null); const uy = caprazKalpAtisi([{ ad: "bistIQ", ts: bp?.lastRunAt || (bp?.equityLog?.at(-1)?.d ? Date.parse(bp.equityLog.at(-1).d + "T15:00:00Z") : 0), maxSaat: 72 }], Date.now()); if (uy.length) await gonder("💓 Çapraz Kalp Atışı\n" + uy.map(x => x.metin).join("\n")); } }
  if (Date.now() - sonIt > 3e5) { sonIt = Date.now(); arsivle(); yedekle(); await muhurIt(); yaz(); await it(); if (await yeniKod()) { console.log("yeni kod var"); break; } }
}
await bosalt(); await muhurIt(); yaz(); await it(); console.log(`bitti · ${cikti} yeni sinyal · ${hata} hata · akış ${akis}`); A.dur(); process.exit(0);
