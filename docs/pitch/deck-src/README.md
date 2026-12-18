# Presentation sources

The current greenhouse pilot deck is built with `pptxgenjs@3.12.0` using
`node greenhouse-en.cjs ../files/Su-Tech-Greenhouse-EN.pptx`. Export that deck
to PDF in PowerPoint so the two files contain the same six slides. Its cost
scenario and evidence references are in `../GREENHOUSE_BRIEF_EN.md`.

The original competition presentation below is kept for historical reference.

The competition deck `../files/Su-Tech.pptx` and `../files/Su-Tech.pdf` (17 slides, Russian) is generated, not drawn by hand.
Rebuilt on 7 December 2026 from these sources: numbers from the current engine `fao56.10`, a link for every
external number on slide 17, no empty photo frames. A test (`tests/test_pitch_deck.py`) checks that the chart and the
headline numbers in `deck7.js` match `research/results/`, so the deck cannot silently fall behind the study again.

| File | Role |
|---|---|
| `build_deck.py` | runs everything below and writes the PPTX and PDF |
| `deck7.js` | the deck: slides, sources, speaker notes (pptxgenjs) |
| `photos.json`, `fetch_photos.py` | slide photos from Wikimedia Commons with author and licence; the licence is re-checked on download |
| `process2.py`, `build_all.py` | turn the photos into dark, tinted slide backgrounds |
| `assets6.js` | renders the icons (Phosphor, MIT), glow blobs, dot grid and base background |
| `apply_theme.js` | writes the Su-Tech colours and fonts into the PowerPoint theme |
| `animate.py` | adds Morph transitions and staggered entrance animations |
| `own/` | the author's own images: logo, bot screenshots, QR code |
| `deck-canva.js`, `prep_canva.py` | Canva edition (`files/Su-Tech-Canva.pptx`); NOT rebuilt on 7 December, still shows old numbers, do not use |

Build (Windows; needs Node, Python with Pillow, the fonts Manrope and Inter installed, PowerPoint for the PDF):

```bash
npm install
python build_deck.py            # add --preview for PNG previews in build/preview, --no-pdf without PowerPoint
```

Manrope is a variable font. PowerPoint cannot select its ExtraBold instance by name, so headings use Manrope with bold.
Hidden slides (reviews, limitations for jury questions) are left out of the PDF.

What is still `[in brackets]` on the slides and only the author can fill: school and city (slide 1), place, dates and what is measured in the pilot (slide 7), cost of the stand (slide 11), mentor and team member (slide 15), contact (slide 16), CropX prices (slide 12).

Photo credits: slide 17 lists every photo from `photos.json`. Icons: Phosphor Icons (MIT). Fonts: Manrope and Inter (SIL OFL). The logo and the bot screenshots are the author's own.
