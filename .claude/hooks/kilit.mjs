// 🔒 KİLİT KANCASI (PreToolUse: Edit · Write · MultiEdit · Bash): kartallı simge/logo + başlık + kilit.json → SORULUR · robot emojisi → REDDEDİLİR.
import { readFileSync } from "node:fs";
let inp = {}; try { inp = JSON.parse(readFileSync(0, "utf8")); } catch { process.exit(0); }
const t = inp.tool_name || "", x = inp.tool_input || {}, path = String(x.file_path || ""), cmd = String(x.command || "");
const out = (d, r) => { console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: d, permissionDecisionReason: r } })); process.exit(0); };
const newTxt = [x.new_string, x.content, ...(x.edits || []).map(e => e.new_string)].filter(Boolean).join("\n");
const oldTxt = [x.old_string, ...(x.edits || []).map(e => e.old_string)].filter(Boolean).join("\n");
if ((newTxt + cmd).includes("\u{1F916}")) out("deny", "🔒 robot emojisi kullanıcı tarafından yasaklandı — yerine 🦾 kullan.");
const ICON = /docs\/(eagle-logo|apple-touch-icon|icon-\d+|bist-logo)\.png|\.claude\/kilit\.json/;
if (["Edit", "Write", "MultiEdit"].includes(t)) {
  if (ICON.test(path)) out("ask", "🔒 Simge kilidi: kartallı simge/logo ya da kilit dosyası değişecek. Kullanıcı AÇIKÇA istedi mi?");
  if (/docs\/index\.html$/.test(path) && /<title>|apple-touch-icon|rel="icon"/.test(oldTxt)) out("ask", "🔒 Başlık/simge bağlantısı değişecek. Kullanıcı AÇIKÇA istedi mi?");
}
if (t === "Bash" && ICON.test(cmd) && /\b(cp|mv|rm|sips|convert|magick|python3?|sed|tee)\b|>/.test(cmd) && !/^\s*(git (diff|log|show|status)|ls|shasum|file)\b/.test(cmd))
  out("ask", "🔒 Simge kilidi: komut simge/logo dosyalarına ya da kilit.json'a dokunuyor. Kullanıcı AÇIKÇA istedi mi?");
process.exit(0);
