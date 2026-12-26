// A tiny static server for local use and tests: node test/serve.js [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."),
  T = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".mjs": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".avif": "image/avif",
    ".png": "image/png",
    ".wasm": "application/wasm",
    ".woff2": "font/woff2",
  };
export const serve = (port = 0) =>
  new Promise((ok) => {
    const s = http
      .createServer((q, r) => {
        let f;
        try {
          f = path.join(root, decodeURIComponent(new URL(q.url, "http://x").pathname));
        } catch {
          return r.writeHead(400).end();
        }
        const p = f.endsWith(path.sep) ? f + "index.html" : f;
        if (!p.startsWith(root + path.sep)) return r.writeHead(403).end();
        fs.readFile(p, (e, b) =>
          e
            ? r.writeHead(404).end()
            : r.writeHead(200, { "content-type": T[path.extname(p)] || "application/octet-stream" }).end(b),
        );
      })
      .listen(port, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() }));
  });
if (process.argv[1] === fileURLToPath(import.meta.url))
  serve(+process.argv[2] || 8000).then((s) => console.log("Gutpick on " + s.url));
