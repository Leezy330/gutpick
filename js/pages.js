// Today, Discover, Map, Museum, Studio, Credits.
import {
  _,
  nm,
  h,
  $,
  put,
  W,
  me,
  T,
  hist,
  made,
  learnt,
  wonIds,
  read,
  ask,
  loadLib,
  load,
  thumb,
  works,
  credit,
  caption,
  strand,
  page,
  sec,
  btn,
  go,
  say,
  copy,
  pct,
  view,
  FREE,
  opened,
  told,
  ready,
  palette,
  css,
  cell,
  ST,
  G,
  src,
  rec,
  exportAll,
} from "./base.js";
import { tasteOf, best, side } from "./taste.js";
import { face, viewQuick } from "./pick.js";
import { importBtn } from "./profile.js";
import { quickSet } from "./share.js";

const NUM = (k) => _(["", "first", "second", "third"][k], "零一二三"[k]),
  str = (r) => Math.max(r.p, 1 - r.p);

/* ---------- today ---------- */
export async function viewToday() {
  if (!made().length) return viewQuick(true);
  const D = made(),
    n = D.length,
    un = me.sets.at(-1),
    mid = un && !un.done && un.rows.length,
    k = ready(),
    next = [1, 2, 3].find((q) => !opened(q)),
    my = view.token;
  await loadLib().catch(() => {});
  if (my !== view.token) return;
  const start = btn(
    mid
      ? _(`Carry on, ${un.plan.length - un.rows.length} left`, `接着选，还剩 ${un.plan.length - un.rows.length} 组`)
      : _("Start a round of 40", "开始一轮，40 组"),
    "#choose",
    k || !told(),
  );
  const [t, p, act] = k
    ? [
        _(`The ${NUM(k)} seal is ready to open`, `第${NUM(k)}道封条可以拆了`),
        [
          "",
          _("Inside: how much you follow the crowd.", "里面是你有多随大流。"),
          _("Inside: the words your picks use for you.", "里面是你的选择替你说出的词。"),
          _("Inside: the whole you.", "里面是完整的你。"),
        ][k],
        btn(_("Open it", "去拆封"), "#profile"),
      ]
    : !told()
      ? [
          _("Say who you think you are, before you find out", "先说说你以为的自己"),
          _(
            "One minute, sealed until you've picked enough. Without it there's no way to measure the gap.",
            "一分钟写完，封起来，等选够了再对照。没有这一步，就量不出你和自己的差距。",
          ),
          btn(_("Write it down", "写下你以为的自己"), "#self"),
        ]
      : [
          next
            ? _(
                `${FREE[next] - learnt()} picks to the ${NUM(next)} seal`,
                `离第${NUM(next)}道封条，还差 ${FREE[next] - learnt()} 次`,
              )
            : _("The strand keeps growing", "带子还在变长"),
          _(
            "A round takes two or three minutes. Don't think too long; the first look is the honest one.",
            "每轮 40 组，两三分钟。别想太久，第一眼最诚实。",
          ),
          null,
        ];
  const cv = h("canvas", {
      id: "strand",
      role: "img",
      "aria-label": _(`A strand of ${n} picks`, `${n} 次选择连成的色带`),
    }),
    L = me.sets.filter((s) => s.done).at(-1),
    kept = L
      ? L.rows
          .filter((r) => r.c < 2)
          .map((r) => (r.c ? r.b : r.a))
          .slice(-10)
          .reverse()
      : [];
  page(
    h(
      "div",
      { class: "home" },
      h("div", { class: "w top" }, h("div", {}, h("h1", {}, t), h("p", {}, p)), h("div", { class: "row" }, act, start)),
      h("div", { class: "sw" }, cv),
      h(
        "div",
        { class: "w cap" },
        h(
          "span",
          {},
          _(
            "One stripe is one pick. Above the line is what you kept, below it what you left.",
            "一道竖线是一次选择。上面是你选的，下面是你放弃的。",
          ),
        ),
        h(
          "span",
          {},
          _(
            `${n} picks, ${new Set(D.flatMap((r) => [r.a, r.b])).size} of ${W.n.toLocaleString("en")} images seen`,
            `${n} 次选择，见过 ${new Set(D.flatMap((r) => [r.a, r.b])).size} 件，图库共 ${W.n} 件`,
          ),
        ),
      ),
    ),
    h(
      "section",
      { class: "w" },
      h(
        "div",
        { class: "seals" },
        [1, 2, 3].map((q) => {
          const f = Math.min(1, learnt() / FREE[q]);
          return h(
            "a",
            { href: "#profile" },
            h("i", { style: `width:${f * 100}%` }),
            h(
              "b",
              {},
              ["", _("You and the crowd", "你有多随大流"), _("Your words", "你的词"), _("The whole you", "完整的你")][
                q
              ],
            ),
            h(
              "span",
              { class: "dim" },
              opened(q)
                ? _("Opened", "已拆封")
                : f >= 1
                  ? _("Ready to open", "可以拆了")
                  : _(`Sealed, ${FREE[q] - learnt()} picks to go`, `封存中，还差 ${FREE[q] - learnt()} 次`),
            ),
          );
        }),
      ),
    ),
    mid
      ? null
      : sec(
          h("h2", {}, _("What should this round be about?", "这一轮，练哪一面")),
          h(
            "p",
            { class: "dim" },
            _(
              "Everything, by default. Redecorating? Only look at Live. New wardrobe? Only Wear.",
              "默认什么都看。最近要装修，就只看「住」；想换衣服，就只看「穿」。",
            ),
          ),
          faces(),
        ),
    kept.length
      ? sec(
          h("h2", {}, _("What you kept last time", "上一轮你留下的")),
          h(
            "div",
            { class: "th full" },
            kept.map((i) => thumb(i)),
          ),
          h(
            "div",
            { class: "row" },
            h("a", { href: "#museum" }, _("They're already hanging in your museum", "它们已经挂进你的美术馆")),
            quickSet() ? h("a", { href: "#result" }, _("Your quick result and share card", "快测结果和分享卡")) : null,
          ),
        )
      : null,
    sec(
      h("h2", {}, _("Your data stays here", "数据只在你这里")),
      h(
        "p",
        {},
        _(
          "Everything is saved in this browser and nowhere else. To move to another device, export it, then open Profile there and import it.",
          "所有记录只存在这个浏览器里。想换设备，先导出，再到那边的“档案”页导入。",
        ),
      ),
      h("div", { class: "row" }, btn(_("Export my picks", "导出记录"), exportAll, true), importBtn()),
    ),
  );
  strand(cv, D, { tip: true });
}
function faces() {
  const cnt = W.scenes.map(() => 0);
  for (const r of made()) cnt[W.scenes.findIndex((s) => s.cats.includes(W.cats[G(r.a)]))]++;
  const box = h(
    "div",
    { class: "faces full", role: "group", "aria-label": _("What this round is about", "这一轮看什么") },
    [
      [_("All", "全"), _("A mix of everything", "所有领域混着来"), -1],
      ...W.scenes.map((s, k) => [
        nm(s),
        s.cats
          .map((c) => nm(W.names[c]))
          .slice(0, 4)
          .join(_(", ", "、")),
        k,
      ]),
    ].map(([f, t, k]) =>
      h(
        "button",
        {
          "aria-pressed": String(face.k === k),
          onclick: () => {
            face.k = k;
            box.replaceWith(faces());
          },
        },
        h("b", {}, f),
        h("span", {}, t),
        h("small", {}, k < 0 ? _("Default", "默认") : _(`${cnt[k]} picks`, `选过 ${cnt[k]} 次`)),
      ),
    ),
  );
  return box;
}

/* ---------- discover: things you have never seen that you should love ---------- */
let more = [],
  scene = -1;
export async function viewDiscover() {
  const my = view.token;
  if (learnt() < 24)
    return page(
      sec(
        h("h1", {}, _("Things you haven't seen yet, and should love", "你没见过，但应该会喜欢的")),
        h("p", {}, _("Pick 30 pairs first, so I know where to look.", "先选 30 组，我才知道往哪里找。")),
        btn(_("Start picking", "开始选"), "#quick"),
      ),
    );
  const box = h("div"),
    cats = scene < 0 ? null : W.scenes[scene].cats.map((c) => W.cat[c]);
  await loadLib();
  more = [];
  const chips = h(
    "div",
    { class: "row chips" },
    [[-1, _("Everything", "全部")], ...W.scenes.map((s, k) => [k, nm(s)])].map(([k, t]) =>
      h(
        "button",
        {
          class: "tab",
          "aria-pressed": String(k === scene),
          onclick: () => {
            scene = k;
            go("discover");
          },
        },
        t,
      ),
    ),
  );
  const grid = h("div", { class: "full grid" }),
    add = async () => {
      const wait = h("p", { class: "dim full" }, _("Looking through the library for you", "正在图库里替你找"));
      grid.append(wait);
      const ids = await ask("discover", { hist: hist(), n: 24, cats, skip: more });
      if (my !== view.token || !ids) return;
      more.push(...ids);
      const C = await Promise.all(ids.map((i) => credit(i).catch(() => null)));
      wait.remove();
      grid.append(
        ...ids.map((i, k) => h("figure", {}, thumb(i, C[k]?.t), h("figcaption", {}, C[k] ? caption(i, C[k]) : null))),
      );
    };
  page(
    sec(
      h("h1", {}, _("Things you haven't seen yet, and should love", "你没见过，但应该会喜欢的")),
      h(
        "p",
        {},
        _(
          `From ${W.n.toLocaleString("en")} images, the ones closest to what your ${made().length} picks say. If they feel wrong, pick some more.`,
          `从 ${W.n} 张图里，按你的 ${made().length} 次选择找出来的。要是觉得不对，就再选几轮。`,
        ),
      ),
      chips,
      grid,
      btn(_("More", "再来一些"), add, true),
    ),
  );
  await add();
}

/* ---------- map: the whole library laid out by likeness; only where you've been is lit ---------- */
export async function viewMap() {
  const my = view.token;
  await loadLib();
  if (my !== view.token) return;
  const [gw, gh] = W.grid,
    { tw, th, cols, cell: cs, files } = W.atlas,
    state = new Uint8Array(W.n);
  for (const r of hist()) {
    state[r.a] ||= 1;
    state[r.b] ||= 1;
  }
  for (const r of made()) state[r.c ? r.b : r.a] = 2;
  const at = new Int32Array(gw * gh).fill(-1);
  for (let i = 0; i < W.n; i++) at[cell(i)] = i;
  const seen = state.reduce((s, v) => s + (v > 0), 0),
    any = seen > 0,
    cv = h("canvas", { role: "img", "aria-label": _("Map of the library", "作品地图") }),
    x = cv.getContext("2d"),
    chips = h("div", { class: "hud bl" }),
    card = h("div", { class: "card", hidden: true });
  page(
    h(
      "div",
      { class: "full-v" },
      cv,
      h(
        "div",
        { class: "hud tl st" },
        h(
          "h2",
          {},
          any
            ? _(
                `You've walked ${((seen / W.n) * 100).toFixed(1)}% of it`,
                `你走过了 ${((seen / W.n) * 100).toFixed(1)}%`,
              )
            : _("The whole library", "整个图库"),
        ),
        h(
          "p",
          { id: "how" },
          any
            ? _(
                "Similar images sit together. Only the ones you've seen are lit; tap one to see who made it.",
                "相似的作品挨在一起。只有你见过的才亮，点开能看是谁做的。",
              )
            : _("Similar images sit together. It lights up as you pick.", "相似的作品挨在一起，选过的地方会亮起来。"),
        ),
      ),
      chips,
      card,
    ),
  );
  let mode = any ? "seen" : "all",
    heat = null,
    z = 1,
    ox = 0,
    oy = 0;
  const imgs = [],
    mask = h("canvas", { width: gw, height: gh }),
    big = new Map();
  const veil = () => {
    const m = mask.getContext("2d"),
      D = m.createImageData(gw, gh);
    for (let c = 0; c < gw * gh; c++) {
      const i = at[c],
        o = c * 4;
      let a = 255;
      if (i >= 0) {
        const s = state[i];
        if (mode === "all") a = 0;
        else if (mode === "seen") a = s ? 0 : 225;
        else if (mode === "won") a = s === 2 ? 0 : s ? 205 : 236;
        else {
          const v = 1 - heat[i];
          a = Math.round(18 + v ** 0.7 * 222);
        }
      }
      D.data[o] = D.data[o + 1] = D.data[o + 2] = 12;
      D.data[o + 3] = a;
    }
    m.putImageData(D, 0, 0);
  };
  let queued = false;
  const draw = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        paint();
      });
    }
  };
  const paint = () => {
    const w = cv.clientWidth,
      H = cv.clientHeight,
      d = Math.min(2, devicePixelRatio || 1);
    if (!w) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(H * d)) {
      cv.width = Math.round(w * d);
      cv.height = Math.round(H * d);
    }
    x.setTransform(d, 0, 0, d, 0, 0);
    x.fillStyle = "#0c0c0c";
    x.fillRect(0, 0, w, H);
    const s = base() * z;
    x.imageSmoothingEnabled = true;
    imgs.forEach((im, k) => {
      if (im)
        x.drawImage(
          im,
          ox + (((k % cols) * tw) / cs) * s,
          oy + ((((k / cols) | 0) * th) / cs) * s,
          (im.width / cs) * s,
          (im.height / cs) * s,
        );
    });
    if (s > 70) {
      const c0 = Math.max(0, Math.floor(-ox / s)),
        c1 = Math.min(gw - 1, Math.floor((w - ox) / s)),
        r0 = Math.max(0, Math.floor(-oy / s)),
        r1 = Math.min(gh - 1, Math.floor((H - oy) / s));
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++) {
          const i = at[r * gw + c];
          if (i < 0 || (mode !== "all" && mode !== "heat" && !state[i])) continue;
          let m = big.get(i);
          if (!m) {
            if (big.size > 260) big.delete(big.keys().next().value);
            m = new Image();
            m.onload = () => {
              if (my === view.token) draw();
            };
            m.src = src(i);
            big.set(i, m);
          }
          if (m.complete && m.naturalWidth) {
            const q = Math.min(m.naturalWidth, m.naturalHeight);
            x.drawImage(m, (m.naturalWidth - q) / 2, (m.naturalHeight - q) * 0.42, q, q, ox + c * s, oy + r * s, s, s);
          }
        }
    }
    x.imageSmoothingEnabled = false;
    x.drawImage(mask, ox, oy, gw * s, gh * s);
    if (z < 3.2) {
      x.fillStyle = "#fff";
      x.textAlign = "center";
      x.font = `900 ${Math.max(15, Math.min(30, s * 6))}px ${css("--serif")}`;
      x.shadowColor = "#000";
      x.shadowBlur = 14;
      W.labels.forEach(([c, u, v]) => x.fillText(nm(W.names[W.cats[c]]), ox + u * s, oy + v * s));
      x.shadowBlur = 0;
    }
  };
  const base = () => Math.max(cv.clientWidth / gw, cv.clientHeight / gh),
    home = () => {
      z = 1;
      ox = (cv.clientWidth - gw * base()) / 2;
      oy = (cv.clientHeight - gh * base()) / 2;
    },
    zoom = (f, X, Y) => {
      const n = Math.max(0.6, Math.min(48, z * f));
      ox = X - ((X - ox) * n) / z;
      oy = Y - ((Y - oy) * n) / z;
      z = n;
      draw();
    };
  const setMode = async (m) => {
    if (m === "heat" && !heat) {
      const A = await read().catch(() => null);
      if (!A || my !== view.token) return;
      const o = Array.from(A.mean.keys()).sort((a, b) => A.mean[a] - A.mean[b]);
      heat = new Float32Array(o.length);
      o.forEach((i, k) => (heat[i] = k / o.length));
    }
    if (m !== mode)
      $("#how").textContent =
        m === "heat"
          ? _(
              "The brighter a place, the more it looks like what you pick. The dark parts you'd walk past.",
              "越亮的地方越像你会选的，暗的地方你大概会走过去。",
            )
          : m === "won"
            ? _("Only the ones you kept are lit.", "只有你选中的才亮。")
            : _(
                "Similar images sit together. Only the ones you've seen are lit; tap one to see who made it.",
                "相似的作品挨在一起。只有你见过的才亮，点开能看是谁做的。",
              );
    mode = m;
    veil();
    draw();
    [...chips.querySelectorAll("[data-m]")].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === m)));
  };
  chips.append(
    ...(any
      ? [
          ["seen", _("Seen", "走过的")],
          ["won", _("Kept", "选中的")],
          ...(learnt() >= 24 ? [["heat", _("Where you'd feel at home", "你会喜欢的地方")]] : []),
        ]
      : []
    ).map(([m, t]) =>
      h("button", { class: "chip", "data-m": m, "aria-pressed": String(m === mode), onclick: () => setMode(m) }, t),
    ),
    h(
      "button",
      { class: "chip", onclick: () => zoom(1.7, cv.clientWidth / 2, cv.clientHeight / 2) },
      _("Closer", "放大"),
    ),
    h(
      "button",
      { class: "chip", onclick: () => zoom(1 / 1.7, cv.clientWidth / 2, cv.clientHeight / 2) },
      _("Back", "缩小"),
    ),
  );
  const hit = async (X, Y) => {
    const s = base() * z,
      c = Math.floor((X - ox) / s),
      r = Math.floor((Y - oy) / s),
      i = c >= 0 && c < gw && r >= 0 && r < gh ? at[r * gw + c] : -1;
    if (i < 0 || (!state[i] && mode !== "all")) {
      card.hidden = true;
      if (i >= 0) say(_("You haven't been here yet", "这里你还没走到"));
      return;
    }
    const C = await credit(i).catch(() => null);
    if (my !== view.token) return;
    card.replaceChildren(
      thumb(i),
      h(
        "div",
        {},
        C ? caption(i, C) : null,
        state[i]
          ? [
              h("br"),
              h(
                "span",
                { class: "dim" },
                state[i] === 2 ? _("You kept it", "你选了它") : _("You left it", "你放弃了它"),
              ),
            ]
          : null,
      ),
      h("button", { "aria-label": _("Close", "关闭"), onclick: () => (card.hidden = true) }, "×"),
    );
    card.hidden = false;
  };
  const P = new Map();
  let moved = 0,
    gapD = 0;
  cv.addEventListener("pointerdown", (e) => {
    cv.setPointerCapture(e.pointerId);
    P.set(e.pointerId, [e.offsetX, e.offsetY]);
    moved = 0;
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
      draw();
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
  home();
  veil();
  draw();
  new ResizeObserver(() => {
    if (cv.isConnected) draw();
  }).observe(cv);
  files.forEach((f, k) => {
    const m = new Image();
    m.onload = () => {
      imgs[k] = m;
      if (my === view.token) draw();
    };
    m.src = new URL("../" + f, import.meta.url).href;
  });
}

/* ---------- museum ---------- */
const script = (u) =>
  new Promise((ok, no) => {
    const s = h("script", { src: new URL(u, import.meta.url).href });
    s.onload = ok;
    s.onerror = no;
    document.head.append(s);
  });
export async function viewMuseum() {
  const my = view.token,
    D = made();
  if (D.length < 10)
    return page(
      sec(
        h("h1", {}, _("Your museum has nothing on the walls yet", "美术馆还没有藏品")),
        h(
          "p",
          {},
          _(
            "Everything you keep gets hung here. Pick 30 pairs and walk in.",
            "你选中的作品会一件件挂进来。选完 30 组，就能走进去看。",
          ),
        ),
        btn(_("Start picking", "开始选"), "#quick"),
      ),
    );
  const box = h("div", { class: "full-v" }, h("div", { id: "boot" }, _("Hanging the pictures", "正在布展")));
  page(box);
  await loadLib();
  try {
    if (!window.THREE) await script("../vendor/three.min.js");
    if (!window.Museum) await script("museum.js");
  } catch {
    return box.replaceChildren(
      sec(
        h("h2", {}, _("The museum didn't load", "展厅没有加载出来")),
        h("p", {}, _("Check your connection and reload.", "请检查网络后刷新。")),
      ),
    );
  }
  const A = learnt() >= 16 ? await read().catch(() => null) : null,
    count = new Map();
  for (const r of D) {
    const w = r.c ? r.b : r.a;
    count.set(w, (count.get(w) || 0) + 1);
  }
  const flat = new Set(["paint", "photo", "film", "poster", "comic", "ai", "nature", "arch", "interior", "shop"]),
    rank = (i) => (A ? A.mean[i] : 0) + count.get(i) * 0.3,
    all = [...count.keys()].sort((a, b) => rank(b) - rank(a)),
    ids = all.filter((i) => flat.has(W.cats[G(i)])).slice(0, 22),
    C = await Promise.all(ids.map((i) => credit(i).catch(() => null))),
    a = (k) => (A && opened(3) && A.axes[k]?.sure ? A.axes[k].p : 0.5);
  if (my !== view.token) return;
  const canvas = async (i) => {
    const m = await load(i).catch(() => null);
    if (!m) return null;
    const c = h("canvas", { width: m.naturalWidth, height: m.naturalHeight });
    c.getContext("2d").drawImage(m, 0, 0);
    return c;
  };
  try {
    Museum.open(box, {
      _,
      ids,
      size: (i) => {
        const r = T.aspect(rec(i)[3]);
        return [r * 600, 600];
      },
      load: canvas,
      info: (i) => (C[ids.indexOf(i)] ? caption(i, C[ids.indexOf(i)]) : []),
      h,
      pal: palette(all.slice(0, 40), 8),
      mine: opened(3),
      t: { sat: a(0), warm: a(1), light: a(2), space: a(4), sym: a(5), geo: a(10), grand: a(12), patina: a(8) },
      total: count.size,
      alive: () => my === view.token,
    });
  } catch (e) {
    console.warn(e);
    box.replaceChildren(
      sec(
        h("h2", {}, _("This device can't open the 3D rooms", "这台设备打不开三维展厅")),
        h(
          "p",
          {},
          _("You can still see everything you kept on the Credits page.", "可以在“出处”里看你见过的全部作品。"),
        ),
        btn(_("Go there", "去看"), "#credits"),
      ),
    );
  }
}

/* ---------- studio: six commissions, each grounded in your picks ---------- */
const GATE = 240,
  COM = [
    [
      ["The house you'll live in", "一栋未来想住的房子"],
      ["interior", "arch", "furn", "table"],
      ["style, light, how worn the materials are, the line of the furniture", "风格、光线、材料的新旧、家具的线条"],
    ],
    [
      ["A private museum", "一座私人美术馆"],
      ["paint", "photo", "film", "poster"],
      ["the scale of the rooms, the warmth of the walls, how densely it hangs", "展厅尺度、墙面色温、挂画密度"],
    ],
    [
      ["A car of your own", "一款属于你的汽车"],
      ["indus", "acc"],
      [
        "how straight the lines run, how the surfaces swell, what the cabin is made of",
        "线条曲直、表面起伏、内饰的材质",
      ],
    ],
    [
      ["A wardrobe", "一套穿衣体系"],
      ["fash", "acc"],
      ["base colours, how much pattern, soft or sharp shapes", "基础色、图案多少、廓形软硬"],
    ],
    [
      ["A personal brand", "一个个人品牌"],
      ["web", "poster", "pack", "app"],
      [
        "the voice of the wordmark, white space, the look of the site and the card",
        "字标气质、版面留白、网站和名片的样子",
      ],
    ],
    [
      ["A world to explore", "一个虚拟世界"],
      ["film", "comic", "ai", "nature"],
      ["terrain, weather, time of day, whether anyone else is there", "地貌、天气、时间，有没有别人"],
    ],
  ];
export async function viewStudio() {
  const my = view.token,
    n = made().length,
    B = T.blind(hist()),
    open = n >= GATE;
  await loadLib();
  const A = open ? await read().catch(() => null) : null;
  if (my !== view.token) return;
  const won = wonIds(),
    bar = (t, p, v, hot, mid) =>
      h(
        "div",
        { class: hot ? "hot" : "" },
        h("span", {}, t),
        h("u", {}, h("i", { style: `width:${p * 100}%` }), mid ? h("s") : null),
        h("b", {}, v),
      ),
    proof = B.n >= 60 && B.ci[0] > 0.5;
  page(
    sec(
      h(
        "h1",
        {},
        A
          ? _("Now it can be designed", "可以动手设计了")
          : _("Six things, waiting for your data", "六件东西，等你的数据"),
      ),
      h(
        "p",
        {},
        A
          ? _(
              "Each brief lists its evidence. Copy one into any AI and it knows what to build and why.",
              "每份委托都列出了依据。复制给任何 AI，它就知道该做什么、为什么。",
            )
          : _(
              `They open at ${GATE} picks. Sooner than that they'd be pretty, but they wouldn't be you. The museum is the exception: it grows with every pick and you can walk in now.`,
              `选满 ${GATE} 次才开工。太早做，只会好看，不会像你。美术馆是例外：它随你的选择一起长，现在就能进。`,
            ),
      ),
      h(
        "div",
        { class: "bars full" },
        bar(_("Picks", "选择次数"), Math.min(1, n / GATE), `${n} / ${GATE}`, !open),
        bar(_("My bets on you", "押注准确率"), B.p, B.n ? pct(B.p) + "%" : _("none", "无"), !proof, true),
      ),
      A && !proof
        ? h(
            "p",
            { class: "dim" },
            _(
              "My bets aren't clearly better than chance yet, so treat these briefs as a draft.",
              "目前押注还没有明显好过瞎猜，这些委托先当草稿用。",
            ),
          )
        : null,
    ),
    h(
      "div",
      { class: "w com" },
      COM.map(([t, g, why], q) => {
        const ids = A
            ? best(
                A,
                won.filter((i) => g.includes(W.cats[G(i)])),
                24,
              )
            : [],
          ax = A
            ? g
                .flatMap((c) => A.byCat[W.cat[c]].map((r, j) => (r?.sure ? { j, c, ...r } : null)))
                .filter(Boolean)
                .sort((x, y) => str(y) - str(x))
                .filter((r, k, l) => l.findIndex((x) => x.j === r.j) === k)
                .slice(0, 3)
            : [],
          P = palette(ids);
        const li = A
            ? g
                .map((c) => {
                  const s = tasteOf(A, W.cat[c]),
                    f = (l) =>
                      l.map((x) => nm(x.s) + (x.sure ? "" : _(" (tentative)", "（待确认）"))).join(_(", ", "、"));
                  return s.like.length
                    ? [
                        nm(W.names[c]),
                        f(s.like) + (s.avoid.length ? _(`; not ${f(s.avoid)}`, `；绕开${f(s.avoid)}`) : ""),
                      ]
                    : null;
                })
                .filter(Boolean)
            : [],
          why2 = ax
            .map((r) =>
              _(
                `In ${nm(W.names[r.c]).toLowerCase()} I take the more ${side(r, r.j).toLowerCase()} one ${pct(str(r))} times out of 100`,
                `${nm(W.names[r.c])}里 100 次有 ${pct(str(r))} 次选更${side(r, r.j)}的`,
              ),
            )
            .join(_(". ", "；"));
        return h(
          "article",
          {},
          h(
            "div",
            {},
            h("h2", {}, nm(t)),
            h(
              "p",
              {},
              _(
                `Decided by your picks in ${g.map((k) => nm(W.names[k]).toLowerCase()).join(", ")}: ${nm(why)}.`,
                `由你在${g.map((k) => nm(W.names[k])).join("、")}里的选择决定：${nm(why)}。`,
              ),
            ),
            q === 1 ? btn(_("Walk in now", "先进去看看"), "#museum") : null,
            A
              ? btn(
                  _("Copy the brief", "复制委托"),
                  () =>
                    copy(
                      _(
                        `Design ${nm(t).toLowerCase()} for me. Every decision should point back to one of the measurements below; say which.\n\nMeasured from ${n} blind picks:\n${li.map((x) => `- ${x[0]}: ${x[1]}`).join("\n")}${why2 ? `\n- ${why2}` : ""}\n- Colours: ${P.map((c) => "#" + c).join(" ")}`,
                        `请为我设计${nm(t)}。每个设计决定都要对应下面某一条数据，并说明是哪一条。\n\n来自 ${n} 次盲选：\n${li.map((x) => `- ${x[0]}：${x[1]}`).join("\n")}${why2 ? `\n- ${why2}` : ""}\n- 主色：${P.map((c) => "#" + c).join(" ")}`,
                      ),
                      _("Brief copied. Paste it into any AI.", "委托已复制，发给任何 AI 就行"),
                    ),
                  q === 1,
                )
              : null,
          ),
          A
            ? h(
                "div",
                {},
                h(
                  "div",
                  { class: "th six" },
                  ids.slice(0, 6).map((i) => thumb(i)),
                ),
                h(
                  "div",
                  { class: "pal" },
                  P.map((c) => h("i", { style: "background:#" + c, title: "#" + c })),
                ),
                li.length
                  ? h(
                      "dl",
                      { class: "ev" },
                      li.map((x) => [h("dt", {}, x[0]), h("dd", {}, x[1])]),
                    )
                  : null,
                why2 ? h("p", { class: "dim" }, why2 + _(".", "。")) : null,
              )
            : h("div"),
        );
      }),
    ),
  );
}

/* ---------- credits ---------- */
export async function viewCredits() {
  await loadLib();
  const ids = [...new Set(hist().flatMap((r) => [r.a, r.b]))].reverse(),
    box = h("div");
  let n = 60;
  const more = btn(
      _("60 more", "再看 60 件"),
      () => {
        n += 60;
        draw();
      },
      true,
    ),
    draw = async () => {
      await works(box, ids.slice(0, n));
      more.hidden = n >= ids.length;
    };
  page(
    sec(
      h("h1", {}, _("Where every image comes from", "每张图从哪里来")),
      h("p", {}, nm(W.about)),
      h(
        "p",
        {},
        _(
          "Every image was resized; some were cropped of borders. If one is yours and you'd like it gone or credited differently, open an issue on GitHub and it will be removed.",
          "所有图片都缩小过，部分裁掉了边框。如果其中有你的作品，想撤下或修改署名，在 GitHub 提一个 issue，我们会处理。",
        ),
      ),
      h(
        "div",
        { class: "scroll full" },
        h(
          "table",
          { class: "src" },
          h(
            "tbody",
            {},
            W.sources.map((s) =>
              h(
                "tr",
                {},
                h("th", { scope: "row" }, nm(s.src)),
                h("td", {}, s.n.toLocaleString("en")),
                h("td", {}, s.lu ? h("a", { href: s.lu, target: "_blank", rel: "noopener" }, s.lic) : s.lic),
              ),
            ),
          ),
        ),
      ),
      h(
        "p",
        { class: "dim" },
        _(
          "Images you haven't seen are listed in data/credits, not here, so they don't influence your picks.",
          "你没见过的作品不列在这里，免得影响之后的选择；完整名单在 data/credits 里。",
        ),
      ),
    ),
    sec(
      h(
        "h2",
        {},
        ids.length
          ? _(`The ${ids.length} you've seen`, `你见过的 ${ids.length} 件`)
          : _("You haven't seen any yet", "还没有作品可以揭晓"),
      ),
      box,
      more,
    ),
  );
  more.hidden = true;
  if (ids.length) draw();
}
