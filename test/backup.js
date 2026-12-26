// Export, wipe, import: do the picks survive? node test/backup.js
import { open, ok } from "./lib.js";
import { simulate } from "./pages.js";
import fs from "node:fs";
const D = await simulate(3, 7),
  { p, errors, url, close } = await open(),
  count = () =>
    p.evaluate(() => JSON.parse(localStorage["gutpick:v1"] || '{"sets":[]}').sets.flatMap((s) => s.rows).length);
await p.goto(url);
await p.evaluate((d) => (localStorage["gutpick:v1"] = d), JSON.stringify(D));
await p.goto(url + "#today");
await p.reload();
const n = await count(),
  [dl] = await Promise.all([
    p.waitForEvent("download"),
    p
      .getByRole("button", { name: /^Export/ })
      .first()
      .click({ timeout: 60000 }),
  ]),
  f = await dl.path();
ok(JSON.parse(fs.readFileSync(f)) && n > 100, `exported ${n} picks as ${dl.suggestedFilename()}`);
await p.evaluate(() => localStorage.removeItem("gutpick:v1"));
await p.goto(url);
await p.reload();
ok((await count()) === 0, "wiped");
await p.goto(url + "#profile");
await p
  .locator('input[type="file"][accept*="json"]')
  .first()
  .setInputFiles({ name: "x.json", mimeType: "application/json", buffer: fs.readFileSync(f) });
await p.waitForFunction(
  (n) => JSON.parse(localStorage["gutpick:v1"] || '{"sets":[]}').sets.flatMap((s) => s.rows).length === n,
  n,
  { timeout: 15000 },
);
ok(true, `${n} picks came back`);
await p
  .locator('input[type="file"][accept*="json"]')
  .first()
  .setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from('{"hello":1}') })
  .catch(() => {});
await p.waitForTimeout(500);
ok((await count()) === n, "a wrong file changes nothing");
const other = structuredClone(D);
other.sets = [
  { ...other.sets[1], n: 1, day: "2026-02-02", plan: other.sets[1].plan.slice(4), rows: other.sets[1].rows.slice(4) },
];
await p.evaluate((d) => (localStorage["gutpick:v1"] = d), JSON.stringify(other));
await p.goto(url);
await p.reload();
await p.goto(url + "#today");
await p
  .locator('input[type="file"][accept*="json"]')
  .first()
  .setInputFiles({ name: "x.json", mimeType: "application/json", buffer: fs.readFileSync(f) });
await p.waitForTimeout(800);
ok((await count()) === n + 36, "picks made on both devices are all kept");
ok(!errors.length, "no errors " + errors.join(" "));
await close();
