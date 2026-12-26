// How good is the reading, really? Pretend people with known tastes. node test/accuracy.js [people] [first seed]
import * as T from "../js/core.js";
import * as S from "./sim.js";
const N = +process.argv[2] || 24,
  S0 = +process.argv[3] || 100,
  D = S.data(),
  L = T.library(D.meta, D.lib, D.feat),
  E = T.build(L),
  at = [30, 70, 150, 270],
  R = Object.fromEntries(at.map((n) => [n, { top1: 0, top3: 0, rank: 0, hit: 0, best: 0, m: 0 }]));
for (let s = 0; s < N; s++) {
  const run = T.engine(async (n) => (n.endsWith(".json") ? JSON.parse(S.read(n)) : new Uint8Array(S.read(n)))),
    w = S.person(D, L, S0 + s),
    tr = S.truth(D, L, E, w),
    order = tr
      .map((v, f) => [v, f])
      .sort((a, b) => b[0] - a[0])
      .map((x) => x[1]);
  let hist = (await S.quick(D, run, w, s % D.quick.decks.length)).hist;
  const Z = T.rng(900 + s),
    test = [];
  for (let t = 0; test.length < 400; t++) {
    const l = E.by[t % E.NC].filter((i) => L.h[i] === 1),
      a = l[(Z() * l.length) | 0],
      b = l[(Z() * l.length) | 0];
    if (a !== b) test.push([a, b]);
  }
  for (const n of at) {
    for (let k = 0; hist.length < n; k++)
      hist = [...hist, ...(await run("plan", { hist, seed: s * 50 + hist.length, size: 40 })).map(w.pick)];
    const A = await run("read", { hist }),
      f = A.fams
        .map((x, j) => [x?.p ?? 0, j])
        .sort((a, b) => b[0] - a[0])
        .map((x) => x[1]),
      r = R[n],
      M = T.train(E, T.learn(hist));
    r.top1 += f[0] === order[0];
    r.top3 += order.slice(0, 3).includes(f[0]);
    r.rank += order.indexOf(f[0]) + 1;
    for (const [a, b] of test) {
      const p = w.p(a, b),
        g = T.predict(M, E, a, b) > 0.5;
      r.hit += g ? p : 1 - p;
      r.best += Math.max(p, 1 - p);
      r.m++;
    }
  }
}
console.log(
  `${N} pretend people, never-seen pairs. "ceiling" is a perfect reader: people are not fully consistent, so nobody can reach 100%.`,
);
console.table(
  Object.fromEntries(
    at.map((n) => [
      n + " picks",
      {
        "named their real favourite style": Math.round((R[n].top1 / N) * 100) + "%",
        "named one of their real top 3": Math.round((R[n].top3 / N) * 100) + "%",
        "guesses right": ((R[n].hit / R[n].m) * 100).toFixed(1) + "%",
        ceiling: ((R[n].best / R[n].m) * 100).toFixed(1) + "%",
      },
    ]),
  ),
);
