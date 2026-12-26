// Picking: the landing page is already the first question. Quick test (24 shared pairs + 6 bets), daily rounds of 40, friends.
import {
  _,
  nm,
  h,
  $,
  put,
  dev,
  W,
  me,
  T,
  save,
  hist,
  made,
  learnt,
  day,
  ask,
  read,
  load,
  loadLib,
  strand,
  paintStrand,
  thumb,
  wonIds,
  page,
  sec,
  btn,
  go,
  say,
  copy,
  pct,
  view,
  ready,
  FREE,
  download,
  and,
  catName,
  G,
  taste,
  feel,
  mark,
  loved,
  here,
} from "./base.js";
import { acts, LOVE, BAN, wall, works } from "./look.js";
import {
  DECK,
  encode,
  decode,
  quickSet,
  myCode,
  topFams,
  bestFit,
  famOf,
  typeOf,
  card,
  sharePost,
  blob,
  site,
  cleanName,
} from "./share.js";

const SIZE = 40,
  BETS = 6,
  NEED = 16, // picks the engine needs before it can say anything
  EXTRA = 14; // at most this many more pairs for someone who keeps saying "neither"
let quick = null,
  cur = null,
  A = null;
const getQuick = async () => (quick ||= await (await fetch(new URL("../data/quick.json", import.meta.url))).json());
export const friend = { code: null }; // set while you are answering someone's challenge

/* ---------- the arena: two images, one decision ---------- */
const NEITHER = T.NEITHER,
  GRACE = 1100; // after treasuring or banning one picture there is a moment to say something about the other
function arena(o) {
  // o: {plan, rows, slots(), ask(i), pick(q,c,t,was), undo, marks, exit, intro, more}
  const my = view.token,
    st = { lock: true, shown: 0, hold: 0, p: null },
    side = (k) => (k ? "b" : "a");
  const pic = (k) => {
    let timer,
      held = false;
    const stop = () => clearTimeout(timer);
    return h(
      "div",
      { class: "side" },
      h(
        "div",
        { class: "frame" },
        h("button", {
          class: "pic",
          "aria-label": k
            ? _("Pick the right or lower one", "选右边或下面这件")
            : _("Pick the left or upper one", "选左边或上面这件"),
          onclick: (e) => {
            if (held) return (held = false);
            answer(k);
          },
          onpointerdown: (e) => {
            held = false;
            if (!o.marks || e.button) return;
            const { clientX: X, clientY: Y } = e;
            timer = setTimeout(() => {
              held = true;
              bubble(k, X, Y);
            }, 460);
          },
          onpointerup: stop,
          onpointercancel: stop,
          onpointerleave: stop,
          oncontextmenu: (e) => o.marks && e.preventDefault(),
        }),
      ),
    );
  };
  const pair = h("div", { id: "pair", class: "wait" }, pic(0), pic(1)),
    q0 = h("div", { id: "ask" }),
    bar = h("canvas", { id: "ticks", role: "img" }),
    un =
      o.undo &&
      h(
        "button",
        {
          id: "undo",
          onclick: () => {
            if (o.rows.length && !st.p) {
              o.undo();
              show();
            }
          },
        },
        _("Undo", "撤回"),
        h("kbd", {}, "Z"),
      );
  const root = h(
    "div",
    { id: "arena", class: o.intro ? "intro" : "" },
    o.intro,
    q0,
    pair,
    h(
      "div",
      { id: "foot" },
      h("div", {}, un, o.exit && h("button", { onclick: o.exit }, _("Leave", "退出"))),
      bar,
      h(
        "div",
        {},
        o.marks &&
          h("button", { id: "neither", onclick: () => answer(NEITHER) }, _("Neither", "都不喜欢"), h("kbd", {}, "↓")),
      ),
    ),
  );
  // hold a picture: the same two choices, right under your finger
  function bubble(k, X, Y) {
    if (st.lock && !st.p) return;
    $("#msg").hidden = true;
    const shut = () => {
        b.remove();
        removeEventListener("pointerdown", away, true);
      },
      away = (e) => {
        if (!b.contains(e.target)) shut();
      },
      b = h(
        "div",
        { class: "bubble", role: "menu" },
        [
          [1, LOVE(), _("goes into your museum", "收进你的美术馆")],
          [-1, BAN(), _("this one won't come back", "以后都不出现")],
        ].map(([v, t, d]) =>
          h(
            "button",
            {
              role: "menuitem",
              onclick: () => {
                shut();
                say2(k, v);
              },
            },
            h("b", {}, t),
            h("span", {}, d),
          ),
        ),
      );
    root.append(b);
    const w = b.offsetWidth,
      H = b.offsetHeight;
    b.style.left = Math.max(10, Math.min(innerWidth - w - 10, X - w / 2)) + "px";
    b.style.top = Math.max(10, Math.min(innerHeight - H - 10, Y - H - 14)) + "px";
    navigator.vibrate?.(12);
    setTimeout(() => addEventListener("pointerdown", away, true), 0);
  }
  const ticks = () => {
    const n = o.slots();
    bar.setAttribute("aria-label", _(`Pair ${o.rows.length + 1} of ${n}`, `第 ${o.rows.length + 1} 组，共 ${n} 组`));
    const d = Math.min(2, devicePixelRatio || 1),
      w = bar.clientWidth,
      H = bar.clientHeight,
      x = bar.getContext("2d");
    bar.width = w * d;
    bar.height = H * d;
    x.scale(d, d);
    x.fillStyle = "#0002";
    x.fillRect(0, 0, w, H);
    loadLib()
      .then(() => {
        if (bar.isConnected) paintStrand(x, w, H, o.rows, { slots: n, gap: 1 });
      })
      .catch(() => {});
  };
  const fit = () => {
    const c = [...pair.querySelectorAll(".pic img")];
    if (c.length < 2) return;
    const b = pair.children[0].getBoundingClientRect(),
      s = c.map((e) => {
        const k = Math.min(b.width / e.naturalWidth, b.height / e.naturalHeight);
        return { e, w: e.naturalWidth * k, h: e.naturalHeight * k };
      }),
      area = Math.min(...s.map((q) => q.w * q.h)) * 1.12;
    for (const q of s) {
      const f = Math.min(1, Math.sqrt(area / (q.w * q.h)));
      q.e.style.width = q.w * f + "px";
      q.e.style.height = q.h * f + "px";
    }
  }; // equal area, so neither wins by size
  async function show() {
    const i = o.rows.length;
    st.lock = true;
    st.p = null;
    clearTimeout(st.hold);
    const run = (st.run = {});
    if (i >= o.plan.length) {
      const more = await o.more?.();
      if (view.token !== my) return;
      if (!more) return;
    }
    const q = o.plan[i];
    if (feel(q.a) < 0 || feel(q.b) < 0) {
      o.pick(q, 3, 0); // banned since this round was planned
      return show();
    }
    pair.className = "wait";
    ticks();
    if (un) un.disabled = !i;
    if (i && root.classList.contains("intro")) root.classList.remove("intro");
    const slow = q.k === "d";
    q0.textContent = o.ask(i, q);
    const ok = await Promise.all([q.a, q.b].map((i) => load(i).catch(() => null)));
    if (view.token !== my || st.run !== run) return;
    if (!ok[0] || !ok[1]) {
      st.fail = (st.fail || 0) + 1;
      if (st.fail > 3) {
        put(
          pair,
          h(
            "p",
            { style: "grid-column:1/-1;place-self:center" },
            _("The images aren't loading. Check your connection, then reload.", "图片加载不出来，请检查网络后刷新。"),
          ),
        );
        return;
      }
      say(_("That pair didn't load, so I skipped it", "这组图没加载出来，已跳过"));
      o.pick(q, 3, 0);
      return show();
    }
    st.fail = 0;
    ok.forEach((im, k) => {
      const e = im.cloneNode(),
        f = pair.children[k].firstChild;
      e.alt = _(`Option ${k + 1}`, `选项 ${k + 1}`);
      e.draggable = false;
      f.firstChild.replaceChildren(e);
      f.querySelector(".acts")?.remove();
      if (o.marks) f.append(acts(q[side(k)], null, (v) => say2(k, v)));
      delete pair.children[k].dataset.feel;
    });
    fit();
    pair.className = "in" + (slow ? " hold" : "");
    st.shown = performance.now();
    if (slow)
      st.hold = setTimeout(() => {
        st.lock = false;
        pair.classList.remove("hold");
      }, 2500);
    else st.lock = false;
    for (const nx of o.plan.slice(i + 1, i + 4)) {
      load(nx.a).catch(() => {});
      load(nx.b).catch(() => {});
    }
  }
  const time = () => Math.round(performance.now() - st.shown);
  function settle(ms) {
    const p = st.p,
      q = o.plan[o.rows.length];
    st.lock = true;
    pair.className = { 0: "l", 1: "r" }[p.c] || "n";
    clearTimeout(st.end);
    st.end = setTimeout(() => {
      if (view.token !== my) return;
      o.pick(q, p.c, p.t, p.was);
      ticks();
      show();
    }, ms);
  }
  // choose a picture, or neither of them
  function answer(c) {
    if (st.p?.was.length) return c === NEITHER || settle(0); // already answered by a treasure or a ban: go on
    if (st.lock || st.p || (c === NEITHER && !o.marks)) return;
    st.p = { c, t: time(), was: [] };
    settle(230);
  }
  // treasure (1) or never again (-1). It answers the question too: a treasured picture wins, a banned one loses, two bans are "neither"
  function say2(k, v) {
    if (!o.marks || (st.lock && !st.p)) return;
    const q = o.plan[o.rows.length],
      i = q[side(k)],
      p = (st.p ||= { c: null, t: time(), was: [] }),
      was = mark(i, feel(i) === v ? 0 : v);
    if (!p.was.some((x) => x[0] === i)) p.was.push([i, was]);
    [0, 1].forEach((k) => {
      pair.children[k].dataset.feel = feel(q[side(k)]);
      pair.children[k].querySelector(".acts")?.paint();
    });
    const a = feel(q.a),
      b = feel(q.b);
    if (a !== b) p.c = a > b ? 0 : 1;
    else if (a < 0) p.c = NEITHER;
    else if (!a) {
      // taken back: ask again
      clearTimeout(st.end);
      st.p = null;
      st.lock = false;
      pair.className = "in";
      return;
    }
    settle(GRACE);
  }
  arena.keys = (e) => {
    const f = {
      ArrowLeft: () => (e.shiftKey ? say2(0, 1) : answer(0)),
      ArrowRight: () => (e.shiftKey ? say2(1, 1) : answer(1)),
      ArrowDown: () => answer(NEITHER),
      z: () => un?.click(),
      Z: () => un?.click(),
      Escape: () => o.exit?.(),
    }[e.key];
    if (f) {
      e.preventDefault();
      f();
    }
  };
  arena.fit = fit;
  requestAnimationFrame(show);
  return root;
}
addEventListener("resize", () => arena.fit?.());
addEventListener("keydown", (e) => {
  if (
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    !e.repeat &&
    $("#pair") &&
    !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)
  )
    arena.keys?.(e);
});
const record = (s) => (q, c, t, was) => {
  s.rows.push({ k: q.k, a: q.a, b: q.b, c, p: q.p ?? null, t, s: Date.now(), ...(was?.length ? { m: was } : {}) });
  save();
};
const undo = (s) => () => {
  let r;
  do r = s.rows.pop();
  while (r?.c === 3 && s.rows.length); // pairs that were skipped for you don't count as a step
  for (const [i, v] of r?.m || []) mark(i, v);
  save();
};
const newSet = (x) => {
  const s = { n: (me.sets.at(-1)?.n || 0) + 1, day: day(), rows: [], done: false, ...x };
  me.sets.push(s);
  return s;
};

/* ---------- the quick test ---------- */
export async function viewQuick(first) {
  document.body.className = "room";
  const my = view.token,
    main = $("#main");
  let Q;
  try {
    Q = await getQuick();
  } catch {
    document.body.className = "";
    return page(
      sec(
        h("h1", {}, _("The library didn't load", "图库没有加载出来")),
        h("p", {}, _("Check your connection and reload the page.", "请检查网络后刷新页面。")),
      ),
    );
  }
  if (my !== view.token) return;
  const f = friend.code && decode(friend.code);
  cur = me.sets.find((s) => !s.done && s.q != null && (!f || s.q === f.deck));
  if (!cur) {
    const used = me.sets.filter((s) => s.q != null).map((s) => s.q),
      left = Q.decks.map((d, i) => i).filter((i) => !used.includes(i)),
      d = f ? f.deck : left.length ? left[(Math.random() * left.length) | 0] : (Math.random() * Q.decks.length) | 0;
    cur = { q: d, plan: Q.decks[d].pairs.map(([a, b]) => ({ k: "l", a, b })), rows: [] };
  }
  const s = cur,
    fresh = !me.sets.includes(s),
    betting = () => s.plan.some((q) => q.k === "b");
  ask("warm").catch(() => {});
  const intro =
    first && fresh
      ? h(
          "div",
          { class: "hello" },
          h("h1", {}, _("Which one pulls you?", "哪张更吸引你？")),
          h(
            "p",
            {},
            _(
              "Tap it. 30 pairs, about a minute, and you'll see a portrait of your taste.",
              "点它就行。30 组图，约一分钟，选完就能看到你的审美画像。",
            ),
          ),
        )
      : null;
  put(
    main,
    arena({
      plan: s.plan,
      rows: s.rows,
      slots: () => Math.max(DECK + BETS, s.plan.length + (betting() ? 0 : BETS)),
      intro,
      marks: true,
      ask: (i) =>
        i === 0
          ? f
            ? _(
                `Same pairs as ${f.name || "your friend"}. Which one pulls you?`,
                `和${f.name || "你朋友"}一样的题。哪张更吸引你？`,
              )
            : fresh && first
              ? ""
              : _("Which one pulls you? Don't think.", "哪张更吸引你？别多想。")
          : i < 3 && !friend.code && !loved().length
            ? _(
                "Love one? The heart keeps it in your museum. Can't stand one? The circle makes it vanish for good.",
                "特别喜欢，点爱心收进美术馆；特别讨厌，点圆圈，它就再也不出现。",
              )
            : s.plan[i].k === "b" && s.plan[i - 1].k !== "b"
              ? _("I've written down which one you'll pick for these last six.", "最后六组，我已经押好你会选哪张。")
              : "",
      pick: (q, c, t, was) => {
        if (!me.sets.includes(s)) {
          s.n = (me.sets.at(-1)?.n || 0) + 1;
          s.day = day();
          s.done = false;
          me.sets.push(s);
          me.prof.startedAt ||= Date.now();
        }
        record(s)(q, c, t, was);
      },
      undo: undo(s),
      exit: first ? null : () => go("today"),
      more: async () => {
        if (betting()) return (finishQuick(s), false);
        // Many "neither"s leave too few picks to read. Ask a few more before betting
        const n = s.plan.length - DECK,
          spare = n < EXTRA && Q.decks[s.q].pool.slice(BETS)[n];
        if (learnt() < NEED && spare) {
          s.plan.push({ k: "l", a: spare[0], b: spare[1] });
          return true;
        }
        try {
          const b = await Promise.race([
            ask("bets", taste({ pool: Q.decks[s.q].pool, n: BETS })),
            new Promise((ok, no) => setTimeout(no, 15000)),
          ]);
          if (!b.length) return (finishQuick(s), false);
          s.plan.push(...b);
          save();
          return true;
        } catch {
          return (finishQuick(s), false);
        }
      },
    }),
  );
}
function finishQuick(s) {
  s.done = true;
  save();
  go(friend.code ? "m=" + friend.code : "result");
}

/* ---------- your own answer: point at the pictures that are you ---------- */
export const tileOf = (j, on, pressed) =>
  h(
    "button",
    { class: "fam4", "aria-pressed": String(!!pressed), onclick: on },
    h(
      "span",
      {},
      W.families[j].pics.map((i) => thumb(i, "")),
    ),
    h("b", {}, nm(W.families[j])),
  );
export async function viewGuess() {
  if (!me.sets.length) return go("today");
  const my = view.token;
  await loadLib();
  if (my !== view.token) return;
  const g = { yes: me.prof.guess?.fams?.slice() || [], no: me.prof.guess?.no?.slice() || [] },
    step = (k) => {
      const list = k ? g.no : g.yes,
        max = k ? 1 : 2,
        next = btn(k ? _("Compare with my picks", "和我选的对照") : _("Next", "下一步"), () => (k ? done() : step(1)));
      next.disabled = !k && !list.length;
      page(
        sec(
          h(
            "h1",
            {},
            k ? _("And which is never you?", "哪一种绝不是你？") : _("Which of these is you?", "哪一种最像你？"),
          ),
          h(
            "p",
            {},
            k
              ? _("One at most. Skip it if nothing puts you off.", "最多一个，没有就直接对照。")
              : _("Go by the pictures. Up to two, the strongest first.", "看图选，最多两个，最像的先点。"),
          ),
          h(
            "div",
            { class: "fams full" },
            W.families.map((f, j) =>
              k && g.yes.includes(j)
                ? null
                : tileOf(
                    j,
                    (e) => {
                      const i = list.indexOf(j);
                      if (i >= 0) list.splice(i, 1);
                      else if (list.length < max) list.push(j);
                      else if (max === 1) {
                        list[0] = j;
                        document.querySelectorAll(".fam4").forEach((x) => x.setAttribute("aria-pressed", "false"));
                      } else return say(_("Two at most. Tap one again to drop it.", "最多两个，再点一下可以取消。"));
                      e.currentTarget.setAttribute("aria-pressed", String(list.includes(j)));
                      next.disabled = !k && !list.length;
                    },
                    list.includes(j),
                  ),
            ),
          ),
          h("div", { class: "row bar" }, next),
        ),
      );
      scrollTo(0, 0);
    },
    done = () => {
      g.no = g.no.filter((j) => !g.yes.includes(j));
      me.prof.guess = { fams: g.yes, no: g.no, at: Date.now(), n: made().length };
      save();
      go("result");
    };
  step(0);
}

/* ---------- the result: a portrait in pictures ---------- */
const kept = (rows) => here([...new Set(rows.filter((r) => r.c < 2).map((r) => (r.c ? r.b : r.a)))]),
  left = (rows) =>
    here([...new Set(rows.flatMap((r) => (r.c < 2 ? [r.c ? r.a : r.b] : r.c === NEITHER ? [r.a, r.b] : [])))]);
export async function viewResult() {
  const s = quickSet();
  if (!s) return go("today");
  const my = view.token;
  page(h("div", { id: "boot", class: "dim" }, _("Reading your picks", "正在读你的选择")));
  await loadLib();
  A = await read().catch(() => null);
  if (my !== view.token) return;
  const rows = hist();
  if (!A) {
    const no = rows.filter((r) => r.c === NEITHER).length;
    return page(
      sec(
        h("h1", {}, _("You turned most of them down", "大部分你都没看上")),
        h(
          "p",
          {},
          _(
            `You said "neither" to ${no} pairs. That tells me what to avoid, but not yet what you like. One more round, with other pictures.`,
            `有 ${no} 组你都不喜欢。这能说明你躲开什么，还看不出你喜欢什么。再看一轮别的图。`,
          ),
        ),
        btn(_("Show me others", "换一批图"), "#choose"),
      ),
    );
  }
  const D = made(),
    n = D.length,
    F = topFams(A.fams.map((f) => f?.p)),
    ty = typeOf(A.fams.map((f) => f?.p)),
    said = me.prof.guess?.fams || [],
    never = me.prof.guess?.no?.[0],
    name = (j) => nm(W.families[j]),
    bets = s.rows.filter(T.isBet),
    hit = bets.filter((r) => r.p > 0.5 === (r.c === 0)).length,
    k = A.crowdRaw,
    same = said.includes(ty.top),
    rank = said.length ? F.findIndex((x) => x.j === said[0]) + 1 : 0,
    first = me.sets.filter((x) => x.done).length < 2,
    box = h("div"),
    mean = (l) => l.slice().sort((a, b) => A.mean[b] - A.mean[a]),
    all = kept(rows),
    mine = [...new Set([...here(loved()), ...all])],
    show = bestFit(A, mine),
    off = left(rows).sort((a, b) => A.mean[a] - A.mean[b]);
  // pictures of one family: what you kept of it, and if that is thin, the ones that stand for it
  const some = (j, l, m) => {
    const own = l.filter((i) => famOf(i) === j).slice(0, m);
    return own.length >= 3 ? own : [...own, ...W.families[j].pics.filter((i) => !own.includes(i))].slice(0, 4);
  };
  const bar = (x) =>
    h(
      "div",
      { class: x.j === ty.top ? "hot" : "" },
      h("span", {}, name(x.j), said.includes(x.j) ? h("em", {}, _("you said", "你说的")) : null),
      dev(x.p),
      h("b", {}, pct(x.p)),
    );
  page(
    h(
      "section",
      { class: "portrait" },
      h(
        "div",
        { class: "w" },
        h(
          "h1",
          {},
          !said.length
            ? _(`Your eye goes to ${name(ty.top)}`, `你的眼睛，偏爱${name(ty.top)}`)
            : same
              ? _(`You said ${name(ty.top)}, and your eye agrees`, `你说自己是${name(ty.top)}，眼睛也这么说`)
              : _(
                  `You said ${name(said[0])}. You picked ${name(ty.top)}.`,
                  `你说自己喜欢${name(said[0])}，手却选了${name(ty.top)}`,
                ),
        ),
        h(
          "p",
          { class: "lead" },
          h("b", {}, ty.name + _(". ", "。")),
          ty.line,
          ty.second != null ? _(` With a streak of ${name(ty.second)}.`, `还带一点${name(ty.second)}。`) : "",
        ),
      ),
      wall(show.slice(0, 26), "bleed"),
    ),
    next(first, said.length, ty.top),
    sec(
      h("h2", {}, _("What pulls you, what you walk past", "你会走近的，你会绕开的")),
      h(
        "div",
        { class: "three full" },
        [
          [_("Most of all", "最喜欢"), F[0].j, mean(all)],
          [_("Then", "其次"), F[1].j, mean(all)],
          [_("You walk past", "你会绕开"), F.at(-1).j, off],
        ].map(([t, j, l], q) =>
          h(
            "div",
            { class: "st" + (q > 1 ? " past" : "") },
            h("h3", {}, name(j), h("em", {}, t)),
            wall(some(j, l, 6), "small"),
          ),
        ),
      ),
      h(
        "div",
        { class: "row" },
        btn(_("Get my share card", "生成分享卡"), () => shareCard(A)),
        btn(_("Challenge a friend", "考考朋友"), () => challenge(), true),
      ),
    ),
    h(
      "section",
      { class: "w two" },
      h(
        "div",
        { class: "st" },
        h("h2", {}, _("All twelve, in order", "十二种，从高到低")),
        h("div", { class: "bars fam full" }, F.map(bar)),
        h(
          "p",
          { class: "dim" },
          _(
            "How often you'd take it over another style of the same kind of thing, out of 100. The line is 50.",
            "和同类的其他风格放在一起，100 次里你会选它几次。中线是 50。",
          ),
        ),
      ),
      h(
        "div",
        { class: "st" },
        said.length && !same && rank > 1
          ? [
              h("h3", {}, _("What you said you like", "你说自己喜欢的")),
              h(
                "p",
                {},
                _(`${name(said[0])} came ${ord(rank)} of 12.`, `${name(said[0])}排在 12 种里的第 ${rank} 位。`),
              ),
            ]
          : null,
        never != null
          ? [
              h("h3", {}, _("What you said is never you", "你说绝不是你的")),
              h(
                "p",
                {},
                ((r) =>
                  r > 6
                    ? _(
                        `${name(never)} came ${ord(r)} of 12. You were right.`,
                        `${name(never)}排在第 ${r} 位，你没看错。`,
                      )
                    : _(
                        `${name(never)} came ${ord(r)} of 12. You keep picking it anyway.`,
                        `${name(never)}排在第 ${r} 位，可你一直在选它。`,
                      ))(F.findIndex((x) => x.j === never) + 1),
              ),
            ]
          : null,
        k.n >= 6
          ? [
              h("h3", {}, _("You and the crowd", "你和大多数人")),
              h(
                "p",
                {},
                _(
                  `You took the popular one ${k.k} times out of ${k.n}. ${k.k / k.n > 0.66 ? "Your eye runs with the crowd." : k.k / k.n < 0.45 ? "You keep walking the other way." : "Popularity doesn't decide it for you."}`,
                  `${k.n} 组里，你有 ${k.k} 组选了大多数人会选的那张。${k.k / k.n > 0.66 ? "你的眼光和大家很近。" : k.k / k.n < 0.45 ? "你总往反方向走。" : "流行不流行，决定不了你。"}`,
                ),
              ),
            ]
          : null,
        bets.length
          ? [
              h("h3", {}, _("Did I know you?", "我猜中了吗")),
              h(
                "p",
                {},
                _(
                  `I wrote down my guess for the last ${bets.length} pairs before you saw them. I got ${hit} right.${hit <= bets.length / 2 ? " So I don't know you yet." : ""}`,
                  `最后 ${bets.length} 组，我在你看到之前就写下了答案，猜中 ${hit} 组。${hit <= bets.length / 2 ? "看来我还不认识你。" : ""}`,
                ),
              ),
            ]
          : null,
        h("h3", {}, _("How sure is this?", "这准不准")),
        h(
          "p",
          {},
          n < 60
            ? _(
                `It's a sketch. ${n} picks can find a strong pull, but the middle of the list will still move.`,
                `这只是草图。${n} 次选择能看出强烈的偏好，排在中间的还会变。`,
              )
            : _(`Based on ${n} picks.`, `依据 ${n} 次选择。`),
        ),
      ),
    ),
    sec(
      h("h2", {}, _("What you picked, and who made it", "你选过的，和它们的作者")),
      h(
        "p",
        {},
        _(
          "Picking one over another doesn't mean you love it. Open the ones you do and treasure them; only those go into your museum.",
          "二选一选中，不等于特别喜欢。真喜欢的，点开珍藏，只有珍藏的才会挂进美术馆。",
        ),
      ),
      box,
    ),
  );
  works(box, kept(s.rows));
}
// after a round there are two ways on: say it yourself, or keep picking and let the engine say it
function next(first, said, top) {
  const rest = W.families.map((f, j) => j).filter((j) => j !== top),
    pics = (l, m) =>
      h(
        "span",
        { class: "peek" },
        l.slice(0, m).map((i) => {
          const e = thumb(i, "");
          e.loading = "eager";
          return e;
        }),
      );
  return h(
    "section",
    { class: "w st ways" },
    h("h2", {}, first ? _("Is that you?", "这像你吗？") : _("Two ways on", "接下来")),
    h(
      "div",
      { class: "ways2 full" },
      h(
        "a",
        { href: "#guess" },
        pics(
          rest.map((j) => W.families[j].pics[0]),
          6,
        ),
        h("b", {}, said ? _("Say it again myself", "重新说说我自己") : _("Say it myself", "我自己来说")),
        h(
          "span",
          {},
          _(
            "Point at the pictures you think are you. Then see how far off your own picks are.",
            "从图里指出你以为的自己，再看和刚才选的差多少。",
          ),
        ),
      ),
      h(
        "a",
        { href: "#choose" },
        pics(
          rest.map((j) => W.families[j].pics[2]),
          6,
        ),
        h("b", {}, _("Keep picking, let the AI judge", "继续测，让 AI 来判断")),
        h(
          "span",
          {},
          _(
            "40 more pairs, chosen for you. The portrait gets sharper with every round.",
            "再选 40 组，题目按你来挑。每多一轮，画像就更准。",
          ),
        ),
      ),
    ),
  );
}
const ord = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
export function dialog(...k) {
  const d = h(
    "dialog",
    {
      onclose: () => d.remove(),
      onclick: (e) => {
        if (e.target === d) d.close();
      },
    },
    h("button", { class: "x", "aria-label": _("Close", "关闭"), onclick: () => d.close() }, "×"),
    h("div", { class: "st" }, ...k),
  );
  document.body.append(d);
  d.showModal();
  return d;
}
export async function shareCard(A) {
  const cv = await card(A);
  cv.className = "cardpic";
  const ty = typeOf(A.fams.map((f) => f?.p)),
    url = site(),
    text = _(
      `30 blind picks say my taste is ${nm(W.families[ty.top])}. What's yours?`,
      `30 次盲选，测出我的审美是${nm(W.families[ty.top])}。你呢？`,
    ),
    coarse = matchMedia("(pointer:coarse)").matches;
  dialog(
    h("h2", {}, _("Your card", "你的卡片")),
    cv,
    h(
      "div",
      { class: "row" },
      btn(coarse ? _("Share", "分享") : _("Save image", "保存图片"), async () => {
        const r = await sharePost(cv, text, url);
        if (r instanceof File) download("gutpick.png", r);
      }),
      btn(_("Copy text", "复制文字"), () => copy(text + " " + url, _("Copied", "已复制")), true),
    ),
    h(
      "p",
      { class: "dim" },
      _(
        "The pictures on it are yours to post: every one is free to use, and their makers are named at the bottom.",
        "上面的图都可以合法使用，作者写在卡片底部，可以放心发。",
      ),
    ),
  );
}
export function challenge() {
  const last = (() => {
      try {
        return localStorage.getItem("gutpick:name") || "";
      } catch {
        return "";
      }
    })(),
    inp = h("input", {
      type: "text",
      maxLength: 16,
      value: last,
      placeholder: _("Your name or nickname", "你的名字或昵称"),
      "aria-label": _("Your name or nickname", "你的名字或昵称"),
    });
  const send = async () => {
    const name = cleanName(inp.value);
    try {
      localStorage.setItem("gutpick:name", name);
    } catch {}
    const c = await myCode(name),
      url = site() + "#m=" + c,
      text = _(
        "Same 24 pairs. How close is our taste? And can you guess what I picked?",
        "同样 24 组图，看看我们审美有多像，再猜猜我选了哪张：",
      );
    if (navigator.share && matchMedia("(pointer:coarse)").matches) {
      try {
        await navigator.share({ text, url });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    copy(text + " " + url, _("Challenge copied. Send it to someone.", "挑战链接已复制，发给朋友吧"));
  };
  dialog(
    h("h2", {}, _("How well does someone know your taste?", "谁最懂你的审美？")),
    h(
      "p",
      {},
      _(
        "They get the same 24 pairs. They can pick for themselves and see where you two split, or try to guess your picks.",
        "对方会看到同样的 24 组图：可以自己选，看你们在哪里分开；也可以猜你选了什么。",
      ),
    ),
    inp,
    btn(_("Copy my link", "复制我的链接"), send),
    h(
      "p",
      { class: "dim" },
      _(
        "The link itself contains your 24 picks and your twelve scores. Nothing is uploaded.",
        "链接里带着你的 24 次选择和十二项得分，不会上传到任何地方。",
      ),
    ),
  );
}

/* ---------- a friend's link ---------- */
export async function viewFriend(code) {
  const f = decode(code),
    my = view.token;
  if (!f)
    return page(
      sec(
        h("h1", {}, _("This link is incomplete", "这个链接不完整")),
        h("p", {}, _("Ask for it again, or just take the test yourself.", "请对方重新发一次，或者直接自己来选。")),
        btn(_("Take the test", "开始选"), "#quick"),
      ),
    );
  const who = f.name || _("your friend", "你朋友"),
    Who = who[0].toUpperCase() + who.slice(1),
    Q = await getQuick();
  await loadLib();
  if (my !== view.token) return;
  const pairs = Q.decks[f.deck].pairs,
    mine = quickSet(f.deck),
    cv = h("canvas", { role: "img", "aria-label": _("Their strand", "对方的色带") }),
    theirs = pairs.map(([a, b], i) => ({ a, b, c: f.picks[i] })),
    some = here(theirs.filter((r) => r.c < 2).flatMap((r) => [r.a, r.b])).slice(0, 14);
  if (!mine) {
    friend.code = code;
    page(
      sec(
        h("h1", {}, _(`${Who} picked from these, blind`, `${who}从这些图里盲选了 24 组`)),
        h(
          "p",
          { class: "lead" },
          _("You get the same pairs. No names, brands or prices.", "你会看到同样的图，看不到作者、品牌和价格。"),
        ),
        h(
          "div",
          { class: "row" },
          btn(_("Pick mine, then compare", "我也选，再对比"), "#quick"),
          btn(_(`Guess what ${who} picked`, `猜猜${who}选了什么`), "#g=" + code, true),
        ),
      ),
      h("div", { class: "still" }, wall(some, "bleed")),
    );
    return;
  }
  friend.code = null;
  const rows = mine.rows.slice(0, DECK),
    both = rows
      .map((r, i) => ({ r, t: f.picks[i], w: r.c }))
      .filter((x) => ![x.t, x.w].some((c) => c === 2 || c === 3) && here([x.r.a, x.r.b]).length > 1),
    same = both.filter((x) => x.w === x.t),
    diff = both.filter((x) => x.w !== x.t && x.w < 2 && x.t < 2),
    A = await read().catch(() => null);
  if (my !== view.token) return;
  const my1 = A && typeOf(A.fams.map((x) => x?.p)),
    th = typeOf(f.fams),
    n = same.length,
    N = both.length,
    win = (r, c) => (c ? r.b : r.a);
  page(
    h("div", { class: "sw short" }, cv),
    sec(
      h(
        "h1",
        {},
        n === N
          ? _(`You and ${who} picked exactly the same`, `你和${who}选得一模一样`)
          : _(`You and ${who} agree on ${n} of ${N}`, `你和${who}有 ${n} 组选得一样，共 ${N} 组`),
      ),
      h(
        "p",
        { class: "lead" },
        n >= N * 0.75
          ? _("That's rare. Shop together.", "很少见。可以一起逛街了。")
          : n >= N * 0.58
            ? _("Closer than chance. Coin flips would give you half.", "比随机更近。扔硬币是一半。")
            : n > N * 0.42
              ? _("About what two coins would do.", "和扔硬币差不多。")
              : _("Opposites. Never let one of you decorate alone.", "正好相反。装修千万别只让一个人做主。"),
      ),
      h(
        "div",
        { class: "row" },
        btn(_(`Guess ${who}'s picks`, `猜${who}的选择`), "#g=" + code),
        btn(_("Send them my link", "把我的链接发回去"), () => challenge(), true),
        btn(_("My result", "看我的结果"), "#result", true),
      ),
    ),
    my1
      ? h(
          "section",
          { class: "w two" },
          [
            [Who, th],
            [_("You", "你"), my1],
          ].map(([w, t]) =>
            h(
              "div",
              { class: "st" },
              h("h3", { class: "dim" }, w),
              h("h2", {}, nm(W.families[t.top])),
              h("p", {}, t.line),
            ),
          ),
        )
      : null,
    diff.length
      ? sec(
          h("h2", {}, _("Where you split", "你们在这里分开")),
          h(
            "div",
            { class: "vs full" },
            diff
              .slice(0, 9)
              .map((x) =>
                h(
                  "div",
                  {},
                  thumb(win(x.r, x.w)),
                  thumb(win(x.r, x.t)),
                  h("span", {}, _("You", "你")),
                  h("span", {}, Who),
                ),
              ),
          ),
        )
      : null,
    same.some((x) => x.w < 2)
      ? sec(
          h("h2", {}, _("You both kept these", "你们都留下的")),
          h(
            "div",
            { class: "th full" },
            same.filter((x) => x.w < 2).map((x) => thumb(win(x.r, x.w))),
          ),
        )
      : null,
  );
  strand(
    cv,
    both.filter((x) => x.w < 2 && x.t < 2).map((x) => ({ ...x.r, c: x.w === x.t ? x.w : 1 - x.w })),
    { grow: true },
  );
}
export async function viewGuessFriend(code) {
  const f = decode(code),
    my = view.token;
  if (!f) return viewFriend(code);
  const Q = await getQuick();
  await loadLib();
  if (my !== view.token) return;
  document.body.className = "room";
  const who = f.name || _("your friend", "你朋友"),
    R = T.rng(f.picks.reduce((s, c, i) => (s * 2 + (c === 1 ? 1 : 0)) & 0xffffff, 7)),
    ix = Array.from({ length: DECK }, (_, i) => i)
      .filter((i) => f.picks[i] < 2)
      .sort(() => R() - 0.5)
      .slice(0, 10),
    plan = ix.map((i) => ({ k: "g", a: Q.decks[f.deck].pairs[i][0], b: Q.decks[f.deck].pairs[i][1], y: f.picks[i] })),
    rows = [];
  put(
    $("#main"),
    arena({
      plan,
      rows,
      slots: () => plan.length,
      exit: () => go("m=" + code),
      undo: () => rows.pop(),
      ask: () => _(`Which one did ${who} pick?`, `${who}会选哪张？`),
      pick: (q, c, t) => rows.push({ ...q, c }),
      more: async () => {
        const ok = rows.filter((r) => r.c === r.y).length,
          n = rows.length,
          text = _(
            `I guessed ${ok} of ${n} of ${f.name || "a friend"}'s picks. Your turn:`,
            `我猜中了${f.name || "朋友"} ${n} 次选择里的 ${ok} 次。轮到你了：`,
          );
        page(
          sec(
            h("h1", {}, _(`${ok} of ${n} right`, `猜中 ${ok} 次，共 ${n} 次`)),
            h(
              "p",
              { class: "lead" },
              ok >= 8
                ? _(`You really know ${who}.`, `你真的懂${who}。`)
                : ok >= 6
                  ? _("Better than guessing.", "比瞎猜强。")
                  : _("A coin would have done as well.", "扔硬币也差不多。"),
            ),
            h(
              "div",
              { class: "row" },
              quickSet(f.deck)
                ? btn(_("Compare our picks", "对比我们的选择"), "#m=" + code)
                : btn(_("Now pick mine", "现在选我自己的"), () => {
                    friend.code = code;
                    go("quick");
                  }),
              btn(
                _("Copy my score", "复制我的成绩"),
                () => copy(text + " " + site() + "#m=" + code, _("Copied", "已复制")),
                true,
              ),
            ),
          ),
          sec(
            h("h2", {}, _(`What ${who} picked`, `${who}选的是`)),
            h(
              "div",
              { class: "bets full" },
              rows.map((r) =>
                h(
                  "div",
                  {},
                  thumb(r.a, null, r.y === 0 ? "" : "no"),
                  thumb(r.b, null, r.y === 1 ? "" : "no"),
                  h("b", {}, r.c === r.y ? _("right", "猜中") : _("wrong", "猜错")),
                ),
              ),
            ),
          ),
        );
        return false;
      },
    }),
  );
}

/* ---------- a full round of 40 ---------- */
export const face = { k: -1 };
export async function viewChoose() {
  if (!me.sets.length) return viewQuick(true);
  const un = me.sets.at(-1);
  if (un && !un.done && un.q != null) return viewQuick();
  document.body.className = "room";
  const my = view.token;
  cur = un && !un.done ? un : null;
  await loadLib();
  if (!cur) {
    put($("#main"), h("div", { id: "boot" }, _("Choosing 40 pairs for you", "正在为你挑这 40 组")));
    try {
      const n = (me.sets.at(-1)?.n || 0) + 1;
      me.prof.startedAt ||= Date.now();
      const p = await ask("plan", taste({ seed: (me.prof.startedAt % 1e9) + n * 7919, size: SIZE, face: face.k }));
      if (my !== view.token) return;
      cur = newSet({ f: face.k, plan: p });
      save();
    } catch {
      return page(
        sec(
          h("h1", {}, _("The library didn't load", "图库没有加载出来")),
          h("p", {}, _("Check your connection and reload the page.", "请检查网络后刷新页面。")),
        ),
      );
    }
  }
  const s = cur;
  put(
    $("#main"),
    arena({
      plan: s.plan,
      rows: s.rows,
      slots: () => s.plan.length,
      marks: true,
      undo: undo(s),
      exit: () => go("today"),
      pick: record(s),
      ask: (i, q) =>
        q.k === "d"
          ? _("Slow down. Which would you want to see every day?", "慢一点。如果以后每天都要看见它，你选哪一件？")
          : i
            ? ""
            : _("Which one pulls you? Don't think.", "哪张更吸引你？别多想。"),
      more: async () => {
        s.done = true;
        save();
        go("done");
        return false;
      },
    }),
  );
}
const num = (k) => _(["", "first", "second", "third"][k], "零一二三"[k]);
export async function viewDone() {
  const s = me.sets.filter((s) => s.done).at(-1),
    my = view.token;
  if (!s) return go("today");
  await loadLib();
  if (my !== view.token) return;
  const D = s.rows.filter((r) => r.c < 2),
    bets = D.filter(T.isBet),
    hit = (r) => r.p > 0.5 === (r.c === 0),
    k = bets.filter(hit).length,
    all = T.blind(hist()),
    q = ready(),
    cv = h("canvas", { role: "img", "aria-label": _("This round's strand", "这一轮的色带") }),
    box = h("div");
  page(
    h("div", { class: "sw short" }, cv),
    sec(
      h("h1", {}, _(`${D.length} more stripes`, `又长出 ${D.length} 道`)),
      bets.length
        ? h(
            "p",
            {},
            _(
              `Before you started, I wrote down which you'd pick in ${bets.length} pairs. I got ${k}. All together: ${all.k} of ${all.n}.`,
              `开始之前，我就押好了 ${bets.length} 组你会选哪张，押中 ${k} 组。累计 ${all.n} 组押中 ${all.k} 组。`,
            ),
          )
        : h(
            "p",
            {},
            _(
              "I'm still getting to know you. From the next round I'll bet on your picks.",
              "我还在认识你。下一轮开始，我会先押你选哪张。",
            ),
          ),
      h(
        "div",
        { class: "row" },
        q ? btn(_(`Open the ${num(q)} seal`, `拆第${num(q)}道封条`), "#profile") : null,
        btn(_("Another round", "再来一轮"), "#choose", q),
        btn(_("Enough for today", "今天到这儿"), "#today", true),
      ),
    ),
    bets.length
      ? sec(
          h(
            "h2",
            {},
            k === bets.length
              ? _("You didn't fool me once", "一组都没骗过我")
              : _(
                  `You fooled me ${bets.length - k === 1 ? "once" : bets.length - k + " times"}`,
                  `你骗过我 ${bets.length - k} 次`,
                ),
          ),
          h(
            "div",
            { class: "bets full" },
            bets.map((r) =>
              h(
                "div",
                {},
                thumb(r.a, null, r.c === 0 ? "" : "no"),
                thumb(r.b, null, r.c === 1 ? "" : "no"),
                h("b", {}, hit(r) ? _("called it", "押中") : _("missed", "押错")),
              ),
            ),
          ),
        )
      : null,
    sec(h("h2", {}, _("What you kept this round, and where it's from", "这一轮你留下的，来自哪里")), box),
  );
  strand(cv, D, { grow: true });
  works(box, D.map((r) => (r.c ? r.b : r.a)).reverse());
  read().catch(() => {});
}
