// Yerel önizleme sunucusu (docs/ → http://localhost:8767). Python sunucusu Masaüstü izni yüzünden açılmıyordu.
import { createServer } from "node:http";
import { readFile } from "node:fs";
import { join, normalize, extname } from "node:path";
const KOK = new URL("../docs", import.meta.url).pathname, TUR = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css" };
createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const f = join(KOK, normalize(p)); if (!f.startsWith(KOK + "/")) { r.writeHead(403); return r.end(); }
  readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end("yok"); } r.writeHead(200, { "Content-Type": TUR[extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); r.end(d); });
}).listen(8767, "127.0.0.1", () => console.log("önizleme 8767"));
