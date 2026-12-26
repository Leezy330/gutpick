// Fifteen digital-art styles, 16 pictures each: small 3D scenes with soft shadows, glass, fur, chrome and paper, plus a little 2D finishing.
import {
  T,
  G,
  O,
  at,
  rot,
  env,
  rng,
  box,
  cyl,
  cone,
  sph,
  cap,
  lathe,
  tube,
  tor,
  ext,
  heart,
  star,
  flowerS,
  windows,
  block,
  land,
  noise,
  fbm,
  M,
  pick,
  u,
} from "./things.js";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
export const gl = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFSoftShadowMap;
gl.setPixelRatio(1);
const col = (c) => new T.Color(c),
  mixc = (a, b, k) => "#" + col(a).lerp(col(b), k).getHexString(),
  fx = (v) => Number(v).toFixed(3),
  qs = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  quad = (m) => {
    const s = new T.Scene();
    s.add(new T.Mesh(new T.PlaneGeometry(2, 2), m));
    return s;
  },
  VS = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const NO =
  "float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n";
const surf = (m, { warp = 0, wf = 2, bump = 0, bf = 8, tint = 0, tf = 3, shell = -1, len = 0.1, den = 42 }) => {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vO;" + NO)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\nvO=position;transformed+=normal*(n3(position*${fx(wf)}+2.)-.5)*${fx(warp)};${shell >= 0 ? `transformed+=(normal+vec3(.0,-.35,.0)*${fx(shell * shell)})*${fx(shell * len)};` : ""}`,
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vO;" + NO)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>\ndiffuseColor.rgb*=1.+${fx(tint)}*(n3(vO*${fx(tf)})-.5);${shell >= 0 ? `vec3 fq=vO*${fx(den)};float fh=h3(floor(fq)+3.);if(fh<${fx(shell)}||length(fract(fq)-.5)>${fx(0.75 - shell * 0.42)})discard;diffuseColor.rgb*=${fx(0.52 + shell * 0.62)};` : ""}`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>\nvec3 b1=vO*${fx(bf)},b2=vO.zxy*${fx(bf * 2.3)}+5.;normal=normalize(normal+${fx(bump)}*(.65*vec3(n3(b1),n3(b1+9.),n3(b1+21.))+.35*vec3(n3(b2),n3(b2+9.),n3(b2+21.))-.5));`,
      );
  };
  m.customProgramCacheKey = () => [warp, wf, bump, bf, tint, tf, shell, len, den].join();
  return m;
};
const cv = (w, h, f) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    f(c.getContext("2d"), w, h);
    return c;
  },
  tex = (c, rx = 1, ry = 1) => {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    return t;
  },
  grad = (l, h = 512) =>
    cv(8, h, (x, w) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      l.forEach((c, i) => g.addColorStop(Array.isArray(c) ? c[1] : i / (l.length - 1), Array.isArray(c) ? c[0] : c));
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
    });
// A photographer's studio as light: a dome plus soft boxes [colour, strength, x, y, z, w, h]
const pm = new T.PMREMGenerator(gl);
export const studio = (top, low, boxes = []) => {
  const s = new T.Scene(),
    d = new T.Mesh(
      new T.SphereGeometry(20, 32, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        uniforms: { a: { value: col(top) }, b: { value: col(low) } },
        vertexShader:
          "varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "varying float y;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.6,.8,y)),1.);}",
      }),
    );
  s.add(d);
  for (const [c, k, x, y, z, w, h] of boxes) {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: T.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  }
  const t = pm.fromScene(s, 0.02).texture;
  return t;
};
// Many exposures with a moving light and lens, averaged: soft shadows, corners that darken, depth of field
const ACES = "vec3 t(vec3 x){x*=ex;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}";
export function shoot(
  s,
  c,
  W,
  H,
  {
    n = 12,
    key = [4, 8, 4],
    power = 2.6,
    kc = "#ffffff",
    soft = 1.2,
    sky = 0.9,
    sc = "#ffffff",
    lens = 0,
    focus = [0, 0.8, 0],
    expo = 1,
    area = 7,
    flat = false,
  } = {},
) {
  const K = new T.DirectionalLight(kc, power),
    D = new T.DirectionalLight(sc, sky),
    f = new T.Vector3(...focus),
    base = c.position.clone(),
    r = rng(5);
  for (const l of [K, D]) {
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    Object.assign(l.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.1, far: 60 });
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.03;
    l.target.position.copy(f);
    s.add(l, l.target);
  }
  const a = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 }),
    b = new T.WebGLRenderTarget(W, H, { type: T.FloatType }),
    add = new T.ShaderMaterial({
      uniforms: { i: { value: a.texture }, k: { value: 1 / n } },
      vertexShader: VS,
      fragmentShader:
        "varying vec2 v;uniform sampler2D i;uniform float k;void main(){gl_FragColor=min(texture2D(i,v),vec4(40.))*k;}",
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
    Q = quad(add);
  gl.setSize(W, H);
  gl.setRenderTarget(b);
  gl.setClearColor(0, 0);
  gl.clear();
  for (let i = 0; i < n; i++) {
    const t = i * 2.39996,
      d = Math.sqrt((i + 0.5) / n);
    K.position.set(key[0] + Math.cos(t) * d * soft, key[1] + r() * soft * 0.4, key[2] + Math.sin(t) * d * soft).add(f);
    const e = 6.283 * ((i * 0.618) % 1),
      y = 0.25 + 0.75 * ((i + 0.5) / n);
    D.position.set(Math.cos(e) * Math.sqrt(1 - y * y) * 12, y * 12, Math.sin(e) * Math.sqrt(1 - y * y) * 12).add(f);
    if (c.isPerspectiveCamera && lens) {
      c.position
        .copy(base)
        .add(new T.Vector3(Math.cos(t) * d * lens, Math.sin(t) * d * lens, 0).applyQuaternion(c.quaternion));
      c.lookAt(f);
    }
    c.setViewOffset(W, H, r() - 0.5, r() - 0.5, W, H);
    c.updateProjectionMatrix();
    s.userData.tick?.(i / n);
    gl.setRenderTarget(a);
    gl.clear();
    gl.render(s, c);
    gl.autoClear = false;
    gl.setRenderTarget(b);
    gl.render(Q, qs);
    gl.autoClear = true;
  }
  gl.setRenderTarget(null);
  gl.render(
    quad(
      new T.ShaderMaterial({
        uniforms: { i: { value: b.texture }, ex: { value: expo } },
        vertexShader: VS,
        fragmentShader: `varying vec2 v;uniform sampler2D i;uniform float ex;${ACES}void main(){vec3 c=${flat ? "clamp(texture2D(i,v).rgb*ex,0.,1.)" : "t(texture2D(i,v).rgb)"};c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`,
      }),
    ),
    qs,
  );
  const o = cv(W, H, (x) => x.drawImage(gl.domElement, 0, 0));
  a.dispose();
  b.dispose();
  s.traverse((m) => {
    if (m.geometry) m.geometry.dispose();
  });
  s.clear();
  return o;
}
export const cam = (x, y, z, tx = 0, ty = 0.8, tz = 0, fov = 28, asp = 0.8) => {
    const c = new T.PerspectiveCamera(fov, asp, 0.1, 200);
    c.position.set(x, y, z);
    c.lookAt(tx, ty, tz);
    return c;
  },
  iso = (h, asp = 0.8, ty = 0.9, d = [10, 8.4, 10]) => {
    const c = new T.OrthographicCamera(-h * asp, h * asp, h, -h, -40, 80);
    c.position.set(d[0], d[1] + ty, d[2]);
    c.lookAt(0, ty, 0);
    return c;
  };
const cyc = (c) => {
  const s = new T.Shape();
  s.moveTo(14, 0);
  s.lineTo(-3, 0);
  s.quadraticCurveTo(-7, 0, -7, 4);
  s.lineTo(-7, 22);
  s.lineTo(-7.1, 22);
  s.lineTo(-7.1, -0.1);
  s.lineTo(14, -0.1);
  const g = new T.ExtrudeGeometry(s, { depth: 60, bevelEnabled: false, curveSegments: 40 });
  g.translate(0, 0, -30);
  g.rotateY(-Math.PI / 2);
  const m = M(g, c, { ground: 1 });
  m.rotation.y = 0;
  return m;
};
export const bloom = (c, k = 0.5, b = 22, cut = 1.5) => {
    const x = c.getContext("2d"),
      d = cv(c.width >> 2, c.height >> 2, (y, w, h) => {
        y.filter = `brightness(${2 - cut + 0.35}) contrast(${1 + cut})`;
        y.drawImage(c, 0, 0, w, h);
      });
    x.save();
    x.globalCompositeOperation = "screen";
    x.globalAlpha = k;
    x.filter = `blur(${b}px)`;
    x.drawImage(d, 0, 0, c.width, c.height);
    x.filter = `blur(${b * 2.6}px)`;
    x.globalAlpha = k * 0.7;
    x.drawImage(d, 0, 0, c.width, c.height);
    x.restore();
    return c;
  },
  grain = (c, k = 12, vig = 0) => {
    const x = c.getContext("2d"),
      r = rng(3),
      n = cv(256, 256, (y) => {
        const I = y.createImageData(256, 256);
        for (let i = 0; i < I.data.length; i += 4) {
          const v = 128 + (r() - 0.5) * k * 8;
          I.data[i] = I.data[i + 1] = I.data[i + 2] = v;
          I.data[i + 3] = 255;
        }
        y.putImageData(I, 0, 0);
      });
    x.save();
    x.globalCompositeOperation = "soft-light";
    x.globalAlpha = 0.4;
    x.fillStyle = x.createPattern(n, "repeat");
    x.fillRect(0, 0, c.width, c.height);
    x.restore();
    if (vig) {
      const g = x.createRadialGradient(
        c.width / 2,
        c.height * 0.48,
        c.height * 0.3,
        c.width / 2,
        c.height / 2,
        c.height * 0.8,
      );
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, `rgba(0,0,0,${vig})`);
      x.fillStyle = g;
      x.fillRect(0, 0, c.width, c.height);
    }
    return c;
  };
/* ---------- arrangements ---------- */
const SETS = [
    ["house", "tree", "mushroom", "flower", "cloud"],
    ["donut", "ice", "cake", "cup", "peach"],
    ["bear", "bunny", "flower", "mushroom", "tulip"],
    ["car", "palm", "cactus", "house", "cloud"],
    ["rocket", "moon", "robot", "cloud", "mushroom"],
    ["cat", "plant", "sofa", "lamp", "cup"],
    ["teapot", "cup", "pear", "tulip", "peach"],
    ["duck", "boat", "cloud", "flower", "whale"],
    ["robot", "plant", "cup", "cactus", "lamp"],
    ["whale", "cloud", "moon", "boat", "tower"],
    ["bunny", "house", "pine", "mushroom", "tree"],
    ["cake", "bear", "tulip", "donut", "ice"],
    ["cactus", "cat", "vase", "pear", "mushroom"],
    ["bear", "tower", "tree", "cloud", "flower"],
    ["car", "pine", "tower", "tree", "moon"],
    ["ice", "palm", "boat", "duck", "donut"],
  ],
  pals = [
    ["#ef7b5a", "#f6b73c", "#4aa8a0", "#fdf1de", "#7a4a3a"],
    ["#f49ac1", "#8fd3c8", "#f7d154", "#fff5f0", "#8a5a83"],
    ["#5b8def", "#ffcf5c", "#ff7a6b", "#eef4ff", "#3b4a78"],
    ["#7fb069", "#e6aa68", "#d36135", "#fffbbd", "#5a4634"],
    ["#b392f0", "#ffb3c7", "#7ee0c8", "#fbf5ff", "#5a4a86"],
    ["#e8595a", "#2f9c95", "#ffd447", "#fdf0d5", "#2f3e46"],
    ["#ff9f6b", "#6bbfa3", "#5a78c8", "#fff3e4", "#6b4a3f"],
    ["#6fc3df", "#f7a6b5", "#ffe08a", "#ffffff", "#54728c"],
  ];
const S0 = [
    [0, -0.1, 1.3],
    [-1.45, 0.15, 0.92],
    [1.45, 0.2, 0.88],
    [-0.8, 1.3, 0.55],
    [0.9, 1.35, 0.52],
  ],
  still = (k, p, { spin = 1, slots = S0 } = {}) => {
    const g = G(),
      l = SETS[k % 16];
    l.forEach((n, i) => {
      const [x, z, s] = slots[i],
        up = n === "cloud" || n === "moon";
      const c = p.slice();
      if (i) [c[0], c[1], c[2]] = [c[i % 3], c[(i + 1) % 3], c[(i + 2) % 3]];
      g.add(
        at(
          O[n](c),
          x + u(-0.12, 0.12),
          up ? 2.1 + u(0, 0.3) : 0,
          up ? z - 1.3 : z,
          up ? s * 0.8 : s,
          spin * u(-0.5, 0.5),
        ),
      );
    });
    return g;
  };
const scene = (bg, e, ei = 1) => {
    const s = new T.Scene();
    s.background = bg?.isTexture ? bg : bg ? col(bg) : null;
    s.environment = e;
    s.environmentIntensity = ei;
    return s;
  },
  W = 960,
  H = 1200;
const use = (f, puff = 0.12, seg = 1) => {
  env.mat = f;
  env.puff = puff;
  env.seg = seg;
};
const std = (c, o = {}, e = {}) => {
  const m = new T.MeshPhysicalMaterial({
    color: c,
    roughness: 0.7,
    side: o.side || T.FrontSide,
    flatShading: !!e.flatShading,
    ...e,
  });
  if (o.glow) {
    m.emissive = col(c);
    m.emissiveIntensity = o.glow;
  }
  if (o.vc) m.vertexColors = true;
  return m;
};
/* ---------- the styles ---------- */
export const A = {
  黏土(k) {
    const p = pals[k % 8],
      bg = mixc(p[(k + 1) % 3], "#ffffff", 0.22);
    use(
      (c, o) =>
        surf(std(c, o, { roughness: o.eye ? 0.3 : 0.82, sheen: 0.4, sheenRoughness: 0.6 }), {
          warp: o.ground ? 0 : 0.07,
          wf: 3,
          bump: o.ground ? 0.05 : 0.32,
          bf: 13,
          tint: 0.12,
        }),
      0.3,
    );
    const s = scene(bg, studio("#ffffff", bg, [["#ffffff", 5, -6, 8, 6, 6, 6]]), 0.5);
    s.add(cyc(bg), still(k, p));
    return shoot(s, cam(0, 2.8 + (k % 3) * 0.6, 11.2, 0, 1.25, 0, 27), W, H, {
      n: 14,
      key: [-4, 7, 5],
      power: 2.3,
      sky: 1.1,
      soft: 2,
      lens: 0.09,
      focus: [0, 1, 0.4],
    });
  },
  充气玩具(k) {
    const p = pals[(k * 3 + 1) % 8],
      bg = pick([p[1], p[2], mixc(p[0], "#ffffff", 0.5), "#cfe6ff"]);
    use(
      (c, o) =>
        o.ground
          ? std(c, o, { roughness: 0.55 })
          : surf(std(c, o, { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.3 }), {
              bump: 0.2,
              bf: 5,
              warp: 0.05,
              wf: 4,
            }),
      0.4,
    );
    const s = scene(
        bg,
        studio("#ffffff", mixc(bg, "#ffffff", 0.3), [
          ["#ffffff", 9, -5, 6, 5, 3, 7],
          ["#ffffff", 5, 7, 3, 2, 2, 8],
          ["#ffd9f0", 4, 0, 9, -4, 8, 3],
        ]),
        0.75,
      ),
      puffy = (sh, c, z = 0.22) => ext(sh, z, c, { bevel: 0.3, bs: 14 });
    s.add(cyc(bg));
    const sh = [heart, () => star(5, 0.95, 0.55), () => flowerS(6), () => star(4, 1, 0.42), () => flowerS(5)];
    if (k % 2)
      s.add(
        at(rot(puffy(sh[k % 5](), p[0]), -0.12, 0.35 * (k % 4 < 2 ? 1 : -1), 0.1), 0, 1.75, 0, 1.25),
        at(rot(puffy(sh[(k + 2) % 5](), p[2]), 0, -0.4, 0.3), -1.25, 0.72, 0.9, 0.5),
        at(rot(puffy(sh[(k + 1) % 5](), p[1] === bg ? p[3] : p[1]), 0, 0.4, -0.25), 1.2, 0.68, 1, 0.47),
        at(sph(0.3, p[3]), 0.35, 0.3, 1.7),
        at(rot(tor(0.32, 0.17, p[1] === bg ? p[2] : p[1]), 1.35, 0, 0), -0.55, 0.18, 1.8),
      );
    else s.add(still(k + 3, p));
    return shoot(s, cam(0, 2.4, 9.6, 0, 1.35, 0, 26), W, H, {
      n: 14,
      key: [-4, 8, 5],
      power: 2,
      sky: 1,
      soft: 2.2,
      lens: 0.05,
      focus: [0, 1.2, 0.3],
    });
  },
  毛绒针织(k) {
    const p = pals[(k * 5 + 2) % 8].map((c) => mixc(c, "#ffffff", 0.12)),
      bg = mixc(p[(k + 2) % 3], "#fff6ec", 0.55),
      knit = k % 3 === 2,
      st = tex(
        cv(32, 32, (x) => {
          x.fillStyle = "#808080";
          x.fillRect(0, 0, 32, 32);
          x.lineWidth = 9;
          x.lineCap = "round";
          x.strokeStyle = "#ffffff";
          for (const y of [-16, 16, 48]) {
            x.beginPath();
            x.moveTo(2, y - 12);
            x.lineTo(16, y + 6);
            x.lineTo(30, y - 12);
            x.stroke();
          }
          x.lineWidth = 3;
          x.strokeStyle = "#101010";
          x.beginPath();
          x.moveTo(0, 0);
          x.lineTo(0, 32);
          x.moveTo(32, 0);
          x.lineTo(32, 32);
          x.stroke();
        }),
        26,
        18,
      ),
      T1 = [
        ["bear", "bunny", "cat"],
        ["mushroom", "cactus", "cloud"],
        ["donut", "heart", "star"],
        ["whale", "cloud", "star"],
        ["duck", "mushroom", "tulip"],
        ["cat", "heart", "cactus"],
        ["bunny", "tree", "mushroom"],
        ["bear", "donut", "heart"],
      ][k % 8];
    use((c, o) => {
      if (o.ground) return surf(std(c, o, { roughness: 0.95 }), { bump: 0.1, bf: 30 });
      const m =
        knit && !o.eye
          ? std(c, o, { roughness: 0.95, bumpMap: st, bumpScale: 7, sheen: 1, sheenColor: col(c), sheenRoughness: 0.5 })
          : std(c, o, { roughness: o.eye ? 0.15 : 1, sheen: 0.6, sheenColor: col(c) });
      if (!o.eye && !knit) m.userData.fur = c;
      return m;
    }, 0.4);
    const s = scene(bg, studio("#ffffff", bg, [["#ffffff", 5, -6, 7, 5, 6, 6]]), 0.62);
    const mk = (n, c) =>
      n === "heart"
        ? at(ext(heart(), 0.2, c[0], { bevel: 0.26 }), 0, 0.9)
        : n === "star"
          ? at(ext(star(5, 0.9, 0.5), 0.2, c[0], { bevel: 0.26 }), 0, 1.05)
          : O[n](c);
    const g = G(
      at(mk(T1[0], p), 0, 0, 0, 1.45, 0.1 - (k % 3) * 0.1),
      at(mk(T1[1], [p[1], p[2], p[0], p[3], p[4]]), -1.55, T1[1] === "cloud" ? 1.5 : 0, -0.5, 0.95, 0.3),
      at(mk(T1[2], [p[2], p[0], p[1], p[3], p[4]]), 1.55, T1[2] === "cloud" ? 1.6 : 0, -0.2, 0.9, -0.3),
    );
    s.add(cyc(bg), g);
    if (!knit) {
      const l = [];
      g.traverse((m) => {
        if (m.isMesh && m.material.userData.fur) l.push(m);
      });
      const L = 14;
      for (const m of l)
        for (let i = 1; i <= L; i++) {
          const f = m.clone(),
            v = i / L;
          f.material = surf(std(m.material.userData.fur, {}, { roughness: 1, side: m.material.side }), {
            shell: v * 0.96,
            len: 0.085,
            den: 58,
          });
          f.castShadow = false;
          f.receiveShadow = i < 12;
          m.parent.add(f);
        }
    }
    return shoot(s, cam(0, 2.3, 11, 0, 1.3, 0, 26), W, H, {
      n: knit ? 12 : 6,
      key: [-4, 7, 5],
      power: 2.4,
      sky: 1,
      soft: 1.6,
      lens: 0.06,
      focus: [0, 1.2, 0.4],
    });
  },
  液态金属(k) {
    const dark = k % 3 !== 1,
      q = pick([
        ["#0b0c10", "#2a2f3a"],
        ["#0d0a1c", "#3a2a5a"],
        ["#10151a", "#1f3a44"],
      ]),
      bg = dark ? tex(grad(q)) : tex(grad(["#eef0f3", "#c5cad3"])),
      tone = pick(["#ffffff", "#ffffff", "#ffe2c4", "#d9e2ff", "#ffd9ec"]),
      iri = k % 2;
    use(
      (c, o) =>
        surf(
          std(o.ground ? "#888888" : tone, o, {
            metalness: 1,
            roughness: 0.045,
            iridescence: iri ? 1 : 0,
            iridescenceIOR: 1.8,
            iridescenceThicknessRange: [200, 620],
          }),
          {},
        ),
      0.3,
    );
    const e = studio(dark ? "#1a1d28" : "#ffffff", dark ? "#000000" : "#7a808c", [
        ["#ffffff", 9, -6, 4, 4, 2, 9],
        ["#ffffff", 7, 6, 6, 3, 1.4, 9],
        [pick(["#6aa8ff", "#ff7ad9", "#9dffea"]), 6, 3, -5, 5, 8, 2],
        [pick(["#ffb86a", "#a06bff", "#ffffff"]), 5, -4, -3, -6, 5, 5],
        ["#ffffff", 5, 0, 9, 0, 3, 3],
      ]),
      s = scene(bg, e, 1.25);
    const kind = k % 4;
    if (kind === 0 || kind === 3) {
      const m = new MarchingCubes(84, env.mat("#ffffff", {}), false, false, 160000);
      m.isolation = 60;
      const n = 7 + (k % 5);
      m.addBall(0.5, 0.5, 0.5, 0.9, 12);
      for (let i = 0; i < n; i++)
        m.addBall(0.5 + u(-0.25, 0.25), 0.5 + u(-0.32, 0.32), 0.5 + u(-0.16, 0.16), u(0.14, 0.55), 12);
      m.update();
      m.scale.setScalar(kind ? 2.6 : 2.9);
      s.add(m);
    } else if (kind === 1) {
      const g = mergeVertices(new T.IcosahedronGeometry(1.45, 70).deleteAttribute("normal").deleteAttribute("uv")),
        P = g.attributes.position,
        o = u(0, 50),
        v = new T.Vector3();
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i);
        const n = fbm(v.x * 1.1 + o + v.z * 0.5, v.y * 1.1 - v.z * 0.7 + o, 3, 3) - 0.47,
          w = Math.sin(v.y * 3.2 + n * 9 + o);
        v.multiplyScalar(1 + n * 0.95 + w * 0.07);
        P.setXYZ(i, v.x, v.y * 1.12, v.z);
      }
      g.computeVertexNormals();
      s.add(M(g, "#ffffff"));
    } else {
      const f = [() => star(4, 1.5, 0.36), () => heart(), () => flowerS(5), () => star(6, 1.4, 0.55)][(k >> 2) & 3];
      s.add(
        at(rot(ext(f(), 0.1, "#ffffff", { bevel: 0.24, bs: 16 }), 0.15, 0.5, 0.15), 0, 0, 0, 1.12),
        at(rot(ext(star(4, 0.5, 0.1), 0.05, "#ffffff", { bevel: 0.06 }), 0, -0.3, 0), 1.35, 1.7, 0.3, 0.8),
        at(sph(0.26, "#ffffff"), -1.35, -1.45, 0.5),
        at(sph(0.12, "#ffffff"), -1.0, 1.55, 0.3),
      );
    }
    return grain(
      bloom(
        shoot(s, cam(0, 0, 10.6, 0, 0, 0, 27), W, H, { n: 8, power: 0.6, sky: 0.2, focus: [0, 0, 0] }),
        dark ? 0.35 : 0.12,
        18,
      ),
      6,
    );
  },
  玻璃渐变(k) {
    const Q = [
      ["#ff7a59", "#ffc46b", "#b56bff", "#ffe9dc"],
      ["#3b5bff", "#7ad7ff", "#d7b6ff", "#eef4ff"],
      ["#ff5fa2", "#ffb199", "#6b5bff", "#fff0f5"],
      ["#0fb9a8", "#b8f3d4", "#4a7bff", "#effcf6"],
      ["#1a1440", "#6b3bff", "#ff6bb5", "#120d2b"],
      ["#ff9a3c", "#ff4d6d", "#ffd98a", "#fff4e0"],
      ["#0d1b3d", "#2f7bff", "#8af0ff", "#0a1228"],
      ["#a6e35f", "#ffe96b", "#4cc9a0", "#fafff0"],
    ][k % 8];
    if (k % 2) {
      const m = new T.ShaderMaterial({
        uniforms: {
          a: { value: col(Q[0]) },
          b: { value: col(Q[1]) },
          c: { value: col(Q[2]) },
          d: { value: col(Q[3]) },
          z: { value: k * 3.7 },
          n: { value: [9, 16, 28, 12][(k >> 1) & 3] },
          w: { value: k >> 3 },
        },
        vertexShader: VS,
        fragmentShader: `varying vec2 v;uniform vec3 a,b,c,d;uniform float z,n,w;${NO}vec3 f(vec2 p){float x=n3(vec3(p*1.7,z)),y=n3(vec3(p*1.5+4.,z+3.)),q=n3(vec3(p*2.2-3.,z+7.));vec3 o=mix(d,a,smoothstep(.32,.7,x));o=mix(o,c,smoothstep(.45,.8,y));return mix(o,b,smoothstep(.5,.85,q));}void main(){vec2 p=v*vec2(.8,1.);float t=mix(p.x,p.y+sin(p.x*5.)*.08,w)*n,i=floor(t),g=fract(t)-.5,r=g*(1.-g*g*1.2);vec2 o=mix(vec2(1.,0.),vec2(0.,1.),w)*(-g/n+r*.34);vec3 e=vec3(f(p+o*1.06).r,f(p+o).g,f(p+o*.94).b);e+=pow(max(0.,1.-abs(g+.36)*9.),2.)*.16;e*=.93+.07*smoothstep(.5,.3,abs(g));gl_FragColor=vec4(pow(e,vec3(1./2.2)),1.);}`,
      });
      gl.setSize(W * 2, H * 2);
      gl.setRenderTarget(null);
      gl.render(quad(m), qs);
      return grain(
        cv(W, H, (x) => {
          x.imageSmoothingQuality = "high";
          x.drawImage(gl.domElement, 0, 0, W, H);
        }),
        9,
      );
    }
    const s = scene(
        null,
        studio("#ffffff", Q[1], [
          ["#ffffff", 7, -5, 6, 5, 3, 7],
          [Q[0], 4, 6, 0, 4, 5, 5],
          [Q[2], 4, -6, -4, 2, 5, 5],
        ]),
        1,
      ),
      b = cv(512, 640, (x, w, h) => {
        x.fillStyle = Q[3];
        x.fillRect(0, 0, w, h);
        x.filter = "blur(70px)";
        for (const [c, X, Y, r] of [
          [Q[0], 0.28, 0.3, 0.3],
          [Q[2], 0.78, 0.42, 0.3],
          [Q[1], 0.4, 0.78, 0.32],
        ]) {
          x.fillStyle = c;
          x.beginPath();
          x.arc((X + u(-0.1, 0.1)) * w, (Y + u(-0.1, 0.1)) * h, r * w, 0, 7);
          x.fill();
        }
      });
    const bt = tex(b),
      bp = new T.Mesh(new T.PlaneGeometry(9.6, 12), new T.MeshBasicMaterial({ map: bt }));
    bp.position.z = -4;
    s.add(bp);
    use(
      (c, o) =>
        new T.MeshPhysicalMaterial({
          color: c,
          transmission: 1,
          thickness: 1.5,
          roughness: k % 4 ? 0.02 : 0.22,
          ior: 1.42,
          dispersion: 5,
          iridescence: 0.7,
          iridescenceIOR: 1.35,
          attenuationColor: col(Q[1]),
          attenuationDistance: 5,
          clearcoat: 1,
        }),
      0.3,
    );
    const f = [
      () => tor(1.05, 0.42, "#ffffff"),
      () => ext(flowerS(6), 0.3, "#ffffff", { bevel: 0.3 }),
      () => at(rot(cap(0.52, 1.9, "#ffffff"), 0, 0, 0.7), 0.9, -1.2),
      () => ext(heart(), 0.35, "#ffffff", { bevel: 0.3 }),
      () => sph(1.35, "#ffffff"),
      () => ext(star(4, 1.2, 0.5), 0.3, "#ffffff", { bevel: 0.3 }),
    ];
    s.add(
      at(rot(f[(k / 2) % 6](), 0.35, -0.5, 0.2), 0, 0.25, 0, 1.25),
      at(sph(0.42, "#ffffff"), 1.35, -1.55, 0.8),
      at(rot(f[(k / 2 + 5) % 6](), 0.2, 0.5, 0.4), -1.35, -1.75, 0.3, 0.38),
    );
    return grain(
      shoot(s, cam(0, 0, 11.6, 0, -0.1, 0, 27), W, H, {
        n: 6,
        power: 1,
        sky: 0.3,
        expo: 0.95,
        focus: [0, 0, 0],
        flat: true,
      }),
      7,
    );
  },
  等距微缩(k) {
    const p = pals[(k * 3) % 8],
      bg = mixc(p[(k + 1) % 3], "#ffffff", 0.22);
    use((c, o) => std(c, o, { roughness: 0.75, clearcoat: 0.15 }), 0.08);
    const s = scene(bg, studio("#ffffff", bg, [["#ffffff", 4, -6, 8, 6, 6, 6]]), 0.6),
      fl = M(new T.PlaneGeometry(80, 80), bg, { ground: 1 });
    fl.rotation.x = -Math.PI / 2;
    fl.position.y = -0.42;
    s.add(fl);
    const w1 = mixc(p[0], "#ffffff", 0.55),
      w2 = mixc(p[1], "#ffffff", 0.5),
      room = (f, items) =>
        G(
          at(box(4.4, 0.3, 4.4, mixc(p[4], "#ffffff", 0.2)), 0, -0.3),
          at(box(4.2, 0.06, 4.2, f), 0, 0),
          at(box(4.4, 3, 0.16, w1), 0, 0, -2.2),
          at(box(0.16, 3, 4.4, w2), -2.2),
          at(box(1.2, 1.1, 0.06, "#dff3ff", { glow: 0.5 }), 0.9, 1.35, -2.1),
          at(box(1.32, 0.08, 0.14, p[3]), 0.9, 1.28, -2.08),
          at(cyl(1.3, 1.3, 0.03, p[2]), 0.2, 0.06, 0.2),
          items,
        ),
      isl = (top, items) => G(at(cyl(2.7, 2.3, 0.5, top), 0, -0.42), at(cyl(2.3, 1.5, 0.5, p[4]), 0, -0.8), items);
    const g = [
      () =>
        room("#e9c79b", [
          at(O.bed(p), -0.9, 0.06, -0.9),
          at(O.lamp(p), 1.7, 0.06, -1.7),
          at(O.plant(p), 1.6, 0.06, 1.2),
          at(O.shelf(p), -1.95, 0.06, 1.2, 1, 1.57),
        ]),
      () =>
        room("#d9b38c", [
          at(O.sofa(p), -0.1, 0.06, -1.55),
          at(O.table(p), 0.2, 0.06, 0.3),
          at(O.cup(p), 0.2, 0.73, 0.3, 0.4),
          at(O.plant(p), -1.6, 0.06, -1.5),
          at(O.lamp(p), 1.75, 0.06, -1.5),
          at(O.cat(p), 1.4, 0.06, 0.9, 0.5, -0.4),
        ]),
      () =>
        room("#cfa77c", [
          at(O.desk(p), -0.4, 0.06, -1.6, 1.15),
          at(O.chair(p), -0.3, 0.06, -0.6, 1.1, 3.1),
          at(O.shelf(p), 1.4, 0.06, -1.9),
          at(O.plant(p), -1.6, 0.06, 0.9),
        ]),
      () =>
        isl("#a8cf7a", [
          at(O.house(p), -0.2, 0.08, -0.3, 1.25, 0.5),
          at(O.tree(["#6fae5a", "#8cc46a", ...p.slice(2)]), 1.55, 0.08, -0.3),
          at(O.pine(["#4f8a55", "#6aa566", ...p.slice(2)]), -1.6, 0.08, 0.2),
          at(O.flower(p), 0.9, 0.08, 1.4, 0.5),
          at(O.car(p), 0.7, 0.08, 1.1, 0.42, 0.5),
        ]),
      () =>
        room("#e4d6c2", [
          at(box(2.4, 0.95, 0.6, p[0]), -0.5, 0.06, -1.2),
          at(O.cake(p), -1.2, 1, -1.2, 0.38),
          at(O.cup(p), 0, 1, -1.1, 0.4),
          at(O.table(p), 1.1, 0.06, 0.7),
          at(O.chair(p), 0.4, 0.06, 1.2, 1, 2.4),
          at(O.lamp(p), 1.8, 0.06, -1.7),
        ]),
      () =>
        isl("#f0d9a0", [
          at(O.palm(["#5fb06a", "#7cc47a", ...p.slice(2)]), -1, 0.08, -0.4),
          at(O.boat(p), 1.3, 0.08, 0.9),
          at(O.cactus(["#6aa566", ...p.slice(1)]), 0.5, 0.08, -1.4, 0.9),
          at(box(0.9, 0.1, 1.7, p[0]), -0.4, 0.08, 1.1),
        ]),
      () =>
        G(
          at(box(4.6, 0.3, 4.6, "#5b616b"), 0, -0.3),
          at(box(1.1, 0.05, 4.6, "#8b919b"), 1.7, 0),
          [0, 1, 2].map((i) =>
            at(
              block(1.15, 1.6 + ((k + i) % 3) * 0.8, 1.2, mixc(p[i], "#ffffff", 0.2), "#fff1b0", 0.6, 1),
              -1.4 + (i % 2) * 1.35,
              0,
              -1.4 + (i >> 1) * 1.5,
            ),
          ),
          at(O.tree(["#6fae5a", "#8cc46a", ...p.slice(2)]), 0.1, 0, 0.9, 0.75),
          at(O.car(p), 1.7, 0.05, 0.6, 0.5, 1.57),
          at(O.car([p[2], p[1], p[0], p[3], p[4]]), 0.1, 0, 1.85, 0.5),
        ),
      () =>
        isl("#e8eef5", [
          at(O.tower(p), 0, 0.08, -0.5, 0.95),
          at(O.pine(["#7fa8a0", "#a8c8c0", ...p.slice(2)]), 1.5, 0.08, 0.1),
          at(O.pine(["#7fa8a0", "#a8c8c0", ...p.slice(2)]), -1.5, 0.08, -0.2, 0.85),
          at(O.bunny([p[3], ...p.slice(1)]), 0.7, 0.08, 1.4, 0.5, 0.6),
        ]),
    ][k % 8]();
    if (k >= 8) g.rotation.y = 0;
    s.add(g);
    return shoot(s, iso(k % 8 === 3 || k % 8 === 5 || k % 8 === 7 ? 4 : 4.5, 0.8, 0.75), W, H, {
      n: 14,
      key: [3, 9, 6],
      power: 2.5,
      sky: 1,
      soft: 1.6,
      focus: [0, 0.6, 0],
      kc: "#fff2e0",
    });
  },
  低多边形(k) {
    const q = [
        [["#4f8a55", "#7fae62", "#a89a7a", "#f4f6f8"], ["#9fd4f0", "#fbe9d0"], ["#3f7a4a", "#5a9a5a"], "#5fb3d9"],
        [["#d98a4a", "#c8693a", "#a84f33", "#e8b98a"], ["#f7c99a", "#f2e3c8"], ["#7a8f4a", "#93a85a"], "#e0a060"],
        [["#c5d9e8", "#e4eff6", "#ffffff", "#ffffff"], ["#7fa8d0", "#f0d9e0"], ["#4a7a80", "#6a9aa0"], "#8fc0e0"],
        [["#3a3040", "#4a3a48", "#5a3a40", "#ff7a3a"], ["#2a1f38", "#e8704a"], ["#2f3a3a", "#3f4a44"], "#ff6a2a"],
        [["#c98a3a", "#e0a04a", "#a86a4a", "#f0e0c8"], ["#8fb8c8", "#f9dfb8"], ["#d9602a", "#e8a030"], "#6aa8b8"],
        [["#7a6ac0", "#9a7ad0", "#c890d8", "#ffe0f0"], ["#5a4aa0", "#ffb8c8"], ["#5a5ab0", "#8a6ac8"], "#8a90f0"],
      ][k % 6],
      sd = k * 13 + 3,
      Wd = 1200,
      Hd = k % 3 ? 900 : 1200;
    use((c, o) => std(c, o, { flatShading: true, roughness: 0.85 }), 0, 0.2);
    const s = scene(tex(grad(q[1])), studio(q[1][0], q[1][1]), 0.5);
    s.fog = new T.Fog(q[1][1], 20, 70);
    const hgt = (x, z) => {
      const r = Math.hypot(x * 0.9, z + 2),
        v = fbm(x * 0.16 + sd, z * 0.16, sd, 4);
      return (v - 0.42) * 5 + Math.max(0, (r - 6) * 0.42) * (v + 0.25) * (z < 3 ? 1 : 0.25) - 1;
    };
    s.add(
      land(60, 50, (x, z) => hgt(x + noise(x * 3, z * 3) * 0.3, z), "#fff", {
        nx: 74,
        nz: 62,
        flat: true,
        col: (y, x, z) =>
          mixc(
            y < 0.1 ? q[0][0] : y < 1.9 ? q[0][1] : y < 3.6 ? q[0][2] : q[0][3],
            "#000000",
            noise(x * 5, z * 5, 2) * 0.16,
          ),
      }),
    );
    const wtr = M(new T.PlaneGeometry(80, 60, 50, 40), q[3], { ground: 1 });
    wtr.rotation.x = -Math.PI / 2;
    wtr.position.y = -0.35;
    wtr.material.roughness = 0.25;
    wtr.material.transparent = true;
    wtr.material.opacity = 0.9;
    if (k % 6 === 3) {
      wtr.material.emissive = col(q[3]);
      wtr.material.emissiveIntensity = 0.9;
    }
    s.add(wtr);
    for (let i = 0; i < 230; i++) {
      const x = u(-15, 15),
        z = u(-16, 6),
        y = hgt(x, z);
      if (y < -0.15 || y > 2.6) continue;
      s.add(
        at(
          (k % 6 === 1 ? O.cactus : k % 2 ? O.tree : O.pine)([q[2][0], q[2][1], "#d9704a", "#eeeeee", "#5a4030"]),
          x,
          y - 0.05,
          z,
          u(0.35, 0.75),
          u(0, 6),
        ),
      );
    }
    s.add(at(rot(sph(1.7, "#fff4d8", { glow: 1.1, d: 1 }), 0, 0, 0), u(-6, 6), 8.2, -24));
    if (k % 4 === 0)
      s.add(
        at(
          O.house(["#c8553d", "#f4e3c0", "#5a3a2a", "#f3ead9", "#5a4030"]),
          0.6,
          Math.max(-0.2, hgt(0.6, 0.5)),
          0.5,
          0.8,
          0.5,
        ),
      );
    if (k % 4 === 2) s.add(at(O.boat(["#c8553d", "#fff", "#f0c060", "#ffffff", "#5a4030"]), 0.4, -0.4, 2.2, 0.8, 0.4));
    return shoot(s, cam(0, 3.4, 13.5, 0, 1.6, 0, 34, Wd / Hd), Wd, Hd, {
      n: 8,
      key: [-6, 6, 3],
      power: 2.6,
      kc: "#ffe6c4",
      sky: 0.55,
      area: 15,
      soft: 1,
      expo: 0.86,
    });
  },
  蒸汽波(k) {
    const Q = [
        ["#2a0a5e", "#ff4fa3", "#ffb56b"],
        ["#0f1c6b", "#7a4bff", "#ff8ad8"],
        ["#123a6b", "#3fd0d8", "#ffd6f2"],
        ["#5b2a86", "#ff7ac8", "#ffe6a8"],
      ][k % 4],
      s = scene(
        tex(grad([Q[0], Q[1], Q[2], Q[2]])),
        studio(Q[1], Q[0], [
          ["#ffffff", 5, -6, 5, 5, 3, 7],
          ["#59f3ff", 5, 6, 2, 3, 3, 6],
        ]),
        0.9,
      );
    s.fog = new T.Fog(Q[2], 14, 48);
    use((c, o) => std(c, o, { roughness: 0.35, clearcoat: 0.4 }), 0.06);
    const chk = k % 3 === 1,
      gt = tex(
        cv(128, 128, (x) => {
          x.fillStyle = chk ? "#ffffff" : mixc(Q[0], "#000000", 0.25);
          x.fillRect(0, 0, 128, 128);
          if (chk) {
            x.fillStyle = Q[0];
            x.fillRect(0, 0, 64, 64);
            x.fillRect(64, 64, 64, 64);
          } else {
            x.strokeStyle = "#ff8af0";
            x.lineWidth = 6;
            x.strokeRect(0, 0, 128, 128);
          }
        }),
        60,
        60,
      ),
      f = new T.Mesh(
        new T.PlaneGeometry(90, 90),
        new T.MeshStandardMaterial({
          map: gt,
          emissiveMap: chk ? null : gt,
          emissive: chk ? "#000" : "#ffffff",
          emissiveIntensity: 0.8,
          roughness: 0.25,
          metalness: 0.2,
        }),
      );
    f.rotation.x = -Math.PI / 2;
    f.receiveShadow = true;
    s.add(f);
    const sun = new T.Mesh(
      new T.CircleGeometry(4.6, 64),
      new T.MeshBasicMaterial({
        transparent: true,
        fog: false,
        map: tex(
          cv(512, 512, (x, w, h) => {
            const g = x.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, "#fff27a");
            g.addColorStop(0.55, "#ff7a9c");
            g.addColorStop(1, "#ff3fa0");
            x.fillStyle = g;
            x.fillRect(0, 0, w, h);
            for (let i = 0; i < 8; i++) x.clearRect(0, h * (0.48 + i * 0.066), w, 4 + i * 3.6);
          }),
        ),
      }),
    );
    sun.position.set((k % 5) - 2, 3.6, -26);
    s.add(sun);
    const wh = ["#ffffff", "#9ff5ee", "#ff8ad8", "#ffffff", Q[0]],
      grn = ["#26c2b0", "#3fe0c8", "#ff8ad8", "#ffffff", "#6b2a7a"];
    const it = [
      [at(O.palm(grn), -2.7, 0, -1, 1.25), at(O.palm(grn), 2.9, 0, -2.6, 1.4, 1), at(O.car(wh), 0.1, 0, 1, 0.82, -2.3)],
      [
        at(O.column(wh), -1.9, 0, -0.6, 1.2),
        at(O.column(wh), 1.9, 0, -0.6, 1.2),
        at(O.vase(["#ff8ad8", ...wh]), 0, 0, 0.9, 1),
      ],
      [at(O.arch(wh), 0, 0, -0.6, 1.7), at(sph(0.6, "#ffffff"), 0, 0.6, 0.4), at(O.stairs(wh), 0, 0, 0.2, 0.55)],
      [
        at(rot(M(new T.ConeGeometry(1.7, 2.4, 4), "#7af0ff"), 0, 0.78, 0), 0, 1.2, -1.6),
        at(O.palm(grn), -2.3, 0, 0.2, 1),
        at(sph(0.55, "#ffffff"), 1.5, 0.55, 1.3),
      ],
    ][(k >> 2) & 3];
    s.add(...it);
    s.traverse((m) => {
      if (m.isMesh && m.geometry.type === "SphereGeometry" && m.geometry.parameters.radius > 0.5) {
        m.material = new T.MeshPhysicalMaterial({ color: "#ffffff", metalness: 1, roughness: 0.05 });
      }
    });
    const o = bloom(
        shoot(s, cam(0, 1.5, 9.4, 0, 2, 0, 34), W, H, {
          n: 8,
          key: [-5, 6, 5],
          power: 2,
          kc: "#ffc8f0",
          sky: 0.5,
          area: 9,
        }),
        0.55,
        20,
      ),
      x = o.getContext("2d");
    x.fillStyle = "rgba(20,0,40,.07)";
    for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 2);
    return grain(o, 12);
  },
  超现实梦境(k) {
    const Q = [
        ["#8fc1e8", "#f8cfd8", "#fbe7d3"],
        ["#f2a48b", "#f9d3a9", "#fdeccb"],
        ["#6a6fc0", "#d59fd0", "#fbd0c4"],
        ["#9ad4cf", "#d9eee0", "#fff3dc"],
        ["#2f3f7a", "#8a6fb0", "#f0a8a0"],
        ["#e3b7d0", "#f7dbe0", "#fdf3ea"],
      ][k % 6],
      s = scene(tex(grad(Q)), studio(Q[0], Q[2], [["#ffffff", 4, -6, 6, 5, 5, 5]]), 0.55),
      Wd = k % 3 === 2 ? 1200 : W,
      Hd = k % 3 === 2 ? 900 : H;
    s.fog = new T.Fog(Q[2], 26, 90);
    use((c, o) => surf(std(c, o, { roughness: 0.8 }), { bump: 0.05, bf: 9 }), 0.05);
    const w = "#fdf6ee",
      a = pick(["#e8735a", "#f0a04a", "#5a7ac8", "#d95a7a"]),
      p = [a, w, "#f3c86a", w, "#8a6a7a"],
      cl = () =>
        [
          [-3.4, 3.7, -7, 1.5],
          [3.8, 4.8, -10, 1.9],
          [-0.8, 5.8, -16, 2.2],
          [5.2, 2.2, -14, 1.7],
          [-6, 1.6, -13, 1.6],
        ].map(([x, y, z, q]) => at(O.cloud(p), x + u(-1, 1), y + u(-0.3, 0.3), z, q));
    const g = G(
      [
        [() => at(O.door(p), 0, 0, 0, 1.35), () => at(O.moon(p), 1.7, 3.6, -9, 1.5)],
        [() => at(O.stairs([a, w, a, w, w]), 0, 0, 1, 1.15), () => at(O.arch(p), 0, 1.95, -2.1, 0.9)],
        [
          () => at(O.arch(p), -1.6, 0, 0, 1.25),
          () => at(O.arch(p), 0.2, 0, -1.6, 1.25),
          () => at(O.arch(p), 2, 0, -3.2, 1.25),
          () => at(sph(0.62, a), -1.6, 0.62, 0.9),
        ],
        [
          () => at(O.whale(["#7a94c8", ...p.slice(1)]), 0, 3, -1, 1.1, -0.3),
          () => at(O.cloak(p), 0.3, 0, 0.8, 0.7),
          () => at(O.boat(p), -1.6, 0, 0.4, 0.8),
        ],
        [
          () => at(O.bed([a, w, w, w, "#a87a6a"]), 0, 0, 0, 1, 0.5),
          () => at(O.moon(p), -1.7, 2.6, -5, 1.2),
          () => at(O.lamp(p), 1.6, 0, -0.3, 1.1),
        ],
        [
          () => at(O.chair([a, ...p.slice(1)]), -0.4, 0, 0.6, 1.5, 0.5),
          () => at(O.tree(["#f3a8b8", "#f8c8d0", ...p.slice(2)]), 0.8, 0, -0.8, 1.9),
        ],
        [
          () => at(O.column(p), -1.7, 0, 0, 1.15),
          () => at(O.column(p), 1.7, 0, 0, 1.15),
          () => at(sph(0.95, a), 0, 1.7, -0.4),
          () => at(sph(0.28, "#f3c86a"), -0.9, 0.28, 1.1),
        ],
        [() => at(O.tower([a, w, "#f3c86a", w, "#8a6a7a"]), 0, 0, -0.5, 1.15), () => at(O.boat(p), 1.7, 0, 1, 0.7)],
      ][k % 8].map((f) => f()),
      cl(),
    );
    s.add(g);
    const land1 = k % 4 === 3;
    if (land1)
      s.add(
        land(
          70,
          60,
          (x, z) =>
            (Math.sin(x * 0.5 + z * 0.7 + fbm(x * 0.2, z * 0.2) * 6) * 0.16 +
              (z < -5 ? fbm(x * 0.09, z * 0.09, 4) * 3.4 * Math.min(1, (-5 - z) / 8) : 0)) *
              Math.min(1, Math.hypot(x, z) / 5) -
            0.02,
          Q[1],
          {},
        ),
      );
    else {
      const m = g.clone();
      m.scale.y = -1;
      m.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = false;
          o.material = o.material.clone();
          o.material.side = T.DoubleSide;
        }
      });
      s.add(m);
      const wt = new T.Mesh(
        new T.PlaneGeometry(120, 120),
        surf(
          new T.MeshPhysicalMaterial({
            color: mixc(Q[1], Q[0], 0.4),
            roughness: 0.12,
            transparent: true,
            opacity: 0.62,
          }),
          { bump: 0.1, bf: 1.7 },
        ),
      );
      wt.rotation.x = -Math.PI / 2;
      wt.position.y = 0.002;
      wt.receiveShadow = true;
      s.add(wt);
    }
    return grain(
      shoot(s, cam(0, 1.35, 9.6, 0, 1.95, 0, 34, Wd / Hd), Wd, Hd, {
        n: 12,
        key: [-6, 6, 4],
        power: 2.1,
        kc: "#ffe3c8",
        sky: 0.7,
        soft: 1.4,
        area: 9,
        expo: 0.9,
      }),
      8,
    );
  },
  折纸(k) {
    const p = pals[(k * 3 + 5) % 8],
      bg = pick([p[3], mixc(p[1], "#ffffff", 0.35), mixc(p[2], "#ffffff", 0.3), p[4]]),
      nt = surf;
    use(
      (c, o) =>
        surf(std(c, { ...o, side: T.DoubleSide }, { flatShading: true, roughness: 0.95 }), {
          bump: 0.09,
          bf: 60,
          tint: 0.06,
          tf: 40,
        }),
      0,
      0.3,
    );
    const poly = (tr, c) => {
        const g = new T.BufferGeometry(),
          a = [];
        for (const t of tr) for (const v of t) a.push(...v);
        g.setAttribute("position", new T.Float32BufferAttribute(a, 3));
        g.computeVertexNormals();
        return M(g, c);
      },
      mirz = (t) => t.map((q) => q.map(([x, y, z]) => [x, y, -z]));
    const F = {
      crane: (c, d) => {
        const w = [
            [
              [-0.35, 0.1, 0.06],
              [0.4, 0.12, 0.06],
              [0.15, 0.78, 1.35],
            ],
            [
              [-0.35, 0.1, 0.06],
              [0.15, 0.78, 1.35],
              [-0.22, 0.62, 1.1],
            ],
          ],
          n = [
            [
              [0.35, 0.1, 0.07],
              [0.35, 0.1, -0.07],
              [1.0, 0.95, 0],
            ],
            [
              [0.92, 0.85, 0],
              [1.0, 0.95, 0],
              [1.28, 0.72, 0],
            ],
            [
              [-0.3, 0.1, 0.07],
              [-0.3, 0.1, -0.07],
              [-1.15, 0.82, 0],
            ],
          ],
          b = [
            [
              [-0.35, 0.1, 0.06],
              [0.4, 0.12, 0.06],
              [0.02, -0.3, 0],
            ],
            [
              [0, 0.32, 0],
              [-0.35, 0.1, 0.06],
              [0.4, 0.12, 0.06],
            ],
          ];
        return G(poly([...w, ...mirz(w)], c), poly([...n, ...b, ...mirz(b)], d));
      },
      boat: (c, d) => {
        const h = [
          [
            [-1, 0.55, 0],
            [-0.55, 0, 0.3],
            [0, 0.42, 0.34],
          ],
          [
            [-0.55, 0, 0.3],
            [0.55, 0, 0.3],
            [0, 0.42, 0.34],
          ],
          [
            [1, 0.55, 0],
            [0.55, 0, 0.3],
            [0, 0.42, 0.34],
          ],
          [
            [-0.55, 0, 0.3],
            [0.55, 0, 0.3],
            [0, 0, 0],
          ],
        ];
        return G(
          poly([...h, ...mirz(h)], c),
          poly(
            [
              [
                [-0.5, 0.3, 0],
                [0.5, 0.3, 0],
                [0, 1.15, 0],
              ],
            ],
            d,
          ),
        );
      },
      plane: (c, d) => {
        const w = [
            [
              [1.2, 0, 0],
              [-1, 0.1, 0.75],
              [-1, 0.06, 0.1],
            ],
          ],
          f = [
            [
              [1.2, 0, 0],
              [-1, 0.06, 0.1],
              [-0.95, -0.34, 0],
            ],
          ];
        return G(poly([...w, ...mirz(w)], c), poly([...f, ...mirz(f)], d));
      },
      fox: (c, d) =>
        G(
          poly(
            [
              [
                [-0.75, 0.95, 0],
                [-0.2, 0.72, 0.18],
                [-0.62, 0.35, 0.1],
              ],
              [
                [0.75, 0.95, 0],
                [0.2, 0.72, 0.18],
                [0.62, 0.35, 0.1],
              ],
              [
                [-0.2, 0.72, 0.18],
                [0.2, 0.72, 0.18],
                [0, 0, 0.42],
              ],
              [
                [-0.62, 0.35, 0.1],
                [-0.2, 0.72, 0.18],
                [0, 0, 0.42],
              ],
              [
                [0.62, 0.35, 0.1],
                [0.2, 0.72, 0.18],
                [0, 0, 0.42],
              ],
            ],
            c,
          ),
          poly(
            [
              [
                [-0.62, 0.35, 0.09],
                [0, 0, 0.41],
                [-0.3, 0.05, 0.1],
              ],
              [
                [0.62, 0.35, 0.09],
                [0, 0, 0.41],
                [0.3, 0.05, 0.1],
              ],
            ],
            "#ffffff",
          ),
          at(sph(0.05, "#222222"), 0, 0.03, 0.44),
        ),
      lotus: (c, d) =>
        G(
          [0, 1, 2].map((l) =>
            Array.from({ length: 8 }, (_, i) => {
              const m = poly(
                [
                  [
                    [0, 0, 0],
                    [0.32, 0.16, 0.5],
                    [0, 0.1, 0.62],
                  ],
                  [
                    [0, 0, 0],
                    [-0.32, 0.16, 0.5],
                    [0, 0.1, 0.62],
                  ],
                  [
                    [0.32, 0.16, 0.5],
                    [0, 0.1, 0.62],
                    [0, 0.5, 1.05],
                  ],
                  [
                    [-0.32, 0.16, 0.5],
                    [0, 0.1, 0.62],
                    [0, 0.5, 1.05],
                  ],
                ],
                l % 2 ? d : c,
              );
              m.rotation.set(-0.32 * l, 0, 0);
              const g = G(m);
              g.rotation.y = i * 0.785 + l * 0.39;
              g.scale.setScalar(1 - l * 0.2);
              return at(g, 0, l * 0.06);
            }),
          ),
        ),
      mount: (c, d) =>
        G(
          poly(
            [
              [
                [-1, 0, 0],
                [0, 1.6, 0],
                [-0.15, 0, 0.75],
              ],
              [
                [1, 0, 0],
                [0, 1.6, 0],
                [-0.15, 0, 0.75],
              ],
            ],
            c,
          ),
          poly(
            [
              [
                [-0.31, 1.1, 0.01],
                [0, 1.62, 0.01],
                [-0.05, 1.05, 0.27],
              ],
              [
                [0.31, 1.1, 0.01],
                [0, 1.62, 0.01],
                [-0.05, 1.05, 0.27],
              ],
            ],
            d,
          ),
        ),
      tree: (c, d) =>
        G(
          [0, 1, 2].map((i) =>
            at(
              poly(
                Array.from({ length: 6 }, (_, j) => {
                  const a = j * 1.047,
                    b = a + 1.047,
                    r = 0.75 - i * 0.17;
                  return [
                    [0, 0.8, 0],
                    [Math.cos(a) * r, 0, Math.sin(a) * r],
                    [Math.cos((a + b) / 2) * r * 0.62, 0.1, Math.sin((a + b) / 2) * r * 0.62],
                  ];
                }).concat(
                  Array.from({ length: 6 }, (_, j) => {
                    const a = j * 1.047,
                      b = a + 1.047,
                      r = 0.75 - i * 0.17;
                    return [
                      [0, 0.8, 0],
                      [Math.cos(b) * r, 0, Math.sin(b) * r],
                      [Math.cos((a + b) / 2) * r * 0.62, 0.1, Math.sin((a + b) / 2) * r * 0.62],
                    ];
                  }),
                ),
                i % 2 ? d : c,
              ),
              0,
              0.15 + i * 0.45,
            ),
          ),
        ),
      pin: (c, d) =>
        G(
          Array.from({ length: 4 }, (_, i) =>
            rot(
              G(
                poly(
                  [
                    [
                      [0, 0, 0.05],
                      [0, 0.9, 0],
                      [0.45, 0.45, 0.22],
                    ],
                    [
                      [0, 0, 0.05],
                      [0.45, 0.45, 0.22],
                      [0.12, 0.1, 0.12],
                    ],
                  ],
                  c,
                ),
                poly(
                  [
                    [
                      [0, 0.9, 0],
                      [0.9, 0.9, 0],
                      [0.45, 0.45, 0.22],
                    ],
                  ],
                  d,
                ),
              ),
              0,
              0,
              i * 1.571,
            ),
          ),
          at(sph(0.08, d), 0, 0, 0.16),
        ),
    };
    const s = scene(bg, studio("#ffffff", bg, [["#ffffff", 4, -6, 7, 5, 6, 6]]), 0.5);
    s.add(cyc(bg));
    const c = (i) => [p[i % 3], p[(i + 1) % 3]],
      X = k % 8,
      mk = (n, i, x, y, z, q, ry = 0) => at(F[n](...c(i)), x, y, z, q, ry);
    s.add(
      G(
        [
          () => [
            mk("crane", 0, 0, 1.6, 0, 1.75, -0.5),
            mk("crane", 1, -1.4, 3.05, -1.4, 0.75, -0.3),
            mk("crane", 2, 1.4, 0.5, 1, 0.65, -0.9),
          ],
          () => [
            mk("boat", 0, 0, 0, 0.2, 1.65, 0.35),
            mk("boat", 1, -1.5, 0, -1.2, 0.7, 0.2),
            mk("boat", 2, 1.35, 0, 1.5, 0.5, 0.6),
            mk("plane", 1, 0.9, 2.7, -1, 0.7, 0.3),
          ],
          () => [mk("fox", 0, 0, 0.3, 0.3, 2.1), mk("tree", 1, -1.7, 0, -1.2, 1.3), mk("tree", 1, 1.7, 0, -1, 1.1)],
          () => [
            mk("lotus", 0, 0, 0.1, 0, 1.55, 0.3),
            mk("lotus", 1, -1.4, 0.05, 1.6, 0.5, 0.1),
            mk("crane", 2, 1.1, 2.5, -0.6, 0.7, -0.4),
          ],
          () => [
            mk("mount", 0, -0.4, 0, -0.7, 2, 0.2),
            mk("mount", 1, 1.35, 0, 0.1, 1.25, -0.2),
            mk("tree", 2, -1.45, 0, 0.9, 0.75),
            mk("plane", 2, 0.7, 3.4, 0, 0.6, 0.4),
          ],
          () => [
            mk("plane", 0, 0, 1.75, 0, 1.7, 0.7),
            mk("plane", 1, -1.35, 3.1, -1.2, 0.7, 0.6),
            mk("plane", 2, 1.2, 0.55, 1, 0.6, 0.9),
          ],
          () => [
            at(rot(F.pin(...c(0)), -0.1, 0.2, 0.3), 0, 1.75, 0, 1.55),
            at(rot(F.pin(...c(1)), -0.1, -0.2, 0.1), -1.4, 0.75, 1, 0.6),
            at(rot(F.pin(...c(2)), -0.1, 0.3, 0.6), 1.4, 0.85, 0.9, 0.6),
          ],
          () =>
            [0, 1, 2, 3, 4, 5].map((i) =>
              mk(
                "tree",
                i,
                [0, -1.3, 1.35, -0.6, 0.75, 1.9][i],
                0,
                [0, -0.6, -0.4, 1.4, 1.5, 1][i],
                [1.75, 1.3, 1.45, 0.75, 0.85, 0.6][i],
                i,
              ),
            ),
        ][X](),
      ),
    );
    return shoot(s, cam(k < 8 ? 0 : 2.2, 2.6, 12, 0, 1.6, 0, 27), W, H, {
      n: 14,
      key: [-5, 7, 5],
      power: 2.5,
      sky: 1,
      soft: 1.7,
      lens: 0.05,
      focus: [0, 1.3, 0.3],
    });
  },
  赛博霓虹(k) {
    const N = [
        ["#ff2f7e", "#22e0ff", "#ffb02e"],
        ["#a04bff", "#22ffd0", "#ff4fd8"],
        ["#ff5a2a", "#ffd22e", "#2f8aff"],
        ["#22e0ff", "#ff3fb0", "#c8ff3f"],
      ][k % 4],
      Wd = k % 3 === 1 ? 1200 : W,
      Hd = k % 3 === 1 ? 900 : H,
      s = scene(
        tex(grad(["#05060f", "#0d1030", mixc(N[0], "#101030", 0.68)])),
        studio("#20264a", "#05060f", [
          [N[0], 4, -6, 3, 3, 3, 6],
          [N[1], 4, 6, 3, 3, 3, 6],
        ]),
        0.5,
      );
    s.fog = new T.Fog(mixc(N[0], "#101030", 0.72), 6, 42);
    use((c, o) => std(c, o, { roughness: 0.45, metalness: 0.3 }), 0.05);
    const g = G(),
      gly = (c) =>
        tex(
          cv(64, 192, (x) => {
            x.fillStyle = "#050510";
            x.fillRect(0, 0, 64, 192);
            x.strokeStyle = c;
            x.lineWidth = 4;
            x.strokeRect(5, 5, 54, 182);
            x.fillStyle = c;
            x.font = "700 44px 'Noto Sans SC',sans-serif";
            x.textAlign = "center";
            [..."酒夜茶面星雨电梦龙光"]
              .sort(() => env.r() - 0.5)
              .slice(0, 3)
              .forEach((t, i) => x.fillText(t, 32, 56 + i * 54));
          }),
        );
    for (const sd of [-1, 1])
      for (let i = 0; i < 11; i++) {
        const w = u(1.8, 2.8),
          h = u(4, 13),
          z = 3 - i * 2.5,
          x = sd * (3 + w / 2 + u(0, 0.4));
        g.add(
          at(
            block(
              w,
              h,
              2.4,
              pick(["#141828", "#1a1f33", "#22182c", "#101a26"]),
              pick(["#ffd9a0", N[1], "#ffe9c8", N[0]]),
              u(0.15, 0.45),
            ),
            x,
            0,
            z,
          ),
        );
        for (let j = 0; j < 3; j++) {
          const c = pick(N),
            v = env.r() < 0.5,
            y = u(0.8, Math.min(h, 6.5)),
            m = v
              ? new T.Mesh(
                  new T.BoxGeometry(0.08, 1.5, 0.5),
                  new T.MeshStandardMaterial({
                    color: "#000",
                    emissive: "#ffffff",
                    emissiveMap: gly(c),
                    emissiveIntensity: 2.4,
                  }),
                )
              : new T.Mesh(
                  new T.BoxGeometry(0.7, u(0.06, 0.3), 0.08),
                  new T.MeshStandardMaterial({ color: "#000", emissive: c, emissiveIntensity: 3 }),
                );
          g.add(at(v ? rot(m, 0, Math.PI / 2, 0) : m, sd * (3 - (v ? 0.28 : 0.1)), y, z + u(-1, 1)));
        }
      }
    for (let i = 0; i < 5; i++)
      g.add(
        at(
          rot(
            tube(
              [
                [-3.2, 0, 0],
                [0, -0.35, 0],
                [3.2, 0.1, 0],
              ],
              0.018,
              "#0a0a14",
            ),
            0,
            0,
            0,
          ),
          0,
          u(3, 6),
          -i * 3,
        ),
      );
    g.add(
      [
        () => at(O.cloak(["#141420", N[0], N[0], "#d9b8a0", "#333344"]), 0, 0, 2.2, 1.1),
        () => at(O.car(["#1f2433", N[1], N[0], "#0d1018", "#0a0a10"]), 0.2, 0, 1.4, 1, -1.35),
        () => at(O.robot(["#3a4058", "#59617e", N[1], "#141824", "#1a1d2a"]), 0, 0, 2, 0.85),
        () => at(O.cat(["#10101a", N[0], N[1], "#2a2a3a", N[1]]), 0.4, 0, 3.4, 0.6),
      ][k % 4](),
    );
    s.add(g);
    const m = g.clone();
    m.scale.y = -1;
    m.traverse((o) => {
      o.castShadow = false;
    });
    s.add(m);
    const wt = new T.Mesh(
      new T.PlaneGeometry(80, 80),
      surf(new T.MeshPhysicalMaterial({ color: "#070912", roughness: 0.25, transparent: true, opacity: 0.66 }), {
        bump: 0.25,
        bf: 2.6,
      }),
    );
    wt.rotation.x = -Math.PI / 2;
    s.add(wt);
    s.traverse((o) => {
      if (o.isMesh && o.parent && o.scale) for (const q of [].concat(o.material)) q.side = T.DoubleSide;
    });
    s.add(at(new T.PointLight(N[0], 30, 14), -2, 3, 1), at(new T.PointLight(N[1], 30, 14), 2, 2.4, 0));
    const o = bloom(
        shoot(s, cam((k % 5) * 0.2 - 0.4, 1.3, 9.2, 0, 2.5, -4, 46, Wd / Hd), Wd, Hd, {
          n: 5,
          power: 0.25,
          sky: 0.25,
          area: 10,
          expo: 1.15,
        }),
        0.8,
        16,
        1.3,
      ),
      x = o.getContext("2d");
    x.strokeStyle = "rgba(200,220,255,.13)";
    x.lineWidth = 1.2;
    for (let i = 0; i < 260; i++) {
      const a = u(0, Wd),
        b = u(0, Hd),
        l = u(18, 60);
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(a - l * 0.12, b + l);
      x.stroke();
    }
    return grain(o, 9, 0.25);
  },
  太阳朋克(k) {
    const Wd = k % 2 ? 1200 : W,
      Hd = k % 2 ? 900 : H,
      q = [
        ["#6db7e8", "#d8f0f5", "#fdf2d4"],
        ["#f3b27a", "#fbe0b4", "#fdf3da"],
        ["#8ccfc8", "#dff3e4", "#fffbe6"],
      ][k % 3],
      s = scene(tex(grad(q)), studio(q[0], q[2], [["#fff3d0", 6, -7, 6, 4, 5, 5]]), 0.85);
    s.fog = new T.Fog(q[1], 18, 60);
    use((c, o) => std(c, o, { roughness: 0.7 }), 0.1);
    const gr = ["#4f9a4a", "#6db555", "#8cc95f", "#3f8550"],
      w = pick(["#fdf8ee", "#f6ead8", "#ffffff"]),
      dot = new T.IcosahedronGeometry(1, 1),
      green = (R, y, n, s0 = 0.16) => {
        const m = new T.InstancedMesh(dot, new T.MeshStandardMaterial({ roughness: 0.9 }), n),
          M4 = new T.Matrix4(),
          c = new T.Color();
        for (let i = 0; i < n; i++) {
          const a = u(0, 6.28),
            r = R * (1 - u(0, 0.16)),
            z = u(0.6, 1.5) * s0;
          M4.compose(
            new T.Vector3(Math.cos(a) * r, y + u(-0.12, 0.08), Math.sin(a) * r),
            new T.Quaternion(),
            new T.Vector3(z, z * u(0.7, 1.3), z),
          );
          m.setMatrixAt(i, M4);
          m.setColorAt(i, c.set(pick(gr)));
        }
        m.castShadow = m.receiveShadow = true;
        return m;
      },
      spire = (R, n) =>
        G(
          Array.from({ length: n }, (_, i) => {
            const r = R * (1 - (i / n) * 0.62),
              y = i * 0.62;
            return G(
              at(cyl(r * 0.8, r * 0.8, 0.5, "#cfe6ea", { n: 48 }), 0, y),
              at(cyl(r, r, 0.14, w, { n: 48 }), 0, y + 0.5),
              green(r, y + 0.68, 60, 0.11),
            );
          }),
          at(
            (() => {
              const d = sph(R * 0.38, "#bfe6f0");
              d.material.roughness = 0.1;
              return d;
            })(),
            0,
            n * 0.62,
          ),
        ),
      dome = (r) =>
        G(
          at(
            (() => {
              const d = sph(r, "#d8f4f4");
              d.material = new T.MeshPhysicalMaterial({
                color: "#d8f4f4",
                transparent: true,
                opacity: 0.38,
                roughness: 0.05,
                metalness: 0.1,
              });
              return d;
            })(),
            0,
            0,
          ),
          at(rot(tor(r, 0.04, w), Math.PI / 2, 0, 0), 0, 0.03),
          [0, 1, 2, 3].map((i) => rot(tor(r, 0.025, w, { arc: Math.PI }), 0, i * 0.785, 0)),
          at(O.tree([gr[0], gr[1], "", "", "#7a5a40"]), 0, 0, 0, r * 0.75),
        );
    const hg = (x, z) => (fbm(x * 0.1 + k, z * 0.1, k, 3) - 0.45) * 1.6 + Math.max(0, -z - 9) * 0.12;
    s.add(land(80, 70, hg, "#9fd06a", { col: (y, x, z) => mixc("#a9d873", "#5fa84f", fbm(x * 0.3, z * 0.3, 2)) }));
    const a = [
      [-1.9, -2, 1.5, 6],
      [2.1, -4, 1.9, 8],
      [-4.8, -7, 1.7, 9],
      [5.6, -8, 1.6, 6],
      [0.4, -11, 2, 11],
    ];
    for (const [x, z, R, n] of a)
      s.add(at(spire(R * u(0.8, 1.05), n + (k % 3) - 1), x + u(-0.5, 0.5), hg(x, z) - 0.1, z));
    s.add(
      at(dome(0.95), k % 2 ? 1.9 : 1.6, hg(1.6, 1.4), 1.4),
      at(O.turbine(["", "", "", "#ffffff", ""]), -4, hg(-4, -1), -1, 0.95),
      at(O.turbine(["", "", "", "#ffffff", ""]), 4.7, hg(4.7, -3), -3, 1.15),
      at(O.turbine(["", "", "", "#ffffff", ""]), -7, hg(-7, -9), -9, 1.4),
    );
    for (let i = 0; i < 46; i++) {
      const x = u(-9, 9),
        z = u(-8, 5);
      if (Math.abs(x) < 1 && z > 0) continue;
      s.add(
        at(
          O[i % 5 ? "tree" : "cypress"]([pick(gr), pick(gr), "", "", "#7a5a40"]),
          x,
          hg(x, z) - 0.05,
          z,
          u(0.35, 0.75),
        ),
      );
    }
    for (let i = 0; i < 5; i++)
      s.add(at(rot(box(0.8, 0.05, 0.5, "#2f4f86"), -0.5, 0.4, 0), -1.6 + i * 0.95 - (k % 2), hg(0, 3) + 0.28, 3.4));
    for (let i = 0; i < 5; i++)
      s.add(at(O.cloud(["", "", "", "#ffffff"]), u(-9, 9), u(6, 9), u(-20, -12), u(1.4, 2.4)));
    return bloom(
      shoot(s, cam(0, 2.6, 12.5, 0, 2.7, -2, 36, Wd / Hd), Wd, Hd, {
        n: 8,
        key: [-6, 7, 5],
        power: 2.7,
        kc: "#fff0d0",
        sky: 0.6,
        area: 14,
        soft: 1,
        expo: 0.86,
      }),
      0.14,
      30,
    );
  },
  暗黑巴洛克(k) {
    const s = scene(
      "#070504",
      studio("#3a2a1c", "#050302", [
        ["#ffdca8", 12, -7, 5, 4, 3, 4],
        ["#8a4a2a", 2, 6, 2, 3, 3, 5],
      ]),
      0.3,
    );
    use((c, o) => {
      const gold = c === "gold" || c === "silver";
      return surf(
        std(gold ? (c === "gold" ? "#d9a441" : "#cfd0d0") : c, o, {
          metalness: gold ? 1 : 0,
          roughness: gold ? 0.22 : o.ground ? 0.8 : 0.42,
          clearcoat: gold || o.ground ? 0 : 0.35,
          sheen: o.ground ? 1 : 0,
          sheenColor: col("#aa4a3a"),
        }),
        { bump: o.ground ? 0.04 : 0.06, bf: 24, tint: 0.25, tf: 5 },
      );
    }, 0.06);
    const cl = ["#4a0f14", "#14251d", "#2a1a30", "#3a2413"][k % 4],
      g = new T.PlaneGeometry(12, 9, 170, 130);
    g.rotateX(-Math.PI / 2);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        z = P.getZ(i),
        f = Math.sin(x * 2.6 + fbm(x * 0.7 + k, z * 0.5) * 7) * 0.5 + 0.5;
      P.setY(
        i,
        z > 1.7
          ? -(z - 1.7) * 2 + f * 0.22 * Math.min(1, z - 1.7)
          : (fbm(x * 1.2 + k, z * 1.2, 5) - 0.5) * 0.14 * Math.min(1, Math.abs(x) * 0.4),
      );
    }
    g.computeVertexNormals();
    s.add(M(g, cl, { ground: 1, side: T.DoubleSide }));
    const pe = (c, r = 0.34) => {
        const m = G(sph(r * 0.45, mixc(c, "#000000", 0.3)));
        for (let i = 0; i < 34; i++) {
          const a = i * 2.4,
            y = 1 - (i / 33) * 1.25,
            q = Math.sqrt(Math.max(0.05, 1 - y * y)),
            b = sph(r * 0.36, mixc(c, "#fff0e0", env.r() * 0.4));
          b.scale.set(1, 0.32, 1);
          b.position.set(Math.cos(a) * q * r * 0.72, y * r * 0.6, Math.sin(a) * q * r * 0.72);
          b.lookAt(0, y * r * 0.2, 0);
          b.rotateX(1.2);
          m.add(b);
        }
        return m;
      },
      bouquet = (cs, vc) => {
        const v = O.vase([vc]),
          h = G(v);
        for (let i = 0; i < 13; i++) {
          const a = i * 2.4,
            r = 0.18 + i * 0.055;
          h.add(
            at(
              pe(pick(cs), u(0.28, 0.42)),
              Math.cos(a) * r,
              2.15 - r * 0.55 + u(-0.1, 0.22),
              Math.sin(a) * r * 0.7 + 0.1,
            ),
          );
        }
        for (let i = 0; i < 16; i++) {
          const l = sph(0.17, pick(["#23391f", "#33502a", "#1c2c1c"]));
          l.scale.set(0.6, 1.6, 0.16);
          const a = i * 2.1;
          h.add(at(rot(l, u(-0.8, 0.8), a, u(-1, 1)), Math.cos(a) * 0.72, 1.72 + u(-0.25, 0.6), Math.sin(a) * 0.5));
        }
        return h;
      },
      fr = ["#8c1f1c", "#c98a2a", "#6a1a3a", "#d9b04a"];
    const L = [
      () => [
        at(bouquet(["#e8c8b8", "#b8322f", "#f0e0c8"], "#23424a"), 0, 0, -0.4, 1.15),
        at(O.peach(["#c9703a", "", "", "", "#2a1a10"]), -1.2, 0.02, 0.8),
        at(O.grapes(["#2a1030", "#4a1a4a"]), 1.05, 0, 0.7),
      ],
      () => [
        at(O.candle(["gold", "", "", "#efe2c4"]), -0.9, 0, -0.2, 1.35),
        at(O.goblet(["gold"]), 0.35, 0, 0.1, 1.25),
        at(O.pear(["#b8a040", "", "", "", "#2a1a10"]), 1.3, 0.02, 0.7, 1),
        at(O.grapes(["#3a0f24", "#5a1a34"]), -0.2, 0, 1),
      ],
      () => [
        at(O.teapot(["silver"]), -0.2, 0, -0.1, 1.15),
        at(O.goblet(["silver"]), 1.2, 0, 0.3, 1),
        at(O.peach(["#c86a3a", "", "", "", "#2a1a10"]), -1.35, 0.02, 0.7),
        at(O.peach(["#b84a2a", "", "", "", "#2a1a10"]), -0.75, 0.02, 1.1, 0.9),
        at(O.candle(["gold", "", "", "#efe2c4"]), 0.7, 0, -1, 1.5),
      ],
      () => [
        at(bouquet(["#5a1a3a", "#c0392b", "#e0a898"], "gold"), 0.3, 0, -0.4, 1.1),
        at(O.candle(["silver", "", "", "#efe2c4"]), -1.3, 0, 0.1, 1.25),
        at(O.pear(["#a8902f", "", "", "", "#2a1a10"]), 1.35, 0.02, 0.9, 0.95),
      ],
    ][k % 4];
    const fl = [];
    L().forEach((m) => {
      s.add(m);
      if (k % 2 || k % 4 === 2)
        m.traverse((q) => {
          if (q.material?.emissiveIntensity === 3) fl.push(q);
        });
    });
    for (const q of fl) {
      const w = q.getWorldPosition(new T.Vector3());
      s.add(at(new T.PointLight("#ffa64a", 9, 9), w.x, w.y + 0.12, w.z + 0.1));
    }
    return grain(
      bloom(
        shoot(s, cam(k < 8 ? 0 : -1.4, 2 + (k >> 2) * 0.22, 8.4, 0, 1.15, 0, 27), W, H, {
          n: 16,
          key: [-6, 4.6, 3.4],
          power: 3.6,
          kc: "#ffd8a0",
          sky: 0.05,
          soft: 1.3,
          lens: 0.06,
          focus: [0, 1, 0.2],
          expo: 0.95,
        }),
        0.22,
        24,
      ),
      14,
      0.45,
    );
  },
};
A["故障艺术"] = async (k) => {
  const base = ["蒸汽波", "赛博霓虹", "超现实梦境", "暗黑巴洛克", "液态金属", "低多边形", "毛绒针织", "玻璃渐变"][
    k % 8
  ];
  env.r = rng(k * 7 + 900);
  const c = await A[base](k + 17 + (k >> 3) * 3),
    r = rng(k + 40),
    W = c.width,
    H = c.height,
    x = c.getContext("2d"),
    I = x.getImageData(0, 0, W, H),
    S = new Uint8ClampedArray(I.data),
    D = I.data,
    sh = Math.round(W * (0.008 + r() * 0.018)),
    vert = k % 3 === 1;
  const lum = (i) => S[i] * 0.3 + S[i + 1] * 0.6 + S[i + 2] * 0.1;
  if (k % 2) {
    const lo = 70 + r() * 50,
      a = Math.floor(H * r() * 0.4),
      b = a + Math.floor(H * (0.3 + r() * 0.4));
    if (vert)
      for (let X = 0; X < W; X++) {
        if (noise(X / 26, k) < 0.42) continue;
        for (let y = a; y < b; y++) {
          let e = y;
          while (e < b && lum((e * W + X) * 4) > lo && e - y < 260) e++;
          if (e - y > 6) {
            const q = Array.from({ length: e - y }, (_, j) => (y + j) * W + X).sort((m, n) => lum(m * 4) - lum(n * 4));
            q.forEach((m, j) => {
              for (let t = 0; t < 3; t++) D[((y + j) * W + X) * 4 + t] = S[m * 4 + t];
            });
            y = e;
          }
        }
      }
    else
      for (let y = a; y < b; y++) {
        if (noise(y / 22, k) < 0.4) continue;
        for (let X = 0; X < W; X++) {
          let e = X;
          while (e < W && lum((y * W + e) * 4) > lo && e - X < 320) e++;
          if (e - X > 6) {
            const q = Array.from({ length: e - X }, (_, j) => y * W + X + j).sort((m, n) => lum(m * 4) - lum(n * 4));
            q.forEach((m, j) => {
              for (let t = 0; t < 3; t++) D[(y * W + X + j) * 4 + t] = S[m * 4 + t];
            });
            X = e;
          }
        }
      }
  }
  const B = new Uint8ClampedArray(D);
  for (let y = 0; y < H; y++) {
    const n = noise(y / 34, k + 5),
      j = n > 0.62 ? Math.round((n - 0.62) * W * 0.55 * (noise(y / 9, k) - 0.4)) : 0;
    for (let X = 0; X < W; X++) {
      const i = (y * W + X) * 4,
        q = (o) => (y * W + Math.max(0, Math.min(W - 1, X + o))) * 4;
      D[i] = B[q(j - sh)];
      D[i + 1] = B[q(j) + 1];
      D[i + 2] = B[q(j + sh) + 2];
    }
  }
  x.putImageData(I, 0, 0);
  for (let i = 0; i < 9; i++) {
    const w = W * (0.1 + r() * 0.4),
      h = 8 + r() * 60,
      a = r() * (W - w),
      b = r() * (H - h);
    x.globalCompositeOperation = ["source-over", "difference", "screen"][i % 3];
    x.drawImage(c, a, b, w, h, a + (r() - 0.5) * W * 0.2, b + (r() - 0.5) * 30, w, h);
  }
  x.globalCompositeOperation = "source-over";
  x.fillStyle = "rgba(0,0,0,.13)";
  for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 2);
  return c;
};
const img = (s) =>
  new Promise((a, b) => {
    const i = new Image();
    i.onload = () => a(i);
    i.onerror = b;
    i.src = s;
  });
A["双重曝光"] = async (k, pics) => {
  const paper = ["#f1ece2", "#e9edf0", "#f4e9e1", "#ebe7dc"][k % 4],
    n = [
      "bear",
      "cloak",
      "bunny",
      "whale",
      "cat",
      "tree",
      "vase",
      "teapot",
      "palm",
      "duck",
      "goblet",
      "mushroom",
      "robot",
      "tower",
      "cypress",
      "rocket",
    ][k % 16],
    s = scene("#ffffff", null);
  use(() => new T.MeshBasicMaterial({ color: "#000000", side: T.DoubleSide }), 0.3);
  const o = O[n](["#000", "#000", "#000", "#000", "#000"]);
  s.add(o);
  const b = new T.Box3().setFromObject(o),
    z = b.getSize(new T.Vector3()),
    c = b.getCenter(new T.Vector3()),
    h = Math.max(z.y / 2 / 0.74, z.x / 2 / 0.8 / 0.8),
    C = new T.OrthographicCamera(-h * 0.8, h * 0.8, h, -h, -50, 50);
  C.position.set(c.x, c.y, c.z + 10);
  C.lookAt(c);
  gl.setSize(W, H);
  gl.setRenderTarget(null);
  gl.toneMapping = T.NoToneMapping;
  gl.render(s, C);
  const mask = cv(W, H, (x) => {
      x.drawImage(gl.domElement, 0, 0);
      const I = x.getImageData(0, 0, W, H);
      for (let i = 0; i < I.data.length; i += 4) I.data[i + 3] = 255 - I.data[i];
      x.putImageData(I, 0, 0);
    }),
    [p, q] = await Promise.all([img(pics[(k * 2) % pics.length]), img(pics[(k * 2 + 1) % pics.length])]),
    cover = (x, i, dx = 0, dy = 0, m = 1) => {
      const t = Math.max(W / i.width, H / i.height) * m;
      x.drawImage(i, (W - i.width * t) / 2 + dx, (H - i.height * t) / 2 + dy, i.width * t, i.height * t);
    },
    fill = cv(W, H, (x) => {
      cover(x, p, 0, 0, 1.05);
      x.globalCompositeOperation = "screen";
      x.globalAlpha = 0.75;
      x.save();
      x.translate(W, 0);
      x.scale(-1, 1);
      cover(x, q, 0, 0, 1.2);
      x.restore();
      x.globalAlpha = 1;
      x.globalCompositeOperation = "multiply";
      const g = x.createLinearGradient(0, 0, W * 0.5, H);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.5, ["#8a9ab0", "#a88a7a", "#7a9a90", "#9a86a0"][k % 4]);
      g.addColorStop(1, "#3a3a48");
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = "destination-in";
      x.drawImage(mask, 0, 0);
    });
  return grain(
    cv(W, H, (x) => {
      x.fillStyle = paper;
      x.fillRect(0, 0, W, H);
      x.save();
      x.globalAlpha = 0.13;
      x.globalCompositeOperation = "multiply";
      cover(x, p, 0, 0, 1.4);
      x.restore();
      const g = x.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.85);
      g.addColorStop(0, paper + "00");
      g.addColorStop(1, paper);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      x.drawImage(fill, 0, 0);
      x.globalCompositeOperation = "screen";
      const f = x.createLinearGradient(0, H * 0.62, 0, H * 0.92);
      f.addColorStop(0, "rgba(0,0,0,0)");
      f.addColorStop(1, paper);
      x.fillStyle = f;
      x.fillRect(0, 0, W, H);
    }),
    10,
  );
};
export const NS = [
    "蒸汽波",
    "超现实梦境",
    "黏土",
    "玻璃渐变",
    "等距微缩",
    "低多边形",
    "赛博霓虹",
    "太阳朋克",
    "液态金属",
    "折纸",
    "毛绒针织",
    "故障艺术",
    "充气玩具",
    "双重曝光",
    "暗黑巴洛克",
  ],
  N16 = 16;
export async function draw(a, k, pics) {
  env.r = rng(a * 100 + k * 7 + 1);
  return A[NS[a]](k, pics);
}
