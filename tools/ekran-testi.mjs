// Uçtan uca ekran testi (paket kurmadan): başsız Chrome + DevTools protokolü. Her ekran telefon boyutunda (375×812) açılır;
// "undefined/NaN", yatay taşma ve sayfa hatası aranır. Kullanım: node tools/ekran-testi.mjs [adres]  (varsayılan: canlı site)
import { spawn } from "node:child_process"; import { existsSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
const ADRES = process.argv[2] || "https://mfeyavuz-byte.github.io/EAGLE-EYE-kripto-IQ/";
const KROM = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium-browser", "/usr/bin/chromium"].find(p => p && existsSync(p));
if (!KROM) { console.error("Chrome bulunamadı (CHROME ortam değişkeniyle yol verilebilir)"); process.exit(2); }
const EKRANLAR = ["ana/home", "ana/scan", "ana/fav", "sinyal", "port/pKasa", "port/pKasa@[data-kas=spot]", "port/pKasa@[data-kas=cek]", "port/pKasa@[data-kas='']", "port/pVadeli", "port/pTrade", "port/pHesap", "piyasa/mGenel", "piyasa/mHar", "piyasa/mFun", "piyasa/mSek", "piyasa/mLik", "piyasa/mKiyas", "piyasa/mHaber", "karne", "ayar", "c/BTC", "c/ETH"];
const port = 9300 + Math.floor(Math.random() * 400), ch = spawn(KROM, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "ekran-"))}`, "--no-first-run", "--no-default-browser-check", "--window-size=375,812", "about:blank"], { stdio: "ignore" });
const bekle = ms => new Promise(r => setTimeout(r, ms)); let hedef;
for (let k = 0; k < 40 && !hedef; k++) { await bekle(250); try { hedef = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === "page"); } catch {} }
if (!hedef) { ch.kill(); console.error("Chrome açılmadı"); process.exit(2); }
const ws = new WebSocket(hedef.webSocketDebuggerUrl); await new Promise((r, h) => { ws.onopen = r; ws.onerror = h; });
let id = 0; const bek = new Map(), hatalar = []; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && bek.has(m.id)) { bek.get(m.id)(m); bek.delete(m.id); } if (m.method === "Runtime.exceptionThrown") hatalar.push(m.params.exceptionDetails.exception?.description?.split("\n")[0] || m.params.exceptionDetails.text); };
const gonder = (method, params = {}) => new Promise(r => { const i = ++id; bek.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const deger = async ifade => (await gonder("Runtime.evaluate", { expression: ifade, awaitPromise: true, returnByValue: true })).result?.result?.value;
await gonder("Runtime.enable"); await gonder("Page.enable"); await gonder("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
await gonder("Page.navigate", { url: ADRES + "#/ana/home" }); await bekle(14000);
const kotu = [];
// Bot paneli gelmeden ekranlar "yükleniyor" yazısıyla boş yere geçmesin
let bot; for (let k = 0; k < 20; k++) { bot = await deger(`import(new URL("app.mjs", location.href.split("#")[0]).href).then(m => m.S.bot && m.S.bot.t ? "var" : String(m.S.bot))`); if (bot === "var") break; await bekle(1000); }
if (bot !== "var") { console.log("✖ bot paneli yüklenmedi:", bot); kotu.push("bot paneli"); }
for (const e of EKRANLAR) { const [yol, tik] = e.split("@"); await deger(`location.hash = "#/${yol}"`); await bekle(e.startsWith("c/") ? 4000 : 900); if (tik) { if (!(await deger(`(() => { const b = document.querySelector("section.on ${tik}"); b?.click(); return !!b; })()`))) { console.log(`✖ ${e} — düğme yok`); kotu.push(e); continue; } await bekle(500); }
  const r = await deger(`(() => { const s = document.querySelector("section.on"), t = s ? s.innerText : ""; return { bos: t.trim().length < 20, kotu: /\\bundefined\\b|\\bNaN\\b|\\[object Object\\]/.test(t), tasma: document.documentElement.scrollWidth > innerWidth + 1 }; })()`);
  const sorun = !r ? ["değerlendirilemedi"] : Object.entries(r).filter(([, v]) => v).map(([k]) => k); console.log(`${sorun.length ? "✖" : "✔"} ${e}${sorun.length ? " — " + sorun.join(", ") : ""}`); if (sorun.length) kotu.push(e); }
ws.close(); ch.kill();
if (hatalar.length) console.log("Sayfa hataları:\n" + [...new Set(hatalar)].slice(0, 8).join("\n"));
console.log(kotu.length || hatalar.length ? `❌ ${kotu.length} ekran sorunlu, ${hatalar.length} hata` : `✅ ${EKRANLAR.length} ekran temiz`); process.exit(kotu.length || hatalar.length ? 1 : 0);
