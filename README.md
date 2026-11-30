# Nilo Forest Lodge — website

Static site built with [Astro](https://astro.build), deployed to GitHub Pages via `.github/workflows/deploy.yml`.

- `npm install` — install dependencies
- `npm run dev` — local dev server
- `npm run build` — build to `dist/`
- `npm run pdf` — build, then print `/print/fact-sheet/` with headless Chrome to `public/downloads/Nilo_Forest_Lodge_Fact_Sheet.pdf` (commit the PDF; rerun after changing rates or the fact sheet)

Content lives in `src/pages/*.astro`, shared facts (email, phone, coordinates) in `src/site.ts`, images in `src/assets/images/`.
