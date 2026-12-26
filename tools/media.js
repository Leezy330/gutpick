// Pictures for the README and for posts, made from the real site. node tools/media.js demo|pages|social|three [zh]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { open, sheet } from "../test/lib.js";
import { simulate } from "../test/pages.js";
const zh = process.argv.includes("zh"),
  what = process.argv[2],
  sx = zh ? "-zh" : "",
  root = new URL("..", import.meta.url).pathname,
  tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "media-")),
  wait = (t) => new Promise((r) => setTimeout(r, t));
const S = sheet(),
  fam = (i) => {
    const s = S.lib[i * 26 + 2];
    return s === 255 ? -1 : S.meta.styles[s].fam;
  };
if (what === "demo") {
  // someone with a clear taste: pick, treasure, "never again", "neither", the portrait, the island, the museum
  const love = new Set((process.env.LOVE || "7,8").split(",").map(Number)),
    { p, url, close } = await open({ lang: zh ? "zh" : "en" }),
    F = [];
  await p.setViewportSize({ width: 960, height: 600 });
  await p.addInitScript(() => (Math.random = () => 0.55));
  await p.goto(url);
  let n = 0;
  const snap = async (ms) => {
      const f = path.join(tmp, `${String(n++).padStart(4, "0")}.png`);
      await p.screenshot({ path: f });
      F.push([f, ms]);
    },
    // a fingertip, so you can see where the tap lands
    finger = (x, y) =>
      p.evaluate(
        ([x, y]) => {
          document.querySelector("#fg")?.remove();
          if (x == null) return;
          const e = document.createElement("div");
          e.id = "fg";
          e.style.cssText = `position:fixed;z-index:99;left:${x - 20}px;top:${y - 20}px;width:40px;height:40px;border-radius:50%;background:#fff9;box-shadow:0 0 0 2px #fff,0 2px 14px #0008;pointer-events:none`;
          document.body.append(e);
        },
        [x, y],
      ),
    mid = async (s, fx = 0.5, fy = 0.5) => {
      const r = await (await p.$(s)).boundingBox();
      return [r.x + r.width * fx, r.y + r.height * fy];
    },
    ids = () => p.$$eval("#pair img", (e) => e.map((x) => +/(\d+)\.avif/.exec(x.src)[1]));
  for (let i = 0; i < 44; i++) {
    await p.waitForSelector("#pair.in:not(.hold)");
    const q = await ids(),
      [a, b] = q.map((i) => love.has(fam(i))),
      c = a === b ? q[0] % 2 : b ? 1 : 0,
      side = (c) => `#pair .side:nth-child(${c + 1})`,
      show = i < 9;
    if (show) {
      await wait(450);
      await snap(i === 0 ? 1500 : i < 3 ? 750 : 420);
    }
    if (i === 3) {
      const t = await mid(side(c) + " .love");
      await finger(...t);
      await snap(260);
      await p.click(side(c) + " .love");
      await wait(420);
      await snap(1300);
      await finger();
    } else if (i === 5) {
      const t = await mid(side(1 - c) + " .pic", 0.4, 0.55);
      await finger(...t);
      await p.mouse.move(...t);
      await p.mouse.down();
      await p.waitForSelector(".bubble");
      await wait(200);
      await snap(1100);
      await p.mouse.up();
      await finger(...(await mid(".bubble button:nth-child(2)")));
      await snap(420);
      await finger();
      await p.click(".bubble button:nth-child(2)");
    } else if (i === 7) {
      await finger(...(await mid("#neither")));
      await snap(700);
      await finger();
      await p.keyboard.press("ArrowDown");
    } else {
      if (show) {
        await finger(...(await mid(side(c) + " .pic", 0.5, 0.6)));
        await snap(190);
        await finger();
      }
      await p.keyboard.press(c ? "ArrowRight" : "ArrowLeft");
    }
    await p.waitForFunction((s) => {
      const e = [...document.querySelectorAll("#pair img")].map((x) => +/(\d+)\.avif/.exec(x.src)[1]);
      return document.querySelector(".portrait") || (document.querySelector("#pair.in") && e.join() !== s);
    }, q.join());
    if (await p.$(".portrait")) break;
  }
  const loaded = () =>
    p.waitForFunction(
      () => [...document.images].every((i) => i.complete || i.getBoundingClientRect().top > innerHeight * 2),
      null,
      { timeout: 30000 },
    );
  await loaded();
  await wait(900);
  await snap(3000);
  await p.evaluate(() => scrollTo(0, 430));
  await wait(500);
  await snap(1700);
  await p.evaluate(() => (location.hash = "map"));
  await p.waitForSelector("canvas");
  await wait(3000);
  await snap(1900);
  await p.mouse.move(620, 330);
  for (let i = 0; i < 9; i++) {
    await p.mouse.wheel(0, -300);
    await wait(i === 8 ? 1800 : 260);
    await snap(i === 8 ? 1500 : 150);
  }
  // the museum of someone who has been treasuring for a while
  await p.evaluate((d) => (localStorage["gutpick:v1"] = d), JSON.stringify(await simulate(9, 12)));
  await p.goto("about:blank");
  await p.goto(url + "#rooms");
  await wait(5000);
  await snap(2600);
  await close();
  fs.writeFileSync(
    path.join(tmp, "l.txt"),
    F.map(([f, ms]) => `file '${f}'\nduration ${ms / 1000}`).join("\n") + `\nfile '${F.at(-1)[0]}'\n`,
  );
  execFileSync("ffmpeg", [
    ..."-y -loglevel error -f concat -safe 0 -i".split(" "),
    path.join(tmp, "l.txt"),
    ..."-vf fps=12,scale=960:-1 -c:v libwebp_anim -q:v 80 -compression_level 6 -loop 0".split(" "),
    root + `docs/demo${sx}.webp`,
  ]);
  console.log(fs.statSync(root + `docs/demo${sx}.webp`).size >> 10, "KB", F.reduce((s, x) => s + x[1], 0) / 1000, "s");
  if (process.env.SHEET)
    execFileSync("ffmpeg", [
      ..."-y -loglevel error -f concat -safe 0 -i".split(" "),
      path.join(tmp, "l.txt"),
      ..."-vf fps=1.2,scale=380:-1,tile=5x7 -frames:v 1".split(" "),
      process.env.SHEET,
    ]);
}

if (what === "pages") {
  // a finished profile: the portrait, the museum, the island
  const D = await simulate(9, +(process.env.SEED || 12)),
    { p, url, close } = await open({ lang: zh ? "zh" : "en", scale: 1.5 });
  D.prof.guess = null;
  await p.addInitScript((d) => {
    localStorage["gutpick:v1"] = d;
  }, JSON.stringify(D));
  for (const [k, out, w, h, t] of [
    ["result", "portrait", 1200, 700, 1500],
    ["rooms", "museum", 1200, 700, 5500],
    ["map", "island", 1200, 760, 3500],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await p.goto("about:blank");
    await p.goto(url + "#" + k);
    await p.waitForFunction(() => !document.querySelector("#boot"), null, { timeout: 60000 });
    await p.waitForTimeout(t);
    await p.waitForFunction(
      () => [...document.images].every((i) => i.complete || i.getBoundingClientRect().top > innerHeight),
      null,
      { timeout: 30000 },
    );
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${root}docs/${out}${sx}.jpg`, type: "jpeg", quality: 84 });
  }
  await close();
}
if (what === "social") {
  // 1280 × 640, the picture shown when a link is shared: the question itself. Both are photographs
  const ids = (process.argv.find((a) => /^\d+,\d+$/.test(a)) || "13881,14636").split(",").map(Number),
    { p, url, close } = await open();
  await p.setViewportSize({ width: 1280, height: 640 });
  await p.goto(url);
  await p.waitForSelector("#pair.in");
  await p.evaluate((ids) => {
    document.body.innerHTML = `<div style="position:fixed;inset:0;background:#0c0c0c;color:#fff;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr auto;gap:10px"><style>.c{overflow:hidden;min-height:0}.c img{width:100%;height:100%;object-fit:cover;display:block}</style>${ids
      .map((i) => `<div class="c"><img src="img/${(i / 1000) | 0}/${i}.avif"></div>`)
      .join(
        "",
      )}<div style="grid-column:1/-1;padding:14px 40px 30px;display:flex;justify-content:space-between;align-items:baseline"><b style="font:900 84px/1.05 var(--serif);letter-spacing:-.02em">Which one pulls you?</b><span style="font:900 36px var(--serif)">Gutpick</span></div></div>`;
  }, ids);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: root + "docs/social.jpg", type: "jpeg", quality: 90 });
  await close();
}
if (what === "three") {
  // the three example pages in a row
  const { p, url, close } = await open(),
    F = [];
  await p.setViewportSize({ width: 760, height: 1000 });
  for (const k of ["mina", "otto", "ines"]) {
    await p.goto(`${url}examples/${k}/index.html`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    F.push((await p.screenshot()).toString("base64"));
  }
  await p.setViewportSize({ width: 1720, height: 755 });
  await p.goto("about:blank");
  await p.setContent(
    `<body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(3,1fr)">${F.map((f) => `<img style="width:100%;display:block" src="data:image/png;base64,${f}">`).join("")}`,
  );
  await p.waitForTimeout(300);
  await p.screenshot({ path: root + "docs/three-tastes.png" });
  await close();
}
