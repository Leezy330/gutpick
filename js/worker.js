// Training, question design and analysis run here so the page never stutters.
import { engine } from "./core.js";
const base = new URL("../data/", import.meta.url),
  run = engine(async (name) => {
    const r = await fetch(new URL(name, base));
    if (!r.ok) throw new Error(name + " " + r.status);
    return name.endsWith(".json") ? r.json() : new Uint8Array(await r.arrayBuffer());
  });
onmessage = async (e) => {
  const { id, op, args } = e.data;
  try {
    postMessage({ id, ok: await run(op, args) });
  } catch (x) {
    postMessage({ id, err: String(x?.message || x) });
  }
};
