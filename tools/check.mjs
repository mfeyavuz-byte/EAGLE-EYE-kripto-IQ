// KONTROL (commit öncesi, Stop kancası): JSON · sır · kişisel e-posta · robot emojisi · simge kilidi · skill biçimi · kanca/araç sözdizimi · sw sürümü
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const R = new URL("..", import.meta.url).pathname, bad = [];
let n = 0; const ok = (c, m) => { n++; if (!c) bad.push(m); };
const walk = d => readdirSync(R + d).flatMap(f => { const p = d + f; if ([".git", "node_modules"].includes(f)) return []; return statSync(R + p).isDirectory() ? walk(p + "/") : [p]; });
const files = walk(""), text = files.filter(f => /\.(html|js|mjs|json|md|sh|py|txt|yml)$/.test(f));
for (const f of files.filter(f => f.endsWith(".json"))) { try { JSON.parse(readFileSync(R + f, "utf8")); ok(true); } catch { ok(false, `JSON bozuk: ${f}`); } }
const SECRET = /ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-ant-[A-Za-z0-9-]{10,}|sk-[A-Za-z0-9]{32,}|AKIA[0-9A-Z]{16}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY/;
const EMAIL = /[A-Za-z0-9._%+-]+@(gmail|hotmail|outlook|yahoo|icloud|yandex)\.[a-z.]+/gi, ROBOT = "\u{1F916}";
for (const f of text) {
  const s = readFileSync(R + f, "utf8");
  ok(!SECRET.test(s), `sır olabilir: ${f}`);
  ok(!(s.match(EMAIL) || []).some(e => !/^ornek@/i.test(e)), `kişisel e-posta: ${f}`);
  if (!f.startsWith("tools/check.mjs")) ok(!s.includes(ROBOT), `🔒 yasak robot emojisi: ${f} (yerine 🦾)`);
}
const K = JSON.parse(readFileSync(R + ".claude/kilit.json", "utf8"));
for (const [f, h] of Object.entries(K.simge)) ok(existsSync(R + f) && createHash("sha256").update(readFileSync(R + f)).digest("hex").startsWith(h), `🔒 simge kilidi: ${f} değişmiş`);
const html = readFileSync(R + "docs/index.html", "utf8");
ok(html.includes(K.baslik), "🔒 başlık kilidi: <title> değişmiş");
ok(/kriptoiq-v\d+/.test(readFileSync(R + "docs/sw.js", "utf8")), "sw.js CACHE sürümü yok");
for (const d of readdirSync(R + ".claude/skills")) { const s = readFileSync(R + `.claude/skills/${d}/SKILL.md`, "utf8"); ok(new RegExp(`^---\\nname: ${d}\\ndescription: .+\\n---`).test(s), `skill biçimi: ${d}`); }
for (const f of files.filter(f => /\.(mjs)$/.test(f))) { try { execFileSync(process.execPath, ["--check", R + f], { stdio: "pipe" }); ok(true); } catch { ok(false, `sözdizimi: ${f}`); } }
if (bad.length) { console.log(`❌ ${bad.length}/${n} BAŞARISIZ`); for (const b of bad) console.log("  ✗ " + b); process.exit(1); }
console.log(`✅ KONTROL GEÇTİ (${n} madde)`);
