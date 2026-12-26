import os
import sys, numpy as np

S = os.environ["GUTPICK_WORK"]
sys.path.insert(0, S + "work")
import clip

T = lambda l: clip.nz(clip.text("b32", l)).astype(np.float64)
GOOD = [
    "a professional product photograph of a single object",
    "an elegant object, studio lighting, clean plain background",
    "a beautifully lit still life",
    "a design magazine photo",
    "a stylish, desirable object, minimal composition",
    "a macro photograph with beautiful light",
]
BAD = [
    "an amateur snapshot with flash",
    "a cluttered shelf in a shop",
    "a supermarket shelf full of products",
    "a hand holding an object",
    "a blurry phone photo",
    "a messy desk",
    "a garage sale",
    "an online auction photo of a used item",
    "a dirty old broken object",
    "a photo with a watermark",
    "a collage of several pictures",
    "a crowd at an exhibition",
    "a parked car in a parking lot",
    "a dull boring photo",
    "food on a plate, a meal or dessert",
    "toys",
    "soda cans, coca cola",
    "beer cans and fast food packaging",
    "a person standing, full body",
    "a dog or cat",
    "a sign with a price",
]
g, b = None, None


def score(V):
    global g, b
    if g is None:
        g, b = T(GOOD), T(BAD)
    G = V @ g.T
    B = V @ b.T
    return 100 * (np.sort(G, 1)[:, -3:].mean(1) - 0.6 * B.max(1) - 0.4 * np.sort(B, 1)[:, -4:].mean(1))
