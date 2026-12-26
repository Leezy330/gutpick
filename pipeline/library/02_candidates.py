import os
import json, csv, collections, random

random.seed(8)
S = os.environ["GUTPICK_WORK"]
D = json.load(open("want.json"))
bad = set(json.load(open(S + "v4/bad_ids.json")))
seen = set(json.load(open("seen.json")))
M = {}
BX = {l.strip() for l in open("box.txt")}
for r in csv.reader(open("meta_big.csv")):
    if r[0] not in bad and r[0] not in seen and r[0] in BX:
        M[r[0]] = r[2:]
print("large pictures with no unwanted labels", len(M))
L = collections.defaultdict(list)
for l in open("lab.csv"):
    i, m = l.rstrip().split(",")
    if i in M:
        L[m].append(i)
Q = dict(
    pack=9000,
    acc=11000,
    furn=13000,
    shop=8000,
    table=13000,
    fash=12000,
    interior=13000,
    indus=15000,
    arch=15000,
    photo=17000,
    nature=16000,
)
out = {}
low = {
    "Bottle",
    "Table",
    "Building",
    "House",
    "Tree",
    "Car",
    "Boat",
    "Sky",
    "Water",
    "Plant",
    "Shelf",
    "Book",
    "Box",
    "Pattern",
    "Glass",
    "Metal",
    "Home",
    "Tourist attraction",
    "Artifact",
    "Textile",
    "Costume",
}
for g, q in Q.items():
    T = sorted(((D[m][0], v) for m, v in L.items() if g in D[m][1]), key=lambda x: len(x[1]))
    left = q
    k = len(T)
    n = 0
    for w, v in T:
        t = int(left / k)
        k -= 1
        if w in low:
            t = min(t, 900)
        v = [i for i in v if i not in out]
        random.shuffle(v)
        v = v[:t]
        left -= len(v)
        n += len(v)
        for i in v:
            out[i] = [g, w]
    print(g, len(T), n)
ids = list(out)
random.shuffle(ids)
json.dump([[i, *out[i], *M[i]] for i in ids], open("cand.json", "w"), ensure_ascii=False)
print(len(ids))
