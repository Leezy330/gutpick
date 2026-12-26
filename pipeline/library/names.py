import sys

sys.path[:0] = ["GUTPICK_WORK/v3"]
import tax

CAT = dict(
    arch=("建筑", "Architecture"),
    photo=("摄影", "Photography"),
    paint=("绘画", "Painting"),
    interior=("装修", "Interiors"),
    film=("电影画面", "Film stills"),
    fash=("穿搭", "Fashion"),
    furn=("家具灯具", "Furniture"),
    nature=("自然风景", "Nature"),
    indus=("汽车数码", "Cars & devices"),
    comic=("漫画", "Comics"),
    web=("网站", "Websites"),
    app=("手机界面", "App screens"),
    poster=("海报", "Posters"),
    pack=("包装", "Packaging"),
    ai=("AI 风格", "AI styles"),
    table=("餐具器物", "Tableware"),
    shop=("店铺空间", "Shops & cafés"),
    acc=("鞋包配饰", "Accessories"),
)
SCN = [("住", "Live"), ("穿", "Wear"), ("用", "Use"), ("看", "Watch"), ("去", "Go")]
FAM = dict(
    zip(
        tax.FAM,
        [
            "Quiet Minimal",
            "Warm Natural",
            "Eastern Calm",
            "Classic Opulence",
            "Vintage Nostalgia",
            "Modern Geometry",
            "Raw Industrial",
            "Sleek Futurism",
            "Dark Drama",
            "Soft & Cute",
            "Loud & Vivid",
            "Dreamy Romance",
        ],
    )
)
AX = [
    ("sat", "素淡", "浓烈", "Muted", "Vivid"),
    ("warm", "冷调", "暖调", "Cool", "Warm"),
    ("light", "幽暗", "明亮", "Dark", "Bright"),
    ("contrast", "柔和", "强反差", "Soft", "High-contrast"),
    ("space", "饱满", "留白", "Full", "Spacious"),
    ("sym", "不对称", "对称", "Asymmetric", "Symmetric"),
    ("lonely", "热闹", "孤寂", "Lively", "Solitary"),
    ("nature", "人造", "自然", "Man-made", "Natural"),
    ("patina", "崭新", "旧痕", "Pristine", "Worn"),
    ("minimal", "繁饰", "极简", "Ornate", "Minimal"),
    ("geo", "曲线", "直线", "Curved", "Straight"),
    ("abstract", "具象", "抽象", "Literal", "Abstract"),
    ("grand", "亲密", "宏大", "Intimate", "Grand"),
    ("calm", "动势", "静谧", "Dynamic", "Still"),
    ("future", "古典", "未来", "Classical", "Futuristic"),
    ("hand", "工业感", "手工感", "Machined", "Handmade"),
]
WORD = dict(
    zip(
        "克制 诗意 粗粝 温润 冷峻 丰盛 孤独 神秘 戏剧 童趣 庄严 轻盈 厚重 锋利 柔软 野性 精致 怀旧 未来 破败 秩序 混乱 宁静 热烈 忧郁 幽默 朴素 华丽 空灵 怪诞 浪漫 工业 田园 梦幻 优雅 力量 暗黑 明快".split(),
        "Restrained Poetic Raw Mellow Austere Abundant Lonely Mysterious Theatrical Playful Solemn Weightless Massive Sharp Tender Wild Refined Nostalgic Futuristic Decayed Orderly Chaotic Serene Fiery Melancholic Witty Humble Opulent Ethereal Grotesque Romantic Industrial Pastoral Dreamlike Elegant Powerful Gothic Cheerful".split(),
    )
)
EN = dict(
    interior="Wabi-sabi|Cream & Curves|Scandinavian|Japandi Wood|Modern Minimal|Mid-century|Industrial Loft|French|New Chinese|Country|Memphis|Bohemian|Art Deco|Mediterranean|Space Age|Dark Academia",
    shop="White Cube|Japanese Timber|Raw Concrete|American Retro|Greenhouse|Neon Night|French Bistro|Organic Cave|Pop Colour|Tea House",
    fash="Minimal Office|Old Money|Streetwear|Japanese City Boy|Techwear|Gorpcore|Seventies|Y2K|French Ease|Dark Avant-garde|Boho|Preppy|Modern Chinese|Athleisure|Dopamine",
    acc="Minimal|Vintage|Technical|Jewels & Pearls|Hand-made Leather|Sculptural|Sweet|Folk Craft",
    furn="Mid-century|Scandinavian|Bauhaus|Japanese|Postmodern|Organic Curves|Industrial|Classical|Rattan|Clear & Futuristic",
    table="Rough Japanese Stoneware|Nordic White|Coloured Glass|Blue & White|Matte Black|French Vintage|Pinched by Hand|Cold Metal|Farmhouse Enamel",
    comic="Noir Comic|Superhero|Black & White Manga|Healing Anime|Ligne Claire|Halftone Pop|Cyberpunk Comic|Watercolour Picture Book|Ink Wash Comic|Old Newspaper Strip|Dark Fantasy|Flat Minimal Comic|Colour Fantasy",
    ai="Vaporwave|Surreal Dream|Claymation|Glass Gradient|Isometric Miniature|Low Poly|Cyber Neon|Solarpunk|Liquid Metal|Origami|Plush Knit|Glitch|Inflatable|Double Exposure|Dark Baroque",
    pack="Apothecary|Vintage Illustration|New Chinese Pop|Bold Geometry|Black & Gold|Kraft Paper|Candy Cute|Metallic Future|Japanese White Space",
    film="Neon Rain|Candy Symmetry|Cold Sci-fi|Film Noir|Frontier|Quiet Everyday|Epic Fantasy|Seventies Film|Wasteland|Fever Dream",
    arch="Board-formed Concrete|Glass House|Chinese Courtyard|Nordic Timber|Whitewashed Mediterranean|Stone Village|Futurist Curves|Red Brick|Tropical Resort|Japanese Townhouse|Colourful Postmodern|European Classical|Gothic Stone|Modern High-rise|Victorian Timber",
    indus="Classic Vintage|White Minimal|Streamlined Future|Rugged Box|Transparent Tech|Black Performance|Coloured Plastic|Wood & Aluminium|Old Machinery",
    paint="Abstract Expression|Geometric Abstraction|Impressionist|Japanese Print|Minimal Line|Flat Illustration|Surrealist|Ink Wash|Fauvist|Watercolour|Dutch Master|Colour Field|Realist Landscape|Classical Figure",
    web="Swiss Grid|Neo-brutalist|AI Gradient|Editorial|Dark Tech|Luxury White Space|Terminal|Y2K Chrome|Bento Grid|Hand-drawn Cute|Retro Windows|Full-bleed Photo|Organic|East Asian White Space",
    app="White Minimal|Dark Dashboard|Glassmorphism|Soft UI|Big Type|Rounded & Cute|Neon Gradient|Magazine Paper|Pixel Retro|Neo-brutalist",
    poster="Swiss International|Bauhaus|Memphis|Japanese Minimal|Psychedelic Sixties|Constructivist|Brutal Type|Blurred Gradient|Vintage Travel|New Chinese Pop|Acid|Paper Cut-out|Halftone Pop|Line Geometry",
    photo="High-contrast Black & White|Neon Night|Silhouette & Dusk|Still Life & Macro|Street & City|Lines & Patterns|Fog & Mood|Faded Vintage|Animals",
    nature="Snow & Ice|Forest & Mist|Coast & Islands|Desert & Badlands|Flowers & Leaves|Meadow & Farmland|Stars & Aurora|Volcano & Canyon|Lakes & Reflections|High Mountains",
)
STY = [(c, s, EN[c].split("|")[list(tax.STY[c]).index(s)], f) for c, s, f in tax.SK]
for c in EN:
    assert len(EN[c].split("|")) == len(tax.STY[c]), c
if __name__ == "__main__":
    print(len(STY), len(WORD), set(CAT) == set(tax.CATS))
