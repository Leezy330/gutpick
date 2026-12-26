// Turning what was measured into something usable: TASTE.md, an agent skill, design tokens, an image prompt.
import {
  _,
  nm,
  h,
  W,
  me,
  T,
  read,
  made,
  hist,
  wonIds,
  palette,
  leftIds,
  page,
  sec,
  btn,
  copy,
  download,
  pct,
  chroma,
  lum,
  contrast,
  loadLib,
  G,
  ST,
  view,
  lang,
  here,
  loved,
  setLang,
  and,
} from "./base.js";
import { wall } from "./look.js";
import { RULES, UI } from "./recipes.js";
import { badge, myCode, site } from "./share.js";

const str = (r) => Math.max(r.p, 1 - r.p);
export const side = (r, j) => nm(r.p >= 0.5 ? W.axes[j].hi : W.axes[j].lo);
export function tasteOf(A, c) {
  // styles of one domain; seen at least twice before it counts
  const L = W.styles
      .map((s, t) => ({ t, s, ...A.styles[t], n: A.shown[t], k: A.took[t] }))
      .filter((x) => x.s.cat === W.cats[c] && x.p != null && x.n >= 2),
    like = L.filter((x) => x.p > 0.5 && x.k)
      .sort((a, b) => b.sure - a.sure || b.p - a.p)
      .slice(0, 3),
    avoid = L.filter((x) => x.sure && x.p < 0.5 && x.k <= x.n / 2)
      .sort((a, b) => a.p - b.p)
      .slice(0, like.length > 2 ? 1 : 0);
  return { like, avoid, n: made().filter((r) => G(r.a) === c).length };
}
export const best = (A, ids, n = 40) =>
  ids
    .slice()
    .sort((a, b) => A.mean[b] - A.mean[a])
    .slice(0, n);

const worst = (A, ids, n = 80) =>
  ids
    .slice()
    .sort((a, b) => A.mean[a] - A.mean[b])
    .slice(0, n);

/* ---------- design tokens: families give the direction, your measured axes set the amounts ---------- */
//             radius space border shadow motion(ms) serif  mono
const BASE = [
  [2, 1.35, 1, 0, 140, 0.1, 0.1],
  [14, 1.15, 0, 0.3, 320, 0.4, 0],
  [2, 1.5, 1, 0, 420, 0.9, 0],
  [0, 1.1, 1, 0, 360, 1, 0],
  [3, 0.9, 1, 0.1, 200, 0.7, 0.2],
  [0, 1, 1, 0, 160, 0, 0.1],
  [0, 0.85, 3, 0, 80, 0, 0.7],
  [10, 1, 1, 0.4, 240, 0, 0.3],
  [0, 1.05, 1, 0.6, 420, 0.7, 0],
  [28, 1.15, 0, 0.5, 280, 0, 0],
  [12, 0.85, 3, 0.1, 120, 0, 0.1],
  [20, 1.2, 0, 0.4, 520, 0.7, 0],
];
export function tokens(A) {
  const f = A.fams.map((x, j) => ({ j, w: x ? Math.exp((x.p - 0.5) * 14) : 0 })),
    sw = f.reduce((s, x) => s + x.w, 0),
    mix = (k) => f.reduce((s, x) => s + x.w * BASE[x.j][k], 0) / sw,
    ax = (k) => {
      const j = W.axes.findIndex((a) => a.key === k);
      return A.axes[j]?.sure ? A.axes[j].p : 0.5;
    };
  const P = palette(best(A, wonIds()), 8, worst(A, leftIds())),
    dark = ax("light") < 0.44 || (ax("light") < 0.5 && A.fams[8]?.p > 0.56),
    byL = P.slice().sort((a, b) => lum(a) - lum(b)),
    blend = (c, to, k) =>
      [0, 2, 4]
        .map((i) =>
          Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + to * k)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
  const bg = dark ? blend(byL[0], 8, 0.72) : blend(byL.at(-1), 252, 0.8),
    ink = dark ? blend(byL.at(-1), 250, 0.8) : blend(byL[0], 14, 0.7),
    surface = dark ? blend(bg, 255, 0.07) : blend(bg, 0, 0.035),
    line = dark ? blend(bg, 255, 0.18) : blend(bg, 0, 0.14),
    acc = P.slice().sort((a, b) => chroma(b) - chroma(a));
  let accent = acc.find((c) => contrast(c, bg) >= 3) || acc[0];
  for (let k = 0.1; contrast(accent, bg) < 3 && k < 1; k += 0.1) accent = blend(acc[0], dark ? 255 : 0, k);
  const serif = mix(5) > 0.45,
    mono = mix(6) > 0.35,
    sp = mix(1) * (1 + (ax("space") - 0.5) * 0.9),
    radius = Math.round(Math.max(0, mix(0) * (1 + (0.5 - ax("geo")) * 1.6)));
  return {
    bg,
    surface,
    ink,
    line,
    accent,
    onAccent: contrast(accent, "ffffff") >= contrast(accent, "0c0c0c") ? "ffffff" : "0c0c0c",
    palette: P,
    dark,
    radius,
    space: +sp.toFixed(2),
    border: Math.max(0, Math.round(mix(2))),
    shadow: +mix(3).toFixed(2),
    motion: Math.round(mix(4) / 20) * 20,
    heading: serif ? "serif" : mono ? "monospace" : "sans-serif",
    body: mono ? "monospace" : "sans-serif",
    scale: +(1.2 + (ax("contrast") - 0.5) * 0.3 + (ax("grand") - 0.5) * 0.3).toFixed(3),
  };
}
export const cssOf = (t) => `/* Design tokens measured by Gutpick from ${made().length} blind picks */
:root {
  color-scheme: ${t.dark ? "dark" : "light"};
  --bg: #${t.bg};
  --surface: #${t.surface};
  --ink: #${t.ink};
  --line: #${t.line};
  --accent: #${t.accent};
  --on-accent: #${t.onAccent};
${t.palette.map((c, i) => `  --taste-${i + 1}: #${c};`).join("\n")}
  --radius: ${t.radius}px;
  --border: ${t.border}px;
  --space: ${Math.round(8 * t.space)}px; /* base step; multiply by 1, 2, 3, 5, 8 */
  --shadow: ${t.shadow < 0.15 ? "none" : `0 ${Math.round(4 + t.shadow * 10)}px ${Math.round(12 + t.shadow * 40)}px rgb(0 0 0 / ${(t.shadow * 0.3).toFixed(2)})`};
  --motion: ${t.motion}ms;
  --type-scale: ${t.scale};
  --font-heading: ${t.heading};
  --font-body: ${t.body};
}
`;

/* ---------- TASTE.md ---------- */
export function tasteMd(A) {
  const n = made().length,
    B = T.blind(hist()),
    F = A.fams
      .map((x, j) => ({ j, ...x }))
      .filter((x) => x.p != null)
      .sort((a, b) => b.p - a.p),
    sureF = F.filter((x) => x.sure),
    up = sureF.filter((x) => x.p > 0.5).slice(0, 3),
    lead = up.length ? up : F.slice(0, 2),
    down = sureF
      .filter((x) => x.p < 0.5)
      .reverse()
      .slice(0, 3),
    low = down.length ? down : F.slice(-1),
    fam = (j) => nm(W.families[j]),
    t = tokens(A),
    r = (k) => lead.map((x) => nm(RULES[x.j][k])),
    X = A.axes
      .map((x, j) => ({ ...x, j }))
      .filter((x) => x.sure)
      .sort((a, b) => str(b) - str(a))
      .slice(0, 7),
    ws = A.words.map((x, j) => ({ ...x, j })).filter((x) => x.sure),
    wUp = ws
      .filter((x) => x.p > 0.5)
      .sort((a, b) => b.p - a.p)
      .slice(0, 6),
    wDn = ws
      .filter((x) => x.p < 0.5)
      .sort((a, b) => a.p - b.p)
      .slice(0, 4),
    wn = (l) => l.map((x) => nm(W.words[x.j])).join(_(", ", "、"));
  const conf =
      n < 60
        ? _(
            "low (a first sketch; treat it as a lean, and ask when it matters)",
            "低（只是初稿，当作倾向，重要的地方先问我）",
          )
        : n < 240
          ? _("medium", "中")
          : _("high", "高"),
    cap = (s) => s[0].toUpperCase() + s.slice(1);
  const dom = W.scenes
    .flatMap((s) =>
      s.cats.map((c) => {
        const q = tasteOf(A, W.cat[c]),
          f = (l) => l.map((x) => nm(x.s) + (x.sure ? "" : _(" (tentative)", "（待确认）"))).join(_(", ", "、"));
        return q.like.length
          ? `- **${nm(W.names[c])}**: ${f(q.like)}${q.avoid.length ? _(`; not ${f(q.avoid)}`, `；不要${f(q.avoid)}`) : ""}`
          : null;
      }),
    )
    .filter(Boolean);
  const ui = ["web", "app"]
    .flatMap((c) => tasteOf(A, W.cat[c]).like.slice(0, 2))
    .filter((x, k, l) => UI[x.s.en] && l.findIndex((y) => y.s.en === x.s.en) === k)
    .map((x) => `- ${nm(x.s)}: ${UI[x.s.en]}`);
  return (
    [
      `# TASTE.md`,
      _(
        `My visual taste, measured rather than described: ${n} blind choices between two unlabelled images (no names, brands or prices).${B.n >= 20 ? ` Tested on ${B.n} pairs predicted in advance: ${pct(B.p)}% right (95% interval ${pct(B.ci[0])}–${pct(B.ci[1])}%, chance is 50%).` : ""} Confidence: ${conf}.`,
        `我的审美，是测出来的，不是形容出来的：来自 ${n} 次盲选，每次二选一，看不到作者、品牌和价格。${B.n >= 20 ? `其中 ${B.n} 组事先写下预测，猜中 ${pct(B.p)}%（95% 区间 ${pct(B.ci[0])}–${pct(B.ci[1])}%，瞎猜是 50%）。` : ""}可信度：${conf}。`,
      ),
      _(
        "Use this whenever you design, choose or generate something visual for me: interfaces, slides, images, rooms, clothes. If a brief conflicts with it, follow the brief and tell me.",
        "凡是替我设计、挑选或生成看得见的东西（界面、幻灯片、图片、房间、衣服），都按这份来。和具体要求冲突时，以要求为准，并告诉我。",
      ),
      `## ${_("Direction", "方向")}`,
      `- ${_("Lean towards", "偏向")}: **${lead.map((x) => `${fam(x.j)}** (${pct(x.p)}/100)`).join(", **")}`,
      `- ${_("Stay away from", "避开")}: ${low.map((x) => `${fam(x.j)} (${pct(x.p)}/100)`).join(", ")}`,
      X.length
        ? `- ${_("Between two options, take the one that is more", "两个方案之间，选更")}: ${X.map((x) => `${side(x, x.j).toLowerCase()} (${pct(str(x))}/100)`).join(", ")}`
        : null,
      wUp.length
        ? `- ${_("Mood", "气质")}: ${wn(wUp)}${wDn.length ? _(`; not ${wn(wDn)}`, `；不要${wn(wDn)}`) : ""}`
        : null,
      `## ${_("Rules", "规则")}`,
      `- ${_("Type", "字体")}: ${cap(r("type")[0])}`,
      `- ${_("Layout", "版式")}: ${r("layout").slice(0, 2).map(cap).join(_(". ", "。"))}`,
      `- ${_("Shape", "形状")}: ${cap(r("shape")[0])}`,
      `- ${_("Colour", "颜色")}: ${cap(r("color")[0])}. ${_("Colours I keep picking", "我反复选中的颜色")}: ${t.palette.map((c) => `#${c}`).join(" ")}`,
      `- ${_("Motion", "动效")}: ${cap(r("motion")[0])}`,
      `- ${_("Never", "绝不要")}: ${r("avoid").slice(0, 2).join(_("; ", "；"))}`,
      `## ${_("Tokens", "参数")}`,
      "```css",
      cssOf(t)
        .split("\n")
        .slice(1)
        .filter((l) => !/--taste/.test(l))
        .join("\n")
        .trim(),
      "```",
      ui.length ? `## ${_("Interfaces I pick", "我会选的界面")}` : null,
      ...ui,
      dom.length ? `## ${_("By domain", "分领域")}` : null,
      ...dom,
      `<!-- gutpick · ${n} picks · ${new Date().toISOString().slice(0, 10)} -->`,
    ]
      .filter((x) => x != null)
      .join("\n")
      .replace(/\n## /g, "\n\n## ") + "\n"
  );
}
export const skillMd = (A) =>
  `---\nname: my-taste\ndescription: The user's measured visual taste. Use before designing, restyling, choosing or generating anything visual for them, such as websites, apps, slides, images, posters, rooms or outfits, and when they ask which of several options suits them.\n---\n\n${tasteMd(A)}\n## ${_("How to work with this", "怎么用")}\n${_('1. Name the two or three rules above that matter most for the task before you start.\n2. Start from the tokens, then adapt them to the job. Keep text contrast at 4.5:1 or better.\n3. When you offer options, say which one fits this file best and why.\n4. When you finish, check the result against "Never" and "Stay away from" and fix what breaks them.', "1. 动手前，先说出上面哪两三条对这次任务最重要。\n2. 从参数出发，再按任务调整。文字对比度不低于 4.5:1。\n3. 给出多个方案时，说明哪个最符合这份文件，为什么。\n4. 做完后，对照“绝不要”和“避开”检查一遍，违反的地方改掉。")}\n`;
export function imagePrompt(A) {
  const was = lang;
  setLang("en");
  const F = A.fams.map((x, j) => ({ j, p: x?.p ?? 0.5 })).sort((a, b) => b.p - a.p),
    X = A.axes
      .map((x, j) => ({ ...x, j }))
      .filter((x) => x.sure)
      .sort((a, b) => str(b) - str(a))
      .slice(0, 4)
      .map((x) => side(x, x.j).toLowerCase()),
    w = A.words
      .map((x, j) => ({ ...x, j }))
      .filter((x) => x.sure && x.p > 0.5)
      .sort((a, b) => b.p - a.p)
      .slice(0, 3)
      .map((x) => W.words[x.j].en.toLowerCase()),
    P = palette(best(A, wonIds()), 4, worst(A, leftIds())),
    no = nm(RULES[F[0].j].avoid),
    s = `[your subject], ${[W.families[F[0].j].en, W.families[F[1].j].en].join(" with a hint of ").toLowerCase()}, ${[...w, ...X].join(", ")}${w.length + X.length ? ", " : ""}palette ${P.map((c) => "#" + c).join(" ")}. Avoid: ${no}, ${W.families[F.at(-1).j].en.toLowerCase()}.`;
  setLang(was);
  return s;
}

export async function viewTaste() {
  const my = view.token;
  if (made().length < 16)
    return page(
      sec(
        h("h1", {}, _("Your taste, as a file", "把你的审美变成一份文件")),
        h(
          "p",
          {},
          _(
            "Pick 30 pairs first. Then you can hand the result to any AI, designer or tailor.",
            "先选 30 组。然后你可以把结果交给任何 AI、设计师或裁缝。",
          ),
        ),
        btn(_("Start picking", "开始选"), "#quick"),
      ),
    );
  await loadLib();
  const A = await read().catch(() => null);
  if (my !== view.token) return;
  if (!A) return;
  const t = tokens(A),
    md = tasteMd(A),
    v = (c) => "#" + c;
  const demo = h(
    "div",
    {
      class: "demo",
      style: `background:${v(t.bg)};color:${v(t.ink)};--l:${v(t.line)};--a:${v(t.accent)};--o:${v(t.onAccent)};--f:${v(t.surface)};--rad:${t.radius}px;--b:${t.border}px;--s:${Math.round(8 * t.space)}px;--hf:${t.heading === "serif" ? "var(--serif)" : t.heading === "monospace" ? "ui-monospace,Menlo,monospace" : "var(--sans)"};--sh:${t.shadow < 0.15 ? "none" : `0 ${Math.round(4 + t.shadow * 10)}px ${Math.round(12 + t.shadow * 40)}px rgb(0 0 0/${(t.shadow * 0.3).toFixed(2)})`}`,
    },
    h("h3", {}, _("Saturday, no plans", "周六，没有安排")),
    h(
      "p",
      {},
      _(
        "A small screen dressed in your tokens. If it looks like you, the file works.",
        "用你的参数做的一小块界面。看着像你，这份文件就对了。",
      ),
    ),
    h(
      "div",
      { class: "drow" },
      h("span", { class: "dbtn" }, _("Primary", "主要按钮")),
      h("span", { class: "dbtn alt" }, _("Secondary", "次要按钮")),
    ),
    h(
      "div",
      { class: "dcard" },
      t.palette.slice(0, 6).map((c) => h("i", { style: "background:" + v(c) })),
    ),
  );
  const board = [...new Set([...here(loved()), ...best(A, here(wonIds()), 40)])].slice(0, 16);
  page(
    wall(board, "small edge"),
    h(
      "section",
      { class: "w two" },
      h(
        "div",
        { class: "st" },
        h("h1", {}, _("Your taste, as a file", "把你的审美变成一份文件")),
        h(
          "p",
          {},
          _(
            "These pictures, written down so a machine can follow them. Drop TASTE.md into a project, and Claude Code, Cursor or any other AI designs in your taste instead of its own.",
            "把上面这些图，写成机器读得懂的话。把 TASTE.md 放进项目，Claude Code、Cursor 或别的 AI 就会按你的审美来做，而不是按它自己的。",
          ),
        ),
        h(
          "div",
          { class: "row" },
          btn(_("Download TASTE.md", "下载 TASTE.md"), () => download("TASTE.md", md, "text/markdown")),
          btn(
            _("Copy it", "复制全文"),
            () => copy(md, _("Copied. Paste it into any AI.", "已复制，粘贴给任何 AI 都行")),
            true,
          ),
        ),
        made().length < 60
          ? h(
              "p",
              { class: "dim" },
              _(
                `Based on ${made().length} picks, so it's still a rough draft. It gets sharper as you keep picking.`,
                `目前只有 ${made().length} 次选择，还是初稿。选得越多越准。`,
              ),
            )
          : null,
      ),
      demo,
    ),
    h(
      "section",
      { class: "w two" },
      h(
        "div",
        { class: "st" },
        h("h2", {}, _("Where to put it", "放在哪里")),
        h(
          "dl",
          { class: "ev" },
          h("dt", {}, "Claude Code"),
          h(
            "dd",
            {},
            h("code", {}, "~/.claude/skills/my-taste/SKILL.md"),
            h("br"),
            h(
              "button",
              { class: "ln", onclick: () => download("SKILL.md", skillMd(A), "text/markdown") },
              _("Download as a skill", "下载技能文件"),
            ),
          ),
          h("dt", {}, "Cursor"),
          h(
            "dd",
            {},
            h("code", {}, ".cursor/rules/taste.mdc"),
            h("br"),
            h(
              "button",
              {
                class: "ln",
                onclick: () =>
                  download(
                    "taste.mdc",
                    `---\ndescription: The user's measured visual taste. Apply to all UI and visual work.\nalwaysApply: true\n---\n\n${md}`,
                    "text/markdown",
                  ),
              },
              _("Download as a rule", "下载规则文件"),
            ),
          ),
          h("dt", {}, _("Other agents", "其他智能体")),
          h(
            "dd",
            {},
            _(
              "Save TASTE.md in the project root, then add this line to AGENTS.md: ",
              "把 TASTE.md 放在项目根目录，再在 AGENTS.md 里加一行：",
            ),
            h("code", {}, "Read TASTE.md before any visual work."),
          ),
          h("dt", {}, _("Code", "写代码")),
          h(
            "dd",
            {},
            h(
              "button",
              { class: "ln", onclick: () => download("taste.css", cssOf(t), "text/css") },
              _("CSS variables", "CSS 变量"),
            ),
            " ",
            h(
              "button",
              {
                class: "ln",
                onclick: () => download("taste.tokens.json", JSON.stringify(dtcg(t), null, 2), "application/json"),
              },
              _("Design tokens (JSON)", "设计参数（JSON）"),
            ),
          ),
          h("dt", {}, _("Image tools", "生图工具")),
          h(
            "dd",
            {},
            h(
              "button",
              {
                class: "ln",
                onclick: () =>
                  copy(
                    imagePrompt(A),
                    _("Prompt copied. Replace [your subject].", "提示词已复制，把 [your subject] 换成你要画的东西"),
                  ),
              },
              _("Copy a prompt in your taste", "复制带你审美的提示词"),
            ),
          ),
          h("dt", {}, _("GitHub profile", "GitHub 主页")),
          h(
            "dd",
            {},
            _(
              "Save the badge next to your README, then paste the line. It links to a challenge.",
              "把徽章放在 README 旁边，再粘贴这行代码。点开就是一次挑战。",
            ),
            h("br"),
            h(
              "button",
              { class: "ln", onclick: () => download("gutpick.svg", badge(A), "image/svg+xml") },
              _("Download the badge", "下载徽章"),
            ),
            " ",
            h(
              "button",
              {
                class: "ln",
                onclick: async () => {
                  const c = await myCode("");
                  copy(
                    `[![${_("My taste, measured", "我的审美，测出来的")}](gutpick.svg)](${site()}${c ? "#m=" + c : ""})`,
                    _("Line copied. Paste it into your README.", "已复制，粘贴进 README 就行"),
                  );
                },
              },
              _("Copy the line", "复制这行代码"),
            ),
          ),
          h("dt", {}, _("People", "真人")),
          h(
            "dd",
            {},
            _(
              "Send TASTE.md to an interior designer or a tailor. It reads as plain text.",
              "直接发给室内设计师或裁缝，它就是普通文字。",
            ),
          ),
        ),
      ),
      h("pre", { class: "md", tabindex: 0 }, md),
    ),
  );
}
const dtcg = (t) => ({
  $description: `Measured by Gutpick from ${made().length} blind picks`,
  color: Object.fromEntries(
    [
      ...["bg", "surface", "ink", "line", "accent", "onAccent"].map((k) => [k, t[k]]),
      ...t.palette.map((c, i) => ["taste" + (i + 1), c]),
    ].map(([k, c]) => [k, { $type: "color", $value: "#" + c }]),
  ),
  radius: { base: { $type: "dimension", $value: t.radius + "px" } },
  border: { base: { $type: "dimension", $value: t.border + "px" } },
  space: { step: { $type: "dimension", $value: Math.round(8 * t.space) + "px" } },
  motion: { base: { $type: "duration", $value: t.motion + "ms" } },
  typeScale: { $type: "number", $value: t.scale },
});
