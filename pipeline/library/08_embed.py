"""L/14 vectors with read-ahead. python3 emb5.py list.json out.npz [seconds]"""

import sys, json, os, time, threading, queue, numpy as np, concurrent.futures as cf

S = os.environ["GUTPICK_WORK"]
sys.path.insert(0, S + "work")
import clip, openvino as ov
from PIL import Image

L = json.load(open(sys.argv[1]))
out = sys.argv[2]
d = (
    dict(np.load(out))
    if os.path.exists(out)
    else dict(n=np.array([], dtype="U80"), v=np.zeros((0, 768), np.float32))
)
done = set(d["n"].tolist())
L = [x for x in L if x[0] not in done]
t0 = time.time()
lim = float(sys.argv[3]) if len(sys.argv) > 3 else 1e9


def prep(p):
    im = Image.open(p)
    im.draft("RGB", (448, 448))
    im = im.convert("RGB")
    w, h = im.size
    s = 224 / max(w, h)
    im = im.resize((max(1, round(w * s)), max(1, round(h * s))), Image.BICUBIC)
    a = np.asarray(im)
    c = tuple(int(x) for x in np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), 0))
    bg = Image.new("RGB", (224, 224), c)
    bg.paste(im, ((224 - im.size[0]) // 2, (224 - im.size[1]) // 2))
    return ((np.asarray(bg, np.float32) / 255 - clip.mu) / clip.sd).transpose(2, 0, 1)


def rd(x):
    try:
        return x[0], prep(x[1])
    except Exception as e:
        print("unreadable", x[0], e, flush=True)
        return x[0], None


C = ov.Core()
C.set_property({"CACHE_DIR": S + "v3/ovc"})
m = C.compile_model(
    clip.M + "l14_v.onnx", "CPU", {"INFERENCE_PRECISION_HINT": "bf16", "PERFORMANCE_HINT": "LATENCY"}
)
N = d["n"].tolist()
V = [d["v"]]
k = 0


def save():
    np.savez(out[:-4] + "_tmp.npz", n=np.array(N, dtype="U80"), v=np.concatenate(V))
    os.replace(out[:-4] + "_tmp.npz", out)


with cf.ThreadPoolExecutor(4) as ex:
    q = [ex.submit(rd, x) for x in L[:64]]
    nx = len(q)
    i = 0
    while q and time.time() - t0 < lim:
        b = [f.result() for f in q[:16]]
        q = q[16:]
        more = L[nx : nx + 16]
        nx += len(more)
        q += [ex.submit(rd, x) for x in more]
        b = [x for x in b if x[1] is not None]
        if b:
            V.append(clip.nz(m({0: np.stack([a for _, a in b])})[0]).astype(np.float32))
            N += [x for x, _ in b]
            k += len(b)
        i += 1
        if i % 40 == 0:
            save()
            print(k, round(k / (time.time() - t0), 2), "/s", flush=True)
    for f in q:
        f.cancel()
save()
print("left", len(L) - k, "done", k, round(time.time() - t0, 1), "s")
