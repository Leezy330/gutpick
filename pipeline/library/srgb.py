"""Remove embedded colour profiles. sRGB ones: cut out of the file, pixels untouched. Others: convert the original to sRGB and encode again."""

import json, io, os, struct, sys
from multiprocessing import Pool
from PIL import Image, ImageCms
import build as B

B.LONG = 1000
B.Q = 50
I = json.load(open("pool5.json"))
SR = ImageCms.createProfile("sRGB")
OUT = "../../img/"


def kind(n):
    l = n.lower()
    return "" if not n else "cut" if l.startswith("rgb|") and "srgb" in l and "1.8" not in l else "convert"


def boxes(d, o, e):
    while o < e:
        n, t = struct.unpack(">I4s", d[o : o + 8])
        yield t, d[o : o + n]
        o += n


def box(t, *b):
    b = b"".join(b)
    return struct.pack(">I4s", len(b) + 8, t) + b


def cut(d):
    top = dict(boxes(d, 0, len(d)))
    m = top[b"meta"]
    ch = list(boxes(m, 12, len(m)))
    ip = dict(ch)[b"iprp"]
    pr = dict(boxes(ip, 8, len(ip)))
    L = list(boxes(pr[b"ipco"], 8, len(pr[b"ipco"])))
    k = [j for j, (t, b) in enumerate(L) if t == b"colr" and b[8:12] in (b"prof", b"rICC")]
    assert len(k) == 1
    k = k[0] + 1
    lost = len(L[k - 1][1])
    a = pr[b"ipma"]
    assert a[8:16] == bytes(7) + b"\1" and a[18] == len(a) - 19
    old = list(a[19:])
    new = [(v & 128) | ((v & 127) - ((v & 127) > k)) for v in old if v & 127 != k]
    assert len(new) == len(old) - 1
    lost += 1
    il = dict(ch)[b"iloc"]
    assert il[8:12] == bytes(4) and il[12:14] == b"\x44\0" and il[14:16] == b"\0\1" and il[20:22] == b"\0\1"
    off = struct.unpack(">I", il[22:26])[0]
    il = il[:22] + struct.pack(">I", off - lost) + il[26:]
    ipma = box(b"ipma", a[8:18], bytes([len(new)]), bytes(new))
    ipco = box(b"ipco", *[b for j, (t, b) in enumerate(L) if j != k - 1])
    iprp = box(b"iprp", ipco, ipma)
    meta = box(b"meta", m[8:12], *[il if t == b"iloc" else iprp if t == b"iprp" else b for t, b in ch])
    assert len(m) - len(meta) == lost
    return top[b"ftyp"] and box(b"ftyp", top[b"ftyp"][8:]) + meta + top[b"mdat"]


def shrink(p):  # make it small first, then convert: much faster, no visible difference
    im = Image.open(p)
    c = im.info["icc_profile"]
    im.draft(im.mode, (2000, 2000))
    q = ImageCms.ImageCmsProfile(io.BytesIO(c))
    want = {"GRAY": "L", "CMYK": "CMYK"}.get(q.profile.xcolor_space.strip(), "RGB")
    if im.mode != want and "CMYK" in (im.mode, want):
        want = None
    im = im.convert(want or "RGB")
    a, b = im.size
    k = min(1, 1000 / max(a, b), (5e5 / (a * b)) ** 0.5)
    im = im.resize((round(a * k), round(b * k)), Image.LANCZOS) if k < 1 else im
    if want:
        im = ImageCms.profileToProfile(im, q, SR, renderingIntent=1, outputMode="RGB", flags=0x2000)
    im.info.pop("icc_profile", None)
    return im


def job(a):
    i, k = a
    x = I[i]
    o = f"enc/{x['f']}.avif"
    d = open(o, "rb").read()
    try:
        if k == "cut":
            n = cut(d)
            p, q = Image.open(io.BytesIO(d)), Image.open(io.BytesIO(n))
            assert p.tobytes() == q.tobytes() and not q.info.get("icc_profile")
        else:
            im = shrink(x["p"])
            sv = lambda i, q: (
                b := io.BytesIO(),
                i.save(b, "AVIF", quality=q, speed=8, subsampling="4:2:0", max_threads=1, icc_profile=b""),
            )[0].getvalue()
            n = sv(im, 50)
            if len(n) > 45e3:
                n = sv(im, 44)
            if len(n) > 60e3:
                w, h = im.size
                n = sv(im.resize((round(w * 0.88), round(h * 0.88)), Image.LANCZOS), 42)
            assert not Image.open(io.BytesIO(n)).info.get("icc_profile")
    except Exception as e:
        return i, repr(e)[:90], 0
    open(o + ".n", "wb").write(n)
    os.replace(o + ".n", o)
    t = f"{OUT}{i//1000}/{i}.avif"
    os.remove(t)
    os.link(o, t)
    return i, "", len(d) - len(n)


if __name__ == "__main__":
    import time

    t = time.time()
    R = json.load(open("icc.json"))
    T = [(r[0], kind(r[2])) for r in R if r[2]]
    w = sys.argv[1]
    T = [x for x in T if x[1] == w and Image.open(f"{OUT}{x[0]//1000}/{x[0]}.avif").info.get("icc_profile")]
    n = int(sys.argv[2]) if len(sys.argv) > 2 else 10**6
    with Pool(4) as p:
        Z = list(p.imap_unordered(job, T[:n], 16))
    bad = [z for z in Z if z[1]]
    print(
        w,
        len(Z),
        "bad",
        len(bad),
        bad[:5],
        "saved MB",
        sum(z[2] for z in Z) / 1e6,
        round(time.time() - t),
        "s",
    )
    json.dump(bad, open(f"srgb_{w}.json", "w"))
