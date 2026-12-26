// Pretend people. Each has a known taste, so we can check whether the engine finds it.
import fs from "node:fs";
import * as T from "../js/core.js";
export const read = (n) => fs.readFileSync(new URL("../data/" + n, import.meta.url));
const J = (n) => JSON.parse(read(n));
export const data = () => {
  const f = read("features.bin");
  return {
    meta: J("meta.json"),
    lib: new Uint8Array(read("lib.bin")),
    feat: new Int8Array(f.buffer, f.byteOffset, f.length),
    quick: J("quick.json"),
  };
};
export function person(D, L, seed, { noise = 1, fam = 1.3, axes = 0.5, crowd = 0.3, scene = 0.25 } = {}) {
  const R = T.rng(seed),
    g = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R()),
    f = D.meta.families.map(() => g() * fam * 0.7),
    x = Array.from({ length: L.nx }, () => g() * axes),
    sx = Array.from({ length: L.ns }, () => Array.from({ length: L.nx }, () => g() * axes * scene)),
    st = L.fam.map(() => g() * 0.45),
    cr = crowd * (0.4 + R());
  const u = (i) => {
    const o = i * L.cols,
      s = L.scene[L.g[i]];
    let z = cr * L.F[o];
    for (let j = 0; j < L.nx; j++) z += (x[j] + sx[s][j]) * L.F[o + 1 + j];
    const t = L.st[i];
    if (t >= 0) {
      z += st[t];
      if (L.fam[t] >= 0) z += f[L.fam[t]];
    }
    return z / noise;
  };
  return {
    u,
    fam: f,
    R,
    pick: (q) => ({ k: q.k, a: q.a, b: q.b, p: q.p ?? null, c: R() < T.sig(u(q.a) - u(q.b)) ? 0 : 1, t: 1200 }),
    p: (a, b) => T.sig(u(a) - u(b)),
  };
}
// How often a style family beats the other styles of its domain, every domain and every style counting equally:
// what "really likes" means for the pretend person
export function truth(D, L, E, who, n = 1200) {
  const R = T.rng(5);
  return D.meta.families.map((_, f) => {
    const q = E.by.map((l) => T.sides(E, (k) => L.fam[k] === f, l)).filter(Boolean);
    let s = 0;
    for (let k = 0; k < n; k++) {
      const [a, b] = q[k % q.length];
      s += who.p(T.deal(a, R), T.deal(b, R));
    }
    return s / n;
  });
}
// The same person with every button in reach: "neither" when both pictures leave them cold, treasure and never-again at the extremes
export function presser(D, L, E, who, { cold = 0.3, hot = 0.96, hate = 0.03 } = {}) {
  const cut = E.by.map((l) => {
      const v = l.map(who.u).sort((a, b) => a - b),
        q = (f) => v[(f * (v.length - 1)) | 0];
      return [q(cold), q(hot), q(hate)];
    }),
    love = [],
    ban = [];
  return {
    ...who,
    love,
    ban,
    pick: (q) => {
      const [c, h, n] = cut[L.g[q.a]],
        r = who.pick(q);
      for (const i of [q.a, q.b]) {
        if (who.u(i) > h && !love.includes(i)) love.push(i);
        if (who.u(i) < n && !ban.includes(i)) ban.push(i);
      }
      return who.u(q.a) < c && who.u(q.b) < c ? { ...r, c: T.NEITHER } : r;
    },
  };
}
export async function quick(D, run, who, deck = 0) {
  const q = D.quick.decks[deck],
    r = q.pairs.map(([a, b]) => who.pick({ k: "l", a, b })),
    extra = q.pool.slice(6).map(([a, b]) => ({ k: "l", a, b }));
  while (T.learn(r).length < 16 && extra.length) r.push(who.pick(extra.pop())); // the page also asks a few more
  const bets = await run("bets", { hist: r, love: who.love, ban: who.ban, pool: q.pool, n: 6 });
  return { hist: [...r, ...bets.map(who.pick)], plan: [...q.pairs.map(([a, b]) => ({ k: "l", a, b })), ...bets] };
}
