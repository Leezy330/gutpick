"""Merge all sources into the final list. python3 pool.py cats → cats5.json (input for the style labels); python3 pool.py pool → pool5n.json"""

import json, os, sys, re, random, collections, hashlib, numpy as np

S = os.environ["GUTPICK_WORK"]
sys.path[:0] = [S + "v5", S + "v3"]
import names as nm, dl
from PIL import Image

CATS = nm.tax.CATS
OLD = json.load(open("pool5_old.json"))
BLOCK = re.compile(r"press ?release|getty|reuters|\bafp\b|pinterest", re.I)
SX = {s[1]: i for i, s in enumerate(nm.STY)}
ST = {(c, s): i for i, (c, s, e, f) in enumerate(nm.STY)}
bad = set(json.load(open("bad5.json"))) if os.path.exists("bad5.json") else set()
fixg = json.load(open("fixg.json")) if os.path.exists("fixg.json") else {}


def base():
    out = []
    for x in OLD:
        if x["s"] in ("pc", "own") or BLOCK.search(x["a"] or ""):
            continue
        y = dict(x)
        y["sure"] = 1
        y["old"] = 1
        out.append(y)
    C = {}
    for f in ("cand1", "cand2", "cand3", "cand4"):
        C.update({x[0]: x for x in json.load(open(f + ".json"))})
    for x in json.load(open("pick.json")):
        c = C[x["f"]]
        if BLOCK.search(c[3] or ""):
            continue
        out.append(
            dict(
                f=x["f"],
                p=S + "v5/" + dl.path(x["f"]),
                g=fixg.get(x["f"], x["g"]),
                s="oi",
                st=-1,
                t=re.sub(r"\.(jpe?g|png)$", "", c[4] or "", flags=re.I) or "Untitled",
                a=c[3] or "",
                u=c[5],
                q=x["q"],
            )
        )
    DC = dict(outfit="fash", art="ai")
    for w in ("web", "app", "poster", "pack", "outfit", "art", "comic"):
        for i, x in enumerate(json.load(open(f"dz/{w}.json"))):
            out.append(
                dict(
                    f=x["id"],
                    p=S + f"v5/dz/{x['id']}.jpg",
                    g=DC.get(w, w),
                    s="own",
                    st=ST[DC.get(w, w), x["st"]],
                    t=i + 1,
                    a="",
                    u="",
                    sure=1,
                )
            )
    M = json.load(open(S + "film/meta.json")) if os.path.exists(S + "film/meta.json") else {}
    fo = {x["f"][:3]: x for x in OLD if x["s"] == "film"}
    for k in json.load(open("filmnew.json")):
        x = fo[k[:3]]
        out.append(
            dict(
                f=k,
                p=S + f"film/{k}.jpg",
                g="film",
                s="film",
                st=-1,
                t=x["t"].rsplit(",", 1)[0],
                a=x["a"],
                u=x["u"],
            )
        )
    si = {}
    for l in open(S + "meta/si.jsonl"):
        r = json.loads(l)
        si[r["id"].replace("/", "_")] = r
    for p, k, q in json.load(open("mus2.json")):
        b = os.path.basename(p)[:-4]
        r = si.get(b)
        met = b[0] == "m" and b[1:].isdigit()
        out.append(
            dict(
                f=b,
                p=p,
                g=fixg.get(b, "paint" if k == "print" else k),
                s="met" if met else "si",
                st=-1,
                t=f"Object {b[1:]}" if met else (r["title"] or "Untitled"),
                a="" if met else ", ".join(r["name"][:1]),
                u=f"https://www.metmuseum.org/art/collection/search/{b[1:]}" if met else r["link"],
                q=q,
            )
        )
    seen = set()
    z = []
    for x in out:
        if x["f"] in seen or x["f"] in bad:
            continue
        seen.add(x["f"])
        z.append(x)
    return z


if __name__ == "__main__":
    L = base()
    print(len(L), collections.Counter(x["s"] for x in L), collections.Counter(x["g"] for x in L))
    if sys.argv[1] == "cats":
        json.dump({x["f"]: x["g"] for x in L}, open("cats5.json", "w"), ensure_ascii=False)
    else:
        T = json.load(open("tag5.json"))
        hand = json.load(open("hand5.json")) if os.path.exists("hand5.json") else {}
        for x in L:
            if x["f"] in hand:
                x["st"], x["sure"] = hand[x["f"]], 1
            elif x["st"] < 0 and x["f"] in T:
                x["st"], x["sure"] = T[x["f"]]
            if x["st"] >= 0 and nm.STY[x["st"]][0] != x["g"]:
                x["st"] = -1
        r = random.Random(11)
        by = collections.defaultdict(list)
        for x in L:
            by[x["g"]].append(x)
        for g, l in by.items():  # about one in six is held out for the predictions, stratified by style
            r.shuffle(l)
            l.sort(key=lambda x: x["st"])
            for i, x in enumerate(l):
                x["h"] = int(i % 6 == 3)
        r.shuffle(L)
        json.dump(L, open("pool5n.json", "w"), ensure_ascii=False)
        print("with a style", sum(x["st"] >= 0 for x in L), "held out", sum(x["h"] for x in L))
