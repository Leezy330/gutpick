// A box of simple 3D things and places, used by art.js (rendered styles) and comic.js (comic pages). Everything is built from basic shapes.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { TeapotGeometry } from "three/addons/geometries/TeapotGeometry.js";
export const rng = (s) => {
  s = Math.imul(s + 77, 2654435761) | 0;
  return () => ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
};
export const env = { mat: null, r: rng(1), puff: 0.12, seg: 1 }; // the current material maker, random source, and how rounded boxes are
const M = (g, c, o = {}) => {
    const m = new T.Mesh(g, env.mat(c, o));
    m.castShadow = m.receiveShadow = true;
    return m;
  },
  V = (x, y) => new T.Vector2(x, y),
  q = (n) => Math.max(4, Math.round(n * env.seg)),
  pick = (l) => l[Math.floor(env.r() * l.length) % l.length],
  u = (a, b) => a + (b - a) * env.r();
export const G = (...k) => {
    const g = new T.Group();
    k.flat(4)
      .filter(Boolean)
      .forEach((x) => g.add(x));
    return g;
  },
  at = (m, x = 0, y = 0, z = 0, s = 1, ry = 0) => {
    m.position.set(x, y, z);
    m.scale.multiplyScalar(s);
    m.rotation.y += ry;
    return m;
  },
  rot = (m, x, y, z) => {
    m.rotation.set(x, y, z);
    return m;
  };
const up = (m, y, z = 0) => {
  m.position.set(0, y, z);
  return G(m);
}; // stands on the ground, whatever moves it later
export const box = (w, h, d, c, o = {}) =>
    up(
      M(
        env.puff
          ? new RoundedBoxGeometry(
              w,
              h,
              d,
              env.seg < 1 ? 1 : 4,
              Math.min(w, h, d) * Math.min(0.49, o.b ?? env.puff * 1.6),
            )
          : new T.BoxGeometry(w, h, d),
        c,
        o,
      ),
      h / 2,
    ),
  cyl = (a, b, h, c, o = {}) => up(M(new T.CylinderGeometry(a, b, h, o.n || q(40)), c, o), h / 2),
  cone = (r, h, c, o = {}) => up(M(new T.ConeGeometry(r, h, o.n || q(40)), c, o), h / 2),
  sph = (r, c, o = {}) =>
    M(env.seg < 1 ? new T.IcosahedronGeometry(r, o.d ?? 1) : new T.SphereGeometry(r, 48, 32), c, o),
  cap = (r, l, c, o = {}) => up(M(new T.CapsuleGeometry(r, l, 12, q(32)), c, o), l / 2 + r),
  lathe = (p, c, o = {}) =>
    M(
      new T.LatheGeometry(
        o.raw
          ? p.map((a) => V(...a))
          : new T.SplineCurve(p.map((a) => V(...a))).getPoints(q(60)).map((a) => V(Math.max(0, a.x), a.y)),
        q(64),
      ),
      c,
      o,
    ),
  tube = (p, r, c, o = {}) =>
    M(new T.TubeGeometry(new T.CatmullRomCurve3(p.map((a) => new T.Vector3(...a))), q(60), r, q(20)), c, o),
  tor = (R, r, c, o = {}) => M(new T.TorusGeometry(R, r, q(28), q(72), o.arc || Math.PI * 2), c, o);
export const ext = (pts, d, c, o = {}) => {
  const s = pts instanceof T.Shape ? pts : new T.Shape(pts.map((a) => V(...a))),
    b = o.bevel ?? env.puff;
  return up(
    M(
      new T.ExtrudeGeometry(s, {
        depth: d,
        bevelEnabled: b > 0,
        bevelSize: b,
        bevelThickness: o.thick ?? b,
        bevelSegments: o.bs || 10,
        curveSegments: q(28),
      }),
      c,
      o,
    ),
    0,
    -d / 2,
  );
};
export const heart = () => {
    const s = new T.Shape();
    s.moveTo(0, -0.7);
    s.bezierCurveTo(-1.2, 0.1, -0.75, 0.95, 0, 0.42);
    s.bezierCurveTo(0.75, 0.95, 1.2, 0.1, 0, -0.7);
    return s;
  },
  star = (n = 5, a = 1, b = 0.5) => {
    const s = new T.Shape();
    for (let i = 0; i <= n * 2; i++) {
      const t = (i / n) * Math.PI + Math.PI / 2,
        r = i % 2 ? b : a;
      s[i ? "lineTo" : "moveTo"](Math.cos(t) * r, Math.sin(t) * r);
    }
    return s;
  },
  flowerS = (n = 6) => {
    const s = new T.Shape();
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * Math.PI * 2,
        r = 0.72 + 0.26 * Math.cos(n * t);
      s[i ? "lineTo" : "moveTo"](Math.cos(t) * r, Math.sin(t) * r);
    }
    return s;
  };
/* ---------- things: each takes a palette p = [main, second, accent, light, dark] ---------- */
export const O = {
  house: (p) =>
    G(
      box(1.5, 1.1, 1.3, p[3]),
      at(
        ext(
          [
            [-0.98, 0],
            [0, 0.82],
            [0.98, 0],
          ],
          1.5,
          p[0],
          { bevel: 0.04 },
        ),
        0,
        1.08,
        0,
      ),
      at(box(0.34, 0.62, 0.1, p[2]), 0, 0, 0.66),
      [-1, 1].map((e) => at(box(0.28, 0.3, 0.08, p[1]), e * 0.47, 0.5, 0.66)),
      at(box(0.2, 0.5, 0.2, p[4]), 0.45, 1.45, -0.2),
    ),
  tree: (p) =>
    G(
      cyl(0.09, 0.13, 0.9, p[4]),
      at(sph(0.55, p[0]), 0, 1.25, 0),
      at(sph(0.4, p[1]), 0.38, 1.05, 0.1),
      at(sph(0.38, p[0]), -0.36, 1.02, 0.12),
      at(sph(0.32, p[1]), 0.05, 1.65, 0.05),
    ),
  pine: (p) =>
    G(
      cyl(0.09, 0.12, 0.5, p[4]),
      at(cone(0.72, 0.9, p[0], { n: 9 }), 0, 0.4),
      at(cone(0.56, 0.8, p[1], { n: 9 }), 0, 0.9),
      at(cone(0.38, 0.7, p[0], { n: 9 }), 0, 1.4),
    ),
  cypress: (p) => {
    const s = sph(0.34, p[0]);
    s.scale.set(1, 3.1, 1);
    return G(cyl(0.06, 0.08, 0.3, p[4]), at(s, 0, 1.25));
  },
  palm: (p) =>
    G(
      tube(
        [
          [0, 0, 0],
          [0.12, 1, 0],
          [0.05, 2, 0],
          [-0.18, 2.9, 0],
        ],
        0.085,
        p[4],
      ),
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * 6.283,
          s = new T.Shape();
        s.moveTo(0, 0);
        s.quadraticCurveTo(0.55, 0.24, 1.25, 0);
        s.quadraticCurveTo(0.55, -0.24, 0, 0);
        const g = new T.ShapeGeometry(s, 14),
          P = g.attributes.position;
        for (let j = 0; j < P.count; j++) P.setZ(j, 0.32 * P.getX(j) - 0.62 * P.getX(j) ** 2);
        g.computeVertexNormals();
        const m = M(g, i % 2 ? p[0] : p[1], { side: T.DoubleSide });
        m.rotation.set(-Math.PI / 2, 0, a);
        return at(m, -0.18, 2.9, 0);
      }),
    ),
  cactus: (p) =>
    G(
      cap(0.3, 1.3, p[0]),
      at(
        tube(
          [
            [0, 0, 0],
            [0.4, 0, 0],
            [0.55, 0.15, 0],
            [0.55, 0.6, 0],
          ],
          0.15,
          p[0],
        ),
        0.2,
        0.8,
      ),
      at(sph(0.15, p[0]), 0.75, 1.4),
      at(
        tube(
          [
            [0, 0, 0],
            [-0.4, 0, 0],
            [-0.52, 0.15, 0],
            [-0.52, 0.4, 0],
          ],
          0.13,
          p[0],
        ),
        -0.2,
        0.55,
      ),
      at(sph(0.13, p[0]), -0.72, 0.95),
      at(ext(flowerS(5), 0.04, p[2], { bevel: 0.05 }), 0, 1.98, 0, 0.2),
    ),
  mushroom: (p) =>
    G(
      lathe(
        [
          [0, 0],
          [0.24, 0],
          [0.2, 0.3],
          [0.16, 0.7],
          [0, 0.72],
        ],
        p[3],
      ),
      at(
        lathe(
          [
            [0.05, 0.0],
            [0.72, -0.06],
            [0.7, 0.16],
            [0.42, 0.5],
            [0, 0.6],
          ],
          p[0],
        ),
        0,
        0.62,
      ),
      [
        [0.3, 1.08, 0.3],
        [-0.34, 1.0, 0.3],
        [0.02, 1.2, 0.1],
        [0.46, 0.92, -0.1],
        [-0.1, 0.95, 0.52],
      ].map(([x, y, z]) => at(sph(0.09, p[3]), x, y, z)),
    ),
  cloud: (p) =>
    G(
      [
        [0, 0.35, 0, 0.46],
        [0.5, 0.28, 0.05, 0.34],
        [-0.5, 0.27, 0.02, 0.33],
        [0.22, 0.6, -0.05, 0.33],
        [-0.24, 0.56, -0.02, 0.3],
        [0.85, 0.2, 0, 0.2],
        [-0.82, 0.19, 0, 0.2],
      ].map(([x, y, z, r]) => at(sph(r, p[3]), x, y, z)),
    ),
  flower: (p) =>
    G(
      tube(
        [
          [0, 0, 0],
          [0.05, 0.6, 0],
          [0, 1.2, 0],
        ],
        0.05,
        p[1],
      ),
      at(rot(ext(flowerS(6), 0.1, p[0], { bevel: 0.1 }), -0.25, 0, 0), 0, 1.45, 0, 0.62),
      at(sph(0.2, p[2]), 0, 1.47, 0.16),
      at(rot(sph(0.2, p[1]), 0, 0, 0.8), 0.25, 0.55, 0),
    ),
  tulip: (p) =>
    G(
      tube(
        [
          [0, 0, 0],
          [0.03, 0.6, 0],
          [0, 1.1, 0],
        ],
        0.045,
        p[1],
      ),
      at(
        lathe(
          [
            [0, 0],
            [0.24, 0.1],
            [0.27, 0.35],
            [0.17, 0.62],
            [0.12, 0.6],
            [0.18, 0.35],
            [0, 0.12],
          ],
          p[0],
        ),
        0,
        1.05,
      ),
    ),
  car: (p) =>
    G(
      at(box(2.3, 0.55, 1.1, p[0]), 0, 0.22),
      at(box(1.25, 0.5, 0.95, p[3]), -0.1, 0.7),
      at(box(1.3, 0.1, 0.98, p[0]), -0.1, 1.14),
      [
        [-0.7, 0.56],
        [0.7, 0.56],
        [-0.7, -0.56],
        [0.7, -0.56],
      ].map(([x, z]) =>
        at(
          G(
            rot(cyl(0.27, 0.27, 0.16, p[4]), Math.PI / 2, 0, 0),
            at(rot(cyl(0.13, 0.13, 0.2, p[3]), Math.PI / 2, 0, 0), 0, 0, 0),
          ),
          x,
          0.27,
          z,
        ),
      ),
      [0.33, -0.33].map((z) => at(sph(0.09, p[2], { glow: 1 }), 1.14, 0.52, z)),
      at(box(0.1, 0.12, 1.12, p[3]), 1.14, 0.24),
    ),
  rocket: (p) =>
    G(
      at(
        lathe(
          [
            [0, 0],
            [0.3, 0.05],
            [0.44, 0.6],
            [0.4, 1.3],
            [0.2, 1.85],
            [0, 2.1],
          ],
          p[3],
        ),
        0,
        0.35,
      ),
      at(
        lathe(
          [
            [0.33, 1.45],
            [0.2, 1.85],
            [0, 2.12],
          ],
          p[0],
        ),
        0,
        0.36,
      ),
      [0, 1, 2].map((i) => {
        const f = at(
          ext(
            [
              [0.3, 0],
              [0.85, -0.32],
              [0.8, 0.25],
              [0.38, 0.7],
            ],
            0.06,
            p[0],
            { bevel: 0.03 },
          ),
          0,
          0.38,
        );
        const g = G(f);
        g.rotation.y = i * 2.094 + 0.5;
        return g;
      }),
      at(rot(tor(0.17, 0.05, p[2]), 0, 0, 0), 0, 1.35, 0.41),
      at(sph(0.15, p[1]), 0, 1.35, 0.33),
    ),
  boat: (p) =>
    G(
      at(
        lathe(
          [
            [0, 0],
            [0.35, 0.04],
            [0.55, 0.4],
            [0.5, 0.4],
            [0.3, 0.12],
            [0, 0.1],
          ],
          p[0],
        ),
        0,
        0,
        0,
      ),
      cyl(0.035, 0.035, 1.9, p[4]),
      ext(
        [
          [0.06, 0.5],
          [0.95, 0.5],
          [0.06, 1.85],
        ],
        0.02,
        p[3],
        { bevel: 0.015 },
      ),
      ext(
        [
          [-0.06, 0.55],
          [-0.6, 0.55],
          [-0.06, 1.6],
        ],
        0.02,
        p[2],
        { bevel: 0.015 },
      ),
    ),
  donut: (p) =>
    G(
      at(rot(tor(0.5, 0.25, p[4]), -Math.PI / 2, 0, 0), 0, 0.25),
      at(rot(tor(0.5, 0.235, p[0]), -Math.PI / 2, 0, 0), 0, 0.32),
      Array.from({ length: 22 }, () => {
        const a = u(0, 6.28),
          b = u(0.36, 0.64),
          m = rot(cap(0.02, 0.07, pick([p[1], p[2], p[3]])), u(0, 3), u(0, 3), 1.5);
        return at(m, Math.cos(a) * b, 0.55 - Math.abs(b - 0.5) * 0.4, Math.sin(a) * b);
      }),
    ),
  ice: (p) =>
    G(
      rot(at(cone(0.34, 1, p[4]), 0, 0), Math.PI, 0, 0),
      at(sph(0.42, p[0]), 0, 0.25),
      at(sph(0.36, p[3]), 0.05, 0.75),
      at(sph(0.12, p[2]), 0.1, 1.15),
    ),
  cake: (p) =>
    G(
      cyl(0.8, 0.8, 0.5, p[3]),
      at(cyl(0.82, 0.82, 0.16, p[0]), 0, 0.5),
      at(cyl(0.5, 0.5, 0.4, p[3]), 0, 0.66),
      at(cyl(0.52, 0.52, 0.14, p[1]), 0, 1.04),
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
        at(sph(0.1, p[2]), Math.cos(i * 0.785) * 0.66, 0.72, Math.sin(i * 0.785) * 0.66),
      ),
      at(sph(0.15, p[2]), 0, 1.28),
    ),
  teapot: (p) => at(M(new TeapotGeometry(0.55, q(12)), p[0]), 0, 0.55),
  cup: (p) =>
    G(
      lathe(
        [
          [0, 0.02],
          [0.3, 0],
          [0.36, 0.3],
          [0.4, 0.62],
          [0.35, 0.62],
          [0.31, 0.3],
          [0, 0.12],
        ],
        p[0],
      ),
      at(rot(tor(0.17, 0.05, p[0]), 0, 0, 0), 0.46, 0.34),
      at(cyl(0.33, 0.33, 0.02, p[4]), 0, 0.48),
    ),
  vase: (p) =>
    lathe(
      pick([
        [
          [0, 0],
          [0.3, 0],
          [0.5, 0.5],
          [0.3, 1],
          [0.14, 1.3],
          [0.22, 1.5],
          [0.17, 1.5],
          [0, 1.2],
        ],
        [
          [0, 0],
          [0.22, 0],
          [0.36, 0.35],
          [0.55, 0.8],
          [0.3, 1.2],
          [0.34, 1.35],
          [0.28, 1.33],
          [0, 1],
        ],
        [
          [0, 0],
          [0.42, 0.03],
          [0.48, 0.3],
          [0.2, 0.7],
          [0.13, 1.5],
          [0.19, 1.7],
          [0.14, 1.68],
          [0, 1.2],
        ],
      ]),
      p[0],
    ),
  goblet: (p) =>
    lathe(
      [
        [0, 0],
        [0.34, 0],
        [0.32, 0.05],
        [0.07, 0.12],
        [0.06, 0.5],
        [0.12, 0.6],
        [0.36, 0.8],
        [0.38, 1.2],
        [0.34, 1.2],
        [0.31, 0.84],
        [0, 0.72],
      ],
      p[0],
    ),
  candle: (p) =>
    G(
      lathe(
        [
          [0, 0],
          [0.3, 0],
          [0.26, 0.06],
          [0.08, 0.12],
          [0.07, 0.34],
          [0.16, 0.4],
          [0, 0.42],
        ],
        p[0],
      ),
      at(cyl(0.08, 0.085, 0.8, p[3]), 0, 0.4),
      at(
        (() => {
          const f = sph(0.07, "#ffd27a", { glow: 3 });
          f.scale.set(1, 2.1, 1);
          return f;
        })(),
        0,
        1.36,
      ),
    ),
  pear: (p) =>
    G(
      lathe(
        [
          [0, 0],
          [0.3, 0.02],
          [0.4, 0.3],
          [0.24, 0.65],
          [0.13, 0.85],
          [0, 0.92],
        ],
        p[0],
      ),
      at(rot(cyl(0.02, 0.025, 0.22, p[4]), 0.1, 0, 0.2), 0, 0.88),
    ),
  peach: (p) => G(at(sph(0.38, p[0]), 0, 0.37), at(rot(cyl(0.02, 0.02, 0.16, p[4]), 0, 0, 0.2), 0, 0.72)),
  grapes: (p) =>
    G(
      Array.from({ length: 26 }, (_, i) => {
        const l = i / 26,
          a = i * 2.4;
        return at(
          sph(0.13, i % 5 ? p[0] : p[1]),
          Math.cos(a) * 0.3 * (1 - l) + l * 0.5,
          0.12 + (i % 3) * 0.14 * (1 - l),
          Math.sin(a) * 0.3 * (1 - l) + l * 0.15,
        );
      }),
    ),
  arch: (p) => {
    const s = new T.Shape();
    s.moveTo(-0.8, 0);
    s.lineTo(-0.8, 1.5);
    s.absarc(0, 1.5, 0.8, Math.PI, 0, true);
    s.lineTo(0.8, 0);
    s.lineTo(0.5, 0);
    s.lineTo(0.5, 1.5);
    s.absarc(0, 1.5, 0.5, 0, Math.PI, false);
    s.lineTo(-0.5, 0);
    return ext(s, 0.55, p[0], { bevel: 0.02 });
  },
  column: (p) =>
    G(
      box(0.7, 0.14, 0.7, p[3]),
      at(cyl(0.24, 0.28, 2, p[3], { n: 20 }), 0, 0.14),
      at(box(0.72, 0.16, 0.72, p[3]), 0, 2.14),
    ),
  stairs: (p) =>
    G(
      Array.from({ length: 7 }, (_, i) =>
        at(box(1.1, 0.24 * (i + 1), 0.36, i % 2 ? p[0] : p[3], { b: 0.02 }), 0, 0, -i * 0.36),
      ),
    ),
  door: (p) =>
    G(
      at(box(0.12, 2.1, 0.16, p[0]), -0.56),
      at(box(0.12, 2.1, 0.16, p[0]), 0.56),
      at(box(1.24, 0.12, 0.16, p[0]), 0, 2.04),
      (() => {
        const g = G(at(box(1, 2, 0.07, p[2]), 0.5), at(sph(0.05, p[3]), 0.88, 1, 0.08));
        g.rotation.y = -0.9;
        return at(g, -0.5, 0.02);
      })(),
    ),
  tower: (p) =>
    G(
      cyl(0.5, 0.6, 2.2, p[3], { n: 14 }),
      at(cyl(0.66, 0.6, 0.28, p[1], { n: 14 }), 0, 2.2),
      at(cone(0.72, 1.1, p[0], { n: 14 }), 0, 2.46),
      [0, 0.9, 1.7].map((y, i) => at(box(0.16, 0.3, 0.06, p[4]), 0.1 * (i - 1), 0.35 + y * 0.8, 0.56 - y * 0.03)),
      at(
        ext(
          [
            [0, 0],
            [0.5, 0.12],
            [0, 0.24],
          ],
          0.01,
          p[2],
          { bevel: 0.01 },
        ),
        0,
        3.6,
      ),
      cyl(0.015, 0.015, 3.9, p[4]),
    ),
  sofa: (p) =>
    G(
      at(box(2.1, 0.42, 0.95, p[0]), 0, 0.18),
      at(box(2.1, 0.62, 0.28, p[0]), 0, 0.5, -0.34),
      [-1, 1].map((e) => at(box(0.28, 0.62, 0.95, p[0]), e * 1.03, 0.2)),
      at(rot(box(0.46, 0.44, 0.16, p[2]), -0.25, 0.2, 0), -0.55, 0.58, -0.05),
      at(rot(box(0.46, 0.44, 0.16, p[1]), -0.25, -0.2, 0), 0.55, 0.58, -0.05),
    ),
  lamp: (p) =>
    G(
      cyl(0.24, 0.26, 0.05, p[4]),
      cyl(0.025, 0.025, 1.6, p[4]),
      at(
        lathe(
          [
            [0.2, 0.5],
            [0.42, 0],
            [0.4, 0],
            [0.18, 0.48],
          ],
          p[2],
          { side: T.DoubleSide, raw: 1 },
        ),
        0,
        1.35,
      ),
      at(sph(0.1, "#fff0c0", { glow: 2 }), 0, 1.5),
    ),
  table: (p) =>
    G(
      at(cyl(0.62, 0.62, 0.07, p[3]), 0, 0.6),
      [0, 1, 2].map((i) => at(cyl(0.035, 0.03, 0.6, p[4]), Math.cos(i * 2.1) * 0.4, 0, Math.sin(i * 2.1) * 0.4)),
    ),
  plant: (p) =>
    G(
      lathe(
        [
          [0, 0],
          [0.22, 0],
          [0.3, 0.4],
          [0.25, 0.4],
          [0, 0.3],
        ],
        p[2],
      ),
      Array.from({ length: 9 }, (_, i) => {
        const l = sph(0.13, i % 2 ? p[0] : p[1]);
        l.scale.set(0.75, 3.4, 0.28);
        const g = G(at(l, 0, 0.42));
        g.rotation.set(0.55 + 0.2 * (i % 3), i * 0.7, 0, "YXZ");
        return at(g, 0, 0.3);
      }),
    ),
  shelf: (p) =>
    G(
      at(box(1.2, 2, 0.08, p[3]), 0, 0, -0.18),
      [-0.6, 0.6].map((x) => at(box(0.07, 2, 0.42, p[1]), x)),
      [0, 0.5, 1, 1.5, 1.95].map((y) => at(box(1.24, 0.06, 0.42, p[1]), 0, y)),
      Array.from({ length: 24 }, (_, i) => {
        const row = i % 4;
        return u(0, 1) < 0.85
          ? at(
              box(0.08, u(0.24, 0.38), 0.26, pick(p), { b: 0.02 }),
              -0.48 + Math.floor(i / 4) * 0.17 + u(0, 0.04),
              0.06 + row * 0.5,
              0.02,
            )
          : null;
      }),
    ),
  bed: (p) =>
    G(
      at(box(1.5, 0.28, 2.1, p[4]), 0, 0.1),
      at(box(1.42, 0.26, 2, p[3]), 0, 0.32),
      at(box(1.46, 0.2, 1.3, p[0]), 0, 0.44, 0.36),
      at(box(1.5, 0.95, 0.12, p[4]), 0, 0, -1.05),
      [-0.36, 0.36].map((x) => at(rot(box(0.56, 0.16, 0.36, p[3]), -0.2, 0, 0), x, 0.56, -0.72)),
    ),
  desk: (p) =>
    G(
      at(box(1.5, 0.08, 0.7, p[1]), 0, 0.7),
      [
        [-0.68, 0.28],
        [0.68, 0.28],
        [-0.68, -0.28],
        [0.68, -0.28],
      ].map(([x, z]) => at(box(0.07, 0.7, 0.07, p[4]), x, 0, z)),
      at(box(0.78, 0.5, 0.06, p[4]), 0, 0.92, -0.14),
      at(box(0.7, 0.42, 0.02, p[2], { glow: 0.6 }), 0, 0.96, -0.1),
      at(box(0.1, 0.2, 0.1, p[4]), 0, 0.78, -0.14),
      at(box(0.56, 0.03, 0.2, p[3]), 0, 0.78, 0.14),
    ),
  chair: (p) =>
    G(
      at(box(0.56, 0.1, 0.56, p[0]), 0, 0.42),
      at(box(0.56, 0.6, 0.1, p[0]), 0, 0.5, -0.25),
      [
        [-0.2, 0.2],
        [0.2, 0.2],
        [-0.2, -0.2],
        [0.2, -0.2],
      ].map(([x, z]) => at(cyl(0.03, 0.025, 0.42, p[4]), x, 0, z)),
    ),
  bear: (p) =>
    G(
      at(
        (() => {
          const b = sph(0.5, p[0]);
          b.scale.set(1, 1.08, 0.92);
          return b;
        })(),
        0,
        0.52,
      ),
      at(sph(0.42, p[0]), 0, 1.3),
      [-1, 1]
        .map((e) => [
          at(sph(0.15, p[0]), e * 0.31, 1.66),
          at(sph(0.09, p[3]), e * 0.31, 1.67, 0.09),
          at(sph(0.065, "#1a1512", { eye: 1 }), e * 0.15, 1.38, 0.4),
          at(sph(0.17, p[0]), e * 0.5, 0.75, 0.16),
          at(sph(0.21, p[0]), e * 0.28, 0.16, 0.3),
        ])
        .flat(),
      at(sph(0.17, p[3]), 0, 1.22, 0.32),
      at(sph(0.065, "#1a1512", { eye: 1 }), 0, 1.28, 0.48),
      at(sph(0.28, p[3]), 0, 0.55, 0.29),
    ),
  cat: (p) =>
    G(
      at(
        (() => {
          const b = sph(0.44, p[0]);
          b.scale.set(0.92, 1.2, 1);
          return b;
        })(),
        0,
        0.5,
      ),
      at(sph(0.38, p[0]), 0, 1.28, 0.08),
      [-1, 1]
        .map((e) => [
          at(rot(cone(0.15, 0.28, p[0], { n: 4 }), 0, 0.78, e * -0.25), e * 0.22, 1.66, 0.06),
          at(sph(0.065, "#1a1512", { eye: 1 }), e * 0.14, 1.34, 0.41),
          at(sph(0.12, p[3]), e * 0.2, 0.1, 0.36),
        ])
        .flat(),
      at(sph(0.035, p[2]), 0, 1.24, 0.46),
      at(
        tube(
          [
            [0, 0.15, -0.35],
            [0.3, 0.2, -0.6],
            [0.6, 0.5, -0.55],
            [0.55, 0.85, -0.4],
          ],
          0.075,
          p[0],
        ),
        0,
        0,
      ),
    ),
  bunny: (p) =>
    G(
      at(sph(0.46, p[0]), 0, 0.46),
      at(sph(0.36, p[0]), 0, 1.12, 0.05),
      [-1, 1].map((e) => {
        const a = sph(0.12, p[0]);
        a.scale.set(0.8, 3, 0.55);
        return at(rot(a, 0, 0, e * -0.16), e * 0.17, 1.72);
      }),
      [-1, 1].map((e) => at(sph(0.065, "#1a1512", { eye: 1 }), e * 0.13, 1.18, 0.37)),
      at(sph(0.05, p[2]), 0, 1.08, 0.4),
      at(sph(0.15, p[3]), 0, 0.4, -0.46),
    ),
  duck: (p) =>
    G(
      at(
        (() => {
          const b = sph(0.55, p[0]);
          b.scale.set(1.2, 0.8, 0.95);
          return b;
        })(),
        0,
        0.46,
      ),
      at(sph(0.36, p[0]), 0.42, 1.12),
      at(
        (() => {
          const b = sph(0.16, p[2]);
          b.scale.set(1.3, 0.5, 1);
          return b;
        })(),
        0.82,
        1.06,
      ),
      [-1, 1].map((e) => at(sph(0.065, "#1a1512", { eye: 1 }), 0.66, 1.22, e * 0.18)),
      at(rot(cone(0.2, 0.5, p[0]), 0, 0, 0.9), -0.55, 0.5),
    ),
  robot: (p) =>
    G(
      [-1, 1]
        .map((e) => [
          at(box(0.24, 0.5, 0.3, p[4]), e * 0.22),
          at(cap(0.09, 0.4, p[1]), e * 0.56, 0.6),
          at(sph(0.12, p[2]), e * 0.56, 0.6),
        ])
        .flat(),
      at(box(0.84, 0.85, 0.56, p[0]), 0, 0.46),
      at(box(0.44, 0.3, 0.06, p[3]), 0, 0.8, 0.28),
      at(cyl(0.1, 0.1, 0.14, p[4]), 0, 1.3),
      at(box(0.72, 0.56, 0.54, p[1]), 0, 1.42),
      [-1, 1].map((e) => at(sph(0.09, p[2], { glow: 1.5, eye: 1 }), e * 0.17, 1.72, 0.27)),
      at(cyl(0.02, 0.02, 0.3, p[4]), 0, 1.98),
      at(sph(0.07, p[2], { glow: 1 }), 0, 2.3),
    ),
  cloak: (p) =>
    G(
      lathe(
        [
          [0.46, 0],
          [0.42, 0.05],
          [0.3, 0.8],
          [0.17, 1.25],
          [0, 1.32],
        ],
        p[0],
        { raw: 1, side: T.DoubleSide },
      ),
      at(sph(0.21, p[3]), 0, 1.42),
      at(
        lathe(
          [
            [0.24, -0.12],
            [0.27, 0.08],
            [0.18, 0.28],
            [0, 0.42],
          ],
          p[0],
          { side: T.DoubleSide },
        ),
        0,
        1.38,
        -0.05,
      ),
      at(
        rot(
          ext(
            [
              [0, 0],
              [0.7, 0.12],
              [1.05, -0.05],
              [0.95, -0.25],
              [0.4, -0.12],
            ],
            0.03,
            p[2],
            { bevel: 0.02 },
          ),
          0,
          0.5,
          0,
        ),
        0.05,
        1.2,
        -0.1,
      ),
      at(cyl(0.02, 0.025, 1.7, p[4]), 0.42, 0, 0.1),
    ),
  whale: (p) =>
    G(
      at(
        (() => {
          const b = sph(0.7, p[0]);
          b.scale.set(1.7, 0.85, 0.95);
          return b;
        })(),
        0,
        0.7,
      ),
      at(
        (() => {
          const b = sph(0.6, p[3]);
          b.scale.set(1.6, 0.6, 0.9);
          return b;
        })(),
        0.1,
        0.5,
      ),
      at(
        tube(
          [
            [-1, 0.75, 0],
            [-1.5, 0.95, 0],
            [-1.75, 1.3, 0],
          ],
          0.14,
          p[0],
        ),
        0,
        0,
      ),
      [-1, 1].map((e) =>
        at(
          rot(
            (() => {
              const b = sph(0.26, p[0]);
              b.scale.set(1, 0.3, 1.7);
              return b;
            })(),
            0,
            e * 0.6,
            0.3,
          ),
          -1.85,
          1.42,
          e * 0.28,
        ),
      ),
      [-1, 1].map((e) => at(sph(0.065, "#1a1512", { eye: 1 }), 0.92, 0.82, e * 0.42)),
      [-1, 1].map((e) =>
        at(
          rot(
            (() => {
              const b = sph(0.22, p[0]);
              b.scale.set(1.6, 0.3, 0.8);
              return b;
            })(),
            e * 0.5,
            e * -0.5,
            0,
          ),
          0.2,
          0.4,
          e * 0.75,
        ),
      ),
    ),
  turbine: (p) =>
    G(
      cyl(0.05, 0.1, 3.2, p[3]),
      at(sph(0.12, p[3]), 0, 3.2, 0.1),
      (() => {
        const g = G(
          [0, 1, 2].map((i) =>
            rot(
              ext(
                [
                  [-0.04, 0.05],
                  [0.1, 0.3],
                  [0.03, 1.5],
                  [-0.02, 1.5],
                ],
                0.02,
                p[3],
                { bevel: 0.01 },
              ),
              0,
              0,
              i * 2.094,
            ),
          ),
        );
        g.rotation.z = u(0, 2);
        return at(g, 0, 3.2, 0.2);
      })(),
    ),
  moon: (p) => at(sph(1, p[3], { moon: 1 }), 0, 1),
};
// Buildings with lit windows, drawn as a texture so that a whole street stays light
const texs = {};
export const windows = (base, lit, dens = 0.5, cols = 6, rows = 14) => {
  const k = [base, lit, dens, cols, rows].join();
  if (texs[k]) return texs[k];
  const c = document.createElement("canvas"),
    W = 24,
    H = 28,
    r = rng(cols * 31 + rows + Math.round(dens * 90));
  c.width = cols * W;
  c.height = rows * H;
  const x = c.getContext("2d");
  x.fillStyle = base;
  x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      x.fillStyle = r() < dens ? lit : "rgba(0,0,0,.38)";
      x.globalAlpha = r() * 0.5 + 0.5;
      x.fillRect(i * W + 5, j * H + 6, W - 10, H - 12);
    }
  x.globalAlpha = 1;
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return (texs[k] = t);
};
export const block = (w, h, d, c, lit, dens, emit = 1) => {
  const m = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    [0, 1, 2, 3, 4, 5].map((i) => {
      const top = i === 2 || i === 3,
        t = top
          ? null
          : windows(c, lit, dens, Math.max(2, Math.round((i < 2 ? d : w) * 3)), Math.max(3, Math.round(h * 2.6)));
      return new T.MeshStandardMaterial(
        top
          ? { color: c, roughness: 0.9 }
          : {
              map: t,
              emissiveMap: emit ? t : null,
              emissive: emit ? "#ffffff" : "#000000",
              emissiveIntensity: emit * 0.55,
              roughness: 0.7,
            },
      );
    }),
  );
  m.castShadow = m.receiveShadow = true;
  return up(m, h / 2);
};
export const land = (w, d, f, c, o = {}) => {
  const g = new T.PlaneGeometry(w, d, o.nx || 90, o.nz || 90);
  g.rotateX(-Math.PI / 2);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, f(P.getX(i), P.getZ(i)));
  const h = o.flat ? g.toNonIndexed() : g;
  if (o.col) {
    const Q = h.attributes.position,
      C = new Float32Array(Q.count * 3),
      k = new T.Color();
    for (let i = 0; i < Q.count; i += o.flat ? 3 : 1) {
      const n = o.flat ? 3 : 1;
      let y = 0,
        x = 0,
        z = 0;
      for (let j = 0; j < n; j++) {
        x += Q.getX(i + j) / n;
        y += Q.getY(i + j) / n;
        z += Q.getZ(i + j) / n;
      }
      k.set(o.col(y, x, z));
      for (let j = 0; j < n; j++) k.toArray(C, (i + j) * 3);
    }
    h.setAttribute("color", new T.BufferAttribute(C, 3));
  }
  h.computeVertexNormals();
  return M(h, o.col ? "#ffffff" : c, { ground: 1, vc: !!o.col, ...o.m });
};
const h2 = (x, y, s) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
export const noise = (x, y, s = 0) => {
    const a = Math.floor(x),
      b = Math.floor(y),
      f = x - a,
      g = y - b,
      w = f * f * (3 - 2 * f),
      v = g * g * (3 - 2 * g);
    return (
      (h2(a, b, s) * (1 - w) + h2(a + 1, b, s) * w) * (1 - v) +
      (h2(a, b + 1, s) * (1 - w) + h2(a + 1, b + 1, s) * w) * v
    );
  },
  fbm = (x, y, s = 0, n = 4) => {
    let v = 0,
      a = 0.5;
    for (let i = 0; i < n; i++) {
      v += a * noise(x, y, s + i);
      x *= 2.03;
      y *= 2.03;
      a *= 0.5;
    }
    return v;
  };
export { T, M, V, pick, u };
