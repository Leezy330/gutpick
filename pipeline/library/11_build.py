"""Write the library as site data. python3 11_build.py img data map quick
Reads pool5.json (f id, p path, g domain, s source, st style or -1, h held out for predictions, t title, a author, u link), feat5.npz and col5.json
"""

import json, sys, os, math, random, collections, numpy as np, concurrent.futures as cf
from PIL import Image

S = os.environ["GUTPICK_WORK"]
V = S + "v5/"
OUT = os.environ.get("OUT", "../../")
sys.path[:0] = [V]
import names as nm

CATS = nm.tax.CATS
LONG = int(os.environ.get("LONG", "1000"))
Q = int(os.environ.get("Q", "50"))
SRC = [
    dict(
        k="oi",
        src=("Flickr, via Open Images", "Flickr，经 Open Images 收录"),
        lic="CC BY 2.0",
        lu="https://creativecommons.org/licenses/by/2.0/",
    ),
    dict(
        k="film",
        src=("Open films by Netflix and Blender", "Netflix 与 Blender 的开放电影"),
        lic="CC BY",
        lu="https://creativecommons.org/licenses/by/4.0/",
    ),
    dict(
        k="pc",
        src=("Pepper & Carrot by David Revoy", "David Revoy 的开源漫画 Pepper & Carrot"),
        lic="CC BY 4.0",
        lu="https://www.peppercarrot.com/en/license/index.html",
    ),
    dict(
        k="own",
        src=("Designed for this project; all brands are fictional", "本项目原创设计，品牌都是虚构的"),
        lic="CC BY 4.0",
        lu="https://creativecommons.org/licenses/by/4.0/",
    ),
    dict(k="theme", src=("Open-source website themes", "开源网站主题"), lic="MIT and similar", lu=""),
    dict(
        k="gen",
        src=("AI-generated for this project", "本项目用 AI 生成"),
        lic="CC0",
        lu="https://creativecommons.org/publicdomain/zero/1.0/",
    ),
    dict(
        k="si",
        src=("Smithsonian Open Access", "史密森学会开放馆藏"),
        lic="CC0",
        lu="https://www.si.edu/openaccess",
    ),
    dict(
        k="met",
        src=("The Metropolitan Museum of Art, Open Access", "大都会艺术博物馆开放馆藏"),
        lic="CC0",
        lu="https://www.metmuseum.org/hubs/open-access",
    ),
]
ND = int(os.environ.get("DECKS", "8"))
SI = {s["k"]: i for i, s in enumerate(SRC)}


def shrink(p):
    im = Image.open(p)
    im.draft("RGB", (LONG * 2, LONG * 2))
    im = im.convert("RGB")
    a, b = im.size
    k = min(1, LONG / max(a, b), (5e5 / (a * b)) ** 0.5)
    return im.resize((round(a * k), round(b * k)), Image.LANCZOS) if k < 1 else im


def enc(x):  # heavy pictures get a little less quality, so that the whole library stays well under 1 GB
    p, f = x
    o = f"{V}enc/{f}.avif"
    n = os.path.getsize(o) if os.path.exists(o) else 0
    if not n or n > 45e3 and not os.path.exists(o + ".ok"):
        im = shrink(p)
        sv = lambda i, q: i.save(o + ".tmp", "AVIF", quality=q, speed=8, subsampling="4:2:0", max_threads=1)
        if not n:
            sv(im, Q)
            n = os.path.getsize(o + ".tmp")
        if n > 45e3:
            sv(im, Q - 6)
            n = os.path.getsize(o + ".tmp")
        if n > 60e3:
            w, h = im.size
            sv(im.resize((round(w * 0.88), round(h * 0.88)), Image.LANCZOS), Q - 8)
            n = os.path.getsize(o + ".tmp")
        os.replace(o + ".tmp", o)
        if n > 45e3:
            open(o + ".ok", "w").close()
    return Image.open(o).size, n


def step_enc(I):  # encode by id, so that a later change of order costs nothing
    os.makedirs(V + "enc", exist_ok=True)
    with cf.ProcessPoolExecutor(int(os.environ.get("JOBS", "4"))) as ex:
        return list(ex.map(enc, [(x["p"], x["f"]) for x in I], chunksize=8))


def step_img(I):
    R = step_enc(I)
    [os.makedirs(f"{OUT}img/{k//1000}", exist_ok=True) for k in range(0, len(I), 1000)]
    for i, x in enumerate(I):
        os.link(f"{V}enc/{x['f']}.avif", f"{OUT}img/{i//1000}/{i}.avif")
    json.dump([r[0] for r in R], open(V + "size5.json", "w"))
    z = [r[1] for r in R]
    print(
        "pictures",
        len(R),
        round(sum(z) / 1e6),
        "MB, average",
        round(np.mean(z) / 1e3, 1),
        "KB, median long side",
        np.median([max(r[0]) for r in R]),
    )


def thumb(a):
    p, c = a
    im = Image.open(p)
    im.draft("RGB", (200, 200))
    im = im.convert("RGB")
    w, h = im.size
    m = min(w, h)
    l, t = (w - m) // 2, int((h - m) * 0.42)
    return np.asarray(im.crop((l, t, l + m, t + m)).resize((c, c), Image.LANCZOS))


def step_map(I):
    import umap

    z = np.load(V + "feat5.npz")
    N = len(I)
    g = np.array([CATS.index(x["g"]) for x in I])
    PC = z["PC"].astype(np.float32)
    G = np.eye(len(CATS))[g]
    X = np.concatenate([PC, G * PC.std() * 3.4], 1)
    E = umap.UMAP(n_neighbors=20, min_dist=0.3, random_state=4, n_epochs=200, low_memory=True).fit_transform(
        X.astype(np.float32)
    )
    gw = int(np.ceil((N * 1.6) ** 0.5))
    gh = int(np.ceil(N / gw))
    if E[:, 0].std() < E[:, 1].std():
        E = E[:, ::-1]
    rk = np.argsort(np.argsort(E, 0), 0) / N
    lo, hi = np.percentile(E, 0.5, 0), np.percentile(E, 99.5, 0)
    E = 0.3 * np.clip((E - lo) / (hi - lo), 0, 1) + 0.7 * rk
    cell = np.full(N, -1)
    o = np.argsort(E[:, 0])
    full = np.linspace(0, N, gw + 1).round().astype(int)
    pos = np.full(gw * gh, -1)
    for c in range(gw):
        L = o[full[c] : full[c + 1]]
        L = L[np.argsort(E[L, 1])]
        r = np.linspace(0, gh - 1, len(L)).round().astype(int) if len(L) > 1 else np.array([gh // 2])
        assert len(set(r)) == len(L)
        pos[r * gw + c] = L
    P = np.stack(
        [np.tile((np.arange(gw) + 0.5) / gw, gh) * 1.6, np.repeat((np.arange(gh) + 0.5) / gh, gw)], 1
    )
    T = E * np.array([1.6, 1])
    R = np.random.default_rng(1)  # swap two random cells whenever that shortens the total distance
    Z = np.concatenate(
        [PC / np.linalg.norm(PC, axis=1, keepdims=True), np.zeros((1, PC.shape[1]), np.float32)]
    )
    for it in range(4000):
        a = R.permutation(gw * gh)
        n = len(a) // 2
        s = max(2, int(26 * (1 - it / 4000)))
        ax = a[:n]
        dx = R.integers(-s, s + 1, n)
        dy = R.integers(-s, s + 1, n)
        x = ax % gw + dx
        y = ax // gw + dy
        ok = (x >= 0) & (x < gw) & (y >= 0) & (y < gh)
        ax = ax[ok]
        bx = (y * gw + x)[ok]
        u, ix = np.unique(bx, return_index=True)
        ax, bx = ax[ix], bx[ix]
        m = ~np.isin(bx, ax)
        ax, bx = ax[m], bx[m]
        A, B = pos[ax], pos[bx]
        d = lambda i, c: np.where(i < 0, 0, ((T[i] - P[c]) ** 2).sum(1))
        w = d(A, bx) + d(B, ax) < d(A, ax) + d(B, bx)
        pos[ax[w]], pos[bx[w]] = B[w], A[w]
    cell[pos[pos >= 0]] = np.nonzero(pos >= 0)[0]
    assert (cell >= 0).all() and len(set(cell)) == N
    cs = 32 if N > 9000 else 48
    A = np.full((gh * cs, gw * cs, 3), 12, np.uint8)
    with cf.ProcessPoolExecutor(4) as ex:
        Th = list(ex.map(thumb, [(f"{OUT}img/{i//1000}/{i}.avif", cs) for i in range(N)], chunksize=64))
    for i, t in enumerate(Th):
        y, x = divmod(int(cell[i]), gw)
        A[y * cs : y * cs + cs, x * cs : x * cs + cs] = t
    nc = 4 if N > 9000 else 2
    nr = 2
    tw = math.ceil(gw / nc) * cs
    th = math.ceil(gh / nr) * cs
    F = []
    os.makedirs(OUT + "data/map", exist_ok=True)
    for k in range(nc * nr):
        y, x = divmod(k, nc)
        Image.fromarray(A[y * th : (y + 1) * th, x * tw : (x + 1) * tw]).save(
            f"{OUT}data/map/{k}.avif", quality=50, speed=5
        )
        F.append(f"data/map/{k}.avif")
    lab = []
    for c in range(len(CATS)):
        q = np.stack([cell[g == c] % gw + 0.5, cell[g == c] // gw + 0.5], 1)
        D = (
            ((q[:, None] - q[None][:, R.permutation(len(q))[:300]]) ** 2).sum(2)
            if len(q) < 4000
            else ((q[:, None] - q[R.permutation(len(q))[:300]][None]) ** 2).sum(2)
        )
        d = np.sort(D, 1)[:, : max(5, D.shape[1] // 6)].mean(1)
        b = q[d.argmin()]
        lab.append([c, round(float(b[0]), 1), round(float(b[1]), 1)])
    json.dump(
        dict(
            cell=cell.tolist(), grid=[gw, gh], atlas=dict(tw=tw, th=th, cols=nc, cell=cs, files=F), labels=lab
        ),
        open(V + "map5.json", "w"),
    )
    print("map", gw, gh, sum(os.path.getsize(OUT + f) for f in F) // 1024, "KB")


def clean(s, n):
    s = " ".join(str(s or "").split())
    return s if len(s) <= n else s[: n - 1].rstrip() + "…"


def step_data(I):
    z = np.load(V + "feat5.npz")
    col = json.load(open(V + "col5.json"))
    sz = json.load(open(V + "size5.json"))
    M = json.load(open(V + "map5.json"))
    N = len(I)
    F = np.concatenate([z["ap"][:, None], z["F"], z["Q"], z["PC"]], 1)
    sc = 48
    os.makedirs(OUT + "data/credits", exist_ok=True)
    np.clip(np.round(F * sc), -127, 127).astype(np.int8).tofile(OUT + "data/features.bin")
    B = np.zeros((N, 26), np.uint8)
    for i, x in enumerate(I):
        w, h = sz[i]
        B[i, :6] = [
            CATS.index(x["g"]),
            x["h"],
            255 if x["st"] < 0 else x["st"],
            max(0, min(255, round(math.log(w / h) * 80 + 128))),
            M["cell"][i] & 255,
            M["cell"][i] >> 8,
        ]
        for k, (c, q) in enumerate(col[i][:5]):
            B[i, 6 + k * 4 : 10 + k * 4] = [
                int(c[0:2], 16),
                int(c[2:4], 16),
                int(c[4:6], 16),
                max(1, round(q * 100)),
            ]
    B.tofile(OUT + "data/lib.bin")
    n = collections.Counter(x["s"] for x in I)
    use = [s for s in SRC if n[s["k"]]]
    six = {s["k"]: i for i, s in enumerate(use)}
    for f in os.listdir(OUT + "data/credits"):
        os.remove(OUT + "data/credits/" + f)
    for k in range(0, N, 500):
        open(f"{OUT}data/credits/{k//500}.json", "w", encoding="utf8").write(
            json.dumps(
                [
                    [
                        x["t"] if isinstance(x["t"], int) else clean(x["t"], 110),
                        clean(x["a"], 60),
                        x["u"],
                        six[x["s"]],
                    ]
                    for x in I[k : k + 500]
                ],
                ensure_ascii=False,
                separators=(",", ":"),
            )
        )
    en = lambda a: dict(en=a[1], zh=a[0])
    ph = n["oi"] / N
    about = [
        f"{N:,} pictures, all free to use legally. {n['oi']:,} are photographs people shared on Flickr under CC BY 2.0. {n['own']:,} are websites, apps, posters, packaging, outfits, comics and digital art drawn with code for this project, with fictional brands. {n['met']+n['si']:,} are clothes, furniture, tableware and paintings that museums have released to the public domain. The rest are stills from open films, open-source website themes, and a small set of AI-generated pictures ({n['gen']/N*100:.1f}%) for styles photographs don't cover.",
        f"图库共 {N} 件，全部可以合法使用。其中 {n['oi']} 张是摄影者在 Flickr 上以 CC BY 2.0 分享的照片；{n['own']} 件是为本项目用代码画的网站、手机界面、海报、包装、穿搭、漫画和数字艺术，品牌都是虚构的；{n['met']+n['si']} 件是博物馆放进公有领域的衣服、家具、器物和绘画。其余是开放电影的静帧、开源网站主题，以及少量 AI 生成图（{n['gen']/N*100:.1f}%），用来补上照片里没有的风格。",
    ]
    J = dict(
        v=1,
        n=N,
        nx=16,
        nw=38,
        np=64,
        scale=sc,
        cats=CATS,
        names={c: en(nm.CAT[c]) for c in CATS},
        weight=[2 if c in ("interior", "fash", "film", "web") else 1 for c in CATS],
        scenes=[dict(zh=a, en=b, cats=l) for (a, b), (_, l) in zip(nm.SCN, nm.tax.SCENE)],
        families=[dict(zh=a, en=b) for a, b in nm.FAM.items()],
        styles=[dict(cat=c, zh=s, en=e, fam=f) for c, s, e, f in nm.STY],
        words=[dict(zh=a, en=b) for a, b in nm.WORD.items()],
        axes=[dict(key=k, lo=dict(zh=a, en=c), hi=dict(zh=b, en=d)) for k, a, b, c, d in nm.AX],
        grid=M["grid"],
        atlas=M["atlas"],
        labels=M["labels"],
        decks=ND,
        sources=[dict(src=s["src"], lic=s["lic"], lu=s["lu"], n=n[s["k"]]) for s in use],
        about=about,
    )
    json.dump(
        J, open(OUT + "data/meta.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":")
    )
    print(
        "data",
        N,
        {
            f: os.path.getsize(OUT + "data/" + f) // 1024
            for f in os.listdir(OUT + "data")
            if os.path.isfile(OUT + "data/" + f)
        },
        dict(n),
    )


def step_quick(I):
    """Eight quick decks of 24 pairs. Both sides come from the same domain and different style families, each of the 12 families appears four
    times, and the two pictures are about equally appealing, so that the choice says something about taste."""
    z = np.load(V + "feat5.npz")
    ap = z["ap"]
    r = random.Random(5)
    no = set(json.load(open(V + "noquick.json"))) if os.path.exists(V + "noquick.json") else set()
    fam = [nm.STY[x["st"]][3] if x["st"] >= 0 else -1 for x in I]
    ok = [
        i
        for i, x in enumerate(I)
        if x["h"] == 0
        and fam[i] >= 0
        and x["f"] not in no
        and ap[i] > (0.12 if x["s"] in ("oi", "gen", "met", "si") else -0.2)
        and x.get("sure", 1) >= 0.66
    ]
    by = collections.defaultdict(list)
    for i in ok:
        by[I[i]["g"], fam[i]].append(i)
    hold = [i for i, x in enumerate(I) if x["h"] == 1 and ap[i] > -0.6 and x["f"] not in no]
    used = set()
    D = []
    wt = dict(
        interior=4,
        fash=3,
        film=3,
        web=3,
        arch=2,
        furn=2,
        poster=2,
        indus=2,
        shop=2,
        comic=2,
        table=1,
        acc=1,
        app=2,
        pack=1,
        ai=1,
        photo=1,
        paint=1,
    )
    for d in range(ND):
        best = None
        av = {k: [i for i in v if i not in used] for k, v in by.items()}
        n = lambda g, f: sum(i not in us for i in av.get((g, f), ()))
        for t in range(1500):
            cnt = [4] * 12
            pr = []
            cc = collections.Counter()
            us = set()
            fail = False
            while sum(cnt):
                a = max(range(12), key=lambda f: (cnt[f], r.random()))
                O = [
                    (g, b)
                    for g in wt
                    for b in range(12)
                    if b != a and cnt[b] and cc[g] < wt[g] and n(g, a) > 0 and n(g, b) > 0
                ]
                if not O:
                    fail = True
                    break
                w = [(cnt[b] ** 1.5) * wt[g] for g, b in O]
                g, b = r.choices(O, w)[0]
                A = [i for i in av[g, a] if i not in us]
                B = [i for i in av[g, b] if i not in us]
                if not A or not B:
                    fail = True
                    break
                i = r.choice(A)
                j = min(r.sample(B, min(6, len(B))), key=lambda q: abs(ap[q] - ap[i]))
                pr.append((i, j) if r.random() < 0.5 else (j, i))
                us |= {i, j}
                cc[g] += 1
                cnt[a] -= 1
                cnt[b] -= 1
            if not fail:
                best = pr
                break
        assert best, d
        r.shuffle(best)
        used |= {i for p in best for i in p}
        pool = []
        H = collections.defaultdict(list)
        for i in hold:
            if i not in used:
                H[I[i]["g"]].append(i)
        for g in list(H):
            L = H[g]
            r.shuffle(L)
            for k in range(0, min(len(L) - 1, 6), 2):
                pool.append((L[k], L[k + 1]))
        r.shuffle(pool)
        pool = pool[:36]
        used |= {i for p in pool for i in p}
        D.append(dict(pairs=best, pool=pool))
    json.dump(dict(decks=D), open(OUT + "data/quick.json", "w"), separators=(",", ":"))
    print("quick decks", len(D), [len(d["pool"]) for d in D])


if __name__ == "__main__":
    I = json.load(open(V + "pool5.json"))
    [globals()["step_" + s](I) for s in sys.argv[1:]]
