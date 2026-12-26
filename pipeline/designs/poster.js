// Original posters: 14 styles x 24 themes, drawn entirely by code
const TH = [
  ["Night Concert", "夜之音乐会", "June 14"],
  ["New Forms", "新形状", "Open daily"],
  ["Film Week", "电影周", "12 to 18"],
  ["Coffee Fair", "咖啡市集", "Hall 3"],
  ["The Sea", "海", "A reading"],
  ["City Lines", "城市线条", "Walks"],
  ["Sleep", "睡眠", "A quiet show"],
  ["Slow Trains", "慢火车", "Talks"],
  ["Glass House", "玻璃屋", "Open studio"],
  ["Salt", "盐", "New work"],
  ["Night Swim", "夜泳", "August 9"],
  ["Paper", "纸", "A fair"],
  ["Moon Garden", "月下花园", "After dark"],
  ["Echo", "回声", "Sound pieces"],
  ["Second Hand", "旧物市集", "Market"],
  ["North Wind", "北风", "Poems"],
  ["Colour", "颜色", "A lesson"],
  ["Rooftops", "屋顶", "Summer films"],
  ["Iron", "铁", "Sculpture"],
  ["Tea Hour", "茶时", "Every Sunday"],
  ["Lost Maps", "旧地图", "Archive show"],
  ["Dance", "舞", "Two nights"],
  ["Stone", "石头", "Garden walk"],
  ["Radio", "电台", "Live at nine"],
];
const R = (s) => () => (
    (s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0),
    ((s ^ (s >>> 14)) >>> 0) / 4294967296
  ),
  W = 600,
  H = 800,
  pol = (p) => p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ");
const t = (x, y, s, f, c, z, e = "") =>
    `<text x="${x}" y="${y}" font-family="${f}" font-size="${z}" fill="${c}" ${e}>${s}</text>`,
  bg = (c) => `<rect width="600" height="800" fill="${c}"/>`,
  C = (x, y, r, c, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`,
  B = (x, y, w, h, c, e = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${e}/>`;
const G = (id, a, b, k = "linear") =>
  `<${k}Gradient id="${id}" ${k === "linear" ? 'x2="0" y2="1"' : ""}><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></${k}Gradient>`;
const P = {
  瑞士国际: (k, r) => {
    const [a, b, c] = TH[k],
      q = ["#e4002b", "#0057ff", "#ffcc00", "#00a651", "#111", "#ff5c00", "#6a3df0"][k % 7];
    const m = k % 3;
    return (
      bg(k % 2 ? q : "#f4f4f0") +
      (m === 0
        ? Array.from(
            { length: 9 },
            (_, i) =>
              `<circle cx="600" cy="430" r="${60 + i * 52}" fill="none" stroke="${k % 2 ? "#f4f4f0" : q}" stroke-width="${26 - i * 2.4}"/>`,
          ).join("")
        : m === 1
          ? Array.from({ length: 12 }, (_, i) =>
              B(
                40 + i * 44,
                300 + i * 18,
                26,
                420 - i * 30,
                k % 2 ? "#f4f4f0" : q,
                `transform="rotate(${-24} 300 500)"`,
              ),
            ).join("")
          : Array.from({ length: 7 }, (_, y) =>
              Array.from({ length: 5 }, (_, x) =>
                C(90 + x * 105, 300 + y * 74, 6 + (x + y * 1.3) * 3.4, k % 2 ? "#f4f4f0" : q),
              ).join(""),
            ).join("")) +
      a
        .split(" ")
        .map((w, i) =>
          t(36, 104 + i * 78, w, "Inter Tight", k % 2 ? "#fff" : "#111", 88, 'font-weight="700" letter-spacing="-4"'),
        )
        .join("") +
      t(38, 764, c, "Inter Tight", k % 2 ? "#fff" : "#111", 21, 'font-weight="600"')
    );
  },
  包豪斯: (k, r) => {
    const q = ["#d62718", "#f2b705", "#12477d", "#151515"],
      s = [];
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 4; x++) {
        const X = x * 150,
          Y = 50 + y * 130,
          a = q[(r() * 4) | 0],
          b = q[(r() * 4) | 0],
          m = (r() * 6) | 0;
        if (r() < 0.16) continue;
        s.push(
          B(X, Y, 150, 130, m % 2 ? a : "#efe6d2"),
          m === 0
            ? C(X + 75, Y + 65, 58, a)
            : m === 1
              ? `<path d="M${X} ${Y + 130}A150 130 0 0 1 ${X + 150} ${Y}V${Y + 130}Z" fill="${b === a ? "#efe6d2" : b}"/>`
              : m === 2
                ? `<path d="M${X} ${Y}L${X + 150} ${Y + 130}H${X}Z" fill="${a}"/>`
                : m === 3
                  ? C(X + 75, Y + 65, 34, b === a ? "#efe6d2" : b)
                  : m === 4
                    ? [0, 1, 2, 3].map((i) => B(X, Y + i * 34, 150, 15, a)).join("")
                    : `<path d="M${X + 75} ${Y}L${X + 150} ${Y + 130}H${X}Z" fill="${b === a ? "#efe6d2" : b}"/>`,
        );
      }
    return (
      bg("#efe6d2") +
      s.join("") +
      t(24, 764, TH[k][0].toLowerCase(), "Jost", "#151515", 58, 'font-weight="700" letter-spacing="-1"')
    );
  },
  孟菲斯: (k, r) => {
    const [bgc, a, b, c, d] = [
        ["#ffd9e3", "#00a6a6", "#ff5a5f", "#ffd23f", "#2b2d42"],
        ["#c8f2ec", "#ff6f91", "#ffc75f", "#845ec2", "#1b1b3a"],
        ["#fff1c9", "#3a86ff", "#ff006e", "#06d6a0", "#111"],
      ][k % 3],
      s = [];
    for (let i = 0; i < 26; i++) {
      const x = r() * 600,
        y = r() * 800,
        z = 20 + r() * 70,
        q = [a, b, c, d][i % 4],
        o = (r() * 180) | 0;
      s.push(
        i % 5 === 0
          ? `<path d="M${x} ${y}q18 -30 36 0t36 0t36 0t36 0" fill="none" stroke="${q}" stroke-width="9" stroke-linecap="round" transform="rotate(${o} ${x} ${y})"/>`
          : i % 5 === 1
            ? `<path d="M${x} ${y}l${z} 0l${-z / 2} ${-z}z" fill="${q}" transform="rotate(${o} ${x} ${y})"/>`
            : i % 5 === 2
              ? `<circle cx="${x}" cy="${y}" r="${z * 0.5}" fill="none" stroke="${q}" stroke-width="12"/>`
              : i % 5 === 3
                ? Array.from({ length: 16 }, (_, j) => C(x + (j % 4) * 15, y + ((j / 4) | 0) * 15, 3.6, d)).join("")
                : B(x, y, z * 1.6, 17, q, `transform="rotate(${o} ${x} ${y})"`),
      );
    }
    return (
      bg(bgc) +
      s.join("") +
      B(60, 280, 480, 240, "#fff", `stroke="${d}" stroke-width="7"`) +
      B(80, 300, 480, 240, "none", `stroke="${b}" stroke-width="7"`) +
      TH[k][0]
        .split(" ")
        .map((w, i) => t(300, 385 + i * 84, w, "Righteous", d, 78, 'text-anchor="middle"'))
        .join("")
    );
  },
  日式极简: (k, r) => {
    const [c, s, a] = [
        ["#f3efe6", "#c5372c", "#1c1a18"],
        ["#e9ece8", "#2f4b5c", "#1a2226"],
        ["#efe9df", "#1c1a18", "#8a2a20"],
        ["#dfe5df", "#6e8b6b", "#23301f"],
      ][k % 4],
      m = [
        C(300, 330, 150, s),
        `<path d="M60 560Q300 ${200 + k * 20} 540 560" fill="none" stroke="${s}" stroke-width="3"/>` +
          C(430, 220, 34, s),
        B(292, 120, 16, 430, s) + C(300, 560, 40, s),
        Array.from(
          { length: 7 },
          (_, i) =>
            `<path d="M80 ${420 + i * 18}q110 ${-20 - i * 3} 220 0t220 0" fill="none" stroke="${s}" stroke-width="2.4"/>`,
        ).join("") + C(420, 230, 60, s),
        `<path d="M0 600L190 330L300 470L420 260L600 600Z" fill="${s}"/>`,
        C(210, 340, 110, s) + C(330, 340, 110, "none", `stroke="${s}" stroke-width="2.5"`),
        `<path d="M150 480a150 150 0 0 1 300 0z" fill="${s}"/>` + B(100, 480, 400, 3, a),
      ][(k * 5 + ((k / 7) | 0)) % 7];
    return (
      bg(c) +
      m +
      `<text x="524" y="70" writing-mode="vertical-rl" font-family="Noto Serif SC" font-weight="700" font-size="38" letter-spacing="12" fill="${a}">${TH[k][1]}</text>` +
      t(48, 748, TH[k][2], "Cormorant Garamond", a, 21)
    );
  },
  迷幻六十年代: (k, r) => {
    const q = [
      ["#ff5e00", "#ffd000", "#d6006d", "#3d0066"],
      ["#00a878", "#fef65b", "#ff4e8a", "#1b1464"],
      ["#7209b7", "#ffb703", "#fb5607", "#ff9ecb"],
    ][k % 3];
    let s = "";
    for (let i = 17; i > 0; i--) {
      const p = [];
      for (let a = 0; a < 6.284; a += 0.05) {
        const R0 = i * 34 + Math.sin(a * (5 + (k % 4)) + i * 0.55) * (12 + i * 1.6);
        p.push([300 + Math.cos(a) * R0, 380 + Math.sin(a) * R0 * 1.15]);
      }
      s += `<polygon points="${pol(p)}" fill="${q[i % 4]}"/>`;
    }
    return (
      bg(q[0]) +
      s +
      `<path id="c${k}" d="M70 700Q300 ${600 + ((k * 8) % 60)} 530 700" fill="none"/>` +
      `<text font-family="Shrikhand" font-size="${TH[k][0].length > 10 ? 58 : 70}" fill="${k % 3 === 2 ? "#fff6d8" : q[1]}" stroke="${k % 3 === 2 ? "#3a0560" : q[3]}" stroke-width="10" paint-order="stroke" text-anchor="middle"><textPath href="#c${k}" startOffset="50%">${TH[k][0]}</textPath></text>`
    );
  },
  构成主义: (k, r) => {
    const a = -20 + ((k * 11) % 44);
    return (
      bg("#ece1cb") +
      `<g transform="rotate(${a} 300 400)">` +
      B(-200, 420, 1000, 90, "#c8201c") +
      B(-200, 520, 1000, 22, "#141414") +
      `<path d="M120 420L300 60L480 420Z" fill="#141414"/>` +
      C(300, 330, 92, "#c8201c") +
      C(300, 330, 48, "#ece1cb") +
      Array.from({ length: 6 }, (_, i) =>
        B(-160 + i * 40, 560 + i * 26, 620 - i * 60, 11, i % 2 ? "#c8201c" : "#141414"),
      ).join("") +
      t(44, 490, TH[k][0].toUpperCase(), "Oswald", "#ece1cb", 76, 'font-weight="700" letter-spacing="3"') +
      "</g>" +
      t(36, 72, k % 3 ? TH[k][2] : TH[k][1], k % 3 ? "Oswald" : "Noto Sans SC", "#141414", 44, 'font-weight="900"')
    );
  },
  粗野大字: (k, r) => {
    const [c, a] = [
        ["#eaff00", "#000"],
        ["#000", "#fff"],
        ["#ff3b00", "#000"],
        ["#fff", "#0033ff"],
        ["#0033ff", "#fff"],
        ["#ffb3d9", "#000"],
        ["#00ff85", "#000"],
        ["#f2efe6", "#e4002b"],
        ["#6b1fff", "#d7ff3e"],
        ["#101010", "#ff5a1f"],
        ["#ffd84a", "#1c3fbf"],
      ][k % 11],
      w = TH[k][0].replace(" ", "").toUpperCase().split("");
    let s = "";
    const n = Math.ceil(w.length / 3);
    w.forEach((l, i) => {
      const x = i % 3,
        y = (i / 3) | 0,
        sx = 1 + r() * 0.35,
        hh = 800 / n;
      s += `<text transform="translate(${x * 200 + 4} ${(y + 1) * hh - 8}) scale(${sx} ${hh / 150})" font-family="Archivo Black" font-size="206" fill="${a}" letter-spacing="-10">${l}</text>`;
    });
    return bg(c) + `<g style="mix-blend-mode:normal">${s}</g>`;
  },
  弥散渐变: (k, r) => {
    const q = [
      ["#ff9a8b", "#ff6a88", "#8ec5fc", "#fff5e6"],
      ["#5ee7df", "#b490ca", "#fef9d7", "#7ee8fa"],
      ["#f6d365", "#fda085", "#a18cd1", "#fff"],
      ["#0f0c29", "#7f5af0", "#ff8906", "#2cb67d"],
      ["#a1c4fd", "#c2e9fb", "#fbc2eb", "#fff"],
      ["#1a2a6c", "#b21f1f", "#fdbb2d", "#ff7eb3"],
      ["#e0c3fc", "#8ec5fc", "#d4fc79", "#fff"],
    ][k % 7];
    return (
      `<defs><filter id="f${k}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="80"/></filter><filter id="n${k}"><feTurbulence baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>` +
      bg(q[3]) +
      `<g filter="url(#f${k})">` +
      [0, 1, 2, 0, 1].map((j, i) => C(r() * 600, r() * 800, 150 + r() * 130, q[j])).join("") +
      "</g>" +
      `<rect width="600" height="800" filter="url(#n${k})" opacity=".34" style="mix-blend-mode:overlay"/>` +
      t(40, 90, TH[k][0], "Instrument Serif", k % 7 === 3 || k % 7 === 5 ? "#fff" : "#1b1b1b", 64) +
      t(42, 756, TH[k][2], "Inter", k % 7 === 3 || k % 7 === 5 ? "#fff" : "#1b1b1b", 17)
    );
  },
  复古旅行: (k, r) => {
    const [s1, s2, m1, m2, m3, sun] = [
      ["#f7c873", "#f2935c", "#c8553d", "#6a2e35", "#2d1e2f", "#fff3d6"],
      ["#bfe3e0", "#7fc1c4", "#3f7d8c", "#285163", "#16303d", "#fff"],
      ["#f9dcc4", "#f8ad9d", "#b56576", "#6d597a", "#355070", "#fffbe6"],
    ][k % 3];
    let g = "";
    [m1, m2, m3].forEach((c, j) => {
      let p = `M0 800V${430 + j * 95}`;
      let y = 430 + j * 95;
      for (let x = 0; x <= 600; x += 50) {
        y = 430 + j * 95 + Math.sin(x * 0.011 * (j + 1) + k + j * 2) * (62 - j * 14) + r() * 26;
        p += `L${x} ${y}`;
      }
      g += `<path d="${p}V800Z" fill="${c}"/>`;
    });
    return (
      `<defs>${G("s" + k, s2, s1)}</defs>` +
      `<rect width="600" height="800" fill="url(#s${k})"/>` +
      C(110 + ((k * 97) % 380), 250 + ((k * 31) % 90), 74, sun) +
      g +
      `<rect x="18" y="18" width="564" height="764" fill="none" stroke="#fff8e7" stroke-width="15"/>` +
      t(300, 118, TH[k][0].toUpperCase(), "Limelight", "#fff8e7", 56, 'text-anchor="middle"') +
      t(300, 738, TH[k][2], "Limelight", "#fff8e7", 25, 'text-anchor="middle"')
    );
  },
  新国潮: (k, r) => {
    const [c, a, b] = [
      ["#c21f1f", "#f6c945", "#0f6b5c"],
      ["#12355b", "#f4b942", "#e4572e"],
      ["#0f6b5c", "#f2d0a4", "#c21f1f"],
    ][k % 3];
    let s = "";
    for (let y = 0; y < 7; y++)
      for (let x = -1; x < 8; x++) {
        const X = x * 92 + (y % 2) * 46,
          Y = 560 + y * 40;
        s += [44, 32, 20, 8]
          .map((q, i) => C(X, Y, q, i % 2 ? c : i ? b : a, `stroke="${a}" stroke-width="2"`))
          .join("");
      }
    const cl = (x, y, z) =>
      `<g transform="translate(${x} ${y}) scale(${z})"><path d="M0 0c-40 0-40-50 0-50c0-46 70-46 74-8c38-14 60 30 26 58z" fill="${a}"/><path d="M12 -12c-18 0-18-22 0-22m24 22c-10-30 26-40 34-14" fill="none" stroke="${c}" stroke-width="6"/></g>`;
    return (
      bg(c) +
      C(300, 300, 176, a) +
      C(300, 300, 160, c) +
      C(300, 300, 146, a) +
      s +
      cl(40, 200, 1.1) +
      cl(440, 160, 0.9) +
      cl(430, 470, 1.2) +
      `<text x="300" y="${TH[k][1].length < 3 ? 345 : 322}" text-anchor="middle" font-family="Noto Serif SC" font-weight="900" font-size="${TH[k][1].length < 3 ? 130 : TH[k][1].length === 3 ? 88 : 60}" fill="${c}">${TH[k][1]}</text>`
    );
  },
  酸性设计: (k, r) => {
    let s = "";
    const a = ["#c6ff00", "#ff2bd6", "#00e5ff"][k % 3];
    for (let i = 0; i < 34; i++) {
      const p = [];
      for (let x = 0; x <= 600; x += 10)
        p.push([
          x,
          120 + i * 17 + Math.sin(x * 0.013 + i * 0.22 + k) * 46 * Math.sin(i * 0.16) + Math.sin(x * 0.04 + k * 3) * 13,
        ]);
      s += `<polyline points="${pol(p)}" fill="none" stroke="${a}" stroke-width="${1.2 + Math.abs(Math.sin(i * 0.3)) * 5}"/>`;
    }
    return (
      `<defs><linearGradient id="m${k}" x2="1" y2="1">${["#fff", "#6d7480", "#e9edf2", "#3a3f47", "#fff", "#9aa1ab"].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join("")}</linearGradient></defs>` +
      bg("#08080a") +
      s +
      `<path d="M300 170C330 330 370 370 520 400C370 430 330 470 300 630C270 470 230 430 80 400C230 370 270 330 300 170Z" fill="url(#m${k})" transform="rotate(${k * 13} 300 400)"/>` +
      t(30, 78, TH[k][0], "UnifrakturCook", a, 76) +
      t(30, 772, TH[k][2], "Space Grotesk", "#fff", 21, 'font-weight="700"')
    );
  },
  剪纸拼贴: (k, r) => {
    const q = [
      ["#f4d6cc", "#264653", "#e76f51", "#e9c46a", "#2a9d8f"],
      ["#dfe7e2", "#1d3557", "#e63946", "#f1c27d", "#457b9d"],
      ["#f6e7cb", "#6b2737", "#e08e45", "#f8f4e3", "#3e5641"],
    ][k % 3];
    let s = "";
    for (let i = 0; i < 9; i++) {
      const cx = 80 + r() * 440,
        cy = 170 + r() * 460,
        z = 60 + r() * 110,
        n = 7 + ((r() * 5) | 0),
        p = Array.from({ length: n }, (_, j) => {
          const a = (j / n) * 6.283,
            q0 = z * (0.66 + r() * 0.5);
          return [cx + Math.cos(a) * q0, cy + Math.sin(a) * q0];
        });
      let d = "";
      p.forEach((v, j) => {
        const w = p[(j + 1) % n],
          mx = (v[0] + w[0]) / 2,
          my = (v[1] + w[1]) / 2;
        d += j ? `Q${v[0]} ${v[1]} ${mx} ${my}` : `M${mx} ${my}`;
      });
      s += `<path d="${d}Q${p[0][0]} ${p[0][1]} ${(p[0][0] + p[1][0]) / 2} ${(p[0][1] + p[1][1]) / 2}Z" fill="${q[1 + (i % 4)]}" filter="url(#h)"/>`;
    }
    return (
      `<defs><filter id="h" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="3" dy="7" stdDeviation="5" flood-opacity=".3"/></filter></defs>` +
      bg(q[0]) +
      s +
      `<g filter="url(#h)">` +
      B(40, 660, 520, 96, "#fffaf0", `transform="rotate(${k % 2 ? 1.6 : -1.6} 300 700)"`) +
      "</g>" +
      t(300, 727, TH[k][0], "Caveat Brush", q[1], 60, 'text-anchor="middle"')
    );
  },
  网点波普: (k, r) => {
    const [c, a, b] = [
      ["#ffe600", "#e4002b", "#0072ce"],
      ["#ff8fc7", "#0072ce", "#ffe600"],
      ["#4cc3ff", "#ffe600", "#e4002b"],
    ][k % 3];
    let d = "";
    for (let y = 0; y < 42; y++)
      for (let x = 0; x < 31; x++) {
        const X = x * 20 + (y % 2) * 10,
          Y = y * 20,
          q = Math.hypot(X - 300, Y - 360) / 480;
        d += C(X, Y, Math.max(0, 9.4 * q).toFixed(1), a);
      }
    let st = "";
    for (let i = 0; i < 28; i++) {
      const z = i % 2 ? 128 + ((i * 7) % 3) * 14 : 224 + ((i * 5) % 4) * 16,
        an = (i / 28) * 6.283;
      st += `${i ? "L" : "M"}${300 + Math.cos(an) * z} ${380 + Math.sin(an) * z * 0.9}`;
    }
    return (
      bg(c) +
      d +
      `<path d="${st}Z" fill="#fff" stroke="#000" stroke-width="10" stroke-linejoin="round"/>` +
      TH[k][0]
        .split(" ")
        .map((w, i, l) =>
          t(
            300,
            (l.length > 1 ? 374 : 408) + i * 74,
            w,
            "Bangers",
            b,
            82,
            'text-anchor="middle" stroke="#000" stroke-width="7" paint-order="stroke" transform="rotate(-6 300 380)"',
          ),
        )
        .join("")
    );
  },
  线性几何: (k, r) => {
    const [c, a] = [
      ["#0d1b2a", "#e0c097"],
      ["#f5f5f2", "#1f1f1f"],
      ["#1b1b1b", "#e8e8e8"],
      ["#f0e9dd", "#8c2f1b"],
    ][k % 4];
    let s = "";
    for (let i = 0; i < 60; i++) {
      const u = i / 59;
      s +=
        k % 3 === 0
          ? `<ellipse cx="300" cy="360" rx="${220 * Math.abs(Math.cos(u * 3.14159))}" ry="250" fill="none" stroke="${a}" stroke-width="1.3"/>`
          : k % 3 === 1
            ? `<path d="M60 ${120 + u * 500}Q300 ${620 - u * 500} 540 ${120 + u * 500}" fill="none" stroke="${a}" stroke-width="1.3"/>`
            : `<rect x="${300 - 230 * u}" y="${370 - 250 * u}" width="${460 * u}" height="${500 * u}" fill="none" stroke="${a}" stroke-width="1.3" transform="rotate(${u * 60 + k * 9} 300 370)"/>`;
    }
    return (
      bg(c) +
      s +
      t(300, 724, TH[k][0], "Jost", a, 34, 'text-anchor="middle" letter-spacing="5"') +
      t(300, 758, TH[k][2], "Jost", a, 17, 'text-anchor="middle" letter-spacing="3"')
    );
  },
};
// Second and third layouts for the styles where one layout repeats too visibly
const more = (n, ...f) => {
  const g = P[n];
  P[n] = (k, r) => {
    const m = k % (f.length + 1);
    return m ? f[m - 1](k, r) : g((k / (f.length + 1)) | 0, r);
  };
};
more(
  "构成主义",
  (k, r) => {
    const w = TH[k][0].toUpperCase().split(" ");
    return (
      bg(k % 2 ? "#c8201c" : "#ece1cb") +
      C(210 + r() * 180, 330, 230, k % 2 ? "#ece1cb" : "#c8201c") +
      `<path d="M0 ${620 + r() * 60}L600 ${240 + r() * 80}V${360 + r() * 60}L0 800Z" fill="#141414"/>` +
      Array.from(
        { length: 5 },
        (_, i) => `<path d="M${120 + i * 30} 240L${330 + i * 30} 800" stroke="#141414" stroke-width="${2 + i * 2}"/>`,
      ).join("") +
      w
        .map((x, i) => t(40, 96 + i * 92, x, "Oswald", k % 2 ? "#141414" : "#141414", 96, 'font-weight="700"'))
        .join("") +
      t(560, 764, TH[k][2].toUpperCase(), "Oswald", "#ece1cb", 30, 'text-anchor="end" font-weight="700"')
    );
  },
  (k, r) => {
    const w = TH[k][0].toUpperCase();
    return (
      bg("#e8dcc3") +
      B(0, 0, 230, 800, "#c8201c") +
      B(230, 0, 26, 800, "#141414") +
      Array.from(
        { length: 4 },
        (_, i) =>
          `<path d="M256 ${180 + i * 110}L600 ${60 + i * 150}V${100 + i * 150}L256 ${232 + i * 110}Z" fill="${i % 2 ? "#c8201c" : "#141414"}"/>`,
      ).join("") +
      C(420, 620, 96, "#141414") +
      C(420, 620, 60, "#e8dcc3") +
      C(420, 620, 26, "#c8201c") +
      `<text transform="translate(188 770) rotate(-90)" font-family="Oswald" font-weight="700" font-size="${w.length > 8 ? 118 : 150}" fill="#e8dcc3">${w}</text>`
    );
  },
);
more(
  "迷幻六十年代",
  (k, r) => {
    const q = [
      ["#ff3d7f", "#ffd23f", "#3bceac", "#540d6e"],
      ["#f72585", "#fee440", "#00bbf9", "#3a0ca3"],
      ["#ff7b00", "#fff3b0", "#e01e37", "#2d0a31"],
    ][((k / 3) | 0) % 3];
    let s = "";
    for (let i = 0; i < 15; i++) {
      const p = [];
      for (let x = -10; x <= 610; x += 10) p.push([x, 40 + i * 50 + Math.sin(x * 0.012 + i * 0.35 + k) * 58]);
      s += `<path d="M${pol(p).replace(/ /g, "L")}V800H-10Z" fill="${q[i % 4]}"/>`;
    }
    return (
      bg(q[3]) +
      s +
      TH[k][0]
        .split(" ")
        .map((w, i) =>
          t(
            300,
            380 + i * 104,
            w,
            "Shrikhand",
            "#fff",
            w.length > 6 ? 98 : 124,
            `text-anchor="middle" stroke="${q[3]}" stroke-width="16" paint-order="stroke"`,
          ),
        )
        .join("")
    );
  },
  (k, r) => {
    const q = [
      ["#ffbe0b", "#fb5607", "#ff006e", "#8338ec"],
      ["#d9ed92", "#52b69a", "#1a759f", "#f15bb5"],
      ["#fec89a", "#f28482", "#84a59d", "#4a154b"],
    ][((k / 3) | 0) % 3];
    let s = "";
    for (let i = 0; i < 36; i++)
      s += `<path d="M300 520L${(300 + Math.cos((i / 36) * 6.283) * 1100).toFixed(0)} ${(520 + Math.sin((i / 36) * 6.283) * 1100).toFixed(0)}L${(300 + Math.cos(((i + 1) / 36) * 6.283) * 1100).toFixed(0)} ${(520 + Math.sin(((i + 1) / 36) * 6.283) * 1100).toFixed(0)}Z" fill="${q[i % 2]}"/>`;
    return (
      s +
      [210, 170, 130, 90, 50].map((z, i) => C(300, 520, z, q[(i + 2) % 4])).join("") +
      `<g transform="translate(300 520)">${Array.from({ length: 8 }, (_, i) => `<ellipse cx="0" cy="-148" rx="44" ry="92" fill="${q[3]}" transform="rotate(${i * 45})"/>`).join("")}</g>` +
      C(300, 520, 62, q[0]) +
      t(
        300,
        176,
        TH[k][0],
        "Shrikhand",
        "#fff",
        TH[k][0].length > 10 ? 74 : 92,
        `text-anchor="middle" stroke="${q[3]}" stroke-width="14" paint-order="stroke"`,
      )
    );
  },
);
more(
  "新国潮",
  (k, r) => {
    const [c, a, b] = [
      ["#f3e4c8", "#b5231c", "#1d3c34"],
      ["#17233f", "#e8b04b", "#d8432f"],
      ["#b5231c", "#f3e4c8", "#17233f"],
    ][((k / 3) | 0) % 3];
    const m = (x, y, z, f) =>
      `<path d="M${x} ${y}q${z * 0.2} ${-z} ${z * 0.5} ${-z}t${z * 0.5} ${z}z" fill="${f}" stroke="${a}" stroke-width="3"/>`;
    let s = "";
    for (let j = 0; j < 4; j++)
      for (let i = -1; i < 5; i++) s += m(i * 170 + (j % 2) * 85 + r() * 20, 560 + j * 80, 240, j % 2 ? b : c);
    return (
      bg(c) +
      C(300, 260, 150, a) +
      s +
      `<text x="300" y="330" text-anchor="middle" font-family="Noto Serif SC" font-weight="900" font-size="${[0, 190, 150, 96, 70, 56][TH[k][1].length]}" fill="${c}">${TH[k][1]}</text>` +
      B(20, 20, 560, 760, "none", `stroke="${a}" stroke-width="6"`) +
      B(34, 34, 532, 732, "none", `stroke="${a}" stroke-width="2"`)
    );
  },
  (k, r) => {
    const [c, a, b] = [
      ["#0f6b5c", "#f2d0a4", "#d8432f"],
      ["#d8432f", "#ffe3a3", "#17233f"],
      ["#f0c05a", "#8d1f17", "#0f4c5c"],
    ][((k / 3) | 0) % 3];
    const petals = (x, y, z, n, f) =>
      Array.from(
        { length: n },
        (_, i) =>
          `<ellipse cx="${x}" cy="${y - z * 0.62}" rx="${z * 0.3}" ry="${z * 0.5}" fill="${f}" stroke="${c}" stroke-width="3" transform="rotate(${(i * 360) / n} ${x} ${y})"/>`,
      ).join("");
    return (
      bg(c) +
      [
        [120, 170, 150],
        [490, 260, 180],
        [150, 640, 190],
        [470, 690, 140],
      ]
        .map(
          ([x, y, z], i) =>
            petals(x, y, z, 10, i % 2 ? b : a) + petals(x, y, z * 0.6, 8, i % 2 ? a : b) + C(x, y, z * 0.16, "#fff3d6"),
        )
        .join("") +
      B(228, 170, 144, 460, "#fff3d6", `stroke="${b}" stroke-width="8"`) +
      `<text x="300" y="196" writing-mode="vertical-rl" font-family="Noto Serif SC" font-weight="900" font-size="${TH[k][1].length > 3 ? 84 : 112}" fill="${b}">${TH[k][1]}</text>`
    );
  },
);
more(
  "网点波普",
  (k, r) => {
    const [c, a, b] = [
      ["#ff3366", "#ffe600", "#111"],
      ["#00b2ff", "#fff", "#e4002b"],
      ["#ffe600", "#ff3366", "#0033cc"],
    ][((k / 3) | 0) % 3];
    let d = "";
    for (let y = 0; y < 42; y++)
      for (let x = 0; x < 31; x++) d += C(x * 20 + (y % 2) * 10, y * 20, Math.max(0, 11 - y * 0.26).toFixed(1), a);
    return (
      bg(c) +
      d +
      `<path d="M60 250Q60 150 170 150H430Q540 150 540 250V430Q540 530 430 530H330L210 650L230 530H170Q60 530 60 430Z" fill="#fff" stroke="#000" stroke-width="11" stroke-linejoin="round"/>` +
      TH[k][0]
        .split(" ")
        .map((w, i, l) =>
          t(
            300,
            (l.length > 1 ? 325 : 385) + i * 104,
            w,
            "Bangers",
            b,
            w.length > 6 ? 98 : 118,
            'text-anchor="middle" stroke="#000" stroke-width="8" paint-order="stroke"',
          ),
        )
        .join("") +
      t(
        560,
        764,
        TH[k][2] + "!",
        "Bangers",
        "#fff",
        50,
        'text-anchor="end" stroke="#000" stroke-width="8" paint-order="stroke"',
      )
    );
  },
  (k, r) => {
    const q = [
      ["#ffe600", "#e4002b", "#0072ce", "#fff"],
      ["#ff8fc7", "#4cc3ff", "#ffe600", "#111"],
      ["#00c389", "#ff5c39", "#fff", "#5b2be0"],
    ][((k / 3) | 0) % 3];
    let s = "";
    [
      [0, 0],
      [300, 0],
      [0, 400],
      [300, 400],
    ].forEach(([X, Y], n) => {
      s +=
        `<svg x="${X}" y="${Y}" width="300" height="400" viewBox="0 0 300 400">` +
        B(0, 0, 300, 400, q[n]) +
        Array.from({ length: 300 }, (_, i) =>
          C((i % 15) * 21 + (((i / 15) | 0) % 2) * 10, ((i / 15) | 0) * 20, 5.5, q[(n + 1) % 4], 'opacity=".55"'),
        ).join("") +
        `<g fill="${q[(n + 2) % 4]}" stroke="#000" stroke-width="8" stroke-linejoin="round">` +
        [
          `<path d="M150 330C40 240 40 110 105 110C135 110 150 140 150 150C150 140 165 110 195 110C260 110 260 240 150 330Z"/>`,
          `<path d="M170 50L70 220H140L110 350L240 160H165Z"/>`,
          `<path d="M60 160Q150 70 240 160Q150 200 60 160ZM60 160Q150 330 240 160"/>`,
          `<circle cx="150" cy="200" r="92"/><path d="M110 170v40M190 170v40M100 235q50 60 100 0" fill="none"/>`,
        ][(n + k) % 4] +
        "</g></svg>";
    });
    return (
      s +
      B(110, 340, 380, 120, "#fff", 'stroke="#000" stroke-width="10"') +
      t(300, 430, TH[k][0], "Bangers", "#000", TH[k][0].length > 9 ? 68 : 84, 'text-anchor="middle"')
    );
  },
);
more(
  "酸性设计",
  (k, r) => {
    const a = ["#d0ff14", "#ff5cf4", "#7df9ff"][((k / 3) | 0) % 3];
    let s = "";
    for (let i = 0; i < 26; i++)
      for (let j = 0; j < 20; j++) {
        const x = j * 32,
          y = 60 + i * 30,
          q = Math.sin(Math.hypot(x - 300, y - 420) * 0.03 + k);
        s += `<rect x="${(x - 9 * q).toFixed(1)}" y="${(y - 9 * q).toFixed(1)}" width="${(15 + 13 * q).toFixed(1)}" height="${(15 + 13 * q).toFixed(1)}" fill="#0a0a0a"/>`;
      }
    return (
      bg(a) +
      s +
      `<text x="300" y="440" text-anchor="middle" font-family="UnifrakturCook" font-size="${TH[k][0].length > 9 ? 100 : 136}" fill="${a}" stroke="#0a0a0a" stroke-width="26" paint-order="stroke">${TH[k][0]}</text>` +
      t(
        300,
        780,
        TH[k][2].toUpperCase(),
        "Space Grotesk",
        "#0a0a0a",
        24,
        `text-anchor="middle" font-weight="700" stroke="${a}" stroke-width="12" paint-order="stroke"`,
      )
    );
  },
  (k, r) => {
    const g = ["#c6ff00,#00e5ff,#ff2bd6", "#ff9a00,#ff2bd6,#4b00ff", "#00ffa3,#0066ff,#eaff00"][
      ((k / 3) | 0) % 3
    ].split(",");
    return (
      `<defs><linearGradient id="a${k}" x2="1" y2="1">${g.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="600" height="800" fill="url(#a${k})"/>` +
      Array.from(
        { length: 22 },
        (_, i) =>
          `<ellipse cx="300" cy="400" rx="${20 + i * 15}" ry="${330 - i * 12}" fill="none" stroke="#08080a" stroke-width="3" transform="rotate(${i * 8 + k * 11} 300 400)"/>`,
      ).join("") +
      C(300, 400, 92, "#08080a") +
      t(300, 420, "✳", "Space Grotesk", g[0], 80, 'text-anchor="middle"') +
      t(28, 74, TH[k][0], "UnifrakturCook", "#08080a", 74) +
      t(572, 776, TH[k][2], "Space Grotesk", "#08080a", 24, 'font-weight="700" text-anchor="end"')
    );
  },
);
more(
  "复古旅行",
  (k, r) => {
    const [a, b, c, d] = [
      ["#f4e3c1", "#e07a3f", "#256d7b", "#143642"],
      ["#fbe8d3", "#d1495b", "#edae49", "#2e294e"],
      ["#e6efe9", "#e2725b", "#7a9e7e", "#22333b"],
    ][((k / 3) | 0) % 3];
    let s = "";
    for (let i = 0; i < 24; i += 2)
      s += `<path d="M300 420L${(300 + Math.cos(Math.PI + (i / 24) * Math.PI) * 900).toFixed(0)} ${(420 + Math.sin(Math.PI + (i / 24) * Math.PI) * 900).toFixed(0)}L${(300 + Math.cos(Math.PI + ((i + 1) / 24) * Math.PI) * 900).toFixed(0)} ${(420 + Math.sin(Math.PI + ((i + 1) / 24) * Math.PI) * 900).toFixed(0)}Z" fill="${b}" opacity=".5"/>`;
    return (
      bg(a) +
      s +
      C(300, 420, 120, b) +
      B(0, 420, 600, 400, c) +
      Array.from({ length: 9 }, (_, i) =>
        B(300 - 110 + i * 7 - r() * 30, 440 + i * 24, 220 - i * 14 + r() * 40, 6, a),
      ).join("") +
      `<path d="M${190 + r() * 40} 470L300 250V470ZM312 270V470H${400 + r() * 40}Z" fill="${d}"/><path d="M180 486H440L400 530H220Z" fill="${d}"/>` +
      B(0, 690, 600, 110, d) +
      t(300, 766, TH[k][0].toUpperCase(), "Limelight", a, 56, 'text-anchor="middle"')
    );
  },
  (k, r) => {
    const [a, b, c, d] = [
      ["#1b2845", "#f2c14e", "#5b7db1", "#0d1526"],
      ["#3c1642", "#f7b267", "#086375", "#1f0a24"],
      ["#22333b", "#eae0d5", "#c6ac8f", "#0a0908"],
    ][((k / 3) | 0) % 3];
    let s = "";
    for (let i = 0; i < 60; i++) s += C(r() * 600, r() * 420, 0.8 + r() * 1.9, b);
    let x = -10;
    while (x < 600) {
      const w = 40 + r() * 60,
        h = 120 + r() * 260;
      s += B(x, 640 - h, w + 1, h + 200, r() > 0.5 ? c : d);
      for (let y = 660 - h; y < 640; y += 22)
        for (let z = x + 9; z < x + w - 9; z += 16) if (r() > 0.55) s += B(z, y, 7, 11, b);
      x += w;
    }
    return (
      bg(a) +
      C(430, 170, 62, b) +
      C(455, 156, 58, a) +
      s +
      B(0, 640, 600, 160, d) +
      t(300, 736, TH[k][0].toUpperCase(), "Limelight", b, 58, 'text-anchor="middle"') +
      B(18, 18, 564, 764, "none", `stroke="${b}" stroke-width="8"`)
    );
  },
);
more(
  "线性几何",
  (k, r) => {
    const [c, a] = [
      ["#f5f5f2", "#c5372c"],
      ["#101820", "#f2aa4c"],
      ["#0b3d2e", "#e8e4d0"],
      ["#fff", "#111"],
    ][((k / 3) | 0) % 4];
    let s = "";
    for (let i = 0; i < 46; i++) {
      const p = [];
      for (let x = 60; x <= 540; x += 6) {
        const e = Math.exp(-((x - 300) ** 2) / 12000),
          y = 170 + i * 10;
        p.push([x, y - e * Math.abs(Math.sin(x * 0.05 + i * 0.9) + Math.sin(x * 0.021 * (1 + (i % 5)) + k)) * 40]);
      }
      s += `<polyline points="${pol(p)}" fill="${c}" stroke="${a}" stroke-width="1.6"/>`;
    }
    return (
      bg(c) +
      s +
      t(300, 716, TH[k][0], "Jost", a, 34, 'text-anchor="middle" letter-spacing="5"') +
      t(300, 750, TH[k][2], "Jost", a, 17, 'text-anchor="middle" letter-spacing="3"')
    );
  },
  (k, r) => {
    const [c, a] = [
        ["#e9e4d8", "#1d3557"],
        ["#15151a", "#f4f1de"],
        ["#f7d9c4", "#7a2e2e"],
        ["#d8e2dc", "#2f3e46"],
      ][((k / 3) | 0) % 4],
      n = 5 + (k % 4);
    let s = "";
    for (let j = 0; j < 72; j++) {
      const u = (j / 72) * 6.283;
      s += `<circle cx="${(300 + Math.cos(u) * 118).toFixed(1)}" cy="${(350 + Math.sin(u) * 118 * (n % 2 ? 1 : 0.7)).toFixed(1)}" r="${(60 + 58 * Math.abs(Math.sin((u * n) / 2))).toFixed(1)}" fill="none" stroke="${a}" stroke-width="1.1"/>`;
    }
    return (
      bg(c) +
      s +
      t(48, 720, TH[k][0], "Jost", a, 40, 'letter-spacing="2"') +
      t(48, 754, TH[k][2], "Jost", a, 18, 'letter-spacing="3"')
    );
  },
);
module.exports = { TH, P, R };
