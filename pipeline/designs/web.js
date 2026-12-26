// Original website layouts: 14 styles x 24 fictional brands. Every brand here is invented.
const C = [
  {
    n: "Halden Studio",
    z: "哈尔登建筑",
    h: "Buildings that hold the light",
    zh: "把光留在房子里",
    s: "An architecture practice working with concrete, timber and time.",
    b: "See projects",
    nav: ["Projects", "Studio", "Journal", "Contact"],
    it: ["House on the ridge", "Winter library", "Quarry pavilion", "Court of reeds"],
    k: ["arch", "interior"],
    num: ["42", "Projects"],
  },
  {
    n: "Morrow Coffee",
    z: "明日咖啡",
    h: "Roasted slowly, on purpose",
    zh: "慢慢烘，刚刚好",
    s: "Small batches from six farms, delivered the week they are roasted.",
    b: "Shop beans",
    nav: ["Beans", "Brew guide", "Cafes", "Bag"],
    it: ["Ridge washed", "Honey valley", "Night decaf", "Field blend"],
    k: ["shop", "table"],
    num: ["6", "Farms"],
  },
  {
    n: "Lumen & Vale",
    z: "流明与谷",
    h: "Time, made quiet",
    zh: "让时间安静下来",
    s: "Mechanical watches assembled by two people in one room.",
    b: "View the collection",
    nav: ["Watches", "Craft", "Service", "Account"],
    it: ["Model one", "Field 38", "Moon dial", "Night edition"],
    k: ["acc"],
    num: ["38", "Millimetres"],
  },
  {
    n: "Far Path",
    z: "远路",
    h: "Go where the map gets thin",
    zh: "去地图变稀的地方",
    s: "Slow travel stories and walking routes for people who like silence.",
    b: "Read the issue",
    nav: ["Stories", "Routes", "Shop", "About"],
    it: ["Salt desert, on foot", "Seven ferries north", "A village of bells", "Night train notes"],
    k: ["film", "arch"],
    num: ["118", "Routes"],
  },
  {
    n: "Quillon",
    z: "奎伦",
    h: "Think out loud, ship by noon",
    zh: "边想边写，中午交付",
    s: "A writing partner that keeps your notes, drafts and sources together.",
    b: "Start free",
    nav: ["Product", "Pricing", "Docs", "Sign in"],
    it: ["Drafts", "Sources", "Outline", "Teams"],
    k: ["ai"],
    num: ["12k", "Teams"],
  },
  {
    n: "Echo Basin",
    z: "回声盆地",
    h: "Three nights under open sky",
    zh: "三个露天的夜晚",
    s: "Forty artists, one valley, no phones after dark. June 12 to 14.",
    b: "Get tickets",
    nav: ["Line-up", "Camp", "Travel", "Tickets"],
    it: ["Friday", "Saturday", "Sunday", "After hours"],
    k: ["ai", "film"],
    num: ["40", "Artists"],
  },
  {
    n: "Kiln No. 8",
    z: "八号窑",
    h: "Bowls with a little wobble",
    zh: "有一点歪的碗",
    s: "Hand-thrown tableware, fired twice, never quite the same.",
    b: "Browse the shelf",
    nav: ["Shelf", "Workshop", "Care", "Basket"],
    it: ["Rice bowl", "Tall cup", "Moon plate", "Bud vase"],
    k: ["table"],
    num: ["1280", "Degrees"],
  },
  {
    n: "Ridgeline",
    z: "山脊线",
    h: "Gear for bad weather",
    zh: "为坏天气准备",
    s: "Shells, packs and stoves tested for a full winter before we sell them.",
    b: "Find your kit",
    nav: ["Shells", "Packs", "Repair", "Stores"],
    it: ["Storm shell", "Thirty litre", "Trail stove", "Wool base"],
    k: ["fash", "indus"],
    num: ["20k", "Waterproof"],
  },
  {
    n: "Tidewater Press",
    z: "潮汐出版",
    h: "Books that take their time",
    zh: "慢慢读的书",
    s: "A small press printing essays, field notes and one novel a year.",
    b: "See the list",
    nav: ["Books", "Authors", "Events", "Cart"],
    it: ["Notes on salt", "The long shelf", "Letters from a ferry", "Winter grammar"],
    k: ["film", "paint"],
    num: ["31", "Titles"],
  },
  {
    n: "Orrin Audio",
    z: "奥林音响",
    h: "Hear the room it was made in",
    zh: "听见录音的房间",
    s: "Loudspeakers built around one good driver and a wooden box.",
    b: "Book a listening",
    nav: ["Speakers", "Amplifiers", "Rooms", "Support"],
    it: ["Bookshelf one", "Floor two", "Tube preamp", "Oak stand"],
    k: ["indus", "interior"],
    num: ["88", "Decibels"],
  },
  {
    n: "Fallow Garden",
    z: "闲田花园",
    h: "Plant less, look longer",
    zh: "少种一点，多看一会",
    s: "Garden plans for people who would rather sit in one than work in it.",
    b: "Plan mine",
    nav: ["Plans", "Seasons", "Plants", "Notes"],
    it: ["Gravel court", "Fern corner", "Dry meadow", "Moss steps"],
    k: ["arch", "ai"],
    num: ["4", "Seasons"],
  },
  {
    n: "Bramble Bikes",
    z: "荆棘单车",
    h: "One bike, most of your life",
    zh: "一辆车，骑大半生",
    s: "Steel frames brazed to order and ridden across two continents.",
    b: "Build yours",
    nav: ["Frames", "Fit", "Rides", "Workshop"],
    it: ["Town", "Gravel", "Tourer", "Small wheel"],
    k: ["indus", "film"],
    num: ["19", "Tubes"],
  },
  {
    n: "Night Shift",
    z: "夜班",
    h: "Open when you are awake",
    zh: "你醒着，我们就开着",
    s: "Noodles, neon and the last good table in the city, from ten till four.",
    b: "Find a table",
    nav: ["Menu", "Music", "Rooms", "Book"],
    it: ["Counter", "Back room", "Rooftop", "Takeaway"],
    k: ["shop", "film"],
    num: ["04:00", "Last order"],
  },
  {
    n: "Paper Weather",
    z: "纸天气",
    h: "A forecast you can feel",
    zh: "摸得到的天气预报",
    s: "Tomorrow's sky, printed on cotton paper and posted tonight.",
    b: "Subscribe",
    nav: ["Today", "Archive", "Print", "Gift"],
    it: ["Low cloud", "First frost", "Dry wind", "Late sun"],
    k: ["ai", "paint"],
    num: ["9", "Degrees"],
  },
  {
    n: "Osk Furniture",
    z: "奥斯克家具",
    h: "Chairs with nothing to hide",
    zh: "没有秘密的椅子",
    s: "Six joints, two woods, and no screws you will not see.",
    b: "See the chairs",
    nav: ["Chairs", "Tables", "Materials", "Visit"],
    it: ["Low chair", "Side table", "Bench 180", "Reading stool"],
    k: ["furn", "interior"],
    num: ["6", "Joints"],
  },
  {
    n: "Second Coat",
    z: "第二件外套",
    h: "Clothes that have been somewhere",
    zh: "去过远方的衣服",
    s: "Repaired, relined and sent back out. Every coat keeps its history.",
    b: "Shop the rail",
    nav: ["Coats", "Knitwear", "Repairs", "Sell"],
    it: ["Harbour coat", "Mended knit", "Wool trouser", "Rain cape"],
    k: ["fash", "acc"],
    num: ["1974", "Oldest coat"],
  },
  {
    n: "Meridian Rail",
    z: "子午铁路",
    h: "Fall asleep, wake up south",
    zh: "睡一觉，就到南方",
    s: "Night trains between nine cities, with real beds and real breakfast.",
    b: "Check times",
    nav: ["Routes", "Cabins", "Offers", "Help"],
    it: ["Coast sleeper", "Alpine night", "Capital express", "Slow Sunday"],
    k: ["film", "arch"],
    num: ["9", "Cities"],
  },
  {
    n: "Common Kiln",
    z: "公共窑",
    h: "Make something heavy",
    zh: "做一件有分量的东西",
    s: "Evening pottery classes for people who type all day.",
    b: "Join a class",
    nav: ["Classes", "Studio", "Firing", "Members"],
    it: ["First bowl", "Glaze night", "Open wheel", "Big pot weekend"],
    k: ["table"],
    num: ["18:30", "Tuesdays"],
  },
  {
    n: "Stillwater Baths",
    z: "静水浴场",
    h: "Leave your phone at the door",
    zh: "手机留在门外",
    s: "Hot stone, cold water, no music. Two hours, thirty people.",
    b: "Reserve",
    nav: ["Baths", "Rituals", "House rules", "Gift"],
    it: ["Steam room", "Cold pool", "Salt wall", "Quiet garden"],
    k: ["interior", "arch"],
    num: ["42°", "Hot pool"],
  },
  {
    n: "Foundry Type",
    z: "铸字所",
    h: "Letters with their sleeves rolled up",
    zh: "卷起袖子的字",
    s: "Typefaces drawn for signs, timetables and anything read while walking.",
    b: "Try the fonts",
    nav: ["Fonts", "Licences", "Custom", "Journal"],
    it: ["Depot Sans", "Quay Slab", "Ferry Mono", "Signal Wide"],
    k: ["arch", "film"],
    num: ["24", "Styles"],
  },
  {
    n: "Lantern Films",
    z: "灯笼影业",
    h: "Small films for dark rooms",
    zh: "给暗房间的小电影",
    s: "Shorts under twenty minutes, one new programme every month.",
    b: "Watch now",
    nav: ["Programme", "Directors", "Cinemas", "Account"],
    it: ["The ferryman", "Two winters", "Static", "House of wind"],
    k: ["film"],
    num: ["19", "Minutes"],
  },
  {
    n: "Harbour Bread",
    z: "港口面包",
    h: "Out of the oven at five",
    zh: "五点出炉",
    s: "Four loaves, two pastries, and we close when they are gone.",
    b: "Order ahead",
    nav: ["Bread", "Hours", "Flour", "Contact"],
    it: ["Rye", "Sea salt bun", "Morning roll", "Seed loaf"],
    k: ["shop", "table"],
    num: ["5:00", "First batch"],
  },
  {
    n: "Atlas Glass",
    z: "图集玻璃",
    h: "Light, held in place",
    zh: "把光固定住",
    s: "Hand-blown lamps and windows for houses that face north.",
    b: "See the lamps",
    nav: ["Lamps", "Windows", "Repair", "Studio"],
    it: ["Drop lamp", "Amber globe", "Ribbed pane", "Table light"],
    k: ["furn", "interior"],
    num: ["1100", "Degrees"],
  },
  {
    n: "Openfield",
    z: "开阔地",
    h: "Know what your building is doing",
    zh: "知道你的房子在做什么",
    s: "Energy, water and air for every floor, on one honest page.",
    b: "Request a demo",
    nav: ["Platform", "Sensors", "Pricing", "Log in"],
    it: ["Energy", "Water", "Air", "Alerts"],
    k: ["arch", "ai"],
    num: ["31%", "Less waste"],
  },
];
const F = {
  瑞士网格: (c, i, v) => {
    const a = ["#e3120b", "#0a3cff", "#ff5a00", "#111"][v % 4];
    return `<style>body{background:#fff;color:#111;font-family:"Inter Tight"}.g{display:grid;grid-template-columns:repeat(12,1fr);gap:20px;padding:36px;height:850px;grid-template-rows:auto 1fr auto}.g>*{align-self:start}h1{font-size:${v % 2 ? 128 : 148}px;line-height:.88;letter-spacing:-.05em;font-weight:700;grid-column:1/11;margin:0}small{font-size:14px;line-height:1.35}.b{background:${a};grid-column:${v % 2 ? "8/13" : "1/6"};align-self:stretch;position:relative;overflow:hidden}.b img{mix-blend-mode:${v % 4 === 3 ? "normal" : v % 3 ? "luminosity" : "multiply"};${v % 4 === 3 ? "filter:grayscale(1) contrast(1.2);" : ""}opacity:.92}</style><div class=g><b style="grid-column:1/4;font-size:18px">${c.n}</b>${c.nav
      .map((x, k) => `<small style="grid-column:${7 + k + (k > 2 ? 2 : k)}/span 2">${x}</small>`)
      .slice(0, 3)
      .join(
        "",
      )}<h1 style="grid-row:2">${c.h}</h1><div class=b style="grid-row:3;height:270px"><img src="${i(0)}"></div>${c.it
      .slice(0, 3)
      .map(
        (t, k) =>
          `<div style="grid-row:3;grid-column:${(v % 2 ? 1 : 7) + k * 2}/span 2;border-top:3px solid #111;padding-top:10px"><b style="font-size:20px">${t}</b><br><small>${c.s.slice(0, 52)}</small></div>`,
      )
      .join("")}</div>`;
  },
  新粗野: (c, i, v) => {
    const [a, b, d] = [
      ["#ffd400", "#ff5fa2", "#6ee7ff"],
      ["#b9ff3c", "#9b7bff", "#fff"],
      ["#ff7a3c", "#ffe08a", "#b7f0c1"],
      ["#8ec5ff", "#fff06b", "#ff8a8a"],
    ][v % 4];
    return `<style>body{background:${a};font-family:"Space Grotesk";color:#000}.x{border:5px solid #000;box-shadow:10px 10px 0 #000}h1{font-size:92px;line-height:.95;margin:0;letter-spacing:-.04em}</style><div style="display:flex;justify-content:space-between;border-bottom:5px solid #000;padding:20px 34px;background:#fff;font-weight:700;font-size:20px"><span style="font-size:28px">${c.n}*</span><span>${c.nav.join(" &nbsp; / &nbsp; ")}</span></div><div style="display:grid;grid-template-columns:1.25fr 1fr;gap:44px;padding:44px 44px 0 34px"><div><h1>${c.h}</h1><p style="font-size:22px;max-width:520px;font-weight:500">${c.s}</p><span class=x style="display:inline-block;background:${b};padding:18px 30px;font-weight:700;font-size:24px;transform:rotate(${v % 2 ? -2 : 1.5}deg)">${c.b} →</span></div><div class=x style="height:360px;background:${d};overflow:hidden;transform:rotate(${v % 2 ? 2 : -1.5}deg)"><img src="${i(0)}"></div></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:26px;padding:54px 34px">${c.it.map((t, k) => `<div class=x style="background:${[b, "#fff", d, "#fff"][k]};padding:18px;height:120px;font-weight:700;font-size:24px">${t}<br><span style="font-size:44px">${k + 1}</span></div>`).join("")}</div>`;
  },
  渐变智能: (c, i, v) => {
    const [a, b, d] = [
        ["#7c3aed", "#ec4899", "#3b82f6"],
        ["#2563eb", "#22d3ee", "#a78bfa"],
        ["#f97316", "#ec4899", "#8b5cf6"],
        ["#10b981", "#3b82f6", "#a3e635"],
      ][v % 4],
      dk = v % 2;
    return `<style>body{background:${dk ? "#0b0a14" : "#fbfaff"};color:${dk ? "#fff" : "#16122a"};font-family:Inter;text-align:center}.o{position:absolute;border-radius:50%;filter:blur(90px);opacity:${dk ? 0.55 : 0.4}}h1{font-size:86px;line-height:1.02;letter-spacing:-.045em;font-weight:700;margin:26px auto 18px;max-width:960px}h1 em{font-style:normal;background:linear-gradient(90deg,${a},${b},${d});-webkit-background-clip:text;color:transparent}.p{border-radius:999px;display:inline-block}.c{border-radius:24px;background:${dk ? "#ffffff10" : "#ffffffb0"};border:1px solid ${dk ? "#ffffff22" : "#fff"};backdrop-filter:blur(20px);box-shadow:0 30px 80px ${a}33}</style><div class=o style="width:600px;height:600px;background:${a};left:-120px;top:-160px"></div><div class=o style="width:560px;height:560px;background:${b};right:-80px;top:80px"></div><div class=o style="width:520px;height:520px;background:${d};left:420px;top:460px"></div><div style="position:relative;padding:26px 60px"><div style="display:flex;justify-content:space-between;align-items:center;font-size:16px"><b style="font-size:22px">◐ ${c.n}</b><span style="opacity:.75">${c.nav.slice(0, 3).join(" &nbsp;&nbsp; ")}</span><span class=p style="background:${dk ? "#fff" : "#16122a"};color:${dk ? "#111" : "#fff"};padding:12px 22px;font-weight:600">${c.b}</span></div><div class=p style="margin-top:56px;padding:8px 18px;border:1px solid ${a}66;font-size:15px">New: ${c.it[0]} is here</div><h1>${c.h.split(" ").slice(0, -2).join(" ")} <em>${c.h.split(" ").slice(-2).join(" ")}</em></h1><p style="font-size:21px;opacity:.72;max-width:640px;margin:0 auto 26px;line-height:1.5">${c.s}</p><span class=p style="background:linear-gradient(90deg,${a},${b});color:#fff;padding:18px 34px;font-weight:600;font-size:18px">${c.b}</span><div class=c style="margin:44px auto 0;width:980px;height:340px;padding:18px;display:grid;grid-template-columns:200px 1fr 260px;gap:16px;text-align:left"><div>${c.it.map((t, k) => `<div style="padding:12px 14px;border-radius:12px;font-size:15px;${k ? "" : `background:${a}2a;font-weight:600`}">${t}</div>`).join("")}</div><div style="border-radius:16px;overflow:hidden"><img src="${i(0)}"></div><div class=c style="padding:18px;border-radius:16px;box-shadow:none"><b style="font-size:44px">${c.num[0]}</b><br><span style="opacity:.7">${c.num[1]}</span></div></div></div>`;
  },
  杂志编辑: (c, i, v) => {
    const f = ["Playfair Display", "Bodoni Moda", "DM Serif Display", "Fraunces"][v % 4],
      bg = ["#f6f1e7", "#fff", "#efe9df", "#f4f4f1"][v % 4];
    return `<style>body{background:${bg};color:#16130f;font-family:"Source Serif 4"}h1{font-family:"${f}";font-size:${v % 2 ? 150 : 128}px;line-height:.9;letter-spacing:-.03em;margin:0;font-weight:${v % 2 ? 500 : 700};${v % 3 == 1 ? "font-style:italic" : ""}}.r{border-top:1px solid #16130f}</style><div style="padding:26px 48px"><div style="display:flex;justify-content:space-between;font-size:15px;padding-bottom:12px"><span>Issue 24, Winter</span><span style="font-family:'${f}';font-size:30px;font-weight:700">${c.n}</span><span>${c.nav.slice(0, 3).join("  ·  ")}</span></div><div class=r style="border-top-width:4px;padding-top:26px;display:grid;grid-template-columns:repeat(12,1fr);gap:28px"><h1 style="grid-column:1/${v % 2 ? 13 : 9}">${c.h}</h1>${v % 2 ? "" : `<div style="grid-column:9/13;font-size:19px;line-height:1.5"><p style="margin:0">${c.s} ${c.s}</p><p style="font-style:italic">Words by the editors</p></div>`}<div style="grid-column:1/${v % 2 ? 6 : 8};height:${v % 2 ? 360 : 380}px;overflow:hidden"><img src="${i(0)}"></div>${v % 2 ? `<div style="grid-column:6/9;font-size:19px;line-height:1.5"><p style="margin:0">${c.s} ${c.s}</p></div>` : ""}<div style="grid-column:${v % 2 ? 9 : 8}/13">${c.it.map((t) => `<div class=r style="padding:13px 0 18px"><b style="font-family:'${f}';font-size:27px">${t}</b><br><span style="font-size:15px">Essay, eight minutes</span></div>`).join("")}</div></div></div>`;
  },
  暗色科技: (c, i, v) => {
    const a = ["#3dffa2", "#5b8cff", "#ff6a3d", "#e6ff4d"][v % 4];
    return `<style>body{background:#070809;color:#e9ecef;font-family:"Sora";background-image:linear-gradient(#ffffff0a 1px,transparent 1px),linear-gradient(90deg,#ffffff0a 1px,transparent 1px);background-size:68px 68px}h1{font-size:84px;line-height:1;margin:0;font-weight:600;letter-spacing:-.04em}.m{font-family:"JetBrains Mono";font-size:13px;color:#8b949e}.c{border:1px solid #ffffff1f;background:#0d0f12cc;padding:22px}</style><div style="padding:0 68px"><div style="height:68px;display:flex;justify-content:space-between;align-items:center" class=m><b style="color:#fff;font-size:17px">${c.n.toLowerCase().replace(/ /g, "_")}</b><span>${c.nav.map((x) => x.toLowerCase()).join("   ")}</span><span style="background:${a};color:#000;padding:10px 18px">${c.b}</span></div><div style="display:grid;grid-template-columns:1.15fr 1fr;gap:68px;padding-top:68px"><div><div class=m style="color:${a}">status: online</div><h1 style="margin-top:18px">${c.h}</h1><p style="font-size:19px;line-height:1.55;color:#aab2bb;max-width:520px">${c.s}</p></div><div class=c style="padding:0;height:372px;position:relative;overflow:hidden"><img src="${i(0)}" style="opacity:.75;filter:contrast(1.1) saturate(.6)"><div style="position:absolute;inset:0;background:linear-gradient(135deg,${a}40,transparent 55%)"></div><div class=m style="position:absolute;left:18px;bottom:14px;color:#fff">${c.it[0].toLowerCase()} 04:12:09</div></div></div><div style="display:grid;grid-template-columns:repeat(4,1fr);margin-top:68px">${c.it.map((t, k) => `<div class=c style="height:190px;${k ? "border-left:0" : ""}"><div class=m>${[c.num[0], "99.9", "24/7", "0.3s"][k]}</div><div style="font-size:23px;margin:14px 0 12px">${t}</div><svg width=100% height=60 viewBox="0 0 200 60" preserveAspectRatio=none><path d="M0 ${40 + k * 3} ${Array.from({ length: 12 }, (_, j) => `L${(j + 1) * 17} ${30 + Math.sin(j * 1.3 + k * 2 + v) * 22}`).join(" ")}" fill=none stroke="${a}" stroke-width=2 /></svg></div>`).join("")}</div></div>`;
  },
  奢侈留白: (c, i, v) => {
    const f = ["Cormorant Garamond", "Italiana", "Jost", "Tenor Sans"][v % 4],
      bg = ["#fff", "#f3f1ed", "#fafafa", "#e9e6e0"][v % 4];
    return `<style>body{background:${bg};color:#1b1a18;font-family:"${f}"}.t{font-size:14px;letter-spacing:.28em;text-transform:uppercase}</style><div style="padding:40px 60px;display:flex;justify-content:space-between" class=t><span>${c.nav[0]}</span><span style="font-size:30px;letter-spacing:.36em">${c.n}</span><span>${c.nav[3]}</span></div>${v % 2 ? `<div style="display:grid;grid-template-columns:1fr 1fr;height:740px"><div style="display:grid;place-content:center;text-align:center;gap:26px"><div style="font-size:52px;font-weight:300;max-width:440px;line-height:1.12">${c.h}</div><span class=t style="font-size:12px;border-bottom:1px solid;justify-self:center;padding-bottom:8px">${c.b}</span></div><div style="padding:0 0 60px;height:680px"><img src="${i(0)}"></div></div>` : `<div style="width:400px;height:480px;margin:36px auto 0;overflow:hidden"><img src="${i(0)}"></div><div style="text-align:center;font-size:42px;font-weight:300;margin-top:36px">${c.h}</div><div class=t style="text-align:center;font-size:12px;margin-top:20px">${c.b}</div>`}`;
  },
  终端: (c, i, v) => {
    const [a, b] = [
      ["#33ff66", "#031006"],
      ["#ffb000", "#120b00"],
      ["#e6e6e6", "#1d1f21"],
      ["#7dd3fc", "#0b1020"],
    ][v % 4];
    return `<style>body{background:${b};color:${a};font-family:"IBM Plex Mono";font-size:19px;line-height:1.5;text-shadow:0 0 8px ${a}55}pre{margin:0;font-family:inherit}</style><div style="padding:44px 60px"><pre>+${"-".repeat(98)}+
| ${(c.n + " v2.4").padEnd(97)}|
+${"-".repeat(98)}+

$ whoami
  ${c.s}

$ cat headline.txt</pre><div style="font-family:VT323;font-size:112px;line-height:.85;margin:16px 0 20px">${c.h}</div><pre>$ ls -l ./${c.nav[0].toLowerCase()}
${c.it.map((t, k) => `  drwxr-xr-x  ${String(k * 37 + 12).padStart(4)}  ${t.toLowerCase().replace(/[ ,]+/g, "-").padEnd(34)} [${"#".repeat(8 + k * 5).padEnd(28, ".")}]`).join("\n")}

$ ${c.b.toLowerCase()} --now
  [ yes ]  [ later ]  [ help ]

$ <span style="background:${a}">&nbsp;</span></pre></div>`;
  },
  千禧金属: (c, i, v) => {
    const [a, b, d] = [
      ["#7db8ff", "#d8e8ff", "#ff7ad9"],
      ["#c9b8ff", "#f2edff", "#59e3ff"],
      ["#a8f0d0", "#eafff6", "#ff9a5a"],
      ["#ffc2e2", "#fff0f8", "#6aa8ff"],
    ][v % 4];
    return `<style>body{background:radial-gradient(circle at 30% 20%,${b},${a});font-family:"Exo 2";color:#17305c}.g{background:linear-gradient(#fff,${b} 45%,${a} 52%,${b});border:2px solid #fff;border-radius:999px;box-shadow:0 6px 16px #17305c55,inset 0 2px 4px #fff;padding:12px 26px;font-weight:700}.w{border-radius:34px;border:3px solid #fff;background:#ffffff66;box-shadow:0 16px 40px #17305c44,inset 0 0 30px #fff;overflow:hidden}h1{font-family:Audiowide;font-size:82px;line-height:1;margin:0;background:linear-gradient(#fff 5%,#8fa6c9 42%,#22375e 50%,#cfe0f7 62%,#6d86ad);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 2px #17305c66)}</style>${Array.from({ length: 16 }, (_, k) => `<div style="position:absolute;left:${(k * 337 + v * 90) % 1340}px;top:${(k * 211) % 830}px;font-size:${20 + ((k * 7) % 60)}px;color:#fff;opacity:.85">✦</div>`).join("")}<div style="position:relative;padding:26px 50px"><div style="display:flex;gap:16px">${[c.n, ...c.nav].map((x) => `<span class=g>${x}</span>`).join("")}</div><div style="display:grid;grid-template-columns:1.2fr 1fr;gap:40px;margin-top:50px;align-items:center"><div><h1>${c.h}</h1><p style="font-size:22px;font-weight:600">${c.s}</p><span class=g style="font-size:24px;background:linear-gradient(#fff,${d} 60%)">${c.b} »</span></div><div class=w style="height:380px;border-radius:50% / 44%"><img src="${i(0)}" style="mix-blend-mode:luminosity"></div></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin-top:46px">${c.it.map((t, k) => `<div class=w style="height:150px;padding:20px;font-size:23px;font-weight:800">${t}<div style="height:18px;border-radius:9px;margin-top:24px;background:linear-gradient(90deg,${d} ${30 + k * 18}%,#fff 0)"></div></div>`).join("")}</div></div>`;
  },
  便当格: (c, i, v) => {
    const P = [
        ["#f3f3f5", "#fff", "#111111", "#ff6b35"],
        ["#101113", "#1b1d21", "#ffffff", "#7cf29c"],
        ["#eef0ff", "#fff", "#1a1a3a", "#5b5bff"],
        ["#f7efe6", "#fff", "#3a2618", "#c8553d"],
      ][v % 4],
      [bg, cd, ink, ac] = P;
    return `<style>body{background:${bg};color:${ink};font-family:"Plus Jakarta Sans"}.b{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);gap:18px;padding:26px;height:850px}.b>div{background:${cd};border-radius:32px;padding:28px;overflow:hidden;position:relative}h1{font-size:58px;line-height:1.02;letter-spacing:-.04em;margin:0;font-weight:800}b{font-size:24px}</style><div class=b><div style="grid-column:span 2;grid-row:span 2;display:flex;flex-direction:column;justify-content:space-between"><b>${c.n}</b><div><h1>${c.h}</h1><p style="font-size:19px;opacity:.7;line-height:1.5">${c.s}</p></div></div><div style="grid-column:span 2;padding:0"><img src="${i(0)}"></div><div style="background:${ac};color:${v % 4 == 1 ? "#000" : "#fff"}"><span style="font-size:88px;font-weight:800;letter-spacing:-.05em;line-height:1">${c.num[0]}</span><br><b>${c.num[1]}</b></div><div><b>${c.it[1]}</b><div style="position:absolute;inset:auto 28px 28px;height:90px;display:flex;gap:9px;align-items:end">${[40, 70, 52, 88, 64, 100, 78].map((x, k) => `<i style="flex:1;height:${x}%;border-radius:8px;background:${k == 5 ? ac : ink + "22"}"></i>`).join("")}</div></div><div style="padding:0"><img src="${i(1)}"></div><div style="grid-column:span 2;display:flex;justify-content:space-between;align-items:center"><div><b style="font-size:32px">${c.it[2]}</b><p style="opacity:.7;margin:8px 0 0">${c.s.slice(0, 46)}</p></div><span style="background:${ink};color:${cd};border-radius:99px;padding:20px 28px;font-weight:700">${c.b}</span></div><div style="padding:0"><img src="${i(2)}"></div></div>`;
  },
  可爱手绘: (c, i, v) => {
    const [bg, a, b, d] = [
        ["#fff3d9", "#ff8fab", "#8ecae6", "#ffb703"],
        ["#e8f8f0", "#ffafcc", "#95d5b2", "#ffd166"],
        ["#f3e9ff", "#a78bfa", "#fcd34d", "#fb7185"],
        ["#e6f4ff", "#ff9f6e", "#7cc6fe", "#ffe066"],
      ][v % 4],
      r = "border-radius:62% 38% 54% 46%/48% 56% 44% 52%";
    return `<style>body{background:${bg};color:#3b2f4a;font-family:"Baloo 2"}h1{font-size:92px;line-height:.95;margin:0;font-weight:800}.k{border:4px solid #3b2f4a}</style><div style="position:absolute;width:520px;height:480px;background:${b};${r};right:60px;top:110px"></div><div style="position:absolute;width:220px;height:200px;background:${d};${r};left:560px;top:520px"></div><div style="position:relative;padding:24px 60px"><div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:21px"><span style="font-size:36px;font-weight:800">${c.n} ♥</span><span>${c.nav.join(" &nbsp;&nbsp; ")}</span></div><div style="display:grid;grid-template-columns:1.1fr 1fr;gap:50px;align-items:center;margin-top:24px"><div><h1>${c.h}</h1><p style="font-size:25px;line-height:1.35;font-weight:600">${c.s}</p><span class=k style="display:inline-block;background:${a};border-radius:40px;padding:12px 34px;font-size:27px;font-weight:800;box-shadow:0 8px 0 #3b2f4a">${c.b}</span></div><div class=k style="height:430px;overflow:hidden;${r}"><img src="${i(0)}"></div></div><svg viewBox="0 0 1240 40" style="display:block;margin:24px 0"><path d="M0 20 ${Array.from({ length: 31 }, (_, k) => `Q${k * 40 + 20} ${k % 2 ? 0 : 40} ${k * 40 + 40} 20`).join(" ")}" fill=none stroke=#3b2f4a stroke-width=5 /></svg><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:24px">${c.it.map((t, k) => `<div class=k style="background:${["#fff", a, "#fff", b][k]};border-radius:30px 40px 26px 44px;padding:18px 22px;font-size:25px;font-weight:800;height:118px;transform:rotate(${(k % 2 ? 1 : -1) * 1.4}deg)">${"★●▲■"[k]} ${t}</div>`).join("")}</div></div>`;
  },
  复古视窗: (c, i, v) => {
    const bg = ["#008080", "#3a6ea5", "#5a3d7a", "#c0c0c0"][v % 4],
      T = (t, s, b) => `<div class=w style="${s}"><div class=t><span>${t}</span><span class=x>×</span></div>${b}</div>`;
    return `<style>body{background:${bg};font-family:"Pixelify Sans",Tahoma;font-size:19px;color:#000}.w{position:absolute;background:#c6c6c6;border:3px solid;border-color:#fff #333 #333 #fff;box-shadow:2px 2px 0 #0006}.t{background:linear-gradient(90deg,#000080,#1084d0);color:#fff;padding:6px 10px;display:flex;justify-content:space-between;font-weight:700}.x,.b{background:#c6c6c6;color:#000;border:3px solid;border-color:#fff #333 #333 #fff;padding:0 8px;line-height:20px}.b{display:inline-block;padding:10px 26px;font-weight:700}.i{background:#fff;border:3px solid;border-color:#333 #fff #fff #333}h1{font-size:66px;line-height:1;margin:0}</style>${T(c.n + ".exe", "left:70px;top:60px;width:760px", `<div style="padding:10px 14px">${c.nav.join(" &nbsp;&nbsp; ")}</div><div class=i style="margin:0 12px 12px;padding:34px;height:350px"><h1>${c.h}</h1><p style="font-size:22px">${c.s}</p><span class=b>${c.b}</span></div>`)}${T("picture.bmp", `right:80px;top:${90 + ((v * 37) % 160)}px;width:480px`, `<div class=i style="margin:12px;height:330px;overflow:hidden"><img src="${i(0)}" style="image-rendering:pixelated;filter:contrast(1.25) saturate(1.3)"></div>`)}${T("files", "left:170px;top:560px;width:560px", `<div class=i style="margin:12px;padding:16px;display:grid;grid-template-columns:1fr 1fr;gap:12px">${c.it.map((t) => `<span>▣ ${t}</span>`).join("")}</div>`)}<div class=w style="left:0;right:0;bottom:0;padding:6px 10px;display:flex;gap:12px"><span class=b style="padding:6px 16px">❖ Start</span><span class=i style="padding:6px 16px;margin-left:auto">11:47</span></div>`;
  },
  沉浸大图: (c, i, v) => {
    const f = ["Archivo Black", "Syne", "Unbounded", "Big Shoulders Display"][v % 4],
      p = v % 4;
    return `<style>body{color:#fff;font-family:Inter;background:#000}h1{font-family:"${f}";font-size:${[118, 124, 92, 170][p]}px;line-height:.9;margin:0;letter-spacing:-.03em;font-weight:${p == 3 ? 900 : 800};${p == 3 ? "text-transform:uppercase" : ""}}</style><div style="position:absolute;inset:0"><img src="${i(0)}"></div><div style="position:absolute;inset:0;background:linear-gradient(#0007,transparent 30%,transparent 45%,#000b)"></div><div style="position:relative;height:850px;padding:36px 52px;display:flex;flex-direction:column;justify-content:space-between"><div style="display:flex;justify-content:space-between;font-size:17px;font-weight:500"><b style="font-size:22px">${c.n}</b><span>${c.nav.join(" &nbsp;&nbsp;&nbsp; ")}</span></div><div style="display:flex;justify-content:space-between;align-items:end;gap:40px"><h1 style="max-width:980px">${c.h}</h1><div style="width:280px;font-size:17px;line-height:1.5">${c.s}<br><br><b style="border-bottom:2px solid">${c.b}</b></div></div></div>`;
  },
  自然有机: (c, i, v) => {
    const [bg, ink, a, b] = [
      ["#eef0e4", "#26361f", "#7d9168", "#d9c7a3"],
      ["#f7efe5", "#4a2f22", "#c97f5a", "#e8d3b8"],
      ["#e6eeec", "#1f3a3a", "#6b9a94", "#cfdcc9"],
      ["#f3ede4", "#3b3a2a", "#a3925b", "#dcd6bd"],
    ][v % 4];
    return `<style>body{background:${bg};color:${ink};font-family:"DM Sans"}h1{font-family:"DM Serif Display";font-size:88px;line-height:1;margin:0;font-weight:400}</style><div style="padding:32px 64px"><div style="display:flex;justify-content:space-between;font-size:17px"><span style="font-family:'DM Serif Display';font-size:28px">${c.n}</span><span>${c.nav.join(" &nbsp;&nbsp; ")}</span></div><div style="display:grid;grid-template-columns:1fr 380px 250px;gap:44px;align-items:end;margin-top:40px"><div style="align-self:center"><h1>${c.h}</h1><p style="font-size:20px;line-height:1.55;max-width:420px">${c.s}</p><span style="display:inline-block;background:${ink};color:${bg};border-radius:99px;padding:16px 32px;font-size:18px">${c.b}</span></div><div style="height:540px;border-radius:200px 200px 0 0;overflow:hidden"><img src="${i(0)}"></div><div style="height:330px;border-radius:0 0 130px 130px;overflow:hidden;background:${a}"><img src="${i(1)}"></div></div></div><div style="position:absolute;left:0;right:0;bottom:0;background:${b};padding:26px 64px;display:flex;justify-content:space-between;font-size:20px;border-radius:44px 44px 0 0">${c.it.map((t) => `<span>❋ &nbsp;${t}</span>`).join("")}</div>`;
  },
  东方留白: (c, i, v) => {
    const [bg, ink, a] = [
      ["#f7f4ec", "#1c1a17", "#b3261e"],
      ["#1b1d1c", "#e9e4d6", "#c9a35a"],
      ["#eef0ec", "#24312c", "#2f6b57"],
      ["#f2ece2", "#2a211b", "#8a4b2d"],
    ][v % 4];
    return `<style>body{background:${bg};color:${ink};font-family:"Noto Serif SC"}.v{writing-mode:vertical-rl}</style><div style="position:absolute;${v % 2 ? "left:0;width:56%" : "right:0;width:46%"};top:0;bottom:0;overflow:hidden;-webkit-mask:linear-gradient(${v % 2 ? 270 : 90}deg,transparent,#000 34%)"><img src="${i(0)}" style="filter:saturate(.45) contrast(.95)"></div><div class=v style="position:absolute;${v % 2 ? "right:150px" : "left:360px"};top:96px;font-size:80px;font-weight:700;letter-spacing:.14em;line-height:1.5;height:680px">${c.zh}</div><div class=v style="position:absolute;${v % 2 ? "right:420px" : "left:250px"};top:104px;font-size:19px;letter-spacing:.3em;line-height:2.2;height:420px;opacity:.75">四件新作，一季一见。慢慢看，不必着急。</div><div style="position:absolute;${v % 2 ? "right:70px" : "left:70px"};top:60px;text-align:center"><div class=v style="background:${a};color:#fff;padding:12px 8px;font-size:22px;font-weight:700;letter-spacing:.1em">${c.z}</div></div><div style="position:absolute;${v % 2 ? "right:70px" : "left:70px"};bottom:60px;font-size:17px;letter-spacing:.2em">作品　　日志　　造访</div>`;
  },
};
module.exports = { C, F };
