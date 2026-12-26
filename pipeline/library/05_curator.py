"""Learn "would this have been picked?" from pictures chosen by eye (B/32 vectors, logistic regression), to screen a large batch."""

import os
import json, numpy as np

S = os.environ["GUTPICK_WORK"]
V = {}
for f in ("emb/cand.npz", "emb/oi_b32.npz", "v4/b32.npz"):
    z = np.load(S + f)
    V.update(zip(z["n"].tolist(), z["v"]))
P = json.load(open(S + "v4/pool.json"))
pos = {x["f"]: x["g"] for x in P if x["k"] == "oi" and x["on"] and x["f"] in V}
allk = {x["f"] for x in P}
C = (
    {c["f"] for c in json.load(open(S + "v4/cand.json"))}
    | {x["id"] for x in json.load(open(S + "v2/oi_c.json"))}
    | {x["id"].replace("/", "_") for x in json.load(open(S + "meta/cands.json")) if x["k"] == "oi"}
)
neg = [k for k in V if k not in allk and k in C]
print(len(pos), len(neg))
cats = sorted(set(pos.values()))
k1 = list(pos)
X = np.stack([V[k] for k in k1 + neg]).astype(np.float64)
y = np.r_[np.ones(len(k1)), np.zeros(len(neg))]
r = np.random.default_rng(0)
te = r.random(len(y)) < 0.2
mu = X.mean(0)
Xc = (X - mu) * 10


def lr(X, y, l, sw, it=25):
    A = np.c_[X, np.ones(len(X))]
    w = np.zeros(A.shape[1])
    for _ in range(it):
        p = 1 / (1 + np.exp(-A @ w))
        g = A.T @ (sw * (p - y)) + np.r_[l * w[:-1], 0]
        H = (A * (sw * p * (1 - p))[:, None]).T @ A + np.diag(np.r_[np.full(len(w) - 1, l), 1e-6])
        d = np.linalg.solve(H, g)
        w -= d
        if abs(d).max() < 1e-4:
            break
    return w


def auc(s, y):
    o = np.argsort(np.argsort(s)) + 1
    n = y.sum()
    return (o[y > 0].sum() - n * (n + 1) / 2) / n / (len(y) - n)


sw = np.where(y > 0, len(neg) / len(k1), 1.0)
for l in (30, 100, 300, 1000):
    w = lr(Xc[~te], y[~te], l, sw[~te])
    print(l, round(auc(Xc[te] @ w[:-1] + w[-1], y[te]), 3))
lin = np.load("lin32.npz")
s0 = X @ lin["w"] + lin["b"]
print("LAION aesthetic score alone", round(auc(s0[te], y[te]), 3))
w = lr(Xc, y, 300, sw)
M = np.stack([np.mean([V[k] for k in k1 if pos[k] == c], 0) for c in cats])
np.savez("cur.npz", w=w, mu=mu, cats=np.array(cats), M=M)
json.dump(sorted(allk | {k for k in V}), open("seen.json", "w"))
