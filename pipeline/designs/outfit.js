// Original outfits, laid flat: 15 styles x 16 sets, drawn entirely by code. No people, no labels.
const R = (s) => () => (
  (s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0),
  ((s ^ (s >>> 14)) >>> 0) / 4294967296
);
let N = 0,
  defs = [];
const uid = () => "u" + N++;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
  mix = (c, d, k) =>
    "#" +
    hex(c)
      .map((v, i) =>
        Math.round(v * (1 - k) + hex(d)[i] * k)
          .toString(16)
          .padStart(2, "0"),
      )
      .join(""),
  dk = (c, k = 0.25) => mix(c, "#000000", k),
  lt = (c, k = 0.25) => mix(c, "#ffffff", k),
  lum = (c) => {
    const [r, g, b] = hex(c);
    return 0.3 * r + 0.59 * g + 0.11 * b;
  };
/* ---------- cloth ---------- */
const pat = (w, h, body, tr = "") => {
    const i = uid();
    defs.push(
      `<pattern id="${i}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${tr ? `patternTransform="${tr}"` : ""}>${body}</pattern>`,
    );
    return `url(#${i})`;
  },
  rc = (w, h, c) => `<rect width="${w}" height="${h}" fill="${c}"/>`;
const F = {
  plain: (c) => c,
  knit: (c) =>
    pat(
      9,
      8,
      rc(9, 8, c) +
        `<path d="M0 0L4.5 5L9 0M0 8L4.5 13L9 8M0 -8L4.5 -3L9 -8" fill="none" stroke="${dk(c, 0.22)}" stroke-width="1.7"/><path d="M0 2.4L4.5 7.4L9 2.4" fill="none" stroke="${lt(c, 0.16)}" stroke-width="1.1"/>`,
    ),
  cable: (c) =>
    pat(
      36,
      30,
      rc(36, 30, c) +
        `<path d="M9 0C20 8 20 8 14.5 15S9 22 20 30M20 0C9 8 9 8 14.5 15S20 22 9 30" fill="none" stroke="${dk(c, 0.2)}" stroke-width="3"/><path d="M28 0V30M32 0V30M1 0V30" stroke="${dk(c, 0.13)}" stroke-width="1.6"/>`,
    ),
  denim: (c) =>
    pat(4, 4, rc(4, 4, c) + `<path d="M-1 1L1 -1M0 4L4 0M3 5L5 3" stroke="${lt(c, 0.24)}" stroke-width=".9"/>`),
  tweed: (c) =>
    pat(
      12,
      12,
      rc(12, 12, c) +
        `<path d="M0 0L6 6L12 0M0 6L6 12L12 6" fill="none" stroke="${lt(c, 0.26)}" stroke-width="1.5"/><path d="M0 3L6 9L12 3" fill="none" stroke="${dk(c, 0.25)}" stroke-width="1.2"/>`,
    ),
  plaid: (c, d, e) =>
    pat(
      64,
      64,
      rc(64, 64, c) +
        `<g opacity=".55"><rect width="22" height="64" fill="${d}"/><rect width="64" height="22" fill="${d}"/></g><g opacity=".8"><rect x="40" width="4" height="64" fill="${e}"/><rect y="40" width="64" height="4" fill="${e}"/></g>`,
    ),
  check: (c, d) =>
    pat(
      18,
      18,
      rc(18, 18, c) + `<path d="M0 0H18M0 0V18M6 0V18M0 6H18" stroke="${d}" stroke-width="1.1" opacity=".55"/>`,
    ),
  stripe: (c, d, w = 24) => pat(w, w, rc(w, w, c) + `<rect width="${w}" height="${w * 0.42}" fill="${d}"/>`),
  pin: (c, d) => pat(14, 14, rc(14, 14, c) + `<rect width="1.2" height="14" fill="${d}"/>`),
  cord: (c) =>
    pat(
      6,
      6,
      rc(6, 6, c) +
        `<rect width="2.4" height="6" fill="${dk(c, 0.28)}"/><rect x="3.6" width="1" height="6" fill="${lt(c, 0.2)}"/>`,
    ),
  quilt: (c) =>
    pat(
      400,
      46,
      rc(400, 46, c) +
        `<rect width="400" height="16" fill="${lt(c, 0.2)}" opacity=".8"/><rect y="34" width="400" height="12" fill="${dk(c, 0.32)}" opacity=".8"/><path d="M0 45.5H400" stroke="${dk(c, 0.55)}" stroke-width="1.6"/>`,
    ),
  rib: (c) => pat(5, 5, rc(5, 5, c) + `<rect width="1.8" height="5" fill="${dk(c, 0.25)}"/>`),
  rip: (c) => pat(9, 9, rc(9, 9, c) + `<path d="M0 0H9M0 0V9" stroke="${lt(c, 0.16)}" stroke-width=".9"/>`),
  floral: (c, d, e) =>
    pat(
      58,
      58,
      rc(58, 58, c) +
        [
          [14, 14, 7],
          [43, 40, 8],
          [44, 8, 4.5],
          [12, 44, 5],
        ]
          .map(
            ([x, y, r], k) =>
              [0, 72, 144, 216, 288]
                .map(
                  (a) =>
                    `<ellipse cx="${x}" cy="${y - r * 0.8}" rx="${r * 0.5}" ry="${r * 0.75}" fill="${k % 2 ? e : d}" transform="rotate(${a} ${x} ${y})"/>`,
                )
                .join("") + `<circle cx="${x}" cy="${y}" r="${r * 0.32}" fill="${c}"/>`,
          )
          .join("") +
        `<path d="M24 26q6 4 5 12M34 24q-7 1 -9 -7" stroke="${mix(d, e, 0.5)}" stroke-width="1.6" fill="none"/>`,
    ),
  paisley: (c, d, e) =>
    pat(
      48,
      56,
      rc(48, 56, c) +
        [
          [14, 18, 0],
          [38, 44, 180],
        ]
          .map(
            ([x, y, a]) =>
              `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 12C-12 8 -10 -8 2 -12C-2 -4 12 0 8 8C6 13 3 13 0 12Z" fill="${d}"/><circle cx="1" cy="5" r="3" fill="${e}"/></g>`,
          )
          .join(""),
    ),
  cloud: (c, d) =>
    pat(
      80,
      60,
      rc(80, 60, c) +
        [
          [20, 18],
          [60, 46],
        ]
          .map(
            ([x, y]) =>
              `<path d="M${x - 14} ${y}a7 7 0 0 1 9 -7a9 9 0 0 1 16 2a6 6 0 0 1 4 9M${x - 6} ${y + 5}h14" fill="none" stroke="${d}" stroke-width="2" stroke-linecap="round"/>`,
          )
          .join(""),
    ),
  camo: (c, d, e) =>
    pat(
      110,
      90,
      rc(110, 90, c) +
        `<path d="M8 12q18 -14 34 0t24 10q-12 18 -34 10t-24 -20ZM70 60q20 -10 32 6t-14 18t-18 -24Z" fill="${d}"/><path d="M58 14q16 -8 28 6t-6 14t-22 -20ZM14 58q16 -12 30 2t-4 20t-26 -22Z" fill="${e}"/>`,
    ),
  sequin: (c) =>
    pat(
      10,
      10,
      rc(10, 10, c) +
        `<circle cx="5" cy="5" r="4.2" fill="${lt(c, 0.35)}"/><circle cx="3.8" cy="3.8" r="1.6" fill="#fff" opacity=".8"/><circle cx="0" cy="0" r="4" fill="${dk(c, 0.1)}"/>`,
    ),
  dots: (c, d) =>
    pat(26, 26, rc(26, 26, c) + `<circle cx="7" cy="7" r="4" fill="${d}"/><circle cx="20" cy="20" r="4" fill="${d}"/>`),
  argyle: (c, d, e) =>
    pat(
      56,
      84,
      rc(56, 84, c) +
        `<path d="M28 0L56 42L28 84L0 42Z" fill="${d}"/><path d="M0 0L56 84M56 0L0 84" stroke="${e}" stroke-width="1.6" stroke-dasharray="6 4"/>`,
    ),
  lace: (c, d) =>
    pat(
      24,
      24,
      rc(24, 24, c) +
        `<circle cx="12" cy="12" r="8" fill="none" stroke="${d}" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="${d}"/><circle cx="0" cy="0" r="4" fill="${d}"/><circle cx="24" cy="24" r="4" fill="${d}"/>`,
    ),
  check2: (c, d) =>
    pat(
      48,
      48,
      rc(48, 48, c) +
        `<rect width="24" height="24" fill="${d}"/><rect x="24" y="24" width="24" height="24" fill="${d}"/>`,
    ),
};
// One piece of cloth: fabric, soft folds, darker edges. gloss > 0 for leather, satin and nylon
function P(d, cloth, { gloss = 0, fold = 1, seam = 0, base = "#888888" } = {}) {
  const c = uid(),
    k = lum(base) < 50 ? 0.5 : 1;
  defs.push(`<clipPath id="${c}"><path d="${d}"/></clipPath>`);
  return `<path d="${d}" fill="${cloth}"/><g clip-path="url(#${c})"><path d="${d}" fill="url(#f${1 + (N % 3)})" opacity="${0.85 * fold}"/>${gloss ? `<path d="${d}" fill="url(#g${1 + (N % 2)})" opacity="${gloss}"/>` : ""}<path d="${d}" fill="none" stroke="#000" stroke-width="16" opacity="${0.3 * k}" filter="url(#soft)"/>${lum(base) < 60 ? `<path d="${d}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".16"/>` : ""}</g>${seam ? `<path d="${d}" fill="none" stroke="${dk(base, 0.4)}" stroke-width="1.2" opacity=".6"/>` : ""}`;
}
const L = (d, c, w = 1.6, o = 0.75, e = "") =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`,
  O = (x, y, r, c, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`,
  Q = (x, y, w, h, c, r = 0, e = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${e}/>`;
const mir = (d) => `<g transform="scale(-1 1)">${d}</g>`;
/* ---------- tops: collar at (0,0), hanging down ---------- */
// t = { k: kind, c: colour, f: cloth, L: length, w: half width, s: sleeve (0 none, .3 short, 1 long), a: sleeve angle, x: extra colour }
function top(t) {
  const { k, c, L: H = 300, w = 112, s = 1, a = 0.2, x = dk(c, 0.3), gloss = 0 } = t,
    f = t.f || c,
    sh = w - 16,
    nk = t.nk || 38,
    line = lum(c) < 70 ? lt(c, 0.35) : dk(c, 0.45),
    o = { gloss, base: c },
    fl = t.fl || 0,
    sl = 262 * s,
    cw = t.cw || 23,
    dx = Math.sin(a) * sl,
    dy = Math.cos(a) * sl;
  let r = "";
  const sleeve = `M${sh - 14} 14Q${sh + 8} 18 ${sh + 16} 44L${sh + dx + cw + 10} ${34 + dy - 6}L${sh + dx - cw + 6} ${40 + dy + 6}L${w - 8} 118Z`,
    cuff = `M${sh + dx + cw + 10} ${34 + dy - 6}L${sh + dx - cw + 6} ${40 + dy + 6}L${sh + dx - cw + 9} ${62 + dy + 2}L${sh + dx + cw + 9} ${54 + dy - 4}Z`;
  if (s) {
    const S =
      P(sleeve, t.sf || f, o) +
      (s > 0.8 && ["knit", "hood", "bomber", "cardi", "track"].includes(k)
        ? P(cuff, F.rib(t.rc || c), { base: c })
        : s > 0.8 && k === "shirt"
          ? P(cuff, f, { base: c, seam: 1 })
          : "") +
      (t.stripe
        ? L(`M${sh + 2} 22L${sh + dx + cw} ${30 + dy}`, t.stripe, 7, 1) +
          L(`M${sh - 8} 26L${sh + dx + cw - 13} ${33 + dy}`, t.stripe, 7, 1)
        : "");
    r += S + mir(S);
  }
  const nd = { tee: 26, knit: 24, tank: 62, cami: 70, corset: 58 }[k] ?? 16,
    body =
      k === "tank" || k === "cami" || k === "corset"
        ? `M-${w - 26} 72Q-${w - 34} 30 -${w - 44} 8L-${w - 58} 8Q-${w - 60} ${nd} 0 ${nd + 10}Q${w - 60} ${nd} ${w - 58} 8L${w - 44} 8Q${w - 34} 30 ${w - 26} 72L${w - (k === "corset" ? 34 : 14)} ${H * 0.62}L${w - 14 + fl} ${H}${k === "corset" ? `L0 ${H + 26}` : ""}L-${w - 14 + fl} ${H}L-${w - (k === "corset" ? 34 : 14)} ${H * 0.62}Z`
        : `M-${nk} 0Q0 ${nd * 2} ${nk} 0L${sh} 18Q${w + 2} 60 ${w} 118L${w + fl} ${H}Q0 ${H + 8} -${w + fl} ${H}L-${w} 118Q-${w + 2} 60 -${sh} 18Z`;
  const open = [
    "blazer",
    "coat",
    "trench",
    "cardi",
    "bomber",
    "shell",
    "puffer",
    "leather",
    "track",
    "denimj",
    "tang",
    "fur",
    "vest",
  ].includes(k);
  if (open && k !== "tang") r += `<path d="M-${nk} 0Q0 -14 ${nk} 0Q0 34 -${nk} 0Z" fill="${dk(t.lin || c, 0.35)}"/>`;
  if (["tee", "knit", "hood"].includes(k))
    r += `<path d="M-${nk} 0Q0 -12 ${nk} 0Q0 ${nd} -${nk} 0Z" fill="${dk(c, 0.42)}"/>`;
  r += P(body, f, o);
  const btn = (n, y0, y1, X = 0, z = 4.6, q = x) =>
    Array.from(
      { length: n },
      (_, i) =>
        O(X, y0 + ((y1 - y0) * i) / Math.max(1, n - 1), z, q) +
        O(X - 1, y0 + ((y1 - y0) * i) / Math.max(1, n - 1) - 1, z * 0.35, "#fff", 'opacity=".5"'),
    ).join("");
  const hem = P(
      `M-${w + fl} ${H - 24}Q0 ${H - 16} ${w + fl} ${H - 24}L${w + fl - 3} ${H + 4}Q0 ${H + 12} -${w + fl - 3} ${H + 4}Z`,
      F.rib(t.rc || c),
      { base: c },
    ),
    pocket = (X, Y, W, Z) =>
      L(`M${X} ${Y}h${W}v${Z * 0.8}l${-W / 2} ${Z * 0.2}l${-W / 2} ${-Z * 0.2}Z`, line, 1.6, 0.7);
  if (k === "tee")
    r +=
      L(`M-${nk} 0Q0 ${nd * 2} ${nk} 0`, t.rc || dk(c, 0.18), 8, 1) +
      L(`M-${w + fl} ${H - 10}Q0 ${H - 2} ${w + fl} ${H - 10}`, line, 1.2, 0.5, 'stroke-dasharray="4 3"') +
      (t.print || "");
  if (k === "knit")
    r +=
      hem +
      (t.roll
        ? P(`M-${nk + 3} 8Q0 34 ${nk + 3} 8L${nk - 2} -26Q0 -14 -${nk - 2} -26Z`, F.rib(c), { base: c })
        : L(`M-${nk} 0Q0 ${nd * 2} ${nk} 0`, dk(c, 0.15), 13, 1)) +
      (t.print || "");
  if (k === "cardi")
    r +=
      hem +
      L(`M-${nk} 0Q-14 70 0 118V${H}`, dk(c, 0.16), 13, 1) +
      L(`M${nk} 0Q14 70 0 118`, dk(c, 0.16), 13, 1) +
      btn(5, 124, H - 20) +
      (t.print || "");
  if (k === "hood")
    r +=
      P(`M-${nk + 14} 12Q-${nk + 26} -46 0 -56Q${nk + 26} -46 ${nk + 14} 12Q0 60 -${nk + 14} 12Z`, f, o) +
      `<path d="M-${nk - 4} 4Q-${nk - 2} -34 0 -38Q${nk - 2} -34 ${nk - 4} 4Q0 40 -${nk - 4} 4Z" fill="${dk(c, 0.45)}"/>` +
      L(`M-10 28V92M12 28V84`, lt(c, 0.5), 3.4, 0.95) +
      L(`M-62 ${H - 34}L-44 ${H - 104}H44L62 ${H - 34}`, line, 1.8, 0.7) +
      hem +
      (t.print || "");
  if (k === "shirt")
    r +=
      L(`M0 32V${H + 3}`, line, 1.3, 0.6) +
      L(`M11 32V${H + 3}`, line, 1, 0.35) +
      btn(6, 52, H - 22, 5, 3.6, t.bt || lt(c, 0.5)) +
      [1, -1]
        .map(
          (e) =>
            `<path d="M0 34L${e * nk} -4L${e * (nk + 14)} 14L${e * 25} 62Z" fill="${f}" stroke="${line}" stroke-width="1.2" stroke-opacity=".5"/>`,
        )
        .join("") +
      (t.pk ? pocket(28, 92, 50, 58) : "") +
      (t.pk > 1 ? pocket(-78, 92, 50, 58) : "") +
      (t.tie ? `<path d="M-9 32H9L6 48L17 ${H * 0.72}L0 ${H * 0.8}L-17 ${H * 0.72}L-6 48Z" fill="${t.tie}"/>` : "") +
      (t.bow
        ? `<path d="M0 36Q-34 14 -36 40T0 40Q34 14 36 40T0 36Z" fill="${t.bow}"/><path d="M-4 38L-18 110L-6 104L0 44L8 106L20 110L4 38Z" fill="${t.bow}"/>`
        : "");
  if (k === "blazer" || k === "coat" || k === "trench" || k === "vest") {
    const v = k === "vest" ? H * 0.42 : k === "blazer" ? H * 0.5 : 126,
      db = t.db;
    r +=
      (t.inn ? `<path d="M-${nk - 4} 4L0 ${v}L${nk - 4} 4Q0 22 -${nk - 4} 4Z" fill="${t.inn}"/>` : "") +
      L(`M0 ${v}V${H + 4}`, line, 1.8, 0.8) +
      (k === "vest"
        ? ""
        : [1, -1]
            .map(
              (e) =>
                `<path d="M${e * 3} ${v}L${e * nk} -8L${e * (nk + 24)} 20L${e * (nk + 18)} 58L${e * (nk + 32)} 66Z" fill="${t.lap || f}" stroke="${line}" stroke-width="1.3" stroke-opacity=".6"/>`,
            )
            .join("")) +
      (db
        ? btn(k === "blazer" ? 2 : 4, v + 14, H * 0.82, 24, 5.6) +
          btn(k === "blazer" ? 2 : 4, v + 14, H * 0.82, -24, 5.6)
        : btn(k === "blazer" ? 2 : 3, v + 8, H * (k === "blazer" ? 0.7 : 0.66), 7, 5.2)) +
      (k === "trench"
        ? Q(-w - fl * 0.5, H * 0.5, 2 * w + fl, 20, dk(c, 0.1), 3) +
          Q(-15, H * 0.5 - 4, 30, 28, "none", 4, `stroke="${dk(c, 0.55)}" stroke-width="4"`)
        : "") +
      [1, -1].map((e) => L(`M${e * 42} ${H * 0.66}h${e * 44}v13h${-e * 44}Z`, line, 1.5, 0.7)).join("") +
      (k === "blazer" && !t.inn ? "" : "");
  }
  if (k === "leather")
    r +=
      L(`M10 16L-20 ${H}`, "#c9ccd0", 3.6, 0.95) +
      [1, -1]
        .map(
          (e) =>
            `<path d="M${e * 10} 96L${e * nk} -8L${e * (nk + 30)} 14L${e * (nk + 22)} 60Z" fill="${lt(c, 0.07)}" stroke="${line}" stroke-width="1.6"/>`,
        )
        .join("") +
      L(`M36 ${H - 82}L76 ${H - 104}M-54 ${H - 60}L-84 ${H - 90}`, "#c9ccd0", 3, 0.9) +
      O(nk + 18, 24, 3, "#d9dbde") +
      O(-nk - 18, 24, 3, "#d9dbde") +
      L(`M-${w} ${H - 22}H${w}`, line, 1.4, 0.6);
  if (k === "bomber" || k === "track")
    r +=
      hem +
      P(`M-${nk + 4} 8Q0 40 ${nk + 4} 8L${nk} -14Q0 8 -${nk} -14Z`, F.rib(t.rc || c), { base: c }) +
      L(`M0 26V${H + 6}`, k === "track" ? "#e8e8e8" : "#c7b27a", 3.6, 0.95) +
      L(`M44 ${H * 0.56}L62 ${H * 0.8}M-44 ${H * 0.56}L-62 ${H * 0.8}`, line, 2.4, 0.8) +
      (t.print || "");
  if (k === "shell" || k === "puffer")
    r +=
      P(`M-${nk + 8} 12Q-${nk + 14} -34 0 -40Q${nk + 14} -34 ${nk + 8} 12Q0 44 -${nk + 8} 12Z`, t.hf || f, o) +
      L(`M0 6V${H + 4}`, t.zip || x, 4.6, 1) +
      (k === "shell"
        ? L(`M-${w} 122H${w}`, line, 1.5, 0.55) +
          [1, -1].map((e) => L(`M${e * 34} ${H * 0.55}L${e * 52} ${H * 0.8}`, t.zip || x, 3.6, 1)).join("") +
          (t.yoke
            ? P(`M-${nk} 4Q0 34 ${nk} 4L${sh} 18Q${w + 2} 60 ${w} 104H-${w}Q-${w + 2} 60 -${sh} 18Z`, t.yoke, {
                base: t.yoke,
                gloss: 0.2,
              }) + L(`M0 6V${H + 4}`, t.zip || x, 4.6, 1)
            : "") +
          Q(38, 78, 34, 8, t.zip || x, 2)
        : "");
  if (k === "denimj")
    r +=
      [1, -1]
        .map(
          (e) =>
            `<path d="M${e * 2} 30L${e * nk} -6L${e * (nk + 20)} 12L${e * 30} 58Z" fill="${f}" stroke="${line}" stroke-width="1.6"/>` +
            L(
              `M${e * 26} 96h${e * 52}v34l${-e * 26} 12l${-e * 26} -12Z`,
              "#d79a4a",
              1.6,
              0.9,
              'stroke-dasharray="5 3"',
            ) +
            L(
              `M${e * 30} 142L${e * 20} ${H}M${e * 74} 142L${e * 58} ${H}`,
              "#d79a4a",
              1.4,
              0.8,
              'stroke-dasharray="5 3"',
            ),
        )
        .join("") +
      L(`M0 34V${H + 4}`, line, 1.6, 0.8) +
      btn(5, 58, H - 14, 6, 4.6, "#c7a26a") +
      L(`M-${w} ${H - 22}H${w}`, "#d79a4a", 1.4, 0.9, 'stroke-dasharray="5 3"');
  if (k === "tang")
    r +=
      L(`M0 30V${H + 4}`, line, 1.6, 0.6) +
      P(`M-${nk} 6Q0 34 ${nk} 6L${nk - 6} -16Q0 6 -${nk - 6} -16Z`, x, { base: x }) +
      Array.from({ length: 5 }, (_, i) => {
        const y = 56 + (i * (H - 90)) / 4.6;
        return L(`M-22 ${y}Q-10 ${y - 7} 0 ${y}Q10 ${y + 7} 22 ${y}`, t.bt || x, 4.4, 1) + O(0, y, 5, t.bt || x);
      }).join("") +
      L(`M-${w + fl} ${H - 4}Q0 ${H + 4} ${w + fl} ${H - 4}`, x, 6, 1) +
      (t.print || "");
  if (k === "fur")
    r +=
      L(`M0 26V${H}`, dk(c, 0.4), 5, 0.5) +
      [1, -1]
        .map((e) =>
          P(`M${e * 4} 130Q${e * 14} 40 ${e * nk} -12L${e * (nk + 34)} 16Q${e * 50} 80 ${e * 4} 130Z`, f, { base: c }),
        )
        .join("");
  if (k === "corset")
    r +=
      [-44, -22, 0, 22, 44]
        .map((X) =>
          L(
            `M${X * 1.1} ${nd + 12 + Math.abs(X) * 0.1}L${X * 0.7} ${H * 0.62}L${X} ${H + 18 - Math.abs(X) * 0.3}`,
            line,
            1.8,
            0.65,
          ),
        )
        .join("") +
      (t.lace
        ? Array.from({ length: 6 }, (_, i) =>
            L(`M-8 ${80 + i * 22}L8 ${94 + i * 22}M8 ${80 + i * 22}L-8 ${94 + i * 22}`, x, 1.8, 0.9),
          ).join("")
        : "");
  if (k === "cami" || k === "tank")
    r +=
      (t.print || "") +
      L(`M-${w - 58} 8Q-${w - 60} ${nd} 0 ${nd + 10}Q${w - 60} ${nd} ${w - 58} 8`, t.rc || dk(c, 0.2), 4, 0.8);
  return r;
}
/* ---------- bottoms and dresses: waistband at (0,0) ---------- */
function bottom(t) {
  const { k, c, L: H = 420, w = 74, h = 100, o: op = 62, gloss = 0, x = dk(c, 0.3) } = t,
    f = t.f || c,
    line = t.st || (lum(c) < 70 ? lt(c, 0.35) : dk(c, 0.45)),
    o = { gloss, base: c };
  let r = "";
  if (k === "pants") {
    const g = 118,
      sp = t.sp ?? 26,
      kn = t.kn ?? op + 2,
      leg = `M-2 0H${w}C${w + 10} 34 ${h - 1} 62 ${h} ${g * 0.8}C${h + 1} ${H * 0.42} ${sp + kn} ${H * 0.5} ${sp + op} ${H}L${sp - op * 0.05} ${H + 4}C${sp - 6} ${H * 0.66} 10 ${H * 0.45} 0 ${g}Z`;
    const A = P(leg, f, o);
    r +=
      mir(A) +
      A +
      (t.cuff
        ? [1, -1]
            .map(
              (e) =>
                `<g transform="scale(${e} 1)">${P(`M${sp + op + 3} ${H - 24}L${sp - op * 0.05 - 3} ${H - 20}L${sp - op * 0.05 - 2} ${H + 8}L${sp + op + 3} ${H + 4}Z`, t.cuff, { base: c })}</g>`,
            )
            .join("")
        : "") +
      P(`M-${w} 0H${w}L${w + 3} 24H-${w + 3}Z`, t.wb || f, { base: c }) +
      L(`M0 24V${g - 8}Q22 ${g - 18} 20 60V24`, line, 1.6, 0.7, t.st ? 'stroke-dasharray="5 3"' : "") +
      O(0, 12, 5, t.bt || x) +
      [1, -1]
        .map((e) =>
          L(
            `M${e * (w - 26)} 24Q${e * (w - 22)} 58 ${e * (h - 9)} 64`,
            line,
            1.7,
            0.75,
            t.st ? 'stroke-dasharray="5 3"' : "",
          ),
        )
        .join("") +
      (t.crease
        ? [1, -1].map((e) => L(`M${e * 44} 30L${e * (sp + op * 0.5)} ${H - 4}`, line, 1.6, 0.5)).join("")
        : "") +
      (t.cargo
        ? [1, -1]
            .map(
              (e) =>
                `<g transform="translate(${e * (sp + kn * 0.8)} ${H * 0.47})">${Q(-26, 0, 52, 66, dk(c, 0.06), 4, `stroke="${line}" stroke-width="1.6" stroke-opacity=".7"`)}${Q(-28, -6, 56, 20, dk(c, 0.12), 3, `stroke="${line}" stroke-width="1.6" stroke-opacity=".7"`)}</g>`,
            )
            .join("")
        : "") +
      (t.strap
        ? [1, -1]
            .map((e) =>
              L(
                `M${e * 40} ${H * 0.4}L${e * 104} ${H * 0.52}M${e * 34} ${H * 0.64}L${e * 92} ${H * 0.72}`,
                t.strap,
                6,
                0.95,
              ),
            )
            .join("")
        : "") +
      (t.rip
        ? [1, -1]
            .map(
              (e) =>
                `<path d="M${e * 34} ${H * 0.5}q${e * 20} -10 ${e * 40} 2q${e * -14} 16 ${e * -40} -2Z" fill="${lt(c, 0.75)}"/>` +
                L(`M${e * 36} ${H * 0.5}h${e * 34}M${e * 38} ${H * 0.5 + 5}h${e * 30}`, c, 1.4, 0.8),
            )
            .join("")
        : "") +
      (t.stripe
        ? [1, -1]
            .map(
              (e) =>
                L(
                  `M${e * (w - 4)} 26L${e * (h - 10)} ${g * 0.75}Q${e * (sp + kn - 10)} ${H * 0.55} ${e * (sp + op - 10)} ${H}`,
                  t.stripe,
                  7,
                  1,
                ) +
                L(
                  `M${e * (w - 18)} 26L${e * (h - 24)} ${g * 0.75}Q${e * (sp + kn - 24)} ${H * 0.55} ${e * (sp + op - 24)} ${H}`,
                  t.stripe,
                  7,
                  1,
                ),
            )
            .join("")
        : "") +
      (t.draw ? L("M-6 14Q-14 50 -8 72M6 14Q16 48 10 66", lt(c, 0.6), 3.4, 0.95) : "") +
      (t.belt
        ? Q(-w - 3, 3, 2 * w + 6, 17, t.belt, 2) +
          Q(-13, -1, 26, 25, "none", 4, `stroke="${t.bk || "#c9a45a"}" stroke-width="4"`)
        : "");
  }
  if (k === "skirt") {
    const n = t.pl || 0,
      W = t.W || 130;
    r +=
      P(
        `M-${w} 0H${w}Q${w + 26} ${H * 0.35} ${W} ${H}${t.hem ? "" : ""}Q0 ${H + 26} -${W} ${H}Q-${w + 26} ${H * 0.35} -${w} 0Z`,
        f,
        o,
      ) +
      Array.from({ length: n }, (_, i) => {
        const u = ((i + 1) / (n + 1)) * 2 - 1;
        return L(`M${u * w} 22Q${u * (w + 20)} ${H * 0.4} ${u * W} ${H + 20 * (1 - u * u)}`, line, 2, 0.55);
      }).join("") +
      P(`M-${w} 0H${w}L${w + 3} 22H-${w + 3}Z`, t.wb || f, { base: c }) +
      (t.belt
        ? Q(-w - 2, 2, 2 * w + 4, 17, t.belt, 2) +
          Q(-12, -2, 24, 25, "none", 4, `stroke="${t.bk || "#c9a45a"}" stroke-width="4"`)
        : "") +
      (t.tier
        ? [0.36, 0.68]
            .map((q) =>
              L(`M-${w + (W - w) * q + 6} ${H * q}Q0 ${H * q + 18} ${w + (W - w) * q + 6} ${H * q}`, line, 2.2, 0.6),
            )
            .join("")
        : "") +
      (t.trim ? L(`M-${W - 3} ${H - 8}Q0 ${H + 18} ${W - 3} ${H - 8}`, t.trim, 7, 1) : "") +
      (t.jean
        ? L(`M0 22V${H * 0.5}`, line, 1.8, 0.8) +
          O(0, 11, 5, "#c7a26a") +
          [1, -1]
            .map((e) =>
              L(
                `M${e * (w - 22)} 22Q${e * (w - 20)} 52 ${e * (w + 10)} 56`,
                "#d79a4a",
                1.6,
                0.9,
                'stroke-dasharray="5 3"',
              ),
            )
            .join("")
        : "");
  }
  if (k === "shorts") {
    const leg = P(`M-2 0H${w}L${h + 12} ${H}L8 ${H + 8}L0 108Z`, f, o);
    r +=
      mir(leg) +
      leg +
      P(`M-${w} 0H${w}L${w + 3} 24H-${w + 3}Z`, t.wb || F.rib(c), { base: c }) +
      (t.draw ? L("M-6 14Q-14 44 -8 62M6 14Q16 42 10 58", lt(c, 0.6), 3.4, 0.95) : "") +
      (t.stripe ? [1, -1].map((e) => L(`M${e * (w - 6)} 26L${e * (h - 1)} ${H - 2}`, t.stripe, 8, 1)).join("") : "");
  }
  return r;
}
function dress(t) {
  const { c, L: H = 560, w = 82, W = 150, s = 0, gloss = 0, x = dk(c, 0.3), k = "slip" } = t,
    f = t.f || c,
    line = lum(c) < 70 ? lt(c, 0.35) : dk(c, 0.45),
    o = { gloss, base: c },
    wy = t.wy || 210;
  let r = "";
  if (s) {
    const S = P(
      s > 0.6
        ? `M66 26Q104 24 122 60Q${150 + s * 20} ${150} ${150 + s * 16} ${250}Q${132 + s * 8} ${268} ${112} ${256}Q112 180 84 118Z`
        : `M64 26Q104 20 122 58Q130 88 116 104Q98 108 82 100Z`,
      t.sf || f,
      o,
    );
    r += S + mir(S);
  }
  r +=
    k === "qipao"
      ? P(
          `M-34 4Q0 22 34 4L78 22Q92 80 80 124Q66 ${wy - 10} 84 ${wy + 90}Q90 ${H * 0.7} 82 ${H}H-82Q-90 ${H * 0.7} -84 ${wy + 90}Q-66 ${wy - 10} -80 124Q-92 80 -78 22Z`,
          f,
          o,
        ) +
        P("M-34 8Q0 30 34 8L28 -16Q0 2 -28 -16Z", f, { base: c }) +
        L("M0 20Q20 56 78 92", x, 5, 1) +
        [
          [4, 28],
          [30, 62],
          [64, 86],
        ]
          .map(([X, Y]) => O(X, Y, 5.4, x) + L(`M${X - 13} ${Y - 8}Q${X} ${Y} ${X + 13} ${Y + 8}`, x, 3.6, 1))
          .join("") +
        L(`M80 ${H * 0.66}L82 ${H}M-82 ${H}H82`, x, 5, 1) +
        (t.print || "")
      : k === "slip"
        ? P(
            `M-62 40Q-30 66 0 44Q30 66 62 40Q80 90 ${w - 6} ${wy}Q${W * 0.8} ${H * 0.6} ${W} ${H}Q0 ${H + 26} -${W} ${H}Q-${W * 0.8} ${H * 0.6} -${w - 6} ${wy}Q-80 90 -62 40Z`,
            f,
            o,
          ) +
          L("M-60 42Q-52 6 -40 -14M60 42Q52 6 40 -14", c, 4.4, 1) +
          (t.trim ? L("M-62 40Q-30 66 0 44Q30 66 62 40", t.trim, 9, 1) : "")
        : P(
            `M-40 6Q0 ${t.v ? 130 : 44} 40 6L74 22Q90 70 78 120L${w - 10} ${wy}Q${W * 0.75} ${H * 0.5} ${W} ${H}Q0 ${H + 28} -${W} ${H}Q-${W * 0.75} ${H * 0.5} -${w - 10} ${wy}L-78 120Q-90 70 -74 22Z`,
            f,
            o,
          ) +
          (t.belt
            ? Q(-w + 6, wy - 10, 2 * w - 12, 20, t.belt, 3) +
              Q(-13, wy - 14, 26, 28, "none", 5, `stroke="${t.bk || "#c9a45a"}" stroke-width="4"`)
            : L(`M-${w - 10} ${wy}Q0 ${wy + 12} ${w - 10} ${wy}`, line, 2, 0.6)) +
          (t.tier
            ? [0.55, 0.78]
                .map((q) => {
                  const X = w - 10 + (W - w + 10) * Math.pow((H * q - wy) / (H - wy), 0.8);
                  return L(`M-${X} ${H * q}Q0 ${H * q + 20} ${X} ${H * q}`, line, 2.4, 0.65);
                })
                .join("")
            : "") +
          (t.bt ? Array.from({ length: 5 }, (_, i) => O(0, 60 + i * 30, 4, t.bt)).join("") : "");
  return r;
}
/* ---------- shoes (a pair seen from above or the side), bags, extras ---------- */
function shoes(t) {
  const { k, c, x = "#f4f1ea" } = t,
    line = lum(c) < 70 ? lt(c, 0.35) : dk(c, 0.45),
    f = t.f || c,
    gl = t.gloss ?? 0.25;
  let s = "";
  if (k === "sneaker" || k === "chunky" || k === "hike") {
    const z = k === "sneaker" ? 15 : 27;
    s =
      P(`M8 6Q28 -4 44 8Q66 34 104 40Q142 46 142 68L140 74H6Q0 40 8 6Z`, f, { base: c, gloss: gl * 0.5 }) +
      `<path d="M4 ${72}H143Q150 ${74 + z * 0.5} 140 ${72 + z}H10Q0 ${74 + z * 0.6} 4 72Z" fill="${t.sole || x}" stroke="${dk(t.sole || x, 0.2)}" stroke-width="1.4"/>` +
      (k !== "sneaker"
        ? Array.from({ length: 8 }, (_, i) => Q(14 + i * 16, 70 + z - 7, 9, 8, dk(t.sole || x, 0.35), 1)).join("")
        : "") +
      L("M50 16L70 28M58 10L62 34M66 34L84 26M78 42L92 30", t.lace || x, 4, 1) +
      (t.sw ? L("M26 60Q58 62 86 40", t.sw, 6, 1) : "") +
      L("M8 34Q24 40 40 26", line, 1.5, 0.6) +
      (k === "hike" ? L("M10 10Q28 4 44 12", dk(c, 0.4), 9, 1) : "");
  }
  if (k === "loafer" || k === "mary" || k === "oxford")
    s =
      P("M6 26Q14 14 40 26Q70 34 104 40Q140 46 142 66V72H6Z", f, { base: c, gloss: gl + 0.2 }) +
      `<path d="M6 72H143V80H42V84H8Z" fill="${t.sole || "#2a1a12"}"/>` +
      `<path d="M12 27Q28 20 42 28Q48 40 30 42Q14 40 12 27Z" fill="${dk(c, 0.5)}"/>` +
      (k === "loafer"
        ? L("M52 34Q70 52 88 40", line, 7, 0.9) + (t.bk ? L("M58 40Q70 50 84 42", t.bk, 5, 1) : "")
        : k === "mary"
          ? L("M44 24Q56 40 60 66", c, 10, 1) + O(58, 48, 4, t.bk || "#d9c48a")
          : L("M56 30L74 44M64 28L68 50M72 32L86 44", x, 3, 0.9));
  if (k === "boot" || k === "chelsea" || k === "cowboy" || k === "platform") {
    const hh = k === "cowboy" ? 150 : k === "platform" ? 120 : 88,
      z = k === "platform" ? 26 : 12;
    s =
      P(`M10 ${70 - hh}Q34 ${64 - hh} 58 ${70 - hh}L56 20Q70 36 106 42Q142 48 142 68V72H8Q14 20 10 ${70 - hh}Z`, f, {
        base: c,
        gloss: gl + 0.15,
      }) +
      (k === "cowboy"
        ? `<path d="M6 72H143V80H40L36 98H10Z" fill="${dk(c, 0.5)}"/>` +
          L(
            `M22 ${88 - hh}Q34 ${110 - hh} 46 ${88 - hh}M22 ${106 - hh}Q34 ${130 - hh} 46 ${106 - hh}M34 ${90 - hh}V-10`,
            t.st || lt(c, 0.5),
            2.2,
            0.9,
          )
        : `<path d="M5 72H144V${76 + z}H8Z" fill="${t.sole || "#1b1b1b"}"/>`) +
      (k === "chelsea"
        ? `<path d="M26 ${72 - hh}H44L40 16H28Z" fill="${dk(c, 0.4)}"/>`
        : k !== "cowboy"
          ? Array.from({ length: 5 }, (_, i) =>
              L(`M40 ${84 - hh + i * (hh / 6)}L62 ${90 - hh + i * (hh / 6)}`, t.lace || lt(c, 0.5), 3, 0.95),
            ).join("")
          : "");
  }
  if (k === "heel")
    s =
      P("M10 6Q24 20 46 36Q86 56 118 58Q146 60 148 72L144 76Q90 76 60 62Q30 48 14 40Z", f, {
        base: c,
        gloss: gl + 0.3,
      }) +
      `<path d="M12 14Q24 40 22 58L18 96H12L8 40Z" fill="${dk(c, 0.2)}"/>` +
      (t.st2 ? L("M16 10Q34 0 44 14", c, 5, 1) : "");
  if (k === "sandal")
    s =
      `<path d="M6 66Q60 50 144 62Q150 74 140 80H8Q0 74 6 66Z" fill="${t.sole || "#b98d57"}"/>` +
      L("M22 62Q32 24 58 58M84 56Q104 30 126 60M40 40Q62 20 92 44", c, 9, 1) +
      O(58, 32, 4, "#d9c48a");
  return `<g>${s}</g><g transform="translate(26 ${t.k === "boot" || t.k === "platform" || t.k === "cowboy" ? 74 : 62}) ">${s}</g>`;
}
function bag(t) {
  const { k, c, x = "#c9a45a", gloss = 0.3 } = t,
    f = t.f || c,
    line = lum(c) < 70 ? lt(c, 0.3) : dk(c, 0.4),
    o = { base: c, gloss };
  if (k === "tote")
    return (
      L("M34 34Q36 -44 62 -44T90 34", t.hd || dk(c, 0.15), 7, 1) +
      P("M0 26H124L132 168Q66 178 -8 168Z", f, o) +
      (t.print || "")
    );
  if (k === "shoulder")
    return (
      L("M8 24Q20 -60 72 -60T136 24", t.hd || c, 9, 1) +
      P("M0 28Q0 16 12 16H132Q144 16 144 28L138 92Q136 104 122 104H22Q8 104 6 92Z", f, o) +
      L("M2 30Q72 74 142 30", line, 2, 0.8) +
      Q(62, 50, 20, 14, x, 3)
    );
  if (k === "back")
    return (
      L("M52 0Q52 -26 72 -26T92 0", dk(c, 0.2), 7, 1) +
      P("M10 26Q12 0 40 0H104Q132 0 134 26L138 166Q136 178 122 178H22Q8 178 6 166Z", f, o) +
      P("M22 92H122V158Q122 166 114 166H30Q22 166 22 158Z", t.f2 || dk(c, 0.12), { base: c }) +
      L("M20 40H124", t.zip || line, 3, 0.9) +
      L("M36 104H108", t.zip || line, 3, 0.9)
    );
  if (k === "cross")
    return (
      L("M6 20Q30 -90 70 -90T134 20", t.hd || dk(c, 0.2), 5, 1) +
      P("M0 14Q0 6 8 6H132Q140 6 140 14V84Q140 104 120 104H20Q0 104 0 84Z", f, o) +
      P("M0 14Q0 6 8 6H132Q140 6 140 14V48Q70 78 0 48Z", f, o) +
      O(70, 60, 6, x)
    );
  if (k === "bucket")
    return (
      L("M18 26Q26 -64 62 -64T108 26", t.hd || c, 6, 1) +
      P("M4 24H122L116 134Q62 150 10 134Z", f, o) +
      L("M8 44H118", line, 3, 0.8) +
      L("M58 44Q50 80 56 96M66 44Q76 78 70 92", t.hd || dk(c, 0.3), 4, 1)
    );
  if (k === "case")
    return (
      L("M52 14Q52 -10 72 -10T92 14", dk(c, 0.2), 7, 1) +
      P("M0 22Q0 14 8 14H136Q144 14 144 22V112Q144 122 134 122H10Q0 122 0 112Z", f, o) +
      P("M0 22Q0 14 8 14H136Q144 14 144 22V66H0Z", f, o) +
      Q(34, 58, 14, 18, x, 2) +
      Q(96, 58, 14, 18, x, 2)
    );
}
const extra = {
  cap: (c) =>
    P("M0 54Q2 2 58 0Q112 2 114 54Q58 66 0 54Z", c, { base: c }) +
    P("M60 58Q110 50 114 52Q156 56 160 76Q118 70 62 74Z", dk(c, 0.1), { base: c }) +
    L("M57 2V58M30 8Q22 30 24 58M86 8Q94 30 92 57", dk(c, 0.4), 1.5, 0.6) +
    O(57, 2, 5, dk(c, 0.2)),
  beret: (c) => P("M0 46Q-4 6 62 0Q130 2 126 42Q120 62 86 62H34Q6 62 0 46Z", c, { base: c }) + L("M62 0V-12", c, 5, 1),
  beanie: (c) =>
    P("M8 60Q6 0 62 0Q118 0 116 60Z", F.rib(c), { base: c }) +
    P("M2 56H122Q126 84 120 88H4Q-2 84 2 56Z", F.rib(dk(c, 0.08)), { base: c }),
  scarf: (c, f) =>
    P("M0 10Q50 -14 104 10L96 40Q52 24 10 42Z", f || c, { base: c }) +
    P("M20 26L56 32L50 200L6 196Z", f || c, { base: c }) +
    Array.from({ length: 6 }, (_, i) => L(`M${9 + i * 8} 197L${7 + i * 8} 216`, dk(c, 0.1), 3, 1)).join(""),
  glasses: (c, d = "#111111") =>
    `<g fill="${d}" fill-opacity=".82" stroke="${c}" stroke-width="6"><rect x="0" y="0" width="54" height="40" rx="14"/><rect x="72" y="0" width="54" height="40" rx="14"/></g>` +
    L("M54 14Q63 6 72 14M0 12L-20 4M126 12L146 4", c, 6, 1) +
    L("M10 10L22 28M82 10L94 28", "#ffffff", 4, 0.35),
  pearls: (c) =>
    Array.from({ length: 19 }, (_, i) => {
      const a = Math.PI * (i / 18);
      return (
        O(56 - 56 * Math.cos(a), 78 * Math.sin(a), 6.4, c) + O(54 - 56 * Math.cos(a), 78 * Math.sin(a) - 2, 2, "#fff")
      );
    }).join(""),
  chain: (c) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = Math.PI * (i / 15);
      return `<ellipse cx="${56 - 54 * Math.cos(a)}" cy="${84 * Math.sin(a)}" rx="6.5" ry="4.4" fill="none" stroke="${c}" stroke-width="3" transform="rotate(${90 - i * 12} ${56 - 54 * Math.cos(a)} ${84 * Math.sin(a)})"/>`;
    }).join("") + Q(48, 84, 16, 24, c, 3),
  watch: (c, d) =>
    Q(20, 0, 26, 150, d, 6) + O(33, 74, 30, c) + O(33, 74, 23, "#f7f5ef") + L("M33 74V58M33 74L45 80", "#222222", 3, 1),
  belt: (c, d) => Q(0, 0, 190, 20, c, 4) + Q(-8, -7, 36, 34, "none", 6, `stroke="${d}" stroke-width="6"`),
  tassel: (c) =>
    Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI * (i / 10);
      return O(50 - 50 * Math.cos(a), 62 * Math.sin(a), 6.5, i % 2 ? c : lt(c, 0.5));
    }).join("") + L("M50 66V84M44 84L40 122M50 84V126M56 84L60 122", c, 3.5, 1),
  hat: (c) =>
    `<ellipse cx="80" cy="58" rx="84" ry="22" fill="${c}"/>` +
    P("M34 54Q34 0 56 4Q80 14 104 4Q126 0 126 54Q80 72 34 54Z", c, { base: c }) +
    L("M34 48Q80 66 126 48", dk(c, 0.55), 10, 1),
  clips: (c, d) =>
    [0, 1, 2]
      .map(
        (i) =>
          Q(i * 26, i * 12, 18, 54, i % 2 ? d : c, 9, 'transform="rotate(14)"') +
          O(9 + i * 26, 14 + i * 12, 4, "#fff", 'opacity=".7" transform="rotate(14)"'),
      )
      .join(""),
  gloves: (c) =>
    [0, 60]
      .map(
        (X) =>
          `<g transform="translate(${X} 0)">` +
          P(
            "M4 40Q2 6 10 4Q18 4 18 30Q18 -4 27 -4Q34 -4 33 30Q36 2 43 6Q50 8 46 46Q60 40 58 52L44 84V112H6V80Q2 60 4 40Z",
            c,
            { base: c, gloss: 0.35 },
          ) +
          "</g>",
      )
      .join(""),
};
/* ---------- the fifteen styles: each returns pieces { top, over, bottom, dress, shoes, bag, ex } and a backdrop ---------- */
let cc = 0;
const pick = (l, k) => {
    let h = Math.imul(k + 11, 2654435761) ^ Math.imul(++cc, 1597334677);
    h ^= h >>> 15;
    h = Math.imul(h, 2246822519);
    h ^= h >>> 13;
    return l[(h >>> 0) % l.length];
  }, // every choice is drawn on its own
  star = (c, y = 150, z = 1) =>
    `<path transform="translate(0 ${y}) scale(${z})" d="M0 -34L9 -11L34 -10L14 5L21 30L0 16L-21 30L-14 5L-34 -10L-9 -11Z" fill="${c}"/>`;
const S = {
  极简通勤: (k) => {
    const c = pick(["#1c1c1e", "#d8d4cb", "#6d7075", "#f1efea"], k),
      d = pick(["#26272a", "#8f9196", "#1b1b1d", "#cfcac0", "#efece6"], k * 3 + 1);
    return {
      bg: pick(["#e4e2de", "#dcdcda", "#ebe8e3", "#d3d2cf"], k),
      over:
        k % 2
          ? { k: "blazer", c, L: 290, w: 118, inn: "#f6f5f2", db: k % 4 === 1 }
          : { k: "coat", c, L: 430, w: 122, fl: 8, inn: "#f6f5f2" },
      bottom: k % 3 ? { k: "pants", c: d, op: 58, crease: 1, L: 430 } : { k: "skirt", c: d, L: 260, W: 104, w: 72 },
      shoes: { k: k % 2 ? "loafer" : "heel", c: pick(["#141414", "#e9e4da"], k >> 1) },
      bag: { k: pick(["case", "tote", "shoulder"], k), c: pick(["#17171a", "#c9c2b5", "#3a3a3d"], k), x: "#b9bbbf" },
      ex: k % 2 ? extra.watch("#c4c6ca", "#1a1a1c") : extra.glasses("#1a1a1a"),
    };
  },
  老钱风: (k) => {
    const q = pick(
      [
        ["#1f2b45", "#efe7d6"],
        ["#c19a6b", "#f3ecdc"],
        ["#6b2b2f", "#e9dfc9"],
        ["#3d4a35", "#efe6d3"],
      ],
      k,
    );
    return {
      bg: pick(["#e6dccb", "#d9cdb8", "#cfd2c8", "#e9e2d5"], k),
      over:
        k % 2
          ? { k: "blazer", c: q[0], L: 290, x: "#c9a45a", db: 1, inn: "#f4efe4" }
          : { k: "knit", c: q[k % 4 ? 1 : 0], f: F.cable(q[k % 4 ? 1 : 0]), L: 280, w: 120, roll: k % 4 === 0 },
      bottom:
        k % 3 === 2
          ? { k: "skirt", c: "#8a8378", f: F.tweed("#8a8378"), L: 270, W: 122, pl: 5 }
          : { k: "pants", c: pick(["#efe7d6", "#8b7355", "#d9ccb2"], k), crease: 1, belt: "#5a3420", op: 54 },
      shoes: { k: k % 3 ? "loafer" : "chelsea", c: pick(["#5a3018", "#3a2216"], k), bk: "#c9a45a" },
      bag: { k: k % 2 ? "shoulder" : "case", c: pick(["#7a4726", "#4a2c1a", "#23314d"], k) },
      ex: k % 2 ? extra.pearls("#f5efe2") : extra.scarf("#c19a6b", F.plaid("#c9a87a", "#f1e6cf", "#8a2b2b")),
    };
  },
  街头: (k) => {
    const c = pick(["#1a1a1a", "#d63a2b", "#e9e4d8", "#2f4fa8", "#58624a"], k),
      p = pick(["#f4f0e4", "#101010", "#d63a2b", "#f3d33b"], k + 1);
    return {
      bg: pick(["#b8b6b1", "#9ea3a5", "#d6cfc2", "#8c8f8d"], k),
      over:
        k % 2
          ? { k: "hood", c, L: 300, w: 134, a: 0.26, print: star(p, 150, 1.25) }
          : { k: "tee", c, L: 320, w: 138, s: 0.52, cw: 44, print: Q(-52, 100, 104, 104, p, 4) + star(c, 152, 1.15) },
      bottom: {
        k: "pants",
        c: pick(["#35506f", "#1d1d1f", "#6d6a54", "#8da3b8"], k),
        f: k % 3 === 1 ? null : F.denim(pick(["#35506f", "#4a4a4d", "#6d6a54", "#8da3b8"], k)),
        op: 82,
        kn: 78,
        st: k % 3 === 1 ? 0 : "#d79a4a",
        rip: k % 4 === 3,
        cargo: k % 3 === 1,
        L: 420,
      },
      shoes: {
        k: k % 3 ? "chunky" : "sneaker",
        c: pick(["#f0ede6", "#c93527", "#1b1b1b"], k),
        sw: pick(["#1b1b1b", "#f4f1ea", "#2f4fa8"], k),
      },
      bag: { k: k % 2 ? "cross" : "back", c: pick(["#1b1b1b", "#c8482f", "#3c4a3c"], k), gloss: 0.15 },
      ex: k % 2 ? extra.cap(pick(["#111111", "#2f4fa8", "#e8e2d4"], k)) : extra.chain("#c9ccd0"),
    };
  },
  日系城市: (k) => {
    const c = pick(["#dfe3e2", "#cdbfa5", "#34465a", "#6f7a63"], k);
    return {
      bg: pick(["#e8e4da", "#d5dad6", "#ddd2c0", "#c9d2d6"], k),
      over:
        k % 3 === 0
          ? { k: "coat", c: pick(["#b9a88a", "#39485a"], k), L: 380, w: 128, fl: 10, inn: "#f7f4ec" }
          : k % 3 === 1
            ? { k: "shirt", c, f: F.stripe("#f4f2ec", "#7f99b3", 13), L: 330, w: 134, pk: 1 }
            : { k: "cardi", c, f: F.knit(c), L: 300, w: 128 },
      bottom: {
        k: "pants",
        c: pick(["#efe9dc", "#3e4c5c", "#8c8263"], k),
        op: 78,
        kn: 80,
        L: 400,
        cuff: k % 2 ? pick(["#dcd5c4", "#8ea0b2"], k) : 0,
      },
      shoes: {
        k: pick(["sneaker", "loafer", "sandal"], k),
        c: pick(["#efece4", "#3a2a1e", "#4a3a2c"], k),
        sole: k % 3 === 0 ? "#f7f5ef" : undefined,
      },
      bag: { k: k % 2 ? "tote" : "cross", c: pick(["#efe9db", "#59664e", "#d9c39a"], k), gloss: 0 },
      ex: pick([extra.beret("#5a2f2a"), extra.glasses("#6b4a2c", "#e9e2d2"), extra.cap("#39485a")], k),
    };
  },
  机能风: (k) => {
    const c = pick(["#15171a", "#2a2f33", "#3d4540", "#1d1f2a"], k),
      z = pick(["#ff5a1f", "#c8ff3c", "#d9dde0", "#35c4ff"], k);
    return {
      bg: pick(["#7d8388", "#a7acb0", "#3a3e42", "#8a8f8c"], k),
      over: {
        k: k % 3 === 2 ? "puffer" : "shell",
        c,
        f: k % 3 === 2 ? F.quilt(c) : F.rip(c),
        L: 320,
        w: 126,
        zip: z,
        gloss: 0.35,
      },
      bottom: {
        k: "pants",
        c: dk(c, 0.1),
        f: F.rip(dk(c, 0.1)),
        op: 46,
        kn: 70,
        cargo: 1,
        strap: k % 2 ? z : "#0b0c0d",
        L: 410,
        cuff: F.rib("#0f1012"),
      },
      shoes: {
        k: k % 2 ? "chunky" : "boot",
        c: "#17191b",
        sole: k % 2 ? pick(["#e9ecee", z], k >> 1) : "#0c0d0e",
        sw: z,
        lace: "#5b6166",
      },
      bag: { k: k % 2 ? "cross" : "back", c: "#1a1c1f", x: z, zip: z, gloss: 0.3 },
      ex: k % 2 ? extra.gloves("#17191b") : extra.glasses("#0c0d0e", z),
    };
  },
  山系户外: (k) => {
    const q = pick(
      [
        ["#d9772b", "#4f5a3c"],
        ["#3f6f6a", "#c8b48a"],
        ["#c9a23a", "#3a4657"],
        ["#7a4a35", "#8c9a86"],
      ],
      k,
    );
    return {
      bg: pick(["#cfc6b2", "#b7bfae", "#d8cdb9", "#a9b3ae"], k),
      over:
        k % 2
          ? { k: "shell", c: q[0], L: 310, w: 126, yoke: q[1], zip: "#1d1d1b", gloss: 0.2 }
          : k % 4
            ? { k: "knit", c: q[1], f: F.knit(q[1]), L: 300, w: 128, a: 0.24, roll: 1 }
            : { k: "puffer", c: q[0], f: F.quilt(q[0]), L: 290, w: 132, zip: "#1d1d1b", gloss: 0.25 },
      bottom:
        k % 3 === 1
          ? { k: "shorts", c: pick(["#6b6a4e", "#4a4f45"], k), L: 220, h: 100, draw: 1 }
          : { k: "pants", c: pick(["#6f6547", "#4a4f45", "#2f3436"], k), op: 60, cargo: 1, L: 410 },
      shoes: {
        k: "hike",
        c: pick(["#8a5a34", "#6b6a5a", "#3b3f3c"], k),
        sole: "#2b2a27",
        lace: pick(["#d9772b", "#e8d9a8"], k),
      },
      bag: { k: "back", c: pick(["#3f4c3a", "#c96a2a", "#2f4657"], k), f2: q[1], gloss: 0.1 },
      ex: k % 2 ? extra.beanie(pick(["#c9772b", "#31503f"], k)) : extra.cap(q[1]),
    };
  },
  七十年代: (k) => {
    const q = pick(
      [
        ["#a5562a", "#e0b152"],
        ["#7a3b1f", "#d9c28f"],
        ["#5d6b3a", "#d98a3a"],
        ["#8c2f2b", "#e6c98a"],
      ],
      k,
    );
    return {
      bg: pick(["#e2c48f", "#d9a86a", "#cbb58a", "#e8d3a8"], k),
      over:
        k % 2
          ? {
              k: "shirt",
              c: q[1],
              f: k % 4 === 1 ? F.paisley(q[1], q[0], "#f4e4bd") : F.stripe(q[1], q[0], 30),
              L: 300,
              w: 114,
              nk: 46,
              bt: "#5a3018",
            }
          : { k: "leather", c: q[0], L: 270, w: 114, gloss: 0.25 },
      bottom:
        k % 3 === 2
          ? { k: "skirt", c: "#8a5a34", f: F.cord("#8a5a34"), L: 230, W: 112, w: 72 }
          : {
              k: "pants",
              c: pick(["#3f5f80", "#8a5a34", "#6b3a22"], k),
              f: k % 3 ? F.cord(pick(["#3f5f80", "#8a5a34", "#6b3a22"], k)) : F.denim("#3f5f80"),
              op: 92,
              kn: 48,
              sp: 22,
              st: "#e0a050",
              L: 430,
              belt: "#5a3018",
            },
      shoes: {
        k: pick(["platform", "cowboy", "loafer"], k),
        c: pick(["#7a3b1f", "#a5662f", "#4a2a1a"], k),
        sole: "#c79a5c",
      },
      bag: { k: k % 2 ? "bucket" : "cross", c: pick(["#8a4a22", "#b9793a"], k) },
      ex: k % 2 ? extra.glasses("#6b3a1c", "#c9782f") : extra.hat("#9a6a3c"),
    };
  },
  千禧辣妹: (k) => {
    const q = pick(
      [
        ["#ff7fbf", "#b8e0ff"],
        ["#c9b6ff", "#f4f4f6"],
        ["#9be8d8", "#ff9fd0"],
        ["#e23a7c", "#d9dde3"],
      ],
      k,
    );
    return {
      bg: pick(["#ffd9ec", "#dfe9ff", "#e6dcff", "#d8f3ee"], k),
      over:
        k % 2
          ? {
              k: "cami",
              c: q[0],
              f: k % 4 === 1 ? F.sequin(q[0]) : null,
              L: 200,
              w: 104,
              s: 0,
              gloss: 0.4,
              print: k % 4 === 3 ? star("#ffffff", 120, 0.9) : "",
            }
          : { k: "track", c: q[0], L: 230, w: 108, stripe: "#ffffff", rc: lt(q[0], 0.3), gloss: 0.3 },
      bottom:
        k % 3
          ? {
              k: "skirt",
              c: pick(["#7fa3c9", "#f4f4f6", "#ff9fd0"], k),
              f: k % 3 === 1 ? F.denim("#7fa3c9") : null,
              jean: k % 3 === 1,
              L: 170,
              W: 104,
              w: 76,
              pl: k % 3 === 2 ? 9 : 0,
              belt: "#e8e9ee",
              bk: "#b9bdc6",
            }
          : {
              k: "pants",
              c: "#86a9cf",
              f: F.denim("#86a9cf"),
              op: 84,
              kn: 54,
              st: "#e9b872",
              belt: q[0],
              bk: "#d5d8de",
              L: 420,
            },
      shoes: {
        k: k % 2 ? "platform" : "chunky",
        c: pick(["#f7f7fa", "#ff9fd0", "#c9ccd6"], k),
        sole: "#ffffff",
        sw: q[0],
        gloss: 0.5,
      },
      bag: { k: "shoulder", c: pick(["#d5d8de", "#ff7fbf", "#ffffff", "#b8a2ff"], k), x: "#f4f4f6", gloss: 0.7 },
      ex: k % 2 ? extra.glasses("#ff7fbf", "#7a5cff") : extra.clips(q[0], "#ffffff"),
    };
  },
  法式慵懒: (k) => ({
    bg: pick(["#efe7dc", "#dfe0dc", "#ead9cf", "#d6d9dd"], k),
    over: pick(
      [
        { k: "knit", c: "#f3efe4", f: F.stripe("#f3efe4", "#26324a", 26), L: 280, w: 116 },
        { k: "trench", c: "#c8ab7e", L: 440, w: 120, fl: 14, db: 1, inn: "#f7f4ec" },
        { k: "shirt", c: "#f8f6f0", L: 320, w: 122, bt: "#d8d4c8" },
        { k: "cardi", c: "#b03a34", f: F.knit("#b03a34"), L: 250, w: 106, x: "#c9a45a" },
      ],
      k,
    ),
    bottom: pick(
      [
        { k: "pants", c: "#4f6f93", f: F.denim("#4f6f93"), op: 50, st: "#d79a4a", L: 420 },
        { k: "skirt", c: "#1f1f22", gloss: 0.55, L: 340, W: 122, w: 70 },
        { k: "pants", c: "#1f2a3d", op: 66, crease: 1, L: 410 },
      ],
      k + (k >> 2),
    ),
    shoes: { k: pick(["mary", "loafer", "heel"], k + (k >> 2)), c: pick(["#141414", "#8c2a26", "#5a3018"], k) },
    bag: {
      k: pick(["bucket", "tote", "shoulder"], k),
      c: pick(["#c79a5c", "#6b2a24", "#1b1b1d"], k),
      f: k % 3 === 0 ? F.check("#d0aa70", "#a67c44") : undefined,
    },
    ex: pick(
      [
        extra.beret("#1d1d20"),
        extra.scarf("#a8322c", F.dots("#a8322c", "#f5efe2")),
        extra.glasses("#3a2417", "#1a1a1a"),
      ],
      k + (k >> 2),
    ),
  }),
  暗黑先锋: (k) => {
    const c = pick(["#121213", "#1d1c1f", "#26231f", "#161a1c"], k);
    return {
      bg: pick(["#55534f", "#8d8a84", "#38373a", "#b3afa8"], k),
      over: pick(
        [
          { k: "leather", c, L: 270, w: 112, gloss: 0.65 },
          { k: "coat", c, L: 470, w: 118, fl: 34, x: "#4a4a4d" },
          { k: "knit", c, f: F.knit(c), L: 370, w: 130, a: 0.1, cw: 28, roll: 1 },
          { k: "corset", c, L: 220, s: 0, lace: 1, x: "#8c8c90", gloss: 0.5 },
        ],
        k,
      ),
      bottom:
        k % 2
          ? { k: "skirt", c: "#0f0f10", L: 360, W: 158, w: 72, gloss: 0.3, pl: 4, tier: k % 4 === 3 }
          : {
              k: "pants",
              c: "#111112",
              op: pick([40, 100], k >> 1),
              kn: pick([50, 96], k >> 1),
              strap: k % 4 === 0 ? "#2f2f32" : 0,
              gloss: k % 4 === 0 ? 0.5 : 0.1,
              L: 420,
            },
      shoes: { k: k % 2 ? "platform" : "boot", c: "#0e0e0f", sole: "#070708", lace: "#6b6b70", gloss: 0.5 },
      bag: { k: pick(["shoulder", "bucket", "cross"], k), c: "#141415", x: "#b9bbbf", gloss: 0.6 },
      ex: k % 2 ? extra.chain("#a9acb2") : extra.gloves("#101011"),
    };
  },
  波西米亚: (k) => {
    const q = pick(
      [
        ["#b5482e", "#f0d9a8", "#2f6f6a"],
        ["#e9dcc3", "#a5562a", "#5d7a4a"],
        ["#2f5d73", "#f0c987", "#c8553d"],
        ["#7a3a52", "#f1dcc0", "#d9a441"],
      ],
      k,
    );
    return {
      bg: pick(["#e7d3b1", "#d8c2a0", "#cdd2bd", "#e8c9ac"], k),
      ...(k % 3 === 0
        ? {
            dress: {
              k: "full",
              c: q[0],
              f: k % 2 ? F.paisley(q[0], q[1], q[2]) : F.floral(q[0], q[1], q[2]),
              s: 1,
              W: 170,
              L: 580,
              tier: 1,
              v: 1,
              belt: "#7a4a26",
            },
          }
        : {
            over:
              k % 3 === 1
                ? {
                    k: "shirt",
                    c: "#f4ecdb",
                    f: F.lace("#f4ecdb", "#fffaf0"),
                    L: 260,
                    w: 118,
                    a: 0.34,
                    cw: 40,
                    bow: q[0],
                    bt: q[1],
                  }
                : { k: "vest", c: "#8a5a34", L: 260, s: 0, x: "#c9a45a", inn: "#f4ecdb" },
            bottom: {
              k: "skirt",
              c: q[0],
              f: k % 2 ? F.floral(q[0], q[1], q[2]) : F.paisley(q[0], q[1], q[2]),
              L: 380,
              W: 168,
              w: 70,
              tier: 1,
              trim: q[1],
            },
          }),
      shoes: { k: k % 2 ? "cowboy" : "sandal", c: pick(["#9a5f34", "#6b3a22"], k), sole: "#c79a5c" },
      bag: { k: "bucket", c: pick(["#a5682f", "#d9c39a", "#7a3a22"], k), hd: "#5a3420", gloss: 0.1 },
      ex: k % 2 ? extra.hat("#c9a878") : extra.tassel(q[2]),
    };
  },
  学院: (k) => {
    const q = pick(
      [
        ["#1f2f52", "#8c2532"],
        ["#2f4a3a", "#c9a23a"],
        ["#6b2430", "#1f2f52"],
        ["#4a4f57", "#b5862f"],
      ],
      k,
    );
    return {
      bg: pick(["#ddd3bf", "#c6ccd3", "#e6ddca", "#cdc3b0"], k),
      over:
        k % 2
          ? { k: "blazer", c: q[0], L: 280, inn: "#f6f3ea", x: "#c9a45a", w: 114 }
          : k % 4
            ? { k: "knit", c: q[0], f: F.argyle(q[0], lt(q[0], 0.16), "#f1e6cf"), L: 270, w: 116 }
            : {
                k: "cardi",
                c: "#efe7d4",
                f: F.knit("#efe7d4"),
                L: 270,
                w: 118,
                x: "#5a3420",
                print: `<text x="58" y="150" font-family="Oswald" font-weight="700" font-size="62" fill="${q[1]}" text-anchor="middle">A</text>`,
              },
      bottom:
        k % 3 === 0
          ? { k: "pants", c: "#b7a27a", crease: 1, belt: "#5a3018", op: 54 }
          : { k: "skirt", c: q[1], f: F.plaid(q[1], q[0], "#f0dba6"), L: 200, W: 128, w: 72, pl: 11 },
      shoes: { k: k % 2 ? "loafer" : "oxford", c: pick(["#4a1f1a", "#1d1a18"], k), x: "#e9dcc3" },
      bag: { k: "case", c: pick(["#7a4726", "#3a2a1e", "#6b2430"], k) },
      ex: pick(
        [extra.scarf(q[0], F.stripe(q[0], q[1], 44)), extra.glasses("#4a2c1a", "#efe8da"), extra.beret(q[1])],
        k,
      ),
    };
  },
  新中式: (k) => {
    const q = pick(
        [
          ["#e9e4d6", "#3a4a45"],
          ["#2f4a45", "#d9c08a"],
          ["#7a2a2c", "#e6c98a"],
          ["#1f2a3a", "#c9b27a"],
          ["#a9b8ac", "#5a4a3a"],
        ],
        k,
      ),
      b = pick(["#e6dfd0", "#cfd3c8", "#dcccb4", "#d2d6d6"], k);
    return {
      bg: b,
      ...(k % 4 === 0
        ? {
            dress: {
              k: "qipao",
              c: q[0],
              f: k % 8 ? F.floral(q[0], q[1], lt(q[1], 0.3)) : F.cloud(q[0], mix(q[0], q[1], 0.4)),
              x: q[1],
              L: 560,
              gloss: 0.4,
            },
          }
        : {
            over: {
              k: "tang",
              c: q[0],
              f: k % 2 ? F.cloud(q[0], mix(q[0], q[1], 0.35)) : null,
              x: q[1],
              L: k % 3 === 2 ? 400 : 290,
              w: 122,
              a: 0.3,
              cw: 36,
              gloss: 0.25,
            },
            bottom:
              k % 2
                ? { k: "skirt", c: q[1], f: null, L: 370, W: 150, w: 70, pl: 9, trim: q[0], gloss: 0.2 }
                : { k: "pants", c: q[1], op: 94, kn: 90, L: 410, gloss: 0.1 },
          }),
      shoes: { k: k % 2 ? "mary" : "loafer", c: pick(["#2a2522", q[1]], k >> 1), sole: "#efe7d6", bk: q[1] },
      bag: {
        k: k % 2 ? "bucket" : "tote",
        c: pick(["#b79a68", q[0], "#3a4a45"], k),
        f: k % 3 === 0 ? F.cord("#b79a68") : undefined,
        gloss: 0.1,
      },
      ex: extra.tassel(pick(["#3f7a63", "#8c2f2b", "#c9a45a"], k)),
    };
  },
  运动休闲: (k) => {
    const q = pick(
      [
        ["#e8e9eb", "#2a5bd7"],
        ["#1d1f23", "#f4f5f6"],
        ["#9db4c9", "#1f2a3a"],
        ["#e5562f", "#f4f1ea"],
        ["#8fae9a", "#22302a"],
      ],
      k,
    );
    return {
      bg: pick(["#dfe3e6", "#c9d0d4", "#e9e4dc", "#b9c4c2"], k),
      over:
        k % 3
          ? { k: k % 3 === 1 ? "track" : "hood", c: q[0], L: 290, w: 122, stripe: k % 3 === 1 ? q[1] : 0, rc: q[0] }
          : { k: "tank", c: q[0], L: 250, w: 112, s: 0, rc: q[1] },
      bottom:
        k % 2
          ? { k: "shorts", c: q[1], L: 190, h: 100, draw: 1, stripe: q[0] }
          : { k: "pants", c: q[1], op: 44, kn: 58, L: 400, cuff: F.rib(q[1]), stripe: k % 4 ? q[0] : 0, draw: 1 },
      shoes: { k: k % 2 ? "sneaker" : "chunky", c: pick(["#f4f5f6", q[0], "#d5dadf"], k), sole: "#ffffff", sw: q[1] },
      bag: { k: k % 2 ? "back" : "tote", c: pick([q[1], "#2b2f36"], k), gloss: 0.1 },
      ex: k % 2 ? extra.cap(q[1]) : extra.watch("#22252a", q[0]),
    };
  },
  多巴胺: (k) => {
    const q = pick(
      [
        ["#ff5a3c", "#ffd23f", "#2ec4b6", "#ff8fc7"],
        ["#3f5bff", "#ff9f1c", "#b8f04a", "#ff5a8a"],
        ["#00b86b", "#ff6fb5", "#ffe14a", "#5a4bff"],
        ["#ff4d9a", "#4cc9f0", "#ffbe0b", "#8338ec"],
      ],
      k,
    );
    return {
      bg: pick([q[3], q[1], q[2]], k),
      ...(k % 5 === 4
        ? {
            dress: {
              k: "full",
              c: q[0],
              f: F.dots(q[0], "#ffffff"),
              s: 0.4,
              W: 160,
              L: 500,
              belt: q[1],
              bk: "#ffffff",
            },
          }
        : {
            over: pick(
              [
                { k: "knit", c: q[0], f: F.stripe(q[0], q[1], 40), L: 260, w: 122, rc: q[2] },
                { k: "blazer", c: q[2], L: 290, w: 122, inn: "#ffffff", x: q[1] },
                {
                  k: "tee",
                  c: "#ffffff",
                  L: 280,
                  w: 122,
                  s: 0.4,
                  cw: 38,
                  rc: q[0],
                  print:
                    O(0, 156, 46, q[1]) +
                    O(-16, 146, 6, "#222222") +
                    O(16, 146, 6, "#222222") +
                    L("M-20 166Q0 188 20 166", "#222222", 5, 1),
                },
                { k: "cardi", c: q[1], f: F.check2(q[1], q[0]), L: 260, w: 118, x: "#ffffff" },
              ],
              k,
            ),
            bottom:
              k % 2
                ? { k: "pants", c: q[1] === q[0] ? q[3] : q[0], op: 88, kn: 84, L: 410 }
                : { k: "skirt", c: q[2], L: 220, W: 126, w: 72, pl: 7 },
          }),
      shoes: {
        k: pick(["chunky", "mary", "sneaker"], k),
        c: pick([q[1], q[0], q[2]], k + 1),
        sole: "#ffffff",
        sw: q[0],
        gloss: 0.3,
      },
      bag: { k: pick(["shoulder", "tote", "bucket"], k), c: pick([q[0], q[2], q[1]], k + 1), x: "#ffffff", gloss: 0.3 },
      ex: k % 2 ? extra.glasses(q[0], q[1]) : extra.clips(q[0], q[1]),
    };
  },
};
const NS = Object.keys(S),
  M = 16;
function draw(st, k) {
  N = 0;
  defs = [];
  cc = 0;
  const o = S[st](k + NS.indexOf(st) * 60),
    r = R(k * 71 + NS.indexOf(st) * 13 + 9),
    j = (a) => (r() - 0.5) * a,
    g = (x, y, s, rot, b) =>
      `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})" filter="url(#drop)">${b}</g>`,
    flip = k % 2 ? -1 : 1,
    X = (v) => 450 + (v - 450) * flip,
    side = (x, w) => (flip > 0 ? x : 900 - x - w);
  let b = "";
  if (o.dress) b += g(X(360), 190, 1.32, j(5), dress(o.dress));
  else {
    const long = (o.over.L || 300) > 360;
    b +=
      g(X(560), long ? 420 : 470, 1.16, flip * (5 + j(4)), bottom(o.bottom)) +
      g(X(330), long ? 120 : 130, long ? 1.24 : 1.3, -flip * (4 + j(4)), top(o.over));
  }
  b +=
    g(side(o.dress ? 610 : 100, 230), o.dress ? 850 : 850, 1.45, j(8), shoes(o.shoes)) +
    g(side(o.dress ? 620 : 655, 190), o.dress ? 470 : 385, 1.42, flip * 6 + j(8), bag(o.bag)) +
    g(side(o.dress ? 650 : 690, 150), o.dress ? 150 : 84, 1.12, j(12), o.ex);
  const dark = lum(o.bg) < 110;
  return `<svg width="900" height="1125" viewBox="0 0 900 1125" style="display:block"><defs>${[1, 2, 3].map((i) => `<linearGradient id="f${i}" x2="1" y2="${[0.08, 0.2, -0.1][i - 1]}">${[0, 0.14, 0.27, 0.4, 0.55, 0.68, 0.82, 1].map((s, q) => `<stop offset="${s}" stop-color="${(q + i) % 2 ? "#000" : "#fff"}" stop-opacity="${[0.13, 0.05, 0.1, 0.04, 0.12, 0.06, 0.1, 0.15][(q * i) % 8]}"/>`).join("")}</linearGradient>`).join("")}<linearGradient id="g1" x2="1" y2=".4"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff" stop-opacity=".55"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".66" stop-color="#fff" stop-opacity="0"/><stop offset=".76" stop-color="#fff" stop-opacity=".4"/><stop offset=".86" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="g2" x2=".6" y2="1"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".35"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="soft"><feGaussianBlur stdDeviation="7"/></filter><filter id="drop" x="-30%" y="-30%" width="170%" height="170%"><feDropShadow dx="5" dy="9" stdDeviation="8" flood-color="#000" flood-opacity="${dark ? 0.55 : 0.3}"/></filter><filter id="grain"><feTurbulence baseFrequency=".8" numOctaves="2" seed="${k}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 -.2"/></filter><radialGradient id="light" cx=".28" cy=".18" r="1.05"><stop stop-color="#fff" stop-opacity="${dark ? 0.16 : 0.34}"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient>${defs.join("")}</defs><rect width="900" height="1125" fill="${o.bg}"/><rect width="900" height="1125" fill="url(#light)"/>${b}<rect width="900" height="1125" filter="url(#grain)" opacity=".16"/></svg>`;
}
module.exports = { S, NS, M, draw };
