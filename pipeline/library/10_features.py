"""Features: 16 named scales, 38 mood words, crowd appeal, principal components of the visual embedding and the main colours.
All standardised within their own domain, so a kitchen is compared with kitchens."""

import os
import json, sys, numpy as np, concurrent.futures as cf

S = os.environ["GUTPICK_WORK"]
ROOT = "../../"
sys.path[:0] = [S + "work", ROOT + "pipeline"]
import features as f1

W = {
    "克制": ["a restrained, understated design", "quiet restraint, nothing superfluous"],
    "诗意": ["a poetic, lyrical image", "a scene like a poem"],
    "粗粝": ["rough, raw, coarse texture", "gritty unpolished surface"],
    "温润": ["smooth, warm, gentle, mellow glow", "soft polished jade-like warmth"],
    "冷峻": ["cold, stern and austere", "severe, icy, unsentimental"],
    "丰盛": ["lavish abundance, overflowing richness", "a full, bountiful composition"],
    "孤独": ["loneliness, a solitary figure or object", "isolated and alone"],
    "神秘": ["mysterious and enigmatic", "a secret hidden in shadow"],
    "戏剧": ["dramatic, theatrical lighting", "a scene full of tension and drama"],
    "童趣": ["playful, childlike and whimsical", "naive toy-like charm"],
    "庄严": ["solemn, sacred and dignified", "majestic ceremony and reverence"],
    "轻盈": ["light, airy and weightless", "thin, delicate and floating"],
    "厚重": ["heavy, massive and solid", "weighty monumental mass"],
    "锋利": ["sharp, angular, pointed edges", "razor-sharp lines and spikes"],
    "柔软": ["soft, plush, tender", "gentle soft folds and blur"],
    "野性": ["wild, untamed and primal", "raw savage energy"],
    "精致": ["exquisite, refined, fine craftsmanship", "delicate intricate workmanship"],
    "怀旧": ["nostalgic, an old memory", "faded vintage feeling"],
    "未来": ["futuristic and visionary", "science fiction, from the future"],
    "破败": ["decaying, ruined and abandoned", "crumbling and derelict"],
    "秩序": ["perfect order, regular repetition and rhythm", "a strict orderly grid"],
    "混乱": ["chaotic, messy and disordered", "a wild jumble of things"],
    "宁静": ["serene, peaceful and still", "silent tranquility"],
    "热烈": ["passionate, fiery and intense", "blazing hot color and energy"],
    "忧郁": ["melancholic, sorrowful and gloomy", "blue sadness and rain"],
    "幽默": ["humorous, funny and absurd", "a visual joke"],
    "朴素": ["plain, humble and simple", "modest everyday rustic thing"],
    "华丽": ["opulent, gilded and luxurious", "sumptuous gold and jewels"],
    "空灵": ["ethereal, misty and otherworldly", "translucent, floating in haze"],
    "怪诞": ["grotesque, bizarre and strange", "surreal monstrous creature"],
    "浪漫": ["romantic and tender", "love, roses and candlelight"],
    "工业": ["industrial, steel, pipes and machinery", "factory and engineering"],
    "田园": ["pastoral countryside, idyllic rural life", "meadow, farm and wildflowers"],
    "梦幻": ["dreamlike, a fantasy world", "a surreal dream in pastel colors"],
    "优雅": ["elegant and graceful", "graceful refined curves"],
    "力量": ["powerful, strong and muscular", "overwhelming force and strength"],
    "暗黑": ["dark, gothic and sinister", "black shadows, night and dread"],
    "明快": ["bright, cheerful and lively", "sunny vivid clean colors"],
}


def main(sel, embs, out):
    import clip

    I = json.load(open(sel))
    ix = {}
    vs = []
    for e in embs.split(","):
        z = np.load(e)
        n = z["n"].tolist()
        v = z["v"]
        for i, k in enumerate(n):
            ix.setdefault(k, (len(vs), i))
        vs.append(v)
    V = np.stack([vs[ix[x["f"]][0]][ix[x["f"]][1]] for x in I])
    g = np.array([x["g"] for x in I])
    cats = sorted(set(g))
    on = np.array([bool(x["on"] or x.get("seen")) for x in I])  # standardise on the pictures in use only
    with cf.ProcessPoolExecutor(4) as ex:
        R0 = list(ex.map(f1.pixels, [x["p"] for x, o in zip(I, on) if o], chunksize=32))
        it = iter(R0)
        R = [next(it) if o else None for o in on]
        d = next(r for r in R if r)
        R = [r or ([0] * 6, 0, d[2], 0) for r in R]

    def zc(x, k=2.6):
        y = np.zeros(len(x))
        for c in cats:
            m = g == c
            u = x[m]
            v = x[m & on]
            md = np.median(v)
            s = 1.4826 * np.median(np.abs(v - md)) + 1e-9
            y[m] = np.clip((u - md) / s, -k, k)
        return y

    AX = f1.AX
    F = np.zeros((len(I), 16))
    F[:, :6] = [r[0] for r in R]
    ts = []
    sp = []
    for a, (p, n) in f1.SEM.items():
        sp.append((len(ts), len(p), len(n)))
        ts += p + n
    n0 = len(ts)
    wl = [p for w in W for p in W[w]]
    T = clip.text("l14", ts + wl)
    F[:, 6:] = np.stack(
        [(V @ T[s : s + p].T).mean(1) - (V @ T[s + p : s + p + n].T).mean(1) for s, p, n in sp], 1
    )
    F = np.stack([zc(F[:, j]) for j in range(16)], 1)
    gi = AX.index("geo")
    F[:, gi] = zc(0.6 * F[:, gi] + 0.6 * zc(np.array([r[3] for r in R])))
    Q = (V @ T[n0:].T).reshape(len(V), len(W), 2)
    Q = (
        np.stack([[*zc(Q[:, j, k])] for j in range(len(W)) for k in range(2)], 1)
        .reshape(len(V), len(W), 2)
        .mean(2)
    )
    Q = Q - Q.mean(1, keepdims=True)
    Q = np.stack([zc(Q[:, j]) for j in range(len(W))], 1)
    a = np.load(S + "v2/aes.npz")
    ap = zc(V @ a["w"] + float(a["b"]))
    Z = V.copy()
    for c in cats:
        Z[g == c] -= Z[(g == c) & on].mean(0)
    _, sv, Vt = np.linalg.svd(Z[on].astype(np.float64), full_matrices=False)
    PC = Z @ Vt[:64].T
    PC /= PC[on][:, 0].std()
    print("variance explained", round((sv[:64] ** 2).sum() / (sv**2).sum(), 3))
    C = np.corrcoef(Q.T)
    w = list(W)
    print(
        "highest correlation between words",
        sorted([(round(C[i, j], 2), w[i], w[j]) for i in range(len(w)) for j in range(i)], reverse=True)[:8],
    )
    print(
        "words against crowd appeal",
        sorted([(round(np.corrcoef(Q[:, j], ap)[0, 1], 2), w[j]) for j in range(len(w))])[::5],
    )
    np.savez(out, ap=ap, F=F, Q=Q, PC=PC, g=g, V=V)
    json.dump(
        dict(col=[r[2] for r in R], words=w, ax=AX),
        open(out.replace(".npz", ".json"), "w"),
        ensure_ascii=False,
    )


if __name__ == "__main__":
    main(*sys.argv[1:])
