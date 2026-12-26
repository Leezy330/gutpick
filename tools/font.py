"""Cut the Chinese headline font down to the characters the site uses.
python3 tools/font.py noto-serif-sc-chinese-simplified-900-normal.woff2   (needs: pip install fonttools brotli)"""
import sys, glob, json, os
from fontTools import subset
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
text = "".join(open(f, encoding="utf8").read() for f in glob.glob(root + "/js/*.js") + [root + "/data/meta.json"])
if text.count("\\u"): text += json.dumps(json.load(open(root + "/data/meta.json")), ensure_ascii=False)
chars = {c for c in text if c >= "\u2e80"}
opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["kern", "palt"]
font = subset.load_font(sys.argv[1], opt); s = subset.Subsetter(opt); s.populate(unicodes=map(ord, chars)); s.subset(font)
out = root + "/css/fonts/noto-serif-sc-900.woff2"; subset.save_font(font, out, opt); print(len(chars), "characters", os.path.getsize(out) // 1024, "KB")
