# Claybanks Township: Accessible Website Redesign

A redesign of <https://www.claybankstownship.org/> built to meet **WCAG 2.1 Level AA**,
the standard required for state and local government websites under ADA Title II.

- **frontend/**: React 18 + Vite. The Docker build runs `eslint-plugin-jsx-a11y` (strict),
  so accessibility lint errors fail the build.
- **backend/**: Node.js + Express. Serves the built React pages and a small API:
  - `GET /api/news`, `GET /api/news/:slug`
  - `POST /api/contact`, `POST /api/accessibility-report` (validated, rate-limited,
    saved to `/app/data/*.jsonl`)
- **tests/**: automated axe-core audit (Playwright) of every page at 1280px and 320px.

## Run it

```bash
docker compose up -d --build      # then open http://localhost:8080
./tests/run-audit.sh              # automated WCAG audit (site must be running)
docker compose down               # stop
```

How the containers fit together: the `frontend` container builds the React app, copies the
static files into a shared volume, and exits. The `backend` container then serves those
files plus the API on port 8080.

View form submissions:
```bash
docker compose exec backend cat /app/data/contact.jsonl /app/data/accessibility.jsonl
```

## Local development (optional, needs Node 20+)

```bash
cd backend && npm install && npm run dev        # API on :3000
cd frontend && npm install && npm run dev       # UI on :5173, /api proxied to :3000
```

## Edit content
Most text, phone numbers, and links are in `frontend/src/content/site.js`.
News articles are in `backend/src/data/news.js`.

## WCAG 2.1 AA: what's implemented and where

| Criterion | Implementation |
|---|---|
| 1.1.1 Non-text content | Decorative SVGs use `aria-hidden`; no meaningful images without text |
| 1.3.1 Info & relationships | Semantic landmarks (`header`/`nav`/`main`/`footer`), one `h1` per page, ordered headings, `<table>` with `caption`/`th scope`, `<dl>`, `<fieldset>`/`<legend>` |
| 1.3.5 Identify input purpose | `autocomplete="name/email/tel"` |
| 1.4.1 Use of color | Links underlined; required fields and errors stated in text; current nav item shown with a bar |
| 1.4.3 / 1.4.11 Contrast | Every text pair ≥ 4.5:1 (most ≥ 7:1); input borders and focus rings ≥ 3:1 |
| 1.4.4 / 1.4.10 Resize & Reflow | rem units, fluid grids; no horizontal scrolling at 320px (tested) |
| 1.4.12 Text spacing | No fixed heights on text containers |
| 2.1.1 Keyboard | All controls are native elements; Escape closes the mobile menu |
| 2.4.1 Bypass blocks | "Skip to main content" link (first Tab stop) |
| 2.4.2 Page titled | Unique `document.title` per route |
| 2.4.3 Focus order | Focus moves to the new `h1` after navigation, to the error summary after a failed submit, and to the confirmation after success |
| 2.4.4 Link purpose | Descriptive link text; external links announced "(external website)" |
| 2.4.7 Focus visible | 3px high-contrast outline on every focusable element |
| 2.5.5 Target size (AAA, best practice) | Buttons and inputs are at least 44px tall |
| 3.1.1 Language | `<html lang="en">` |
| 3.3.1–3.3.3 Errors | Inline errors linked with `aria-describedby`, `aria-invalid`, an error summary with links to fields, specific fix instructions |
| 4.1.2 Name, role, value | Native controls; menu button uses `aria-expanded`/`aria-controls`; `aria-current="page"` |
| 4.1.3 Status messages | `aria-live` for news loading; `role="status"` on confirmations |
| Preferences | `prefers-reduced-motion`, Windows High Contrast (`forced-colors`), print styles |
| Home banner | Text on a solid panel (contrast never depends on the photo); no fixed height, so zoomed or respaced text isn't clipped; stacks below the photo on narrow screens; single still image, not a carousel |
| ADA Title II | Accessibility statement + barrier-report form at `/accessibility` |

## Manual testing checklist (automated tools catch only ~30–40% of issues)
- [ ] Keyboard only: Tab through every page; check focus is visible and the order is logical
- [ ] Screen reader: NVDA + Firefox/Chrome (Windows), VoiceOver + Safari (Mac/iPhone)
- [ ] Zoom the browser to 200% and 400%
- [ ] Windows High Contrast mode
- [ ] Lighthouse accessibility score / WAVE extension

## Open content questions for the township
1. The park contact differs between pages on the current site: homepage says (231) 861-1060 /
   claybankstownshippark@gmail.com, park page says Jesse Cisneros, (231) 861-8885 /
   park@claybankstownship.org. This site uses the park-page details.
2. The current site's burn-permit section refers to the Village of Rothbury and Grant
   Township (apparently copied from another township). This site keeps only the statewide DNR info.
3. Documents (minutes, budget, cemetery .docx) still link to the old site and should be
   converted to accessible HTML or tagged PDFs.
4. **Photos** come from the current township website (resized to WebP, metadata stripped).
   Confirm the township is happy for them to be reused, and check the timeline captions in
   `frontend/src/content/images.js`, especially that the old hall was removed by a
   *controlled burn*. A group photo of residents was intentionally left out, because
   publishing identifiable people needs their consent.

## Images and accessibility
- Every photo has descriptive `alt` text (WCAG 1.1.1). The header seal uses `alt=""`
  because the township name is right next to it.
- `width`/`height` attributes prevent layout shift; `srcset` serves smaller files to phones;
  below-the-fold images lazy-load.
- To add a photo: put `name-600.webp` and `name-1200.webp` in `frontend/public/images/`,
  add an entry with `alt` text to `content/images.js`, and render it with `<Picture img={...} />`.
