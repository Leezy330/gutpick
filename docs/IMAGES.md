# The pictures

25,085 pictures. Every one has its source, author and licence recorded in [`data/credits/`](../data/credits) (500 per file, by picture number), and the site shows them once you have made your choice.

| Source | Pictures | Licence |
|---|---|---|
| Flickr, via Open Images | 21,616 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| Designed for this project; all brands are fictional | 1,389 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| The Metropolitan Museum of Art, Open Access | 1,076 | [CC0](https://www.metmuseum.org/hubs/open-access) |
| Open films by Netflix and Blender | 438 | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| AI-generated for this project | 47 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Smithsonian Open Access | 387 | [CC0](https://www.si.edu/openaccess) |
| Open-source website themes | 132 | MIT and similar |

## How they were chosen

- **Photographs** come from [Open Images](https://storage.googleapis.com/openimages/web/index.html), which collects Flickr photographs shared under CC BY 2.0. About 156,000 were scored and 21,616 kept. Out went anything in which a person can be recognised, readable text or watermarks, well-known brands, clutter, blur and near-duplicates. They come from about 8,600 photographers, with at most 12 pictures from one photographer in each domain.
- **Websites, apps, posters, packaging, outfits, comics and digital art** were designed for this project and drawn by code: 1,389 pieces. The brands are fictional and there are no people in the outfits. The comics and the clay, fur, chrome and paper scenes are small 3D scenes rendered in a browser. The small pictures inside the websites and app screens are AI-generated. The source is in [`pipeline/designs`](../pipeline/designs). The double exposures contain landscape paintings from the museums below.
- **Film stills** come from films released openly by the Blender Foundation and Netflix.
- **Museum objects** are clothes, furniture, tableware and paintings that the Metropolitan Museum and the Smithsonian have released as CC0. They are 5.8% of the library, on purpose: this is about taste in daily life, not art history.
- **AI-generated pictures** are 0.2% of the library: 47 pictures in digital art, comics, painting and film. Rooms, clothes, furniture and buildings have none. They are labelled as AI-generated on the site.
- **Taken out since.** In December 2026 the generated and drawn pictures were gone through one by one, twice, and 834 were removed because they looked crude: melted details, odd hands, grey and blurry rooms, flat or muddled drawings, and web pages whose picture had nothing to do with the words. One damaged photograph is among them. Numbers are never reused, so a removed picture keeps its number and is marked as gone in `data/lib.bin`.

## Changes made

Every picture was scaled down to at most 1,000 pixels on its long side, converted to sRGB and saved as AVIF. Some had borders cropped.

## Pictures shown in this repository

- `docs/social.jpg`: [Chateau de Versailles, France](https://www.flickr.com/photos/michalo/8132691272) by Anna & Michal and [Ichinoe Residence - 11](https://www.flickr.com/photos/kabacchi/4900292781) by Kabacchi, both [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) and cropped.
- `docs/demo*.webp`, `docs/portrait*.jpg`, `docs/museum*.jpg` and `docs/island*.jpg` are recordings of the site. Every picture in them is in the library, with its credit in [`data/credits/`](../data/credits).
- The coffee cups in `examples/` are 3D scenes made for this project ([`coffee.js`](../pipeline/designs/coffee.js)).

## If one of them is yours

Open an issue with its number or a link to the original. It will be removed or its credit corrected. You don't need to give a reason.

## Reusing them

The code licence does not cover the pictures. Follow the licence of each one: CC BY asks you to credit the author, and CC0 asks nothing. Flickr licences were recorded by Open Images when the dataset was made, and an author may have changed theirs since. Check the original page before you use one elsewhere.
