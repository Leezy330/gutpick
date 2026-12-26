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
  ready,
  palette,
  css,
  gone,
  here,
  loved,
  feel,
  taste,
  ST,
  G,
  src,
  rec,
  exportAll,
} from "./base.js";
import { tasteOf, best, side } from "./taste.js";
import { face, viewQuick } from "./pick.js";
import { works, wall } from "./look.js";
import { importBtn } from "./profile.js";
import { quickSet } from "./share.js";

const NUM = (k) => _(["", "first", "second", "third"][k], "零一二三"[k]),
  str = (r) => Math.max(r.p, 1 - r.p);

/* ---------- today ---------- */
export async function viewToday() {
  if (!made().length) return viewQuick(true);
  const my = view.token;
  await loadLib();
  if (my !== view.token) return;
  const D = made(),
    n = D.length,
    seenN = here([...new Set(hist().flatMap((r) => [r.a, r.b]))]).length,
    un = me.sets.at(-1),
    mid = un && !un.done && un.rows.length,
    k = ready(),
    next = [1, 2, 3].find((q) => !opened(q));
  const start = btn(
    mid
      ? _(`Carry on, ${un.plan.length - un.rows.length} left`, `接着选，还剩 ${un.plan.length - un.rows.length} 组`)
      : _("Start a round of 40", "开始一轮，40 组"),
    "#choose",
    k,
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
      ? here(L.rows.filter((r) => r.c < 2).map((r) => (r.c ? r.b : r.a)))
          .slice(-14)
          .reverse()
      : [],
    mine = here(loved()).reverse(),
    more = h("div", { class: "row" }, btn(_("More like these", "看更多"), "#discover", true)),
    fresh = sec(
      h("h2", {}, _("Found for you", "替你找到的")),
      h(
        "p",
        {},
        _("You haven't seen these. Treasure the ones that stop you.", "这些你都没见过。看到走不动的，就珍藏。"),
      ),
      h("div", { class: "wait" }),
      more,
    );
  page(
    h(
      "div",
      { class: "home" },
      h("div", { class: "w top" }, h("div", {}, h("h1", {}, t), h("p", {}, p)), h("div", { class: "row" }, act, start)),
    ),
    learnt() >= 24 ? fresh : null,
    mine.length
      ? sec(
          h("h2", {}, _("In your museum", "你珍藏的")),
          wall(mine.slice(0, 14)),
          h("div", { class: "row" }, btn(_("Go in", "进美术馆"), "#museum", true)),
        )
      : null,
    h(
      "section",
      { class: "band" },
      h("div", { class: "sw short" }, cv),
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
            `${n} picks, ${seenN} of ${W.live.toLocaleString("en")} images seen`,
            `${n} 次选择，见过 ${seenN} 件，图库共 ${W.live} 件`,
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
          h("h2", {}, _("What you picked last time", "上一轮你选中的")),
          h(
            "p",
            {},
            _(
              "Open one to see it large. If you truly love it, treasure it and it goes into your museum.",
              "点开看大图。真心喜欢的就珍藏，它会挂进你的美术馆。",
            ),
          ),
          wall(kept),
          h(
            "div",
            { class: "row" },
            quickSet() ? btn(_("My portrait and share card", "我的画像和分享卡"), "#result", true) : null,
            btn(
              me.prof.guess ? _("Say who I am again", "重新说说我自己") : _("Say who I think I am", "说说我以为的自己"),
              "#guess",
              true,
            ),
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
  if (learnt() < 24) return;
  // a handful the engine thinks you'd stop for
  const ids = await ask(
    "discover",
    taste({ n: 18, cats: face.k < 0 ? null : W.scenes[face.k].cats.map((c) => W.cat[c]) }),
  ).catch(() => null);
  if (my !== view.token) return;
  if (ids?.length) $(".wait", fresh).replaceWith(wall(ids));
  else fresh.remove();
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
  const grid = h("div"),
    add = async () => {
      const wait = h("p", { class: "dim full" }, _("Looking through the library for you", "正在图库里替你找"));
      grid.after(wait);
      const ids = await ask("discover", taste({ n: 24, cats, skip: more })).catch(() => null);
      wait.remove();
      if (my !== view.token || !ids) return;
      await works(grid, ids, more.length);
      more.push(...ids);
    };
  page(
    sec(
      h("h1", {}, _("Things you haven't seen yet, and should love", "你没见过，但应该会喜欢的")),
      h(
        "p",
        {},
        _(
          `From ${W.live.toLocaleString("en")} images, the ones closest to what your ${made().length} picks say. Treasure what you love, and tell me what should never come back; the next ones get better.`,
          `从 ${W.live} 张图里，按你的 ${made().length} 次选择找出来的。喜欢的珍藏，讨厌的点别再出现，后面会越找越准。`,
        ),
      ),
      chips,
      grid,
      btn(_("More", "再来一些"), add, true),
    ),
  );
  await add();
}

/* ---------- museum ---------- */
const script = (u) =>
  new Promise((ok, no) => {
    const s = h("script", { src: new URL(u, import.meta.url).href });
    s.onload = ok;
    s.onerror = no;
    document.head.append(s);
  });
// Only what you treasured yourself hangs here. Winning a pair is not enough.
export async function viewMuseum() {
  const my = view.token;
  await loadLib();
  if (my !== view.token) return;
  const L = here(loved()).reverse(),
    box = h("div");
  if (!L.length) {
    const won = here(wonIds()).reverse();
    page(
      sec(
        h("h1", {}, _("Your museum is waiting for its first picture", "你的美术馆，等你挂上第一张")),
        h(
          "p",
          {},
          _(
            "Only what you treasure yourself hangs here. While picking, tap the heart on a picture or hold your finger on it.",
            "这里只收你亲手珍藏的。选图时点图上的心，或者长按图片，就能收进来。",
          ),
        ),
        won.length ? null : btn(_("Start picking", "开始选"), "#quick"),
      ),
      won.length
        ? sec(
            h("h2", {}, _("Start with these?", "先从这些里挑？")),
            h(
              "p",
              {},
              _(
                "You picked them over something else. Is there one you truly love?",
                "这些是你二选一时选中的。有没有哪张，是你真心喜欢的？",
              ),
            ),
            box,
          )
        : null,
    );
    if (won.length) works(box, won.slice(0, 30));
    return;
  }
  page(
    h(
      "section",
      { class: "w st" },
      h("h1", {}, _("Your museum", "你的美术馆")),
      h(
        "p",
        {},
        _(
          `${L.length} ${L.length === 1 ? "picture" : "pictures"}, every one treasured by you.`,
          `${L.length} 件，每一件都是你亲手珍藏的。`,
        ),
      ),
      h(
        "div",
        { class: "row" },
        btn(_("Walk through the rooms", "走进展厅"), "#rooms"),
        learnt() >= 24 ? btn(_("Find more to hang", "再找几张来挂"), "#discover", true) : null,
      ),
    ),
    h("section", { class: "w hang" }, box),
  );
  works(box, L);
}
export async function viewRooms() {
  const my = view.token;
  await loadLib();
  if (my !== view.token) return;
  const L = here(loved()).reverse();
  if (!L.length) return go("museum");
  const box = h("div", { class: "full-v" }, h("div", { id: "boot" }, _("Hanging the pictures", "正在布展")));
  page(box);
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
    ids = L.slice(0, 30),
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
      pal: palette(L.slice(0, 40), 8),
      mine: opened(3),
      t: { sat: a(0), warm: a(1), light: a(2), space: a(4), sym: a(5), geo: a(10), grand: a(12), patina: a(8) },
      total: L.length,
      alive: () => my === view.token,
    });
  } catch (e) {
    console.warn(e);
    box.replaceChildren(
      sec(
        h("h2", {}, _("This device can't open the 3D rooms", "这台设备打不开三维展厅")),
        h("p", {}, _("The pictures themselves are all on the museum page.", "藏品都在美术馆页面里，一样能看。")),
        btn(_("Back to the museum", "回美术馆"), "#museum"),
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
  const won = here(wonIds()),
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
              `They open at ${GATE} picks. Sooner than that they'd be pretty, but they wouldn't be you. The museum is the exception: whatever you treasure hangs there, and you can walk in now.`,
              `选满 ${GATE} 次才开工。太早做，只会好看，不会像你。美术馆是例外：你珍藏的都挂在里面，现在就能进。`,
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
  const ids = here([...new Set([...hist().flatMap((r) => [r.a, r.b]), ...loved()])]).reverse(),
    box = h("div");
  let n = 60;
  const more = btn(
      _("60 more", "再看 60 件"),
      () => {
        works(box, ids.slice(n, n + 60), true);
        n += 60;
        more.hidden = n >= ids.length;
      },
      true,
    ),
    draw = () => {
      works(box, ids.slice(0, n));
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
