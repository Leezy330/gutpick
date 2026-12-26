// The whole first visit: landing → 30 pairs → guess → result → card → friend link → guess mode → next round.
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
await picks(p, 24, like);
ok((await p.evaluate(() => JSON.parse(localStorage["gutpick:v1"]).sets[0].rows.length)) >= 24, "24 picks saved");
await p.waitForSelector("#pair.in");
await shot(p, "2-bets-" + tag);
await picks(p, 6, like);
await p.waitForSelector(".cloud");
ok(true, "asks what you think before the reveal");
await shot(p, "3-guess-" + tag);
await p.click(".cloud button:nth-child(11)");
await p.click(".cloud button:nth-child(2)");
await p.click(".btn");
await p.waitForSelector(".bars.fam");
await p.waitForTimeout(1700);
await shot(p, "4-result-" + tag, true);
const top = await p.$$eval(".bars.fam>div>span", (e) => e.slice(0, 3).map((x) => x.textContent)),
  names = [...love].map((j) => S.meta.families[j][lang]);
ok(
  names.some((n) => top.some((t) => t.startsWith(n))),
  `result finds a loved family in its top 3: ${top.join(" / ")}`,
);
await p.click(".row .btn:nth-child(1)");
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
await p.click(".row .btn:nth-child(2)");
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
await f.waitForSelector(".cloud");
await f.click(".cloud button:nth-child(1)");
await f.click(".btn");
await f.waitForFunction(
  () =>
    /24/.test(document.querySelector("h1")?.textContent) ||
    /same|一模一样/.test(document.querySelector("h1")?.textContent),
);
await f.waitForTimeout(1600);
const cmp = await f.textContent("h1");
ok(/same|一模一样/.test(cmp), "identical picks compare as identical: " + cmp);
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
await p.keyboard.press("z");
await p.waitForTimeout(400);
ok((await p.evaluate(() => JSON.parse(localStorage["gutpick:v1"]).sets[1].rows.length)) === 2, "undo removes one pick");
for (const bad of ["#m=xxxx", "#m=AQ", "#g=%%%", "#nope"]) {
  await p.evaluate((b) => {
    location.hash = b;
  }, bad);
  await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.querySelector("#main").textContent.length > 5), "bad link handled: " + bad);
}
ok(!errors.length, "no errors " + errors.join("\n"));
await close();
