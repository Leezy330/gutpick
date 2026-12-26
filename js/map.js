// The whole library as one island of pictures. Alike sits next to alike; touch any picture to look closer.
import {
  _,
  nm,
  h,
  W,
  hist,
  made,
  learnt,
  read,
  data,
  loadLib,
  page,
  view,
  css,
  tile,
  gone,
  src,
  loved,
  banned,
} from "./base.js";
import { look } from "./look.js";

export async function viewMap() {
  const my = view.token,
    pos = await Promise.all([data("map.bin"), loadLib()]).then((r) => r[0]);
  if (my !== view.token) return;
  const { cols, cell: cs, files, labels } = W.map,
    per = cols * cols,
    N = W.n,
    X = new Float32Array(N), // map units: the island is about 2.8 wide and 1.9 high
    Y = new Float32Array(N),
    S = new Float32Array(N),
    live = [];
  for (let i = 0; i < N; i++) {
    if (gone(i)) continue;
    live.push(i);
    X[i] = ((pos[i * 5] | (pos[i * 5 + 1] << 8)) / 65535) * 3 - 1.5;
    Y[i] = ((pos[i * 5 + 2] | (pos[i * 5 + 3] << 8)) / 65535) * 3 - 1.5;
    S[i] = pos[i * 5 + 4] / 5000;
  }
  const state = new Uint8Array(N); // 1 passed by, 2 picked, 3 treasured, 4 never again
  const count = () => {
    state.fill(0);
    for (const r of hist()) for (const i of [r.a, r.b]) state[i] = Math.max(state[i], 1);
    for (const r of made()) state[r.c ? r.b : r.a] = 2;
    for (const i of loved()) state[i] = 3;
    for (const i of banned()) state[i] = 4;
  };
  count();
  const been = live.reduce((s, i) => s + (state[i] > 0), 0),
    cv = h("canvas", { role: "img", "aria-label": _("Map of the library", "作品地图") }),
    x = cv.getContext("2d"),
    chips = h("div", { class: "hud bl slide" }),
    how = h("p", { id: "how" });
  page(
    h(
      "div",
      { class: "full-v" },
      cv,
      h(
        "div",
        { class: "hud tl st slim" },
        h("h2", {}, _(`${W.live.toLocaleString("en")} pictures, one island`, `${W.live} 张图，一座岛`)),
        how,
      ),
      chips,
    ),
  );
  let mode = "all",
    heat = null,
    z = 1,
    ox = 0,
    oy = 0,
    turned = null, // the island stands up where that makes it bigger, as on most phones
    low = null, // the whole island, painted once; moving it around costs nothing
    lowS = 0,
    calm = 0,
    still = true;
  const sheets = [],
    big = new Map();
  // where space is tight the island keeps clear of the heading and the buttons
  const edge = (s) => cv.parentElement?.querySelector(s)?.offsetHeight || 0,
    clear = (t) => t || (cv.clientWidth < 900 && cv.clientHeight > 380),
    top = (t = turned) => (clear(t) ? edge(".hud.tl") - 14 : 8),
    foot = (t = turned) => (clear(t) ? edge(".hud.bl") - 14 : 30),
    base = (t = turned) => {
      const w = cv.clientWidth,
        H = cv.clientHeight - top(t) - foot(t);
      return t ? Math.min(w / 1.98, H / 2.96) : Math.min(w / 2.96, H / 1.96);
    };
  const px = (i) => (turned ? Y[i] : X[i]),
    py = (i) => (turned ? X[i] : Y[i]);
  // how visible a picture is in this mode, 0 to 1
  const glow = (i) =>
    state[i] === 4
      ? 0.05
      : mode === "mine"
        ? [0.13, 0.5, 1, 1][state[i]]
        : mode === "love"
          ? state[i] === 3
            ? 1
            : 0.13
          : mode === "heat"
            ? 0.05 + 0.95 * heat[i] ** 2.4
            : 1;
  const star = (i) => (mode === "mine" ? state[i] === 2 || state[i] === 3 : mode === "love" && state[i] === 3);
  const put1 = (c, i, s, X0, Y0, min = 0) => {
    const t = tile(i),
      m = sheets[(t / per) | 0];
    if (!m) return;
    const q = Math.max(S[i] * s, min),
      k = t % per;
    c.globalAlpha = glow(i);
    c.drawImage(
      m,
      (k % cols) * cs,
      ((k / cols) | 0) * cs,
      cs,
      cs,
      X0 + px(i) * s - q / 2,
      Y0 + py(i) * s - q / 2,
      q,
      q,
    );
  };
  const bake = () => {
    const d = Math.min(2, devicePixelRatio || 1),
      s = Math.min(base() * d * 1.25, 1400),
      w = Math.ceil((turned ? 2 : 3) * s),
      H = Math.ceil((turned ? 3 : 2) * s);
    low = h("canvas", { width: w, height: H });
    lowS = s;
    const c = low.getContext("2d");
    c.imageSmoothingEnabled = true;
    for (const i of live) put1(c, i, s, w / 2, H / 2);
  };
  let queued = false;
  const draw = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      paint();
    });
  };
  const move = () => {
    still = false;
    clearTimeout(calm);
    calm = setTimeout(() => {
      still = true;
      draw();
    }, 140);
    draw();
  };
  const paint = () => {
    const w = cv.clientWidth,
      H = cv.clientHeight,
      d = Math.min(2, devicePixelRatio || 1);
    if (!w) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(H * d)) {
      const t = base(true) > base(false),
        fresh = turned == null || t !== turned;
      cv.width = Math.round(w * d);
      cv.height = Math.round(H * d);
      turned = t;
      if (fresh || z === 1) home();
      low = null;
    }
    if (!low) bake();
    x.setTransform(d, 0, 0, d, 0, 0);
    x.globalAlpha = 1;
    x.fillStyle = "#0c0c0c";
    x.fillRect(0, 0, w, H);
    const s = base() * z,
      see = live.filter((i) => {
        const a = ox + px(i) * s,
          b = oy + py(i) * s,
          q = S[i] * s;
        return a > -q && b > -q && a < w + q && b < H + q;
      });
    x.imageSmoothingEnabled = true;
    if (z < 1.6 || (!still && see.length > 3500)) {
      const k = s / lowS;
      x.drawImage(low, ox - (low.width / 2) * k, oy - (low.height / 2) * k, low.width * k, low.height * k);
    } else for (const i of see) put1(x, i, s, ox, oy);
    // close up, swap the small tiles for the real pictures
    if (s * 0.0108 > 44)
      for (const i of see) {
        const q = S[i] * s;
        let m = big.get(i);
        if (!m) {
          if (big.size > 300) big.delete(big.keys().next().value);
          m = new Image();
          m.onload = () => my === view.token && draw();
          m.src = src(i);
          big.set(i, m);
        }
        if (m.complete && m.naturalWidth) {
          const e = Math.min(m.naturalWidth, m.naturalHeight);
          x.globalAlpha = glow(i);
          x.drawImage(
            m,
            (m.naturalWidth - e) / 2,
            (m.naturalHeight - e) * 0.42,
            e,
            e,
            ox + px(i) * s - q / 2,
            oy + py(i) * s - q / 2,
            q,
            q,
          );
        }
      }
    // yours stand out, however far away you are
    if (mode === "mine" || mode === "love") for (const i of see) if (star(i)) put1(x, i, s, ox, oy, 20);
    x.globalAlpha = 1;
    x.strokeStyle = "#fff";
    x.lineWidth = 2;
    for (const i of see)
      if (state[i] === 3) {
        const q = Math.max(S[i] * s, star(i) ? 20 : 7) + 2;
        x.strokeRect(ox + px(i) * s - q / 2, oy + py(i) * s - q / 2, q, q);
      }
    how.parentElement.classList.toggle("off", z > 1.7);
    if (z < 3.4) {
      x.fillStyle = "#fff";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.shadowColor = "#000";
      const taken = []; // the biggest regions get their name first; one that would run into another waits until you zoom in
      for (const [c, a, b] of labels.slice().sort((p, q) => W.count[q[0]] - W.count[p[0]])) {
        const f = Math.max(13, Math.min(34, s * (0.028 + 0.034 * Math.sqrt(W.count[c] / 4489))));
        x.font = `900 ${f}px ${css("--serif")}`;
        x.shadowBlur = f * 0.7;
        const t = nm(W.names[W.cats[c]]),
          u = ox + (turned ? b : a) * s,
          v = oy + (turned ? a : b) * s,
          r = x.measureText(t).width / 2 + 3;
        if (taken.some(([p, q, o, e]) => Math.abs(p - u) < o + r && Math.abs(q - v) < (e + f) * 0.6)) continue;
        taken.push([u, v, r, f]);
        x.fillText(t, u, v);
        x.fillText(t, u, v);
      }
      x.shadowBlur = 0;
    }
  };
  const home = () => {
      z = 1;
      ox = cv.clientWidth / 2;
      oy = (cv.clientHeight + top() - foot()) / 2;
    },
    zoom = (f, X, Y) => {
      const n = Math.max(0.8, Math.min(70, z * f));
      ox = X - ((X - ox) * n) / z;
      oy = Y - ((Y - oy) * n) / z;
      z = n;
      move();
    };
  const TEXT = {
    all: () =>
      _(
        "Alike sits next to alike. Zoom in, and open any picture you like.",
        "相似的挨在一起。放大了看，喜欢哪张就点开。",
      ),
    mine: () =>
      _(
        `You've been past ${been} of them. The bright ones are what you picked.`,
        `你走过了 ${been} 张，亮着的是你选中的。`,
      ),
    love: () =>
      loved().length
        ? _("Where the pictures you treasured live.", "你珍藏的那些，住在这些地方。")
        : _("Nothing treasured yet. Open a picture and tap Treasure.", "还没有珍藏。点开一张图，就能珍藏它。"),
    heat: () =>
      _(
        "The brighter a place, the more it looks like what you pick. The dark parts you'd walk past.",
        "越亮的地方越像你会选的，暗的地方你大概会走过去。",
      ),
  };
  const setMode = async (m) => {
    if (m === "heat" && !heat) {
      const A = await read().catch(() => null);
      if (!A || my !== view.token) return;
      const o = live.slice().sort((a, b) => A.mean[a] - A.mean[b]);
      heat = new Float32Array(N);
      o.forEach((i, k) => (heat[i] = k / o.length));
    }
    mode = m;
    how.textContent = TEXT[m]();
    low = null;
    draw();
    chips.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === m)));
  };
  chips.append(
    ...[
      ["all", _("Everything", "全部")],
      ...(been ? [["mine", _("Where I've been", "我走过的")]] : []),
      ["love", _("Treasured", "珍藏的")],
      ...(learnt() >= 24 ? [["heat", _("Where I'd feel at home", "我会喜欢的地方")]] : []),
    ].map(([m, t]) =>
      h("button", { class: "chip", "data-m": m, "aria-pressed": "false", onclick: () => setMode(m) }, t),
    ),
    h("i", { class: "gapx" }),
    h(
      "button",
      { class: "chip", onclick: () => zoom(1.8, cv.clientWidth / 2, cv.clientHeight / 2) },
      _("Closer", "放大"),
    ),
    h(
      "button",
      {
        class: "chip",
        onclick: () => {
          if (z > 1.9) zoom(1 / 1.8, cv.clientWidth / 2, cv.clientHeight / 2);
          else {
            home();
            draw();
          }
        },
      },
      _("Back", "缩小"),
    ),
  );
  const hit = (a, b) => {
    const s = base() * z;
    let best = -1,
      bd = 1e9;
    for (const i of live) {
      const e = Math.max(Math.abs(ox + px(i) * s - a), Math.abs(oy + py(i) * s - b)) - (S[i] * s) / 2;
      if (e < bd) {
        bd = e;
        best = i;
      }
    }
    if (bd > 8 || state[best] === 4) return;
    look(best);
  };
  const repaint = () => {
    if (my !== view.token) return removeEventListener("felt", repaint);
    count();
    low = null;
    how.textContent = TEXT[mode]();
    draw();
  };
  addEventListener("felt", repaint);
  const P = new Map();
  let moved = 0,
    gapD = 0;
  cv.addEventListener("pointerdown", (e) => {
    cv.setPointerCapture(e.pointerId);
    P.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (P.size === 1) moved = 0;
    gapD = 0;
  });
  cv.addEventListener("pointermove", (e) => {
    const p = P.get(e.pointerId);
    if (!p) return;
    const q = [e.offsetX, e.offsetY];
    if (P.size === 1) {
      ox += q[0] - p[0];
      oy += q[1] - p[1];
      moved += Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
      move();
    }
    P.set(e.pointerId, q);
    if (P.size === 2) {
      const [a, b] = [...P.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (gapD) zoom(d / gapD, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      gapD = d;
      moved = 99;
    }
  });
  for (const t of ["pointerup", "pointercancel"])
    cv.addEventListener(t, (e) => {
      P.delete(e.pointerId);
      if (t === "pointerup" && moved < 6 && !P.size) hit(e.offsetX, e.offsetY);
      gapD = 0;
    });
  cv.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoom(Math.exp(-e.deltaY * 0.0016), e.offsetX, e.offsetY);
    },
    { passive: false },
  );
  setMode("all");
  new ResizeObserver(() => cv.isConnected && draw()).observe(cv);
  files.forEach((f, k) => {
    const m = new Image();
    m.onload = () => {
      sheets[k] = m;
      low = null;
      if (my === view.token) draw();
    };
    m.src = new URL("../" + f, import.meta.url).href;
  });
}
