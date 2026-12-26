"""Train an 11-way domain classifier on the earlier library, whose domains were checked by eye, and re-sort the new photos."""

import json, numpy as np, collections

d = np.load("old32.npz")
PC = ["interior", "shop", "furn", "arch", "indus", "acc", "pack", "table", "photo", "nature", "fash"]
g = d["g"]
print(collections.Counter(g.tolist()))
r = np.random.default_rng(0)
M = np.isin(g, PC)
V = d["v"][M].astype(np.float64)
y = np.array([PC.index(x) for x in g[M]])
mu = V.mean(0)
X = np.c_[(V - mu) * 10, np.ones(len(V))]


def fit(X, y, l=30, it=60):
    K = len(PC)
    W = np.zeros((X.shape[1], K))
    Y = np.eye(K)[y]
    c = 1 / np.sqrt(np.bincount(y, minlength=K) / len(y))
    c /= c[y].mean()
    sw = c[y][:, None]
    from scipy.optimize import minimize

    def f(w):
        W = w.reshape(-1, K)
        Z = X @ W
        Z -= Z.max(1, keepdims=True)
        E = np.exp(Z)
        p = E / E.sum(1, keepdims=True)
        R = W.copy()
        R[-1] = 0
        return (
            -(sw * Y * np.log(p + 1e-12)).sum() + l * 0.5 * (R**2).sum(),
            (X.T @ (sw * (p - Y)) + l * R).ravel(),
        )

    return minimize(f, W.ravel(), jac=True, method="L-BFGS-B", options=dict(maxiter=it)).x.reshape(-1, K)


te = r.random(len(y)) < 0.25
W = fit(X[~te], y[~te])
p = (X[te] @ W).argmax(1)
print("held-out accuracy", round((p == y[te]).mean(), 3))
C = np.zeros((len(PC),) * 2, int)
np.add.at(C, (y[te], p), 1)
print(PC)
print(C)
W = fit(X, y)
np.savez("cat32.npz", W=W, mu=mu, c=np.array(PC))
G = np.load("g.npz")
Z = np.c_[(G["v"].astype(np.float64) - mu) * 10, np.ones(len(G["v"]))] @ W
Z -= Z.max(1, keepdims=True)
P = np.exp(Z)
P /= P.sum(1, keepdims=True)
k = P.argmax(1)
s = G["s"]
pm = P.max(1)
for j, c in enumerate(PC):
    print(
        c,
        [int(((k == j) & (s > t)).sum()) for t in (0, 0.4, 0.7, 1, 1.5, 2)],
        "conf>.5",
        int(((k == j) & (s > 0.7) & (pm > 0.5)).sum()),
    )
