<div align="center">

# Gutpick

**Pick pictures. See your taste.**

Two pictures, no names, no brands, no prices. Tap the one that pulls you.<br>
After 30 pairs you get a portrait of your taste, made of the pictures you reached for.

### [Start picking](https://leezy330.github.io/gutpick) · about a minute, no sign-up

[中文](README.zh-CN.md) · [How it works](docs/how-it-works.md) · [The pictures](docs/IMAGES.md)

<img src="docs/demo.webp" alt="Picking between pairs of pictures, treasuring one, banning one, then the portrait, the map of the whole library and the private museum" width="860">

</div>

## You don't like what you think you like

Ask people for their taste and you get "clean and modern" every time. So Gutpick doesn't ask. It shows you 25,085 pictures of rooms, coats, cars, films, posters, apps, mountains and teacups, two at a time, and watches which way you lean.

<img src="docs/portrait.jpg" alt="A portrait: a headline that names your style, above a wall of the pictures you picked" width="860">

When you see the portrait you have two ways on:

- **Say it yourself.** Point at the pictures you think are you, and find out how far off your own picks are.
- **Keep picking and let the AI judge.** Each round is chosen for you, and the portrait gets sharper.

## Your museum holds only what you love

Picking one picture over another doesn't mean you love it. So nothing goes into your museum by itself.

- **Treasure** (the heart) hangs a picture in your museum. You can walk through it in 3D, and the building itself is made to your taste.
- **Never again** (the circle, or hold your finger on the picture) makes it vanish for good, everywhere.
- **Neither** is an answer too. There's no "both", because then everyone would press it.

<img src="docs/museum.jpg" alt="A private 3D museum hung with treasured pictures" width="860">

## 25,085 pictures, one island

18 kinds of things, 199 styles. Alike sits next to alike. Zoom in until every dot is a photograph, open the ones you like, and see which part of the island you'd feel at home in.

<img src="docs/island.jpg" alt="A map of the whole library, shaped like an island, with a region for each kind of picture" width="860">

## What else it does

- **Finds more.** Pictures you haven't seen and should love, new ones each time.
- **Bets on you.** In every round it writes down which of eight never-seen pairs you'll choose, before you see them, and shows you the score. If it can't predict you, it says so.
- **Challenges a friend.** Send a link. They get the same pairs and you see how alike you are, or they try to guess yours. The link itself holds the result, so there is no server.
- **Judges your own pictures.** Drop in three sofas, five logos or two outfits and it ranks them by your taste. The model runs in your browser and the pictures stay there.
- **Writes briefs.** For a house, a car, a wardrobe, a brand or a world, in your taste.

## Give it to your AI

Ask any model for a landing page and you get *its* idea of nice. Gutpick can write your taste down as a `TASTE.md`, and your AI follows that instead.

**Same brief, same agent, three different `TASTE.md` files:**

<img src="docs/three-tastes.png" alt="One brief for a coffee roaster's landing page, built three times from three different TASTE.md files" width="860">

The files belong to three simulated people with very different tastes. They are in [`examples/`](examples) with the brief and the pages, so you can read one and check whether the page follows it.

Open **TASTE.md** in the menu, download it, and put it where your agent will read it:

| Agent | Where |
|---|---|
| Claude Code | Download as a skill to `~/.claude/skills/my-taste/SKILL.md` |
| Cursor | Download as a rule to `.cursor/rules/taste.mdc` |
| Codex, Gemini CLI, Copilot and others | `TASTE.md` in the project root, plus one line in `AGENTS.md`: `Read TASTE.md before any visual work.` |
| Figma, code | CSS variables or design tokens (JSON) |
| Midjourney and friends | Copy the prompt |
| An interior designer, a tailor | Just send it. It reads as plain text. |

There is also a small skill that teaches an agent how to use the file well. In Claude Code:

```
/plugin marketplace add Leezy330/gutpick
/plugin install gutpick@gutpick
```

The format is described in [docs/taste-md.md](docs/taste-md.md).

## Does it work?

I tested it on pretend people whose taste I set, so there is a right answer to check against. They are inconsistent, as people are, so even a perfect reader would top out at the ceiling.

| Picks | Never-seen pairs guessed right | The style it named is in their real top 3 |
|---|---|---|
| 30 | 64.9% | 72% |
| 70 | 75.0% | 77% |
| 150 | 78.7% | 86% |
| 270 | 80.3% | 86% |
| Ceiling | 83.5% | |

64 pretend people. Guessing blindly would score 50% and 25%. When they also use the heart, the circle and "neither", the style it named is in their top 3 for 94% of them after 150 picks.

Run it yourself with `node test/accuracy.js 64 1000`. With a real person there is no answer key, which is why Gutpick bets on you in advance and shows you its own score.

**What it is not:** a personality test, or a verdict on whether your taste is good. It knows what you reach for among these pictures, and it is weaker on things the library has few of. After 30 picks it's a sketch, and the page says so.

## Privacy

Your picks live in your browser and nowhere else. No account, no analytics, no cookies, no server. Export or delete them whenever you like.

## Run it yourself

```bash
git clone --single-branch https://github.com/Leezy330/gutpick
```

```bash
cd gutpick && npm start
```

No build step and nothing to install. `main` borrows its pictures from the published site. For a fully offline copy, clone the `gh-pages` branch with `--depth 1` (757 MB).

## The pictures

25,085 pictures, each with its source, author and licence: 21,616 Flickr photographs under CC BY 2.0, 1,389 designs drawn with code for this project, 1,463 museum objects in the public domain, 438 stills from open films, 132 open-source website themes and 47 AI-generated pictures (0.2%, labelled as such). The AI-generated and drawn ones were gone through one by one, twice, and 834 crude ones thrown out. Nothing was scraped from Pinterest, Behance or search results. Details in [docs/IMAGES.md](docs/IMAGES.md). If one of them is yours and you want it gone, [open an issue](../../issues/new/choose) and it goes.

## Help

The easiest way is to flag a bad picture. See [CONTRIBUTING.md](CONTRIBUTING.md).

Code is MIT. Pictures keep their own licences.
