// Gutpick · the statistics engine. No DOM: the page, the worker and the tests all share it.
//
// How much an image pulls you:
//   u = crowd appeal + 16 named axes (each life scene may deviate) + visual embedding + style family + style within its domain
//   P(pick left) = σ(u_left − u_right + left-hand habit)
// A Bayesian logistic model. How much weight each group of features gets is decided by your data (marginal likelihood).

export const sig = (z) => (z > 35 ? 1 : z < -35 ? 0 : 1 / (1 + Math.exp(-z)));
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (R) => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
const dot = (a, b, n) => {
  let s = 0;
  for (let i = 0; i < n; i++) s += a[i] * b[i];
  return s;
};

/* ---------- small linear algebra ---------- */
function chol(A, n) {
  // A = L·Lᵀ, reads the lower triangle only
  const L = new Float64Array(n * n);
  for (let j = 0; j < n; j++) {
    const oj = j * n;
    let s = A[oj + j];
    for (let k = 0; k < j; k++) s -= L[oj + k] * L[oj + k];
    const p = Math.sqrt(Math.max(s, 1e-12));
    L[oj + j] = p;
    for (let i = j + 1; i < n; i++) {
      const oi = i * n;
      let t = A[oi + j];
      for (let k = 0; k < j; k++) t -= L[oi + k] * L[oj + k];
      L[oi + j] = t / p;
    }
  }
  return L;
}
function fwd(L, n, b) {
  const y = Float64Array.from(b);
  for (let i = 0; i < n; i++) {
    const o = i * n;
    let s = y[i];
    for (let k = 0; k < i; k++) s -= L[o + k] * y[k];
    y[i] = s / L[o + i];
  }
  return y;
}
function bwd(L, n, b) {
  const y = Float64Array.from(b);
  for (let i = n - 1; i >= 0; i--) {
    y[i] /= L[i * n + i];
    const v = y[i],
      o = i * n;
    for (let k = 0; k < i; k++) y[k] -= L[o + k] * v;
  }
  return y;
}
function mul(A, x, n) {
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = dot(A.subarray(i * n, i * n + n), x, n);
  return y;
}

/* ---------- library ---------- */
// lib.bin: 26 bytes per image: category, hold-out flag, style (255 = none), aspect code, map tile (u16), 5 × (r, g, b, weight)
export const REC = 26;
export const aspect = (code) => Math.exp((code - 128) / 80); // width / height
export function library(meta, lib, feat) {
  const n = lib.length / REC,
    g = new Uint8Array(n),
    h = new Uint8Array(n),
    st = new Int16Array(n),
    S = meta;
  for (let i = 0; i < n; i++) {
    const o = i * REC;
    g[i] = lib[o];
    h[i] = lib[o + 1];
    st[i] = lib[o + 2] === 255 ? -1 : lib[o + 2];
  }
  const cols = 1 + S.nx + S.nw + S.np,
    F = new Float32Array(feat.length);
  for (let i = 0; i < F.length; i++) F[i] = feat[i] / S.scale;
  return {
    n,
    g,
    h,
    st,
    F,
    cols,
    nx: S.nx,
    nw: S.nw,
    np: S.np,
    cats: S.cats,
    wt: S.weight,
    scene: S.cats.map((c) => S.scenes.findIndex((s) => s.cats.includes(c))),
    ns: S.scenes.length,
    fam: S.styles.map((s) => s.fam),
    sc: S.styles.map((s) => S.cats.indexOf(s.cat)),
    nf: S.families.length,
  };
}

/* ---------- design matrix ---------- */
// Dense columns: crowd, axes, principal components. Family and style are one-hot, kept as indices.
export function build(S) {
  const { n, F, cols, nx, nw, np, g, st, fam, nf } = S,
    NC = S.cats.length,
    NS = fam.length,
    q = 1 + nx,
    B = q + np,
    f0 = B,
    s0 = f0 + nf,
    P = s0 + NS,
    X = new Float32Array(n * B),
    o0 = 1 + nx + nw;
  for (let i = 0; i < n; i++) {
    const a = i * cols,
      b = i * B;
    for (let j = 0; j <= nx; j++) X[b + j] = F[a + j];
    for (let j = 0; j < np; j++) X[b + q + j] = F[a + o0 + j];
  }
  const by = S.cats.map(() => []);
  for (let i = 0; i < n; i++) if (S.h[i] < 2) by[g[i]].push(i); // h = 2: retired, never asked again
  const E = {
    X,
    B,
    P,
    D: P + S.ns * nx + 1,
    nx,
    np,
    NC,
    n,
    g,
    by,
    q,
    f0,
    s0,
    nf,
    NS,
    k: null,
    st,
    sf: Int16Array.from(st, (t) => (t < 0 ? -1 : fam[t])),
    wt: S.wt || S.cats.map(() => 1),
  };
  E.at = Array.from(g, (c) => P + S.scene[c] * nx);
  // Scale every group so that two random images of one category differ by 1 (mean squared distance): prior variances become comparable
  const R = rng(42),
    sc = new Float64Array(5);
  let cnt = 0;
  for (let t = 0; t < 6000; t++) {
    const l = by[t % NC];
    if (l.length < 2) continue;
    const a = l[(R() * l.length) | 0],
      b = l[(R() * l.length) | 0];
    if (a === b) continue;
    cnt++;
    for (let j = 0; j < B; j++) {
      const v = X[a * B + j] - X[b * B + j];
      sc[j ? (j < q ? 1 : 2) : 0] += v * v;
    }
    if (E.sf[a] !== E.sf[b]) sc[3] += (E.sf[a] >= 0) + (E.sf[b] >= 0);
    if (st[a] !== st[b]) sc[4] += (st[a] >= 0) + (st[b] >= 0);
  }
  E.k = Array.from(sc, (v) => 1 / Math.sqrt(v / cnt || 1));
  for (let i = 0; i < n; i++) for (let j = 0; j < B; j++) X[i * B + j] *= E.k[j ? (j < q ? 1 : 2) : 0];
  return E;
}
export function diff(E, a, b, v) {
  // feature difference; only the scene block of this category is non-zero
  const { X, B, nx, D, f0, s0, sf, st, k } = E;
  v = v || new Float64Array(D);
  v.fill(0);
  const oa = a * B,
    ob = b * B;
  for (let j = 0; j < B; j++) v[j] = X[oa + j] - X[ob + j];
  if (sf[a] >= 0) v[f0 + sf[a]] += k[3];
  if (sf[b] >= 0) v[f0 + sf[b]] -= k[3];
  if (st[a] >= 0) v[s0 + st[a]] += k[4];
  if (st[b] >= 0) v[s0 + st[b]] -= k[4];
  const c = E.at[a];
  for (let j = 0; j < nx; j++) v[c + j] = v[1 + j];
  v[D - 1] = 1;
  return v;
}

/* ---------- fitting ---------- */
// Prior: crowd appeal has a positive mean (population data says so), everything else is centred on 0. th = prior sd of each group.
export const CFG = { TH0: [0.6, 0.6, 0.3, 0.4, 0.45], HS: 1.3 }; // axes, embedding, scene deviation, family, style
const A0 = 0.35,
  AS = 0.4,
  BIAS = 0.25;
function lam(E, th) {
  const l = new Float64Array(E.D),
    f = (k, a, b) => l.fill(1 / th[k] ** 2, a, b);
  f(0, 1, E.q);
  f(1, E.q, E.f0);
  f(3, E.f0, E.s0);
  f(4, E.s0, E.P);
  f(2, E.P, E.D - 1);
  l[0] = 1 / AS ** 2;
  l[E.D - 1] = 1 / BIAS ** 2;
  return l;
}
// What a verdict on one picture compares it with: the average picture of its domain
function middle(E, c) {
  if (!E.mu) E.mu = [];
  if (!E.mu[c]) {
    const m = new Float64Array(E.D),
      l = E.by[c];
    for (const i of l) {
      for (let j = 0; j < E.B; j++) m[j] += E.X[i * E.B + j] / l.length;
      if (E.sf[i] >= 0) m[E.f0 + E.sf[i]] += E.k[3] / l.length;
      if (E.st[i] >= 0) m[E.s0 + E.st[i]] += E.k[4] / l.length;
    }
    E.mu[c] = m;
  }
  return E.mu[c];
}
// notes: [{i, y, w}]. y = 1 "better than an average picture", 0 "worse"; w = how much that counts next to a pick
function remarks(E, notes) {
  return notes.map(({ i, y, w }) => {
    const m = middle(E, E.g[i]),
      v = new Float64Array(E.D),
      c = E.at[i],
      ix = [];
    for (let j = 0; j < E.B; j++) v[j] = E.X[i * E.B + j] - m[j];
    for (let j = E.f0; j < E.P; j++) v[j] = -m[j];
    if (E.sf[i] >= 0) v[E.f0 + E.sf[i]] += E.k[3];
    if (E.st[i] >= 0) v[E.s0 + E.st[i]] += E.k[4];
    for (let j = 0; j < E.nx; j++) v[c + j] = v[1 + j];
    for (let j = 0; j < E.D; j++) if (v[j]) ix.push(j);
    return { x: Float64Array.from(ix, (j) => v[j]), ix: Int32Array.from(ix), y, w };
  });
}
// "Neither" says a little about both pictures. Treasured and banned pictures say as much as a pick.
export const NEITHER = 4,
  HALF = 0.5;
export const notesOf = (hist, love = [], ban = []) => [
  ...hist
    .filter((r) => r.c === NEITHER)
    .flatMap((r) => [
      { i: r.a, y: 0, w: HALF },
      { i: r.b, y: 0, w: HALF },
    ]),
  ...love.map((i) => ({ i, y: 1, w: 1 })),
  ...ban.map((i) => ({ i, y: 0, w: 1 })),
];
function design(E, rows) {
  return rows.map((r) => {
    const v = diff(E, r.a, r.b),
      ix = [];
    for (let j = 0; j < E.D; j++) if (v[j]) ix.push(j);
    return { x: Float64Array.from(ix, (j) => v[j]), ix: Int32Array.from(ix), y: r.c === 0 ? 1 : 0 };
  });
}
function fit(E, D, th, w0) {
  // Newton steps to the MAP, then the Laplace evidence
  const n = E.D,
    l = lam(E, th),
    w = w0 ? Float64Array.from(w0) : new Float64Array(n);
  if (!w0) w[0] = A0;
  let L, ll;
  for (let it = 0; it < 20; it++) {
    const H = new Float64Array(n * n),
      G = new Float64Array(n);
    ll = 0;
    for (let j = 0; j < n; j++) {
      H[j * n + j] = l[j];
      G[j] = -l[j] * (w[j] - (j ? 0 : A0));
    }
    for (const { x, ix, y, w: q = 1 } of D) {
      const m = ix.length;
      let z = 0;
      for (let j = 0; j < m; j++) z += w[ix[j]] * x[j];
      const p = sig(z),
        s = q * p * (1 - p),
        e = q * (y - p);
      ll += q * Math.log(Math.max(y ? p : 1 - p, 1e-12));
      for (let j = 0; j < m; j++) {
        const o = ix[j] * n,
          t = s * x[j];
        G[ix[j]] += e * x[j];
        for (let k = 0; k <= j; k++) H[o + ix[k]] += t * x[k];
      }
    }
    L = chol(H, n);
    const st = bwd(L, n, fwd(L, n, G));
    let mx = 0;
    for (let j = 0; j < n; j++) {
      const q = Math.max(-1, Math.min(1, st[j]));
      w[j] += q;
      mx = Math.max(mx, Math.abs(q));
    }
    if (mx < 2e-3) break;
  }
  let ev = ll;
  for (let j = 0; j < n; j++) {
    const e = w[j] - (j ? 0 : A0);
    ev += 0.5 * Math.log(l[j]) - 0.5 * l[j] * e * e - Math.log(L[j * n + j]);
  }
  const raw = ev;
  th.forEach((t, i) => {
    ev -= 0.5 * (Math.log(t / CFG.TH0[i]) / CFG.HS) ** 2;
  }); // a weak prior on the group sizes
  return { w, L, ev, raw, th, n: D.length };
}
export function train(E, rows, prev, notes = []) {
  const use = rows.filter((r) => r.c < 2),
    D = design(E, use).concat(remarks(E, notes));
  let th = (prev && prev.th) || CFG.TH0;
  if (use.length >= 60 && !(prev && prev.tuned && use.length - prev.tuned < 60)) {
    // enough data: let each group find its own weight
    const S = D.length > 500 ? D.filter((_, i) => i % Math.ceil(D.length / 500) === 0) : D;
    let best = fit(E, S, th);
    for (let sweep = 0; sweep < 2; sweep++)
      for (let k = 0; k < th.length; k++)
        for (const f of [1.6, 0.6])
          for (;;) {
            const t = best.th.slice();
            t[k] *= f;
            if (t[k] > 4 || t[k] < 0.05) break;
            const c = fit(E, S, t, best.w);
            if (c.ev > best.ev + 0.02) best = c;
            else break;
          }
    const M = fit(E, D, best.th, best.w);
    M.tuned = use.length;
    return M;
  }
  const M = fit(E, D, th);
  M.tuned = (prev && prev.tuned) || 0;
  return M;
}
// Do these picks need a taste to explain them, or would "follows the crowd, or flips a coin" do as well? Log odds.
// People who press at random stay below 3; people with a taste pass 6 within 70 picks.
export const PROOF = 3;
export function proof(E, M, rows, notes = []) {
  const D = design(
    E,
    rows.filter((r) => r.c < 2),
  ).concat(remarks(E, notes));
  return (
    M.raw -
    fit(
      E,
      D,
      M.th.map(() => 0.02),
    ).raw
  );
}
export function predict(M, E, a, b) {
  const v = diff(E, a, b);
  let z = 0;
  for (let j = 0; j < E.D; j++) z += M.w[j] * v[j];
  const y = fwd(M.L, E.D, v);
  return sig(z / Math.sqrt(1 + (Math.PI / 8) * dot(y, y, E.D)));
}

/* ---------- choosing what to ask ---------- */
// One round of 40 = 25 to learn + 8 sealed predictions + 3 repeats (sides swapped) + 4 slow repeats.
// The learning pairs are picked one by one: the pair that most reduces uncertainty about the whole library (Bayesian V-optimal design).
export const SPLIT = { b: 8, r: 3, d: 4 };
export const key = (a, b) => Math.min(a, b) + "-" + Math.max(a, b);
const KNOWN = 0.85; // share of candidate questions about pictures whose style is known; reads families better, predicts just as well
export function plan(S, E, M, hist, seed, { size = 40, face = -1, mode = "v", skip = [] } = {}) {
  // face: only ask about one life scene. skip: pictures never to show (banned ones, and treasured ones you already judged)
  const wt = E.wt.map((w, c) => (face < 0 || S.scene[c] === face ? w : 0)),
    R = rng(seed),
    seen = new Set(),
    use = new Uint16Array(S.n),
    last = new Map(),
    done = new Set(),
    out = [],
    off = new Set(skip),
    taken = new Set(skip);
  hist.forEach((r, i) => {
    seen.add(key(r.a, r.b));
    use[r.a]++;
    use[r.b]++;
    last.set(r.a, i);
    last.set(r.b, i);
    if (r.k === "r" || r.k === "d") done.add(key(r.a, r.b));
  });
  const add = (k, a, b, flip) => {
      taken.add(a);
      taken.add(b);
      out.push(flip ? { k, a: b, b: a } : { k, a, b });
    },
    shuf = (l) => {
      l = l.slice();
      for (let i = l.length - 1; i > 0; i--) {
        const j = (R() * (i + 1)) | 0;
        [l[i], l[j]] = [l[j], l[i]];
      }
      return l;
    };
  const old = hist.filter(
    (r, i) =>
      r.k === "l" &&
      r.c < 2 &&
      hist.length - i > 24 &&
      !done.has(key(r.a, r.b)) &&
      ![r.a, r.b].some((i) => S.h[i] > 1 || off.has(i)), // retired or banned since
  );
  for (const [k, n] of [
    ["r", hist.length >= 40 ? SPLIT.r : 0],
    ["d", hist.length >= 80 ? SPLIT.d : 0],
  ])
    for (let i = 0, t = 0; i < n && t < 80 && old.length; t++) {
      const r = old.splice((R() * old.length) | 0, 1)[0];
      if (taken.has(r.a) || taken.has(r.b)) continue;
      add(k, r.a, r.b, true);
      i++;
    }
  const free = (hold) =>
    E.by.map((l) =>
      shuf(
        l.filter(
          (i) =>
            S.h[i] === hold &&
            !taken.has(i) &&
            (use[i] === 0 || (!hold && use[i] < 3 && hist.length - last.get(i) > 500)),
        ),
      ),
    );
  const cs = shuf(E.by.map((_, i) => i)),
    cb = cs.filter((c) => wt[c]),
    H = free(1);
  for (let g = 0, n = 0; g < 80 && n < SPLIT.b && cb.length; g++) {
    const v = H[cb[g % cb.length]];
    if (v.length > 1) {
      add("b", v.pop(), v.pop());
      n++;
    }
  }
  const nl = size - out.length,
    quota = new Int16Array(E.NC),
    L = free(0),
    room = L.map((l) => l.length >> 1),
    rg = shuf(cs.flatMap((c) => Array(wt[c]).fill(c))),
    ring = rg.concat(rg.some((c) => room[c]) ? [] : cs);
  for (let i = 0, k = 0, idle = 0; i < nl && idle < ring.length; k++) {
    const c = ring[k % ring.length];
    if (quota[c] < room[c]) {
      quota[c]++;
      i++;
      idle = 0;
    } else idle++;
  }
  if (!M || mode === "random") {
    for (const c of cs)
      while (quota[c] > 0) {
        add("l", L[c].pop(), L[c].pop());
        quota[c]--;
      }
  } else {
    const n = E.D,
      C = [],
      Mo = moment(E);
    for (const c of cs)
      if (quota[c]) {
        const l = [L[c]],
          st = {};
        for (const i of L[c]) if (E.st[i] >= 0) (st[E.st[i]] ||= []).push(i);
        const by = Object.values(st);
        for (let k = 0, m = Math.min(170, 60 + 40 * quota[c]); k < m; k++) {
          const q = by.length > 2 && k < m * KNOWN ? by : l, // every style equally often
            a = deal(q, R),
            b = deal(q, R);
          if (a !== b && !seen.has(key(a, b))) C.push({ c, a, b });
        }
      }
    for (const q of C) {
      const v = diff(E, q.a, q.b);
      v[n - 1] = 0;
      const p = sig(dot(M.w, v, n));
      q.s = p * (1 - p);
      q.v = v;
      q.y = bwd(M.L, n, fwd(M.L, n, v));
      q.q = dot(v, q.y, n);
      q.m = mul(Mo, q.y, n);
      q.A = dot(q.y, q.m, n);
    }
    for (let i = 0; i < nl; i++) {
      let best = null,
        bs = -1;
      for (const q of C) {
        if (q.x || quota[q.c] <= 0) continue;
        const s = (q.s * q.A) / (1 + q.s * q.q);
        if (s > bs) {
          bs = s;
          best = q;
        }
      }
      if (!best) break;
      quota[best.c]--;
      add("l", best.a, best.b, R() < 0.5);
      const k = best.y,
        al = best.s / (1 + best.s * best.q),
        kMk = best.A,
        m = best.m;
      for (const q of C) {
        if (q.x || quota[q.c] <= 0) continue;
        if (q.a === best.a || q.b === best.b || q.a === best.b || q.b === best.a) {
          q.x = 1;
          continue;
        }
        const dk = dot(q.v, k, n),
          dr = dot(q.y, m, n),
          f = al * dk;
        q.q -= f * dk;
        q.A += -2 * f * dr + f * f * kMk;
        for (let j = 0; j < n; j++) {
          q.y[j] -= f * k[j];
          q.m[j] -= f * m[j];
        }
      }
    }
  }
  if (M) for (const q of out) if (q.k === "b") q.p = +predict(M, E, q.a, q.b).toFixed(3); // the bet is written down before you see the pair
  return shuf(out.filter((q) => q.k !== "d")).concat(out.filter((q) => q.k === "d")); // slow ones last: a different way of looking
}
function moment(E) {
  if (E.M) return E.M;
  const n = E.D,
    A = new Float64Array(n * n),
    R = rng(9),
    N = 1600;
  for (let t = 0; t < N; t++) {
    const l = E.by[t % E.NC];
    if (l.length < 2) continue;
    const v = diff(E, l[(R() * l.length) | 0], l[(R() * l.length) | 0]);
    v[n - 1] = 0;
    const nz = [];
    for (let j = 0; j < n; j++) if (v[j]) nz.push(j);
    for (const i of nz) {
      const o = i * n,
        x = v[i] / N;
      for (const j of nz) A[o + j] += x * v[j];
    }
  }
  return (E.M = A);
}

/* ---------- reading your taste ---------- */
// For any feature z: among pairs of one category that clearly differ in z, how often do you take the "more z" one? Averaged over posterior draws.
export const GAP = 0.9;
// The pictures of domain list l, grouped by style: [styles where f(style) holds, the other styles]
export function sides(E, f, l) {
  const y = {},
    x = {};
  for (const i of l) if (E.st[i] >= 0) ((f(E.st[i]) ? y : x)[E.st[i]] ||= []).push(i);
  const [a, b] = [Object.values(y), Object.values(x)],
    n = (q) => q.reduce((s, v) => s + v.length, 0);
  return n(a) > 1 && n(b) > 1 ? [a, b] : null;
}
export const deal = (groups, R) => {
  const l = groups[(R() * groups.length) | 0];
  return l[(R() * l.length) | 0];
};
export function analyse(S, E, M, draws = 120) {
  const n = E.D,
    R = rng(123),
    { B, nx, f0, s0 } = E,
    W = [M.w];
  for (let d = 1; d < draws; d++) {
    const z = new Float64Array(n);
    for (let j = 0; j < n; j++) z[j] = gauss(R);
    const e = bwd(M.L, n, z);
    for (let j = 0; j < n; j++) e[j] += M.w[j];
    W.push(e);
  }
  const N = S.n,
    U = new Float32Array(N * draws);
  for (let d = 0; d < draws; d++) {
    const w = W[d],
      ws = Array.from({ length: S.ns }, (_, s) => {
        const v = new Float32Array(B);
        for (let j = 0; j < B; j++) v[j] = w[j];
        for (let j = 0; j < nx; j++) v[1 + j] += w[E.P + s * nx + j];
        return v;
      });
    for (let i = 0; i < N; i++) {
      if (S.h[i] > 1) continue;
      const v = ws[S.scene[S.g[i]]],
        o = i * B;
      let s = 0;
      for (let j = 0; j < B; j++) s += v[j] * E.X[o + j];
      if (E.sf[i] >= 0) s += w[f0 + E.sf[i]] * E.k[3];
      if (E.st[i] >= 0) s += w[s0 + E.st[i]] * E.k[4];
      U[i * draws + d] = s;
    }
  }
  const pr = [];
  for (let t = 0; pr.length < 3600 && t < 9000; t++) {
    const l = E.by[t % E.NC];
    if (l.length < 2) continue;
    const a = l[(R() * l.length) | 0],
      b = l[(R() * l.length) | 0];
    if (a !== b) pr.push([a, b]);
  }
  const Q = new Float32Array(pr.length * draws);
  pr.forEach(([a, b], k) => {
    for (let d = 0; d < draws; d++) Q[k * draws + d] = sig(U[a * draws + d] - U[b * draws + d]);
  });
  const sum = (acc, m) => {
    if (m < 12) return null;
    const v = Array.from(acc, (x) => x / m)
        .slice(1)
        .sort((a, b) => a - b),
      q = (f) => v[Math.min(v.length - 1, (f * v.length) | 0)],
      up = v.filter((x) => x > 0.5).length / v.length;
    return { p: acc[0] / m, lo: q(0.05), hi: q(0.95), wrong: Math.min(up, 1 - up) };
  };
  const read = (col, cat) => {
    const acc = new Float64Array(draws);
    let m = 0;
    for (let k = 0; k < pr.length; k++) {
      const [a, b] = pr[k];
      if (cat != null && E.g[a] !== cat) continue;
      const e = S.F[a * S.cols + col] - S.F[b * S.cols + col];
      if (Math.abs(e) < GAP) continue;
      m++;
      const o = k * draws;
      for (let d = 0; d < draws; d++) acc[d] += e > 0 ? Q[o + d] : 1 - Q[o + d];
    }
    return sum(acc, m);
  };
  const idx = Array.from({ length: nx }, (_, i) => i),
    axes = idx.map((j) => read(1 + j)),
    words = Array.from({ length: S.nw }, (_, j) => read(1 + nx + j)),
    byCat = S.cats.map((_, c) => idx.map((j) => read(1 + j, c)));
  // A style against the other styles of its domain; a family the same way, every domain counting equally.
  // Pictures are drawn style first (see `sides`), so a style with 600 pictures does not drown one with 20.
  const versus = (IN, m) => {
    const acc = new Float64Array(draws),
      Z = rng(31);
    let c = 0;
    for (let k = 0; k < m; k++) {
      const [l, o] = IN[k % IN.length],
        a = deal(l, Z) * draws,
        b = deal(o, Z) * draws;
      c++;
      for (let d = 0; d < draws; d++) acc[d] += sig(U[a + d] - U[b + d]);
    }
    return sum(acc, c);
  };
  const split = (f, l) => sides(E, f, l);
  const styles = S.fam.map((_, t) => {
    const q = split((k) => k === t, E.by[S.sc[t]]);
    return q && versus([q], 150);
  });
  const fs = Array.from({ length: S.nf }, (_, f) => E.by.map((l) => split((k) => S.fam[k] === f, l))),
    fams = fs.map((q) => {
      q = q.filter(Boolean);
      return q.length ? versus(q, 480) : null;
    });
  const famScene = Array.from({ length: S.ns }, (_, s) =>
    fs.map((q) => {
      q = q.filter((x, c) => x && S.scene[c] === s);
      return q.length ? versus(q, 240) : null;
    }),
  );
  for (const l of [axes, words, byCat.flat(), styles, fams, famScene.flat()]) sure(l);
  const mean = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    let s = 0;
    for (let d = 1; d < draws; d++) s += U[i * draws + d];
    mean[i] = s / (draws - 1);
  }
  let sc = 0,
    sv = 0;
  for (const [a, b] of pr) {
    const u = mean[a] - mean[b],
      v = M.w[0] * (E.X[a * B] - E.X[b * B]);
    sv += u * u;
    sc += u * v;
  } // how much of your taste is the crowd's
  return {
    axes,
    words,
    byCat,
    styles,
    fams,
    famScene,
    crowd: read(0),
    share: Math.max(0, Math.min(1, sc / (sv || 1))),
    mean,
  };
}
function sure(list) {
  const L = list.filter(Boolean).sort((a, b) => a.wrong - b.wrong);
  let s = 0;
  L.forEach((r) => (r.sure = false));
  for (let i = 0; i < L.length; i++) {
    s += L[i].wrong;
    if (s / (i + 1) > 0.05) break;
    L[i].sure = L[i].wrong < 0.1;
  }
} // of everything marked sure, at most 5% should point the wrong way

/* ---------- checking ourselves ---------- */
export function wilson(k, n, z = 1.96) {
  if (!n) return [0, 1];
  const p = k / n,
    q = 1 + (z * z) / n,
    c = (p + (z * z) / (2 * n)) / q,
    h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / q;
  return [Math.max(0, c - h), Math.min(1, c + h)];
}
const tally = (L) => {
  const k = L.filter(Boolean).length,
    n = L.length;
  return { k, n, p: n ? k / n : 0, ci: wilson(k, n) };
};
export const isBet = (r) => r.k === "b" && r.c < 2 && r.p != null,
  hit = (r) => r.p > 0.5 === (r.c === 0);
export const blind = (hist) => tally(hist.filter(isBet).map(hit));
export function again(hist, kind) {
  const m = new Map(),
    L = [];
  for (const r of hist) {
    if (r.c > 1) continue;
    const w = r.c === 0 ? r.a : r.b,
      id = key(r.a, r.b);
    if (r.k === "r" || r.k === "d") {
      if (r.k === kind && m.has(id)) L.push({ same: m.get(id) === w, was: m.get(id), now: w });
    } else m.set(id, w);
  }
  return Object.assign(tally(L.map((x) => x.same)), { list: L });
}
export const ceiling = (same) => (same <= 0.5 ? 0.5 : (1 + Math.sqrt(2 * same - 1)) / 2); // your own consistency caps how well anyone can predict you
export const learn = (hist) => hist.filter((r) => (r.k === "l" || r.k === "b") && r.c < 2);

/* ---------- the engine: the page only ever talks to this ---------- */
export function engine(get) {
  // get(name) → Promise of parsed JSON or Uint8Array
  let S,
    E,
    M = null,
    A = null,
    at = -1,
    ready = null;
  const init = async () => {
    const [m, l, f] = await Promise.all([get("meta.json"), get("lib.bin"), get("features.bin")]);
    S = library(m, l, new Int8Array(f.buffer, f.byteOffset, f.length));
    E = build(S);
  };
  // a = {hist, love, ban}: your picks, the pictures you treasured, the ones you never want to see again
  const fitTo = ({ hist, love, ban }) => {
    const L = learn(hist),
      N = notesOf(hist, love, ban);
    if (L.length < 16) return (M = null);
    let k = L.length;
    for (const r of L) k = (Math.imul(k, 31) + r.a * 3 + r.b * 7 + r.c) | 0;
    for (const r of N) k = (Math.imul(k, 31) + r.i * 5 + r.y) | 0;
    if (!M || M.at !== k) {
      M = train(E, L, M && L.length >= M.pairs ? M : null, N);
      M.at = k;
      M.pairs = L.length;
    }
    return M;
  };
  const F = (i, c) => S.F[i * S.cols + c];
  const analysis = (a) => {
    const m = fitTo(a);
    if (!m) return null;
    if (at === m.at) return A;
    const R = analyse(S, E, m),
      rows = learn(a.hist),
      odds = proof(E, m, rows, notesOf(a.hist, a.love, a.ban)),
      off = new Set(a.ban),
      fine = (i) => S.h[i] < 2 && !off.has(i),
      won = [...new Set([...(a.love || []), ...rows.map((r) => (r.c ? r.b : r.a))])].filter(fine);
    R.wordArt = R.words.map((_, j) =>
      won
        .slice()
        .sort((x, y) => F(y, 1 + S.nx + j) - F(x, 1 + S.nx + j))
        .slice(0, 6),
    );
    const cr = rows
        .map((r) => ({ w: r.c ? r.b : r.a, l: r.c ? r.a : r.b }))
        .map((r) => ({ ...r, d: F(r.w, 0) - F(r.l, 0) })),
      ag = cr.filter((r) => Math.abs(r.d) > 0.5);
    R.crowdRaw = { k: ag.filter((r) => r.d > 0).length, n: ag.length };
    R.proof = odds;
    if (odds < PROOF)
      for (const l of [R.axes, R.words, R.styles, R.fams, R.byCat.flat(), R.famScene.flat()])
        for (const x of l) if (x) x.sure = false;
    R.rebel = cr
      .filter((r) => fine(r.w) && fine(r.l))
      .sort((x, y) => x.d - y.d)
      .slice(0, 8);
    R.th = m.th;
    R.shown = Array(S.fam.length).fill(0);
    R.took = Array(S.fam.length).fill(0);
    for (const r of rows.concat(a.hist.filter((r) => r.c === NEITHER)))
      for (const [i, y] of [
        [r.a, r.c === 0],
        [r.b, r.c === 1],
      ]) {
        const t = S.st[i];
        if (t >= 0) {
          R.shown[t]++;
          if (y) R.took[t]++;
        }
      }
    R.styles.forEach((r, t) => {
      if (r && !(R.shown[t] >= 3 && (R.took[t] / R.shown[t] - 0.5) * (r.p - 0.5) > 0)) r.sure = false;
    }); // a style verdict also needs direct evidence
    at = m.at;
    return (A = R);
  };
  const ops = {
    warm: () => true,
    plan: (a) =>
      plan(S, E, fitTo(a), a.hist, a.seed, {
        size: a.size,
        face: a.face ?? -1,
        skip: [...(a.love || []), ...(a.ban || [])],
      }),
    read: (a) => analysis(a),
    // Quick test: of these candidate pairs, the ones the model is most certain about, with the bet attached
    bets: (a) => {
      const m = fitTo(a),
        off = new Set([...(a.love || []), ...(a.ban || []), ...a.hist.flatMap((r) => [r.a, r.b])]);
      return a.pool
        .filter((q) => !q.some((i) => off.has(i) || S.h[i] > 1))
        .map(([x, y]) => ({ k: "b", a: x, b: y, p: m ? +predict(m, E, x, y).toFixed(3) : null }))
        .sort((p, q) => Math.abs((q.p ?? 0.5) - 0.5) - Math.abs((p.p ?? 0.5) - 0.5))
        .slice(0, a.n);
    },
    // Never-seen images the model expects you to love, spread over categories; hold-out images stay hidden
    discover: (a) => {
      const R = analysis(a);
      if (!R) return null;
      const no = new Set(a.hist.flatMap((r) => [r.a, r.b]).concat(a.skip || [], a.love || [], a.ban || [])),
        cs = a.cats?.length ? a.cats : S.cats.map((_, c) => c),
        out = [],
        L = cs.map((c) => E.by[c].filter((i) => S.h[i] === 0 && !no.has(i)).sort((x, y) => R.mean[y] - R.mean[x]));
      for (let k = 0; out.length < a.n && k < a.n; k++)
        for (const l of L) if (l[k] != null && out.length < a.n) out.push(l[k]);
      return out;
    },
    // Pictures of the same domain that look most like this one. Hold-out images stay hidden
    near: (a) => {
      const off = new Set(a.ban || []),
        c0 = 1 + S.nx + S.nw,
        len = (i) => {
          let s = 0;
          for (let j = 0; j < S.np; j++) s += F(i, c0 + j) ** 2;
          return Math.sqrt(s) || 1;
        },
        l = len(a.i);
      return E.by[S.g[a.i]]
        .filter((i) => i !== a.i && S.h[i] === 0 && !off.has(i))
        .map((i) => {
          let s = 0;
          for (let j = 0; j < S.np; j++) s += F(i, c0 + j) * F(a.i, c0 + j);
          return [i, s / len(i) / l];
        })
        .sort((p, q) => q[1] - p[1])
        .slice(0, a.n || 6)
        .map((p) => p[0]);
    },
    // Score outside images from their predicted features. v = [crowd, axes, words, components], fam and style = probabilities
    judge: (a) => {
      const m = fitTo(a);
      if (!m) return null;
      const R = analysis(a),
        off = new Set(a.ban),
        won = [...new Set([...(a.love || []), ...learn(a.hist).map((r) => (r.c ? r.b : r.a))])].filter(
          (i) => S.h[i] < 2 && !off.has(i),
        ),
        pc = 1 + S.nx + S.nw;
      return a.items.map(({ c, v, fam, style }) => {
        const s = S.scene[c],
          x = (j) => v[j < E.q ? j : j + S.nw] * E.k[j ? (j < E.q ? 1 : 2) : 0],
          part = [];
        let u = 0;
        for (let j = 0; j < E.B; j++) {
          const w = m.w[j] + (j >= 1 && j < E.q ? m.w[E.P + s * E.nx + j - 1] : 0),
            z = w * x(j);
          u += z;
          if (j < E.q) part.push(z);
        }
        for (let j = 0; j < S.nf; j++) u += m.w[E.f0 + j] * E.k[3] * fam[j];
        for (const [t, p] of style) u += m.w[E.s0 + t] * E.k[4] * p;
        const like = (i) => {
          let p = 0,
            q = 0,
            r = 0;
          for (let j = 0; j < S.np; j++) {
            const a = v[pc + j],
              b = F(i, pc + j);
            p += a * b;
            q += a * a;
            r += b * b;
          }
          return p / Math.sqrt(q * r || 1);
        };
        return {
          c,
          u,
          win: E.by[c].reduce((t, i) => t + sig(u - R.mean[i]), 0) / E.by[c].length,
          part,
          sign: v.slice(0, E.q).map(Math.sign),
          near: won
            .filter((i) => E.g[i] === c)
            .map((i) => [i, like(i)])
            .sort((p, q) => q[1] - p[1])
            .slice(0, 3)
            .map((p) => p[0]),
        };
      });
    },
  };
  return async (op, a) => {
    await (ready ||= init().catch((e) => {
      ready = null;
      throw e;
    }));
    if (!ops[op]) throw new Error("unknown op " + op);
    return ops[op](a || {});
  };
}
