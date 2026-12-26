// node render.js web|app|poster|pack|outfit OUT_DIR PICTURES_DIR [only this id pattern]
// PICTURES_DIR holds the pictures shown inside the designs, named <kind>_<anything>.jpg (kinds: arch interior furn ...).
const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path"),
  [what, out, pics, only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const pool = {};
for (const f of fs.readdirSync(pics).sort()) (pool[f.split("_")[0]] ||= []).push(path.resolve(pics, f));
const use = {};
const pic = (ks) => {
  const base = ks.map((k) => pool[k] || []);
  return (j) => {
    const l = base[j % base.length].length ? base[j % base.length] : Object.values(pool).flat(),
      k = ks[j % ks.length];
    use[k] = (use[k] || 0) + 1;
    return "file://" + l[(use[k] * 7 + j * 3) % l.length];
  };
};
const fam =
  "Inter Tight:400;600;700|Inter:400;500;600;700|Space Grotesk:500;700|Playfair Display:400;700|Bodoni Moda:500;700|DM Serif Display:400|Fraunces:500;700|Source Serif 4:400|Sora:400;600|JetBrains Mono:400|Cormorant Garamond:300;500|Italiana:400|Jost:300;400;700|Tenor Sans:400|IBM Plex Mono:400|VT323:400|Exo 2:500;700;800|Audiowide:400|Plus Jakarta Sans:400;700;800|Baloo 2:600;700;800|Pixelify Sans:400;700|Archivo Black:400|Syne:800|Unbounded:700;800|Big Shoulders Display:900|DM Sans:400|Nunito:400;700;800|Righteous:400|Shrikhand:400|Oswald:700|Instrument Serif:400|Limelight:400|UnifrakturCook:700|Caveat Brush:400|Bangers:400|Noto Sans SC:400;700;900|Noto Serif SC:400;700;900";
const link = fam
  .split("|")
  .map((f) => {
    const [n, w] = f.split(":");
    return `<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=${n.replace(/ /g, "+")}:wght@${w}&display=block">`;
  })
  .join("");
(async () => {
  const J = [],
    [w, h, d] = {
      web: [1360, 850, 1],
      app: [390, 844, 1.5],
      poster: [600, 800, 1.5],
      pack: [1000, 1000, 1],
      outfit: [900, 1125, 1],
    }[what],
    z = (n) => String(n).padStart(2, "0");
  if (what === "web") {
    const { C, F } = require("./web.js");
    Object.entries(F).forEach(([st, f], a) =>
      C.forEach((c, k) => J.push([`web_${z(a)}_${z(k)}`, st, () => f(c, pic(c.k), k + (k >> 2) + a)])),
    );
  }
  if (what === "app") {
    const { SK, SC, IMG, page } = require("./app.js");
    Object.keys(SK).forEach((sk, a) =>
      Object.keys(SC).forEach((sc, k) =>
        [0, 1].forEach((l) =>
          J.push([`app_${z(a)}_${z(k)}${l ? "z" : "e"}`, sk, () => page(sk, sc, (k + l + a) % 2, pic(IMG[sc]), l)]),
        ),
      ),
    );
  }
  if (what === "poster") {
    const { P, R, TH } = require("./poster.js");
    Object.entries(P).forEach(([st, f], a) =>
      TH.forEach((_, k) =>
        J.push([
          `poster_${z(a)}_${z(k)}`,
          st,
          () =>
            `<svg width=600 height=800 viewBox="0 0 600 800" style="display:block">${f(k, R(a * 97 + k * 31 + 5))}</svg>`,
        ]),
      ),
    );
  }
  if (what === "pack") {
    const { P, R, TH, draw } = require("./pack.js");
    Object.keys(P).forEach((st, a) =>
      TH.forEach((_, k) => J.push([`pack_${z(a)}_${z(k)}`, st, () => draw(st, k, R(a * 89 + k * 37 + 3))])),
    );
  }
  if (what === "outfit") {
    const { NS, M, draw } = require("./outfit.js");
    NS.forEach((st, a) => {
      for (let k = 0; k < M; k++) J.push([`outfit_${z(a)}_${z(k)}`, st, () => draw(st, k)]);
    });
  }
  fs.writeFileSync(path.join(out, what + ".json"), JSON.stringify(J.map((j) => ({ id: j[0], st: j[1] }))));
  const b = await chromium.launch(),
    c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d }),
    todo = J.filter((j) => (!only || new RegExp(only).test(j[0])) && !fs.existsSync(path.join(out, j[0] + ".jpg"))),
    bad = new Set();
  await Promise.all(
    [0, 1, 2].map(async (q) => {
      const p = await c.newPage();
      p.on("requestfailed", (r) => bad.add(r.url().slice(0, 90)));
      for (let i = q; i < todo.length; i += 3) {
        const f = path.resolve(out, `_${what}${q}.html`);
        fs.writeFileSync(
          f,
          `<!DOCTYPE html><meta charset=utf-8>${link}<style>*{box-sizing:border-box}body{margin:0;width:${w}px;height:${h}px;overflow:hidden;position:relative}img{width:100%;height:100%;object-fit:cover;display:block}</style>${todo[i][2]()}`,
        );
        await p.goto("file://" + f, { waitUntil: "networkidle" });
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({ path: path.join(out, todo[i][0] + ".jpg"), type: "jpeg", quality: 93 });
      }
      fs.rmSync(path.resolve(out, `_${what}${q}.html`), { force: true });
    }),
  );
  console.log(what, "total", J.length, "drawn", todo.length, [...bad].slice(0, 5));
  await b.close();
})();
