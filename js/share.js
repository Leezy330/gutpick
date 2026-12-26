// Share links and share cards. A link carries the whole result after the "#", so nothing is ever sent to a server.
import { _, nm, h, W, me, read, pal, palette, wonIds, leftIds, made, paintStrand, contrast, pct, lum } from "./base.js";
import { TYPES } from "./recipes.js";

export { DECK, cleanName } from "./code.js";
import { DECK, pack, unpack } from "./code.js";
export const site = () => location.origin + location.pathname.replace(/index\.html$/, "");
export const encode = pack,
  decode = (s) => unpack(s, { nf: W.families.length, nx: W.axes.length, decks: W.decks });
export const quickSet = (deck) => me.sets.find((s) => s.done && s.q != null && (deck == null || s.q === deck));
export async function myCode(name) {
  const s = quickSet(),
    A = await read();
  if (!s || !A) return null;
  return encode({
    deck: s.q,
    picks: s.rows.slice(0, DECK).map((r) => (r.c === 1 ? 1 : 0)),
    fams: A.fams.map((f) => f?.p),
    axes: A.axes.map((a) => a?.p),
    crowd: A.crowdRaw.n ? A.crowdRaw.k / A.crowdRaw.n : null,
    said: me.prof.guess?.fams?.[0] ?? null,
    n: made().length,
    name,
  });
}
export const topFams = (fams) =>
  fams
    .map((p, j) => ({ j, p }))
    .filter((x) => x.p != null)
    .sort((a, b) => b.p - a.p);

/* ---------- the card: your colours, no photographs, so it is yours to post ---------- */
function wrap(x, text, w) {
  const out = [];
  let line = "";
  for (const t of text.match(/[\u2e80-\uffef]|[^\s\u2e80-\uffef]+\s*/g) || []) {
    if (line && x.measureText(line + t.trimEnd()).width > w) {
      out.push(line.trimEnd());
      line = "";
    }
    line += t;
  }
  if (line) out.push(line.trimEnd());
  return out;
}
export async function card(A, { w = 1080, H = 1350 } = {}) {
  const cv = h("canvas", { width: w, height: H }),
    x = cv.getContext("2d"),
    F = topFams(A.fams.map((f) => f?.p)),
    top = F[0].j,
    said = me.prof.guess?.fams?.[0],
    serif = '"Source Serif 4 Variable","Gutpick Serif SC","Noto Serif SC","Songti SC",serif',
    sans = '"Source Sans 3 Variable","PingFang SC","Noto Sans SC",sans-serif';
  const name = (j) => nm(W.families[j]),
    l1 =
      said == null || said === top
        ? _("My gut says", "我的直觉说")
        : _(`I said ${name(said)}.`, `我说我喜欢${name(said)}。`),
    l2 =
      said == null || said === top ? name(top) + _(".", "。") : _(`I picked ${name(top)}.`, `我选的却是${name(top)}。`);
  await Promise.all(
    [`900 80px ${serif}`, `400 30px ${sans}`].map((f) =>
      document.fonts.load(f, l1 + l2 + nm(TYPES[top].name)).catch(() => {}),
    ),
  );
  const P = palette(wonIds().slice(-120), 5, leftIds().slice(-120)).sort((a, b) => lum(a) - lum(b)),
    m = 72,
    top0 = Math.round(H * 0.5);
  x.fillStyle = "#fff";
  x.fillRect(0, 0, w, H);
  const rows = made().slice(-90);
  paintStrandInto(x, rows, w, top0);
  x.textBaseline = "alphabetic";
  x.fillStyle = "#0c0c0c";
  let size = 104,
    L1,
    L2;
  for (; size > 54; size -= 4) {
    x.font = `900 ${size}px ${serif}`;
    L1 = wrap(x, l1, w - 2 * m);
    L2 = wrap(x, l2, w - 2 * m);
    if ((L1.length + L2.length) * size * 1.12 < H * 0.2) break;
  }
  let y = top0 + size + 44;
  for (const s of L1) {
    x.fillStyle = "#8a8a8a";
    x.fillText(s, m, y);
    y += size * 1.12;
  }
  for (const s of L2) {
    x.fillStyle = "#0c0c0c";
    x.fillText(s, m, y);
    y += size * 1.12;
  }
  const by = H - 128,
    k = A.crowdRaw,
    T = TYPES[top];
  y += 70 - size;
  x.font = `900 44px ${serif}`;
  x.fillText(nm(T.name) + _(".", ""), m, y);
  x.font = `400 32px ${sans}`;
  x.fillStyle = "#555";
  const small = [
    wrap(x, nm(T.line), w - 2 * m),
    [
      _(
        `${made().length} blind picks. No names, brands or prices.`,
        `${made().length} 次盲选，看不到作者、品牌和价格。`,
      ),
    ],
    k.n >= 8
      ? [_(`I sided with the crowd ${pct(k.k / k.n)}% of the time.`, `和大多数人选得一样：${pct(k.k / k.n)}%。`)]
      : [],
  ];
  y += 52;
  for (const l of small) {
    if (y + (l.length - 1) * 44 > by - 40) break; // no room left above the colours
    for (const s of l) {
      x.fillText(s, m, y);
      y += 44;
    }
  }
  P.forEach((c, i) => {
    x.fillStyle = "#" + c;
    x.fillRect(m + i * 74, by, 74, 56);
  });
  x.fillStyle = "#0c0c0c";
  x.textAlign = "right";
  x.font = `900 40px ${serif}`;
  x.fillText("Gutpick", w - m, by + 24);
  x.font = `400 26px ${sans}`;
  x.fillStyle = "#555";
  x.fillText(
    site()
      .replace(/^https?:\/\//, "")
      .replace(/\/$/, "")
      .slice(0, 46),
    w - m,
    by + 58,
  );
  return cv;
}
function paintStrandInto(x, rows, w, H) {
  x.save();
  x.beginPath();
  x.rect(0, 0, w, H);
  x.clip();
  paintStrand(x, w, H, rows, { gap: 0, under: 0.55 });
  x.restore();
}
export const blob = (cv) => new Promise((ok) => cv.toBlob(ok, "image/png"));
export async function sharePost(cv, text, url) {
  // the phone's share sheet when it takes files
  const f = new File([await blob(cv)], "gutpick.png", { type: "image/png" });
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [f] })) {
    try {
      await navigator.share({ files: [f], text: text + " " + url });
      return "shared";
    } catch (e) {
      if (e.name === "AbortError") return "cancelled";
    }
  }
  return f;
}
export const typeOf = (fams) => {
  const F = topFams(fams);
  return {
    top: F[0].j,
    second: F[1]?.p > 0.55 ? F[1].j : null,
    low: F.at(-1).j,
    name: nm(TYPES[F[0].j].name),
    line: nm(TYPES[F[0].j].line),
  };
};

/* ---------- a badge for a GitHub profile: an SVG file, no server and no tracking ---------- */
export function badge(A) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`),
    F = topFams(A.fams.map((f) => f?.p)).slice(0, 3),
    rows = made().slice(-60),
    w = 480,
    bw = w / rows.length,
    name = (j) => nm(W.families[j]);
  const bars = rows
    .map((r, i) => {
      let y = 0;
      const p = pal(r.c ? r.b : r.a).sort((a, b) => lum(a[0]) - lum(b[0])),
        all = p.reduce((s, q) => s + q[1], 0) || 1;
      return p
        .map(([c, k]) => {
          const q = k / all;
          const s = `<rect x="${(i * bw).toFixed(2)}" y="${y.toFixed(1)}" width="${(bw + 0.4).toFixed(2)}" height="${(q * 56 + 0.6).toFixed(1)}" fill="#${c}"/>`;
          y += q * 56;
          return s;
        })
        .join("");
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="140" viewBox="0 0 ${w} 140" role="img" aria-label="${esc(_(`My taste, from ${made().length} blind picks: ${F.map((f) => name(f.j)).join(", ")}`, `我的审美，${made().length} 次盲选：${F.map((f) => name(f.j)).join("、")}`))}"><clipPath id="c"><rect width="${w}" height="140" rx="6"/></clipPath><g clip-path="url(#c)"><rect width="${w}" height="140" fill="#0c0c0c"/><svg width="${w}" height="56">${bars}</svg><text x="18" y="96" font-family="'Source Serif 4',Georgia,'Songti SC',serif" font-weight="900" font-size="26" fill="#fff">${esc(name(F[0].j))}</text><text x="18" y="121" font-family="system-ui,-apple-system,'PingFang SC',sans-serif" font-size="13" fill="#a8a8a8">${esc(
    _(
      `then ${F.slice(1)
        .map((f) => name(f.j))
        .join(" and ")}. ${made().length} blind picks`,
      `其次是${F.slice(1)
        .map((f) => name(f.j))
        .join("和")}。${made().length} 次盲选`,
    ),
  )}</text><text x="${w - 18}" y="121" text-anchor="end" font-family="'Source Serif 4',Georgia,serif" font-weight="900" font-size="15" fill="#fff">Gutpick</text></g></svg>`;
}
