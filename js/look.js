// One picture, large. Treasure it, ban it, or walk on to the ones most like it.
import { _, h, put, feel, mark, thumb, credit, caption, ask, banned, here, say, loved, rec, T } from "./base.js";

const svg = (d) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  e.setAttribute("viewBox", "0 0 24 24");
  e.setAttribute("aria-hidden", "true");
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", d);
  e.append(p);
  return e;
};
const HEART =
    "M12 20.3C5.2 15.6 3 12.2 3 8.9 3 6.2 5.1 4.2 7.6 4.2c1.8 0 3.4 1 4.4 2.7 1-1.7 2.6-2.7 4.4-2.7C18.9 4.2 21 6.2 21 8.9c0 3.3-2.2 6.7-9 11.4Z",
  NEVER = "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM6 6l12 12";
export const LOVE = () => _("Treasure", "珍藏"),
  BAN = () => _("Never again", "别再出现");

// The two buttons that belong to every picture. on(v) is told what the picture is now: 1, -1 or 0
export function acts(i, on, set = (v) => mark(i, feel(i) === v ? 0 : v)) {
  const one = (v, d, t, did) =>
      h(
        "button",
        {
          class: v > 0 ? "love" : "ban",
          title: t,
          onclick: (e) => {
            e.stopPropagation();
            set(v);
            paint();
            if (feel(i) === v) tell(v);
            on?.(feel(i));
          },
        },
        svg(d),
        h("span", {}, t),
      ),
    box = h("div", { class: "acts", "data-i": i }, one(1, HEART, LOVE()), one(-1, NEVER, BAN())),
    paint = () => {
      const f = feel(i);
      box.children[0].setAttribute("aria-pressed", String(f > 0));
      box.children[1].setAttribute("aria-pressed", String(f < 0));
      box.children[0].lastChild.textContent = f > 0 ? _("Treasured", "已珍藏") : LOVE();
      box.children[1].lastChild.textContent = f < 0 ? _("Gone for good", "不再出现") : BAN();
    };
  box.paint = paint;
  paint();
  return box;
}
let taught = 0;
function tell(v) {
  // the first time each button is used, say what it did
  if (taught & (v > 0 ? 1 : 2)) return;
  taught |= v > 0 ? 1 : 2;
  say(
    v > 0
      ? _(
          `It hangs in your museum now. ${loved().length} there so far.`,
          `已挂进你的美术馆，现在有 ${loved().length} 件。`,
        )
      : _("You won't see that one again.", "这张以后不会再出现。"),
  );
}

/* ---------- pictures on a page: every one opens ---------- */
export const shot = (i, list, alt, cls) =>
  h(
    "button",
    {
      class: "shot",
      "data-i": i,
      "data-feel": feel(i),
      "aria-label": alt || _("Look closer", "看大图"),
      onclick: () => look(i, list),
    },
    thumb(i, "", cls),
  );
const felt = (i) => dispatchEvent(new CustomEvent("felt", { detail: { i } }));
// a gallery with captions. Call it again on the same box with add = true to hang more
export async function works(box, ids, add) {
  ids = here(ids);
  if (!add) {
    box.className = "full grid";
    box.replaceChildren();
    box.list = [];
  }
  const list = box.list;
  list.push(...ids);
  const C = await Promise.all(ids.map((i) => credit(i).catch(() => null)));
  box.append(
    ...ids.map((i, k) =>
      h(
        "figure",
        {},
        h(
          "div",
          { class: "frame" },
          shot(i, list, typeof C[k]?.t === "string" ? C[k].t : null),
          acts(i, () => felt(i)),
        ),
        h("figcaption", {}, C[k] ? caption(i, C[k]) : null),
      ),
    ),
  );
}
// a wall: pictures edge to edge, no words
export const wall = (ids, cls = "") => {
  ids = here(ids);
  return h(
    "div",
    { class: "wall full " + cls },
    ids.map((i) =>
      h(
        "div",
        { class: "frame", style: `--a:${T.aspect(rec(i)[3]).toFixed(3)}` },
        shot(i, ids),
        acts(i, () => felt(i)),
      ),
    ),
  );
};

let box = null;
export function look(i, list = [i]) {
  const trail = [];
  let at = i,
    run = 0;
  const pic = h("div", { class: "lk-pic" }),
    txt = h("div", { class: "lk-txt" }),
    near = h("div", { class: "lk-near" }),
    step = (d) => {
      const l = here(list),
        k = l.indexOf(at);
      if (k >= 0 && l[k + d] != null) open(l[k + d]);
    },
    back = h(
      "button",
      { class: "lk-back", onclick: () => trail.length && open(trail.pop(), true) },
      _("Back", "返回上一张"),
    );
  async function open(j, plain) {
    if (!plain && j !== at && !list.includes(j)) trail.push(at);
    at = j;
    const me = ++run;
    back.hidden = !trail.length;
    put(pic, thumb(j));
    const a = acts(j, () => {
      pic.classList.toggle("off", feel(j) < 0);
      felt(j);
    });
    pic.classList.toggle("off", feel(j) < 0);
    const cap = h("p", { class: "lk-cap" });
    put(txt, a, cap, back);
    put(near);
    credit(j)
      .then((c) => run === me && cap.append(...caption(j, c)))
      .catch(() => {});
    const ids = await ask("near", { i: j, n: 8, ban: banned() }).catch(() => []);
    if (run !== me || !ids.length) return;
    put(
      near,
      h("h3", {}, _("Most like this one", "和它最像的")),
      h(
        "div",
        { class: "lk-row" },
        ids.map((x) =>
          h(
            "button",
            { class: "shot", "data-feel": feel(x), "aria-label": _("Look closer", "看大图"), onclick: () => open(x) },
            thumb(x, ""),
          ),
        ),
      ),
    );
    near.querySelectorAll("img").forEach((m) => (m.loading = "eager"));
  }
  box?.close();
  const d = (box = h(
    "dialog",
    {
      class: "look",
      "aria-label": _("Picture", "作品"),
      onclose: () => {
        d.remove();
        if (box === d) box = null;
      },
      onclick: (e) => {
        if (e.target === d || e.target === pic) d.close();
      },
      onkeydown: (e) => {
        const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (s) step(s);
      },
    },
    h("button", { class: "x", "aria-label": _("Close", "关闭"), onclick: () => d.close() }, "×"),
    h("div", { class: "lk" }, pic, h("div", { class: "lk-side" }, txt, near)),
  ));
  document.body.append(d);
  d.showModal();
  open(i, true);
}
// keep every copy of the picture on the page in step
addEventListener("felt", ({ detail: { i } }) => {
  for (const e of document.querySelectorAll(`.shot[data-i="${i}"]`)) e.dataset.feel = feel(i);
  for (const e of document.querySelectorAll(`.acts[data-i="${i}"]`)) e.paint?.();
});
