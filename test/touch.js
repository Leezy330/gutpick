// Fingers and keys: hold a picture on a phone, treasure from the keyboard, press "neither" all the way, a museum of one. node test/touch.js
import { open, ok, shot } from "./lib.js";
const me = (p) => p.evaluate(() => JSON.parse(localStorage["gutpick:v1"] || '{"sets":[],"prof":{}}')),
  ids = (p) => p.$$eval("#pair img", (e) => e.map((x) => +/(\d+)\.avif/.exec(x.src)[1])),
  next = (p, was) =>
    p.waitForFunction(
      (s) =>
        !document.querySelector("#pair") ||
        (document.querySelector("#pair.in") &&
          [...document.querySelectorAll("#pair img")].map((x) => +/(\d+)\.avif/.exec(x.src)[1]).join() !== s),
      was.join(),
    );
async function phone() {
  const { p, ctx, errors, url, close } = await open({ mobile: true, lang: "zh" });
  await p.goto(url);
  await p.waitForSelector("#pair.in");
  const cdp = await ctx.newCDPSession(p),
    finger = async (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] }),
    at = async (s) => {
      const r = await (await p.$(s)).boundingBox();
      return [r.x + r.width / 2, r.y + r.height / 2];
    };
  // hold, then treasure
  let a = await ids(p),
    q = await at("#pair .side:first-child .pic");
  await finger("touchStart", ...q);
  await p.waitForSelector(".bubble", { timeout: 3000 });
  await finger("touchEnd");
  await p.waitForTimeout(350);
  ok(
    !!(await p.$(".bubble")) && !(await me(p)).sets.length,
    "holding a finger opens the two choices and picks nothing",
  );
  await shot(p, "touch-hold");
  await p.tap(".bubble button:first-child");
  await next(p, a);
  ok((await me(p)).prof.love.join() === String(a[0]), "treasured with a finger");
  // hold, then tap beside it: nothing happens
  a = await ids(p);
  q = await at("#pair .side:last-child .pic");
  await finger("touchStart", ...q);
  await p.waitForSelector(".bubble", { timeout: 3000 });
  await finger("touchEnd");
  await p.touchscreen.tap(195, 20);
  await p.waitForTimeout(300);
  ok(
    !(await p.$(".bubble")) && (await me(p)).sets[0].rows.length === 1 && (await ids(p)).join() === a.join(),
    "a tap elsewhere closes them, and that tap picks nothing",
  );
  // a quick tap still picks
  await p.waitForTimeout(400);
  await p.touchscreen.tap(...q);
  await next(p, a);
  ok((await me(p)).sets[0].rows[1].c === 1, "a quick tap picks");
  ok(!errors.length, "phone: no errors " + errors.join(" "));
  await close();
}
async function keys() {
  const { p, errors, url, close } = await open({ lang: "en" });
  await p.goto(url);
  await p.waitForSelector("#pair.in");
  let a = await ids(p);
  await p.keyboard.press("Shift+ArrowRight");
  await next(p, a);
  ok((await me(p)).prof.love.join() === String(a[1]), "Shift and an arrow treasures from the keyboard");
  for (let i = 0; i < 60 && (await p.$("#pair")); i++) {
    a = await ids(p);
    if (a.length < 2) break;
    await p.keyboard.press("ArrowDown");
    await next(p, a).catch(() => {});
  }
  await p.waitForTimeout(1500);
  const n = (await me(p)).sets[0].rows.length;
  ok(n >= 38 && n <= 44, `"neither" every time still ends, after ${n} pairs`);
  await shot(p, "neither-all", true);
  // a museum of one picture
  await p.evaluate(() => (location.hash = "rooms"));
  await p.waitForTimeout(2500);
  await shot(p, "rooms-one");
  ok(!errors.length, "keys: no errors " + errors.join(" "));
  await close();
}
await Promise.all([phone(), keys()]);
