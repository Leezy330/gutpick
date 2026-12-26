"""Style labels for new pictures. The teacher is the earlier library, labelled by eye (logistic regression on L/14 vectors), combined with
text prompts. A label is given only when both agree and the confidence is high. Everything else stays unlabelled.
python3 09_styles.py test | run   → tag5.json {id: [style, confidence]}"""

import json, sys, os, numpy as np, collections

S = os.environ["GUTPICK_WORK"]
sys.path[:0] = [S + "work", S + "v5", S + "v3"]
import clip, names as nm

tax = nm.tax
NOUN = dict(
    arch="building exterior, architecture",
    interior="interior design of a room",
    shop="interior of a cafe or shop",
    fash="fashion outfit",
    acc="accessory product photo",
    furn="furniture",
    table="tableware",
    film="film still",
    indus="product design, car or device",
    paint="painting",
    web="website design screenshot",
    photo="photograph",
    nature="landscape photograph",
    pack="packaging design",
    comic="comic",
    poster="poster",
    app="app screen",
    ai="digital art",
)
P = json.load(open("pool5_old.json"))
zV = np.load(S + "v4/feat.npz")["V"]
I = json.load(open(S + "v4/pool.json"))
OV = {x["f"]: zV[i] for i, x in enumerate(I)}
STY = nm.STY
if not os.path.exists("tagtext.npz"):  # all text at once, to save memory
    L = []
    ix = []
    for c in nm.tax.CATS:
        pr = getattr(tax, "P", {}).get(c, {})
        q = [f"{pr.get(x[1],x[2])}, {NOUN[c]}" for x in STY if x[0] == c] + [
            f"an ordinary {NOUN[c]}, no particular style"
        ]
        ix.append((c, len(L), len(q)))
        L += q
    T = np.concatenate([clip.text("l14", L)])
    np.savez("tagtext.npz", **{c: T[a : a + n] for c, a, n in ix})
TX = {k: v.astype(np.float64) for k, v in np.load("tagtext.npz").items()}


def soft(a):
    a = a - a.max(1, keepdims=True)
    e = np.exp(a)
    return e / e.sum(1, keepdims=True)


def fit(X, Y, k, sw, l=3e-3, it=250, lr=0.5):
    n, d = X.shape
    W = np.zeros((k, d))
    b = np.zeros(k)
    T = np.eye(k)[Y]
    PW, Pb = W, b
    for t in range(it):
        m = t / (t + 3)
        YW, Yb = W + m * (W - PW), b + m * (b - Pb)
        G = (soft(X @ YW.T + Yb) - T) * sw[:, None] / sw.sum()
        PW, Pb = W, b
        W = YW - lr * (G.T @ X + l * YW)
        b = Yb - lr * G.sum(0)
    return W, b


class M:
    def __init__(s, c):
        s.c = c
        s.S = [t for t in range(len(STY)) if STY[t][0] == c]
        m = len(s.S)
        L = [x for x in P if x["g"] == c and x["f"] in OV]
        s.X = np.stack([OV[x["f"]] for x in L]).astype(np.float64)
        s.Y = np.array([s.S.index(x["st"]) if x["st"] >= 0 else m for x in L])
        s.mu = s.X.mean(0)
        s.T = TX[c]
        s.pri = (s.X @ s.T.T).mean(0)
        s.m = m

    def zs(s, X):
        return soft(100 * (X @ s.T.T - 0.6 * s.pri))

    def train(s, ix):
        X = (s.X[ix] - s.mu) * 12
        Y = s.Y[ix]
        cnt = np.bincount(Y, minlength=s.m + 1)
        return fit(X, Y, s.m + 1, (1 / np.maximum(cnt[Y], 3)) ** 0.6)

    def pred(s, w, X):
        A = soft((X - s.mu) * 12 @ w[0].T + w[1])
        Z = s.zs(X)
        Q = A**0.65 * Z**0.35
        return Q / Q.sum(1, keepdims=True)


if __name__ == "__main__":
    if sys.argv[1] == "test":
        for c in nm.tax.CATS:
            if c in ("comic", "app", "poster", "ai"):
                continue
            m = M(c)
            n = len(m.Y)
            r = np.random.default_rng(0).permutation(n)
            Q = np.zeros((n, m.m + 1))
            for k in range(5):
                te = r[k::5]
                tr = np.setdiff1d(r, te)
                Q[te] = m.pred(m.train(tr), m.X[te])
            p = Q[:, :-1].argmax(1)
            s = Q[:, :-1].max(1)
            o = []
            for th in (0.5, 0.6, 0.7):
                q = s > th
                o.append(
                    (
                        th,
                        round(q.mean(), 2),
                        "right",
                        round((p == m.Y)[q].mean(), 2),
                        "family right",
                        round(
                            np.mean(
                                [y < m.m and STY[m.S[a]][3] == STY[m.S[y]][3] for a, y in zip(p[q], m.Y[q])]
                            ),
                            2,
                        ),
                    )
                )
            print(c, n, "labelled", int((m.Y < m.m).sum()), o)
    else:
        E = {}
        for f in ("e1", "e2", "e3", "e4", "e7"):
            if os.path.exists(f + ".npz"):
                d = np.load(f + ".npz")
                E.update(zip(d["n"].tolist(), d["v"]))
        G = json.load(open("cats5.json"))
        out = {}
        for c in nm.tax.CATS:
            K = [f for f, g in G.items() if g == c and f in E and f not in OV]
            if not K or c in ("comic", "app", "poster", "ai"):
                continue
            m = M(c)
            Q = m.pred(m.train(np.arange(len(m.Y))), np.stack([E[k] for k in K]).astype(np.float64))
            a = Q[:, :-1].argmax(1)
            s = Q[:, :-1].max(1)
            th = dict(
                arch=0.6,
                photo=0.58,
                paint=0.6,
                interior=0.55,
                film=0.8,
                fash=0.5,
                furn=0.68,
                nature=0.5,
                indus=0.78,
                web=0.55,
                pack=0.7,
                table=0.72,
                shop=0.5,
                acc=0.72,
            )[c]
            out.update({k: [m.S[j], round(float(v), 2)] for k, j, v in zip(K, a, s) if v > th})
            print(
                c,
                len(K),
                "labels given",
                int((s > th).sum()),
                dict(collections.Counter(STY[m.S[j]][1] for j, v in zip(a, s) if v > th).most_common()),
            )
        json.dump(out, open("tag5.json", "w"))
