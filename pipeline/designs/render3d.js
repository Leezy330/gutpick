// node render3d.js art|comic OUT_DIR PAINTINGS_DIR [only this id pattern] · needs: npm i three@0.170 in this folder. PAINTINGS_DIR: public-domain landscapes for the double exposures.
const { chromium } = require("playwright"),
  http = require("http"),
  fs = require("fs"),
  path = require("path"),
  [what, out, pics, only] = process.argv.slice(2),
  z = (n) => String(n).padStart(2, "0"),
  P = fs.existsSync(pics)
    ? fs
        .readdirSync(pics)
        .filter((f) => /jpg$/.test(f))
        .sort()
    : [];
fs.mkdirSync(out, { recursive: true });
const PAGE = `<!DOCTYPE html><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Bangers&family=Noto+Sans+SC:wght@700;900&family=Noto+Serif+SC:wght@700&family=Comic+Neue:wght@700&family=Special+Elite&family=UnifrakturCook:wght@700&family=Ma+Shan+Zheng&display=block"><script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.min.js","three/addons/":"./node_modules/three/examples/jsm/"}}</script><body style="font-family:Bangers">x<b style="font-family:'Noto Sans SC'">轰</b><i style="font-family:'Ma Shan Zheng'">风</i><u style="font-family:'Noto Serif SC';font-weight:700">夜</u><script type=module>import*as m from"./${what}.js";for(const f of["40px Bangers","700 40px 'Noto Sans SC'","900 40px 'Noto Sans SC'","700 40px 'Noto Serif SC'","700 40px 'Comic Neue'","40px 'Special Elite'","700 40px UnifrakturCook","40px 'Ma Shan Zheng'"])await document.fonts.load(f,"Aa轰夜风酒").catch(()=>{});window.m=m;window.go=async(a,k,p)=>{const c=await m.draw(a,k,p);return c.toDataURL("image/jpeg",.93)};window.ready=1</script>`;
(async () => {
  const s = http
      .createServer((q, r) => {
        const u = decodeURIComponent(q.url.split("?")[0]);
        if (u === "/") {
          r.writeHead(200, { "content-type": "text/html" });
          return r.end(PAGE);
        }
        const f = u.startsWith("/p/") ? path.join(pics, path.basename(u)) : path.join(__dirname, path.normalize(u));
        fs.readFile(f, (e, d) => {
          r.writeHead(e ? 404 : 200, { "content-type": f.endsWith("js") ? "text/javascript" : "image/jpeg" });
          r.end(d);
        });
      })
      .listen(0),
    url = `http://localhost:${s.address().port}/`;
  const b = await chromium.launch({
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    }),
    open = async () => {
      const p = await b.newPage();
      p.on("pageerror", (e) => console.log("!", e.message.slice(0, 300)));
      p.on(
        "console",
        (m) => m.type() === "error" && !/GPU stall|404/.test(m.text()) && console.log("!", m.text().slice(0, 400)),
      );
      await p.goto(url);
      await p.waitForFunction("window.ready", null, { timeout: 60000 });
      return p;
    };
  let p = await open();
  const [NS, N] = await p.evaluate(() => [m.NS, m.N16]),
    J = NS.flatMap((st, a) => Array.from({ length: N }, (_, k) => [`${what}_${z(a)}_${z(k)}`, st, a, k]));
  fs.writeFileSync(path.join(out, what + ".json"), JSON.stringify(J.map((j) => ({ id: j[0], st: j[1] }))));
  let n = 0;
  for (const [id, st, a, k] of J) {
    const f = path.join(out, id + ".jpg");
    if ((only && !new RegExp(only).test(id)) || fs.existsSync(f)) continue;
    const t = Date.now();
    try {
      const d = await p.evaluate(([a, k, l]) => go(a, k, l), [a, k, P.map((x) => "p/" + x)]);
      fs.writeFileSync(f, Buffer.from(d.split(",")[1], "base64"));
      console.log(id, st, Date.now() - t, "ms");
    } catch (e) {
      console.log("!", id, st, String(e.message).slice(0, 300));
    }
    if (++n % 12 === 0) {
      await p.close().catch(() => {});
      p = await open();
    }
  }
  await b.close();
  s.close();
})();
