<div align="center">

# Gutpick

**You don't like what you think you like.**

Pick between two unlabelled pictures, 30 times. No names, no brands, no prices.<br>
See your real taste, then hand it to your AI as a `TASTE.md`.

### [Take the test](https://leezy330.github.io/gutpick) · about a minute, no sign-up

[中文](README.zh-CN.md) · [How it works](docs/how-it-works.md) · [The TASTE.md format](docs/taste-md.md)

<img src="docs/demo.webp" alt="Picking between pairs of pictures, then the reveal: you said one style, you picked another" width="860">

</div>

## Your AI has a taste. It isn't yours.

Ask any model for a landing page and you get *its* idea of nice. There are good taste skills around, and they swap in somebody else's.

Gutpick measures yours. You can't describe your own taste reliably, and nobody can, which is why asking doesn't work. So Gutpick never asks. It draws pairs from a library of 25,919 pictures, watches what you reach for, and writes down what it finds.

**Same brief, same agent, three different `TASTE.md` files:**

<img src="docs/three-tastes.png" alt="One brief for a coffee roaster's landing page, built three times from three different TASTE.md files" width="860">

The files belong to three simulated people with very different tastes. They are in [`examples/`](examples) with the brief and the pages, so you can read one and check whether the page follows it.

## Use it

1. [Take the test](https://leezy330.github.io/gutpick). 30 pairs gives you a sketch. 240 gives you a portrait.
2. Open **TASTE.md** in the menu and download it.
3. Put it where your agent will read it:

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

## What else it does

- **Catches you out.** Before the result, you say what you think you like. Then the two are put side by side.
- **Bets on you.** In every round it writes down which of eight never-seen pairs you'll choose, before you see them, and shows you the score. If it can't predict you, it says so.
- **Challenges a friend.** Send a link. They get the same pairs and you see how alike you are, or they try to guess yours. The link itself holds the result, so there is no server.
- **Goes on your profile.** A small badge with your colours for your GitHub README. Whoever clicks it gets the challenge.
- **Judges anything.** Drop in three sofas, five logos or two outfits and it ranks them by your taste. The model runs in your browser and the pictures stay there.
- **Covers a life, not a gallery.** 18 domains, from kitchens, coats and chairs to apps, packaging, film stills and shops, and 210 styles.
- **Shows you around.** Things you've never seen and should love, a map of the whole library, a private 3D museum hung with your picks, and briefs for a house, a car, a wardrobe, a brand or a world.

<img src="docs/pages.png" alt="The profile, the judge, the map and the museum" width="860">

## Does it work?

I tested it on pretend people whose taste I set, so there is a right answer to check against. They are inconsistent, as people are, so even a perfect reader would top out at the ceiling.

| Picks | Never-seen pairs guessed right | The style it named is in their real top 3 |
|---|---|---|
| 30 | 64.5% | 74% |
| 70 | 75.3% | 85% |
| 150 | 79.1% | 89% |
| 270 | 80.6% | 91% |
| Ceiling | 83.8% | |

64 pretend people. Guessing blindly would score 50% and 25%.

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

No build step and nothing to install. `main` borrows its pictures from the published site. For a fully offline copy, clone the `gh-pages` branch (810 MB).

## The pictures

25,919 pictures, each with its source, author and licence: 21,617 Flickr photographs under CC BY 2.0, 1,855 designs drawn with code for this project, 1,463 museum objects in the public domain, 438 stills from open films, 132 open-source website themes and 414 AI-generated pictures (1.6%, labelled as such). Nothing was scraped from Pinterest, Behance or search results. Details in [docs/IMAGES.md](docs/IMAGES.md). If one of them is yours and you want it gone, [open an issue](../../issues/new/choose) and it goes.

## Help

The easiest way is to flag a bad picture. See [CONTRIBUTING.md](CONTRIBUTING.md).

Code is MIT. Pictures keep their own licences.
