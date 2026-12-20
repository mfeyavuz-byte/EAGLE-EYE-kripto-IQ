// 7/24 bot: canlı akış → sinyal defteri, karne, kâğıt kasa, haber, bildirim → DURUM_DIR/panel.json (iş akışı "durum" dalına iter).
// SURE_DK dolunca temiz kapanır, zincir yeni turu başlatır. Aradaki mumlar açılışta REST'ten işlenir (defter.mjs).
import { mkdirSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { execFile } from "node:child_process";
import { join } from "node:path";
import { Akis, enHizli, evren, iste, tabanOf } from "../docs/core/veri.mjs";
import { KURULUMLAR, rejim, rsPuan, rsSirala, hesapla } from "../docs/core/motor.mjs";
import { ETIKET, etiketle } from "../docs/core/etiket.mjs";
import { bos, isle, kasaDeger, KASA } from "../docs/core/defter.mjs";
import { haberler } from "./haber.mjs";
import { gonder, gonderilir, satir } from "./bildir.mjs";
import { vapid, aboneler } from "./push.mjs";
import { alarmOku, denetle, alarmMetni } from "../docs/core/alarm.mjs";
import { createHash } from "node:crypto";
import { muhurle } from "./muhur.mjs";
// Alarmlar: depo değişkeni ALARMLAR (ör. "BTC fiyat< 45000; ETH rsi4h< 30"); durum panel.json'a özet anahtarla yazılır, seviyeler açığa çıkmaz
const AL = alarmOku(process.env.ALARMLAR).map(a => ({ ...a, k: createHash("sha1").update(a.k).digest("hex").slice(0, 10) }));

const DIR = process.env.DURUM_DIR || "durum", SURE = +(process.env.SURE_DK || 330) * 6e4, BILGI = process.env.BILDIRIM_BILGI === "1", t0 = Date.now(), dosya = join(DIR, "panel.json"); mkdirSync(DIR, { recursive: true });
let P; try { P = JSON.parse(readFileSync(dosya, "utf8")); } catch (e) { if (e.code !== "ENOENT") { console.error("durum dosyası okunamadı, üzerine yazılmaz:", e.message); process.exit(1); } P = { defter: bos(Date.now()), haber: [], bil: {} }; }
const D = P.defter, F = new Map(), fund = {}, sp = new Map(); let fng = null, rs = {}, rej = null, hata = 0, akis = "";
const js = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
async function funding() {   // Binance vadeli ABD'den kapalı → OKX yedeği (yalnız okuma)
  try { for (const x of await js("https://fapi.binance.com/fapi/v1/premiumIndex")) fund[x.symbol.replace(/USDT$/, "").replace(/^1000+(?=[A-Z])/, "")] = +x.lastFundingRate; return; } catch {}
  for (const x of E.slice(0, 40)) { try { const j = await js(`https://www.okx.com/api/v5/public/funding-rate?instId=${x.coin}-USDT-SWAP`); if (j.data?.[0]) fund[x.coin] = +j.data[0].fundingRate; } catch {} await new Promise(r => setTimeout(r, 120)); }
}
// açık pozisyon (OKX, yalnız okuma): son değer 30 günün tepesinin %2 yakınında mı · dolar endeksi (Yahoo) · piyasa değeri (CoinGecko)
async function acikPoz() { const o = {}; for (const x of E.slice(0, 50)) { try { const j = await js(`https://www.okx.com/api/v5/rubik/stat/contracts/open-interest-volume?ccy=${x.coin}&period=1D`), v = (j.data || []).slice(0, 30).map(r => +r[1]); if (v.length >= 20) o[x.coin] = v[0] >= 0.98 * Math.max(...v); } catch {} await new Promise(r => setTimeout(r, 450)); } P.oi = o; }
async function dolar() { const j = await js("https://query1.finance.yahoo.com/v8/finance/chart/DX-Y.NYB?range=3mo&interval=1d"), c = j.chart.result[0].indicators.quote[0].close.filter(v => v > 0), n = c.length - 1, m = c.slice(-20).reduce((a, b) => a + b, 0) / 20; P.dxy = { yukari: c[n] > m && c[n] > c[n - 5], son: c[n] }; }
async function degerler() { if (Date.now() - (P.mcapT || 0) < 216e5) return; const m = {}; for (const p of [1, 2]) for (const x of await js(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=250&page=${p}`)) m[x.symbol.toUpperCase()] ??= x.market_cap; P.mcap = m; P.mcapT = Date.now(); }
const spreadler = async () => { for (const x of await iste("/api/v3/ticker/bookTicker")) { const a = +x.askPrice, b = +x.bidPrice; if (a > 0 && b > 0) sp.set(x.symbol, (a - b) / ((a + b) / 2)); } };
const dene = async (ad, f) => { try { await f(); } catch (e) { hata++; console.log("veri:", ad, e.message || e); } };

console.log("sunucu", await enHizli()); const E = await evren({ enCok: 80 }), sem = [...new Set([...E.map(x => x.s), "BTCUSDT", ...D.acik.map(a => a.coin + "USDT"), ...AL.map(a => a.c + "USDT")])];
const A = new Akis({ semboller: sem, gecmisMum: 500, olay: { durum: d => { akis = d; console.log("akış", d); }, hata: (s, tf, e) => { hata++; console.log("mum", s, tf, e.message); }, fiyat: L => { for (const x of L) F.set(tabanOf(x.s), x.c); }, mum: (s, tf, d, k) => { if (k) sira.set(s + tf, [s, tf]); } } });
const sira = new Map(); let hazir = false, cikti = 0;
function guncelle() { const b = A.al("BTCUSDT", "1d")?.filter(m => m.kapali); if (b) rej = rejim(b.map(m => m.c)); const p = {}; for (const { s, coin } of E) { const d = A.al(s, "1d"); if (d?.length > 70) p[coin] = rsPuan(d.map(m => m.c)); } rs = rsSirala(p); }
const yok = Object.keys(ETIKET), likit = new Set(E.map(x => x.coin));
async function bosalt() {
  if (!hazir) return; const ac = [];
  for (const [k, [s, tf]] of sira) { sira.delete(k); const c = tabanOf(s), d = A.al(s, tf); if (!d) continue; const gun = A.al(s, "1d") || [], btc = A.al("BTCUSDT", "1d") || [], son = D.kapali.find(x => x.coin === c && x.neden === "stop");
    // ay. mum işlenirken bugünkü rejim/funding yalnız son mum için doğrudur; geride kalan mumlar etiketsiz sayılır
    const r = isle(D, c, tf, d, (G, i, a) => { if (Date.now() - a.t0 > 9e5) return { var: [], yok: [] }; const e = etiketle(G, i, { ...a, t: a.t }, { gun, btc, rs: rs[c], fng, funding: fund[c], spread: sp.get(s), sonStop: son && { t: son.t1, giris: son.giris }, haber: P.haber, dxy: P.dxy?.yukari, oiZirve: P.oi?.[c], mcap: P.mcap?.[c] }); return { var: e, yok: yok.filter(x => !e.includes(x)) }; });
    ac.push(...r.ac.filter(a => likit.has(a.coin) && Date.now() - a.t0 < 9e5)); cikti += r.ac.length; }
  for (const a of ac) muhurle(P, a);
  for (const a of ac) if (gonderilir(a, P.bil, Date.now(), BILGI)) { P.bil[a.coin] = Date.now(); await gonder(satir(a, KURULUMLAR[a.kurulum].ad), { url: "#/c/" + a.coin }); }
}
function yaz() {
  const t = Date.now(), K = D.kasa, v = kasaDeger(D, c => F.get(c)); if (!K.egri.length || t - K.egri.at(-1)[0] >= 36e5) { K.egri.push([t, +v.toFixed(2)]); if (K.egri.length > 2000) K.egri = K.egri.filter((_, i) => i % 2 === 0); }
  Object.assign(P, { t, rej, fng, saglik: { akis, hata, seri: A.seri.size, acik: D.acik.length, bas: t0 }, push: { pub: vapid()?.pub || null, abone: aboneler().length, alarm: AL.length } }); writeFileSync(dosya + ".yeni", JSON.stringify(P)); renameSync(dosya + ".yeni", dosya);
}
// mühür satırlarını "muhur" dalına ekle (yalnız Actions'ta MUHUR betiği varsa); başarısızsa satırlar bekler
const muhurIt = () => { const b = P.muhur?.bek; if (!process.env.MUHUR || !b?.length) return null; const L = b.splice(0); return new Promise(r => { const p = execFile("bash", [process.env.MUHUR], (e, o, h) => { if (e) { hata++; b.unshift(...L); console.log("mühür:", String(h).slice(-300)); } r(); }); p.stdin.end(L.join("\n") + "\n"); }); };
const it = () => process.env.IT ? new Promise(r => execFile("bash", [process.env.IT], (e, o, h) => { if (e) { hata++; console.log("itme:", String(h).slice(-300)); } r(); })) : null;
let sonAlarm = 0;
async function alarmlar() { if (!AL.length || Date.now() - sonAlarm < 6e4) return; sonAlarm = Date.now(); P.alarm ??= {};
  const cal = denetle(AL, P.alarm, a => { const d = a.tf ? A.al(a.c + "USDT", a.tf) : null; return { px: F.get(a.c), G: d?.length > 210 ? hesapla(d) : null }; });
  for (const a of cal) await gonder(alarmMetni(a, F.get(a.c)), { url: "#/c/" + a.c }); }
async function ozet() { const g = new Date(Date.now() + 108e5).toISOString().slice(0, 10), s = new Date(Date.now() + 108e5).getUTCHours(); if (s < 9 || P.ozet === g) return; P.ozet = g; const v = kasaDeger(D, c => F.get(c)), y = D.kapali.filter(k => Date.now() - k.t1 < 864e5); await gonder(`EAGLE EYE: kriptoIQ · günlük özet\n${rej?.durum ?? ""}${fng != null ? ` · korku-açgözlülük ${fng}` : ""}\nAçık sinyal ${D.acik.length} · son 24 saatte kapanan ${y.length} (${y.filter(k => k.net > 0).length} kârlı)\nKâğıt kasa $${v.toFixed(0)} (%${((v / KASA.BAS - 1) * 100).toFixed(1)})`); }

const yan = async () => { await dene("korku", async () => { fng = +(await js("https://api.alternative.me/fng/?limit=1")).data[0].value; }); await dene("spread", spreadler); await dene("haber", async () => { const h = await haberler(); if (h.length) P.haber = h; }); await dene("funding", funding); await dene("açık pozisyon", acikPoz); await dene("dolar", dolar); await dene("piyasa değeri", degerler); };
await yan(); await A.baslat(); console.log(`${sem.length} coin · ${A.seri.size} seri · ${((Date.now() - t0) / 1000) | 0} sn`); if (A.seri.size < sem.length * 2) { console.error("mum verisi gelmedi"); process.exit(1); }
guncelle(); hazir = true; const eskiRej = P.rej?.durum; await bosalt(); if (eskiRej && rej && eskiRej !== rej.durum) await gonder(`Rejim değişti: ${eskiRej} → ${rej.durum}\n${rej.not}`);
yaz(); await it(); let sonIt = Date.now(), sonYan = Date.now();
// main değişince turu temiz bitir → zincir yeni kodla başlar
const yeniKod = () => new Promise(r => process.env.GITHUB_SHA ? execFile("git", ["ls-remote", "origin", "refs/heads/main"], { timeout: 20000 }, (e, o) => r(!e && !!o && !o.startsWith(process.env.GITHUB_SHA))) : r(false));
while (Date.now() - t0 < SURE) {
  await new Promise(r => setTimeout(r, 2000)); await bosalt(); await alarmlar();
  if (Date.now() - sonYan > 6e5) { sonYan = Date.now(); await yan(); const e = rej?.durum; guncelle(); if (e && e !== rej?.durum) await gonder(`Rejim değişti: ${e} → ${rej.durum}\n${rej.not}`); await ozet(); }
  if (Date.now() - sonIt > 3e5) { sonIt = Date.now(); await muhurIt(); yaz(); await it(); if (await yeniKod()) { console.log("yeni kod var"); break; } }
}
await bosalt(); await muhurIt(); yaz(); await it(); console.log(`bitti · ${cikti} yeni sinyal · ${hata} hata · akış ${akis}`); A.dur(); process.exit(0);
