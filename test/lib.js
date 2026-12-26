import { createRequire } from "node:module";
import { serve } from "./serve.js";
import fs from "node:fs";
const require = createRequire(import.meta.url);
export const { chromium } = require("playwright");
export async function open({ mobile = false, lang = "en", dark = false, base, scale = 1 } = {}) {
  const srv = base ? { url: base, close() {} } : await serve(),
    b = await chromium.launch(),
    ctx = await b.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      deviceScaleFactor: scale,
      hasTouch: mobile,
      locale: lang === "zh" ? "zh-CN" : "en-US",
      colorScheme: dark ? "dark" : "light",
      acceptDownloads: true,
      permissions: ["clipboard-read", "clipboard-write"],
    }),
    p = await ctx.newPage(),
    errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
  return {
    p,
    ctx,
    errors,
    url: srv.url,
    close: async () => {
      await b.close();
      srv.close();
    },
  };
}
export const ok = (c, m) => {
  if (!c) {
    console.error("FAIL " + m);
    process.exitCode = 1;
  } else console.log("ok   " + m);
};
// pick n pairs; choose(a, b) → 0 or 1, by image id
export async function picks(p, n, choose = () => (Math.random() < 0.5 ? 0 : 1)) {
  for (let i = 0; i < n; i++) {
    await p.waitForSelector("#pair.in:not(.hold)", { timeout: 30000 });
    const ids = await p.$$eval("#pair img", (e) => e.map((x) => +/(\d+)\.avif/.exec(x.src)[1])),
      c = choose(...ids);
    await p.keyboard.press(c ? "ArrowRight" : "ArrowLeft");
    await p.waitForFunction(
      (s) => {
        const e = [...document.querySelectorAll("#pair img")].map((x) => +/(\d+)\.avif/.exec(x.src)[1]);
        return !document.querySelector("#pair") || (document.querySelector("#pair.in") && e.join() !== s);
      },
      ids.join(),
      { timeout: 30000 },
    );
  }
}
export const shot = (p, name, full) => {
  if (!process.env.SHOTS) return;
  fs.mkdirSync(process.env.SHOTS, { recursive: true });
  return p.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage: !!full });
};
export function sheet(d = "../data/") {
  const f = (n) => fs.readFileSync(new URL(d + n, import.meta.url)),
    meta = JSON.parse(f("meta.json")),
    lib = f("lib.bin"),
    feat = f("features.bin");
  return {
    meta,
    lib: new Uint8Array(lib),
    feat: new Int8Array(feat.buffer, feat.byteOffset, feat.length),
    quick: JSON.parse(f("quick.json")),
  };
}
