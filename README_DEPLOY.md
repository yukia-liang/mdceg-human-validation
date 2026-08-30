# MDCEG Human Validation — source-box overlay version

Replace ONLY these items in your local `public_site`:
- `index.html`
- `app.js`
- `style.css`
- `data/samples.json`

KEEP the existing local `images/` folder with the 245 copied images.

This version draws dataset/source evidence boxes in red directly over the displayed image.
No gold decision or model prediction is included in the public data.

Methodology note: showing source evidence boxes makes this an evidence-assisted human evaluation.
For an unassisted human ceiling, retain the blind no-box version.
