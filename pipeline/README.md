# How the library was made

You don't need any of this to run Gutpick or to change the site. It's here so that you can see how the pictures were chosen, and check it.

## `designs/`: pictures drawn by code

Every website, app screen, poster, package, outfit, comic page and digital artwork in the library that isn't credited to somebody else was written for this project and rendered in Chromium. All brands in them are made up.

```bash
cd pipeline/designs && npm i playwright three@0.170 --no-save && npx playwright install chromium
```

```bash
node render.js poster ./out ./pics          # web, app, poster, pack, outfit
```

```bash
node render3d.js comic ./out ./paintings    # art, comic, coffee
```

The second folder holds pictures that some designs place inside a page: any photos for `web` and `app`, any landscape paintings for the double exposures in `art`. A third argument picks one style, for example `poster_03`.

Want to add a style? Copy an existing one, keep 16 variations that share an idea and not a template, and open a pull request with a contact sheet.

## `library/`: choosing and measuring

These are the scripts as they were used, tidied and translated. They read and write files in a work folder (`GUTPICK_WORK`), and some inputs are not in the repository: the Open Images metadata (public, several GB), model weights (public), and the earlier, smaller library whose styles were checked by eye. So read them as a record, not as a one-command build.

| Step | Script | What it does |
|---|---|---|
| 1 | `01_labels.py`, `02_candidates.py` | Which Open Images labels belong to which domain, and a balanced list of candidates. Pictures with human-verified labels for people, weapons, text and so on are left out. |
| 2 | `03_probes.py`, `04_domains.py`, `05_curator.py` | Small classifiers: is there a person, text, food or a toy in it; which domain is it; does it look like pictures that were picked by eye |
| 3 | `06_pick.py` | Strict screening, near-duplicates out, famous brands out, at most 12 pictures per photographer in each domain |
| 4 | `pool.py`, `07_faces.py` | Merge all sources. Leave out pictures with a recognisable face. |
| 5 | `08_embed.py`, `09_styles.py` | Vectors and style labels. A label is only given when two methods agree; the rest stay unlabelled. |
| 6 | `09b_trim.py`, `features.py`, `10_features.py` | Fewer museum pieces, doubtful labels withdrawn. Then the numbers the engine sees: named scales, mood words, crowd appeal, components, colours |
| 7 | `11_build.py`, `srgb.py` | Pictures, credits and quick decks for the site (its first, rectangular map was replaced in step 9). Everything ends up as plain sRGB, without embedded colour profiles. |
| 8 | `12_judge.py` | The model behind "judge any picture" |
| 9 | `13_map.py` | The island: one region per domain, alike next to alike. Also marks pictures that were taken out since. |

`tax.py`, `styles.py` and `names.py` hold the domains, the styles and their names in both languages.

**Known weaknesses.** The photos come from Flickr, so they lean towards Europe and North America. The style labels on photographs are machine-made from examples checked by eye; they are right most of the time and not always. "Crowd appeal" is a score from a model trained on other people's ratings. The engine keeps it as a separate number so that it can tell your taste from everyone's.
