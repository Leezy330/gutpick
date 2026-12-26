"""The map: 18 regions that together make one uneven, roughly round island, and the retired pictures.

python3 13_map.py umaps thumbs layout preview write
Small domains get larger pictures, so none is crowded out. cut.json lists pictures that were taken out; numbers never change,
so they stay in lib.bin with flag 2 and nothing shows them any more.
"""

import json, sys, os, math, numpy as np, concurrent.futures as cf
from scipy.ndimage import gaussian_filter, distance_transform_edt as edt
from scipy.optimize import linear_sum_assignment as lsa

S = os.environ["GUTPICK_WORK"]
O = os.environ.get("OUT", "../../")
I = json.load(open(S + "v5/pool5.json"))
N = len(I)
cut = set(json.load(open(S + "v6/cut.json")))
CATS = json.load(open(O + "data/meta.json"))["cats"]
g = np.array([CATS.index(x["g"]) for x in I])
live = np.array([i not in cut for i in range(N)])
K = len(CATS)
n = np.array([(live & (g == c)).sum() for c in range(K)])
A = n**0.5
s = np.minimum((A / n) ** 0.5, 2.3 * (A / n).min() ** 0.5)
A = n * s * s
A = A / A.sum()


def umaps():
    import umap

    PC = np.load(S + "v5/feat5.npz")["PC"].astype(np.float32)
    E = np.zeros((N, 2), np.float32)
    for c in range(K):
        q = np.nonzero(live & (g == c))[0]
        e = umap.UMAP(n_neighbors=min(15, len(q) // 3), min_dist=0.4, random_state=4, n_epochs=250).fit_transform(PC[q])
        E[q] = e
        print(CATS[c], len(q), flush=True)
    mu = np.stack([PC[live & (g == c)].mean(0) for c in range(K)])
    np.savez(S + "v6/umap6.npz", E=E, mu=mu)


def layout(seed=3):
    z = np.load(S + "v6/umap6.npz")
    E, mu = z["E"], z["mu"]
    R = np.random.default_rng(seed)
    H, W = 440, 660
    yy, xx = np.mgrid[0:H, 0:W]
    X = (xx + 0.5) / H * 2 - W / H
    Y = (yy + 0.5) / H * 2 - 1
    th = np.arctan2(Y / 0.93, X / 1.40)
    rr = ((np.abs(X) / 1.40) ** 2.25 + (np.abs(Y) / 0.93) ** 2.25) ** (1 / 2.25)
    edge = (
        1
        + 0.035 * np.cos(2 * th + 1.1)
        + 0.04 * np.cos(3 * th + 0.5)
        + 0.035 * np.cos(5 * th + 2.4)
        + 0.02 * np.cos(8 * th + 0.7)
        + 0.012 * np.cos(13 * th)
    )
    M = rr < edge * 0.96
    nz = lambda s: (lambda f: f / f.std())(gaussian_filter(R.normal(size=(H, W)), s))
    wx, wy = 0.032 * nz(26) + 0.014 * nz(9), 0.032 * nz(26) + 0.014 * nz(9)
    P = np.stack([X + wx, Y + wy], -1)[M]
    D = ((mu[:, None] - mu[None]) ** 2).sum(2)
    J = np.eye(K) - 1 / K
    w, v = np.linalg.eigh(-0.5 * J @ D @ J)
    C = v[:, -2:] * np.sqrt(w[-2:])
    C = C / np.abs(C).max(0) * [1.0, 0.62]
    C += R.normal(size=C.shape) * 0.03
    pw = np.zeros(K)
    FP = P
    P = P[R.permutation(len(P))[:14000]]
    for it in range(1500):
        d = ((P[:, None] - C[None]) ** 2).sum(2) - pw
        a = d.argmin(1)
        ar = np.bincount(a, minlength=K) / len(a)
        pw += 0.25 * (A - ar) * (1 if it < 900 else 0.25)
        if it < 900:
            for c in range(K):
                if ar[c]:
                    C[c] += (P[a == c].mean(0) - C[c]) * 0.12
    job = []
    a = (((FP[:, None] - C[None]) ** 2).sum(2) - pw).argmin(1)
    ar = np.bincount(a, minlength=K) / len(a)
    print("area error", np.abs(ar - A).max() / A.min(), flush=True)
    L = np.full((H, W), -1)
    L[M] = a
    pos = np.zeros((N, 2))
    size = np.zeros(N)
    lab = []
    px = 2 / H
    tot = M.sum() * px * px
    for c in range(K):
        q = np.nonzero(live & (g == c))[0]
        m = len(q)
        reg = L == c
        dist = edt(reg) * px
        other = edt(~((L >= 0) & (L != c))) * px
        out = edt(L < 0) * px
        pick = None
        lo, hi = 0.004, 0.09

        def pts(h):
            j = np.arange(-int(1.2 / (h * 0.866)), int(1.2 / (h * 0.866)) + 1)
            u = np.arange(-int(1.7 / h), int(1.7 / h) + 1)
            q = np.stack(
                [(u[None] + (j[:, None] % 2) * 0.5) * h, np.broadcast_to(j[:, None] * h * 0.866, (len(j), len(u)))], -1
            ).reshape(-1, 2)
            q = q + R2.normal(size=q.shape) * h * 0.085
            ix = np.clip(((q + [W / H, 1]) / px).astype(int), 0, [W - 1, H - 1])
            ok = reg[ix[:, 1], ix[:, 0]] & (other[ix[:, 1], ix[:, 0]] > h * 0.62)
            return q[ok], ix[ok]

        core = m - round(m * 0.02)
        for _ in range(26):
            h = (lo + hi) / 2
            R2 = np.random.default_rng(c)
            Q, ix = pts(h)
            if len(Q) >= core:
                lo = h
            else:
                hi = h
        h = lo
        R2 = np.random.default_rng(c)
        Q, ix = pts(h)
        Q = Q[np.argsort(-np.minimum(dist[ix[:, 1], ix[:, 0]], h * 2) + R2.random(len(Q)) * h)][:core]
        # a few strays beyond the shore, so the outline is not a cut line
        ed = np.argwhere(reg & (out <= px * 2))
        St = []
        t = 0
        ctr = Q.mean(0)
        while len(St) < m - core and t < 4000:
            t += 1
            if len(ed) < 5:
                e = Q[R2.integers(len(Q))] + R2.normal(size=2) * h * 2
            else:
                y, x = ed[R2.integers(len(ed))]
                b = np.array([x * px - W / H, y * px - 1])
                d = b / (np.hypot(*b) + 1e-6)
                e = b + d * (h * 0.9 + R2.exponential(0.045)) + R2.normal(size=2) * h
            if abs(e[0]) > 1.485 or abs(e[1]) > 0.985:
                continue
            if len(ed) >= 5:
                ex = (np.clip([(e[0] + W / H) / px, (e[1] + 1) / px], 0, [W - 1, H - 1])).astype(int)
                if L[ex[1], ex[0]] >= 0:
                    continue
            if (
                min(((Q - e) ** 2).sum(1).min(), min((((np.array(St) - e) ** 2).sum(1).min(),) if St else (9,)))
                < (h * (0.98 if len(ed) >= 5 else 0.5)) ** 2
            ):
                continue
            if DUST and ((np.array(DUST)[:, :2] - e) ** 2).sum(1).min() < (h * 1.1) ** 2:
                continue
            St.append(e)
        while len(St) < m - core:  # no shore of its own: tuck the rest between the others
            St.append(Q[R2.integers(len(Q))] + R2.normal(size=2) * h * 0.35)
        DUST.extend(St)
        Q = np.concatenate([Q, St]) if St else Q
        job.append((c, q, Q, h))
        i = np.unravel_index(np.argmax(gaussian_filter(dist, 3)), dist.shape)
        lab.append([c, round(i[1] * px - W / H, 3), round(i[0] * px - 1, 3)])
        print(CATS[c], m, "spacing %.4f" % h, flush=True)
    with cf.ProcessPoolExecutor(4) as ex:
        for c, q, Q, p, z in ex.map(
            assign, [(c, q, Q, h, E[q]) for c, q, Q, h in sorted(job, key=lambda j: -len(j[1]))]
        ):
            pos[q] = p
            size[q] = z
    np.savez(S + "v6/map6.npz", pos=pos, size=size)
    json.dump(lab, open(S + "v6/lab6.json", "w"))


DUST = []


def assign(a):
    c, q, Q, h, e = a
    f = lambda a: (a - a.mean(0)) / a.std(0)
    rk = lambda a: np.argsort(np.argsort(a, 0), 0) / len(a)
    e = 0.5 * f(e) + 0.5 * f(rk(e))
    best = None
    b = f(Q)
    R2 = np.random.default_rng(c + 50)
    s = R2.permutation(len(Q))[:200]
    for flip in ([1, 1], [1, -1], [-1, 1], [-1, -1]):
        for sw in (0, 1):
            k = (e[:, ::-1] if sw else e) * flip
            cost = ((b[s][:, None] - k[None]) ** 2).sum(2).min(1).mean()
            if best is None or cost < best[0]:
                best = (cost, k)
    co = ((best[1][:, None] - b[None]) ** 2).sum(2)
    r, k = lsa(co)
    p = np.zeros_like(Q)
    p[r] = Q[k]
    return c, q, Q, p, h * R2.choice([0.82, 0.9, 0.97, 1.04], len(q))


def thumb(a):
    from PIL import Image

    i, cs = a
    im = Image.open(f"{O}img/{i//1000}/{i}.avif").convert("RGB")
    w, h = im.size
    q = min(w, h)
    y = int((h - q) * 0.42)
    return np.asarray(im.crop(((w - q) // 2, y, (w - q) // 2 + q, y + q)).resize((cs, cs), Image.LANCZOS))


def thumbs(cs=32):
    ids = np.nonzero(live)[0]
    with cf.ProcessPoolExecutor(3) as ex:
        T = np.stack(list(ex.map(thumb, [(int(i), cs) for i in ids], chunksize=64)))
    np.save(S + "v6/thumbs6.npy", T)
    print(T.shape)


def preview():
    from PIL import Image

    T = np.load(S + "v6/thumbs6.npy")
    z = np.load(S + "v6/map6.npz")
    W, H = 2400, 1600
    im = Image.new("RGB", (W, H), (12, 12, 12))
    ids = np.nonzero(live)[0]
    for k, i in enumerate(ids):
        x, y = z["pos"][i]
        s = max(3, int(z["size"][i] * H / 2 + 0.5))
        im.paste(
            Image.fromarray(T[k]).resize((s, s), 2), (int((x + 1.5) / 3 * W - s / 2), int((y + 1) / 2 * H - s / 2))
        )
    im.save(S + "v6/map6.jpg", quality=88)


def write():
    """data/map.bin: x, y (16 bits each, 0 to 65535 is -1.5 to 1.5) and size (byte / 5000) for every picture; data/map/*.avif: 32-pixel tiles"""
    from PIL import Image

    M = json.load(open(O + "data/meta.json"))
    z = np.load(S + "v6/map6.npz")
    pos, size = z["pos"], z["size"]
    R = sorted(cut)
    ids = np.nonzero(live)[0]
    T = np.load(S + "v6/thumbs6.npy")
    B = np.fromfile(O + "data/lib.bin", np.uint8).reshape(N, 26)
    o = np.lexsort((np.round((pos[ids, 0] + 1.5) * 30), np.round((pos[ids, 1] + 1) * 20), g[ids]))
    order = ids[o]
    tile = np.full(N, 65535)
    tile[order] = np.arange(len(order))
    B[R, 1] = 2
    B[:, 4] = tile & 255
    B[:, 5] = tile >> 8
    B.tofile(O + "data/lib.bin")
    A = np.zeros((N, 5), np.uint8)
    X = np.round((pos[:, 0] + 1.5) / 3 * 65535).astype(int)
    Y = np.round((pos[:, 1] + 1.5) / 3 * 65535).astype(int)
    A[:, 0] = X & 255
    A[:, 1] = X >> 8
    A[:, 2] = Y & 255
    A[:, 3] = Y >> 8
    A[:, 4] = np.clip(np.round(size * 5000), 0, 255)
    A[R] = 0
    A.tofile(O + "data/map.bin")
    C, cs = 80, 32
    per = C * C
    F = []
    for k in range(math.ceil(len(order) / per)):
        L = np.arange(k * per, min(len(order), (k + 1) * per))
        im = np.full((math.ceil(len(L) / C) * cs, C * cs, 3), 12, np.uint8)
        for q, t in enumerate(L):
            y, x = divmod(q, C)
            im[y * cs : y * cs + cs, x * cs : x * cs + cs] = T[o[t]]
        F.append(f"data/map/{k}.avif")
        Image.fromarray(im).save(O + F[-1], quality=52, speed=6)
    M["live"] = len(ids)
    M["count"] = np.bincount(g[ids], minlength=K).tolist()
    M["map"] = dict(cols=C, cell=cs, files=F, labels=json.load(open(S + "v6/lab6.json")))
    json.dump(M, open(O + "data/meta.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    [globals()[a]() for a in sys.argv[1:]]
