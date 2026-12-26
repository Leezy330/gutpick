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
  // someone who says one thing and picks another
  const love = new Set([7, 8]),
    { p, ctx, url, close } = await open({ lang: zh ? "zh" : "en", dark: true });
  await p.setViewportSize({ width: 960, height: 600 });
  await p.goto(url);
  const F = [];
  let n = 0;
  const snap = async (ms) => {
    const f = path.join(tmp, `${String(n++).padStart(4, "0")}.png`);
    await p.screenshot({ path: f });
    F.push([f, ms]);
  };
  for (let i = 0; i < 30; i++) {
    await p.waitForSelector("#pair.in:not(.hold)");
    const ids = await p.$$eval("#pair img", (e) => e.map((x) => +/(\d+)\.avif/.exec(x.src)[1])),
      a = love.has(fam(ids[0])),
      b = love.has(fam(ids[1])),
      c = a === b ? ids[0] % 2 : b ? 1 : 0,
      show = i < 9 || i === 29;
    if (show) await wait(420);
    if (show) await snap(i === 0 ? 1300 : i < 3 ? 620 : 380);
    if (show) {
      await p.$$eval(
        "#pair button, #pair>*",
        (e, c) => {
          const x = e.filter((v) => v.querySelector("img"))[c];
          if (x) {
            x.style.outline = "5px solid #fff";
            x.style.outlineOffset = "-5px";
          }
        },
        c,
      );
      await snap(170);
      await p.$$eval("#pair *", (e) => e.forEach((x) => (x.style.outline = "")));
    }
    await p.keyboard.press(c ? "ArrowRight" : "ArrowLeft");
    await p.waitForFunction((s) => {
      const e = [...document.querySelectorAll("#pair img")].map((x) => +/(\d+)\.avif/.exec(x.src)[1]);
      return document.querySelector(".cloud") || (document.querySelector("#pair.in") && e.join() !== s);
    }, ids.join());
  }
  await p.waitForSelector(".cloud");
  await wait(400);
  await snap(900);
  await p.click(".cloud button:nth-child(1)");
  await wait(250);
  await snap(900);
  await p.click(".btn");
  await p.waitForSelector(".bars.fam");
  for (let i = 0; i < 10; i++) {
    await snap(110);
    await wait(40);
  }
  await wait(1500);
  await snap(2600);
  await p.$eval(".bars.fam", (e) => scrollTo(0, e.closest("section").getBoundingClientRect().top + scrollY - 20));
  await wait(500);
  await snap(2200);
  await close();
  fs.writeFileSync(
    path.join(tmp, "l.txt"),
    F.map(([f, ms]) => `file '${f}'\nduration ${ms / 1000}`).join("\n") + `\nfile '${F.at(-1)[0]}'\n`,
  );
  const ff = (...a) =>
    execFileSync("ffmpeg", [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      path.join(tmp, "l.txt"),
      ...a,
    ]);
  ff(
    ..."-vf fps=12,scale=960:-1 -c:v libwebp_anim -q:v 88 -compression_level 6 -loop 0".split(" "),
    root + `docs/demo${sx}.webp`,
  );
  if (process.env.VIDEO)
    ff("-vf", "fps=30,scale=1280:-2:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "18", process.env.VIDEO);
  console.log(fs.statSync(root + `docs/demo${sx}.webp`).size >> 10, "KB");
}

if (what === "pages") {
  // four pages of a finished profile, side by side
  const { p, ctx, url, close } = await open({ lang: zh ? "zh" : "en", dark: true }),
    D = await simulate(9, 12),
    F = [];
  await p.setViewportSize({ width: 1200, height: 750 });
  await p.addInitScript((d) => {
    localStorage["gutpick:v1"] = d;
  }, JSON.stringify(D));
  await p.goto(url);
  for (const k of ["profile", "judge", "map", "museum"]) {
    await p.evaluate((k) => {
      location.hash = k;
    }, k);
    await p.waitForTimeout(900);
    await p.waitForFunction(
      () => !document.querySelector("#boot") && !/Reading your picks|正在读你的选择/.test(document.body.innerText),
      null,
      { timeout: 60000 },
    );
    if (k === "judge") {
      const f = [...S.quick.decks[1].pairs[0], S.quick.decks[2].pairs[0][1]]; // three very different rooms
      await p.setInputFiles(
        "input[type=file]",
        f.map((i) => `${root}img/${(i / 1000) | 0}/${i}.avif`),
      );
      await p.waitForSelector(".judged article", { timeout: 60000 });
      await p.waitForTimeout(600);
      await p.evaluate(() => scrollTo(0, document.querySelector(".judged").getBoundingClientRect().top + scrollY - 40));
    }
    if (k === "museum") await p.waitForTimeout(6000);
    if (k === "map") {
      await p.getByRole("button", { name: zh ? "你会喜欢的地方" : "Where you'd feel at home" }).click();
      await p.waitForTimeout(3000);
    }
    await p.waitForFunction(
      () => [...document.images].every((i) => i.complete || i.getBoundingClientRect().top > innerHeight),
      null,
      { timeout: 30000 },
    );
    await p.waitForTimeout(1200);
    const f = path.join(tmp, k + ".png");
    await p.screenshot({ path: f });
    F.push(f);
  }
  const b64 = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
  await p.setViewportSize({ width: 1720, height: 1084 });
  await p.goto("about:blank");
  await p.setContent(
    `<body style="margin:0;background:#0c0c0c;display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0">${F.map((f) => `<img style="width:100%;display:block" src="${b64(f)}">`).join("")}`,
  );
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${root}docs/pages${sx}.png`, type: "png" });
  await close();
}
if (what === "social") {
  // 1280 × 640, the picture shown when a link is shared
  const ids = (process.argv.find((a) => /^\d+(,\d+)+$/.test(a)) || "12166,12250,2596,13479,16787,1599,23356,19361")
      .split(",")
      .map(Number),
    { p, url, close } = await open();
  await p.setViewportSize({ width: 1280, height: 640 });
  await p.goto(url);
  await p.waitForSelector("#pair.in");
  await p.evaluate((ids) => {
    document.body.innerHTML = `<div style="position:fixed;inset:0;background:#0c0c0c;color:#fff;display:grid;grid-template-columns:repeat(${ids.length / 2},1fr);grid-template-rows:1fr auto 1fr;gap:10px"><style>.c{overflow:hidden;min-height:0}.c img{width:100%;height:100%;object-fit:cover;display:block}</style>${ids
      .slice(0, ids.length / 2)
      .map((i) => `<div class="c"><img src="img/${(i / 1000) | 0}/${i}.avif"></div>`)
      .join(
        "",
      )}<div style="grid-column:1/-1;padding:16px 40px 20px;display:flex;justify-content:space-between;align-items:baseline"><b style="font:900 62px/1.05 var(--serif);letter-spacing:-.02em">You don't like what you think you like.</b><span style="font:900 30px var(--serif)">Gutpick</span></div>${ids
      .slice(ids.length / 2)
      .map((i) => `<div class="c"><img src="img/${(i / 1000) | 0}/${i}.avif"></div>`)
      .join("")}</div>`;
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
