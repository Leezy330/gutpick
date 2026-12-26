"""Trim museum pieces and withdraw labels that did not survive a look → bad5.json, hand5.json"""

import json, collections, os, pool, names as nm

r = {**json.load(open("faces0.json")), **json.load(open("faces1.json"))}
bad = {k for k, v in r.items() if v > 26} | {"comic_05_14"}
pool.bad.clear()
pool.bad.update(bad)
L = pool.base()
T = json.load(open("tag5.json"))
SN = nm.STY
kind = {}
q = {}
for p, k, v in json.load(open("mus2.json")):
    b = os.path.basename(p)[:-4]
    kind[b] = k
    q[b] = v
mus = [x for x in L if x["s"] in ("met", "si")]
drop = set()
Q = lambda x: -q.get(x["f"], 0)
f = sorted([x for x in mus if x["g"] == "fash" and not x.get("old")], key=Q)
drop |= {x["f"] for x in f[170:]}
p = sorted([x for x in mus if kind.get(x["f"]) == "print"], key=Q)
drop |= {x["f"] for x in p[40:]}
by = collections.defaultdict(list)
for x in mus:
    if x["g"] == "paint" and not x.get("old") and x["f"] not in drop:
        by[T.get(x["f"], [-1])[0]].append(x)
for s, l in by.items():
    l.sort(key=Q)
    old = sum(bool(x["g"] == "paint" and x.get("old") and x["st"] == s) for x in L)
    cap = max(0, 90 - old) if s >= 0 else 260
    drop |= {x["f"] for x in l[cap:]}
    print(SN[s][1] if s >= 0 else "无", old, len(l), "→", min(cap, len(l)))
print("drop", len(drop), "museum", len(mus) - len(drop))
json.dump(sorted(bad | drop), open("bad5.json", "w"))
off = {
    ("shop", "有机洞穴"),
    ("furn", "后现代"),
    ("furn", "日式"),
    ("interior", "装饰艺术"),
    ("interior", "孟菲斯"),
    ("interior", "地中海"),
    ("acc", "前卫雕塑"),
    ("table", "手捏不规则"),
    ("table", "搪瓷乡村"),
    ("table", "极简黑"),
    ("indus", "透明电子"),
    ("film", "西部荒野"),
    ("pack", "自然牛皮纸"),
}
B = {x["f"]: x for x in L}
hand = {}
for k, (s, c) in T.items():
    if (
        k in B
        and B[k]["st"] < 0
        and (tuple(SN[s][:2]) in off or (SN[s][0] == "fash" and B[k]["s"] in ("met", "si")))
    ):
        hand[k] = -1
json.dump(hand, open("hand5.json", "w"))
print("labels withdrawn", len(hand))
