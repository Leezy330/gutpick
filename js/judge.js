// Judge any image: a small vision model runs in your browser, its output is mapped onto the engine's features. Nothing is uploaded.
import { _, nm, h, W, me, hist, made, learnt, loadLib, ask, page, sec, btn, say, pct, view, thumb } from "./base.js";

const at = (p) => new URL("../" + p, import.meta.url).href,
  D = 512;
let eye = null;
const script = (u) =>
  new Promise((ok, no) => {
    const s = h("script", { src: at(u) });
    s.onload = ok;
    s.onerror = no;
    document.head.append(s);
  });
const loadEye = () =>
  (eye ||= (async () => {
    if (!window.ort) await script("vendor/ort/ort.wasm.min.js");
    ort.env.wasm.wasmPaths = at("vendor/ort/");
    ort.env.wasm.numThreads = 1;
    const [net, J, B] = await Promise.all([
        ort.InferenceSession.create(at("model/eye.onnx"), { executionProviders: ["wasm"] }),
        fetch(at("model/map.json")).then((r) => r.json()),
        fetch(at("model/map.bin")).then((r) => r.arrayBuffer()),
      ]),
      F = new Float32Array(B),
      M = {};
    let o = 0;
    for (const [k, n] of J.parts) {
      M[k] = F.subarray(o, o + n * D);
      o += n * D;
    }
    return { net, J, M };
  })().catch((e) => {
    eye = null;
    throw e;
  }));

export function prepare(im) {
  // keep the whole composition: shrink to fit 224 and pad with the border's median colour, as in training
  const w = im.naturalWidth || im.width,
    H = im.naturalHeight || im.height,
    s = 224 / Math.max(w, H),
    a = Math.max(1, Math.round(w * s)),
    b = Math.max(1, Math.round(H * s));
  let c = h("canvas", { width: w, height: H }),
    x = c.getContext("2d", { willReadFrequently: true });
  const k0 = Math.min(1, 1800 / Math.max(w, H));
  let cw = Math.round(w * k0),
    ch = Math.round(H * k0);
  c.width = cw;
  c.height = ch;
  x.fillStyle = "#fff";
  x.fillRect(0, 0, cw, ch);
  x.imageSmoothingQuality = "high";
  x.drawImage(im, 0, 0, cw, ch);
  while (cw > a * 2) {
    const n = h("canvas", { width: cw >> 1, height: Math.max(1, ch >> 1) }),
      y = n.getContext("2d", { willReadFrequently: true });
    y.imageSmoothingQuality = "high";
    y.drawImage(c, 0, 0, n.width, n.height);
    c = n;
    cw = n.width;
    ch = n.height;
  } // halve first, so fine detail doesn't alias
  const t = h("canvas", { width: a, height: b }),
    y = t.getContext("2d", { willReadFrequently: true });
  y.imageSmoothingQuality = "high";
  y.drawImage(c, 0, 0, a, b);
  const p = y.getImageData(0, 0, a, b).data,
    edge = [[], [], []],
    X = new Float32Array(3 * 224 * 224),
    mu = [0.48145466, 0.4578275, 0.40821073],
    sd = [0.26862954, 0.26130258, 0.27577711];
  for (let i = 0; i < b; i++)
    for (let j = 0; j < a; j++)
      if (!i || !j || i === b - 1 || j === a - 1) for (let k = 0; k < 3; k++) edge[k].push(p[(i * a + j) * 4 + k]);
  const l = (224 - a) >> 1,
    u = (224 - b) >> 1;
  for (let k = 0; k < 3; k++) {
    const m = edge[k].sort((p, q) => p - q)[edge[k].length >> 1];
    X.fill((m / 255 - mu[k]) / sd[k], k * 50176, k * 50176 + 50176);
    for (let i = 0; i < b; i++)
      for (let j = 0; j < a; j++) X[k * 50176 + (i + u) * 224 + j + l] = (p[(i * a + j) * 4 + k] / 255 - mu[k]) / sd[k];
  }
  return X;
}
const dot = (A, i, v) => {
    let s = 0;
    for (let j = 0, o = i * D; j < D; j++) s += A[o + j] * v[j];
    return s;
  },
  soft = (l) => {
    const m = Math.max(...l),
      e = l.map((x) => Math.exp(x - m)),
      s = e.reduce((a, b) => a + b);
    return e.map((x) => x / s);
  };
export async function look(im, cat) {
  // → {c, v, fam, style}
  const { net, J, M } = await loadEye(),
    t = new ort.Tensor("float32", prepare(im), [1, 3, 224, 224]),
    y = (await net.run({ image: t })).vec.data,
    n = Math.hypot(...y),
    v = Float32Array.from(y, (x) => x / n);
  const P = soft(W.cats.map((x, c) => dot(M.catw, c, v) + J.catb[c])),
    c = cat ?? P.indexOf(Math.max(...P)),
    d = v.map((x, j) => x - M.mean[c * D + j]),
    f = Array.from({ length: J.nf }, (x, k) => Math.max(-2.65, Math.min(2.65, dot(M.feat, k, d) * J.gain[k])));
  const S = W.styles.map((s, t) => t).filter((t) => W.styles[t].cat === W.cats[c]),
    q = soft([...S.map((t) => dot(M.style, t, d) + J.styleb[t]), J.none[c]]),
    fam = W.families.map(() => 0);
  S.forEach((t, k) => {
    const f = W.styles[t].fam;
    if (f >= 0) fam[f] += q[k];
  });
  return { c, sure: P[c], v: f, fam, style: S.map((t, k) => [t, q[k]]) };
}

const open = (f) =>
  new Promise((ok, no) => {
    const u = URL.createObjectURL(f),
      m = new Image();
    m.onload = () => ok(m);
    m.onerror = () => {
      URL.revokeObjectURL(u);
      no();
    };
    m.src = u;
  });
let items = [],
  cat = null;
export async function viewJudge() {
  const my = view.token;
  if (learnt() < 24)
    return page(
      sec(
        h("h1", {}, _("Which one is more you?", "哪个更像你？")),
        h(
          "p",
          {},
          _(
            "Drop in three sofas, five logos or two outfits and I'll rank them by your taste. First I need 30 picks to know it.",
            "丢进来三张沙发、五个 logo 或两套衣服，我按你的审美排个序。先选 30 组，我才认识你。",
          ),
        ),
        btn(_("Start picking", "开始选"), "#quick"),
      ),
    );
  await loadLib();
  if (my !== view.token) return;
  const out = h("div", { class: "judged full" }),
    inp = h("input", {
      type: "file",
      accept: "image/*",
      multiple: true,
      hidden: true,
      onchange: (e) => add(e.target.files),
    }),
    sel = h(
      "select",
      {
        "aria-label": _("What these are", "这些是什么"),
        onchange: () => {
          cat = sel.value === "" ? null : +sel.value;
          run();
        },
      },
      h("option", { value: "" }, _("Work out what they are", "自动判断是什么")),
      W.cats.map((c, i) => h("option", { value: i, selected: cat === i }, nm(W.names[c]))),
    );
  const zone = h(
    "button",
    { class: "drop full", onclick: () => inp.click() },
    h("b", {}, _("Drop images here, paste, or tap to choose", "把图片拖到这里、粘贴，或点一下选择")),
    h("span", {}, _("Up to 12. They never leave this browser.", "最多 12 张。图片不会离开这个浏览器。")),
  );
  const over = (e) => {
    e.preventDefault();
    zone.classList.toggle("on", e.type === "dragover");
  };
  for (const t of ["dragover", "dragleave"]) zone.addEventListener(t, over);
  zone.addEventListener("drop", (e) => {
    over(e);
    add(e.dataTransfer.files);
  });
  viewJudge.paste = (l) => add(l);
  async function add(files) {
    const L = [...files].filter((f) => f.type.startsWith("image/")).slice(0, 12 - items.length);
    if (!L.length) return say(_("No images in there", "里面没有图片"));
    for (const f of L) {
      try {
        items.push({ im: await open(f), name: f.name });
      } catch {
        say(_(`${f.name} couldn't be read`, `${f.name} 读不出来`));
      }
    }
    if (my === view.token) run();
  }
  async function run() {
    if (!items.length) return out.replaceChildren();
    if (!out.children.length)
      out.replaceChildren(
        h(
          "p",
          { class: "dim" },
          _(
            "Looking. The first time takes a moment while the model loads (about 20 MB).",
            "正在看。第一次要先加载模型（约 20 MB），请稍等。",
          ),
        ),
      );
    try {
      for (const it of items) {
        it.f = await look(it.im, cat);
        if (my !== view.token) return;
      }
    } catch (e) {
      console.warn(e);
      return out.replaceChildren(
        h(
          "p",
          {},
          _("The model didn't load. Check your connection and try again.", "模型没有加载出来，请检查网络再试。"),
        ),
      );
    }
    const R = await ask("judge", { hist: hist(), items: items.map((x) => x.f) });
    if (my !== view.token || !R) return;
    const L = items.map((x, i) => ({ ...x, r: R[i] })).sort((a, b) => b.r.win - a.r.win);
    const why = (r) => {
      const p = r.part
          .map((z, j) => ({ z, j }))
          .slice(1)
          .sort((a, b) => b.z - a.z),
        w = (x) => nm(x.hi ? W.axes[x.j - 1].hi : W.axes[x.j - 1].lo).toLowerCase(),
        hi = (j) => r.sign[j] > 0,
        up = p
          .filter((x) => x.z > 0.12)
          .slice(0, 2)
          .map((x) => w({ ...x, hi: hi(x.j) })),
        dn = p
          .filter((x) => x.z < -0.12)
          .slice(-2)
          .reverse()
          .map((x) => w({ ...x, hi: hi(x.j) }));
      return [
        up.length ? _(`For you: ${up.join(", ")}`, `加分：${up.join("、")}`) : null,
        dn.length ? _(`Against: ${dn.join(", ")}`, `减分：${dn.join("、")}`) : null,
      ];
    };
    out.replaceChildren(
      ...L.map((x, k) => {
        const st = x.f.style.slice().sort((a, b) => b[1] - a[1])[0],
          p = pct(x.r.win);
        x.im.alt = x.name;
        return h(
          "article",
          {},
          h("div", { class: "jp" }, x.im),
          h(
            "div",
            { class: "st" },
            h("div", { class: "big sm" }, p),
            h(
              "h3",
              {},
              L.length > 1 && !k
                ? _("The most you", "最像你的")
                : p >= 62
                  ? _("You'd reach for it", "你会伸手去拿")
                  : p >= 45
                    ? _("You could go either way", "你会犹豫")
                    : _("You'd walk past", "你会走过去"),
            ),
            h(
              "p",
              { class: "dim" },
              _(
                `Seen as ${nm(W.names[W.cats[x.r.c]]).toLowerCase()}${st?.[1] > 0.45 ? `, ${nm(W.styles[st[0]])}` : ""}`,
                `看作${nm(W.names[W.cats[x.r.c]])}${st?.[1] > 0.45 ? `，${nm(W.styles[st[0]])}` : ""}`,
              ),
            ),
            why(x.r)
              .filter(Boolean)
              .map((t) => h("p", {}, t)),
            x.r.near.length
              ? [
                  h("span", { class: "dim" }, _("Closest to these you kept", "和你留下的这几件最近")),
                  h(
                    "div",
                    { class: "near" },
                    x.r.near.map((i) => thumb(i)),
                  ),
                ]
              : null,
            h(
              "button",
              {
                class: "ln",
                onclick: () => {
                  items = items.filter((y) => y.im !== x.im);
                  run();
                },
              },
              _("Remove", "移除"),
            ),
          ),
        );
      }),
    );
  }
  page(
    sec(
      h("h1", {}, _("Which one is more you?", "哪个更像你？")),
      h(
        "p",
        {},
        _(
          "Three sofas, five logos, two outfits: drop them in and I'll rank them by your taste.",
          "三张沙发、五个 logo、两套衣服：丢进来，我按你的审美排个序。",
        ),
      ),
      zone,
      inp,
      h("div", { class: "row" }, sel),
      out,
      h(
        "p",
        { class: "dim" },
        _(
          "The number: put next to a random thing of the same kind, how many times out of 100 you'd take this one. The model in your browser is a small one, so use it to compare options, not to settle a close call.",
          "数字的意思：和随便一件同类放在一起，100 次里你会选它几次。浏览器里跑的是个小模型，适合用来比较，差得很近时还是听自己的。",
        ),
      ),
    ),
  );
  if (items.length) run();
}
addEventListener("paste", (e) => {
  if (location.hash === "#judge" && e.clipboardData?.files.length) viewJudge.paste?.(e.clipboardData.files);
});
