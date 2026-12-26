"""Download pictures with human-verified Open Images labels, to train linear probes for people, text, food, animals and toys."""

import json, os, io, sys, csv, random, time, numpy as np, urllib3, openvino as ov, concurrent.futures as cf
from PIL import Image

S = os.environ["GUTPICK_WORK"]
sys.path.insert(0, S + "work")
import clip

random.seed(3)
inv = json.load(open("inv.json"))
K = dict(
    person="Person|Man|Woman|Girl|Boy|Human face|Crowd|Selfie|Portrait|Child|Human hand|Human leg|Bride|Model|Performance|Player|Sports".split(
        "|"
    ),
    text="Text|Document|Screenshot|Advertising|Poster|Signage|Billboard|Banner|Newspaper|Presentation|Font|Handwriting|Map|Diagram|Logo|Brand|Whiteboard|Receipt".split(
        "|"
    ),
    food="Food|Meal|Dish|Dessert|Fast food|Meat|Vegetable|Fruit|Cuisine|Drink|Snack|Cake".split("|"),
    animal="Animal|Dog|Cat|Bird|Insect|Fish|Horse|Reptile|Pet|Wildlife".split("|"),
    toy="Toy|Doll|Action figure|Stuffed toy|Cartoon|Christmas tree|Plastic|Waste|Weapon|Gun".split("|"),
)
B = {}
[B.setdefault(inv[w], k) for k, l in K.items() for w in l if w in inv]
BX = {l.strip() for l in open("box.txt")}
P = {k: [] for k in K}
for l in open(S + "v2/oi_lab.csv"):
    i, m = l.rstrip().split(",")
    if m in B and i in BX:
        P[B[m]].append(i)
print({k: len(set(v)) for k, v in P.items()})
Q = [(k, i) for k, v in P.items() for i in random.sample(sorted(set(v)), min(len(set(v)), 900))]
pm = urllib3.ProxyManager(
    os.environ.get("HTTPS_PROXY") or os.environ["https_proxy"],
    maxsize=40,
    cert_reqs="CERT_REQUIRED",
    retries=urllib3.Retry(2, backoff_factor=0.3),
)
m = ov.Core().compile_model(clip.M + "b32_v.onnx", "CPU", {"PERFORMANCE_HINT": "THROUGHPUT"})


def prep(im):
    im = im.convert("RGB")
    a, b = im.size
    k = 224 / max(a, b)
    im = im.resize((max(1, round(a * k)), max(1, round(b * k))), Image.BICUBIC)
    A = np.asarray(im)
    q = Image.new(
        "RGB",
        (224, 224),
        tuple(int(x) for x in np.median(np.concatenate([A[0], A[-1], A[:, 0], A[:, -1]]), 0)),
    )
    q.paste(im, ((224 - im.size[0]) // 2, (224 - im.size[1]) // 2))
    return ((np.asarray(q, np.float32) / 255 - clip.mu) / clip.sd).transpose(2, 0, 1)


def f(x):
    try:
        r = pm.request("GET", "https://open-images-dataset.s3.amazonaws.com/train/%s.jpg" % x[1], timeout=30)
        im = Image.open(io.BytesIO(r.data))
        im.draft("RGB", (448, 448))
        return x, prep(im)
    except Exception:
        return None


Y = []
V = []
with cf.ThreadPoolExecutor(28) as ex:
    R = [r for r in ex.map(f, Q) if r]
for j in range(0, len(R), 32):
    b = R[j : j + 32]
    V.append(clip.nz(m({0: np.stack([x[1] for x in b])})[0]))
    Y += [x[0][0] for x in b]
np.savez("probe.npz", v=np.concatenate(V), y=np.array(Y))
print(len(Y))
