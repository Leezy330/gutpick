// Every page with a simulated, fully opened profile. node test/pages.js [mobile] [zh] [dark] [page…]
import { open, ok, shot, sheet } from "./lib.js";
import { engine, REC } from "../js/core.js";
import fs from "node:fs";
const A = process.argv.slice(2),
  mobile = A.includes("mobile"),
  lang = A.includes("zh") ? "zh" : "en",
  dark = A.includes("dark"),
  list = A.filter((x) => !["mobile", "zh", "dark"].includes(x)),
  pages = list.length
    ? list
    : [
        "today",
        "result",
        "profile",
        "taste",
        "judge",
        "discover",
        "map",
        "museum",
        "rooms",
        "studio",
        "credits",
        "guess",
        "done",
      ],
  tag = `${lang}${mobile ? "-m" : ""}${dark ? "-d" : ""}`;
export async function simulate(rounds, seed = 5) {
  const S = sheet(),
    T = await import("../js/core.js"),
    get = async (n) =>
      n === "meta.json" ? S.meta : new Uint8Array(fs.readFileSync(new URL("../data/" + n, import.meta.url))),
    run = engine(get),
    R = T.rng(seed),
    L = T.library(S.meta, S.lib, S.feat),
    taste = Array.from({ length: 12 }, () => (R() - 0.5) * 2.6),
    ax = Array.from({ length: 16 }, () => (R() - 0.5) * 1.1),
    u = (i) => {
      let s = L.F[i * L.cols] * 0.3;
      for (let j = 0; j < 16; j++) s += ax[j] * L.F[i * L.cols + 1 + j] * 0.5;
      return s + (L.st[i] >= 0 && L.fam[L.st[i]] >= 0 ? taste[L.fam[L.st[i]]] : 0);
    },
    sets = [],
    hist = [];
  const pick = (q) => {
    const r = {
      k: q.k,
      a: q.a,
      b: q.b,
      p: q.p ?? null,
      c: R() < T.sig(u(q.a) - u(q.b)) ? 0 : 1,
      t: (900 + R() * 1800) | 0,
      s: 1,
    };
    hist.push(r);
    return r;
  };
  const q = S.quick.decks[0],
    p0 = q.pairs.map(([a, b]) => ({ k: "l", a, b })),
    r0 = p0.map(pick),
    bets = await run("bets", { hist, pool: q.pool, n: 6 });
  sets.push({ n: 1, day: "2026-01-01", q: 0, plan: [...p0, ...bets], rows: [...r0, ...bets.map(pick)], done: true });
  for (let n = 2; n <= rounds; n++) {
    const plan = await run("plan", { hist, seed: n * 991, size: 40 });
    sets.push({ n, day: "2026-01-0" + (n % 9), f: -1, plan, rows: plan.map(pick), done: true });
  }
  return {
    prof: {
      startedAt: 1,
      love: [...new Set(hist.filter((r) => r.c < 2).map((r) => (r.c ? r.b : r.a)))]
        .sort((a, b) => u(b) - u(a))
        .slice(0, 14),
      ban: [...new Set(hist.flatMap((r) => [r.a, r.b]))].sort((a, b) => u(a) - u(b)).slice(0, 5),
      guess: { fams: [0], n: 30 },
      words: [0, 1, 22],
      never: [29, 36],
      beliefs: { sat: 15, warm: 65, minimal: 85, nature: 65, light: 65 },
      wordsN: 70,
      seals: rounds > 6 ? { 1: 1, 2: 1, 3: 1 } : {},
    },
    sets,
  };
}
if (process.argv[1].endsWith("pages.js")) {
  const { p, errors, url, close } = await open({ mobile, lang, dark }),
    D = await simulate(9);
  await p.addInitScript((d) => {
    if (!localStorage["gutpick:v1"]) localStorage["gutpick:v1"] = d;
  }, JSON.stringify(D));
  await p.goto(url);
  for (const k of pages) {
    await p.evaluate((k) => {
      location.hash = k;
    }, k);
    await p.waitForTimeout(k === "rooms" ? 2600 : 900);
    await p
      .waitForFunction(() => !document.querySelector("#boot"), { timeout: 40000 })
      .catch(() => ok(false, k + " never finished loading"));
    if (k === "judge") {
      await p.setInputFiles(
        "input[type=file]",
        [0, 1, 2].map((i) => new URL(`../img/0/${100 + i * 7}.avif`, import.meta.url).pathname),
      );
      await p.waitForSelector(".judged article", { timeout: 60000 }).catch(() => ok(false, "judge produced nothing"));
    }
    if (k === "map" || k === "discover") await p.waitForTimeout(900);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(wide <= 1, `${tag} ${k}: nothing sticks out sideways (${wide})`);
    const other = await p.evaluate((l) => {
      const t = document.querySelector("#main").innerText.replace(/\S+\.(md|mdc|css|json)/g, "");
      return l === "en" ? (t.match(/[\u4e00-\u9fff]{2,}/g) || []).slice(0, 6) : [];
    }, lang);
    if (other.length) console.log("     Chinese text on the English page:", other.join(" | "));
    await shot(p, `p-${k}-${tag}`, !["map", "rooms"].includes(k));
  }
  ok(!errors.length, tag + " no errors " + [...new Set(errors)].slice(0, 6).join("\n"));
  await close();
}
