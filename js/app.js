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
  made,
} from "./base.js";
import { viewQuick, viewGuess, viewResult, viewFriend, viewGuessFriend, viewChoose, viewDone } from "./pick.js";
import { viewProfile, viewSelf, grow } from "./profile.js";
import { viewTaste } from "./taste.js";
import { viewJudge } from "./judge.js";
import { viewToday, viewDiscover, viewMap, viewMuseum, viewStudio, viewCredits } from "./pages.js";

export const REPO = "https://github.com/Leezy330/gutpick";
const V = {
  today: viewToday,
  quick: () => viewQuick(),
  guess: viewGuess,
  result: viewResult,
  choose: viewChoose,
  done: viewDone,
  profile: viewProfile,
  self: viewSelf,
  taste: viewTaste,
  judge: viewJudge,
  discover: viewDiscover,
  map: viewMap,
  museum: viewMuseum,
  studio: viewStudio,
  credits: viewCredits,
};
const NAV = () => [
  ["today", _("Pick", "选")],
  ["profile", _("Profile", "档案")],
  ["taste", "TASTE.md"],
  ["judge", _("Judge", "识图")],
  ["discover", _("Discover", "发现")],
  ["map", _("Map", "地图")],
  ["museum", _("Museum", "美术馆")],
  ["studio", _("Studio", "委托")],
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
            `${W.n.toLocaleString("en")} images, ${W.cats.length} domains, ${W.styles.length} styles`,
            `图库 ${W.n} 件，${W.cats.length} 个领域，${W.styles.length} 种风格`,
          )
        : "",
    ),
    h("a", { href: "#credits" }, _("Image credits and licences", "图片出处与许可")),
    h("a", { href: REPO, target: "_blank", rel: "noopener" }, _("Source code", "源代码")),
  );
  document.title =
    lang === "zh" ? "Gutpick 审美基因：找到你真正喜欢的东西" : "Gutpick: find out what you actually like";
}
function route() {
  const [, k, , code] = /^#(\w+)(=(.*))?$/.exec(location.hash) || [],
    key = code ? k : V[k] ? k : "today";
  view.token++;
  document.querySelectorAll(".tip,dialog").forEach((e) => e.remove());
  $("#msg").hidden = true;
  chrome(key === "result" || key === "done" || key === "choose" ? "today" : key === "self" ? "profile" : key);
  if (code && k === "m") viewFriend(code);
  else if (code && k === "g") viewGuessFriend(code);
  else V[key]();
  scrollTo(0, 0);
}
async function boot() {
  setLang(lang);
  chrome();
  $("#boot").textContent = _("One moment", "请稍等");
  try {
    await loadMeta();
  } catch {
    return page(
      sec(
        h("h1", {}, _("The library didn't load", "图库没有加载出来")),
        h("p", {}, _("Check your connection and reload the page.", "请检查网络后刷新页面。")),
      ),
    );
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
