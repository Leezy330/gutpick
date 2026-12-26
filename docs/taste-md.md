# The TASTE.md format

One Markdown file that says what somebody likes to look at, so that an agent or a person can design for them. It is meant to be read by both, so it is plain text with a few fixed headings. Gutpick writes it, but nothing stops you from writing or editing one by hand.

```md
# TASTE.md
My visual taste, measured rather than described: 270 blind choices between two
unlabelled images. Tested on 54 pairs predicted in advance: 74% right. Confidence: high.
Use this whenever you design, choose or generate something visual for me. If a brief
conflicts with it, follow the brief and tell me.

## Direction      what to lean towards and away from, with numbers
## Rules          type, layout, shape, colour, motion, never
## Tokens         CSS variables to start from
## Interfaces I pick
## By domain      interiors, fashion, film stills and so on
```

## Reading the numbers

`Dark Drama (65/100)` means: put next to a random picture of the same kind in another style, this person takes the Dark Drama one about 65 times out of 100. 50 is no preference. 55 is a nudge, 65 is a clear preference and 75 is love.

`(tentative)` means the evidence is thin. `Confidence` sums up the whole file: low under 60 picks, medium under 240, high after that.

## Rules for agents

1. The brief beats the file. Accessibility beats both.
2. A negative beats a positive.
3. Low confidence breaks ties. It does not make decisions.
4. Start from the tokens and adapt them to the job.
5. When you finish, check the result against "Never" and "Stay away from".

`skills/gutpick/SKILL.md` has these in a form an agent can load.
