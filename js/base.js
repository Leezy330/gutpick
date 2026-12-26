// Shared ground: language, DOM helpers, your saved picks, the library, images, colour, and the line to the engine.
import * as T from "./core.js";
const getter = (base) => async (name) => {
  const r = await fetch(new URL(name, base));
  if (!r.ok) throw new Error(name + " " + r.status);
  return name.endsWith(".json") ? r.json() : new Uint8Array(await r.arrayBuffer());
};
export { T };

/* ---------- language: every string sits next to its translation ---------- */
const LANGS = ["en", "zh"],
  LK = "gutpick:lang";
export let lang = (() => {
  const q = new URLSearchParams(location.search).get("lang");
  let s = null;
  try {
    s = localStorage.getItem(LK);
  } catch {}
  return [q, s].find((x) => LANGS.includes(x)) || (/^zh/i.test(navigator.language) ? "zh" : "en");
})();
export const _ = (en, zh) => (lang === "zh" ? zh : en);
export const nm = (o) => (Array.isArray(o) ? o[lang === "zh" ? 1 : 0] : o[lang]);
export function setLang(l) {
  lang = l;
  try {
    localStorage.setItem(LK, l);
  } catch {}
  document.documentElement.lang = l === "zh" ? "zh-CN" : "en";
}
export const and = (l) => _(l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l.at(-1) : l[0] || "", l.join("、"));

/* ---------- DOM ---------- */
export const $ = (s, e = document) => e.querySelector(s);
const flat = (k) => k.flat(4).filter((x) => x != null && x !== false);
export const h = (t, p, ...k) => {
  const e = document.createElement(t);
  for (const a in p || {}) {
    const v = p[a];
    if (v == null || v === false) continue;
    if (a.startsWith("on")) e.addEventListener(a.slice(2), v);
    else if (a === "class") e.className = v;
    else if (a in e && a !== "style" && a !== "list") e[a] = v;
    else e.setAttribute(a, v === true ? "" : v);
  }
  e.append(...flat(k));
  return e;
};
export const put = (e, ...k) => e.replaceChildren(...flat(k));
export const pct = (x) => Math.round(x * 100),
  css = (v) => getComputedStyle(document.body).getPropertyValue(v).trim();
let mt;
export const say = (t) => {
  const m = $("#msg");
  m.textContent = t;
  m.hidden = false;
  clearTimeout(mt);
  mt = setTimeout(() => (m.hidden = true), 5200);
};
export async function copy(text, ok) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const a = h("textarea", { value: text, style: "position:fixed;opacity:0" });
    document.body.append(a);
    a.select();
    const did = document.execCommand("copy");
    a.remove();
    if (!did) return say(_("Your browser blocked copying", "浏览器没允许复制"));
  }
  say(ok);
}
export function download(name, data, type = "text/plain") {
  const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  h("a", { href: u, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(u), 9000);
}
export const go = (to) => {
  if (location.hash === "#" + to) dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = to;
};
export const view = { token: 0 }; // bumped on every page change, so late work knows it is stale

/* ---------- your picks: only ever stored in this browser ---------- */
const LS = "gutpick:v1";
export const me = { prof: {}, sets: [] };
export const FREE = [0, 80, 160, 240]; // picks needed for each seal
export function restore() {
  try {
    const o = JSON.parse(localStorage.getItem(LS));
    if (o && Array.isArray(o.sets)) {
      me.prof = o.prof || {};
      me.sets = o.sets.filter((s) => Array.isArray(s.rows) && Array.isArray(s.plan));
    }
  } catch {}
}
let warned = false;
export function save() {
  reading = null;
  try {
    localStorage.setItem(LS, JSON.stringify({ v: 1, prof: me.prof, sets: me.sets }));
  } catch {
    if (!warned)
      say(
        _(
          "This browser won't let the page save. Export your picks before you leave.",
          "这个浏览器不让页面保存。离开前请先导出记录。",
        ),
      );
    warned = true;
  }
}
export const hist = () => me.sets.flatMap((s) => s.rows),
  made = () => hist().filter((r) => r.c < 2),
  learnt = () => T.learn(hist()).length,
  // what you picked or treasured, minus what you banned
  wonIds = () => [...new Set([...made().map((r) => (r.c ? r.b : r.a)), ...loved()])].filter((i) => feel(i) >= 0),
  leftIds = () => [...new Set(made().map((r) => (r.c ? r.a : r.b)))];
/* What you say about one picture: treasured (it hangs in your museum) or banned (it never comes back). Winning a pair is neither. */
export const loved = () => me.prof.love || [],
  banned = () => me.prof.ban || [];
export const feel = (i) => (loved().includes(i) ? 1 : banned().includes(i) ? -1 : 0);
export function mark(i, v) {
  // v: 1 treasure, -1 never again, 0 neither. Returns what it was, so it can be undone
  const was = feel(i);
  if (was === v) return was;
  me.prof.love = loved().filter((x) => x !== i);
  me.prof.ban = banned().filter((x) => x !== i);
  if (v) me.prof[v > 0 ? "love" : "ban"].push(i);
  save();
  return was;
}
export const opened = (k) => !!me.prof.seals?.[k],
  ready = () => [1, 2, 3].find((k) => !opened(k) && learnt() >= FREE[k]);
export const day = (d = new Date()) =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const exportAll = () =>
  download(
    `gutpick-${day()}.json`,
    JSON.stringify({ app: "gutpick", v: 1, prof: me.prof, sets: me.sets }),
    "application/json",
  );
export async function importAll(file) {
  let o;
  try {
    o = JSON.parse(await file.text());
  } catch {
    return say(_("That file isn't readable", "这个文件读不出来"));
  }
  const ok = (r) =>
      r && [r.a, r.b].every((i) => Number.isInteger(i) && i >= 0 && i < W.n) && [0, 1, 2, 3, 4].includes(r.c),
    sets = (o.sets || []).filter(
      (s) =>
        Number.isInteger(s.n) &&
        Array.isArray(s.plan) &&
        s.plan.every((q) => ok({ ...q, c: 0 })) &&
        Array.isArray(s.rows) &&
        s.rows.every(ok),
    );
  const list = (k) =>
    Array.isArray(o.prof?.[k]) ? o.prof[k].filter((i) => Number.isInteger(i) && i >= 0 && i < W.n) : [];
  if (o.app !== "gutpick" || !sets.length) return say(_("That isn't a Gutpick export", "这不是 Gutpick 导出的记录"));
  // The same round on both devices counts once, the longer copy wins. Everything else is kept.
  const all = me.sets.slice(),
    id = (s) => s.day + JSON.stringify(s.plan.slice(0, 3));
  for (const s of sets) {
    const k = all.findIndex((x) => id(x) === id(s));
    if (k < 0) all.push(s);
    else if (s.rows.length > all[k].rows.length) all[k] = s;
  }
  me.sets = all
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.n - b.n))
    .map((s, i) => ({ ...s, n: i + 1 }));
  // Treasured and banned pictures from both devices; where they disagree, this device decides
  const love = loved(),
    ban = banned(),
    join = (own, other, against) => [...new Set([...other.filter((i) => !against.includes(i)), ...own])];
  me.prof = {
    ...o.prof,
    ...me.prof,
    seals: { ...o.prof?.seals, ...me.prof.seals },
    love: join(love, list("love"), [...ban, ...(o.prof?.ban || [])]),
    ban: join(ban, list("ban"), love),
  };
  save();
  say(_(`Merged ${sets.length} rounds`, `已合并 ${sets.length} 轮记录`));
  go("today");
}

/* ---------- the engine lives in a worker; if that fails it runs here ---------- */
let wk,
  inline,
  seq = 0,
  reading = null;
export const data = (name) => get(name);
const wait = new Map(),
  base = new URL("../data/", import.meta.url),
  get = getter(base);
const local = () => (inline ||= T.engine(get));
export function ask(op, args) {
  if (inline) return inline(op, args);
  if (!wk)
    try {
      wk = new Worker(new URL("worker.js", import.meta.url), { type: "module" });
      wk.onmessage = (e) => {
        const w = wait.get(e.data.id);
        if (!w) return;
        wait.delete(e.data.id);
        e.data.err ? w.no(new Error(e.data.err)) : w.ok(e.data.ok);
      };
      wk.onerror = (e) => {
        e.preventDefault?.();
        const f = local();
        for (const w of wait.values()) f(w.op, w.args).then(w.ok, w.no);
        wait.clear();
      };
    } catch {
      return local()(op, args);
    }
  return new Promise((ok, no) => {
    const id = ++seq;
    wait.set(id, { ok, no, op, args });
    wk.postMessage({ id, op, args });
  });
}
// everything the engine learns from
export const taste = (more) => ({ hist: hist(), love: loved(), ban: banned(), ...more });
export const read = () =>
  (reading ||= ask("read", taste()).catch((e) => {
    reading = null;
    throw e;
  }));

/* ---------- the library ---------- */
export let W = null;
let lib, libReady;
// The pictures live on the gh-pages branch. A checkout of main has none, so it borrows them from the published site.
export const HOME = "https://leezy330.github.io/gutpick/";
let pics = new URL("../", import.meta.url).href;
export async function loadMeta() {
  W = await get("meta.json");
  W.cat = Object.fromEntries(W.cats.map((c, i) => [c, i]));
  if (/^(localhost|127\.|\[::1)/.test(location.hostname)) {
    const r = await fetch(pics + "img/0/0.avif", { method: "HEAD" }).catch(() => null);
    if (!r?.ok) pics = HOME;
  }
  return W;
}
export const loadLib = () =>
  (libReady ||= get("lib.bin")
    .then((b) => (lib = b))
    .catch((e) => {
      libReady = null;
      throw e;
    }));
export const libOk = () => !!lib;
export const rec = (i) => lib.subarray(i * T.REC, i * T.REC + T.REC),
  G = (i) => rec(i)[0],
  ST = (i) => {
    const s = rec(i)[2];
    return s === 255 ? -1 : s;
  },
  tile = (i) => rec(i)[4] | (rec(i)[5] << 8),
  gone = (i) => rec(i)[1] === 2, // taken out of the library since; its colours stay in your strand
  here = (ids) => ids.filter((i) => !gone(i));
export const catName = (i) => nm(W.names[W.cats[G(i)]]),
  sty = (i) => (ST(i) < 0 ? null : nm(W.styles[ST(i)]));
const hex = (r, g, b) => [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
export const pal = (i) => {
  const r = rec(i),
    o = [];
  for (let k = 6; k < T.REC; k += 4) if (r[k + 3]) o.push([hex(r[k], r[k + 1], r[k + 2]), r[k + 3] / 100]);
  return o;
};
export const src = (i) => `${pics}img/${(i / 1000) | 0}/${i}.avif`;
const cache = new Map(); // a few decoded images, so the next pair appears instantly
export function load(i) {
  let p = cache.get(i);
  if (!p) {
    p = new Promise((ok, no) => {
      const m = new Image();
      if (pics === HOME) m.crossOrigin = "anonymous";
      m.onload = () => (m.decode ? m.decode().catch(() => {}) : Promise.resolve()).then(() => ok(m));
      m.onerror = no;
      m.src = src(i);
    });
    p.catch(() => cache.delete(i));
    cache.set(i, p);
    if (cache.size > 24) cache.delete(cache.keys().next().value);
  }
  return p;
}
export const thumb = (i, alt, cls) => {
  if (lib && gone(i))
    return h("span", { class: "lost " + (cls || ""), style: `background:#${pal(i)[0]?.[0] || "888"}` }); // retired: only its colour is left
  const r = (lib && T.aspect(rec(i)[3])) || 1.3;
  return h("img", {
    src: src(i),
    alt: alt ?? _("A piece from the library", "图库里的一件作品"),
    class: cls,
    loading: "lazy",
    decoding: "async",
    onerror: (e) => {
      const x = e.target;
      if (!x.dataset.again) setTimeout(() => (x.src = src(i) + "?" + (x.dataset.again = 1)), 800); // one more try
    },
    width: Math.round(600 * r),
    height: 600,
    style: lib ? `background:#${pal(i)[0]?.[0] || "888"}` : "",
    "data-i": i,
  });
};

/* credits come in shards of 500 */
const shards = new Map();
export async function credit(i) {
  const k = (i / 500) | 0;
  if (!shards.has(k))
    shards.set(
      k,
      get(`credits/${k}.json`).catch((e) => {
        shards.delete(k);
        throw e;
      }),
    );
  const [t, a, u, s] = (await shards.get(k))[i % 500];
  return { t, a, u, ...W.sources[s] };
}
const link = (u, t) => (/^https?:\/\//.test(u || "") ? h("a", { href: u, target: "_blank", rel: "noopener" }, t) : t);
export const caption = (i, c) =>
  [
    typeof c.t === "number"
      ? h("b", {}, _(`${sty(i)}, no. ${c.t}`, `${sty(i)}，${c.t} 号`))
      : link(c.u, c.t || _("Untitled", "无题")),
    h("br"),
    h("span", {}, [typeof c.t === "number" ? null : sty(i), catName(i)].filter(Boolean).join(_(", ", "，"))),
    h("br"),
    c.a ? [h("span", { class: "dim" }, c.a), h("br")] : null,
    h("span", { class: "dim" }, nm(c.src), _(", ", "，"), link(c.lu, c.lic)),
  ]
    .flat()
    .filter(Boolean);
/* ---------- colour ---------- */
export const rgb = (c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)),
  lum = (c) => {
    const [r, g, b] = rgb(c);
    return r * 0.3 + g * 0.59 + b * 0.11;
  },
  chroma = (c) => {
    const v = rgb(c);
    return Math.max(...v) - Math.min(...v);
  };
export const contrast = (a, b) => {
  const l = (c) => {
      const [r, g, u] = rgb(c).map((v) => {
        v /= 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * u;
    },
    x = l(a),
    y = l(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const labs = new Map(), // OKLab ×100, hue and chroma stretched so that a change of colour counts more than a change of light
  lab = (c) => {
    if (!labs.has(c)) {
      const [r, g, b] = rgb(c).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)),
        l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b),
        m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b),
        s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
      labs.set(c, [
        21 * l + 79.4 * m - 0.4 * s,
        1.7 * (197.8 * l - 242.9 * m + 45.1 * s),
        1.7 * (2.6 * l + 78.3 * m - 80.9 * s),
      ]);
    }
    return labs.get(c);
  };
export function palette(ids, n = 6, left = []) {
  // greedy: how much of your picks a colour covers × how much rarer it is in what you left × how new it is.
  // Without the middle part everyone gets the brown and grey that fill most photographs.
  const list = (l) => l.flatMap((i) => pal(i).map(([c, w]) => [lab(c), w / (l.length || 1), c, i])),
    all = list(ids),
    off = list(left),
    out = [],
    D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]),
    mass = (l, x) => l.reduce((s, y) => s + (D(y[0], x[0]) < 9 ? y[1] : 0), 0),
    need = Math.min(4, 1 + ids.length / 10),
    near = all.map((x) => {
      const m = mass(all, x),
        from = new Set(all.filter((y) => D(y[0], x[0]) < 14).map((y) => y[3])).size; // pictures it occurs in
      return (
        (off.length ? Math.sqrt(m) * ((m + 0.01) / (mass(off, x) + 0.01)) ** 0.8 : m) * Math.min(1, from / need) ** 2
      );
    });
  while (out.length < n && all.length) {
    let b = null,
      bs = 0;
    all.forEach((x, k) => {
      const s = near[k] * Math.min(40, ...out.map((o) => D(o[0], x[0]))) ** 1.6;
      if (s > bs) {
        bs = s;
        b = x;
      }
    });
    if (!b) break;
    out.push(b);
  }
  return out.map((o) => o[2]);
}

/* ---------- the strand: one stripe per pick. Above the line what you kept, below it what you left ---------- */
export function paintStrand(x, w, H, rows, opt = {}) {
  const N = opt.slots || rows.length,
    mid = opt.solo ? H : H * 0.66,
    bw = w / N,
    t = opt.t ?? 1;
  const col = (i, y0, y1, X, bw) => {
    const p = pal(i).sort((a, b) => lum(a[0]) - lum(b[0])),
      g = x.createLinearGradient(0, y0, 0, y1),
      all = p.reduce((s, q) => s + q[1], 0) || 1;
    let s = 0;
    for (const [c, k0] of p) {
      const k = k0 / all,
        l = lum(c) | 0,
        f = opt.grey ? `rgb(${l},${l},${l})` : "#" + c;
      g.addColorStop(Math.min(1, s + k * 0.22), f);
      s += k;
      g.addColorStop(Math.min(1, s - k * 0.22), f);
    }
    x.fillStyle = g;
    x.fillRect(X, Math.min(y0, y1), bw, Math.abs(y1 - y0));
  };
  rows.forEach((r, k) => {
    if (r.c > 1) {
      // neither one: no colour, just a mark that you were here
      x.globalAlpha = 0.4;
      x.fillStyle = "#0c0c0c";
      x.fillRect(k * bw, mid - 3, bw - Math.min(1.5, bw * 0.15), 4);
      return;
    }
    const a = r.c ? r.b : r.a,
      b = r.c ? r.a : r.b,
      X = k * bw,
      on = Math.max(0, Math.min(1, t * 1.6 - (k / N) * 0.6)),
      e = 1 - (1 - on) ** 3,
      ww = bw + (bw < 3 ? 0.6 : -Math.min(opt.gap ?? 1.5, bw * 0.08));
    x.globalAlpha = 1;
    col(a, mid - (opt.solo ? 0 : 2), (mid - 2) * (1 - e), X, ww);
    if (!opt.solo) {
      x.globalAlpha = opt.under ?? 0.5;
      col(b, mid + 2, mid + 2 + (H - mid - 2) * e, X, ww);
    }
  });
  x.globalAlpha = 1;
}
export function strand(cv, rows, opt = {}) {
  const x = cv.getContext("2d"),
    dpr = Math.min(2, devicePixelRatio || 1),
    draw = (t = 1) => {
      const w = cv.clientWidth,
        H = cv.clientHeight;
      if (!w) return;
      cv.width = w * dpr;
      cv.height = H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, w, H);
      paintStrand(x, w, H, rows, { ...opt, t });
    };
  new ResizeObserver(() => draw()).observe(cv);
  if (opt.grow && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const t0 = performance.now(),
      f = (t) => {
        const k = Math.min(1, (t - t0) / 1500);
        draw(k);
        if (k < 1 && cv.isConnected) requestAnimationFrame(f);
      };
    requestAnimationFrame(f);
  }
  if (opt.tip) {
    let tip,
      was = -1;
    const off = () => {
      tip?.remove();
      tip = null;
      was = -1;
    };
    cv.addEventListener("pointermove", (e) => {
      const b = cv.getBoundingClientRect(),
        k = Math.floor(((e.clientX - b.left) / b.width) * rows.length),
        r = rows[k];
      if (!r) return off();
      if (k !== was) {
        off();
        if (gone(r.a) || gone(r.b)) return;
        was = k;
        tip = h("div", { class: "tip" }, thumb(r.c ? r.b : r.a), thumb(r.c ? r.a : r.b));
        document.body.append(tip);
      }
      const q = tip.offsetWidth;
      tip.style.left = Math.max(8, Math.min(innerWidth - q - 8, e.clientX - q / 2)) + "px";
      tip.style.top = Math.max(8, e.clientY - 170) + "px";
    });
    cv.addEventListener("pointerleave", off);
  }
  return draw;
}
// a bar that grows left or right from the 50 line; the window runs from 20 to 80
export const dev = (p) => {
  const k = Math.max(-1, Math.min(1, (p - 0.5) / 0.3)) * 50;
  return h("u", { class: "dev" }, h("i", { style: `left:${k < 0 ? 50 + k : 50}%;width:${Math.abs(k)}%` }), h("s"));
};
export const page = (...k) => {
  document.body.className = "";
  put($("#main"), ...k);
};
export const sec = (...k) => h("section", { class: "w st" }, ...k);
export const btn = (label, on, alt) =>
  typeof on === "string"
    ? h("a", { class: "btn" + (alt ? " alt" : ""), href: on }, label)
    : h("button", { class: "btn" + (alt ? " alt" : ""), onclick: on }, label);
