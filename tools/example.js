// The three TASTE.md files in examples/. Each comes from a pretend person whose taste is set below. node tools/example.js
import fs from "node:fs";
import { open } from "../test/lib.js";
import * as T from "../js/core.js";
import * as S from "../test/sim.js";
const WHO = {
  // style family → how strongly they are drawn to it; named scale → which end
  mina: { fam: { 0: 1.7, 2: 1.5, 1: 0.8, 10: -1.6, 8: -0.7 }, ax: { space: 0.7, minimal: 0.8, calm: 0.6, sat: -0.6 } },
  otto: { fam: { 10: 1.8, 9: 1.3, 4: 0.5, 0: -1.4, 8: -1 }, ax: { sat: 0.9, warm: 0.3, geo: 0.4, light: 0.4 } },
  ines: {
    fam: { 8: 1.8, 6: 1.1, 7: 0.7, 9: -1.6, 1: -0.6 },
    ax: { light: -0.9, contrast: 0.6, calm: -0.2, patina: 0.3 },
  },
};
const D = S.data(),
  L = T.library(D.meta, D.lib, D.feat),
  run = T.engine(async (n) => (n.endsWith(".json") ? JSON.parse(S.read(n)) : new Uint8Array(S.read(n)))),
  root = new URL("../examples/", import.meta.url).pathname,
  { p, url, close } = await open();
let k = 0;
for (const [name, w] of Object.entries(WHO)) {
  const R = T.rng(500 + k),
    ax = D.meta.axes.map((a) => w.ax[a.key] || 0),
    u = (i) => {
      let z = 0.2 * L.F[i * L.cols];
      ax.forEach((v, j) => (z += v * 0.7 * L.F[i * L.cols + 1 + j]));
      const t = L.st[i];
      return z + (t >= 0 ? w.fam[L.fam[t]] || 0 : 0);
    },
    pick = (q) => ({
      k: q.k,
      a: q.a,
      b: q.b,
      p: q.p ?? null,
      c: R() < T.sig(1.2 * (u(q.a) - u(q.b))) ? 0 : 1,
      t: 1300,
      s: 1,
    }),
    sets = [];
  let hist = [];
  const q = D.quick.decks[k],
    p0 = q.pairs.map(([a, b]) => ({ k: "l", a, b })),
    r0 = p0.map(pick),
    bets = await run("bets", { hist: r0, pool: q.pool, n: 6 }),
    rb = bets.map(pick);
  hist = [...r0, ...rb];
  sets.push({ n: 1, day: "2026-01-01", q: k, plan: [...p0, ...bets], rows: hist, done: true });
  for (let n = 2; n <= 7; n++) {
    const plan = await run("plan", { hist, seed: n * 37 + k, size: 40 }),
      rows = plan.map(pick);
    hist = [...hist, ...rows];
    sets.push({ n, day: "2026-01-0" + n, f: -1, plan, rows, done: true });
  }
  await p.goto(url + "docs/icon.svg");
  await p.evaluate(
    (d) => {
      localStorage["gutpick:v1"] = d;
      localStorage["gutpick:lang"] = "en";
    },
    JSON.stringify({ prof: { startedAt: 1, seals: {} }, sets }),
  );
  await p.goto(url + "#taste");
  await p.waitForSelector(".md");
  const [md, css] = await p.evaluate(async () => {
    const b = await import("./js/base.js"),
      t = await import("./js/taste.js"),
      A = await b.read();
    return [t.tasteMd(A), t.cssOf(t.tokens(A))];
  });
  fs.mkdirSync(root + name, { recursive: true });
  fs.writeFileSync(`${root}${name}/TASTE.md`, md.replace(/ · \d{4}-\d\d-\d\d -->/, " · pretend person -->"));
  console.log(name, md.length);
  k++;
}
await close();
