# How it works

## Why pairs

Ask people what they like and they describe who they would like to be. Ask them to rate a picture out of ten and the scale drifts. "This one or that one" is a question the gut can answer, and it's fair as long as the two are the same kind of thing. So a sofa is only ever compared with a sofa, and nothing on screen says who made it, what it cost or when.

## What the engine knows about a picture

Each picture is described by about 120 numbers, computed in advance:

- how much people in general like it
- 16 named scales, such as dark to light, spare to ornate, worn to pristine
- 38 mood words
- 64 numbers from a vision model (CLIP) for everything the names miss
- its style, one of 210, and the style's family, one of 12

All of them are measured *within* a domain. "Dark" for a film still is not "dark" for a teacup.

## What it learns about you

A Bayesian logistic model. The chance that you take the left picture is

```
P(left) = σ( pull(left) − pull(right) + your left-hand habit )
```

and the pull of a picture is a weighted sum of its numbers. The weights are you. How far to trust each group of numbers is also learned from your own picks, by marginal likelihood. Some people are ruled by colour and others by style, so the model finds out which you are.

Each of the five parts of life (Live, Wear, Use, Watch, Go) may differ from your overall weights, because plenty of people want a calm kitchen and a loud coat.

## What it asks next

A round has 40 pairs:

- **25 to learn.** Each is picked to remove the most uncertainty about the whole library, not only about the two pictures shown.
- **8 to be tested on.** The prediction is written down before you see the pair. These use pictures held out from learning, so the score is honest.
- **3 repeats**, sides swapped, to see how consistent you are. Your consistency caps how well anyone could predict you.
- **4 slow ones** you've seen before. This time you are asked what you'd live with. Love at first sight and what you'd live with are not always the same thing.

## When it says something about you

Only when it's fairly sure. Every claim is averaged over 120 draws from the posterior, and claims that could easily be the other way round are greyed out. A claim about a single style also needs direct evidence: you must have seen it at least three times. The tests check that someone who picks at random is not told they have a taste.

## Seals

Just before the first result you name the styles you think you like. Later you can write down who you think you are in more detail, scale by scale. The deeper findings stay sealed until you have made 80, 160 and 240 picks. Otherwise you would start picking to match your own results.

## Judging your own pictures

A small vision model (TinyCLIP, 9 MB) runs in the browser and turns your picture into 512 numbers. A linear map, fitted on this library, turns those into the 120 the engine understands. On this library it names the right domain 87% of the time, and it agrees with the full model on which of two pictures you would take in 77% of cases. So it's good for comparing options and not for settling a close call.

## Known limits

- The library leans towards what people upload to Flickr under a free licence: plenty of Europe and North America, less of everywhere else.
- Clothes are mostly shown without people. We left out pictures in which someone can be recognised.
- Named scales come from a vision model's reading of words like "elegant". It has its own biases.
- Websites, apps, posters, packaging, outfits, comics and digital art were made for this project, so they are tidy examples of a style and not a cross-section of the real world.
