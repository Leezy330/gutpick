"""The in-browser judge: TinyCLIP vector → the features the engine uses, plus domain and style. python3 12_judge.py vec|fit"""

import json, os, sys, math, shutil, numpy as np, concurrent.futures as cf
from PIL import Image

V = os.environ.get("V", "GUTPICK_WORK/v5/")
H = "GUTPICK_WORK/v5/"
OUT = os.environ.get("OUT", "../../")
sys.path[:0] = [H]
import names as nm

CATS = nm.tax.CATS
MU = np.array([0.48145466, 0.4578275, 0.40821073], np.float32)
SD = np.array([0.26862954, 0.26130258, 0.27577711], np.float32)


def prep(i):
    im = Image.open(f"{OUT}img/{i//1000}/{i}.avif").convert("RGB")
    w, h = im.size
    s = 224 / max(w, h)
    a, b = max(1, round(w * s)), max(1, round(h * s))
    while im.size[0] > a * 2:
        im = im.resize((im.size[0] // 2, max(1, im.size[1] // 2)), Image.BILINEAR)
    im = np.asarray(im.resize((a, b), Image.BICUBIC), np.float32)
    e = np.sort(np.concatenate([im[0], im[-1], im[1:-1, 0], im[1:-1, -1]]), 0)
    X = np.empty((224, 224, 3), np.float32)
    X[:] = e[len(e) >> 1]
    l, u = (224 - a) >> 1, (224 - b) >> 1
    X[u : u + b, l : l + a] = im
    return ((X / 255 - MU) / SD).transpose(2, 0, 1)


ss = None


def one(i):  # the same 8-bit model the page uses, one copy per process
    global ss
    if ss is None:
        import onnxruntime as ort

        o = ort.SessionOptions()
        o.intra_op_num_threads = 1
        ss = ort.InferenceSession(H + "tc/m8_int8.onnx", o)
    v = ss.run(None, {"image": prep(i)[None]})[0][0]
    return v / np.linalg.norm(v)


def vec(N):
    with cf.ProcessPoolExecutor(int(os.environ.get("P", "4"))) as ex:
        A = list(ex.map(one, range(N), chunksize=32))
    np.savez(V + "tcv.npz", v=np.stack(A).astype(np.float32))
    print("vectors", N)


def soft(z):
    z = z - z.max(1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(1, keepdims=True)


def multi(X, Y, k, l=1e-4, it=300, lr=2.0, off=None):  # multinomial logistic regression, Nesterov gradient
    n, d = X.shape
    W = np.zeros((k, d))
    b = np.zeros(k)
    T = np.eye(k)[Y]
    cw = (n / (k * np.maximum(T.sum(0), 1))) ** 0.5
    sw = cw[Y]
    sw = sw / sw.mean()
    PW, Pb = W.copy(), b.copy()
    for t in range(it):
        m = t / (t + 3)
        YW, Yb = W + m * (W - PW), b + m * (b - Pb)
        P = soft(X @ YW.T + Yb)
        G = (P - T) * sw[:, None] / n
        PW, Pb = W, b
        W = YW - lr * (G.T @ X + l * YW)
        b = Yb - lr * G.sum(0)
    return W, b


def fit(I):
    v = np.load(V + "tcv.npz")["v"].astype(np.float64)
    z = np.load(V + "feat5.npz")
    F = np.concatenate([z["ap"][:, None], z["F"], z["Q"], z["PC"]], 1)
    N = len(I)
    g = np.array([CATS.index(x["g"]) for x in I])
    st = np.array([x["st"] for x in I])
    K = len(CATS)
    R = np.random.default_rng(0)
    te = R.random(N) < 0.12
    mean = np.stack([v[(g == c) & ~te].mean(0) for c in range(K)])
    D = v - mean[g]
    r = {}
    s = 10
    X = D * s
    A = X[~te]
    lam = 25
    W = np.linalg.solve(A.T @ A + lam * np.eye(512), A.T @ F[~te]).T
    P = X @ W.T
    rho = np.array([np.corrcoef(P[te, j], F[te, j])[0, 1] for j in range(F.shape[1])])
    gain = F[~te].std(0) / P[~te].std(0)
    gain = np.where(rho > 0, 1 + (gain - 1) * 0.35, 1)
    names = [k for k, *_ in nm.AX]
    print(
        "crowd appeal",
        round(rho[0], 2),
        "scales",
        {k: round(x, 2) for k, x in zip(names, rho[1:17])},
        "words, median",
        round(np.median(rho[17:55]), 2),
        "first 8 components",
        rho[55:63].round(2),
    )
    r["axes"] = round(float(np.median(rho[1:17])), 2)
    CW, cb = multi(v[~te] * s, g[~te], K, 3e-5, 400, 0.6)
    pc = v * s @ CW.T + cb
    r["cat"] = round(float((pc[te].argmax(1) == g[te]).mean()), 3)
    r["cat3"] = round(float((np.argsort(-pc[te], 1)[:, :3] == g[te][:, None]).any(1).mean()), 3)
    print(
        "domain accuracy",
        r["cat"],
        "top 3",
        r["cat3"],
        {CATS[c]: round(float((pc[te & (g == c)].argmax(1) == c).mean()), 2) for c in range(K)},
    )
    NS = len(nm.STY)
    SW = np.zeros((NS, 512))
    sb = np.zeros(NS)
    none = np.zeros(K)
    hit = []
    fh = []
    fam = np.array([x[3] for x in nm.STY] + [-9])
    for c in range(K):
        S = [t for t in range(NS) if nm.STY[t][0] == CATS[c]]
        m = (g == c) & ~te
        Y = np.array([S.index(t) if t in S else len(S) for t in st])
        w, b = multi(X[m], Y[m], len(S) + 1, 2e-4, 300, 0.6)
        w = w - w[-1]
        b = b - b[-1]
        SW[S] = w[:-1]
        sb[S] = b[:-1]
        none[c] = 0  # the weight of "no style" goes to the others
        q = (g == c) & te & (st >= 0)
        if q.any():
            p = (X[q] @ w.T + b)[:, :-1].argmax(1)
            hit += (p == Y[q]).tolist()
            fh += [fam[S[a]] == fam[S[y]] for a, y in zip(p, Y[q])]
    r["style"] = round(float(np.mean(hit)), 3)
    r["fam"] = round(float(np.mean(fh)), 3)
    print("style accuracy", r["style"], "family", r["fam"], len(hit))
    # overall: for two pictures of one domain and random people, does the judge agree with the full engine?
    kk = np.r_[0:17, 55:119]
    sc = F[:, kk].std(0)
    pp = np.clip(P * gain, -2.65, 2.65)
    ag = []
    idx = np.where(te)[0]
    for t in range(60):
        w = np.r_[
            R.normal(0, 0.3), R.normal(0, 0.5, 16), R.normal(0, 0.35, 64) * np.sqrt(np.linspace(1, 0.15, 64))
        ]
        a = R.choice(idx, 800)
        b = np.array([R.choice(idx[g[idx] == g[i]]) for i in a])
        q = a != b
        a, b = a[q], b[q]
        u = (F[a][:, kk] - F[b][:, kk]) @ w
        x = (pp[a][:, kk] - pp[b][:, kk]) @ w
        ag.append((np.sign(u) == np.sign(x)).mean())
    r["agree"] = round(float(np.mean(ag)), 3)
    print("agrees with the full engine on pairs", r["agree"])
    os.makedirs(OUT + "model", exist_ok=True)
    parts = [["mean", K], ["catw", K], ["feat", 119], ["style", NS]]
    np.concatenate([mean, CW * s, W * s, SW * s]).astype(np.float32).tofile(OUT + "model/map.bin")
    json.dump(
        dict(
            parts=parts,
            catb=cb.round(4).tolist(),
            nf=119,
            gain=gain.round(4).tolist(),
            styleb=sb.round(4).tolist(),
            none=none.tolist(),
            test=r,
        ),
        open(OUT + "model/map.json", "w"),
        separators=(",", ":"),
    )
    shutil.copy(H + "tc/m8_int8.onnx", OUT + "model/eye.onnx")
    print(r, {f: os.path.getsize(OUT + "model/" + f) // 1024 for f in os.listdir(OUT + "model")})


if __name__ == "__main__":
    I = json.load(open(V + "pool5.json"))
    for s in sys.argv[1:]:
        vec(len(I)) if s == "vec" else fit(I)
