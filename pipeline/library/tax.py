"""Domains, areas of life, style families, and the styles of each domain. The English prompts are only used to label photographs."""

from styles import ST

CATS = [
    "arch",
    "photo",
    "paint",
    "interior",
    "film",
    "fash",
    "furn",
    "nature",
    "indus",
    "comic",
    "web",
    "app",
    "poster",
    "pack",
    "ai",
    "table",
    "shop",
    "acc",
]
SCENE = [
    ["住", ["interior", "arch", "furn", "table"]],
    ["穿", ["fash", "acc"]],
    ["用", ["indus", "app", "web", "pack"]],
    ["看", ["film", "comic", "paint", "photo", "poster", "ai"]],
    ["去", ["shop", "nature"]],
]
FAM = [
    "极简克制",
    "自然温润",
    "东方意韵",
    "古典华丽",
    "复古怀旧",
    "现代几何",
    "粗粝工业",
    "未来科技",
    "暗黑戏剧",
    "柔软可爱",
    "浓烈张扬",
    "诗意梦幻",
]
f = {n: i for i, n in enumerate(["简", "自", "东", "古", "旧", "几", "粗", "未", "暗", "软", "浓", "梦"])}
f["—"] = -1
MAP = dict(
    interior="侘寂自 奶油风软 北欧简 日式原木东 现代极简简 中古旧 工业风粗 法式古 新中式东 美式乡村旧 孟菲斯浓 波西米亚浓 装饰艺术古 地中海自 太空未来未 暗黑学院暗",
    shop="纯白极简简 木质日式东 水泥粗野粗 美式复古旧 植物温室自 霓虹夜色未 法式小馆古 有机洞穴自 彩色波普浓 茶馆东方东",
    fash="极简通勤简 老钱风古 街头粗 日系城市自 机能风未 山系户外自 七十年代旧 千禧辣妹浓 法式慵懒梦 暗黑先锋暗 波西米亚浓 学院旧 新中式东 运动休闲几 多巴胺浓",
    acc="极简简 复古旧 机能运动未 奢华珠光古 手作皮革自 前卫雕塑几 甜美可爱软 民族手工浓",
    furn="中古旧 北欧简 包豪斯几 日式东 后现代浓 有机曲面软 工业粗 古典古 藤编自 透明未来未",
    table="日式粗陶东 北欧白瓷简 彩色玻璃浓 青花东 极简黑简 法式复古古 手捏不规则软 金属冷感粗 搪瓷乡村旧",
    comic="黑色美漫暗 英雄美漫浓 黑白日漫— 治愈动画梦 欧漫清线几 波普半调浓 赛博朋克漫画未 水彩绘本软 水墨国漫东 旧报纸连环画旧 暗黑奇幻暗 扁平极简漫画简 奇幻彩漫梦",
    ai="蒸汽波旧 超现实梦境梦 黏土软 玻璃渐变未 等距微缩几 低多边形几 赛博霓虹未 太阳朋克自 液态金属未 折纸简 毛绒针织软 故障艺术粗 充气玩具软 双重曝光梦 暗黑巴洛克暗",
    pack="药剂极简简 复古插画旧 国潮东 大胆几何几 黑金高端古 自然牛皮纸自 糖果可爱软 金属未来未 日式留白东",
    film="霓虹夜雨未 糖果对称软 冷峻科幻未 黑色电影暗 西部荒野粗 日常静物自 史诗奇幻梦 七十年代胶片旧 末日废土粗 迷幻梦境梦",
    arch="清水混凝土粗 玻璃森林屋简 中式院落东 北欧木屋自 地中海白屋自 石砌乡村旧 未来曲面未 红砖粗 热带度假自 日式町屋东 彩色后现代浓 欧式古典古 哥特石构暗 现代高楼几 维多利亚木屋旧",
    indus="复古经典旧 极简白简 未来流线未 粗犷方盒粗 透明电子未 暗黑性能暗 彩色塑料浓 木与铝自 老式机械旧",
    paint="抽象表现浓 几何抽象几 印象派梦 日式版画东 极简线稿简 平涂插画几 超现实绘画梦 水墨写意东 野兽派浓 水彩自 荷兰古典暗 色域简 写实风景自 古典人物古",
    web="瑞士网格几 新粗野浓 渐变智能未 杂志编辑古 暗色科技未 奢侈留白简 终端粗 千禧金属旧 便当格几 可爱手绘软 复古视窗旧 沉浸大图暗 自然有机自 东方留白东",
    app="极简白简 暗色仪表未 玻璃拟态梦 新拟物软 大字报浓 圆润可爱软 霓虹渐变未 杂志纸感古 像素复古旧 新粗野浓",
    poster="瑞士国际几 包豪斯几 孟菲斯浓 日式极简东 迷幻六十年代旧 构成主义粗 粗野大字粗 弥散渐变梦 复古旅行旧 新国潮东 酸性设计暗 剪纸拼贴软 网点波普浓 线性几何几",
    photo="黑白高反差暗 夜色霓虹未 剪影与黄昏梦 静物微距自 街头与城市粗 线条与图案几 雾与氛围梦 褪色旧照旧 动物—",
    nature="雪与冰— 森林与雾— 海岸与岛屿— 沙漠与荒原— 花与叶— 草甸与田园— 星空与极光— 火山与峡谷— 湖泊与倒影— 高山—",
)
STY = {c: {w[:-1]: f[w[-1]] for w in s.split()} for c, s in MAP.items()}
P = {c: dict(v["st"]) for c, v in ST.items() if c in STY}
P["arch"].update(
    {
        "欧式古典": "grand european palace, neoclassical mansion with columns, country estate",
        "哥特石构": "gothic stone cathedral, medieval castle, pointed arches, dark stone",
        "现代高楼": "modern high-rise apartment block, glass office tower, city facade grid",
        "维多利亚木屋": "victorian wooden house with porch, painted timber, american historic home",
    }
)
P["indus"].update({"老式机械": "antique typewriter, old radio, steam locomotive, vintage mechanical machine"})
P["paint"].update(
    {
        "写实风景": "realistic landscape oil painting, hudson river school, river and mountains",
        "古典人物": "realist oil painting of a person, genre scene, figure in an interior",
    }
)
P["photo"] = {
    "黑白高反差": "high contrast black and white photograph",
    "夜色霓虹": "city at night, neon lights, light trails, long exposure",
    "剪影与黄昏": "silhouette against an orange sunset sky",
    "静物微距": "macro photograph, still life close-up of an object, shallow focus",
    "街头与城市": "daytime street photography, city street, buildings, traffic",
    "线条与图案": "abstract architectural lines, geometric repetition, symmetry, spiral staircase",
    "雾与氛围": "fog, mist, moody grey atmosphere",
    "褪色旧照": "faded vintage photograph, sepia, film grain, old style",
    "动物": "photograph of an animal, bird or horse",
}
P["nature"] = {
    "雪与冰": "snow, ice, glacier, winter landscape",
    "森林与雾": "forest, trees, misty woodland",
    "海岸与岛屿": "ocean coast, cliffs, tropical island, turquoise sea",
    "沙漠与荒原": "desert, sand dunes, dry barren land, red rocks",
    "花与叶": "close-up of flowers and leaves, plants",
    "草甸与田园": "green meadow, fields, rolling hills, countryside",
    "星空与极光": "night sky, milky way, aurora",
    "火山与峡谷": "volcano, lava, canyon, dramatic rock formation",
    "湖泊与倒影": "calm lake, river, water reflection",
    "高山": "mountain peaks, alpine scenery",
}
P["web"] = {
    "瑞士网格": "swiss style website, huge bold sans-serif type, white background, strict grid",
    "新粗野": "neo-brutalist website, thick black borders, hard shadows, flat bright yellow",
    "渐变智能": "modern AI SaaS landing page, soft purple gradient, rounded cards, centered headline",
    "杂志编辑": "editorial magazine website, serif headlines, columns of text",
    "暗色科技": "dark mode developer website, black background, neon accent, dashboard",
    "奢侈留白": "luxury brand website, lots of white space, small thin type, single photo",
    "终端": "command line terminal website, monospace green text on black",
    "千禧金属": "y2k website, chrome text, glossy blue bubbles",
    "便当格": "bento grid website, rounded tiles, big number",
    "可爱手绘": "cute playful website, hand drawn blobs, pastel colors, rounded letters",
    "复古视窗": "retro windows 95 desktop style website, grey windows, teal background",
    "沉浸大图": "full screen photo hero website with large white headline",
    "自然有机": "organic natural website, earthy green and beige, arch shaped photos",
    "东方留白": "east asian style website, vertical chinese text, ink and paper",
}
SK = [(c, s, STY[c][s]) for c in CATS for s in STY[c]]
if __name__ == "__main__":
    for c in P:
        assert set(P[c]) == set(STY[c]) or c in ("app", "poster"), (c, set(P[c]) ^ set(STY[c]))
    import collections

    print(len(SK), collections.Counter(FAM[x[2]] if x[2] >= 0 else "无" for x in SK))
    assert sorted(sum([v for _, v in SCENE], [])) == sorted(CATS)
