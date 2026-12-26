// The cup in examples/: the same cup, beans and table, lit twice. node render3d.js coffee OUT_DIR x
import { T, G, O, at, rot, env, rng, lathe, tor, cyl, M, land, fbm, u } from "./things.js";
import { shoot, cam, studio, grain, bloom } from "./art.js";
const bean = (c) => {
    const g = new T.SphereGeometry(0.17, 40, 28),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i);
      const d = Math.exp(-((z - 0.018 * Math.sin(x * 22)) ** 2) / 0.0004) * (y > 0 ? 1 : 0);
      y = (y > 0 ? y : y * 0.75) - d * 0.035;
      P.setXYZ(i, x * 1.32, y * 0.78, z * 0.98);
    }
    g.computeVertexNormals();
    return M(g, c, { bean: 1 });
  },
  cup = (c, k) =>
    G(
      at(
        lathe(
          [
            [0, 0],
            [0.5, 0],
            [0.56, 0.05],
            [1.02, 0.1],
            [1.08, 0.16],
            [1.0, 0.15],
            [0.5, 0.1],
            [0, 0.1],
          ],
          c,
        ),
        0,
        0,
      ),
      at(
        lathe(
          [
            [0, 0.12],
            [0.34, 0.12],
            [0.4, 0.16],
            [0.62, 0.45],
            [0.76, 0.86],
            [0.78, 1.02],
            [0.735, 1.03],
            [0.7, 0.86],
            [0.56, 0.5],
            [0.32, 0.24],
            [0, 0.2],
          ],
          c,
        ),
        0,
        0.02,
      ),
      at(rot(tor(0.23, 0.05, c), 0, 0, 0), 0.86, 0.66),
      at(cyl(0.706, 0.706, 0.02, k, { liquid: 1, n: 90 }), 0, 0.88),
    );
export const NS = ["quiet", "dark"],
  N16 = 1;
export async function draw(a) {
  env.r = rng(7);
  env.puff = 0.1;
  env.seg = 1.6;
  const W = 1800,
    H = 1125,
    s = new T.Scene();
  if (!a) {
    const bg = "#f3f2f0";
    env.mat = (c, o) =>
      new T.MeshPhysicalMaterial({
        color: c,
        roughness: o.liquid ? 0.08 : o.bean ? 0.5 : o.ground ? 1 : 0.38,
        clearcoat: o.liquid || o.ground ? 0 : 0.3,
      });
    s.background = new T.Color(bg);
    s.environment = studio("#ffffff", "#e9e8e6", [["#ffffff", 4, -6, 6, -3, 5, 5]]);
    s.environmentIntensity = 0.55;
    const f = M(new T.PlaneGeometry(60, 60), "#dedcd8", { ground: 1 });
    f.rotation.x = -Math.PI / 2;
    s.add(
      f,
      at(cup("#f8f6f2", "#1a100b"), 2.05, 0, 0.1, 1, -0.7),
      at(rot(bean("#4a2f22"), 0, 0.5, 0), 0.35, 0.1, 1.35),
      at(rot(bean("#3f281d"), 0.2, 2, 0), -0.05, 0.1, 1.0),
    );
    return grain(
      shoot(s, cam(0.2, 7.6, 6.4, 0.2, 0.1, 0.1, 30, W / H), W, H, {
        n: 40,
        key: [-7, 4.4, -3.4],
        power: 2.7,
        sky: 0.85,
        soft: 1.5,
        area: 8,
        focus: [1, 0, 0],
        expo: 1,
      }),
      8,
    );
  }
  env.mat = (c, o) =>
    new T.MeshPhysicalMaterial({
      color: c,
      roughness: o.liquid ? 0.05 : o.bean ? 0.34 : o.ground ? 0.75 : 0.22,
      clearcoat: o.ground || o.liquid ? 0 : 0.6,
      side: o.ground ? T.DoubleSide : T.FrontSide,
      sheen: o.ground ? 1 : 0,
      sheenColor: new T.Color("#7a1f1c"),
    });
  s.background = new T.Color("#050404");
  s.environment = studio("#1c2230", "#040303", [["#dfe8ff", 7, 6, 5, -5, 1.4, 6]]);
  s.environmentIntensity = 0.32;
  s.add(
    land(
      16,
      12,
      (x, z) => {
        const f = Math.sin((x * 0.8 + z * 1.5) * 1.9 + fbm(x * 0.6, z * 0.6, 3) * 6) * 0.5 + 0.5;
        return f * f * 0.34 * Math.min(1, Math.hypot(x - 1.9, z) / 1.7) - 0.02 + Math.max(0, -z - 2) * 0.3;
      },
      "#3a0c0e",
      { nx: 260, nz: 200 },
    ),
    at(cup("#e9e2d2", "#120804"), 1.9, 0.02, 0, 1.12, -0.5),
  );
  for (let i = 0; i < 46; i++) {
    const t = u(0, 6.28),
      d = 1.35 + Math.abs(u(-1, 1)) * 1.9,
      x = 1.9 + Math.cos(t) * d,
      z = 0.3 + Math.sin(t) * d * 0.8;
    if (z < -1.3) continue;
    s.add(at(rot(bean(["#2a140c", "#361a10", "#20100a"][i % 3]), u(-0.9, 0.9), u(0, 6), u(-0.5, 0.5)), x, 0.24, z));
  }
  const l = new T.SpotLight("#ffe0b8", 420, 30, 0.2, 0.75, 2);
  l.position.set(-5.4, 7.4, 3.2);
  l.target.position.set(1.8, 0.5, 0);
  l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048);
  l.shadow.bias = -0.0004;
  s.add(l, l.target);
  s.userData.tick = () => {
    l.position.set(-5.4 + u(-0.35, 0.35), 7.4 + u(-0.35, 0.35), 3.2 + u(-0.35, 0.35));
  };
  const c = shoot(s, cam(0.5, 2.6, 8.2, 0.55, 1.05, 0, 30, W / H), W, H, {
      n: 30,
      power: 0.02,
      sky: 0.015,
      focus: [0.55, 1.05, 0],
      lens: 0.07,
      expo: 1.1,
    }),
    x = c.getContext("2d"); // steam and the beam
  x.save();
  x.globalCompositeOperation = "screen";
  x.filter = "blur(20px)";
  for (let i = 0; i < 9; i++) {
    x.strokeStyle = `rgba(230,225,215,${0.035 + i * 0.007})`;
    x.lineWidth = 16 + i * 5;
    x.beginPath();
    const X = 1262 + (i - 4) * 15;
    x.moveTo(X, 470);
    x.bezierCurveTo(X - 90 + i * 16, 360, X + 120 - i * 13, 240, X - 50 + i * 16, 40);
    x.stroke();
  }
  x.filter = "blur(34px)";
  const g = x.createLinearGradient(300, 0, 1300, 700);
  g.addColorStop(0, "rgba(255,226,190,.16)");
  g.addColorStop(1, "rgba(255,226,190,.02)");
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(420, -40);
  x.lineTo(640, -40);
  x.lineTo(1700, 820);
  x.lineTo(1010, 820);
  x.fill();
  x.restore();
  return grain(bloom(c, 0.16, 26), 13, 0.3);
}
