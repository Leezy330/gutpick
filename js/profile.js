// The long read: three seals, sixteen scales, five parts of life, and how far off you were about yourself.
import {
  _,
  nm,
  h,
  $,
  dev,
  W,
  me,
  T,
  save,
  hist,
  made,
  learnt,
  wonIds,
  read,
  loadLib,
  thumb,
  works,
  page,
  sec,
  btn,
  go,
  say,
  pct,
  view,
  FREE,
  opened,
  told,
  ready,
  palette,
  contrast,
  chroma,
  exportAll,
  importAll,
  G,
  ST,
} from "./base.js";
import { side, tasteOf } from "./taste.js";
import { face, viewDone } from "./pick.js";

const str = (r) => Math.max(r.p, 1 - r.p),
  rounds = (k) => Math.max(1, Math.ceil((FREE[k] - learnt()) / 33)),
  SEALS = () => [
    "",
    _("How much you follow the crowd", "你有多随大流"),
    _("Your words", "你的词"),
    _("The whole you", "完整的你"),
  ];

export async function viewProfile() {
  const my = view.token,
    n = learnt();
  if (!n)
    return page(
      sec(
        h("h1", {}, _("Your profile is still empty", "档案还是空的")),
        h("p", {}, _("The first seal opens after 80 picks.", "选满 80 次，第一道封条就能拆。")),
        h("div", { class: "row" }, btn(_("Start picking", "开始选"), "#quick"), importBtn()),
      ),
    );
  await loadLib();
  if (my !== view.token) return;
  const box = h("div"),
    parts = [];
  page(box);
  for (const k of [1, 2, 3]) {
    const P = h("div");
    parts.push(P);
    if (opened(k)) {
      P.append(h("section", { class: "w dim" }, _("Reading your picks", "正在读你的选择")));
      continue;
    }
    const can = n >= FREE[k] && (k === 1 || opened(k - 1)),
      need = k >= 2 && !told();
    P.append(
      h(
        "div",
        { class: "seal" },
        h(
          "div",
          { class: "w" },
          h(
            "div",
            { class: "st" },
            h("h2", {}, SEALS()[k]),
            h(
              "p",
              { class: "dim" },
              [
                "",
                _("When most people would take one image, did you?", "大多数人会选的那张，你选了吗？"),
                _(
                  "The words you'd use for yourself, and the words your picks use for you.",
                  "你说自己是什么样，你的选择又说你是什么样。",
                ),
                _(
                  "Which styles you reach for where you live, dress, work, watch and go; how well I can predict you; and the gap between you and your idea of you.",
                  "住、穿、用、看、去，你在每一面偏爱哪几种风格，我猜得有多准，以及你和自己的差距。",
                ),
              ][k],
            ),
            h("div", { class: "m" }, h("i", { style: `width:${Math.min(100, (n / FREE[k]) * 100)}%` })),
            can
              ? need
                ? h(
                    "div",
                    { class: "row" },
                    btn(_("First, say who you think you are", "先写下你以为的自己"), "#self"),
                    h("button", { onclick: () => tear(k) }, _("Skip that and open it", "不写，直接拆")),
                  )
                : btn(_("Open", "拆封"), () => tear(k))
              : h(
                  "span",
                  {},
                  n >= FREE[k]
                    ? _("Open the one before it first", "先拆上一道")
                    : _(
                        `${FREE[k] - n} picks to go, about ${rounds(k)} rounds`,
                        `还差 ${FREE[k] - n} 次，约 ${rounds(k)} 轮`,
                      ),
                ),
          ),
          h("div", { class: "no", "aria-hidden": "true" }, k),
        ),
      ),
    );
  }
  box.append(...parts);
  if (![1, 2, 3].some(opened)) return;
  const A = await read().catch(() => null);
  if (my !== view.token) return;
  if (!A) return say(_("The analysis didn't finish. Reload to try again.", "分析没有算出来，请刷新再试"));
  const F = [null, partCrowd, partWords, partAll];
  for (const k of [3, 2, 1])
    if (opened(k)) {
      const e = F[k](A);
      if (tear.just === k) {
        e.classList.add("open");
        tear.just = 0;
      }
      parts[k - 1].replaceChildren(e);
    }
  if (opened(3)) box.prepend(parts[2], parts[1], parts[0]);
}
function tear(k) {
  me.prof.seals = { ...me.prof.seals, [k]: Date.now() };
  save();
  tear.just = k;
  go("profile");
}

function partCrowd(A) {
  const c = A.crowdRaw,
    p = c.n ? c.k / c.n : 0.5,
    ci = T.wilson(c.k, c.n),
    D = made(),
    t = D.filter((r) => r.k !== "d")
      .map((r) => r.t)
      .sort((a, b) => a - b),
    rt = T.again(hist(), "r"),
    slow = D.filter((r) => r.k !== "d" && r.t < 60000).sort((a, b) => b.t - a.t)[0],
    L = D.filter((r) => r.c === 0).length / D.length;
  return h(
    "section",
    { class: "w" },
    h(
      "div",
      { class: "two" },
      h(
        "div",
        { class: "st" },
        h(
          "h2",
          {},
          ci[0] > 0.5
            ? _("You run with the crowd more than you'd think", "你比自己想的更合群")
            : ci[1] < 0.5
              ? _("You keep disagreeing with everyone", "你总在和大家唱反调")
              : _("Popularity has no hold on you", "大众的口味，管不着你"),
        ),
        h("div", { class: "big" }, pct(p)),
        h(
          "p",
          {},
          _(
            `Out of 100 pairs, you'd take the popular one ${pct(p)} times. If the crowd didn't matter at all it would be 50.`,
            `每 100 组里，你有 ${pct(p)} 次选了大多数人会选的那张。完全不受大众影响是 50 次。`,
          ),
        ),
        h(
          "p",
          { class: "dim" },
          _(
            `From ${c.n} pairs with a clear popular favourite; the likely range is ${pct(ci[0])} to ${pct(ci[1])}. "The crowd" is a model trained on people's ratings, so it's an approximation.`,
            `依据 ${c.n} 组大众偏好分得出高下的图，误差范围 ${pct(ci[0])} 到 ${pct(ci[1])}。“大多数人”来自一个用真人评分训练的模型，只是近似。`,
          ),
        ),
      ),
      h(
        "div",
        { class: "st" },
        h("h3", {}, _("How you decide", "你做决定的样子")),
        h(
          "p",
          {},
          _(
            `Half of your picks take less than ${(t[t.length >> 1] / 1000).toFixed(1)} seconds.`,
            `一半的选择在 ${(t[t.length >> 1] / 1000).toFixed(1)} 秒内完成。`,
          ),
        ),
        rt.n
          ? h(
              "p",
              {},
              _(
                `Asked the same pair again with the sides swapped, you stuck with your choice ${rt.k} times out of ${rt.n}.`,
                `同一组图左右对调再问你，${rt.n} 次里你有 ${rt.k} 次还是选同一张。`,
              ),
            )
          : null,
        Math.abs(L - 0.5) > 0.1
          ? h(
              "p",
              {},
              _(
                `You favour the ${L > 0.5 ? "left" : "right"} side. The analysis already corrects for that.`,
                `你更常选${L > 0.5 ? "左" : "右"}边，分析时已经扣掉这个习惯。`,
              ),
            )
          : null,
        slow
          ? [
              h(
                "p",
                {},
                _(
                  `The pair that held you longest took ${Math.round(slow.t / 1000)} seconds:`,
                  `最让你犹豫的一组，用了 ${Math.round(slow.t / 1000)} 秒：`,
                ),
              ),
              h(
                "div",
                { class: "vs full" },
                h(
                  "div",
                  {},
                  thumb(slow.a, null, slow.c === 0 ? "" : "no"),
                  thumb(slow.b, null, slow.c === 1 ? "" : "no"),
                ),
              ),
            ]
          : null,
      ),
    ),
    h(
      "div",
      { class: "st gap" },
      h("h3", {}, _("Most people would take the one on the right. You took the left.", "大多数人会选右边，你选了左边")),
      h(
        "div",
        { class: "vs full" },
        A.rebel
          .filter((r) => r.d < -0.4)
          .slice(0, 6)
          .map((r) => h("div", {}, thumb(r.w), thumb(r.l, null, "no"))),
      ),
    ),
  );
}
function partWords(A) {
  const w = (j) => nm(W.words[j]),
    V = W.words.map((x, j) => ({ j, w: w(j), ...A.words[j] })).filter((x) => x.p != null),
    top = V.filter((x) => x.sure && x.p > 0.5)
      .sort((a, b) => b.p - a.p)
      .slice(0, 6),
    low = V.filter((x) => x.sure && x.p < 0.5)
      .sort((a, b) => a.p - b.p)
      .slice(0, 3),
    my = me.prof.words || [],
    nv = me.prof.never || [],
    get = (j) => V.find((x) => x.j === j),
    q = (s) => _(`“${s}”`, `「${s}」`);
  const wrong = my
      .map(get)
      .filter((x) => x?.sure && x.p < 0.5)
      .sort((a, b) => a.p - b.p)[0],
    sneaky = nv
      .map(get)
      .filter((x) => x?.sure && x.p > 0.5)
      .sort((a, b) => b.p - a.p)[0],
    right = my
      .map(get)
      .filter((x) => x?.sure && x.p > 0.5)
      .sort((a, b) => b.p - a.p)[0];
  const t =
    wrong && top[0]
      ? _(`You say ${q(wrong.w)}. Your hand says ${q(top[0].w)}.`, `你说自己是${q(wrong.w)}，手却在选${q(top[0].w)}`)
      : sneaky
        ? _(`You said never ${q(sneaky.w)}, and you keep picking it`, `你说绝不会是${q(sneaky.w)}，可你一直在选它`)
        : right
          ? _(`${q(right.w)}: you were right about that`, `${q(right.w)}，这一点你没看错`)
          : top[0]
            ? _(`Your picks say ${q(top[0].w)}`, `你的选择说的是${q(top[0].w)}`)
            : _("No single word holds up yet", "还没有哪个词站得住");
  const st = (x) =>
    !x
      ? _("no data", "没有数据")
      : !x.sure
        ? _("can't tell yet", "还看不出来")
        : x.p > 0.5
          ? _(`true: ${pct(x.p)} times out of 100`, `说中了，100 次里选 ${pct(x.p)} 次`)
          : _(`the opposite: only ${pct(x.p)} out of 100`, `相反，100 次里只选 ${pct(x.p)} 次`);
  return h(
    "section",
    { class: "w" },
    h("div", { class: "st" }, h("h2", {}, t)),
    h(
      "div",
      { class: "two gap" },
      h(
        "div",
        { class: "wl" },
        h("h3", {}, _("What you said", "你说的")),
        my.length
          ? my.map((j) =>
              h(
                "div",
                { class: "song" + (get(j)?.sure && get(j).p > 0.5 ? "" : " out") },
                w(j),
                h("small", {}, st(get(j))),
              ),
            )
          : h("p", { class: "dim" }, _("You didn't say.", "你没有写。")),
        nv.length
          ? h(
              "p",
              { class: "dim", style: "margin-top:16px" },
              _("You said never: ", "你说绝不是："),
              nv
                .map(
                  (j) =>
                    `${w(j)} (${!get(j)?.sure ? _("can't tell", "看不出来") : get(j).p < 0.5 ? _("true, you rarely pick it", "确实很少选") : _("you pick it often", "其实常选")})`,
                )
                .join(_(", ", "，")),
            )
          : null,
      ),
      h(
        "div",
        { class: "wl" },
        h("h3", {}, _("What you picked", "你选的")),
        top.length
          ? top.map((x) =>
              h(
                "div",
                { class: "song" },
                x.w,
                h("small", {}, _(`${pct(x.p)} out of 100`, `100 次里选 ${pct(x.p)} 次`)),
              ),
            )
          : h(
              "p",
              { class: "dim" },
              _("No word has enough evidence yet. A few more rounds.", "还没有哪个词的证据够强，再选几轮。"),
            ),
        low.length
          ? h(
              "p",
              { class: "dim", style: "margin-top:16px" },
              _("You keep walking past: ", "你总是绕开："),
              low.map((x) => x.w).join(_(", ", "，")),
            )
          : null,
      ),
    ),
    top.slice(0, 3).map((x) =>
      h(
        "div",
        { class: "st gap" },
        h("h3", {}, _(`${x.w}, as you picked it`, `你选过的「${x.w}」`)),
        h(
          "div",
          { class: "th full" },
          A.wordArt[x.j].map((i) => thumb(i)),
        ),
      ),
    ),
  );
}
function headline(X) {
  const s = X.filter((r) => r.sure),
    g = s
      .filter((r) => r.be != null)
      .map((r) => ({ ...r, gap: Math.abs(r.p * 100 - r.be) }))
      .sort((a, b) => b.gap - a.gap),
    f = g.find((r) => (r.be - 50) * (r.p - 0.5) < 0),
    l = (x) => x.toLowerCase();
  if (f) {
    const o = nm(f.be > 50 ? W.axes[f.j].hi : W.axes[f.j].lo),
      sd = side(f, f.j);
    return [
      _(`You say you prefer ${l(o)}. Your hand goes to ${l(sd)}.`, `你说自己偏爱${o}，手却更常选${sd}`),
      _(
        `You expected to take the ${l(sd)} one ${f.p >= 0.5 ? f.be : 100 - f.be} times out of 100. It was ${pct(str(f))}.`,
        `你以为 100 次里会选「${sd}」${f.p >= 0.5 ? f.be : 100 - f.be} 次，实际是 ${pct(str(f))} 次。`,
      ),
    ];
  }
  if (g[0]?.gap >= 10) {
    const r = g[0],
      b = r.p >= 0.5 ? r.be : 100 - r.be,
      sd = side(r, r.j),
      more = pct(str(r)) > b;
    return [
      _(
        `You like ${l(sd)} ${more ? "even more" : "less"} than you thought`,
        `你对${sd}的偏爱，比自己以为的${more ? "更强" : "更弱"}`,
      ),
      _(
        `You expected ${b} times out of 100. It was ${pct(str(r))}.`,
        `你以为 100 次里会选「${sd}」${b} 次，实际是 ${pct(str(r))} 次。`,
      ),
    ];
  }
  const t = s.sort((a, b) => str(b) - str(a))[0];
  return t
    ? [
        _(`Your steadiest preference is ${l(side(t, t.j))}`, `你最稳定的偏好是${side(t, t.j)}`),
        _(
          `When two things clearly differ, you take the more ${l(side(t, t.j))} one ${pct(str(t))} times out of 100.`,
          `差别明显的两件里，100 次有 ${pct(str(t))} 次选了更「${side(t, t.j)}」的那件。`,
        ),
      ]
    : [
        _("No preference stands out yet", "目前没有一条偏好站得住"),
        _(
          "None of the sixteen scales shows a clear direction. Keep going, or perhaps your taste doesn't live on these scales.",
          "你的选择在这十六把尺上都没有明显方向。继续选，或者你的审美本来就不在这些尺子上。",
        ),
      ];
}
function partAll(A) {
  const X = A.axes
      .map((r, j) => ({ ...r, j, be: me.prof.beliefs?.[W.axes[j].key] ?? null }))
      .filter((r) => r.p != null),
    [t1, t2] = headline(X),
    ord = X.slice().sort((a, b) => b.sure - a.sure || (b.be != null) - (a.be != null) || str(b) - str(a)),
    G2 = X.filter((r) => r.be != null),
    gap = G2.length ? Math.round(G2.reduce((s, r) => s + Math.abs(r.p * 100 - r.be), 0) / G2.length) : null,
    B = T.blind(hist()),
    rt = T.again(hist(), "r"),
    sl = T.again(hist(), "d"),
    top = h("div"),
    low = h("div"),
    L = (x) => x * 100 + "%",
    seen = [...new Set(made().flatMap((r) => [r.a, r.b]))].sort((a, b) => A.mean[b] - A.mean[a]),
    ax = (j) => W.axes[j],
    cl = T.ceiling(rt.p);
  const row = (r) =>
    h(
      "div",
      { class: "ax" },
      h(
        "span",
        { class: r.sure && r.p < 0.5 ? "" : "off" },
        r.sure && r.p < 0.5 ? h("b", {}, nm(ax(r.j).lo)) : nm(ax(r.j).lo),
      ),
      h(
        "div",
        { class: "trk" },
        h("i", { class: "ci", style: `left:${L(r.lo)};width:${L(r.hi - r.lo)}` }),
        r.be != null && r.sure
          ? h("i", { class: "go", style: `left:${Math.min(r.be, r.p * 100)}%;width:${Math.abs(r.be - r.p * 100)}%` })
          : null,
        h("i", { class: "is" + (r.sure ? "" : " q"), style: "left:" + L(r.p) }),
        r.be != null ? h("i", { class: "be", style: `left:${r.be}%` }) : null,
      ),
      h(
        "span",
        { class: r.sure && r.p >= 0.5 ? "" : "off" },
        r.sure && r.p >= 0.5 ? h("b", {}, nm(ax(r.j).hi)) : nm(ax(r.j).hi),
      ),
      h(
        "span",
        { class: "v" },
        r.sure
          ? [h("b", {}, pct(str(r))), _(` ${side(r, r.j).toLowerCase()}`, ` 次选${side(r, r.j)}`)]
          : _("can't tell yet", "还分不出来"),
      ),
    );
  const bar = (t, p, v, hot) =>
      h(
        "div",
        { class: hot ? "hot" : "" },
        h("span", {}, t),
        h("u", {}, h("i", { style: `width:${p * 100}%` }), h("s")),
        h("b", {}, v),
      ),
    use = W.cats.map((x, c) => c).filter((c) => A.byCat[c].some(Boolean));
  grow(A);
  return h(
    "div",
    {},
    h("section", { class: "w st" }, h("h1", {}, t1), h("p", { class: "lead" }, t2)),
    gap != null
      ? h(
          "section",
          { class: "w two" },
          h(
            "div",
            {},
            h("div", { class: "big" }, gap),
            h(
              "p",
              {},
              _(
                `That's how far off you were about yourself, on average, per 100 picks.`,
                `每 100 次选择，你对自己的判断平均差 ${gap} 次。`,
              ),
            ),
          ),
          h(
            "div",
            { class: "st" },
            h(
              "p",
              {},
              _(
                `Across the ${G2.length} scales you judged. 0 would be perfect self-knowledge; guessing blindly would land near ${Math.round(X.reduce((s, r) => s + [15, 35, 65, 85].reduce((q, v) => q + Math.abs(v - r.p * 100), 0) / 4, 0) / X.length)}.`,
                `按你做过判断的 ${G2.length} 条计算。0 是完全了解自己，全靠瞎猜大约是 ${Math.round(X.reduce((s, r) => s + [15, 35, 65, 85].reduce((q, v) => q + Math.abs(v - r.p * 100), 0) / 4, 0) / X.length)}。`,
              ),
            ),
            me.prof.wordsN != null
              ? h(
                  "p",
                  { class: "dim" },
                  _(
                    `You wrote your guesses after pick ${me.prof.wordsN}, before seeing this analysis.`,
                    `你的判断写于第 ${me.prof.wordsN} 次选择之后，那时还没有看过这份分析。`,
                  ),
                )
              : null,
          ),
        )
      : null,
    partTaste(A),
    sec(
      h("h2", {}, _("Sixteen scales", "十六把尺")),
      h(
        "div",
        { class: "key" },
        G2.length ? h("span", {}, h("i", { class: "be" }), _("what you thought", "你以为的")) : null,
        h("span", {}, h("i"), _("what you did; the pale band is the margin of error", "你真实的，浅色带是误差")),
        h("span", {}, h("i", { class: "q" }), _("can't tell yet", "还分不出来")),
      ),
      h("div", { class: "full" }, ord.map(row)),
    ),
    sec(
      h("h2", {}, _("Are you the same person everywhere?", "换个场景，你还是同一个人吗")),
      h(
        "p",
        { class: "dim" },
        _(
          "Bigger dots are stronger pulls. Solid means you reach for it, hollow means you avoid it, pale means not certain. Blank: that style doesn't exist there.",
          "点越大，偏向越强。实心是偏爱，空心是绕开。浅色的还不能确定，空白是那个场景里没有这种风格。",
        ),
      ),
      matrix(
        W.families.map(nm),
        W.scenes.map((s, k) => [nm(s), A.famScene[k]]),
        (r, j) => _(`${nm(W.families[j])}: ${pct(r.p)} of 100`, `${nm(W.families[j])}，100 次里选 ${pct(r.p)} 次`),
      ),
      h(
        "details",
        { class: "full" },
        h(
          "summary",
          {},
          h("b", {}, _("All eighteen domains against all sixteen scales", "按十八个领域、十六把尺细看")),
        ),
        h(
          "p",
          { class: "dim", style: "margin:14px 0" },
          _(
            "Solid leans to the second word in the heading, hollow to the first.",
            "实心偏向表头后面的词，空心偏向前面的词。",
          ),
        ),
        matrix(
          W.axes.map((a) => `${nm(a.lo)} / ${nm(a.hi)}`),
          use.map((c) => [nm(W.names[W.cats[c]]), A.byCat[c]]),
          (r, j) => `${side(r, j)} ${pct(str(r))}`,
        ),
      ),
    ),
    sec(
      h(
        "h2",
        {},
        B.n < 20
          ? _("Too few bets to judge me yet", "押注还太少，先别下结论")
          : B.ci[0] > 0.5
            ? _("I can predict you", "我猜得到你")
            : _("I can't predict you yet", "我还猜不准你"),
      ),
      h(
        "p",
        {},
        _(
          "Neither of us had seen these images. I wrote my answer down before you looked.",
          "这些图你和我都是第一次见，我在你看到之前就写下答案。",
        ),
      ),
      h(
        "div",
        { class: "bars full" },
        bar(_("Coin flip", "瞎猜"), 0.5, "50%"),
        B.n ? bar(_("My guesses", "我押中的"), B.p, pct(B.p) + "%", true) : null,
        rt.n >= 20 && cl > B.p + 0.02 ? bar(_("Possible ceiling", "可能的上限"), cl, pct(cl) + "%") : null,
      ),
      h(
        "p",
        { class: "dim" },
        _(
          `${B.k} right out of ${B.n}; likely range ${pct(B.ci[0])}% to ${pct(B.ci[1])}%. `,
          `${B.n} 组押中 ${B.k} 组，误差范围 ${pct(B.ci[0])}% 到 ${pct(B.ci[1])}%。`,
        ),
        rt.n >= 20
          ? cl > B.p + 0.02
            ? _(
                `You set the ceiling yourself: asked twice, you pick the same image ${pct(rt.p)}% of the time. Nobody can guess the part that changes.`,
                `上限由你自己决定：同一组图再问一次，你有 ${pct(rt.p)}% 选同一张。连你都会变的部分，谁也猜不到。`,
              )
            : _(
                `Asked twice, you pick the same image ${pct(rt.p)}% of the time. I'm about as good at being you as you are.`,
                `同一组图再问一次，你有 ${pct(rt.p)}% 选同一张。我猜你，已经和你重复自己差不多准了。`,
              )
          : "",
      ),
    ),
    sl.n >= 8
      ? sec(
          h("h2", {}, _("Love at first sight, and what you'd live with", "第一眼喜欢的，和愿意天天看见的")),
          h(
            "p",
            {},
            _(
              `The same pairs, once by instinct and once slowly. You changed your mind on ${sl.n - sl.k} of ${sl.n}.`,
              `同一组图，第一次凭直觉，第二次慢慢想。${sl.n} 组里有 ${sl.n - sl.k} 组你改了主意。`,
            ),
            rt.n >= 8
              ? _(
                  ` Asked again at normal speed, you change your mind ${pct(1 - rt.p)}% of the time.`,
                  `单纯重问一次时，改主意的比例是 ${pct(1 - rt.p)}%。`,
                )
              : "",
          ),
          h(
            "div",
            { class: "vs full" },
            sl.list
              .filter((x) => !x.same)
              .slice(-6)
              .reverse()
              .map((x) =>
                h(
                  "div",
                  {},
                  thumb(x.was),
                  thumb(x.now),
                  h("span", {}, _("First glance", "第一眼")),
                  h("span", {}, _("Every day", "想长久看见")),
                ),
              ),
          ),
        )
      : null,
    sec(h("h2", {}, _("Of everything you've seen, the most you", "你见过的里面，最像你的")), top),
    sec(h("h2", {}, _("And the least", "最不像你的")), low),
    method(),
    (works(top, seen.slice(0, 15)), works(low, seen.slice(-10).reverse()), null),
  );
}
const matrix = (cols, rows, tip) =>
  h(
    "div",
    { class: "scroll full", tabindex: 0 },
    h(
      "table",
      { class: "mx" },
      h(
        "thead",
        {},
        h(
          "tr",
          {},
          h("th"),
          cols.map((c) => h("th", { scope: "col" }, h("span", {}, c))),
        ),
      ),
      h(
        "tbody",
        {},
        rows.map(([t, L]) =>
          h(
            "tr",
            {},
            h("th", { scope: "row" }, t),
            L.map((r, j) => {
              if (!r) return h("td");
              const d = 5 + Math.min(1, Math.abs(r.p - 0.5) / 0.3) * 24,
                s = `${t}: ${tip(r, j)}`;
              return h(
                "td",
                { title: s },
                h("i", {
                  role: "img",
                  "aria-label": s,
                  style: `width:${d}px;height:${d}px;opacity:${r.sure ? 1 : 0.16};${r.p >= 0.5 ? "background:var(--me)" : "border:2.5px solid var(--me)"}`,
                }),
              );
            }),
          ),
        ),
      ),
    ),
  );

function partTaste(A) {
  const won = new Map(),
    lost = new Map();
  for (const r of made())
    for (const [i, y] of [
      [r.a, !r.c],
      [r.b, !!r.c],
    ]) {
      const M = y ? won : lost,
        t = ST(i),
        o = M.get(t);
      if (t >= 0 && (o == null || (y ? A.mean[i] > A.mean[o] : A.mean[i] < A.mean[o]))) M.set(t, i);
    }
  const F = W.families
      .map((f, j) => ({ f: nm(f), j, ...A.fams[j] }))
      .filter((x) => x.p != null)
      .sort((a, b) => b.p - a.p),
    up = F.filter((x) => x.sure && x.p > 0.5),
    dn = F.filter((x) => x.sure && x.p < 0.5).reverse();
  const tile = (x, no) =>
    h(
      "div",
      { class: "tile" + (no ? " no" : "") + (x.sure ? "" : " q") },
      thumb((no ? lost : won).get(x.t) ?? won.get(x.t) ?? lost.get(x.t), nm(x.s)),
      h("b", {}, nm(x.s)),
      h(
        "small",
        {},
        _(
          `${no ? "You avoid it. " : ""}Seen ${x.n}, took ${x.k}${x.sure ? "" : ", not certain"}`,
          `${no ? "你在绕开，" : ""}见过 ${x.n} 张，选了 ${x.k} 张${x.sure ? "" : "，还不确定"}`,
        ),
      ),
    );
  const line = (s) => {
    const L = W.families.map((f, j) => ({ f: nm(f), ...A.famScene[s][j] })).filter((x) => x.p != null),
      a = L.filter((x) => x.sure && x.p > 0.5).sort((x, y) => y.p - x.p),
      b = L.filter((x) => x.sure && x.p < 0.5).sort((x, y) => x.p - y.p),
      g = L.slice().sort((x, y) => y.p - x.p)[0],
      two = a.slice(0, 2).map((x) => x.f);
    return a[0]
      ? _(
          `${two.join(" and ")}${b[0] ? `, never ${b[0].f}` : ""}`,
          `偏向${two.join("、")}${b[0] ? `，绕开${b[0].f}` : ""}`,
        )
      : b[0]
        ? _(`Hard to say what you love most, but not ${b[0].f}`, `说不准最爱哪种，但总绕开${b[0].f}`)
        : g
          ? _(`Still forming, leaning to ${g.f}`, `还在成形，目前略偏${g.f}`)
          : _("No data yet", "还没有数据");
  };
  return h(
    "div",
    {},
    sec(
      h(
        "h2",
        {},
        up[0]
          ? _(
              `Underneath it all: ${up
                .slice(0, 2)
                .map((x) => x.f)
                .join(", with some ")}`,
              `你的底色是${up
                .slice(0, 2)
                .map((x) => x.f)
                .join("，带一点")}`,
            )
          : _("Your base colour hasn't settled", "你的底色还没有定下来"),
      ),
      h(
        "p",
        {},
        up[0]
          ? _(
              `Houses, clothes or websites: next to another style, you take ${up[0].f} ${pct(up[0].p)} times out of 100.${dn[0] ? ` ${dn[0].f} gets only ${pct(dn[0].p)}.` : ""}`,
              `不管看房子、衣服还是网站，把它和别的风格放在一起，100 次里你有 ${pct(up[0].p)} 次选「${up[0].f}」。${dn[0] ? `选「${dn[0].f}」只有 ${pct(dn[0].p)} 次。` : ""}`,
            )
          : _(
              "None of the twelve families clearly wins. Keep picking, or perhaps you simply like widely.",
              "十二种风格家族里，还没有哪一种明显胜出。继续选，或者你的口味本来就很宽。",
            ),
      ),
      h(
        "div",
        { class: "bars fam full" },
        F.map((x) => h("div", { class: x.sure ? "hot" : "" }, h("span", {}, x.f), dev(x.p), h("b", {}, pct(x.p)))),
      ),
      h(
        "p",
        { class: "dim" },
        _(
          "Times out of 100 you'd take it. The line is 50. Pale bars aren't certain yet.",
          "数字是 100 次里选它的次数，中线是 50。浅色的还不能确定。",
        ),
      ),
      btn(_("Turn this into TASTE.md", "变成 TASTE.md"), "#taste", true),
    ),
    W.scenes.map((sc, s) =>
      h(
        "section",
        { class: "w scene" },
        h(
          "div",
          { class: "st" },
          h("div", { class: "big sm" }, nm(sc)),
          h("h3", {}, line(s)),
          btn(
            _(`A round of just this`, `专门选一轮「${nm(sc)}」`),
            () => {
              face.k = s;
              go("choose");
            },
            true,
          ),
        ),
        h(
          "div",
          {},
          sc.cats.map((k) => {
            const T1 = tasteOf(A, W.cat[k]);
            return h(
              "div",
              { class: "field" },
              h("h3", {}, nm(W.names[k])),
              T1.like.length
                ? h(
                    "div",
                    { class: "tiles" },
                    T1.like.map((x) => tile(x)),
                    T1.avoid.map((x) => tile(x, true)),
                  )
                : h(
                    "p",
                    { class: "dim" },
                    T1.n
                      ? _(`Only ${T1.n} picks here, no style shows yet.`, `才选过 ${T1.n} 次，还看不出风格。`)
                      : _("Nothing picked here yet.", "还没有选过。"),
                  ),
            );
          }),
        ),
      ),
    ),
  );
}
const method = () =>
  sec(
    h(
      "details",
      { class: "full" },
      h("summary", {}, h("b", {}, _("Where these numbers come from", "这些数字怎么来的"))),
      h(
        "div",
        { class: "st", style: "margin-top:18px" },
        h(
          "p",
          {},
          _(
            "A round is 40 pairs: 25 to learn from, 8 sealed bets, 3 repeats with sides swapped, 4 slow repeats. The two images are always the same kind of thing. The learning pairs are chosen one by one, whichever would remove the most uncertainty.",
            "每轮 40 组：25 组学习、8 组押注、3 组左右对调重问、4 组慢选。两件总是同一类。学习题由模型逐题挑选，专挑最能减少不确定的那一对。",
          ),
        ),
        h(
          "p",
          {},
          _(
            "The model splits an image's pull on you into six parts: crowd appeal, sixteen named scales, the overall look seen by a vision model, your deviations in each part of life, twelve style families, and the styles inside each domain. Your data decides how much each part counts.",
            "模型把一件作品对你的吸引力拆成六部分：大众吸引力、十六条有名字的尺、图像识别模型看到的整体样貌、你在每个生活场景里的特殊偏向、十二种风格家族、每个领域自己的风格。每部分占多大比重由你的数据决定。",
          ),
        ),
        h(
          "p",
          {},
          _(
            "Saturation, warmth, lightness, contrast, space and symmetry are measured from pixels. The other scales and all the words are scored by CLIP from text descriptions, so “lonely” here means what CLIP thinks lonely looks like. “Abstract” is the roughest.",
            "饱和度、冷暖、明暗、反差、留白、对称直接从像素里量。其余的尺和所有的词，由视觉模型 CLIP 按文字描述打分，会有误差：这里的“孤寂”是它理解的孤寂。其中“抽象”最粗略。",
          ),
        ),
        h(
          "p",
          {},
          _(
            "Of all the statements marked as certain, no more than about 5% should point the wrong way.",
            "标为确定的结论，整组里说反方向的比例预计不超过 5%。",
          ),
        ),
        h("div", { class: "row" }, btn(_("Export all my picks", "导出全部记录"), exportAll, true), importBtn()),
      ),
    ),
  );
export const importBtn = () => {
  const f = h("input", {
    type: "file",
    accept: "application/json,.json",
    hidden: true,
    onchange: (e) => {
      if (e.target.files[0]) importAll(e.target.files[0]);
    },
  });
  return h(
    "span",
    {},
    f,
    btn(_("Import from another device", "导入另一台设备的记录"), () => f.click(), true),
  );
};

/* after the last seal the interface starts to look like you: accent, corners and spacing come from your data */
export function grow(A) {
  const s = document.documentElement.style,
    seen = [...new Set(made().flatMap((r) => [r.a, r.b]))].sort((a, b) => A.mean[b] - A.mean[a]),
    P = palette(seen.slice(0, 40), 10).sort((a, b) => chroma(b) - chroma(a)),
    on = (g) => P.find((c) => contrast(c, g) >= 3),
    l = on("ffffff"),
    d = on("0c0c0c");
  if (l || d) s.setProperty("--me", `light-dark(${l ? "#" + l : "#0c0c0c"},${d ? "#" + d : "#f4f4f4"})`);
  const g = A.axes[10],
    q = A.axes[4];
  if (g?.sure) s.setProperty("--r", Math.round(Math.max(0, 0.5 - g.p) * 60) + "px");
  if (q?.sure) s.setProperty("--gap", (1 + (q.p - 0.5) * 1.6).toFixed(2));
}

/* ---------- say who you think you are, before you see ---------- */
let draft = {};
const DK = "gutpick:draft";
try {
  draft = JSON.parse(localStorage.getItem(DK)) || {};
} catch {}
const keep = () => {
  try {
    localStorage.setItem(DK, JSON.stringify(draft));
  } catch {}
};
export function viewSelf() {
  const p = me.prof;
  draft.words ||= p.words?.slice() || [];
  draft.never ||= p.never?.slice() || [];
  draft.b ||= { ...p.beliefs };
  draft.step ||= 0;
  viewSelf.key = null;
  if ([2, 3].some(opened))
    return page(
      sec(
        h("h1", {}, _("You've already seen the answer", "已经看过答案，不能再改了")),
        h("p", {}, _("A guess only counts if you make it before the reveal.", "自我判断要在看到分析之前写，才算数。")),
        btn(_("Back to my profile", "回到档案"), "#profile"),
      ),
    );
  const step = draft.step,
    to = (k) => {
      draft.step = k;
      keep();
      viewSelf();
      scrollTo(0, 0);
    },
    dots = h(
      "div",
      { class: "dots", "aria-hidden": "true" },
      Array.from({ length: 2 + W.axes.length }, (x, i) => h("i", { class: i <= step ? "on" : "" })),
    );
  if (step < 2) {
    const list = step ? draft.never : draft.words,
      other = step ? draft.words : draft.never,
      max = step ? 3 : 5,
      next = btn(_("Next", "下一步"), () => to(step + 1)),
      left = h("span", { class: "dim" }),
      upd = () => {
        next.disabled = !list.length;
        left.textContent = _(`${list.length} chosen, ${max} at most`, `选了 ${list.length} 个，最多 ${max} 个`);
      };
    upd();
    return page(
      sec(
        dots,
        h(
          "h1",
          {},
          step ? _("Which are definitely not you?", "哪些绝不是你？") : _("Which words are you?", "哪些词是你？"),
        ),
        h(
          "p",
          {},
          step
            ? _("Three you're sure you'd never pick.", "挑三个你觉得自己不会选的。")
            : _(
                "Five words for the things you like. Don't try to sound tasteful.",
                "挑五个形容你喜欢的东西的词。别想着怎么显得有品位。",
              ),
        ),
        h(
          "div",
          { class: "cloud full" },
          W.words.map((w, j) =>
            h(
              "button",
              {
                "aria-pressed": String(list.includes(j)),
                disabled: other.includes(j),
                onclick: (e) => {
                  const i = list.indexOf(j);
                  if (i >= 0) list.splice(i, 1);
                  else if (list.length < max) list.push(j);
                  else return say(_(`${max} at most. Drop one first.`, `最多 ${max} 个，先去掉一个`));
                  e.currentTarget.setAttribute("aria-pressed", String(list.includes(j)));
                  keep();
                  upd();
                },
              },
              nm(w),
            ),
          ),
        ),
        h("div", { class: "row" }, step ? btn(_("Back", "上一步"), () => to(0), true) : null, next, left),
      ),
    );
  }
  const i = step - 2;
  if (i >= W.axes.length) {
    me.prof = {
      ...p,
      startedAt: p.startedAt || Date.now(),
      beliefs: { ...draft.b },
      words: draft.words.slice(),
      never: draft.never.slice(),
      wordsAt: Date.now(),
      wordsN: made().length,
    };
    draft = {};
    try {
      localStorage.removeItem(DK);
    } catch {}
    save();
    say(_("Sealed. We'll take it out when you've picked enough.", "封好了。等你选得够多再拿出来对照。"));
    return go(ready() ? "profile" : "choose");
  }
  const a = W.axes[i],
    V = [15, 35, null, 65, 85],
    set = (v) => {
      if (v == null) delete draft.b[a.key];
      else draft.b[a.key] = v;
      to(step + 1);
    },
    c = draft.b[a.key],
    lo = nm(a.lo),
    hi = nm(a.hi),
    L = (x) => x.toLowerCase();
  page(
    sec(
      dots,
      h("h3", {}, _("Two things side by side. Which way do you lean?", "两件东西放在一起，你会偏向哪边？")),
      h("div", { class: "duel full" }, h("span", {}, lo), h("span", {}, hi)),
      h(
        "div",
        { class: "five full" },
        [
          _(`Almost always ${L(lo)}`, "几乎总是" + lo),
          _(`Mostly ${L(lo)}`, "多半" + lo),
          _("No idea", "说不准"),
          _(`Mostly ${L(hi)}`, "多半" + hi),
          _(`Almost always ${L(hi)}`, "几乎总是" + hi),
        ].map((t, j) =>
          h(
            "button",
            {
              class: a.key in draft.b && (c <= 25 ? 0 : c < 50 ? 1 : c <= 74 ? 3 : 4) === j ? "on" : "",
              onclick: () => set(V[j]),
            },
            t,
          ),
        ),
      ),
      h(
        "div",
        { class: "row" },
        btn(_("Back", "上一步"), () => to(step - 1), true),
        h(
          "span",
          { class: "dim" },
          _(`${W.axes.length - i} to go. Keys 1 to 5 work too.`, `还有 ${W.axes.length - i} 题，按键盘 1 到 5 也行`),
        ),
      ),
    ),
  );
  viewSelf.key = (j) => set(V[j]);
}
addEventListener("keydown", (e) => {
  if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat && $(".five") && "12345".includes(e.key))
    viewSelf.key?.(+e.key - 1);
});
