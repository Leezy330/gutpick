# Contributing

Good first things to do, easiest first:

1. **Flag a bad picture.** Open [an issue](../../issues/new/choose) with its number. This helps more than anything else.
2. **Fix a name or a translation.** Style names, words and scales live in `data/meta.json`; page text sits next to the code that shows it, as `_("English", "中文")`.
3. **Add a language.** Start in `js/base.js` (`_` and `nm`).
4. **Improve a rule.** `js/recipes.js` turns a style family into advice for a designer or an agent. If a rule produces bad designs, change it and show a before and after.
5. **Improve the engine.** `js/core.js` has no dependencies. Run `node test/accuracy.js` before and after, and put both numbers in the pull request.

## Run it

```bash
npm start
```

There is no build step. The `main` branch has no pictures: on localhost it borrows them from the published site. The full library is on the `gh-pages` branch.

## Test it

```bash
npm test
```

`npm test` needs only Node 20 or newer. The browser tests (`npm run test:browser`) also need `npm i -D playwright`.

## Pictures

New pictures must be CC0, public domain or CC BY, with a link to the original and its author. Nothing with a recognisable person, a logo as its subject, readable watermarks, nudity or gore. No pictures from Pinterest, Behance, Dribbble, Instagram or search results: "found online" is not a licence.
