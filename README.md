# FH Food Check

A phone web app that checks foods against a Heart UK cholesterol (FH) diet sheet.

- **Scan barcode**: live camera scan, looked up on Open Food Facts (free, no key).
- **Snap the label**: photo read by Google Gemini (free tier, your own key, stored only on the phone).
- **Check a food with no label**: matched against the sheet's food lists.
- Checks are saved on each phone (browser storage). Nothing is sent to this repository.

Live at: https://mdavrandi.github.io/FH-food-checker/

## On each phone
1. Open the link in Safari (iPhone) or Chrome (Android).
2. Add to Home Screen (Share menu on iPhone, ⋮ menu on Android).
3. Tap the cog and paste a free Gemini key from https://aistudio.google.com/apikey.
4. Allow camera access the first time you scan.

## Editing
`index.html` is built from `src/` (style.css, engine.js, app.js, template.html). The diet rules live in `src/engine.js`. Rebuild with `python3 build.py`.

Thresholds follow the Heart UK per-100g label table. This tool helps read labels and doesn't replace advice from a dietitian or doctor.
