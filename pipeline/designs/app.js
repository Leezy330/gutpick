// Original phone screens: 10 skins x 14 scenes x 2 languages. Every product here is invented.
const SK = {
  // 背景 文字 弱字 卡片 主色 主色上文字 圆角 字体 附加样式
  极简白: [
    ["#fff", "#111", "#8b8b8b", "#f5f5f5", "#111", "#fff"],
    ["#fafaf7", "#1d1d1b", "#8d8b84", "#fff", "#c43d2b", "#fff"],
    14,
    "Inter",
    "",
  ],
  暗色仪表: [
    ["#0a0b0d", "#f2f4f7", "#7c8491", "#15181d", "#38e08b", "#04140b"],
    ["#0b0a10", "#f4f1ff", "#837c96", "#17151f", "#ff7a45", "#160700"],
    18,
    "Sora",
    ".card{box-shadow:inset 0 0 0 1px #ffffff12}",
  ],
  玻璃拟态: [
    ["linear-gradient(160deg,#5b6cff,#c56cf0 50%,#ff9a76)", "#fff", "#ffffffb8", "#ffffff2e", "#ffffff", "#5b3fd0"],
    ["linear-gradient(200deg,#0fb5ba,#3a7bd5 55%,#2b1055)", "#fff", "#ffffffb8", "#ffffff26", "#ffffff", "#1c4f9c"],
    28,
    "Plus Jakarta Sans",
    ".card{backdrop-filter:blur(24px);box-shadow:inset 0 0 0 1px #ffffff55,0 20px 40px #0002}",
  ],
  新拟物: [
    ["#e4e9f1", "#3b4557", "#8a95a8", "#e4e9f1", "#4a7dff", "#fff"],
    ["#ece6df", "#4a4038", "#a0958a", "#ece6df", "#e07a4f", "#fff"],
    26,
    "Nunito",
    ".card,.btn,.dot{box-shadow:9px 9px 18px #0000001f,-9px -9px 18px #ffffffd9}.bar{box-shadow:inset 3px 3px 6px #0002,inset -3px -3px 6px #fff}",
  ],
  大字报: [
    ["#ff4b1f", "#0d0d0d", "#0d0d0dba", "#0d0d0d", "#0d0d0d", "#ff4b1f"],
    ["#d7ff3e", "#101010", "#101010b0", "#101010", "#101010", "#d7ff3e"],
    0,
    "Archivo Black",
    ".card{color:var(--bg)}.card .dim{color:var(--bg);opacity:.75}.card .bar{background:color-mix(in srgb,var(--bg) 60%,transparent)!important}h1{font-size:54px!important;line-height:.86!important;letter-spacing:-.05em;text-transform:uppercase}.num{font-size:120px!important;letter-spacing:-.07em}",
  ],
  圆润可爱: [
    ["#fff1f3", "#5b3a4a", "#b78a9b", "#fff", "#ff7e9d", "#fff"],
    ["#eaf6ff", "#33506b", "#86a5bf", "#fff", "#ffb52e", "#4a3200"],
    34,
    "Baloo 2",
    ".card{box-shadow:0 8px 0 #0000000d}.btn{box-shadow:0 7px 0 #00000026}h1{font-weight:800}",
  ],
  霓虹渐变: [
    [
      "radial-gradient(circle at 80% 0,#ff2e93,#3a0ca3 45%,#0b0221)",
      "#fff",
      "#c9b6ff",
      "#ffffff14",
      "linear-gradient(90deg,#ff2e93,#ffb800)",
      "#fff",
    ],
    [
      "radial-gradient(circle at 10% 10%,#00f0ff,#1b2a8f 45%,#050316)",
      "#fff",
      "#a8c7ff",
      "#ffffff14",
      "linear-gradient(90deg,#00f0ff,#9d4edd)",
      "#fff",
    ],
    24,
    "Exo 2",
    ".card{box-shadow:inset 0 0 0 1.5px #ffffff30,0 0 40px #ff2e9340}h1{text-shadow:0 0 26px #ffffff88}",
  ],
  杂志纸感: [
    ["#f4efe6", "#1c1712", "#83796b", "#ece4d6", "#1c1712", "#f4efe6"],
    ["#fff", "#141414", "#777", "#f0f0ee", "#a3221d", "#fff"],
    0,
    "Playfair Display",
    ".card{background:none!important;border-top:1.5px solid;padding-inline:0!important}h1{font-size:50px!important;font-weight:500!important;font-style:italic}.btn{letter-spacing:.06em}",
  ],
  像素复古: [
    ["#1d2b53", "#fff1e8", "#c2c3c7", "#29366f", "#ffec27", "#1d2b53"],
    ["#c4cfa1", "#1f1f1f", "#4d533c", "#aab884", "#1f1f1f", "#c4cfa1"],
    0,
    "Pixelify Sans",
    ".card,.btn{box-shadow:0 0 0 4px currentColor}.img img{image-rendering:pixelated;filter:contrast(1.3) saturate(.8)}",
  ],
  新粗野: [
    ["#fff6d6", "#000", "#444", "#fff", "#7b61ff", "#fff"],
    ["#d9f7ff", "#000", "#444", "#fff", "#ff5fa2", "#000"],
    12,
    "Space Grotesk",
    ".card,.btn,.img,.dot{border:3.5px solid #000;box-shadow:6px 6px 0 #000}h1{font-weight:700}",
  ],
};
const bars = (n, s) =>
  Array.from(
    { length: n },
    (_, k) =>
      `<i class=bar style="flex:1;height:${28 + (Math.sin(k * 1.7 + s) * 0.5 + 0.5) * 72}%;background:${k === (((s * 3) % n) | 0) ? "var(--ac)" : "color-mix(in srgb,var(--ink) 18%,transparent)"};border-radius:calc(var(--r)/3)"></i>`,
  ).join("");
const row = (a, b, c, m) =>
  `<div class=row><span class=dot>${m || ""}</span><div style="flex:1"><b>${a}</b><br><span class=dim>${b}</span></div><b>${c}</b></div>`;
const L = { v: 0 },
  T = (en, zh) => (L.v ? zh : en);
const SC = {
  music: (i, s) =>
    `<div class=top><span>‹</span><span class=dim>${T("Now playing", "正在播放")}</span><span>⋯</span></div><div class="img" style="height:350px"><img src="${i(0)}"></div><h1>${T("Wind past platform four", "晚风经过站台")}</h1><p class=dim style="margin:4px 0 20px">${T("Tide Club", "潮汐俱乐部")}</p><div class=bar style="height:7px;background:color-mix(in srgb,var(--ink) 18%,transparent);border-radius:9px"><i style="display:block;width:38%;height:100%;background:var(--ac);border-radius:9px"></i></div><div class=top style="font-size:14px;margin-top:8px"><span class=dim>1:24</span><span class=dim>3:41</span></div><div style="display:flex;justify-content:center;gap:34px;align-items:center;font-size:30px;margin-top:10px"><span>◀◀</span><span class=btn style="width:78px;height:78px;border-radius:calc(var(--r)*3);display:grid;place-items:center;padding:0;font-size:26px">❚❚</span><span>▶▶</span></div>`,
  weather: (i, s) =>
    `<div class=top><b>${T("Porto", "青岛")}</b><span class=dim>${T("Thursday", "周四")}</span></div><div class=num>21°</div><h1>${T("Windy by evening", "傍晚有风")}</h1><p class=dim>${T("Feels like 19°, sunset 18:52", "体感 19°，日落 18:52")}</p><div class="img" style="height:180px;margin:18px 0"><img src="${i(0)}"></div><div class=card style="display:flex;justify-content:space-between;text-align:center">${["16", "18", "20", "22", "24"].map((t, k) => `<div><span class=dim>${t}:00</span><br><b style="font-size:22px;line-height:1.9">${21 - k}°</b></div>`).join("")}</div>${[
      ["Friday, cloud", "周五　多云"],
      ["Saturday, showers", "周六　小雨"],
      ["Sunday, clear", "周日　晴"],
    ]
      .map(
        (t, k) =>
          `<div class=row><b style="flex:1">${T(...t)}</b><span class=dim>${14 + k}°</span><b>${20 + k * 2}°</b></div>`,
      )
      .join("")}`,
  bank: (i, s) =>
    `<div class=top><b>${T("Good morning", "早上好")}</b><span class=dot style="width:40px;height:40px"></span></div><p class=dim style="margin:18px 0 0">${T("Left to spend this month", "本月还能花")}</p><div class=num>3,280</div><div class=card style="height:200px;display:flex;gap:9px;align-items:end">${bars(9, s + 1)}</div><h1 style="font-size:26px;margin-top:22px">${T("Today", "今天")}</h1>${row(T("Corner coffee", "楼下咖啡"), T("08:41, food", "08:41，餐饮"), "18", "☕︎")}${row(T("Metro", "地铁"), T("09:05, travel", "09:05，出行"), "5", "▤")}${row(T("Art supplies", "画材店"), T("18:20, hobbies", "18:20，兴趣"), "146", "✎")}`,
  habit: (i, s) =>
    `<div class=top><b>${T("Day 24", "第 24 天")}</b><span class=dim>${T("June", "六月")}</span></div><h1>${T("Three small things today", "今天只做三件小事")}</h1><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:9px;margin:20px 0">${Array.from({ length: 28 }, (_, k) => `<i class=bar style="aspect-ratio:1;border-radius:calc(var(--r)/2.4);background:${(k * 7 + s) % 5 ? "var(--ac)" : "color-mix(in srgb,var(--ink) 14%,transparent)"};opacity:${0.45 + ((k * 13) % 6) / 10}"></i>`).join("")}</div>${[
      ["Read twenty pages", "读二十页书"],
      ["Walk to work", "走路去上班"],
      ["Asleep by eleven", "十一点前睡"],
    ]
      .map(
        (t, k) =>
          `<div class=card style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:19px">${T(...t)}</b><span class=dot style="background:${k < 2 ? "var(--ac)" : "transparent"};color:var(--on)">${k < 2 ? "✓" : ""}</span></div>`,
      )
      .join("")}`,
  read: (i, s) =>
    `<div class=top><span>‹</span><span class=dim>${T("Chapter three", "第三章")}</span><span>Aa</span></div><h1>${T("The library by the sea", "海边的图书馆")}</h1><p style="font-size:20px;line-height:1.7">${T("By the time the fog lifted, the librarian had opened the window. The pages turned on their own, as if someone were in a hurry to find a sentence.", "雾散开的时候，馆长已经把窗推开了。书页被风吹得一页页翻过去，像有人在急着找一句话。")}</p><div class=img style="height:190px;margin:14px 0"><img src="${i(0)}"></div><p style="font-size:20px;line-height:1.7;margin:0">${T("These books are never lent, she said. Only the sea may listen.", "她说，这里的书从不外借，只允许被海听见。")}</p><div class=top style="margin-top:20px"><span class=dim>${T("12 minutes left", "还剩 12 分钟")}</span><b>42%</b></div>`,
  trip: (i, s) =>
    `<div class=img style="height:330px;margin:-20px -24px 20px;border-radius:0;box-shadow:none"><img src="${i(0)}"></div><h1>${T("The north line, seven days", "北线，七天")}</h1><p class=dim>${T("86 km on foot, three ferries", "步行 86 公里，三段渡船")}</p><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin:14px 0">${[
      ["7", T("days", "天")],
      ["12", T("stops", "站")],
      ["4.9", T("rating", "评分")],
    ]
      .map(
        ([a, b]) =>
          `<div class=card style="text-align:center;padding:14px 6px"><b style="font-size:27px">${a}</b><br><span class=dim>${b}</span></div>`,
      )
      .join(
        "",
      )}</div>${row(T("Lighthouse inn", "灯塔旅馆"), T("First night", "第一晚"), "420", "⌂")}<div class=btn style="margin-top:16px">${T("Book this route", "预订这条路线")}</div>`,
  home: (i, s) =>
    `<div class=top><b>${T("Living room", "客厅")}</b><span class=dim>24°</span></div><h1>${T("Soft light, blinds halfway", "灯光柔和，窗帘半开")}</h1><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:20px"><div class=card style="grid-row:span 2;background:var(--ac);color:var(--on);height:250px;display:flex;flex-direction:column;justify-content:space-between"><b style="font-size:22px">${T("Floor lamp", "落地灯")}</b><span style="font-size:52px;font-weight:700">68%</span></div><div class=card><b>${T("Air", "空调")}</b><br><span class=dim>${T("Quiet, 24°", "静音，24°")}</span></div><div class=card><b>${T("Speaker", "音箱")}</b><br><span class=dim>${T("Rain", "雨声")}</span></div><div class=img style="height:170px"><img src="${i(0)}"></div><div class=card style="display:flex;gap:7px;align-items:end;height:170px">${bars(5, s)}</div></div><div class=btn style="margin-top:18px">${T("Good night", "晚安模式")}</div>`,
  shop: (i, s) =>
    `<div class=top><b>${T("New today", "今日上架")}</b><span class=dot style="width:40px;height:40px">2</span></div><h1>${T("Good things for ordinary days", "给日常的好东西")}</h1><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:18px">${[
      ["Wood-fired cup", "柴烧茶杯"],
      ["Linen apron", "亚麻围裙"],
      ["Brass clip", "黄铜夹子"],
      ["Hand-poured candle", "手工蜡烛"],
    ]
      .map(
        (t, k) =>
          `<div><div class=img style="height:${k % 3 ? 176 : 200}px;margin-bottom:8px"><img src="${i(k)}"></div><b>${T(...t)}</b><br><span class=dim>${[168, 239, 45, 128][k]}</span></div>`,
      )
      .join("")}</div>`,
  recipe: (i, s) =>
    `<div class=img style="height:300px;margin:-20px -24px 20px;border-radius:0;box-shadow:none"><img src="${i(0)}"></div><h1>${T("Tea for a slow Sunday", "慢周日的一壶茶")}</h1><p class=dim>${T("Four steps, eleven minutes", "四步，十一分钟")}</p>${[
      ["Warm the pot", "先温壶", "1"],
      ["Five grams of leaf", "放五克茶叶", "2"],
      ["Pour at 85 degrees", "八十五度的水", "3"],
      ["Wait. Look outside", "等一等，看看窗外", "7"],
    ]
      .map((t, k) =>
        row(
          T(t[0], t[1]),
          T("Step " + (k + 1), "第 " + "一二三四"[k] + " 步"),
          t[2] + T(" min", " 分"),
          k < 1 ? "✓" : k + 1,
        ),
      )
      .join("")}<div class=btn style="margin-top:12px">${T("Start the timer", "开始计时")}</div>`,
  chat: (i, s) =>
    `<div class=top><span>‹</span><b>${T("Studio group", "工作室小组")}</b><span class=dot style="width:40px;height:40px">4</span></div>${[
      ["Did the samples arrive?", "样品到了吗？", 0],
      ["Two of three. The green one is better than the photo.", "到了两件，绿色那件比照片好看。", 1],
      ["Send me the green one", "发我看看绿色的", 0],
    ]
      .map(
        ([a, b, me]) =>
          `<div style="display:flex;justify-content:${me ? "end" : "start"};margin-bottom:12px"><div class=card style="max-width:78%;padding:14px 18px;${me ? "background:var(--ac);color:var(--on)" : ""}">${T(a, b)}</div></div>`,
      )
      .join(
        "",
      )}<div style="display:flex;justify-content:end"><div class=img style="width:250px;height:250px;margin-bottom:12px"><img src="${i(0)}"></div></div><div style="display:flex"><div class=card style="padding:14px 18px;font-size:22px;font-weight:700">${T("That one. No question.", "就它了。")}</div></div><div class=card style="margin-top:18px;display:flex;justify-content:space-between"><span class=dim>${T("Message", "说点什么")}</span><b>↑</b></div>`,
  sleep: (i, s) =>
    `<div class=top><b>${T("Last night", "昨晚")}</b><span class=dim>${T("Tuesday", "周二")}</span></div><p class=dim style="margin:16px 0 0">${T("Asleep for", "睡了")}</p><div class=num>7:42</div><svg viewBox="0 0 342 190" style="display:block;margin:20px 0">${Array.from(
      { length: 38 },
      (_, k) => {
        const h = 34 + Math.abs(Math.sin(k * 0.42 + s)) * 120;
        return `<rect x="${k * 9}" y="${180 - h}" width="5.4" height="${h}" rx="2.7" fill="${k % 9 === 4 ? "currentColor" : "currentColor"}" opacity="${k > 11 && k < 25 ? 1 : 0.28}"/>`;
      },
    ).join(
      "",
    )}</svg><h1 style="font-size:28px">${T("Deeper than usual", "比平时睡得沉")}</h1><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px">${[
      [T("Deep", "深睡"), "2:10"],
      [T("Dreams", "做梦"), "1:36"],
      [T("Awake", "醒来"), "0:08"],
      [T("Heart", "心率"), "54"],
    ]
      .map(([a, b]) => `<div class=card><span class=dim>${a}</span><br><b style="font-size:28px">${b}</b></div>`)
      .join("")}</div>`,
  calendar: (i, s) =>
    `<div class=top><b>${T("October", "十月")}</b><span class=dim>2 / 3</span></div><div style="display:flex;justify-content:space-between;text-align:center;margin-bottom:20px">${["M", "T", "W", "T", "F", "S", "S"].map((d, k) => `<div><span class=dim>${T(d, "一二三四五六日"[k])}</span><div class=dot style="width:42px;height:42px;margin-top:6px;${k === 2 ? "background:var(--ac);color:var(--on)" : "background:none;box-shadow:none;border-color:transparent"}"><b>${14 + k}</b></div></div>`).join("")}</div><h1>${T("Wednesday is light", "周三很轻松")}</h1>${[
      ["09:30", "Coffee with Ana", "和安娜喝咖啡", 78],
      ["11:00", "Draw, phone off", "关掉手机画画", 150],
      ["14:30", "Pick up the frame", "去取画框", 78],
      ["19:00", "Film, back row", "看电影，最后一排", 78],
    ]
      .map(
        ([t, a, b, h], k) =>
          `<div style="display:flex;gap:14px;margin-top:14px"><span class=dim style="width:52px;padding-top:4px">${t}</span><div class=card style="flex:1;height:${h}px;${k === 1 ? "background:var(--ac);color:var(--on)" : ""}"><b style="font-size:19px">${T(a, b)}</b></div></div>`,
      )
      .join("")}`,
  gallery: (i, s) =>
    `<div class=top><b>${T("Saved", "收藏")}</b><span class=dim>${T("214 pictures", "214 张")}</span></div><h1>${T("Rooms with one window", "只有一扇窗的房间")}</h1><div style="columns:2;column-gap:14px;margin-top:18px">${[210, 150, 190, 170, 220, 140].map((h, k) => `<div class=img style="height:${h}px;margin-bottom:14px;break-inside:avoid"><img src="${i(k)}"></div>`).join("")}</div>`,
  run: (i, s) =>
    `<div class=top><b>${T("Morning run", "晨跑")}</b><span class=dim>06:12</span></div><div class=num>8.4</div><p class=dim style="margin:0 0 14px">${T("kilometres", "公里")}</p><div class=card style="padding:0;height:270px;overflow:hidden;position:relative"><svg viewBox="0 0 342 270" style="width:100%;height:100%">${Array.from({ length: 9 }, (_, k) => `<path d="M${-20 + k * 46} -10L${10 + k * 40} 290M-10 ${k * 34 - 6}L360 ${k * 30 + 14}" stroke="currentColor" stroke-width="${k % 3 ? 1 : 3}" opacity=".13" fill="none"/>`).join("")}<path d="M40 220C70 120 110 200 140 130S200 40 240 90S300 170 306 60" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="306" cy="60" r="11" fill="currentColor"/></svg></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin:14px 0">${[
      ["5:21", T("pace", "配速")],
      ["44:56", T("time", "时间")],
      ["128", T("climb", "爬升")],
    ]
      .map(
        ([a, b]) =>
          `<div class=card style="text-align:center;padding:14px 4px"><b style="font-size:23px">${a}</b><br><span class=dim>${b}</span></div>`,
      )
      .join("")}</div><div class=btn>${T("Finish", "结束")}</div>`,
};
const IMG = {
  music: ["ai", "paint"],
  weather: ["arch", "film"],
  bank: ["ai"],
  habit: ["ai"],
  read: ["paint", "comic"],
  trip: ["film", "arch"],
  home: ["interior"],
  shop: ["table", "pack", "acc"],
  recipe: ["table", "shop"],
  chat: ["fash", "furn"],
  sleep: ["ai"],
  calendar: ["ai"],
  gallery: ["interior", "arch"],
  run: ["ai"],
};
const page = (sk, sc, v, i, zh) => {
  L.v = zh ? 1 : 0;
  const [p0, p1, r, f, x] = SK[sk],
    p = v % 2 ? p1 : p0;
  return `<style>:root{--bg:${p[0]};--ink:${p[1]};--dim:${p[2]};--card:${p[3]};--ac:${p[4]};--on:${p[5]};--r:${r}px}body{background:var(--bg);color:var(--ink);font-family:"${f}","${f === "Playfair Display" ? "Noto Serif SC" : "Noto Sans SC"}";font-size:17px;line-height:1.4;padding:52px 24px 24px}h1{font-size:38px;line-height:1.1;margin:14px 0 4px}.dim{color:var(--dim)}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.card{background:var(--card);border-radius:var(--r);padding:18px}.img{border-radius:var(--r);overflow:hidden}.num{font-size:92px;font-weight:700;line-height:1;letter-spacing:-.04em}.btn{background:var(--ac);color:var(--on);border-radius:var(--r);padding:18px;text-align:center;font-weight:700;font-size:18px}.dot{width:44px;height:44px;border-radius:calc(var(--r) + 2px);display:grid;place-items:center;background:color-mix(in srgb,var(--ink) 9%,transparent)}.row{display:flex;gap:14px;align-items:center;padding:12px 0}${x}</style><div style="position:absolute;left:28px;right:28px;top:16px;display:flex;justify-content:space-between;font-weight:700;font-size:15px"><span>9:41</span><span>▮▮▮ ◔</span></div>${SC[sc](i, v)}`;
};
module.exports = { SK, SC, IMG, page };
