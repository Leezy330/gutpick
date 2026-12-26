// Original packaging: 9 styles x 24 fictional products, drawn entirely by code
const TH = [
  ["Fennel", "茴香", "hand balm", "tube"],
  ["Moor", "荒原", "loose tea", "tin"],
  ["Ode", "颂", "coffee beans", "pouch"],
  ["Lull", "眠", "sleep oil", "dropper"],
  ["Pith", "果络", "marmalade", "jar"],
  ["Nave", "中殿", "candle", "tumbler"],
  ["Brine", "海盐", "sea salt", "box"],
  ["Koto", "琴", "sake", "bottle"],
  ["Tuft", "绒", "wool soap", "bar"],
  ["Vesper", "晚祷", "perfume", "flask"],
  ["Husk", "壳", "oat milk", "carton"],
  ["Mote", "微尘", "face powder", "tin"],
  ["Ember", "余烬", "hot sauce", "bottle"],
  ["Glint", "微光", "bath salts", "jar"],
  ["Rook", "白嘴鸦", "dark chocolate", "bar"],
  ["Sill", "窗台", "plant food", "dropper"],
  ["Dune", "沙丘", "body wash", "bottle"],
  ["Pome", "仁果", "cider", "can"],
  ["Loam", "壤", "seeds", "pouch"],
  ["Quill", "羽", "ink", "flask"],
  ["Tarn", "山湖", "mineral water", "bottle"],
  ["Clove", "丁香", "spice mix", "tin"],
  ["Yuzu", "柚子", "sparkling tea", "can"],
  ["Moss", "苔", "incense", "box"],
];
const R = (s) => () => (
  (s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0),
  ((s ^ (s >>> 14)) >>> 0) / 4294967296
);
const t = (x, y, s, f, c, z, e = "") =>
    `<text x="${x}" y="${y}" font-family="${f}" font-size="${z}" fill="${c}" text-anchor="middle" ${e}>${s}</text>`,
  B = (x, y, w, h, c, e = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${e}/>`,
  C = (x, y, r, c, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`;
// Each container: outline of the body, the area a label may use (x, y, w, h), whether it is round, and its closure
const S = {
  tube: {
    d: "M390 200H610L588 720H412Z",
    l: [412, 230, 176, 440],
    round: 1,
    top: (c) => B(430, 720, 140, 92, c, 'rx="8"'),
  },
  tin: {
    d: "M300 330Q500 300 700 330V740Q500 775 300 740Z",
    l: [300, 350, 400, 370],
    round: 1,
    top: (c) => `<path d="M292 338V296Q500 262 708 296V338Q500 306 292 338Z" fill="${c}"/>`,
  },
  pouch: {
    d: "M310 230Q500 244 690 230L712 790Q500 812 288 790Z",
    l: [306, 270, 388, 480],
    round: 0.5,
    top: (c) => `<path d="M310 230Q500 244 690 230L692 268Q500 282 308 268Z" fill="${c}"/>`,
  },
  dropper: {
    d: "M400 420Q400 390 440 386H560Q600 390 600 420V780Q600 800 580 800H420Q400 800 400 780Z",
    l: [400, 450, 200, 310],
    round: 1,
    top: (c) =>
      B(452, 300, 96, 88, c, 'rx="6"') +
      `<path d="M470 300Q462 200 500 196Q538 200 530 300Z" fill="${c}" opacity=".92"/>`,
  },
  jar: {
    d: "M310 400Q310 366 350 360H650Q690 366 690 400V730Q690 780 640 780H360Q310 780 310 730Z",
    l: [310, 410, 380, 310],
    round: 1,
    top: (c) => B(330, 284, 340, 80, c, 'rx="10"'),
  },
  tumbler: {
    d: "M320 360H680V740Q680 780 640 780H360Q320 780 320 740Z",
    l: [320, 390, 360, 350],
    round: 1,
    top: (c) => `<ellipse cx="500" cy="360" rx="180" ry="20" fill="${c}"/>`,
  },
  box: { d: "M330 230H670V800H330Z", l: [330, 230, 340, 570], round: 0, top: () => "" },
  bottle: {
    d: "M455 330Q455 360 420 392Q392 420 392 470V790Q392 810 412 810H588Q608 810 608 790V470Q608 420 580 392Q545 360 545 330V200H455Z",
    l: [392, 480, 216, 280],
    round: 1,
    top: (c) => B(448, 160, 104, 78, c, 'rx="5"'),
  },
  bar: { d: "M230 400H770V680H230Z", l: [230, 400, 540, 280], round: 0, top: () => "" },
  flask: {
    d: "M350 420Q350 390 380 390H620Q650 390 650 420V740Q650 770 620 770H380Q350 770 350 740Z",
    l: [380, 430, 240, 300],
    round: 0,
    top: (c) => B(440, 262, 120, 112, c, 'rx="6"') + B(464, 370, 72, 24, c, 'opacity=".7"'),
  },
  carton: {
    d: "M350 320L380 230H620L650 320V810H350Z",
    l: [350, 330, 300, 460],
    round: 0,
    top: (c) => B(376, 196, 248, 40, c),
  },
  can: {
    d: "M392 260Q392 236 412 228H588Q608 236 608 260V760Q608 784 588 792H412Q392 784 392 760Z",
    l: [392, 270, 216, 480],
    round: 1,
    top: () =>
      `<ellipse cx="500" cy="230" rx="88" ry="11" fill="#c9cbcd"/><ellipse cx="500" cy="230" rx="70" ry="7" fill="#a5a8ab"/>`,
  },
};
const fitz = (s, w, z, k = 0.62) => Math.min(z, w / (s.length * k));
// style: (theme, random, label box) → { wall, floor, body, cap, art, gloss }
const P = {
  药剂极简: (k, r, [x, y, w, h], [n, , d]) => {
    const amber = k % 3 === 1,
      c = 500;
    return {
      wall: ["#e9e7e2", "#dfe2df", "#ece9e4"][k % 3],
      floor: ["#dcd9d2", "#d2d6d2", "#dfdbd4"][k % 3],
      body: amber ? "#5b2f12" : "#f4f3ef",
      cap: amber ? "#1d1c1b" : "#2a2a29",
      art:
        B(x, y + h * 0.12, w, h * 0.72, "#fbfaf6") +
        t(c, y + h * 0.3, n, "Inter", "#1a1a1a", fitz(n, w * 0.7, 34), 'font-weight="600"') +
        B(x + w * 0.16, y + h * 0.36, w * 0.68, 1.5, "#1a1a1a") +
        t(c, y + h * 0.44, d, "Inter", "#1a1a1a", fitz(d, w * 0.7, 17, 0.52)) +
        Array.from({ length: 5 }, (_, i) =>
          B(x + w * 0.16, y + h * (0.54 + i * 0.035), w * (0.68 - ((i * 37) % 11) * 0.025), 2.4, "#9a9a96"),
        ).join("") +
        t(c, y + h * 0.79, "No. " + (k + 11), "Inter", "#1a1a1a", 13),
      gloss: amber ? 0.4 : 0.22,
    };
  },
  复古插画: (k, r, [x, y, w, h], [n, , d]) => {
    const q = [
        ["#1f4037", "#f3e4c1", "#c8553d"],
        ["#7a1f2b", "#f5e6c8", "#d9a441"],
        ["#1d3557", "#f1e3c6", "#e07a3f"],
        ["#d9a441", "#3a2418", "#8c2f1b"],
      ][k % 4],
      c = 500,
      m = y + h * 0.52,
      s = Math.min(w, h) * 0.27,
      p = 7 + (k % 5),
      leaf = Array.from(
        { length: p },
        (_, i) =>
          `<path d="M${c} ${m}q${s * 0.3} ${-s * 0.55} 0 ${-s}q${-s * 0.3} ${s * 0.45} 0 ${s}Z" fill="${i % 2 ? q[2] : q[1]}" stroke="${q[1]}" stroke-width="2" transform="rotate(${(i * 360) / p} ${c} ${m})"/>`,
      ).join("");
    return {
      wall: ["#d9c7a3", "#c9b28a", "#b9c0a8", "#cdb79c"][k % 4],
      floor: "#a88a62",
      body: q[0],
      cap: q[2],
      art:
        B(x + w * 0.06, y + h * 0.05, w * 0.88, h * 0.9, "none", `stroke="${q[1]}" stroke-width="3"`) +
        B(x + w * 0.09, y + h * 0.07, w * 0.82, h * 0.86, "none", `stroke="${q[1]}" stroke-width="1"`) +
        leaf +
        C(c, m, s * 0.22, q[0], `stroke="${q[1]}" stroke-width="3"`) +
        t(c, y + h * 0.21, n, "Limelight", q[1], fitz(n, w * 0.7, 54)) +
        t(c, y + h * 0.86, d, "Playfair Display", q[1], fitz(d, w * 0.7, 21, 0.5), 'font-style="italic"'),
      gloss: 0.16,
    };
  },
  国潮: (k, r, [x, y, w, h], [, z]) => {
    const q = [
        ["#c8161d", "#f6d58a", "#0f3d3e"],
        ["#0f3d5c", "#f2c14e", "#d7263d"],
        ["#1b6b5a", "#f7dba7", "#d1495b"],
        ["#e8492a", "#fff1d6", "#123c69"],
      ][k % 4],
      c = 500,
      cl = [],
      u = w / 6;
    for (let j = 0; j < (h < 300 && w > h ? 2 : 5); j++)
      for (let i = -1; i < 7; i++) {
        const X = x + i * u + ((j % 2) * u) / 2,
          Y = y + h - j * u * 0.42;
        cl.push(
          [1, 0.72, 0.44]
            .map((f, m) => C(X + u / 2, Y, u * 0.5 * f, [q[1], q[0], q[2]][m], `stroke="${q[1]}" stroke-width="1.5"`))
            .join(""),
        );
      }
    const f = Math.min(w * 0.3, h * 0.2);
    return {
      wall: ["#f1d9b5", "#e9c9a4", "#efdcc0", "#f5dfc3"][k % 4],
      floor: ["#d86b4a", "#2c5d63", "#d9a066", "#24516b"][k % 4],
      body: q[0],
      cap: q[1],
      art:
        C(c, y + h * 0.4, Math.min(w * 0.36, h * 0.3), q[1]) +
        C(c, y + h * 0.4, Math.min(w * 0.33, h * 0.275), q[0]) +
        cl.reverse().join("") +
        [...z]
          .map((s, i) =>
            t(
              c,
              y + h * 0.4 + f * (0.36 + (i - (z.length - 1) / 2) * 1.02),
              s,
              "Noto Serif SC",
              q[1],
              z.length > 1 ? f * 0.95 : f * 1.5,
              'font-weight="900"',
            ),
          )
          .join(""),
      gloss: 0.14,
    };
  },
  大胆几何: (k, r, [x, y, w, h], [n]) => {
    const q = [
        ["#ff4b2b", "#1b1f8a", "#ffd23f", "#f6efe2"],
        ["#0a7e5a", "#ff9ec7", "#f6efe2", "#101010"],
        ["#2f52e0", "#f4f1de", "#f25f5c", "#ffe066"],
        ["#111111", "#f7f7f2", "#ff5714", "#6eeb83"],
      ][k % 4],
      s = w / 3,
      a = [],
      ny = Math.ceil(h / s);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < 3; i++) {
        const X = x + i * s,
          Y = y + j * s,
          u = q[1 + ((r() * 3) | 0)],
          m = (r() * 5) | 0;
        a.push(
          m === 0
            ? C(X + s / 2, Y + s / 2, s / 2, u)
            : m === 1
              ? `<path d="M${X} ${Y}A${s} ${s} 0 0 1 ${X + s} ${Y + s}H${X}Z" fill="${u}"/>`
              : m === 2
                ? `<path d="M${X} ${Y}L${X + s} ${Y + s}H${X}Z" fill="${u}"/>`
                : m === 3
                  ? `<path d="M${X} ${Y + s / 2}A${s / 2} ${s / 2} 0 0 1 ${X + s} ${Y + s / 2}Z" fill="${u}"/>`
                  : "",
        );
      }
    return {
      wall: q[(k >> 2) % 2 ? 2 : 3],
      floor: q[(k >> 2) % 2 ? 3 : 2],
      body: q[0],
      cap: q[1],
      art:
        a.join("") +
        B(x, y + h * 0.4, w, h * 0.17, q[0]) +
        t(
          500,
          y + h * 0.485 + fitz(n, w * 0.84, 74, 0.66) * 0.35,
          n,
          "Archivo Black",
          q[0] === "#111111" ? "#f7f7f2" : "#fff",
          fitz(n, w * 0.84, 74, 0.66),
        ),
      gloss: 0.08,
    };
  },
  黑金高端: (k, r, [x, y, w, h], [n, , d]) => {
    const g = "url(#gold)",
      c = 500,
      m = k % 3,
      s = Math.min(w, h) * 0.3,
      cy = y + h * 0.4;
    return {
      wall: ["#17130f", "#1d1a18", "#0f1413"][m],
      floor: "#0c0a09",
      body: ["#0f0e0d", "#13201c", "#1a0f12"][(k % 4) % 3],
      cap: g,
      art:
        (m === 0
          ? Array.from(
              { length: 24 },
              (_, i) =>
                `<path d="M${c} ${cy}L${c} ${cy - s}" stroke="${g}" stroke-width="${i % 2 ? 1 : 2.6}" transform="rotate(${i * 15} ${c} ${cy})"/>`,
            ).join("") + C(c, cy, s * 0.3, "#0f0e0d", `stroke="${g}" stroke-width="2"`)
          : m === 1
            ? [1, 0.8, 0.6, 0.4]
                .map(
                  (f) =>
                    `<path d="M${c - s * f} ${cy + s * 0.5}A${s * f} ${s * f} 0 0 1 ${c + s * f} ${cy + s * 0.5}" fill="none" stroke="${g}" stroke-width="3"/>`,
                )
                .join("")
            : [0, 1, 2]
                .map(
                  (i) =>
                    `<path d="M${c} ${cy - s + i * 16}L${c + s - i * 16} ${cy}L${c} ${cy + s - i * 16}L${c - s + i * 16} ${cy}Z" fill="none" stroke="${g}" stroke-width="${3 - i}"/>`,
                )
                .join("")) +
        t(
          c,
          y + h * 0.77,
          n.toUpperCase(),
          "Bodoni Moda",
          g,
          fitz(n, w * 0.66, 40, 0.82),
          'letter-spacing="5" font-weight="500"',
        ) +
        t(c, y + h * 0.84, d, "Cormorant Garamond", g, fitz(d, w * 0.6, 20, 0.48), 'letter-spacing="1"'),
      gloss: 0.3,
    };
  },
  自然牛皮纸: (k, r, [x, y, w, h], [n, , d]) => {
    const ink = ["#2f4a2f", "#3a2a1c", "#7a3b21", "#22323a"][k % 4],
      c = 500,
      cy = y + h * 0.5,
      L = 4 + (k % 4),
      s = Math.min(w * 0.17, h * 0.13),
      lf = Array.from({ length: L }, (_, i) =>
        [-1, 1]
          .map((e) => {
            const Y = cy + h * 0.16 - (i * h * 0.3) / L;
            return `<path d="M${c} ${Y}q${e * s * 0.5} ${-s * 0.7} ${e * s} ${-s * 0.55}q${-e * s * 0.1} ${s * 0.65} ${-e * s} ${s * 0.55}Z" fill="${(i + (e > 0)) % 2 ? ink : "none"}" stroke="${ink}" stroke-width="2.5"/>`;
          })
          .join(""),
      ).join("");
    return {
      wall: ["#e8dfd0", "#d8d9c8", "#eadccb", "#dcd6cb"][k % 4],
      floor: ["#cbb994", "#b3b698", "#cfb596", "#b9ab96"][k % 4],
      body: "url(#kraft)",
      cap: k % 2 ? "#8b6a42" : "#efe9dc",
      art:
        `<path d="M${c} ${cy + h * 0.2}V${cy - h * 0.18}" stroke="${ink}" stroke-width="3"/>` +
        lf +
        t(c, y + h * 0.2, n.toLowerCase(), "Fraunces", ink, fitz(n, w * 0.72, 58, 0.58), 'font-weight="500"') +
        t(c, y + h * 0.84, d, "Caveat Brush", ink, fitz(d, w * 0.74, 27, 0.46)),
      gloss: 0.06,
      paper: 1,
    };
  },
  糖果可爱: (k, r, [x, y, w, h], [n, , d]) => {
    const q = [
        ["#ffc2d9", "#ff6f9f", "#fff3b0", "#7bdff2"],
        ["#b8f2e6", "#ff8fab", "#fff", "#ffd166"],
        ["#cdb4ff", "#ff85c8", "#fff5cc", "#6fe0c0"],
        ["#ffe08a", "#ff7a7a", "#fff", "#7cc6fe"],
      ][k % 4],
      c = 500,
      cy = y + h * 0.45,
      s = Math.min(w * 0.34, h * 0.26),
      dots = Array.from({ length: 26 }, () =>
        C(x + r() * w, y + r() * h, 5 + r() * 13, q[2 + ((r() * 2) | 0)], 'opacity=".9"'),
      ).join(""),
      face = k % 3;
    return {
      wall: q[3],
      floor: q[2] === "#fff" ? "#fff6ea" : q[2],
      body: q[0],
      cap: q[1],
      art:
        dots +
        (face === 2
          ? `<path d="M${c} ${cy + s}C${c - s * 1.9} ${cy - s * 0.1} ${c - s * 0.75} ${cy - s * 1.25} ${c} ${cy - s * 0.35}C${c + s * 0.75} ${cy - s * 1.25} ${c + s * 1.9} ${cy - s * 0.1} ${c} ${cy + s}Z" fill="${q[1]}"/>`
          : (face
              ? [-1, 1].map((e) => C(c + e * s * 0.68, cy - s * 0.72, s * 0.36, q[1])).join("")
              : [-1, 1]
                  .map(
                    (e) =>
                      `<ellipse cx="${c + e * s * 0.4}" cy="${cy - s * 1.15}" rx="${s * 0.2}" ry="${s * 0.55}" fill="${q[1]}"/>`,
                  )
                  .join("")) + C(c, cy, s, q[1])) +
        [-1, 1]
          .map(
            (e) =>
              C(c + e * s * 0.36, cy, s * 0.09, "#3b2338") +
              C(c + e * s * 0.58, cy + s * 0.2, s * 0.12, "#fff", 'opacity=".45"'),
          )
          .join("") +
        `<path d="M${c - s * 0.14} ${cy + s * 0.16}q${s * 0.14} ${s * 0.18} ${s * 0.28} 0" fill="none" stroke="#3b2338" stroke-width="${s * 0.06}" stroke-linecap="round"/>` +
        t(
          c,
          y + h * 0.86,
          n,
          "Baloo 2",
          "#fff",
          fitz(n, w * 0.8, 64, 0.6),
          `font-weight="800" stroke="${q[1]}" stroke-width="10" paint-order="stroke" stroke-linejoin="round"`,
        ),
      gloss: 0.2,
    };
  },
  金属未来: (k, r, [x, y, w, h], [n, , d]) => {
    const q = ["#b9ff3c", "#ff5c1a", "#7fd4ff", "#e6e6ff"][k % 4],
      c = 500,
      m = k % 2;
    return {
      wall: ["#c9ced3", "#202327", "#dfe3e6", "#33383d"][k % 4],
      floor: ["#aeb4ba", "#14161a", "#c6cbcf", "#24282c"][k % 4],
      body: "url(#steel)",
      cap: "#14161a",
      art:
        (m
          ? Array.from({ length: 14 }, (_, i) =>
              B(x, y + h * 0.3 + i * h * 0.022, w, h * 0.003 + i * h * 0.0011, "#14161a"),
            ).join("")
          : C(c, y + h * 0.42, Math.min(w, h) * 0.26, "url(#holo)") +
            C(c, y + h * 0.42, Math.min(w, h) * 0.26, "none", 'stroke="#14161a" stroke-width="1.5"')) +
        B(x, y + h * 0.72, w, h * 0.012, q) +
        t(c, y + h * 0.2, n.toLowerCase(), "Unbounded", "#14161a", fitz(n, w * 0.72, 40, 0.78), 'font-weight="700"') +
        t(
          c,
          y + h * 0.8,
          d.toUpperCase(),
          "JetBrains Mono",
          "#14161a",
          fitz(d, w * 0.74, 16, 0.66),
          'letter-spacing="1"',
        ) +
        t(
          c,
          y + h * 0.87,
          `${100 + k * 25} ML / ${String(k + 1).padStart(3, "0")}`,
          "JetBrains Mono",
          "#14161a",
          Math.min(12, w * 0.055),
        ),
      gloss: 0.5,
    };
  },
  日式留白: (k, r, [x, y, w, h], [, z, d]) => {
    const c = 500,
      m = k % 4,
      q = ["#c73e3a", "#2b2b2b", "#3a5f7d", "#5b6e3f"][k % 4],
      s = Math.min(w, h) * 0.2;
    return {
      wall: ["#efece5", "#e6e3db", "#eae7df", "#e9e6de"][m],
      floor: ["#e2ddd3", "#d5d1c6", "#dbd6cb", "#d8d4c8"][m],
      body: ["#fbfaf7", "#f3efe6", "#f8f6f1", "#eeeae0"][m],
      cap: ["#d8c6a4", "#2b2b2b", "#cdb98f", "#8d7a5a"][m],
      art:
        (m === 0
          ? C(c, y + h * 0.66, s, q)
          : m === 1
            ? `<path d="M${c - s} ${y + h * 0.7}A${s} ${s} 0 1 1 ${c - s * 0.3} ${y + h * 0.7 + s * 0.92}" fill="none" stroke="${q}" stroke-width="${s * 0.2}" stroke-linecap="round"/>`
            : m === 2
              ? [0, 1, 2, 3]
                  .map(
                    (i) =>
                      `<path d="M${x} ${y + h * (0.68 + i * 0.06)}q${w * 0.25} ${-h * 0.05} ${w * 0.5} 0t${w * 0.5} 0" fill="none" stroke="${q}" stroke-width="${4 - i * 0.8}"/>`,
                  )
                  .join("")
              : `<path d="M${x + w * 0.1} ${y + h * 0.84}Q${c - s * 0.4} ${y + h * 0.52} ${c} ${y + h * 0.66}T${x + w * 0.9} ${y + h * 0.84}Z" fill="${q}" opacity=".85"/>`) +
        [...z]
          .map((u, i) =>
            t(
              c,
              y + h * 0.2 + i * Math.min(w * 0.2, 58),
              u,
              "Noto Serif SC",
              "#2b2b2b",
              Math.min(w * 0.17, 48),
              'font-weight="400"',
            ),
          )
          .join("") +
        t(c, y + h * 0.94, d, "Cormorant Garamond", "#2b2b2b", fitz(d, w * 0.5, 17, 0.48)),
      gloss: 0.08,
    };
  },
};
function draw(st, k, r) {
  const T = TH[k],
    s = S[T[3]],
    o = P[st](k, r, s.l, T),
    dark = parseInt(o.wall.slice(1, 3), 16) < 90,
    base = {
      tube: 812,
      tin: 757,
      pouch: 801,
      dropper: 800,
      jar: 780,
      tumbler: 780,
      box: 800,
      bottle: 810,
      bar: 680,
      flask: 770,
      carton: 810,
      can: 791,
    }[T[3]],
    fy = Math.min(base - 40, 690 + (k % 3) * 24);
  const bw = { bar: 540, tin: 400, pouch: 420, jar: 380, tumbler: 360, box: 340, carton: 300, flask: 300 }[T[3]] || 210;
  return `<svg width="1000" height="1000" viewBox="${T[3] === "bar" ? "160 190 680 680" : T[3] === "bottle" || T[3] === "tube" || T[3] === "can" ? "160 146 690 690" : "140 140 720 720"}" style="display:block"><defs>
<linearGradient id="gold" x2="1" y2="1"><stop stop-color="#f3dfa0"/><stop offset=".45" stop-color="#b98a3c"/><stop offset=".7" stop-color="#f0d58d"/><stop offset="1" stop-color="#9a6f2c"/></linearGradient>
<linearGradient id="steel" x2="1"><stop stop-color="#8f979d"/><stop offset=".18" stop-color="#f4f6f7"/><stop offset=".42" stop-color="#b4bbc0"/><stop offset=".66" stop-color="#eef1f2"/><stop offset="1" stop-color="#7d858b"/></linearGradient>
<linearGradient id="holo" x2="1" y2="1"><stop stop-color="#ffb3e6"/><stop offset=".3" stop-color="#b3f0ff"/><stop offset=".6" stop-color="#e4ffb3"/><stop offset="1" stop-color="#c9b3ff"/></linearGradient>
<linearGradient id="shade" x2="1"><stop stop-color="#000" stop-opacity="${s.round ? 0.42 * s.round : 0.06}"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="${s.round ? 0.05 : 0}"/><stop offset="1" stop-color="#000" stop-opacity="${s.round ? 0.5 * s.round : 0.16}"/></linearGradient>
<linearGradient id="shine" x2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${o.gloss}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="light" cx=".3" cy=".2" r="1"><stop stop-color="#fff" stop-opacity="${dark ? 0.16 : 0.5}"/><stop offset="1" stop-color="#000" stop-opacity="${dark ? 0.3 : 0.14}"/></radialGradient>
<filter id="paper"><feTurbulence baseFrequency=".7 .35" numOctaves="3" seed="${k}"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .13 0 0 0 0 .06 0 0 0 .55 -.18"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<pattern id="kraft" width="1000" height="1000" patternUnits="userSpaceOnUse"><rect width="1000" height="1000" fill="${["#c59d68", "#b98d57", "#cfa976", "#bd9562"][k % 4]}"/></pattern>
<filter id="b1"><feGaussianBlur stdDeviation="9"/></filter><filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="34"/></filter><clipPath id="body"><path d="${s.d}"/></clipPath><clipPath id="floor"><rect y="${fy}" width="1000" height="${1000 - fy}"/></clipPath></defs>
${B(0, 0, 1000, 1000, o.wall)}${B(0, fy, 1000, 1000 - fy, o.floor)}${B(0, 0, 1000, 1000, "url(#light)")}
<ellipse cx="${500 + bw * 0.55}" cy="${base - 6}" rx="${bw * 0.85}" ry="34" fill="#000" opacity="${dark ? 0.6 : 0.3}" filter="url(#b2)"/><ellipse cx="506" cy="${base - 1}" rx="${bw * 0.5}" ry="9" fill="#000" opacity="${dark ? 0.8 : 0.45}" filter="url(#b1)"/>
${s.round || !["box", "carton"].includes(T[3]) ? "" : `<path d="${T[3] === "box" ? "M670 230L712 212V782L670 800Z" : "M650 320L690 304V794L650 810Z"}" fill="${o.body}"/><path d="${T[3] === "box" ? "M670 230L712 212V782L670 800Z" : "M650 320L690 304V794L650 810Z"}" fill="#000" opacity=".28"/>`}
<path d="${s.d}" fill="${o.body}"/>${o.paper ? `<path d="${s.d}" fill="#000" filter="url(#paper)" opacity=".5"/>` : ""}<g clip-path="url(#body)">${o.art}</g>
<g>${s.top(o.cap)}</g><path d="${s.d}" fill="url(#shade)"/>${s.round ? `<g clip-path="url(#body)">${B(s.l[0] + s.l[2] * 0.14, 150, s.l[2] * 0.2, 700, "url(#shine)")}</g>` : ""}
</svg>`;
}
module.exports = { TH, R, P, draw };
