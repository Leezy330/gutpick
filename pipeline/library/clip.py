import gzip, html, re, numpy as np, onnxruntime as ort, sys
from PIL import Image

M = "GUTPICK_WORK/models/"


# minimal CLIP BPE tokenizer
def b2u():
    bs = list(range(33, 127)) + list(range(161, 173)) + list(range(174, 256))
    cs = bs[:]
    n = 0
    for b in range(256):
        if b not in bs:
            bs.append(b)
            cs.append(256 + n)
            n += 1
    return dict(zip(bs, map(chr, cs)))


class Tok:
    def __init__(s):
        s.be = b2u()
        mg = gzip.open(M + "bpe.txt.gz").read().decode().split("\n")[1 : 49152 - 256 - 2 + 1]
        mg = [tuple(m.split()) for m in mg]
        v = list(s.be.values())
        v = v + [x + "</w>" for x in v] + ["".join(m) for m in mg] + ["<s>", "<e>"]
        s.enc = {w: i for i, w in enumerate(v)}
        s.rk = {m: i for i, m in enumerate(mg)}

    def bpe(s, t):
        w = list(t[:-1]) + [t[-1] + "</w>"]
        while len(w) > 1:
            p = min(zip(w, w[1:]), key=lambda q: s.rk.get(q, 1e9))
            if p not in s.rk:
                break
            o = []
            i = 0
            while i < len(w):
                if i < len(w) - 1 and (w[i], w[i + 1]) == p:
                    o.append(w[i] + w[i + 1])
                    i += 2
                else:
                    o.append(w[i])
                    i += 1
            w = o
        return w

    def __call__(s, texts):
        ids = np.zeros((len(texts), 77), np.int32)
        am = np.zeros_like(ids)
        for j, t in enumerate(texts):
            r = [49406]
            for k in re.findall(r"'s|'t|'re|'ve|'m|'ll|'d|[a-z]+|[0-9]|[^\sa-z0-9]+", t.lower().strip()):
                r += [s.enc[x] for x in s.bpe("".join(s.be[b] for b in k.encode()))]
            r = r[:76] + [49407]
            ids[j, : len(r)] = r
            am[j, : len(r)] = 1
        return ids, am


def sess(n, th):
    o = ort.SessionOptions()
    o.intra_op_num_threads = th
    return ort.InferenceSession(M + n + ".onnx", o)


nz = lambda x: x / np.linalg.norm(x, axis=-1, keepdims=True)


def text(m, ts):
    ids, am = Tok()(ts)
    return nz(sess(m + "_t", 4).run(None, {"input_ids": ids, "attention_mask": am})[0])


mu = np.array([0.48145466, 0.4578275, 0.40821073], np.float32)
sd = np.array([0.26862954, 0.26130258, 0.27577711], np.float32)


def prep(p, crop=True):
    im = Image.open(p).convert("RGB")
    w, h = im.size
    if crop:
        s = 224 / min(w, h)
        im = im.resize((max(224, round(w * s)), max(224, round(h * s))), Image.BICUBIC)
        w, h = im.size
        l, t = (w - 224) // 2, (h - 224) // 2
        im = im.crop((l, t, l + 224, t + 224))
    else:  # pad, keeps whole composition
        s = 224 / max(w, h)
        im = im.resize((max(1, round(w * s)), max(1, round(h * s))), Image.BICUBIC)
        a = np.asarray(im)
        c = tuple(int(x) for x in np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), 0))
        bg = Image.new("RGB", (224, 224), c)
        bg.paste(im, ((224 - im.size[0]) // 2, (224 - im.size[1]) // 2))
        im = bg
    return ((np.asarray(im, np.float32) / 255 - mu) / sd).transpose(2, 0, 1)
