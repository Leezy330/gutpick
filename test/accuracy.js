// How good is the reading, really? Pretend people with known tastes. node test/accuracy.js [people] [first seed] [mode]
// mode: picks = only ever pick one of the two (default); all = also "neither", treasure and never-again;
//       deaf = the same presses as "all", but the engine is not told about them (to see what those buttons are worth)
import * as T from "../js/core.js";
import * as S from "./sim.js";
import { fork } from "node:child_process";
import os from "node:os";
const N = +process.argv[2] || 24,
  S0 = +process.argv[3] || 100,
  MODE = process.argv[4] || "picks",
  PART = process.argv[5]?.split("/").map(Number), // a child process does every n-th person
  D = S.data(),
  L = T.library(D.meta, D.lib, D.feat),
  E = T.build(L),
  at = [30, 70, 150, 270],
  R = Object.fromEntries(at.map((n) => [n, { top1: 0, top3: 0, rank: 0, hit: 0, best: 0, m: 0 }]));
if (!PART) {
  // several people at once, one process each
  const n = Math.max(1, Math.min(N, os.cpus().length - 1)),
    parts = await Promise.all(
      Array.from(
        { length: n },
        (_, k) =>
          new Promise((ok, no) => {
            const c = fork(new URL(import.meta.url).pathname, [N, S0, MODE, k + "/" + n]);
            c.on("message", ok);
            c.on("exit", (e) => e && no(Error("a part failed")));
          }),
      ),
    );
  for (const q of parts) for (const n of at) for (const k in R[n]) R[n][k] += q[n][k];
}
for (let s = PART ? PART[0] : N; s < N; s += PART[1]) {
  const run = T.engine(async (n) => (n.endsWith(".json") ? JSON.parse(S.read(n)) : new Uint8Array(S.read(n)))),
    w0 = S.person(D, L, S0 + s),
    w = MODE === "picks" ? w0 : S.presser(D, L, E, w0),
    mark = () => (MODE === "all" ? { love: w.love, ban: w.ban } : { ban: w.ban }),
    heard = (h) => (MODE === "deaf" ? h.map((r) => (r.c === T.NEITHER ? { ...r, c: 3 } : r)) : h),
    tr = S.truth(D, L, E, w),
    order = tr
      .map((v, f) => [v, f])
      .sort((a, b) => b[0] - a[0])
      .map((x) => x[1]);
  let hist = heard((await S.quick(D, run, w, s % D.quick.decks.length)).hist);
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
      hist = [
        ...hist,
        ...heard((await run("plan", { hist, ...mark(), seed: s * 50 + hist.length, size: 40 })).map(w.pick)),
      ];
    const A = await run("read", { hist, ...(MODE === "deaf" ? {} : mark()) }),
      f = A.fams
        .map((x, j) => [x?.p ?? 0, j])
        .sort((a, b) => b[0] - a[0])
        .map((x) => x[1]),
      r = R[n],
      M = T.train(E, T.learn(hist), null, MODE === "all" ? T.notesOf(hist, w.love, w.ban) : []);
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
if (PART) {
  await new Promise((ok) => process.send(R, ok));
  process.exit(0);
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
