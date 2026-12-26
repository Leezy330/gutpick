"""Fetch the originals that were picked and are not on disk. python3 dl.py ids.json"""

import json, os, sys, urllib3, concurrent.futures as cf

os.chdir("GUTPICK_WORK/v5")


def path(i):
    p = "img/%s.jpg" % i
    return p if os.path.exists(p) else "imgn/%s.jpg" % i


pm = urllib3.ProxyManager(
    os.environ.get("HTTPS_PROXY") or os.environ["https_proxy"],
    maxsize=16,
    cert_reqs="CERT_REQUIRED",
)


def f(i):
    p = path(i)
    if os.path.exists(p):
        return 1
    for _ in range(3):
        try:
            r = pm.request("GET", "https://open-images-dataset.s3.amazonaws.com/train/%s.jpg" % i, timeout=30)
            if r.status == 200:
                open(p + ".t", "wb").write(r.data)
                os.replace(p + ".t", p)
                return 1
        except Exception:
            pass
    return 0


def get(L):
    with cf.ThreadPoolExecutor(16) as ex:
        r = list(ex.map(f, L))
        print("asked for", len(L), "got", sum(r))


if __name__ == "__main__":
    get(json.load(open(sys.argv[1])))
