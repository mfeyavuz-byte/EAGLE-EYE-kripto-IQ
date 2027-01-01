// Canlı veri — Binance spot (anahtarsız). REST geçmiş + WebSocket akış; kopunca yeniden bağlanır ve eksik mumu REST'ten tamamlar.
// Önce data-api.binance.vision (yalnız piyasa verisi, bölge engeli yok), düşerse api.binance.com. Tarayıcı ve Node 22+.
export const REST = ["https://data-api.binance.vision", "https://api.binance.com"];
export const WS = ["wss://data-stream.binance.vision", "wss://stream.binance.com:9443"];
export const TF_MS = { "15m": 9e5, "1h": 36e5, "4h": 144e5, "1d": 864e5 };

// En hızlı sunucuyu öne al (Türkiye'de api.binance.com, ABD'deki botta yalnız binance.vision açılır)
export async function enHizli() { try { const i = await Promise.any(REST.map((u, i) => fetch(u + "/api/v3/ping", { signal: AbortSignal.timeout(6000) }).then(r => { if (!r.ok) throw 0; return i; }))); if (i) { REST.reverse(); WS.reverse(); } } catch {} return REST[0]; }

const bekle = ms => new Promise(r => setTimeout(r, ms));
export async function iste(yol, { deneme = 4 } = {}) {
  let hata;
  for (let k = 0; k < deneme; k++) {
    try {
      const r = await fetch(REST[k % REST.length] + yol, { signal: AbortSignal.timeout(15000) });
      if (r.ok) return await r.json();
      hata = new Error(`Binance ${r.status} ${yol.split("?")[0]}`);
      if (r.status === 400) throw Object.assign(hata, { kalici: true });
      if (r.status === 429 || r.status === 418) { await bekle(1000 * Math.min(60, +(r.headers.get("retry-after") || 10))); continue; }
    } catch (e) { hata = e; if (e.kalici) break; }
    await bekle(400 * 2 ** k);
  }
  throw hata;
}

export const mumYap = (k, simdi = Date.now()) => ({ t: +k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5], q: +k[7], aq: +k[10], kapali: +k[6] < simdi });   // aq: agresif alıcının (piyasa emriyle alan) USDT hacmi
// Yedek kaynak: Binance yanıt vermezse OKX (en çok 300 mum; agresif alıcı hacmi yok). KAYNAK son kullanılan kaynağı tutar (sağlık ekranı).
export const KAYNAK = { mum: "Binance" }; const OKX_TF = { "5m": "5m", "15m": "15m", "1h": "1H", "4h": "4H", "1d": "1Dutc", "1w": "1Wutc" }, OKX_MS = { "5m": 3e5, "15m": 9e5, "1h": 36e5, "4h": 144e5, "1d": 864e5, "1w": 6048e5 };
export async function okxMum(s, tf, limit = 300, simdi = Date.now(), ek = "") { const r = await fetch(`https://www.okx.com/api/v5/market/candles?instId=${s.replace(/USDT$/, "")}-USDT${ek}&bar=${OKX_TF[tf]}&limit=${Math.min(300, limit)}`, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error("OKX " + r.status); const j = await r.json(); if (j.code !== "0" || !j.data?.length) throw new Error("OKX veri yok");
  return j.data.reverse().map(k => ({ t: +k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5], q: +k[7], kapali: +k[0] + OKX_MS[tf] <= simdi })); }
export const okxVadeli = (s, tf, limit = 300) => okxMum(s, tf, limit, Date.now(), "-SWAP");   // kaldıraçlı kâğıt kasanın yürütme fiyatı
// İkinci yedek: Coinbase (USD çifti, en çok 300 mum; 4 saat ve hafta yok → 1 saat/gün mumlarından birleştirilir)
const CB_S = { "5m": 300, "15m": 900, "1h": 3600, "4h": 3600, "1d": 86400, "1w": 86400 }, CB_K = { "4h": 4, "1w": 7 };
export function birlestir(m, k, ms) { const G = new Map(); for (const x of m) { const t = ms === 6048e5 ? x.t - ((new Date(x.t).getUTCDay() + 6) % 7) * 864e5 : Math.floor(x.t / ms) * ms, g = G.get(t); if (!g) G.set(t, { ...x, t, n: 1 }); else { g.h = Math.max(g.h, x.h); g.l = Math.min(g.l, x.l); g.c = x.c; g.v += x.v; g.q += x.q; g.n++; g.kapali = x.kapali && g.n >= k; } } return [...G.values()].map(({ n, ...x }) => ({ ...x, kapali: x.kapali && n >= k })); }
export async function cbMum(s, tf, limit = 300, simdi = Date.now()) { const g = CB_S[tf], r = await fetch(`https://api.exchange.coinbase.com/products/${s.replace(/USDT$/, "")}-USD/candles?granularity=${g}`, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error("Coinbase " + r.status); const j = await r.json(); if (!Array.isArray(j) || !j.length) throw new Error("Coinbase veri yok");
  const m = j.reverse().map(k => ({ t: k[0] * 1e3, o: +k[3], h: +k[2], l: +k[1], c: +k[4], v: +k[5], q: +k[5] * +k[4], kapali: k[0] * 1e3 + g * 1e3 <= simdi })); return (CB_K[tf] ? birlestir(m, CB_K[tf], OKX_MS[tf]) : m).slice(-limit); }
export const mumlar = async (s, tf, limit = 500) => { try { const m = (await iste(`/api/v3/klines?symbol=${s}&interval=${tf}&limit=${limit}`, { deneme: 2 })).map(k => mumYap(k)); KAYNAK.mum = "Binance"; return m; } catch (e) { if (e.kalici || !OKX_TF[tf]) throw e; try { const m = await okxMum(s, tf, limit); KAYNAK.mum = "OKX (yedek)"; return m; } catch { const m = await cbMum(s, tf, limit); KAYNAK.mum = "Coinbase (yedek)"; return m; } } };
// Uzun geçmiş (ölçüm için): yalnız kapanmış mumlar
export async function gecmis(s, tf, bas, son = Date.now()) {
  const out = [];
  for (let t = bas; t < son;) {
    const r = await iste(`/api/v3/klines?symbol=${s}&interval=${tf}&startTime=${t}&limit=1000`);
    for (const k of r) if (+k[6] < son) out.push(mumYap(k, son));
    if (r.length < 1000) break;
    t = +r.at(-1)[0] + 1;
  }
  return out;
}

// Sinyal evreni: USDT çifti; stabil, itibari para, altın ve kaldıraçlı token dışarıda
const DISI = new Set("U USDC FDUSD TUSD BUSD USDP DAI USDS SUSD UST USTC USD1 USDE PYUSD XUSD BFUSD RLUSD USDD GUSD FRAX PAX LUSD AEUR EUR EURI GBP AUD TRY BRL RUB UAH NGN BIDR IDRT ZAR PLN RON ARS JPY MXN COP CZK PAXG XAUT WBTC WBETH BNSOL WETH STETH".split(" "));
// Tokenize hisse/ETF (NVDAB, TSLAB, SPYB…): kod + "B". B ile biten gerçek kriptolar listede; yeni bir kripto B ile biterse buraya eklenir.
const B_KRIPTO = new Set("BNB SHIB ARB TRB CKB DGB YB BB UB LAB BOB BSB GAIB PTB BIRB AMB MOB PHB VIB".split(" "));
export const hisseMi = c => /^[A-Z]{2,}B$/.test(c = c.replace(/^10+(?=[A-Z])/, "")) && !B_KRIPTO.has(c);
export const tabanOf = s => s.replace(/USDT$/, "");
export const evrenMi = s => /^[A-Z0-9]+USDT$/.test(s) && !DISI.has(tabanOf(s)) && !hisseMi(tabanOf(s)) && !/^[A-Z0-9]{2,}(UP|DOWN|BULL|BEAR)$/.test(tabanOf(s).replace(/^(JUP|SYRUP)$/, "X"));
export async function evren({ enAzHacim = 1e7, enCok = 80 } = {}) {
  const r = await iste("/api/v3/ticker/24hr?type=MINI");
  return r.filter(x => evrenMi(x.symbol) && +x.quoteVolume >= enAzHacim && +x.lastPrice > 0)
    .map(x => ({ s: x.symbol, coin: tabanOf(x.symbol), fiyat: +x.lastPrice, deg: +x.lastPrice / +x.openPrice - 1, hacim: +x.quoteVolume })).sort((a, b) => b.hacim - a.hacim).slice(0, enCok);
}
// Temiz evren süzgeci (ölçüm = canlı): ≥ 20 Mn$ hacim + ≥ 365 gün geçmiş (ilk işlem tarihi biliniyorsa; BTC/ETH her zaman korunur)
export function evrenTemiz(L, { ilk = {}, simdi = Date.now(), enAzHacim = 2e7, enAzGun = 365 } = {}) {
  const minMs = enAzGun * 864e5;
  return (L || []).filter(x => {
    if (x.coin === "BTC" || x.coin === "ETH") return true;
    if ((x.hacim || 0) < enAzHacim) return false;
    const t0 = ilk?.[x.coin];
    return !(t0 > 0) || simdi - t0 >= minMs;
  });
}
// Spread (sıfır toplam kuralı 1): (satış − alış) / orta
export async function spread(s) { const r = await iste(`/api/v3/ticker/bookTicker?symbol=${s}`), a = +r.askPrice, b = +r.bidPrice; return a > 0 && b > 0 ? (a - b) / ((a + b) / 2) : null; }

// Mumu seriye işle (saf): aynı t → günceller, yeni t → ekler, eski t → yok sayar. Arada mum eksikse "bosluk".
export function mumIsle(seri, m, tf, enCok = 600) {
  const s = seri.at(-1);
  if (!s || m.t > s.t) { const bosluk = !!s && (m.t - s.t > TF_MS[tf] || !s.kapali);   // kapanış mesajı kaçtıysa da REST'ten yenile
    if (s) s.kapali = true; seri.push(m); if (seri.length > enCok) seri.shift(); return bosluk ? "bosluk" : "yeni"; }
  if (m.t === s.t) { if (s.kapali && !m.kapali) return "eski"; Object.assign(s, m); return "guncel"; }
  return "eski";
}

// Saklanan kapanmış mumlardan ne eksik (saf): 0 = güncel, n = son n mum, null = baştan indir (boşluklu, kısa ya da çok eski)
export function eksikMum(d, tf, simdi, enCok) { const ms = TF_MS[tf]; if (!d || d.length < 220 || d.some((x, i) => i && x.t - d[i - 1].t !== ms)) return null; const n = Math.floor(simdi / ms) - 1 - d.at(-1).t / ms; return n < 0 || n > enCok / 2 ? null : n; }
export const mumEkle = (d, y, enCok) => (y.length ? [...d.filter(x => x.t < y[0].t), ...y].slice(-enCok) : d);
// Canlı akış. depo: (anahtar) → saklanan mumlar (yalnız ilk açılışta). olay.mum(s, tf, seri, kapandi) · olay.fiyat([{s, c, o, q}]) · olay.durum("bağlı" | "kopuk" | "yükleniyor")
export class Akis {
  constructor({ semboller, tfler = ["15m", "1h", "4h", "1d"], gecmisMum = 500, olay = {}, depo = null }) { Object.assign(this, { semboller, tfler, gecmisMum, olay, depo }); this.seri = new Map(); this.k = 0; this.kapat = false; this.sonMesaj = 0; }
  al(s, tf) { return this.seri.get(s + tf); }
  // REST ten yükle ve bildir: ilk açılışta ve kopma / eksik mum sonrası aynı yol → aradaki kapanışların sinyali kaçmaz
  async yukle(s, tf) { const d = await mumlar(s, tf, this.gecmisMum); this.seri.set(s + tf, d); this.olay.mum?.(s, tf, d, true); }
  // İlk açılış: saklanan mum güncelse hiç istek yok (oluşan mum akıştan gelir), az eksikse yalnız eksik kısım, olmazsa baştan
  async ilk(s, tf) {
    const d = await this.depo?.(s + tf), n = eksikMum(d, tf, Date.now(), this.gecmisMum), koy = m => { this.seri.set(s + tf, m); this.olay.mum?.(s, tf, m, true); };
    if (n === 0) return koy(d); if (n == null) return this.yukle(s, tf);
    try { const y = await mumlar(s, tf, n + 2), m = mumEkle(d, y, this.gecmisMum); if (y[0]?.t > d.at(-1).t + TF_MS[tf]) return this.yukle(s, tf); koy(m); } catch (e) { koy(d); throw e; }
  }
  async doldur(ilk = false) {
    const is = this.semboller.flatMap(s => this.tfler.map(tf => [s, tf]));
    await Promise.all(Array.from({ length: 10 }, async () => { for (let x; (x = is.shift());) { try { await (ilk ? this.ilk(...x) : this.yukle(...x)); } catch (e) { this.olay.hata?.(x[0], x[1], e); } } }));
  }
  async baslat() { this.baglan(); this.bekci = setInterval(() => { if (this.ws && Date.now() - this.sonMesaj > 30000) this.ws.close(); }, 10000); await this.doldur(!!this.depo);
    // az işlem gören coinde akıştan mum geç gelir: 20 sn sonra hâlâ oluşan mumu olmayan seri REST'ten tamamlanır
    if (this.depo) setTimeout(() => { if (!this.kapat) for (const s of this.semboller) for (const tf of this.tfler) if (this.al(s, tf)?.at(-1)?.kapali) this.yukle(s, tf).catch(e => this.olay.hata?.(s, tf, e)); }, 20000); }
  baglan() {
    if (this.kapat) return;
    const w = (this.ws = new WebSocket(WS[this.k % WS.length] + "/stream")); this.sonMesaj = Date.now();
    w.onopen = () => {
      const p = ["!miniTicker@arr", ...this.semboller.flatMap(s => this.tfler.map(tf => `${s.toLowerCase()}@kline_${tf}`))];
      for (let i = 0; i < p.length; i += 200) setTimeout(() => w.readyState === 1 && w.send(JSON.stringify({ method: "SUBSCRIBE", params: p.slice(i, i + 200), id: i + 1 })), i * 2);   // saniyede ≤ 5 mesaj sınırı
      this.olay.durum?.("bağlı"); if (this.koptu) { this.koptu = false; this.doldur(); }
    };
    w.onmessage = e => { this.sonMesaj = Date.now(); this.k = 0; this.isle(JSON.parse(e.data)); };
    w.onerror = () => {};
    w.onclose = () => { if (this.kapat) return; this.koptu = true; this.olay.durum?.("kopuk"); this.k++; setTimeout(() => this.baglan(), Math.min(30000, 500 * 2 ** this.k)); };
  }
  isle({ stream, data }) {
    if (stream === "!miniTicker@arr") return this.olay.fiyat?.(data.filter(x => x.s.endsWith("USDT")).map(x => ({ s: x.s, c: +x.c, o: +x.o, q: +x.q })));
    const k = data?.k; if (!k) return;
    const d = this.seri.get(data.s + k.i); if (!d) return;
    const r = mumIsle(d, { t: k.t, o: +k.o, h: +k.h, l: +k.l, c: +k.c, v: +k.v, q: +k.q, aq: +k.Q, kapali: k.x }, k.i);
    if (r === "bosluk") this.yukle(data.s, k.i).catch(e => this.olay.hata?.(data.s, k.i, e));
    else if (r !== "eski") this.olay.mum?.(data.s, k.i, d, k.x);
  }
  dur() { this.kapat = true; clearInterval(this.bekci); this.ws?.close(); }
}
