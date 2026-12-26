# The pictures

25,919 pictures. Every one has its source, author and licence recorded in [`data/credits/`](../data/credits) (500 per file, in library order), and the site shows them once you have made your choice.

| Source | Pictures | Licence |
|---|---|---|
| Flickr, via Open Images | 21,617 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| Designed for this project; all brands are fictional | 1,855 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| The Metropolitan Museum of Art, Open Access | 1,076 | [CC0](https://www.metmuseum.org/hubs/open-access) |
| Open films by Netflix and Blender | 438 | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| AI-generated for this project | 414 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Smithsonian Open Access | 387 | [CC0](https://www.si.edu/openaccess) |
| Open-source website themes | 132 | MIT and similar |

## How they were chosen

- **Photographs** come from [Open Images](https://storage.googleapis.com/openimages/web/index.html), which collects Flickr photographs shared under CC BY 2.0. About 156,000 were scored and 21,617 kept. Out went anything in which a person can be recognised, readable text or watermarks, well-known brands, clutter, blur and near-duplicates. They come from 8,588 photographers, with at most 12 pictures from one photographer in each domain.
- **Websites, apps, posters, packaging, outfits, comics and digital art** were designed for this project and drawn by code: 1,855 pieces. The brands are fictional and there are no people in the outfits. The comics and the clay, fur, chrome and paper scenes are small 3D scenes rendered in a browser. The source is in [`pipeline/designs`](../pipeline/designs). The double exposures contain landscape paintings from the museums below.
- **Film stills** come from films released openly by the Blender Foundation and Netflix.
- **Museum objects** are clothes, furniture, tableware and paintings that the Metropolitan Museum and the Smithsonian have released as CC0. They are 5.6% of the library, on purpose: this is about taste in daily life, not art history.
- **AI-generated pictures** are 1.6% of the library. They fill a few styles that open photographs don't cover, mostly in fashion, interiors and comics. They are labelled as AI-generated on the site.

## Changes made

Every picture was scaled down to at most 1,000 pixels on its long side, converted to sRGB and saved as AVIF. Some had borders cropped.

## Pictures shown in this repository

- `docs/social.jpg`: [Table](https://www.flickr.com/photos/vutheara/8317761791) by VuTheara Kham, [Mercedes-Benz 190 SL interior](https://www.flickr.com/photos/39302751@N06/4636289718) by Spanish Coches and [Bo-Kaap, Cape Town](https://www.flickr.com/photos/neiljs/4372504424) by neiljs, all [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) and cropped. The other five are AI-generated or drawn for this project.
- `docs/demo*.webp` and `docs/pages*.png` are recordings of the site. Every picture in them is in the library, with its credit in [`data/credits/`](../data/credits).
- The coffee cups in `examples/` are 3D scenes made for this project ([`coffee.js`](../pipeline/designs/coffee.js)).

## If one of them is yours

Open an issue with its number or a link to the original. It will be removed or its credit corrected. You don't need to give a reason.

## Reusing them

The code licence does not cover the pictures. Follow the licence of each one: CC BY asks you to credit the author, and CC0 asks nothing. Flickr licences were recorded by Open Images when the dataset was made, and an author may have changed theirs since. Check the original page before you use one elsewhere.
