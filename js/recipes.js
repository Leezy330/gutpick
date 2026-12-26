// What each taste family means in practice. The page uses the names, TASTE.md uses the rules.
const t = (en, zh) => [en, zh];
export const TYPES = [
  {
    name: t("The Subtractor", "减法派"),
    line: t(
      "You keep taking things away until only the necessary part is left.",
      "你一直在拿走东西，直到只剩必要的那部分。",
    ),
  },
  {
    name: t("The Gardener", "园丁"),
    line: t(
      "You trust wood, linen and daylight more than anything that comes out of a box.",
      "比起刚拆封的东西，你更信木头、亚麻和日光。",
    ),
  },
  {
    name: t("The Tea Drinker", "饮茶人"),
    line: t(
      "You like the empty part of the picture as much as the part with something in it.",
      "画面里空着的地方，你和有东西的地方一样喜欢。",
    ),
  },
  {
    name: t("The Heir", "继承人"),
    line: t(
      "You reach for things that look as if someone has polished them for a hundred years.",
      "你伸手去拿的，都像被人擦拭了一百年。",
    ),
  },
  {
    name: t("The Collector", "旧货家"),
    line: t("You prefer things that already have a past.", "你偏爱那些已经有过一段过去的东西。"),
  },
  {
    name: t("The Draftsman", "制图师"),
    line: t(
      "You want to see the grid, and you notice when something is two pixels off.",
      "你想看见网格，差两个像素你都会发现。",
    ),
  },
  {
    name: t("The Welder", "焊工"),
    line: t(
      "You like seeing how things are held together, bolts and all.",
      "你喜欢看清东西是怎么拼起来的，螺丝也要露着。",
    ),
  },
  {
    name: t("The Astronaut", "宇航员"),
    line: t("You pick whatever looks as if it arrived early.", "看起来像提前到来的东西，你就会选。"),
  },
  {
    name: t("The Night Owl", "夜行者"),
    line: t(
      "You go where the light is low and something might be about to happen.",
      "哪里光线暗、好像要出事，你就往哪里去。",
    ),
  },
  {
    name: t("The Marshmallow", "棉花糖"),
    line: t(
      "Your hand goes to round corners, soft edges and anything you could squeeze.",
      "圆角、软边、能捏一下的东西，你的手自己会过去。",
    ),
  },
  {
    name: t("The Firework", "烟花"),
    line: t("You would rather it was too much than not enough.", "宁可太多，也不要不够。"),
  },
  {
    name: t("The Sleepwalker", "梦游人"),
    line: t("You choose the picture that looks half remembered.", "你选的画面，都像只记得一半的梦。"),
  },
];
// Order: quiet, natural, eastern, classic, vintage, geometric, industrial, future, dark, cute, vivid, dreamy
export const RULES = [
  {
    type: t(
      "One neutral sans-serif, two sizes and two weights at most",
      "只用一种中性无衬线字体，最多两个字号、两个字重",
    ),
    layout: t("One idea per screen, generous margins, left-aligned text", "一屏一件事，留足边距，文字左对齐"),
    shape: t("Square or barely rounded corners, hairlines instead of boxes", "直角或极小圆角，用细线代替方框"),
    color: t("Near-white or near-black plus a single accent used once", "近白或近黑，加一个只用一次的强调色"),
    motion: t("Almost none; short fades", "几乎不动，只有短淡入"),
    avoid: t("decorative icons, gradients, card grids, stacked badges", "装饰图标、渐变、卡片堆、成排徽章"),
  },
  {
    type: t("Humanist sans or soft serif at a comfortable reading size", "人文无衬线或柔和衬线，字号好读"),
    layout: t("Relaxed spacing, large photographs of real materials", "疏松间距，大张真实材质的照片"),
    shape: t("Soft corners, visible grain, paper and wood textures", "柔和圆角，看得见纹理、纸和木头"),
    color: t("Oat, clay, moss, sand; warm whites, never pure white", "燕麦、陶土、苔绿、沙色；暖白，不用纯白"),
    motion: t("Slow and organic", "缓慢、自然"),
    avoid: t("neon, glossy plastic, cold blue-greys", "霓虹、亮面塑料、冷蓝灰"),
  },
  {
    type: t("Refined serif, sometimes set vertically; plenty of leading", "讲究的衬线字，可以竖排，行距宽"),
    layout: t("Asymmetric, with deliberate empty space carrying the balance", "不对称，用刻意的空白来平衡"),
    shape: t("Thin lines, paper edges, circles used once", "细线、纸边，圆形只出现一次"),
    color: t("Ink, rice paper, one seal red or celadon", "墨色、宣纸色，加一点印泥红或青瓷"),
    motion: t("Unhurried reveals", "不急不慢地展开"),
    avoid: t("filling every gap, dragons-and-lanterns clichés", "把空白填满、龙和灯笼式的符号"),
  },
  {
    type: t("High-contrast serif display, small caps for labels", "高反差衬线标题，标签用小型大写"),
    layout: t("Centred and symmetrical, framed like a page in a book", "居中对称，像书页一样有框"),
    shape: t("Fine double rules, mouldings, ornament in one place", "精细双线、线脚，装饰只放一处"),
    color: t("Deep green, burgundy, navy, ivory, muted gold", "墨绿、酒红、藏青、象牙、哑金"),
    motion: t("Measured, like turning a page", "克制，像翻一页书"),
    avoid: t("casual rounded sans, flat primary colours", "随意的圆体、扁平原色"),
  },
  {
    type: t("Characterful period faces with slightly uneven texture", "有年代感的字体，边缘可以不那么整齐"),
    layout: t("Dense and collected, like a scrapbook or an old catalogue", "丰富、像剪贴簿或旧目录"),
    shape: t("Worn edges, print grain, stamps and labels", "磨损边缘、印刷颗粒、邮戳和标签"),
    color: t("Faded reds, mustard, teal, cream", "褪色红、芥末黄、旧青、奶油"),
    motion: t("Small mechanical moves", "小幅的机械感"),
    avoid: t("clinical white, anything that looks shipped yesterday", "医院白、像昨天才上线的样子"),
  },
  {
    type: t("Tight grotesque sans, big size jumps, numbers set large", "紧凑的 grotesque 无衬线，字号跨度大，数字放大"),
    layout: t("Strict visible grid; align everything to it", "严格可见的网格，一切都对齐"),
    shape: t("Circles, squares, triangles; no soft shadows", "圆、方、三角，不用柔和阴影"),
    color: t("White, black and one or two primaries in flat areas", "白、黑，加一两个大面积原色"),
    motion: t("Linear, precise, along the grid", "直线、精确，沿着网格走"),
    avoid: t("textures, drop shadows, anything off-grid by accident", "纹理、投影、不小心没对齐的东西"),
  },
  {
    type: t("Heavy condensed sans or monospace, set large", "粗重的窄体或等宽字体，放大"),
    layout: t("Exposed structure: rules, tables, raw blocks", "把结构露出来：线、表格、裸方块"),
    shape: t("Hard edges, thick borders, no rounding", "硬边、粗框，不要圆角"),
    color: t("Concrete grey, steel, black, one safety colour", "水泥灰、钢色、黑，加一个警示色"),
    motion: t("Abrupt or none", "干脆，或没有"),
    avoid: t("pastels, pill buttons, polite spacing", "粉彩、药丸按钮、客气的间距"),
  },
  {
    type: t("Clean technical sans with tabular numerals", "干净的技术感无衬线，数字等宽"),
    layout: t("Dark canvas, layered panels, information in focus", "深色画布，分层面板，信息居中"),
    shape: t("Precise curves, thin luminous lines, glass", "精确曲线、发光细线、玻璃"),
    color: t("Black or deep blue with one luminous accent", "黑或深蓝，加一个发光的强调色"),
    motion: t("Smooth, continuous, physics-like", "顺滑、连续、有物理感"),
    avoid: t("paper textures, serif nostalgia, beige", "纸纹、怀旧衬线、米色"),
  },
  {
    type: t("Sharp serif or stretched gothic at large size", "锋利的衬线或拉长的哥特体，放大"),
    layout: t("One lit subject in darkness; let things disappear at the edges", "黑暗里只照亮一个主体，边缘任其消失"),
    shape: t("Deep shadow, strong diagonals, grain", "深阴影、强对角线、颗粒"),
    color: t("Black, oxblood, bone, cold moonlight", "黑、牛血红、骨白、冷月光"),
    motion: t("Slow, with tension before the reveal", "慢，揭开之前先有张力"),
    avoid: t("even lighting, cheerful rounded shapes", "平均的光、开朗的圆形"),
  },
  {
    type: t("Rounded, friendly letterforms, slightly bouncy", "圆润友好的字形，带一点弹性"),
    layout: t("Few big elements with air around them", "少量大元素，周围留空气"),
    shape: t("Very round corners, puffy volumes, soft shadows", "很圆的角、鼓起的体积、软阴影"),
    color: t("Milk, peach, mint, butter, lilac", "牛奶、桃、薄荷、黄油、丁香"),
    motion: t("Squash and spring", "会压扁、会回弹"),
    avoid: t("sharp corners, black backgrounds, small dense text", "尖角、黑底、密密的小字"),
  },
  {
    type: t("Oversized display type that is part of the picture", "超大标题字，本身就是画面"),
    layout: t("Collide things on purpose; crop hard", "故意让东西相撞，大胆裁切"),
    shape: t("Bold patterns, stickers, mixed shapes", "大胆图案、贴纸、混搭形状"),
    color: t("Three or more saturated colours at full strength", "三种以上饱和色，用足"),
    motion: t("Fast, playful, everything reacts", "快、好玩，什么都有反应"),
    avoid: t("beige minimalism, timid accents", "米色极简、胆小的点缀"),
  },
  {
    type: t("Light, wide-set serif or italic display", "轻、疏的衬线或斜体标题"),
    layout: t("Full-bleed images with text floating on them", "满版图片，文字浮在上面"),
    shape: t("Blurred edges, veils, overlapping transparencies", "模糊边缘、薄纱、叠加的透明层"),
    color: t("Dusk pinks, lavender, misty blue, warm glow", "黄昏粉、薰衣草、雾蓝、暖光"),
    motion: t("Long dissolves and slow parallax", "长溶解、慢视差"),
    avoid: t("hard grids, black outlines, spec-sheet tables", "硬网格、黑描边、参数表"),
  },
];
// One line per website and app style, keyed by its English name
export const UI = {
  "Swiss Grid": "strict columns, huge tight sans headline, lots of white, no decoration",
  "Neo-brutalist": "thick black borders, hard offset shadows, flat loud fills, default-looking type set big",
  "AI Gradient": "soft glows behind centred copy, rounded translucent panels",
  Editorial: "serif headlines, real columns, captions, photographs that carry the page",
  "Dark Tech": "near-black canvas, thin borders, mono labels, one luminous accent",
  "Luxury White Space": "tiny light type, one large photograph, extreme margins",
  Terminal: "monospace everything, prompt symbols, one phosphor colour on black",
  "Y2K Chrome": "chrome type, glossy buttons, blue-silver bubbles",
  "Bento Grid": "tiles of different sizes, each with one fact or picture",
  "Hand-drawn Cute": "wobbly outlines, doodles, pastel blobs, rounded hand lettering",
  "Retro Windows": "grey bevelled windows, title bars, pixel icons",
  "Full-bleed Photo": "one photograph fills the screen, short white headline on top",
  Organic: "earth tones, arches, soft photography, humanist type",
  "East Asian White Space": "vertical text, ink and paper tones, asymmetry",
  "White Minimal": "white screens, one action per view, hairline dividers",
  "Dark Dashboard": "dark surfaces, dense numbers, one accent for change",
  Glassmorphism: "blurred translucent sheets over colour",
  "Soft UI": "same-colour surfaces shaped only by light and shadow",
  "Big Type": "type fills the screen, colour blocks instead of cards",
  "Rounded & Cute": "pill shapes, mascots, candy colours",
  "Neon Gradient": "electric gradients on black, glowing charts",
  "Magazine Paper": "paper texture, serif type, wide margins",
  "Pixel Retro": "pixel fonts, hard edges, a limited palette",
};
