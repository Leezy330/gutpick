"""Recognisable faces → faces.json {id: largest face height in px of the 900-px picture}. python3 facechk.py part parts"""

import json, sys, os, time, numpy as np, cv2

cv2.setNumThreads(1)
S = os.environ["GUTPICK_WORK"]
import pool

k, n = int(sys.argv[1]), int(sys.argv[2])
L = [x for x in pool.base() if x["s"] in ("oi", "film") and x["g"] != "film"][k::n]
o = f"faces{k}.json"
R = json.load(open(o)) if os.path.exists(o) else {}
t = time.time()
D = cv2.FaceDetectorYN.create("yunet/yunet_n_640_640.onnx", "", (640, 640), 0.72, 0.3, 50)
for j, x in enumerate(L):
    if x["f"] in R:
        continue
    if time.time() - t > float(sys.argv[3]):
        break
    im = cv2.imread(x["p"], cv2.IMREAD_REDUCED_COLOR_2)
    if im is None:
        R[x["f"]] = -1
        continue
    h, w = im.shape[:2]
    q = 640 / max(h, w)
    q < 1 and (im := cv2.resize(im, (round(w * q), round(h * q)), interpolation=cv2.INTER_AREA))
    h, w = im.shape[:2]
    D.setInputSize((w, h))
    _, f = D.detect(im)
    R[x["f"]] = 0 if f is None else round(float(max(a[3] for a in f)) * 900 / max(h, w))
json.dump(R, open(o, "w"))
print(k, len(R), "/", len(L), sum(v > 0 for v in R.values()), round(time.time() - t))
