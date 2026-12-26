// The whole first visit: landing → 30 pairs (with treasure, never again, neither) → portrait → say it yourself → card → friend link → next round.
import { open, ok, picks, shot, sheet } from "./lib.js";
const mobile = process.argv.includes("mobile"),
  lang = process.argv.includes("zh") ? "zh" : "en",
  tag = lang + (mobile ? "-m" : ""),
  { p, errors, url, close, ctx } = await open({ mobile, lang }),
  S = sheet(),
  REC = 26,
  fam = (i) => {
    const s = S.lib[i * REC + 2];
    return s === 255 ? -1 : S.meta.styles[s].fam;
  };
const love = new Set([0, 5]),
  like = (a, b) => {
    const x = love.has(fam(a)),
      y = love.has(fam(b));
    return x === y ? a % 2 : y ? 1 : 0;
  };
await p.goto(url);
await p.waitForSelector("#pair.in");
ok(await p.isVisible(".hello h1"), "landing shows the first pair and the headline");
await shot(p, "1-landing-" + tag);
const box = await p.$eval("#arena", (e) => [e.scrollHeight, innerHeight]);
ok(box[0] <= box[1], "landing fits the screen " + box);
const me = () => p.evaluate(() => JSON.parse(localStorage["gutpick:v1"])),
  now = () => p.$$eval("#pair img", (e) => e.map((x) => +/(\d+)\.avif/.exec(x.src)[1])),
  turn = (ids) =>
    p.waitForFunction(
      (s) =>
        document.querySelector("#pair.in") &&
        [...document.querySelectorAll("#pair img")].map((x) => +/(\d+)\.avif/.exec(x.src)[1]).join() !== s,
      ids.join(),
    );
await picks(p, 3, like);
// treasure one: it wins the pair and is remembered
const [a, b] = await now();
await p.click("#pair .side:nth-child(2) .love");
await p.waitForTimeout(150);
await shot(p, "1b-treasured-" + tag);
await turn([a, b]);
let M = await me();
ok(M.prof.love.join() === String(b) && M.sets[0].rows.at(-1).c === 1, "treasuring a picture picks it and keeps it");
// never again, by holding the picture
const [c, d0] = await now(),
  r = await (await p.$("#pair .side:first-child .pic")).boundingBox();
await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
await p.mouse.down();
await p.waitForSelector(".bubble");
await shot(p, "1c-hold-" + tag);
await p.mouse.up();
await p.click(".bubble button:nth-child(2)");
await turn([c, d0]);
M = await me();
ok(
  M.prof.ban.join() === String(c) && M.sets[0].rows.at(-1).c === 1,
  "holding a picture bans it, and the other one wins",
);
await p.keyboard.press("z");
await p.waitForFunction((i) => document.querySelector("#pair.in img")?.src.includes(`/${i}.avif`), c);
ok(!(await me()).prof.ban.length, "undo brings a banned picture back");
await p.click("#pair .side:first-child .ban");
await turn([c, d0]);
// neither
const n0 = await now();
await p.click("#neither");
await turn(n0);
ok((await me()).sets[0].rows.at(-1).c === 4, "neither is its own answer");
await picks(p, 18, like);
ok((await me()).sets[0].rows.length >= 24, "24 answers saved");
await p.waitForSelector("#pair.in");
await shot(p, "2-bets-" + tag);
await picks(p, 6, like);
await p.waitForSelector(".portrait .wall img");
ok(true, "the portrait comes straight after the pictures, no questions in between");
await p.waitForTimeout(1200);
await shot(p, "3-portrait-" + tag, true);
await shot(p, "3-portrait-top-" + tag);
ok((await p.$$(".ways2 a")).length === 2, "two ways on: say it yourself, or keep picking");
await p.click('.ways2 a[href="#guess"]');
await p.waitForSelector(".fam4");
await p.waitForTimeout(900);
await shot(p, "3b-self-" + tag, true);
await p.click(".fam4:nth-child(11)");
await p.click(".fam4:nth-child(2)");
await p.click(".row.bar .btn");
await p.waitForFunction(() => document.querySelectorAll(".fam4").length === 10);
await p.click(".fam4:nth-child(1)");
await p.click(".row.bar .btn");
await p.waitForSelector(".bars.fam");
await p.waitForTimeout(1500);
await shot(p, "4-result-" + tag, true);
const top = await p.$$eval(".bars.fam>div>span", (e) => e.slice(0, 3).map((x) => x.textContent)),
  names = [...love].map((j) => S.meta.families[j][lang]);
ok(
  names.some((n) => top.some((t) => t.startsWith(n))),
  `result finds a loved family in its top 3: ${top.join(" / ")}`,
);
await p.click(".three ~ .row .btn:nth-child(1)");
await p.waitForSelector("dialog canvas");
await p.waitForTimeout(300);
await shot(p, "5-card-" + tag);
const px = await p.$eval("dialog canvas", (c) => [c.width, c.height]);
ok(px[0] === 1080 && px[1] === 1350, "share card is 1080×1350");
if (process.env.SHOTS) {
  const d = await p.$eval("dialog canvas", (c) => c.toDataURL("image/png"));
  (await import("node:fs")).writeFileSync(
    `${process.env.SHOTS}/card-${tag}.png`,
    Buffer.from(d.split(",")[1], "base64"),
  );
}
await p.keyboard.press("Escape");
await p.click(".three ~ .row .btn:nth-child(2)");
await p.fill("dialog input", "Mia <b>");
if (!mobile) {
  await p.click("dialog .btn");
  await p.waitForTimeout(300);
}
const code = await p.evaluate(async () => (await import("./js/share.js")).myCode("Mia"));
ok(code && code.length < 90, `challenge code is ${code?.length} characters`);
if (!mobile) ok((await p.evaluate(() => navigator.clipboard.readText())).includes("#m="), "challenge link copied");
await p.keyboard.press("Escape");
// the friend, in a fresh browser
const q = await open({ mobile, lang, base: url }),
  f = q.p;
await f.goto(url + "#m=" + code);
await f.waitForSelector(".btn");
await f.waitForTimeout(1600);
await shot(f, "6-friend-" + tag);
ok((await f.textContent("h1")).includes("Mia"), "friend sees who sent it");
await f.click(".row .btn:nth-child(2)");
await picks(f, 10, like);
await f.waitForSelector(".bets");
await shot(f, "7-guessed-" + tag, true);
const got = await f.textContent("h1");
ok(/10/.test(got), "guess mode scores: " + got);
await f.click(".row .btn:nth-child(1)");
await picks(f, 24, like);
await f.waitForSelector("#pair.in");
await picks(f, 6, like);
await f.waitForFunction(() => /24|22|23/.test(document.querySelector("h1")?.textContent || ""));
await f.waitForTimeout(1600);
const cmp = await f.textContent("h1");
ok(/2[0-3]/.test(cmp) && /24/.test(cmp), "picks compare, and a 'neither' counts as a difference: " + cmp);
await shot(f, "8-compare-" + tag, true);
ok(!q.errors.length, "friend: no errors " + q.errors.join("\n"));
await q.close();
await p.evaluate(() => {
  location.hash = "today";
});
await p.waitForSelector("#strand");
await p.waitForTimeout(400);
await shot(p, "9-today-" + tag, true);
await p.evaluate(() => {
  location.hash = "choose";
});
await picks(p, 3, like);
const P2 = (await me()).sets[1].plan.flatMap((q) => [q.a, q.b]);
ok(!P2.includes(c) && !P2.includes(b), "a banned or treasured picture is not asked again");
await p.keyboard.press("z");
await p.waitForTimeout(400);
ok((await p.evaluate(() => JSON.parse(localStorage["gutpick:v1"]).sets[1].rows.length)) === 2, "undo removes one pick");
await p.evaluate(() => {
  location.hash = "museum";
});
await p.waitForSelector(".hang figure img");
await p.waitForTimeout(600);
await shot(p, "10-museum-" + tag, true);
ok(
  (await p.$$eval(".hang .shot", (e) => e.map((x) => x.dataset.i).join())) === String(b),
  "the museum holds the treasured picture and nothing else",
);
await p.click(".hang .shot");
await p.waitForSelector(".lk-row img");
await p.waitForTimeout(900);
await shot(p, "11-look-" + tag);
await p.click(".lk-row .shot:nth-child(2)");
await p.waitForTimeout(700);
await p.click(".lk .love");
ok((await me()).prof.love.length === 2, "treasure works from the big view");
await p.keyboard.press("Escape");
for (const bad of ["#m=xxxx", "#m=AQ", "#g=%%%", "#nope"]) {
  await p.evaluate((b) => {
    location.hash = b;
  }, bad);
  await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.querySelector("#main").textContent.length > 5), "bad link handled: " + bad);
}
ok(!errors.length, "no errors " + errors.join("\n"));
await close();
