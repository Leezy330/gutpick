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
  works,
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
} from "./base.js";
import {
  DECK,
  encode,
  decode,
  quickSet,
  myCode,
  topFams,
  typeOf,
  card,
  sharePost,
  blob,
  site,
  cleanName,
} from "./share.js";

const SIZE = 40,
  BETS = 6;
let quick = null,
  cur = null,
  A = null;
const getQuick = async () => (quick ||= await (await fetch(new URL("../data/quick.json", import.meta.url))).json());
export const friend = { code: null }; // set while you are answering someone's challenge

/* ---------- the arena: two images, one decision ---------- */
function arena(o) {
  // o: {plan, rows, slots, ask(i), pick(q,c,t), undo, tie, exit, intro, more}
  const my = view.token,
    st = { lock: true, shown: 0, hold: 0 },
    choose = (c) => pick(c);
  const pic = (k) =>
    h("button", {
      "aria-label": k
        ? _("Pick the right or lower one", "选右边或下面这件")
        : _("Pick the left or upper one", "选左边或上面这件"),
      onclick: () => choose(k),
    });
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
            if (o.rows.length) {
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
      h("div", {}, un),
      bar,
      h(
        "div",
        {},
        o.tie && h("button", { onclick: () => choose(2) }, _("Can't decide", "难分高下"), h("kbd", {}, "↓")),
        o.exit && h("button", { onclick: o.exit }, _("Leave", "退出")),
      ),
    ),
  );
  const ticks = () => {
    bar.setAttribute(
      "aria-label",
      _(`Pair ${o.rows.length + 1} of ${o.slots}`, `第 ${o.rows.length + 1} 组，共 ${o.slots} 组`),
    );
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
        if (bar.isConnected)
          paintStrand(
            x,
            w,
            H,
            o.rows.map((r) => (r.c > 1 ? { ...r, c: 0 } : r)),
            { slots: o.slots, gap: 1 },
          );
      })
      .catch(() => {});
  };
  const fit = () => {
    const c = [...pair.querySelectorAll("img")];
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
    clearTimeout(st.hold);
    const run = (st.run = {});
    if (i >= o.plan.length) {
      const more = await o.more?.();
      if (view.token !== my) return;
      if (!more) return;
    }
    const q = o.plan[i];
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
      const e = im.cloneNode();
      e.alt = _(`Option ${k + 1}`, `选项 ${k + 1}`);
      e.draggable = false;
      pair.children[k].replaceChildren(e);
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
  function pick(c) {
    if (st.lock || (c === 2 && !o.tie)) return;
    st.lock = true;
    o.pick(o.plan[o.rows.length], c, Math.round(performance.now() - st.shown));
    pair.className = "lrn"[c];
    ticks();
    setTimeout(() => {
      if (view.token === my) show();
    }, 240);
  }
  arena.keys = (e) => {
    const f = {
      ArrowLeft: () => choose(0),
      ArrowRight: () => choose(1),
      ArrowDown: () => choose(2),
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
const record = (s) => (q, c, t) => {
  s.rows.push({ k: q.k, a: q.a, b: q.b, c, p: q.p ?? null, t, s: Date.now() });
  save();
};
const undo = (s) => () => {
  s.rows.pop();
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
    fresh = !me.sets.includes(s);
  ask("warm").catch(() => {});
  const intro =
    first && fresh
      ? h(
          "div",
          { class: "hello" },
          h("h1", {}, _("You don't like what you think you like.", "你喜欢的，和你以为的不一样。")),
          h(
            "p",
            {},
            _(
              "Pick the one that pulls you. 30 pairs, about a minute, no names, brands or prices. Then see your real taste, and hand it to your AI.",
              "哪张更吸引你，就点哪张。30 组，约一分钟，看不到作者、品牌和价格。选完就能看到你真正的审美，还能交给你的 AI。",
            ),
          ),
        )
      : null;
  put(
    main,
    arena({
      plan: s.plan,
      rows: s.rows,
      slots: DECK + BETS,
      intro,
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
          : i === DECK
            ? _("I've written down which one you'll pick for these last six.", "最后六组，我已经押好你会选哪张。")
            : "",
      pick: (q, c, t) => {
        if (!me.sets.includes(s)) {
          s.n = (me.sets.at(-1)?.n || 0) + 1;
          s.day = day();
          s.done = false;
          me.sets.push(s);
          me.prof.startedAt ||= Date.now();
        }
        record(s)(q, c, t);
      },
      undo: undo(s),
      tie: false,
      exit: first ? null : () => go("today"),
      more: async () => {
        if (s.plan.length > DECK || s.rows.length >= DECK + BETS) return (finishQuick(s), false);
        try {
          const b = await Promise.race([
            ask("bets", { hist: hist(), pool: Q.decks[s.q].pool, n: BETS }),
            new Promise((ok, no) => setTimeout(no, 15000)),
          ]);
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
  if (me.prof.guess || me.sets.filter((x) => x.done).length > 1) go(friend.code ? "m=" + friend.code : "result");
  else go("guess");
}

/* before the reveal: what do you think you like? */
export function viewGuess() {
  if (!quickSet()) return go("today");
  const pick = [],
    next = btn(_("Show me what I picked", "看看我选了什么"), () => {
      me.prof.guess = { fams: pick.slice(), at: Date.now(), n: made().length };
      save();
      go(friend.code ? "m=" + friend.code : "result");
    });
  next.disabled = true;
  page(
    sec(
      h("h1", {}, _("Before you see it: which one is you?", "先别看结果：你觉得自己是哪种？")),
      h(
        "p",
        {},
        _(
          "Choose the style you'd say you like. Up to two, the strongest first.",
          "选你会说自己喜欢的风格。最多两个，最像的先点。",
        ),
      ),
      h(
        "div",
        { class: "cloud full" },
        W.families.map((f, j) =>
          h(
            "button",
            {
              "aria-pressed": "false",
              onclick: (e) => {
                const i = pick.indexOf(j);
                if (i >= 0) pick.splice(i, 1);
                else if (pick.length < 2) pick.push(j);
                else return say(_("Two at most. Tap one again to drop it.", "最多两个，再点一下可以取消。"));
                e.currentTarget.setAttribute("aria-pressed", String(pick.includes(j)));
                next.disabled = !pick.length;
              },
            },
            nm(f),
          ),
        ),
      ),
      h(
        "div",
        { class: "row" },
        next,
        h(
          "button",
          {
            onclick: () => {
              me.prof.guess = { fams: [], at: Date.now(), n: made().length };
              save();
              go(friend.code ? "m=" + friend.code : "result");
            },
          },
          _("I honestly don't know", "真说不上来"),
        ),
      ),
    ),
  );
}

/* ---------- the result ---------- */
export async function viewResult() {
  const s = quickSet();
  if (!s) return go("today");
  const my = view.token;
  page(h("div", { id: "boot", class: "dim" }, _("Reading your picks", "正在读你的选择")));
  await loadLib();
  A = await read().catch(() => null);
  if (my !== view.token) return;
  if (!A)
    return page(
      sec(
        h("h1", {}, _("Not enough picks to read yet", "选择还不够，读不出来")),
        btn(_("Pick some more", "再选几组"), "#choose"),
      ),
    );
  const D = made(),
    n = D.length,
    F = topFams(A.fams.map((f) => f?.p)),
    ty = typeOf(A.fams.map((f) => f?.p)),
    said = me.prof.guess?.fams || [],
    name = (j) => nm(W.families[j]),
    bets = s.rows.filter(T.isBet),
    hit = bets.filter((r) => r.p > 0.5 === (r.c === 0)).length,
    k = A.crowdRaw,
    cv = h("canvas", { role: "img", "aria-label": _("Your picks as a strand of colour", "你的选择连成的色带") });
  const same = said.includes(ty.top),
    rank = said.length ? F.findIndex((x) => x.j === said[0]) + 1 : 0,
    box = h("div");
  const bar = (x) =>
    h(
      "div",
      { class: x.j === ty.top ? "hot" : "" },
      h("span", {}, name(x.j), said.includes(x.j) ? h("em", {}, _("you said", "你说的")) : null),
      dev(x.p),
      h("b", {}, pct(x.p)),
    );
  page(
    h("div", { class: "sw short" }, cv),
    h(
      "section",
      { class: "w st" },
      h(
        "h1",
        {},
        !said.length
          ? _(`Your gut picks ${name(ty.top)}`, `你的直觉选的是${name(ty.top)}`)
          : same
            ? _(`You said ${name(ty.top)}, and your gut agrees`, `你说自己是${name(ty.top)}，直觉也这么说`)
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
      h(
        "div",
        { class: "row" },
        btn(_("Get my share card", "生成分享卡"), () => shareCard(A)),
        btn(_("Challenge a friend", "考考朋友"), () => challenge(), true),
        btn(_("Give it to my AI", "交给我的 AI"), "#taste", true),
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
                `It's a sketch. ${n} picks can find a strong pull, but the middle of the list will still move. After 240 you get the full reading: 16 scales, five parts of life, and how far off you were about yourself.`,
                `这只是草图。${n} 次选择能看出强烈的偏好，排在中间的还会变。选满 240 次，能看到完整档案：十六把尺、五个生活场景，以及你对自己的判断差了多少。`,
              )
            : _(`Based on ${n} picks.`, `依据 ${n} 次选择。`),
        ),
        btn(_("Keep going", "继续选"), "#choose", true),
      ),
    ),
    sec(h("h2", {}, _("What you kept, and who made it", "你留下的，和它们的作者")), box),
  );
  strand(cv, D, { grow: true });
  works(
    box,
    s.rows.filter((r) => r.c < 2).map((r) => (r.c ? r.b : r.a)),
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
        "Made only of the colours you picked, so there are no photographers' images in it and it's yours to post.",
        "卡片只用你选出的颜色，里面没有别人的照片，可以放心发。",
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
    theirs = pairs.map(([a, b], i) => ({ a, b, c: f.picks[i] }));
  if (!mine) {
    friend.code = code;
    page(
      h("div", { class: "sw short" }, cv),
      sec(
        h("h1", {}, _(`${Who} picked 24 of these blind`, `${who}盲选了 24 组`)),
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
    );
    return strand(
      cv,
      theirs.map((r) => ({ ...r })),
      { grey: true, grow: true },
    );
  }
  friend.code = null;
  const rows = mine.rows.slice(0, DECK),
    both = rows.map((r, i) => ({ r, t: f.picks[i], w: r.c })).filter((x) => x.w < 2),
    same = both.filter((x) => x.w === x.t),
    diff = both.filter((x) => x.w !== x.t),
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
    same.length
      ? sec(
          h("h2", {}, _("You both kept these", "你们都留下的")),
          h(
            "div",
            { class: "th full" },
            same.map((x) => thumb(win(x.r, x.w))),
          ),
        )
      : null,
  );
  strand(
    cv,
    both.map((x) => ({ ...x.r, c: x.w === x.t ? x.w : 1 - x.w })),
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
    R = T.rng(f.picks.reduce((s, c, i) => (s * 2 + c) & 0xffffff, 7)),
    ix = Array.from({ length: DECK }, (_, i) => i)
      .sort(() => R() - 0.5)
      .slice(0, 10),
    plan = ix.map((i) => ({ k: "g", a: Q.decks[f.deck].pairs[i][0], b: Q.decks[f.deck].pairs[i][1], y: f.picks[i] })),
    rows = [];
  put(
    $("#main"),
    arena({
      plan,
      rows,
      slots: plan.length,
      tie: false,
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
  await loadLib().catch(() => {});
  if (!cur) {
    put($("#main"), h("div", { id: "boot" }, _("Choosing 40 pairs for you", "正在为你挑这 40 组")));
    try {
      const n = (me.sets.at(-1)?.n || 0) + 1;
      me.prof.startedAt ||= Date.now();
      const p = await ask("plan", {
        hist: hist(),
        seed: (me.prof.startedAt % 1e9) + n * 7919,
        size: SIZE,
        face: face.k,
      });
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
      slots: s.plan.length,
      tie: true,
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
export function viewDone() {
  const s = me.sets.filter((s) => s.done).at(-1);
  if (!s) return go("today");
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
              : _(`You fooled me ${bets.length - k} times`, `你骗过我 ${bets.length - k} 次`),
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
