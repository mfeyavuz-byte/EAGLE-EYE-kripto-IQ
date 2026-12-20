// Haber akışı: başlık + kaynak + bağlantı (metin kopyalanmaz). Coin etiketi başlıktan.
const KAY = [["CoinDesk", "https://www.coindesk.com/arc/outboundfeeds/rss/"], ["Cointelegraph", "https://cointelegraph.com/rss"], ["Decrypt", "https://decrypt.co/feed"]];
const AD = { BTC: /\b(bitcoin|btc)\b/i, ETH: /\b(ethereum|ether|eth)\b/i, SOL: /\b(solana|sol)\b/i, XRP: /\b(xrp|ripple)\b/i, BNB: /\bbnb\b/i, DOGE: /\bdoge(coin)?\b/i, ADA: /\bcardano\b/i, AVAX: /\bavalanche\b/i, LINK: /\bchainlink\b/i, SUI: /\bsui\b/i };
const coz = s => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, "").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();
export function rss(x, k) { return x.split(/<item[\s>]/).slice(1).map(i => { const al = e => coz((i.match(new RegExp(`<${e}[^>]*>([\\s\\S]*?)</${e}>`)) || [])[1] || ""), b = al("title"); return { b: b.slice(0, 200), l: al("link"), t: Date.parse(al("pubDate")), k, c: Object.keys(AD).filter(c => AD[c].test(b)) }; }).filter(h => h.b && /^https:\/\//.test(h.l) && h.t > 0); }
export async function haberler() {
  const L = (await Promise.allSettled(KAY.map(async ([k, u]) => { const r = await fetch(u, { signal: AbortSignal.timeout(12000), headers: { "user-agent": "Mozilla/5.0 (rss)" } }); if (!r.ok) throw new Error(r.status); return rss(await r.text(), k); }))).flatMap(x => x.value || []), g = new Set();
  return L.sort((a, b) => b.t - a.t).filter(h => h.t < Date.now() + 36e5 && !g.has(h.b) && g.add(h.b)).slice(0, 40);
}
