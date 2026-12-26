// Does every picture open in a real browser, and is the page free of oversized ones? node test/images.js   (about a minute)
import { open, ok, sheet } from "./lib.js";
import fs from "node:fs";
const S = sheet(),
  N = S.meta.n,
  live = Array.from({ length: N }, (_, i) => i).filter((i) => S.lib[i * 26 + 1] < 2),
  W = 4,
  STEP = 400,
  { ctx, url, close } = await open(),
  root = new URL("../img/", import.meta.url).pathname;
if (!fs.existsSync(root)) {
  console.log("no img/ here: the pictures live on the gh-pages branch");
  await close();
  process.exit(0);
}
const bad = (
  await Promise.all(
    Array.from({ length: W }, async (_, w) => {
      const p = await ctx.newPage(),
        out = [];
      await p.goto(url + "examples/mina/index.html");
      for (let s = w * STEP; s < live.length; s += W * STEP)
        out.push(
          ...(await p.evaluate(
            async (q) => {
              const bad = [],
                one = async (i) => {
                  try {
                    const r = await fetch(`/img/${(i / 1000) | 0}/${i}.avif`),
                      b = await r.blob(),
                      m = await createImageBitmap(b);
                    if (b.size > 90e3) bad.push(`${i} is ${b.size >> 10} KB`);
                    if (Math.max(m.width, m.height) < 300) bad.push(`${i} is only ${m.width}×${m.height}`);
                    m.close();
                  } catch (x) {
                    bad.push(`${i} does not open`);
                  }
                };
              await Promise.all(
                [1, 2, 3, 4].map(async () => {
                  while (q.length) await one(q.pop());
                }),
              );
              return bad;
            },
            live.slice(s, s + STEP),
          )),
        );
      return out;
    }),
  )
).flat();
ok(live.length === S.meta.live, `${live.length} pictures in the library`);
ok(!bad.length, `they all open, none too heavy or too small ${bad.slice(0, 20).join(", ")}`);
const left = Array.from({ length: N }, (_, i) => i).filter(
  (i) => S.lib[i * 26 + 1] > 1 && fs.existsSync(`${root}${(i / 1000) | 0}/${i}.avif`),
);
ok(!left.length, `${N - live.length} retired pictures are gone`);
await close();
