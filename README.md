# FH Food Check

A phone web app that checks foods against a Heart UK cholesterol (FH) diet sheet.

- **Scan barcode**: live camera scan, looked up on Open Food Facts (free, no key).
- **Snap the label**: read on the phone itself with Tesseract (free, no key; ~11 MB downloaded once). You check the numbers before the verdict. Google Gemini (free tier, your own key) is an optional second reader.
- **Better swaps**: for red or amber products, similar UK products with less saturated fat from Open Food Facts.
- **Check a food with no label**: a built-in guide to about 145 East Asian, South-East Asian and Turkish/Middle Eastern dishes and ingredients (verdict, reason, swap, FH notes), the sheet's food lists, and typical values from Open Food Facts. The guide lives in `src/foods.js`.
- Checks are saved on each phone (browser storage). Nothing is sent to this repository.

Live at: https://mdavrandi.github.io/FH-food-checker/

## On each phone
1. Open the link in Safari (iPhone) or Chrome (Android).
2. Add to Home Screen (Share menu on iPhone, ⋮ menu on Android).
3. Optional: tap the cog and paste a free Gemini key from https://aistudio.google.com/apikey.
4. Allow camera access the first time you scan.

## Editing
`index.html` is built from `src/` (style.css, engine.js, app.js, ocr.js, template.html). The diet rules live in `src/engine.js`. Rebuild with `python3 build.py`.

Thresholds follow the Heart UK per-100g label table. This tool helps read labels and doesn't replace advice from a dietitian or doctor.

Third-party: ZXing (barcodes, Apache-2.0) and Tesseract.js (text reading, Apache-2.0); licences in `tesseract/`.
