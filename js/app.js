// Start-up and routing.
import {
  _,
  nm,
  h,
  $,
  put,
  W,
  me,
  lang,
  setLang,
  restore,
  loadMeta,
  loadLib,
  opened,
  read,
  ask,
  view,
  say,
  page,
  sec,
  btn,
  libOk,
  made,
} from "./base.js";
import { viewQuick, viewGuess, viewResult, viewFriend, viewGuessFriend, viewChoose, viewDone } from "./pick.js";
import { viewProfile, grow } from "./profile.js";
import { viewTaste } from "./taste.js";
import { viewJudge } from "./judge.js";
import { viewToday, viewDiscover, viewMuseum, viewRooms, viewStudio, viewCredits } from "./pages.js";
import { viewMap } from "./map.js";

export const REPO = "https://github.com/Leezy330/gutpick";
const V = {
  today: viewToday,
  quick: () => viewQuick(),
  guess: viewGuess,
  result: viewResult,
  choose: viewChoose,
  done: viewDone,
  profile: viewProfile,
  self: viewGuess, // the old word page
  taste: viewTaste,
  judge: viewJudge,
  discover: viewDiscover,
  map: viewMap,
  museum: viewMuseum,
  rooms: viewRooms,
  studio: viewStudio,
  credits: viewCredits,
};
const NAV = () => [
  ["today", _("Pick", "选图")],
  ["museum", _("Museum", "美术馆")],
  ["discover", _("Discover", "发现")],
  ["map", _("Map", "地图")],
  ["profile", _("Profile", "档案")],
  ["judge", _("Judge", "识图")],
  ["studio", _("Studio", "委托")],
  ["taste", "TASTE.md"],
];
function chrome(k) {
  put(
    $("#nav"),
    NAV().map(([p, t]) => h("a", { href: "#" + p, "aria-current": p === k ? "page" : null }, t)),
  );
  $("#nav").setAttribute("aria-label", _("Pages", "页面"));
  const on = $("#nav [aria-current]"),
    nav = $("#nav");
  if (on) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2; // keep the open page in sight on phones
  put(
    $("#lang"),
    h("a", { href: REPO, target: "_blank", rel: "noopener" }, "GitHub"),
    h(
      "button",
      {
        lang: lang === "zh" ? "en" : "zh-CN",
        onclick: () => {
          setLang(lang === "zh" ? "en" : "zh");
          route();
        },
      },
      lang === "zh" ? "English" : "中文",
    ),
  );
  put(
    $("#about"),
    h(
      "span",
      {},
      W
        ? _(
            `${W.live.toLocaleString("en")} images, ${W.cats.length} domains`,
            `图库 ${W.live} 件，${W.cats.length} 个领域`,
          )
        : "",
    ),
    h("a", { href: "#credits" }, _("Image credits and licences", "图片出处与许可")),
    h("a", { href: REPO, target: "_blank", rel: "noopener" }, _("Source code", "源代码")),
  );
  document.title = lang === "zh" ? "Gutpick 审美基因：选图，看见你的审美" : "Gutpick: pick pictures, see your taste";
}
function route() {
  const [, k, , code] = /^#(\w+)(=(.*))?$/.exec(location.hash) || [],
    key = code ? k : V[k] ? k : "today";
  view.token++;
  document.querySelectorAll(".tip,dialog").forEach((e) => e.remove());
  $("#msg").hidden = true;
  chrome(["result", "done", "choose", "guess", "self"].includes(key) ? "today" : key === "rooms" ? "museum" : key);
  open(code && k === "m" ? viewFriend : code && k === "g" ? viewGuessFriend : V[key], code);
  scrollTo(0, 0);
}
const offline = () => {
  document.body.className = "";
  page(
    sec(
      h("h1", {}, _("The library didn't load", "图库没有加载出来")),
      h(
        "p",
        {},
        _("Check your connection, then try again. Your picks are safe.", "请检查网络，再试一次。你选过的都还在。"),
      ),
      h(
        "div",
        { class: "row" },
        btn(_("Try again", "再试一次"), () => location.reload()),
      ),
    ),
  );
};
async function open(show, code) {
  const my = view.token;
  try {
    await show(code);
  } catch (e) {
    if (my !== view.token) return;
    if (!libOk()) return offline();
    throw e;
  }
}
async function boot() {
  setLang(lang);
  chrome();
  $("#boot").textContent = _("One moment", "请稍等");
  try {
    await loadMeta();
  } catch {
    return offline();
  }
  restore();
  route();
  addEventListener("hashchange", route);
  if (opened(3))
    loadLib()
      .then(read)
      .then((A) => A && grow(A))
      .catch(() => {});
}
boot();
