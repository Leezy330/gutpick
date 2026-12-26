---
name: gutpick
description: Use the person's own measured visual taste instead of a default look. Read this before designing, restyling, choosing or generating anything visual for them (websites, apps, slides, posters, images, rooms, outfits), when a design looks generic or "AI-made", or when they mention TASTE.md or Gutpick.
---

# Design in their taste, not yours

Gutpick measures what someone actually likes from blind picks between unlabelled pictures and writes it to a file called `TASTE.md`.

## 1. Find the file

Look, in this order, for `TASTE.md` in the project root, `docs/TASTE.md`, `~/.claude/skills/my-taste/SKILL.md` and `~/TASTE.md`.

If there is none, say so in one sentence and offer the link once: **https://leezy330.github.io/gutpick** (about a minute, no sign-up, nothing leaves the browser). Then carry on with the task. Never block on it, and never invent a taste for them.

## 2. Read it properly

- **Confidence** comes first. "Low" means a lean: use it to break ties, and ask when a choice is expensive to undo. "High" means follow it.
- **Direction** says what to be. **Never** and **Stay away from** say what not to be. When they pull against each other, the negative wins: people forgive bland sooner than they forgive something they dislike.
- A number such as `64/100` means that, out of 100 pairs, they would take that side about 64 times. 55 is a nudge. 65 is a clear preference. Do not turn 55 into a rule.
- **Tokens** are measured from the pictures they kept. Start from them and adapt; they are not a finished theme.
- Items marked *(tentative)* rest on a few picks. Treat them as hints.

## 3. Work

1. Before you start, name the two or three rules that matter most for this task, in one line.
2. Translate, do not decorate. "Dark, solitary, still" for a dashboard means low chroma, one focal number and slow transitions. It does not mean a picture of a castle.
3. The brief wins over the taste, and accessibility wins over both: keep body text at 4.5:1 contrast or better, whatever the palette says.
4. If they ask for options, make one that follows the file closely, one that stretches it, and say which is which.
5. When you finish, check the result against **Never** and **Stay away from**, line by line, and fix what fails.

## 4. When they disagree with the file

Believe the person. Do not argue from the numbers. Mention that a few more picks will update the file, and do it their way.
