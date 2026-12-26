"""Features of the chosen pictures: 16 named scales, 6 indicators, principal components of the visual embedding, main colours.
Pixel scales are measured in the picture. Meaning scales are the difference in CLIP ViT-L/14 similarity to descriptions of both ends. Every scale is standardised within its domain.
"""

import json, sys, os, numpy as np, concurrent.futures as cf
from PIL import Image

S = os.environ["GUTPICK_WORK"]
sys.path.insert(0, S + "work")
SEM = {
    "lonely": (
        [
            "a lonely, desolate, empty scene",
            "a single small thing alone in emptiness",
            "solitude, silence, nobody around",
        ],
        [
            "many people together, a lively crowd",
            "a busy, bustling, cheerful scene full of things",
            "abundance, festivity and noise",
        ],
    ),
    "nature": (
        [
            "living nature: trees, water, mountains, flowers",
            "natural organic materials: wood, leaves, stone, wool",
            "something grown, not made",
        ],
        [
            "man-made machinery and metal",
            "artificial plastic, neon and concrete",
            "a fully artificial urban environment",
        ],
    ),
    "patina": (
        [
            "old, weathered, worn surface with patina",
            "aged material showing traces of history",
            "rust, cracks and faded paint",
        ],
        ["brand new, clean, pristine surface", "polished flawless new material", "spotless and freshly made"],
    ),
    "minimal": (
        ["minimalist, simple, plain, uncluttered design", "bare essential form with no decoration"],
        [
            "ornate, highly decorated, richly detailed design",
            "elaborate ornament and intricate pattern everywhere",
        ],
    ),
    "geo": (
        ["strict geometric shapes, straight lines and grids", "rigid rectangular geometry"],
        ["flowing organic curves", "soft irregular rounded shapes"],
    ),
    "abstract": (
        [
            "an abstract composition of shapes and colors",
            "a close-up texture or pattern, hard to recognize",
            "an ambiguous, nearly abstract image",
        ],
        [
            "a clear realistic picture of a recognizable thing",
            "a detailed documentary picture of a person, animal or building",
        ],
    ),
    "grand": (
        [
            "a vast monumental scene of enormous scale",
            "a towering monumental structure seen from below",
            "an epic sweeping panorama to the horizon",
        ],
        ["a small intimate close-up", "a tiny delicate object", "a cozy little corner"],
    ),
    "calm": (
        [
            "a calm, silent, motionless scene",
            "tranquil still water and quiet air",
            "a serene, balanced, quiet composition",
        ],
        [
            "violent motion, storm or explosion",
            "a fast, dynamic diagonal composition",
            "chaotic, energetic, dramatic action",
        ],
    ),
    "future": (
        ["futuristic, avant-garde, high-tech", "sleek contemporary modern style"],
        ["classical, traditional, historical style", "antique and old-fashioned"],
    ),
    "hand": (
        ["handcrafted, handmade by an artisan", "visible brushwork, stitches and tool marks"],
        ["mass-produced industrial product", "precise machine manufacturing"],
    ),
}
TECH = ["sleek modern technology", "contemporary glass and steel design", "a futuristic machine or structure"]
WILD = ["trees, plants and greenery", "mountains, sea, sky and open landscape", "natural wood and stone"]
AX = ["sat", "warm", "light", "contrast", "space", "sym"] + list(SEM)
HY = ["h_warmmute", "h_space", "h_lonely", "h_naturetech", "h_patina", "h_imperfect"]


def pixels(p):
    im = Image.open(p).convert("RGB")
    s = im.copy()
    s.thumbnail((256, 256))
    a = np.asarray(s, np.float64) / 255
    l = (
        np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
        @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]])
        / np.array([0.95047, 1, 1.08883])
    )
    f = np.where(l > 0.008856, np.cbrt(l), 7.787 * l + 16 / 116)
    L = 116 * f[..., 1] - 16
    A = 500 * (f[..., 0] - f[..., 1])
    B = 200 * (f[..., 1] - f[..., 2])
    Cc = np.hypot(A, B)
    # warm or cool: the red and yellow side is positive, weighted by chroma
    warm = ((A * 0.45 + B * 0.9)).mean()
    g = np.hypot(np.gradient(L, axis=0), np.gradient(L, axis=1))
    k = 8
    h, w = [x // k * k for x in g.shape]
    blk = g[:h, :w].reshape(h // k, k, w // k, k).mean((1, 3))
    space = (blk < 2.2).mean()

    def sm(n):  # correlation with the mirror image
        t = np.asarray(s.convert("L").resize((n, n), Image.BOX), np.float64)
        m = t[:, ::-1]
        t0 = t - t.mean(1, keepdims=True)
        m0 = m - m.mean(1, keepdims=True)
        return (t0 * m0).sum() / ((t0**2).sum() + n * n * 4)

    c, fi = sm(12), sm(64)
    # straightness: the share of strong edges that run horizontally or vertically
    gy, gx = np.gradient(L)
    m = np.hypot(gx, gy)
    k2 = m > np.percentile(m, 85)
    th = np.abs(np.degrees(np.arctan2(gy[k2], gx[k2]))) % 90
    hv = (np.minimum(th, 90 - th) < 9).mean()
    # muted warm: a warm hue at low chroma. Black and white scores near 0 and is not mistaken for warm
    cm = Cc.mean()
    wm = (A * 0.45 + B * 0.9).mean() / (cm + 5) * np.clip(1 - (cm - 12) / 28, 0, 1)
    q = im.resize((96, 96), Image.BOX).quantize(5, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[:15]
    cnt = sorted(q.getcolors(), reverse=True)
    cols = [("%02x%02x%02x" % tuple(pal[i * 3 : i * 3 + 3]), round(n / 9216, 2)) for n, i in cnt]
    return [Cc.mean(), warm, L.mean(), L.std(), space, c], c - 0.9 * fi if c > 0.35 else None, cols, hv, wm


def main(sel, emb, out, model="l14"):
    import clip

    I = json.load(open(sel))
    z = np.load(emb)
    ix = {k: i for i, k in enumerate(z["n"])}
    V = np.stack([z["v"][ix[x["f"]]] for x in I])
    g = np.array([x["g"] for x in I])
    with cf.ProcessPoolExecutor(4) as ex:
        R = list(ex.map(pixels, [x["p"] for x in I], chunksize=16))
    F = np.zeros((len(I), len(AX)))
    F[:, :6] = [r[0] for r in R]
    ts = []
    sp = []
    for a, (p, n) in list(SEM.items()) + [("nt", (TECH, WILD))]:
        sp.append((len(ts), len(p), len(n)))
        ts += p + n
    T = clip.text(model, ts)
    sc = []
    for s, p, n in sp:
        sc.append((V @ T[s : s + p].T).mean(1) - (V @ T[s + p : s + p + n].T).mean(1))
    F[:, 6:] = np.stack(sc[:-1], 1)
    s, p, n = sp[-1]
    tech = (V @ T[s : s + p].T).mean(1)
    wild = (V @ T[s + p : s + p + n].T).mean(1)

    def zc(x):  # robust standardisation within the domain, clipped
        y = np.zeros(len(x))
        for c in set(g):
            m = g == c
            u = x[m]
            md = np.median(u)
            s = 1.4826 * np.median(np.abs(u - md)) + 1e-9
            y[m] = np.clip((u - md) / s, -2.6, 2.6)
        return y

    F = np.stack([zc(F[:, j]) for j in range(F.shape[1])], 1)
    gi = AX.index("geo")
    F[:, gi] = zc(0.6 * F[:, gi] + 0.6 * zc(np.array([r[3] for r in R])))
    a = lambda n: F[:, AX.index(n)]
    imp = np.array([np.nan if r[1] is None else r[1] for r in R])
    im2 = np.where(np.isnan(imp), np.nan, imp)
    med = np.nanmedian(im2)
    sd = np.nanstd(im2)
    # symmetrical at large, uneven in detail: it takes both. Fully asymmetrical pictures score low
    impz = np.where(np.isnan(im2), -1.2, 0.6 + (im2 - med) / sd)
    H = np.stack(
        [
            zc(np.array([r[4] for r in R])),
            a("space"),
            np.where(g == "arch", a("lonely"), np.nan),
            np.where(
                np.isin(g, ["arch", "interior", "furn", "indus"]),
                zc(np.minimum(zc(tech), zc(wild)) + 0.15 * (zc(tech) + zc(wild))),
                np.nan,
            ),
            a("patina"),
            np.clip(impz, -2.6, 2.6),
        ],
        1,
    )
    # components: subtract the mean of the domain first, so that only differences within it remain
    W = V.copy()
    for c in set(g):
        W[g == c] -= W[g == c].mean(0)
    U, sv, Vt = np.linalg.svd(W, full_matrices=False)
    PC = U[:, :44] * sv[:44]
    PC /= PC[:, :1].std()
    print("variance explained by the components", round((sv[:44] ** 2).sum() / (sv**2).sum(), 3))
    print(
        "highest correlation between scales",
        sorted(
            [(round(abs(np.corrcoef(F.T)[i, j]), 2), AX[i], AX[j]) for i in range(16) for j in range(i)],
            reverse=True,
        )[:8],
    )
    np.savez(out, F=F, H=H, PC=PC, g=g, V=V)
    json.dump([r[2] for r in R], open(out.replace(".npz", "_col.json"), "w"))


if __name__ == "__main__":
    main(*sys.argv[1:])
