"""Strict screening, re-sorting, near-duplicate removal and a cap of 12 pictures per photographer in each domain. Writes pick.json"""

import json, sys, os, collections, re, numpy as np

S = os.environ["GUTPICK_WORK"]
sys.path.insert(0, S + "work")
import clip

PC = ["interior", "shop", "furn", "arch", "indus", "acc", "pack", "table", "photo", "nature", "fash"]
G = np.load("g.npz")
n = G["n"].astype(str)
V = G["v"].astype(np.float64)
V /= np.linalg.norm(V, axis=1, keepdims=True)
s = G["s"].astype(float)
C = {}
for f in ("cand1", "cand2", "cand3", "cand4"):
    if os.path.exists(f + ".json"):
        C.update({x[0]: x for x in json.load(open(f + ".json"))})
have = np.array([k in C and s[i] > -2.6 for i, k in enumerate(n)])
n, V, s = n[have], V[have], s[have]
print("with metadata", len(n))
P = np.load("probes.npz")
Z = (V - P["mu"]) * 10
pr = {k: Z @ P[k][:-1] + P[k][-1] for k in ("person", "text", "food", "toy")}
W = np.load("cat32.npz")
Q = np.c_[(V - W["mu"]) * 10, np.ones(len(V))] @ W["W"]
Q -= Q.max(1, keepdims=True)
Q = np.exp(Q)
Q /= Q.sum(1, keepdims=True)
k = Q.argmax(1)
pm = Q.max(1)
T = lambda l: clip.nz(clip.text("b32", l)).astype(np.float64)
bad = [
    "a photo with a watermark or logo overlay",
    "a photo with a border and caption text",
    "a document, sign or page of text",
    "a poster or billboard with text",
    "a scale model or toy",
    "a religious procession or crowd",
    "a messy pile of junk",
    "a blurry out of focus photo",
    "a construction site",
    "a car wreck",
    "a parking lot",
    "an audience at an event",
    "a military vehicle or weapon",
    "a dead animal",
    "a memorial or grave",
    "a flag",
    "a photo of a computer screen",
    "a bathroom toilet",
    "a trash can",
    "a nude statue or nude person",
    "a tattoo",
    "a road sign",
]
ok = [
    "a beautiful photograph",
    "a well composed photograph of a place",
    "an elegant object, product photo",
    "a beautiful interior",
    "a landscape",
]
B = V @ T(bad).T
O = V @ T(ok).T
bm = B.max(1) - O.max(1)
TH = dict(
    interior=0.35,
    shop=0.35,
    furn=0.05,
    arch=0.95,
    indus=0.25,
    acc=0,
    pack=0,
    table=0.05,
    photo=1.0,
    nature=1.05,
    fash=0,
)
CAP = dict(
    interior=2600,
    shop=2400,
    furn=2200,
    arch=4100,
    indus=2400,
    acc=1800,
    pack=1500,
    table=2000,
    photo=4200,
    nature=3600,
    fash=900,
)
if len(sys.argv) > 1:
    TH.update(eval(sys.argv[1]))
own = json.load(open(S + "v4/bad_ids.json"))
own = set(own) if isinstance(own, list) else set()
old = set(np.load("old32.npz")["f"].astype(str))
m = (
    (pr["person"] < -1)
    & (pr["toy"] < -0.8)
    & (pr["text"] < -1)
    & ((pr["food"] < -1) | (np.isin(k, [PC.index("table"), PC.index("pack")]) & (pr["food"] < 0.3)))
    & (bm < 0.02)
    & ~np.isin(n, list(old))
)
print("after the content filter", int(m.sum()))
OBJ = dict(furn=0.56, indus=0.34, acc=0.48, pack=0.28, table=0.42, fash=0.5)
import objq

thr = np.array([TH[c] for c in PC])[k]
isobj = np.isin(k, [PC.index(c) for c in OBJ])
conf = pm > np.where(isobj, 0.42, 0.33)
m &= conf
rank = s.copy()
keep = m & ~isobj & (s > thr)
for c, f in OBJ.items():
    I = np.where(m & (k == PC.index(c)) & ((pr["food"] < -0.6) | (c != "table")))[0]
    z = objq.score(V[I]) + 1.2 * np.clip(s[I], -3, 1)
    o = I[np.argsort(-z)][: int(len(I) * f)]
    keep[o] = True
    rank[I] = z
m = keep
print("above the quality line of their domain", int(m.sum()))
# no packaging or accessories with a famous brand on them: a blind pick should be blind
BR = T(
    [
        "coca cola",
        "pepsi",
        "a jack daniels bottle",
        "heineken",
        "budweiser beer",
        "starbucks logo",
        "mcdonalds",
        "chanel no 5 perfume",
        "louis vuitton",
        "apple logo",
        "nike logo",
        "red bull can",
        "guinness",
        "hello kitty",
        "lego",
        "a bible or novel book cover",
        "a bottle of beer with a famous logo",
        "a packet of supermarket food",
    ]
)
GN = T(
    [
        "an unbranded bottle",
        "a wine bottle",
        "a plain box",
        "a perfume bottle",
        "a glass jar",
        "an elegant package",
        "a tin",
        "a handbag",
        "a shoe",
        "a coffee cup",
    ]
)
bi = np.isin(k, [PC.index(c) for c in ("pack", "acc", "table", "indus", "fash")])
d = (V @ BR.T).max(1) - (V @ GN.T).max(1)
m &= ~(bi & (d > np.where(k == PC.index("pack"), 0.0, 0.03)))
print("after dropping famous brands", int(m.sum()))
out = []
o32 = np.load("old32.npz")
for j, c in enumerate(PC):
    I = np.where(m & (k == j))[0]
    I = I[np.argsort(-rank[I])]
    U = [x for x in o32["v"][o32["g"] == c]]
    K = np.zeros((CAP[c] + len(U), 512))
    q = len(U)
    K[:q] = U
    au = collections.Counter()
    sel = []
    for i in I:
        if len(sel) >= CAP[c]:
            break
        a = C[n[i]][3]
        if au[a] >= 12:
            continue
        if q and (K[:q] @ V[i]).max() > 0.955:
            continue
        K[q] = V[i]
        q += 1
        au[a] += 1
        sel.append(i)
    print(
        c,
        "passed",
        len(I),
        "picked",
        len(sel),
        "lowest score",
        round(float(rank[sel[-1]]), 2) if sel else None,
    )
    out += [dict(f=str(n[i]), g=c, q=round(float(s[i]), 2), pm=round(float(pm[i]), 2)) for i in sel]
json.dump(out, open("pick.json", "w"))
print("total", len(out))
