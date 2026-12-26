// Share links and share cards. A link carries the whole result after the "#", so nothing is ever sent to a server.
import { _, nm, h, W, me, read, pal, wonIds, made, lum, here, loved, load, credit, G, ST } from "./base.js";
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
    picks: s.rows.slice(0, DECK).map((r) => (r.c === 1 || r.c > 2 ? r.c : 0)),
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

/* ---------- the card: your pictures. Every one is free to use, and the makers are printed at the bottom ---------- */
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
// Which pictures go on the card: treasured ones first, then the ones that fit you best, never two of a kind in a row.
// Clothes, portraits and film stills are left out: those are the ones that show recognisable people.
// Screens and labels are mostly text and read badly at this size, so they come last.
const PEOPLE = new Set(["fash", "photo", "film"]),
  TEXT = new Set(["web", "app", "pack", "poster"]);
export function cardPics(A, n = 7) {
  const love = here(loved()),
    pool = [
      ...bestFit(A, love),
      ...bestFit(
        A,
        here(wonIds()).filter((i) => !love.includes(i)),
      ),
    ].filter((i) => !PEOPLE.has(W.cats[G(i)])),
    text = (i) => +TEXT.has(W.cats[G(i)]),
    use = new Map(),
    out = [];
  pool.sort((a, b) => text(a) - text(b));
  for (const cap of [1, 2, 9])
    for (const i of pool)
      if (out.length < n && !out.includes(i) && (use.get(G(i)) || 0) < cap) {
        out.push(i);
        use.set(G(i), (use.get(G(i)) || 0) + 1);
      }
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
    plain = said == null || said === top,
    l1 = plain ? _("My eye goes to", "我的眼睛偏爱") : _(`I said ${name(said)}.`, `我说我喜欢${name(said)}。`),
    l2 = plain ? name(top) + _(".", "。") : _(`I picked ${name(top)}.`, `我选的却是${name(top)}。`);
  const ids = cardPics(A),
    [pics, by] = await Promise.all([
      Promise.all(ids.map((i) => load(i).catch(() => null))),
      Promise.all(ids.map((i) => credit(i).catch(() => null))),
      ...[`900 80px ${serif}`, `400 30px ${sans}`].map((f) =>
        document.fonts.load(f, l1 + l2 + nm(TYPES[top].name)).catch(() => {}),
      ),
    ]);
  const m = 64;
  x.fillStyle = "#fff";
  x.fillRect(0, 0, w, H);
  // the pictures: rows that fill the width, each picture whole or nearly so
  const good = ids.map((i, k) => ({ i, im: pics[k], c: by[k] })).filter((p) => p.im && p.c),
    area = Math.round(H * 0.62),
    gap = 8,
    rows =
      good.length > 5
        ? [good.slice(0, 2), good.slice(2, 5), good.slice(5)]
        : good.length > 2
          ? [good.slice(0, 2), good.slice(2)]
          : [good],
    tall = rows.map(
      (r) =>
        (w - gap * (r.length - 1)) /
        r.reduce((s, p) => s + Math.min(1.7, Math.max(0.72, p.im.naturalWidth / p.im.naturalHeight)), 0),
    ),
    fit = (area - gap * (rows.length - 1)) / tall.reduce((a, b) => a + b, 0);
  let y0 = 0;
  rows.forEach((r, q) => {
    const rh = tall[q] * fit;
    let X = 0;
    const all = r.reduce((s, p) => s + Math.min(1.7, Math.max(0.72, p.im.naturalWidth / p.im.naturalHeight)), 0);
    r.forEach((p) => {
      const a = Math.min(1.7, Math.max(0.72, p.im.naturalWidth / p.im.naturalHeight)),
        pw = ((w - gap * (r.length - 1)) * a) / all,
        k = Math.max(pw / p.im.naturalWidth, rh / p.im.naturalHeight),
        sw = pw / k,
        sh = rh / k;
      x.drawImage(p.im, (p.im.naturalWidth - sw) / 2, (p.im.naturalHeight - sh) * 0.42, sw, sh, X, y0, pw, rh);
      X += pw + gap;
    });
    y0 += rh + gap;
  });
  x.textBaseline = "alphabetic";
  let size = 92,
    L1,
    L2;
  for (; size > 46; size -= 4) {
    x.font = `900 ${size}px ${serif}`;
    L1 = wrap(x, l1, w - 2 * m);
    L2 = wrap(x, l2, w - 2 * m);
    if ((L1.length + L2.length) * size * 1.12 < H * 0.17) break;
  }
  let y = area + size + 34;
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
  const by1 = H - 104,
    n = made().length;
  y += 34 - size * 0.55;
  x.font = `400 30px ${sans}`;
  x.fillStyle = "#444";
  for (const s of wrap(
    x,
    nm(TYPES[top].name) +
      _(". ", "。") +
      _(`${n} blind picks, no names, brands or prices.`, `${n} 次盲选，看不到作者、品牌和价格。`),
    w - 2 * m,
  ).slice(0, 2)) {
    if (y > by1 - 36) break;
    x.fillText(s, m, y);
    y += 40;
  }
  // who made them
  const short = (c) => (c.lic === "CC BY 2.0" || c.lic.startsWith("CC BY") ? c.a : null),
    names = [...new Set(good.map((p) => short(p.c)).filter(Boolean))],
    line = _(
      `Pictures, cropped: ${names.join(", ")} (CC BY)${names.length < good.length ? " and public domain" : ""}. Full credits on the site.`,
      `图片（有裁切）：${names.join("、")}（CC BY）${names.length < good.length ? "，其余为公有领域或 CC0" : ""}。完整出处见网站。`,
    );
  x.font = `400 19px ${sans}`;
  x.fillStyle = "#6b6b6b";
  wrap(x, line, w - 2 * m - 330)
    .slice(0, 3)
    .forEach((s, i) => x.fillText(s, m, by1 + 8 + i * 26));
  x.fillStyle = "#0c0c0c";
  x.textAlign = "right";
  x.font = `900 40px ${serif}`;
  x.fillText("Gutpick", w - m, by1 + 20);
  x.font = `400 24px ${sans}`;
  x.fillStyle = "#444";
  x.fillText(
    site()
      .replace(/^https?:\/\//, "")
      .replace(/\/$/, "")
      .slice(0, 46),
    w - m,
    by1 + 54,
  );
  return cv;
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
export const famOf = (i) => (ST(i) < 0 ? -1 : W.styles[ST(i)].fam);
// Kept pictures in the order a portrait shows them: the ones that carry the family in the headline first, then its second
export const bestFit = (A, ids) => {
  const { top, second } = typeOf(A.fams.map((f) => f?.p)),
    m = ids.map((i) => A.mean[i]),
    gap = Math.max(...m) - Math.min(...m),
    fit = (i) => A.mean[i] + gap * (famOf(i) === top ? 0.4 : famOf(i) === second ? 0.2 : 0);
  return ids.slice().sort((a, b) => fit(b) - fit(a));
};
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
