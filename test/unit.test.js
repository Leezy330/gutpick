// npm test. No dependencies, about a minute.
import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../js/core.js";
import * as S from "./sim.js";
import { pack, unpack } from "../js/code.js";
const D = S.data(),
  L = T.library(D.meta, D.lib, D.feat),
  E = T.build(L),
  run = T.engine(async (n) => (n.endsWith(".json") ? JSON.parse(S.read(n)) : new Uint8Array(S.read(n))));

test("the library is consistent", () => {
  assert.equal(D.feat.length, L.n * L.cols);
  assert.ok(D.meta.n === L.n);
  for (let i = 0; i < L.n; i++) {
    assert.ok(L.g[i] < L.cats.length);
    if (L.st[i] >= 0) assert.equal(L.sc[L.st[i]], L.g[i], `image ${i}: its style belongs to another domain`);
  }
  for (const c of E.by) assert.ok(c.length > 40, "every domain needs pictures");
});
test("quick decks are fair: right shape, no repeats, both pictures from one domain", () => {
  for (const d of D.quick.decks) {
    const ids = d.pairs.flat();
    assert.equal(d.pairs.length, 24);
    assert.equal(new Set(ids).size, 48);
    for (const [a, b] of [...d.pairs, ...d.pool]) {
      assert.equal(L.g[a], L.g[b]);
      assert.ok(L.h[a] < 2 && L.h[b] < 2);
    }
  }
});
test("a round never repeats a pair, mixes no domains and seals its predictions", async () => {
  const w = S.person(D, L, 3),
    q = await S.quick(D, run, w);
  let hist = q.hist;
  const seen = new Set(hist.map((r) => T.key(r.a, r.b)));
  for (let n = 0; n < 3; n++) {
    const p = await run("plan", { hist, seed: 100 + n, size: 40 });
    assert.equal(p.length, 40);
    for (const x of p) {
      assert.equal(L.g[x.a], L.g[x.b]);
      if (x.k === "l" || x.k === "b") {
        assert.ok(!seen.has(T.key(x.a, x.b)), "pair shown twice");
        seen.add(T.key(x.a, x.b));
      }
      if (x.k === "b") {
        assert.ok(x.p > 0 && x.p < 1);
        assert.ok(L.h[x.a] === 1 && L.h[x.b] === 1, "bets use held-out pictures only");
      }
      if (x.k === "l") assert.ok(!L.h[x.a] && !L.h[x.b], "learning never touches held-out pictures");
    }
    hist = [...hist, ...p.map(w.pick)];
  }
});
test("a round about one part of life stays there", async () => {
  const w = S.person(D, L, 4),
    q = await S.quick(D, run, w),
    p = await run("plan", { hist: q.hist, seed: 1, size: 40, face: 1 });
  for (const x of p) if (x.k !== "r" && x.k !== "d") assert.equal(L.scene[L.g[x.a]], 1);
});
test("someone who picks at random is not told they have a taste", async () => {
  const R = T.rng(77),
    w = { pick: (q) => ({ ...q, c: R() < 0.5 ? 0 : 1, t: 900 }) },
    q = await S.quick(D, run, w);
  let hist = q.hist;
  for (let n = 0; n < 4; n++) hist = [...hist, ...(await run("plan", { hist, seed: 40 + n, size: 40 })).map(w.pick)];
  const A = await run("read", { hist }),
    sure = [...A.axes, ...A.words, ...A.fams].filter((x) => x?.sure).length;
  assert.ok(sure <= 4, `${sure} confident claims about random picks`);
});
test("share codes survive a round trip and reject rubbish", () => {
  const like = { nf: 12, nx: 16, decks: 8 },
    x = {
      deck: 3,
      picks: Array.from({ length: 24 }, (_, i) => ((i * 7) % 3 ? 1 : 0)),
      fams: Array.from({ length: 12 }, (_, i) => i / 11),
      axes: Array(16).fill(0.5),
      crowd: 0.6,
      said: 4,
      n: 270,
      name: "米娅 & <b>Co",
    },
    c = pack(x),
    y = unpack(c, like);
  assert.ok(c.length < 90);
  assert.deepEqual([y.deck, y.picks, y.said, y.n, y.name], [3, x.picks, 4, 270, "米娅 & bCo"]);
  y.fams.forEach((v, i) => assert.ok(Math.abs(v - x.fams[i]) < 0.003));
  for (const b of ["", "x", c.slice(0, 9), "<script>", "A".repeat(500), pack({ ...x, deck: 9 })])
    assert.equal(unpack(b, like), null);
});
test("judge ranks library pictures the way the engine does", async () => {
  const w = S.person(D, L, 8),
    q = await S.quick(D, run, w);
  let hist = q.hist;
  for (let n = 0; n < 3; n++) hist = [...hist, ...(await run("plan", { hist, seed: 9 + n, size: 40 })).map(w.pick)];
  const c = L.cats.indexOf("interior"),
    l = E.by[c].slice(0, 60),
    fam = (i) => D.meta.families.map((_, f) => +(E.sf[i] === f)),
    R = await run("judge", {
      hist,
      items: l.map((i) => ({
        c,
        v: Array.from(L.F.subarray(i * L.cols, (i + 1) * L.cols)),
        fam: fam(i),
        style: L.st[i] >= 0 ? [[L.st[i], 1]] : [],
      })),
    }),
    A = await run("read", { hist });
  const o = l.map((i, k) => [A.mean[i], R[k].u]),
    m = (k) => o.reduce((s, x) => s + x[k], 0) / o.length,
    a = m(0),
    b = m(1),
    cov = o.reduce((s, x) => s + (x[0] - a) * (x[1] - b), 0),
    r = cov / Math.sqrt(o.reduce((s, x) => s + (x[0] - a) ** 2, 0) * o.reduce((s, x) => s + (x[1] - b) ** 2, 0));
  assert.ok(r > 0.97, "correlation " + r.toFixed(3));
  assert.ok(R.every((x) => x.win >= 0 && x.win <= 1));
});
