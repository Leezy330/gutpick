# One brief, three tastes

The same agent got the same brief three times. Only the `TASTE.md` changed.

> Make a landing page for Nine Hills, a coffee roaster that sells one coffee a month by post. It buys one small lot, roasts it on the first Monday and posts it the same day. January is a washed lot from Nyeri, Kenya: blackcurrant, pink grapefruit, brown sugar. It's at its best after ten days. $22 a month for 340 g, skip or stop any time. Follow TASTE.md.

| | Leans towards | Page |
|---|---|---|
| **Mina** | Quiet Minimal, Eastern Calm, Warm Natural | [TASTE.md](mina/TASTE.md) · [page](mina/index.html) |
| **Otto** | Loud & Vivid, Soft & Cute, Vintage Nostalgia | [TASTE.md](otto/TASTE.md) · [page](otto/index.html) |
| **Ines** | Dark Drama, Raw Industrial, Sleek Futurism | [TASTE.md](ines/TASTE.md) · [page](ines/index.html) |

Nine Hills doesn't exist, and neither do Mina, Otto and Ines. They are simulated pickers whose taste was set in advance. Each made 270 blind picks through the real engine, and the three files are what it wrote about them. To make your own set: `node tools/example.js`.

The cup in Mina's and Ines's pages is one 3D model, lit twice (`pipeline/designs/coffee.js`). Otto's is drawn in SVG. Fonts, all under the SIL Open Font License: Zen Kaku Gothic New, Shrikhand, Archivo, Grenze Gotisch, Spectral.
