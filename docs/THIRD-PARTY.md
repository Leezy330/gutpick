# Third-party software and models

| What | Where | Licence |
|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) | `vendor/three.min.js` | MIT |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.20.1 | `vendor/ort/` | MIT |
| [TinyCLIP](https://github.com/wkcn/TinyCLIP) ViT-8M/16, converted to ONNX and quantised to 8 bits | `model/eye.onnx` | MIT |
| [Source Serif 4](https://github.com/adobe-fonts/source-serif), [Source Sans 3](https://github.com/adobe-fonts/source-sans) | `css/fonts/` | SIL OFL 1.1 |
| [Noto Serif SC](https://github.com/notofonts/noto-cjk), cut down to the characters the site uses | `css/fonts/` | SIL OFL 1.1 |
| [Zen Kaku Gothic New](https://github.com/googlefonts/zen-kakugothic), [Shrikhand](https://github.com/jonpinhorn/shrikhand), [Archivo](https://github.com/Omnibus-Type/Archivo), [Grenze Gotisch](https://github.com/Omnibus-Type/Grenze-Gotisch), [Spectral](https://github.com/productiontype/Spectral), cut down to Latin letters | `examples/fonts/` | SIL OFL 1.1 |

Used while building the library, not shipped with the site: OpenAI CLIP (MIT), LAION aesthetic predictor weights (MIT), YuNet face detector (MIT), LCM Dreamshaper v7 (the source of the pictures marked "AI-generated").
