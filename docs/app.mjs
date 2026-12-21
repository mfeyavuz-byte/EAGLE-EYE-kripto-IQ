// EAGLE EYE: kriptoIQ — arayüz. Fiyat ve sinyal cihazda canlı hesaplanır (core/); defter, kasa, haber bottan gelir (durum dalı).
import { Akis, enHizli, evren, mumlar, spread, tabanOf, evrenMi, iste, KAYNAK } from "./core/veri.mjs";
import { aiSor, coinAlt, coinGrafik, coinIsk, derinYaz } from "./ekran/coin.mjs";
import { fav, home, scan, sinyal } from "./ekran/ana.mjs";
import { pVadeli } from "./ekran/vadeli.mjs";
import { spotElYaz } from "./ekran/cekirdek.mjs";
import { csvIndir, hesapYaz, onKontrolYaz, pHesap, pKasa, pTrade, sayi, tarihS } from "./ekran/portfoy.mjs";
import { SEKTOR, haber, lik1s, mFun, mGenel, mHar, mKiyas, mLik, mSek } from "./ekran/piyasa.mjs";
import { karne } from "./ekran/karne.mjs";
import { ayar, pushAbone } from "./ekran/ayar.mjs";
// Site hata kaydı: bu cihazda yakalanan hatalar (son 20) sağlık ekranında görünür, dışarı gönderilmez
const hataKaydet = m => { try { const L = JSON.parse(localStorage.getItem("kiq.hata") || "[]"); L.unshift({ t: Date.now(), m: String(m).slice(0, 160) }); localStorage.setItem("kiq.hata", JSON.stringify(L.slice(0, 20))); } catch {} };
addEventListener("error", e => hataKaydet(`${e.message} @ ${String(e.filename || "").split("/").pop()}:${e.lineno}`)); addEventListener("unhandledrejection", e => hataKaydet("söz: " + (e.reason?.message || e.reason)));
import { depoAl, depoYaz } from "./depo.mjs";
import { uyanlarK } from "./core/vadeli.mjs";
import { trendYon } from "./core/cekirdek.mjs";
import { OZ_AD } from "./core/suzgec.mjs";
import { PUANLI, uzakMi } from "./core/aday.mjs";
import { derinlik, likTopla, kiyasHesap, csvMetni, trendPlani, bugunAday, gununKarari, tradeUyari, yedekYap, yedekOku } from "./ekran/hesap.mjs";
const altYaz = () => { $("#cAlt").innerHTML = coinAlt(cc); derinYaz(cc); };
// ısı rengi (yüzde değişim → yeşil/kırmızı yoğunluk)
export const isiRenk = d => d == null ? "#9a9a9a" : `rgba(${d >= 0 ? "56,119,68" : "213,77,77"},${Math.min(0.85, 0.15 + Math.abs(d) * 8)})`;
// Ana ekrana ekleme (Android: tarayıcının kurulum istemi saklanır)
export let kurIst = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); kurIst = e; });
import { hesapla, tara, rejim, KURULUMLAR, rsPuan, rsSirala, KANIT, plan } from "./core/motor.mjs";
import { hmmBtc, HMM_AD } from "./core/hmm.mjs";
import { elliott } from "./core/gosterge.mjs";
import { alarmOku, alarmYaz, denetle, alarmMetni, TURLER } from "./core/alarm.mjs";
import { olasilikModeli, tahmin } from "./core/olasilik.mjs";
import { ETIKET, etiketle, dagitimGunu, kaliteNotu, uyumsuz } from "./core/etiket.mjs";
// Kalibrasyon: kapanan sinyallerin kalite notuna göre kazanma oranı; bir notta ≥ 30 sonuç varsa kartta "isabet" gösterilir
let OLM = null, olA = ""; export const olasilik = () => { const L = S.bot?.defter?.kapali || [], a = L.length + "|" + (L[0]?.id || ""); if (olA !== a) { olA = a; OLM = olasilikModeli(L); } return OLM || { n: 0, hazir: false }; };
let KAL = { n: -1 }; export const kalib = () => { const L = S.bot?.defter?.kapali || []; if (KAL.n === L.length) return KAL; KAL = { n: L.length }; for (const k of L) { const x = (KAL[kaliteNotu(k.et)] ??= { n: 0, kaz: 0, net: 0 }); x.n++; if (k.net > 0) x.kaz++; x.net += k.net; } return KAL; };
import { kelly, kasaDeger, KASA, OTOPSI } from "./core/defter.mjs";
// Aşınma (sıfır toplam 7): kurulumun son yarısı ilk yarısının yarısından kötüyse ağırlık ½
export const asinma = (L) => { if (L.length < 20) return null; const h = L.length >> 1, o = a => a.reduce((s, k) => s + k.net, 0) / a.length, yeni = o(L.slice(0, h)), eski = o(L.slice(h)); return eski > 0 && yeni < eski / 2; };
import { Grafik, Cizgi } from "./grafik.mjs";
// Çizgi grafiği aralıkları (ABD/BIST ile aynı): [ad, Binance mum aralığı, mum sayısı]
export const ARALIK = [["1G", "5m", 288], ["1H", "1h", 168], ["1A", "1h", 744], ["3A", "4h", 552], ["6A", "1d", 183], ["1Y", "1d", 366], ["5Y", "1w", 261], ["Tümü", "1w", 1000]], CZ = new Map();
const yeniGrafik = () => (S.cmod === "cizgi" ? new Cizgi($("#gr"), fp) : new Grafik($("#gr"), fp));

const DURUM = "https://raw.githubusercontent.com/mfeyavuz-byte/EAGLE-EYE-kripto-IQ/durum/panel.json";
export const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], TFL = ["1d", "4h", "1h", "15m"], TFAD = { "15m": "15 DK", "1h": "1 SA", "4h": "4 SA", "1d": "GÜNLÜK", "1w": "HAFTALIK" };
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const oku = (k, v) => { try { return JSON.parse(localStorage.getItem("kiq." + k)) ?? v; } catch { return v; } }, yaz = (k, v) => { try { localStorage.setItem("kiq." + k, JSON.stringify(v)); } catch {} };
const bas = p => (p >= 1000 ? 2 : p >= 100 ? 2 : p >= 1 ? 3 : Math.min(10, 3 - Math.floor(Math.log10(p))));
export const fp = p => (p > 0 ? p.toLocaleString("tr-TR", { minimumFractionDigits: Math.min(2, bas(p)), maximumFractionDigits: bas(p) }) : "—");
export const yz = (v, n = 2) => (v == null || !isFinite(v) ? "—" : `${v >= 0 ? "+" : "−"}%${Math.abs(v * 100).toLocaleString("tr-TR", { minimumFractionDigits: n, maximumFractionDigits: n })}`), rk = v => (v > 0 ? "C" : v < 0 ? "P" : ""), ry = (v, n) => `<span class="${rk(v)}">${yz(v, n)}</span>`;
export const kisa = v => (v >= 1e12 ? (v / 1e12).toFixed(2) + " Tn$" : v >= 1e9 ? (v / 1e9).toFixed(1) + " Mr$" : v >= 1e6 ? (v / 1e6).toFixed(0) + " Mn$" : Math.round(v || 0) + " $").replace(".", ","), usd = v => (v < 0 ? "−" : "") + "$" + Math.abs(v).toLocaleString("tr-TR", { maximumFractionDigits: 0 });
export const once = t => { const d = (Date.now() - t) / 6e4; return d < 1 ? "şimdi" : d < 60 ? `${d | 0} dk önce` : d < 1440 ? `${(d / 60) | 0} sa önce` : `${(d / 1440) | 0} gün önce`; };
export const stat = (k, v) => `<div class="stat"><div class="k">${k}</div><div class="v tn">${v}</div></div>`, bosKart = t => `<div class="card"><div class="empty">${t}</div></div>`;

export const S = { F: new Map(), E: [], CG: oku("cg", { t: 0, m: {} }), GS: new Map(), SIG: new Map(), rs: {}, fng: null, fund: {}, glob: null, bot: null, olcum: null, rej: null, fav: new Set(oku("fav", ["BTC", "ETH", "SOL"])), trade: oku("trade", []), ayar: oku("ayar", { bildirim: false }), akis: "yükleniyor", yuk: 0, A: null, sort: "h", chip: "", stf: "", g: null, ctf: oku("ctf", "4h"), kat: oku("kat", {}), ciz: oku("ciz", {}), trend: oku("trend", {}), cizMod: false, kiy: oku("kiyas", ["BTC", "ETH", "SOL"]), kiyR: oku("kiyasR", "3A"), gunluk: oku("gunluk", []), cmod: oku("cmod", "cizgi"), crg: oku("crg", "1G"), not: oku("not", []) };
export const px = c => S.F.get(c + "USDT")?.c, deg = c => { const x = S.F.get(c + "USDT"); return x?.o ? x.c / x.o - 1 : null; };
export const logo = (c, cls = "") => { const u = S.CG.m[c]?.i || `https://assets.coincap.io/assets/icons/${c.toLowerCase()}@2x.png`; return `<span class="lgw ${cls}" data-l="${esc(c.slice(0, 2))}"><img src="${esc(u)}" alt="" loading="lazy"></span>`; };
document.addEventListener("error", e => { if (e.target.tagName === "IMG" && e.target.closest(".lgw")) e.target.remove(); }, true);
export const fiy = c => `<span class="tn" data-p="${c}">${fp(px(c))}</span>`, dgs = c => `<span class="tn ${rk(deg(c))}" data-d="${c}">${yz(deg(c))}</span>`;
export const satir = (c, alt = "", sag = "") => `<a class="hrow" href="#/c/${c}"><span class="hl">${logo(c)}<span class="hn"><span class="l1"><b>${c}</b><span class="nm">${esc(S.CG.m[c]?.n || "")}</span></span><span class="l2" style="display:block">${alt}</span></span></span><span style="text-align:right"><b>${fiy(c)}</b><br><small>${sag || dgs(c)}</small></span></a>`;

/* ——— sinyal kartı ——— */
export const ANA_TF = ["1d", "4h"], anaTf = x => ANA_TF.includes(x.tf);   // ana liste; 1 saat ve 15 dakika "Ölçüm" bölümünde
export const tumSinyal = () => [...S.SIG.values()].flat(), agir = { "1d": 4, "4h": 3, "1h": 2, "15m": 1 };
export const puan = x => (x.kanit ? 100 : 0) + (x.kesin ? 20 : 0) + agir[x.tf] * 6 + (S.rs[x.coin] || 50) / 10 - Math.abs(x.sapma) * 5 - x.yas * 2 + (a => (!a || !PUANLI.includes(a.tf) ? 0 : uzakMi(a) ? -50 : (a.pyz - 50) / 5))(x.kesin ? adayOf(x) : null);
// Botun süzgeç puanı (Aday Ligi): aynı sinyal botun defterinde varsa
export const adayOf = x => { const a = S.bot?.defter?.acik?.find(a => a.coin === x.coin && a.tf === x.tf && a.kurulum === x.kurulum && a.t === x.t); return a?.sec == null ? null : a; };
const ozAd = L => (L || []).map(k => OZ_AD[k]).filter(Boolean).join(", "), adayEt = x => { const a = x.kesin && PUANLI.includes(x.tf) ? adayOf(x) : null, u = uzakMi(a); return a ? `<span class="tg ${u ? "r" : a.sec ? "" : "b"}" title="${esc(`Süzgeç puanı: bu sinyal geçmiş sinyallerin %${a.pyz} kadarından yüksek. Yükselten: ${ozAd(a.arti) || "yok"} · düşüren: ${ozAd(a.eksi) || "yok"}. Bilgi, kanıtlanmadı.`)}">${u ? "Uzak dur · " : ""}Puan ${a.pyz}${a.sec ? " · aday" : ""}</span>` : ""; };
export function sinKart(x) {
  const e = x.et || [], kacti = x.sapma > 1.5, boz = x.sapma < -1.5;
  return `<div class="sc"><a href="#/c/${x.coin}"><div class="hz"><span class="hl" style="color:inherit">${logo(x.coin)}<span><b>${x.coin}</b> <span class="tg b">${TFAD[x.tf]}</span><br><small class="kv">${KURULUMLAR[x.kurulum].ad} · ${x.kesin ? once(x.t + { "15m": 9e5, "1h": 36e5, "4h": 144e5, "1d": 864e5 }[x.tf]) : "mum henüz kapanmadı"}</small></span></span><span style="text-align:right;color:inherit"><b class="tn">${fiy(x.coin)}</b><br>${dgs(x.coin)}</span></div>
<div class="lv"><div><small>Giriş</small><b>${fp(x.giris)}</b></div><div><small>Stop · ${yz(x.stop / x.giris - 1, 1)}</small><b class="P">${fp(x.stop)}</b></div><div><small>Hedef · ${yz(x.hedef / x.giris - 1, 1)}</small><b class="C">${fp(x.hedef)}</b></div></div>
<div>${x.kanit ? '<span class="tg">✅ Ölçümü geçti</span>' : '<span class="tg b">ℹ️ Bilgi · kanıtlanmadı</span>'}${x.kesin ? "" : '<span class="tg w">⏳ Oluşuyor</span>'}${adayEt(x)}${kacti ? '<span class="tg w">Giriş kaçtı</span>' : boz ? '<span class="tg r">Bozuluyor</span>' : ""}${(() => { const N = kaliteNotu(e), b = kalib()[N]; return `<span class="tg ${N === "A" ? "" : N === "C" ? "r" : "b"}" title="Kalite notu: olumlu − olumsuz etiket (A ≥ 2, C < 0)">Not ${N}${b?.n >= 30 ? ` · isabet %${Math.round(100 * b.kaz / b.n)}` : ""}</span>`; })()}${(() => { const o = olasilik(); return o.hazir ? `<span class="tg b" title="Canlı karneden öğrenen tahmin; garanti değildir">Olasılık %${Math.round(100 * tahmin(o.M, { ...x, et: e, rj: S.rej?.durum }))}</span>` : ""; })()}${e.map(k => `<span class="tg ${ETIKET[k][1] > 0 ? "" : "w"}" title="${esc(ETIKET[k][2])}">${ETIKET[k][0]}</span>`).join("")}</div></a></div>`;
}

/* ——— ekranlar ——— */
export const kiv = (a, renk) => { if (!a?.length) return ""; const h = Math.max(...a), l = Math.min(...a), k = h - l || 1; return `<svg class="ixsp" viewBox="0 0 100 30" preserveAspectRatio="none"><polyline fill="none" stroke="${renk}" stroke-width="1.6" vector-effect="non-scaling-stroke" points="${a.map((v, i) => `${(100 * i / (a.length - 1)).toFixed(1)},${(28 - 26 * (v - l) / k).toFixed(1)}`).join(" ")}"/></svg>`; };
const genislik = () => { let u = 0, n = 0, a = 0, b = 0; for (const { coin } of S.E) { const d = deg(coin); if (d != null) { n++; if (d > 0) u++; } const G = S.GS.get(coin + "1d")?.G, i = G?.c.length - 1; if (G?.ema200[i] != null) { b++; if (G.c[i] > G.ema200[i]) a++; } } return { u, n, a, b }; };
// Kapanmış son mumun yeri
export const sonK = (c, tf) => { const d = S.A?.al(c + "USDT", tf), G = S.GS.get(c + tf)?.G; return d?.length && G ? [G, Math.min(G.c.length, d.length) - (d.at(-1).kapali ? 1 : 2)] : [null, -1]; };
export function pozUyari(t) { const [G, i] = sonK(t.c, "4h"), [D, j] = sonK(t.c, "1d"); let k4 = false; if (G) for (let n = Math.max(0, i - 5); n <= i; n++) if (uyanlarK(G, n).includes("TREND_K")) k4 = true; return tradeUyari({ px: px(t.c), s: t.s, atr: G?.atr[i], gun: D?.st.yon[j], kisa4: k4 }); }
const bugunNot = D => { const n = bugunAday(D, Date.now()); return n == null ? "" : `<p style="margin:8px 0 0">${n ? `Bugün yüksek puanlı <b>${n}</b> sinyal var. <a class="sym-l" href="#/sinyal">Sinyallere bak ›</a>` : "Bugün yüksek puanlı sinyal yok. <b>Beklemek de bir karar.</b>"}</p>`; };
// BTC ve ETH planı: 7. turun günlük Supertrend kuralı; ana sayfada iki satır
export function planKart() {
  const R = ["BTC", "ETH"].map(c => { const [G, i] = sonK(c, "1d"), p = G ? trendPlani(G, i, px(c)) : null; return p ? `<a class="hrow" href="#/c/${c}" style="color:inherit;text-decoration:none"><span><b>${c}</b> <b class="${p.yon > 0 ? "C" : "P"}">${p.yon > 0 ? "Trend yukarı" : "Trend aşağı"}</b><br><small class="kv">${p.gun} gündür · kural: ${p.yon > 0 ? "elde tut" : "nakitte bekle"}</small></span><span style="text-align:right;white-space:nowrap"><b class="tn">${fp(p.donus)}</b><br><small class="kv">${p.yon > 0 ? "altında" : "üstünde"} döner · ${yz(p.uzak, 1)}</small></span></a>` : ""; }).join("");
  return R ? `<h2>BTC ve ETH Planı</h2><div class="card">${R}<p class="kv" style="margin-bottom:0">ℹ️ Günlük Supertrend, günlük kapanışa bakar. Ölçümde en büyük düşüşü %68'den %42'ye indirdi; getiri üstünlüğü kanıtlanmadı.</p></div>` : "";
}
export function kararKart() {
  const y = c => { const m = S.A?.al(c + "USDT", "1d")?.filter(x => x.kapali); return m ? trendYon(m.map(x => x.c)) : null; }, k = gununKarari({ rejim: S.rej?.durum, btc: y("BTC"), eth: y("ETH"), fng: S.fng?.v }), yas = S.bot ? Date.now() - S.bot.t : null, P = S.trade.map(t => [t.c, pozUyari(t)]).filter(x => x[1].length);
  return `${yas > 20 * 6e4 ? `<div class="banner" style="background:#fdf0d8;border-color:#eed6a4">⚠️ Bot ${once(S.bot.t)} sustu. Canlı fiyat ve grafik çalışır; karne ve kasalar bot dönünce güncellenir.</div>` : ""}${k ? `<div class="card" style="margin-top:8px"><small class="kv">Günün Kararı</small><div style="font-size:18px;font-weight:800;margin:2px 0" class="${k.ton === "dn" ? "P" : k.ton === "up" ? "C" : ""}">${k.baslik}</div><span class="kv">${k.neden}</span>${bugunNot(S.bot?.defter)}${KANIT.size ? "" : `<p class="kv" style="margin-bottom:0">ℹ️ Ölçümü geçen alım kuralı henüz yok.</p>`}</div>` : ""}${P.length ? `<a class="card" href="#/port/pTrade" style="display:block;color:inherit;text-decoration:none">⚠️ <b>Elimdekiler:</b> ${P.map(([c, u]) => `${esc(c)} (${u.join(", ").toLocaleLowerCase("tr-TR")})`).join(" · ")}</a>` : ""}`;
}
const YEDEK = () => ({ trade: S.trade, gunluk: S.gunluk, fav: [...S.fav], kiyas: S.kiy, hesap: oku("hesap", null), spot: oku("spotEl", null) });
function yedekIndir() { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([yedekYap(YEDEK())], { type: "application/json" })); a.download = `kriptoIQ-yedek-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function yedekYukle(dosya) {
  const y = dosya && dosya.size < 5e6 ? yedekOku(await dosya.text()) : null; if (!y) return alert("Bu dosya kriptoIQ yedeği değil ya da bozuk. Hiçbir şey değişmedi.");
  if (!confirm(`Yedekte ${y.trade.length} pozisyon ve ${y.gunluk.length} günlük kaydı var. Bu cihazdaki ${S.trade.length} pozisyon ve ${S.gunluk.length} kaydın yerine geçsin mi?`)) return;
  S.trade = y.trade; S.gunluk = y.gunluk; S.fav = new Set(y.fav); S.kiy = y.kiyas; yaz("trade", S.trade); yaz("gunluk", S.gunluk); yaz("fav", y.fav); yaz("kiyas", y.kiyas); if (y.hesap.k) yaz("hesap", y.hesap); if (y.spot) yaz("spotEl", y.spot); ciz(true);
}
export function rejKart() {
  const r = S.rej; if (!r) return ""; if (!S.hmm || Date.now() - S.hmm.t > 6e5) { const b = S.A?.al("BTCUSDT", "1d")?.filter(m => m.kapali); const h = b?.length > 300 ? hmmBtc(b.map(m => m.c)) : null; if (h) S.hmm = { ...h, t: Date.now() }; } const g = genislik(), bg = S.GS.get("BTC1d")?.G, bi = bg ? bg.c.length - 1 : -1, pay = bi < 200 ? null : [20, 65, 150, 200].filter(n => bg.c[bi] > bg.c.slice(bi - n + 1, bi + 1).reduce((a, b) => a + b, 0) / n).length, f = S.fng, dg = S.A?.al("BTCUSDT", "1d"), dag = dg ? dagitimGunu(dg.filter(m => m.kapali)) : null;
  return `<div class="card"><div class="hz"><b>Piyasa Rejimi</b><span class="mk ${r.durum === "RİSK AÇIK" ? "on" : r.durum === "RİSK KAPALI" ? "off" : "ext"}" style="font-weight:700;border-radius:99px;padding:2px 9px;color:inherit">${r.durum}</span></div><span class="why">${r.not}${dag >= 5 ? ` · son 25 günde ${dag} dağıtım günü` : ""}</span>${f ? `<div class="gauge"><i style="left:${f.v}%"></i></div><div class="kv" style="display:flex;justify-content:space-between"><span>Korku-Açgözlülük <b class="tn">${f.v}</b></span><span>${f.v <= 25 ? "Aşırı korku" : f.v < 45 ? "Korku" : f.v <= 55 ? "Nötr" : f.v < 75 ? "Açgözlülük" : "Aşırı hırs"}</span></div>` : ""}${S.hmm ? `<div class="kv" style="margin-top:6px" title="3 durumlu gizli Markov modeli, BTC günlük getirileri; ölçülmedi">ℹ️ HMM rejimi: <b>${HMM_AD[S.hmm.durum]}</b> (ayı %${Math.round(S.hmm.olas[0] * 100)} · yatay %${Math.round(S.hmm.olas[1] * 100)} · boğa %${Math.round(S.hmm.olas[2] * 100)})</div>` : ""}${pay != null ? `<div class="kv" style="margin-top:6px" title="2. tur ölçümü: düşüşü yarıya indirdi, istatistikle kanıtlanmadı">ℹ️ BTC trend payı: <b>%${pay * 25}</b> (dört ortalamadan ${pay} tanesinin üstünde)</div>` : ""}</div>
<div class="stats">${stat("Yükselen coin", g.n ? `%${Math.round(100 * g.u / g.n)}` : "—")}${stat("EMA 200 üstü", g.b ? `%${Math.round(100 * g.a / g.b)}` : "—")}${stat("BTC payı", S.glob ? `%${S.glob.btc.toFixed(1).replace(".", ",")}` : "—")}</div>`;
}
export const kes = () => tumSinyal().sort((a, b) => puan(b) - puan(a));

/* ——— coin sayfası ——— */
export let cc = null, csp = null;
// Site içi alarm denetimi (5 sn): koşul yanlıştan doğruya dönünce bir kez çalar; rsi alarmı için gereken mumlar yoksa indirilir
const ALD = oku("alarmD", {}), alarmYuk = new Map();
function alarmDenetle() { const L = alarmOku(oku("alarm", "")); if (!L.length) return;
  for (const a of L) if (a.tf && !S.GS.get(a.c + a.tf) && Date.now() - (alarmYuk.get(a.c + a.tf) || 0) > 3e5) { alarmYuk.set(a.c + a.tf, Date.now()); mumlar(a.c + "USDT", a.tf, 500).then(m => m.length && S.GS.set(a.c + a.tf, { G: hesapla(m), t: Date.now() })).catch(() => {}); }
  const cal = denetle(L, ALD, a => ({ px: S.F.get(a.c + "USDT")?.c, G: a.tf ? S.GS.get(a.c + a.tf)?.G : null })); yaz("alarmD", ALD);
  for (const a of cal) { const m = alarmMetni(a, S.F.get(a.c + "USDT")?.c); S.not.unshift({ c: a.c, m, t: Date.now(), y: 1 }); S.not.length = Math.min(S.not.length, 60); yaz("not", S.not); rozet(); if (globalThis.Notification?.permission === "granted") navigator.serviceWorker?.ready.then(r => r.showNotification("EAGLE EYE: kriptoIQ", { body: m, icon: "icon-192.png", tag: "alarm-" + a.k, data: "#/c/" + a.c })); } }
const EKRAN = { home, scan, fav, pKasa, pVadeli, pTrade, pHesap, mGenel, mHar, mFun, mSek, mLik, mKiyas, mHaber: () => haber() }, TEK = { sinyal, karne, ayar };
const rota = () => location.hash.replace(/^#\/?/, "").split("/");
function aktif() { const [a, b] = rota(); if (a === "c" && /^[A-Z0-9]{1,15}$/.test(b || "")) return ["coin", b]; return [["ana", "sinyal", "port", "piyasa", "karne", "ayar"].includes(a) ? a : "ana", b]; }
export function ciz(yeni = false) {
  const [s, alt] = aktif(); $$("section").forEach(x => x.classList.toggle("on", x.id === s)); $$("nav button").forEach(x => x.classList.toggle("on", x.dataset.s === s));
  const od = document.activeElement; if (!yeni && od && od !== document.body && /INPUT|SELECT|TEXTAREA/.test(od.tagName) && od.closest("main")) return;   // yazarken ekranı silme
  if (s !== "coin" && cc) { cc = null; S.g?.sil(); S.g = null; $("#coin").innerHTML = ""; }
  if (s === "coin") {
    if (cc !== alt) { S.g?.sil(); cc = alt; $("#coin").innerHTML = coinIsk(alt); S.g = yeniGrafik(); if (!S.E.some(e => e.coin === alt)) for (const t of TFL) mumlar(alt + "USDT", t, 500).then(d => { if (d.length > 2) { const G = hesapla(d); S.GS.set(alt + t, { G, t: Date.now() }); S.SIG.set(alt + t, etiketli(alt, t, d, G)); } if (cc === alt) ciz(); }, () => {}); spread(alt + "USDT").then(v => { csp = { c: alt, v }; }, () => {}); }
    $("#cAlt").innerHTML = coinAlt(alt); derinYaz(alt); coinGrafik(); return;
  }
  if (TEK[s]) { const el = $("#" + s), ac = $$(`#${s} details`).map(d => d.open); el.innerHTML = TEK[s](); if (!yeni) $$(`#${s} details`).forEach((d, i) => { if (ac[i] != null) d.open = ac[i]; }); return; }
  const ad = alt && EKRAN[alt] && $("#" + s + " #" + alt) ? alt : $(`#${s} .seg button`).dataset.v; $$(`#${s} > .seg button`).forEach(b => b.classList.toggle("on", b.dataset.v === ad)); $$(`#${s} > .sv`).forEach(v => v.classList.toggle("on", v.id === ad));
  if (!yeni && document.activeElement?.closest?.("#sForm")) return;
  if (!yeni && (ad === "pHesap" || (ad === "pTrade" && $("#tForm input[name=c]")?.value))) return;
  const ix = $(`#${ad} .ixs`)?.scrollLeft, ch = $(`#${ad} .chips`)?.scrollLeft; $("#" + ad).innerHTML = EKRAN[ad](); if (ix) $(`#${ad} .ixs`).scrollLeft = ix; if (ch) $(`#${ad} .chips`).scrollLeft = ch; if (ad === "pHesap") hesapYaz();
}
function canliYaz(L) { const M = new Map(L.map(x => [tabanOf(x.s), x])); for (const el of $$("[data-p]")) { const x = M.get(el.dataset.p); if (!x) continue; const t = fp(x.c); if (el.textContent !== t) { el.textContent = t; } } for (const el of $$("[data-d]")) { const x = M.get(el.dataset.d); if (!x) continue; const d = x.c / x.o - 1; el.textContent = yz(d); el.classList.toggle("C", d > 0); el.classList.toggle("P", d < 0); } }
function ust() { const st = $("#st"), b = S.akis === "bağlı"; st.className = "pill " + (b ? "ok" : S.akis === "kopuk" ? "err" : ""); st.textContent = b ? "● canlı" : S.akis === "kopuk" ? "bağlanıyor…" : S.akis; $("#sess").innerHTML = `<span class="mk on">7/24 AÇIK</span><b class="nyt">${new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</b><span class="sd">${S.rej ? S.rej.durum : ""}${S.fng ? ` · Korku ${S.fng.v}` : ""}</span><span class="tr">Günlük kapanış ${(() => { const k = 864e5 - (Date.now() % 864e5); return `${(k / 36e5) | 0} sa ${((k % 36e5) / 6e4) | 0} dk`; })()}</span>`; }
function serit() { const h = S.E.slice(0, 25).map(({ coin: c }) => `<a class="ti" href="#/c/${c}" style="text-decoration:none"><b>${c}</b><i data-p="${c}">${fp(px(c))}</i><u data-d="${c}" class="${rk(deg(c))}">${yz(deg(c))}</u></a>`).join(""); const t = $("#tapeIn"); t.style.setProperty("--dur", "140s"); t.innerHTML = h + h; }

/* ——— canlı hesap kuyruğu: kapanan mum hemen, oluşan mum en çok 20 sn'de bir ——— */
const kuyruk = new Map();
function etiketli(c, tf, d, G) { const gun = S.A?.al(c + "USDT", "1d") || [], btc = S.A?.al("BTCUSDT", "1d") || [], son = S.bot?.defter?.kapali.find(k => k.coin === c && k.neden === "stop"); return tara(c, tf, d, 6, G).map(x => ({ ...x, et: etiketle(G, x.i, x, { gun, btc, rs: S.rs[c], fng: S.fng?.v, funding: S.fund[c], sonStop: son && { t: son.t1, giris: son.giris }, haber: S.bot?.haber, hmm: S.hmm?.durum, dxy: S.bot?.dxy?.yukari, oiZirve: S.bot?.oi?.[c], mcap: S.CG.m[c]?.mc ?? S.bot?.mcap?.[c], derinlik: S.bot?.der?.[c], oi7: S.bot?.oi7?.[c], likUzun: lik1s()[c]?.uzun ?? S.bot?.lik?.[c]?.uzun, stabil30: S.bot?.stabil?.d30, kilit: S.bot?.kilit?.[c] }) })); }
function islet() { const t0 = performance.now(); for (const [k, [s, tf]] of kuyruk) { kuyruk.delete(k); const d = S.A.al(s, tf), c = tabanOf(s); if (!d?.length) continue; const G = hesapla(d), eski = S.SIG.get(k) || []; S.GS.set(k, { G, t: Date.now() }); const y = etiketli(c, tf, d, G); S.SIG.set(k, y); if (S.yuk >= 1) bildir(y.filter(x => x.kesin && x.yas === 0 && !eski.some(e => e.id === x.id && e.kesin))); if (performance.now() - t0 > 24) break; } }
function bildir(L) { const gece = new Date(Date.now() + 108e5).getUTCHours() < 8; for (const x of L) { if (!(x.tf === "4h" || x.tf === "1d") || !(S.fav.has(x.coin) || x.kanit)) continue; if (S.not.some(n => n.c === x.coin && Date.now() - n.t < 216e5)) continue; const m = `${x.coin} · ${KURULUMLAR[x.kurulum].ad} (${TFAD[x.tf]})${x.kanit ? "" : " ℹ️"} · giriş ${fp(x.giris)} · stop ${fp(x.stop)} · hedef ${fp(x.hedef)}`; S.not.unshift({ c: x.coin, m, t: Date.now(), y: 1 }); S.not.length = Math.min(S.not.length, 60); yaz("not", S.not); rozet(); if (S.ayar.bildirim && (!gece || x.kanit) && globalThis.Notification?.permission === "granted") navigator.serviceWorker?.ready.then(r => r.showNotification("EAGLE EYE: kriptoIQ", { body: m, icon: "icon-192.png", tag: x.id, data: "#/c/" + x.coin })); } }
const rozet = () => { const n = S.not.filter(x => x.y).length, b = $("#nBadge"); b.style.display = n ? "" : "none"; b.textContent = n; };
function rsGuncel() { const p = {}; for (const { s, coin } of S.E) { const d = S.A?.al(s, "1d"); if (d?.length > 70) p[coin] = rsPuan(d.map(m => m.c)); } S.rs = rsSirala(p); const b = S.A?.al("BTCUSDT", "1d"); if (b) S.rej = rejim(b.filter(m => m.kapali).map(m => m.c)); }

/* ——— yan veriler ——— */
const al = async (u, ms = 12000) => { const r = await fetch(u, { signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error(r.status); return r.json(); };
const yan = {
  fng: () => al("https://api.alternative.me/fng/?limit=1").then(j => { S.fng = { v: +j.data[0].value }; }),
  glob: () => al("https://api.coingecko.com/api/v3/global").then(({ data: d }) => { S.glob = { mc: d.total_market_cap.usd, btc: d.market_cap_percentage.btc, d: d.market_cap_change_percentage_24h_usd }; }),
  fund: () => al("https://fapi.binance.com/fapi/v1/premiumIndex").then(L => { const o = {}; for (const x of L) if (/USDT$/.test(x.symbol)) o[x.symbol.replace(/USDT$/, "").replace(/^1000+(?=[A-Z])/, "")] = +x.lastFundingRate; S.fund = o; }),
  bot: () => al(DURUM + "?t=" + Math.floor(Date.now() / 6e4)).then(j => { S.bot = j; }, () => { S.bot ||= false; }),
  cg: async () => { if (Date.now() - S.CG.t < 432e5) return; const m = {}; for (const p of [1, 2]) for (const x of await al(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=250&page=${p}`)) m[x.symbol.toUpperCase()] ??= { n: x.name, i: x.image, r: x.market_cap_rank, mc: x.market_cap }; S.CG = { t: Date.now(), m }; yaz("cg", S.CG); },
  olcum: () => S.olcum ? null : al("veri/olcum.json").then(j => { S.olcum = j; }),
  sek: () => S.sek && Date.now() - S.sek.t < 36e5 ? null : al("https://api.coingecko.com/api/v3/coins/categories").then(L => { S.sek = { t: Date.now(), L: L.filter(x => SEKTOR[x.id] && x.market_cap > 0).map(x => ({ ad: SEKTOR[x.id], mc: x.market_cap, d: (x.market_cap_change_24h || 0) / 100 })) }; }),
};
export const yanlar = async (...k) => { await Promise.allSettled(k.map(x => yan[x]())); ciz(); };

/* ——— olaylar ——— */
addEventListener("hashchange", () => { ciz(true); scrollTo(0, 0); if (aktif()[0] === "ayar") { S.not.forEach(n => { n.y = 0; }); yaz("not", S.not); rozet(); } });
document.addEventListener("click", async e => {
  const t = e.target.closest("button, [data-chip]"); if (!t) { if (!e.target.closest(".gs")) $("#gdrop").style.display = "none"; return; } const d = t.dataset;
  if (d.s) location.hash = "#/" + d.s; else if (d.v) location.hash = `#/${t.closest(".seg").dataset.g}/${d.v}`; else if (t.id === "nBtn") location.hash = "#/ayar"; else if (t.id === "geri") history.length > 1 ? history.back() : (location.hash = "#/ana");
  else if (d.chip) { S.chip = S.chip === d.chip ? "" : d.chip; ciz(true); } else if (d.yedek === "al") yedekIndir(); else if (d.yedek === "yukle") $("#yedekF")?.click(); else if (d.kas != null) { S.kas = d.kas; ciz(true); } else if (d.stf != null) { S.stf = d.stf; ciz(true); } else if (d.kat) { S.kat[d.kat] = !S.kat[d.kat]; yaz("kat", S.kat); t.classList.toggle("on", S.kat[d.kat]); coinGrafik(); } else if (d.cmod) { if (S.cmod !== d.cmod) { S.cmod = d.cmod; yaz("cmod", S.cmod); S.g?.sil(); $("#coin").innerHTML = coinIsk(cc); S.g = yeniGrafik(); altYaz(); coinGrafik(); } } else if (d.crg) { S.crg = d.crg; yaz("crg", S.crg); $$("[data-crg]").forEach(b => b.classList.toggle("on", b.dataset.crg === S.crg)); coinGrafik(); } else if (d.ctf) { S.ctf = d.ctf; yaz("ctf", S.ctf); $$("[data-ctf]").forEach(b => b.classList.toggle("on", b.dataset.ctf === S.ctf)); if (S.g) S.g.sag = 0; coinGrafik(); }
  else if (t.id === "yildiz") { S.fav.has(cc) ? S.fav.delete(cc) : S.fav.add(cc); yaz("fav", [...S.fav]); t.textContent = S.fav.has(cc) ? "★" : "☆"; } else if (d.tkap) { const t = S.trade[+d.tkap], p = t && px(t.c); if (p && confirm(`${t.c} şimdiki fiyattan (${fp(p)}) kapatılıp günlüğe yazılsın mı?`)) { S.trade.splice(+d.tkap, 1); S.gunluk.unshift({ ...t, x: p, t1: Date.now(), k: p / t.g - 1, r: t.s && t.g > t.s ? (p - t.g) / (t.g - t.s) : null }); yaz("gunluk", S.gunluk.slice(0, 500)); yaz("trade", S.trade); ciz(true); } } else if (d.gsil) { S.gunluk.splice(+d.gsil, 1); yaz("gunluk", S.gunluk); ciz(true); } else if (d.csv === "gunluk") csvIndir("kriptoiq-gunluk.csv", ["Coin", "Adet", "Giriş", "Çıkış", "Stop", "Hedef", "Açılış", "Kapanış", "Getiri", "R", "Not"], S.gunluk.map(k => [k.c, k.a, k.g, k.x, k.s, k.h, tarihS(k.t), tarihS(k.t1), k.k, k.r, k.n]));
  else if (d.csv === "karne") csvIndir("kriptoiq-karne.csv", ["Coin", "Zaman dilimi", "Kurulum", "Sinyal", "Giriş", "Stop", "Hedef", "Çıkış", "Kapanış", "Neden", "Net", "R", "Rejim"], (S.bot?.defter?.kapali || []).map(k => [k.coin, k.tf, KURULUMLAR[k.kurulum]?.ad ?? k.kurulum, tarihS(k.t0), k.giris, k.stop, k.hedef, k.cikis, tarihS(k.t1), k.neden, k.net, k.R, k.rj]));
  else if (d.cizb) { S.cizMod = S.cizMod === d.cizb ? false : d.cizb; if (S.g) S.g.tr0 = null; coinGrafik(); } else if (d.trs != null) { S.trend[cc]?.splice(+d.trs, 1); yaz("trend", S.trend); coinGrafik(); } else if (d.cizs != null) { S.ciz[cc]?.splice(+d.cizs, 1); yaz("ciz", S.ciz); coinGrafik(); } else if (d.ciza != null) { const v = S.ciz[cc]?.[+d.ciza], p = px(cc); if (v && p) { const L = alarmOku(oku("alarm", "") + "; " + `${cc} fiyat${v > p ? ">" : "<"} ${v}`); yaz("alarm", alarmYaz(L.filter((a, i) => L.findIndex(b => b.k === a.k) === i))); altYaz(); t.textContent = "✅"; } }
  else if (d.kyr) { S.kiyR = d.kyr; yaz("kiyasR", S.kiyR); ciz(true); } else if (d.kysil) { S.kiy = S.kiy.filter(c => c !== d.kysil); yaz("kiyas", S.kiy); ciz(true); } else if (t.id === "kurBtn") { kurIst?.prompt(); kurIst = null; } else if (d.tsil) { S.trade.splice(+d.tsil, 1); yaz("trade", S.trade); ciz(true); } else if (t.id === "aiBtn") aiSor(cc);
  else if (d.asil) { const L = alarmOku(oku("alarm", "")).filter(a => a.k !== d.asil); yaz("alarm", alarmYaz(L)); delete ALD[d.asil]; yaz("alarmD", ALD); if (cc) altYaz(); ciz(true); } else if (d.kopya) { const i = $("#" + d.kopya); i.select(); navigator.clipboard?.writeText(i.value); t.textContent = "Kopyalandı ✓"; } else if (t.id === "pushBtn") { try { await pushAbone(); } catch (e) { alert("Abonelik kurulamadı: " + e.message); } }
  else if (d.tema) { yaz("tema", d.tema); document.documentElement.dataset.tema = d.tema; ciz(true); } else if (t.id === "hataSil") { localStorage.removeItem("kiq.hata"); ciz(true); } else if (t.id === "notSil") { S.not = []; yaz("not", S.not); rozet(); ciz(true); }
  else if (t.id === "kSil") { localStorage.removeItem("kiq.aikey"); ciz(true); } else if (t.id === "bilBtn") { if (!S.ayar.bildirim && (await globalThis.Notification?.requestPermission()) !== "granted") return; S.ayar.bildirim = !S.ayar.bildirim; yaz("ayar", S.ayar); ciz(true); }
});
document.addEventListener("change", e => { if (e.target.id === "sort") { S.sort = e.target.value; e.target.blur(); ciz(true); } });
document.addEventListener("change", e => { if (e.target.id === "yedekF") { const f = e.target.files[0]; e.target.value = ""; if (f) yedekYukle(f); } });
document.addEventListener("submit", e => { e.preventDefault(); const f = e.target; if (f.id === "kForm" && f.k.value.trim()) { yaz("aikey", f.k.value.trim()); f.k.blur(); ciz(true); } if (f.id === "aForm" && cc) { const tur = f.t.value, v = sayi(f.v.value); if (!tur.startsWith("ema") && !(v > 0)) { f.v.focus(); return; } const L = alarmOku(oku("alarm", "") + "; " + `${cc} ${tur}${tur.startsWith("ema") ? "" : " " + v}`); yaz("alarm", alarmYaz(L.filter((a, i) => L.findIndex(b => b.k === a.k) === i))); altYaz(); return; } if (f.id === "kyForm") { const c = f.c.value.trim().toUpperCase().replace(/USDT$/, ""); if (c && S.F.has(c + "USDT") && !S.kiy.includes(c) && S.kiy.length < 5) { S.kiy.push(c); yaz("kiyas", S.kiy); ciz(true); } else f.c.value = ""; return; } if (f.id === "tForm") { const c = f.c.value.trim().toUpperCase().replace(/USDT$/, ""), a = sayi(f.a.value), g = sayi(f.g.value), s = sayi(f.s.value), h = sayi(f.h.value); if (!px(c)) return void ($("#tEr").textContent = "Coin bulunamadı."); if (!(a > 0 && g > 0)) return void ($("#tEr").textContent = "Adet ve giriş yaz."); S.trade.push({ c, a, g, s: s > 0 ? s : null, h: h > 0 ? h : null, n: f.n.value.trim() || null, t: Date.now() }); yaz("trade", S.trade); ciz(true); } });
document.addEventListener("input", e => { if (e.target.closest("#hForm")) hesapYaz(); const tf = e.target.closest("#tForm"); if (tf) onKontrolYaz(tf); const sf = e.target.closest("#sForm"); if (sf) spotElYaz(sf); if (e.target.id !== "gq") return; const q = e.target.value.trim().toUpperCase(), D = $("#gdrop"); if (!q) return void (D.style.display = "none"); const L = [...S.F.keys()].filter(evrenMi).map(tabanOf).filter(c => c.startsWith(q) || (S.CG.m[c]?.n || "").toUpperCase().startsWith(q)).sort((a, b) => (b === q) - (a === q) || S.F.get(b + "USDT").q - S.F.get(a + "USDT").q).slice(0, 8); D.innerHTML = L.map(c => `<a href="#/c/${c}"><span><b>${c}</b> <span class="kv">${esc(S.CG.m[c]?.n || "")}</span></span>${fiy(c)}${dgs(c)}</a>`).join("") || '<div class="empty" style="padding:10px 12px">Bulunamadı.</div>'; D.style.display = "block"; });
$("#gq").addEventListener("keydown", e => { if (e.key === "Enter") { const a = $("#gdrop a"); if (a) { location.hash = a.getAttribute("href"); e.target.value = ""; e.target.blur(); $("#gdrop").style.display = "none"; } } }); $("#gdrop").addEventListener("click", () => { $("#gq").value = ""; $("#gdrop").style.display = "none"; });

/* ——— başlangıç ——— */
async function basla() {
  document.documentElement.dataset.tema = oku("tema", "acik");
  ust(); ciz(true); rozet(); const top_ = () => document.documentElement.style.setProperty("--toph", $(".top").offsetHeight + "px"); top_(); addEventListener("resize", top_);
  yanlar("fng", "glob", "fund", "cg", "olcum", "bot");
  await enHizli();
  for (let k = 0; !S.E.length; k++) { try { S.E = await evren({ enCok: innerWidth < 700 ? 40 : 60 }); yaz("evren", S.E); } catch { const e = oku("evren", []); if (e.length && navigator.onLine === false) { S.E = e; break; } $("#st").textContent = "bağlantı yok"; $("#st").className = "pill err"; await new Promise(r => setTimeout(r, Math.min(30000, 2000 * 2 ** k))); } }
  for (const x of S.E) S.F.set(x.s, { s: x.s, c: x.fiyat, o: x.fiyat / (1 + x.deg), q: x.hacim }); serit(); ciz();
  let say = 0; const top = S.E.length * 4, gec = new Map();
  S.A = new Akis({ semboller: S.E.map(x => x.s), tfler: TFL, gecmisMum: 500, depo: depoAl, olay: {
    durum: d => { S.akis = d; ust(); }, hata: () => { say++; S.yuk = Math.min(1, say / top); },
    fiyat: L => { for (const x of L) S.F.set(x.s, x); canliYaz(L); },
    mum: (s, tf, d, kapandi) => { if (kapandi) depoYaz(s + tf, d); const k = tabanOf(s) + tf; if (S.yuk < 1) { say++; S.yuk = Math.min(1, say / top); if (S.yuk >= 1) { rsGuncel(); } } if (!kapandi && Date.now() - (gec.get(k) || 0) < (cc === tabanOf(s) && S.ctf === tf ? 1500 : 20000)) return; gec.set(k, Date.now()); kuyruk.set(k, [s, tf]); },
  } });
  S.A.baslat(); setInterval(islet, 100); setInterval(() => { if (!document.hidden) ciz(); }, 4000); setInterval(ust, 15000); setInterval(rsGuncel, 60000);
  setInterval(() => { if (cc && S.g && !document.hidden) coinGrafik(); }, 1500); setInterval(() => yanlar("bot", "fund"), 120000); setInterval(alarmDenetle, 5000); setInterval(() => { if (cc && !document.hidden) derinYaz(cc); }, 15000); setInterval(() => yanlar("fng", "glob"), 900000);
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
basla();
