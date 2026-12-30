# Claybanks Township: Accessible Website Redesign

A redesign of <https://www.claybankstownship.org/> built to meet **WCAG 2.1 Level AA**,
the standard required for state and local government websites under ADA Title II.

It is a static website hosted on **GitHub Pages**: plain HTML pages, one stylesheet and
one small JavaScript file. There is no server and no framework.

- **index.html**: the home page. **pages/**: every other page (Government, Park, News…).
  GitHub Pages builds the site with Jekyll (built in to GitHub Pages) and publishes it at
  <https://sathya-narine.github.io/docker-web/>.
- **_data/**, **_includes/**, **_layouts/**, **assets/**, **images/**: shared content,
  header/footer, styles, script and photos used by every page.
- **News** comes from a published Google Sheet (see below).
- **tests/**: automated axe-core audit (Playwright) of every page at 1280px and 320px,
  plus keyboard, slideshow, form and no-JavaScript checks.
- **scripts/process-images.sh**: turns original photos into web-ready WebP files.

## Publish on GitHub Pages (one-time setup)

1. In the repository: **Settings > Pages > Build and deployment**: Source **GitHub Actions**.
2. Push to `main`. The workflow `.github/workflows/jekyll-gh-pages.yml` builds the site with
   Jekyll and publishes it (see the **Actions** tab). Every push to `main` republishes it.
3. The site is live at <https://sathya-narine.github.io/docker-web/>.

Keep only this one deploy workflow. A plain "static content" workflow would publish the
templates without building them, so pages would load without their CSS.

**Opening `index.html` straight from your computer won't look right**: the pages are
templates that Jekyll completes on GitHub (that's what fills in the CSS and script links,
header and footer). Always check the published site.

**Custom domain later:** in `_config.yml` set `url` to the domain and `baseurl: ""`, then add the domain
under **Settings > Pages**.

## Check the site

Push to `main`, wait about a minute, then open the live site. To run the automated
accessibility audit against it (needs Docker on your computer, not on GitHub):

```bash
./tests/run-audit.sh
```

Web addresses stay clean (`/docker-web/park/`, not `/pages/park.html`): each file in `pages/`
sets its address with `permalink:` at the top.

## Edit content

| What | Where |
|---|---|
| Phone numbers, office hours, addresses, links, menu | `_data/site.yml` |
| Photos and their alt text, slideshow order | `_data/images.yml` |
| Page text | `pages/<page>.html` (e.g. `pages/park.html`); home page: `index.html` |
| Header and footer | `_includes/header.html`, `_includes/footer.html` |
| Styles | `assets/css/site.css` |
| Menu button, slideshows, meeting dates, form checks | `assets/js/site.js` |

### News (Google Sheets)

News is typed into a Google Sheet with one tab per month. Visitors' browsers read the published
sheet:

- **Home page**: the latest 3 articles from the current month's tab.
- **News page** (`/news/`): a link to the current month, then one for each past month.
- **Month pages** (`/news/month/?month=current` or `?month=2026-11`): that month's articles.
- **Article pages** (`/news/article/?id=<date>-<title>`): links keep working after a month is
  archived.

**Set up the sheet (once):**
1. Create a Google Sheet with these column names in the first row:

   | date | title | summary | body | publish |
   |---|---|---|---|---|
   | 2027-01-12 | January Board Meeting | One or two sentences for the news list. | The full article. Each line becomes a paragraph. | yes |

   - `date`: `2027-01-12` or `1/12/2027`. Newest articles are listed first.
   - `body`: plain text; press Ctrl+Enter (Cmd+Enter on a Mac) inside a cell for a new
     paragraph. Web addresses become links automatically.
   - `publish` (optional): only rows marked `yes` appear, so you can prepare drafts.
2. Name the tab `Current Month`.
3. **File > Share > Publish to web**: choose the `Current Month` tab and **Comma-separated values
   (.csv)**, copy the link, and paste it into `news_sheet_csv` in `_config.yml`.
4. In the same window, open **Published content & settings** and set it to **Entire document**, so
   new month tabs are published too. Commit and push.

**When a month ends:**
1. Right-click the `Current Month` tab > **Duplicate**.
2. Rename the **copy** to the month that ended, e.g. `Dec 2026` (or `December 2026`).
3. In `Current Month`, delete the old news rows but keep the first row (the column names).

Never delete `Current Month` or rename the original as the archive: the website is tied to that
exact tab, so a new tab with the same name won't work.

**Good to know:**
- The published sheet is public: anyone with the link can read every tab and row, including
  drafts and tabs the site doesn't show. Keep drafts in a separate file.
- Tabs not named like a month and year don't appear on the site.
- The home page shows only the current month, so it says there is no news until the first article
  of a new month is added.
- The list of past months is read from Google's published web page, whose format isn't documented.
  If Google changes it, past months stop loading, but the current month keeps working.
- Changes appear on the site within about 5 minutes (Google refreshes published sheets).
- Changing an article's title or date changes its web address, so old links to it stop working.
- Only give edit access to the sheet to people you trust to post on the township website, and
  have them use two-step verification on their Google accounts.
- Without JavaScript, news shows a message with the Township Hall phone number instead.

### Meeting minutes and upcoming meetings

A second Google Sheet (`minutes_sheet` in `_config.yml`) holds the Board's minutes and the next
meetings. Visitors' browsers read the published sheet:

- **Minutes page** (`/government/minutes/`): one collapsible section per year, each opening into
  months, each listing that month's minutes. The newest year starts open; `#2025` at the end of
  the address opens 2025 instead. A year is only downloaded when it's opened.
- **Home page "Next Board meeting"** and the **Government page table**: read the
  `Upcoming meetings` tab. If it has no future dates, they say "No upcoming meetings yet."

**Tabs and columns** (first row of each tab, spelled as shown):

- One tab per year, named `2026`, `2025`, …:

  | Meeting date | Type | Title | Link | File type | Status |
  |---|---|---|---|---|---|
  | 2026-12-14 | Regular | Regular Board Meeting | https://drive.google.com/file/d/… | PDF | Draft |

  - `Meeting date`: `2026-12-14` or `12/14/2026`. The website sorts the rows into months by
    this date, so row order doesn't matter.
  - `Title`: if empty, the type is used ("Regular meeting").
  - `Link`: must start with `https://`. Rows without a link or a date aren't shown.
  - `File type` (PDF/Word) and `Status` (Draft/Approved) appear after the link, e.g. "(PDF, draft)".
- A tab named `Upcoming meetings`:

  | Date | Time | Type | Location | Notes |
  |---|---|---|---|---|
  | 2027-01-11 | 7:00 PM | Regular | | |

  - Past dates are ignored automatically, so old rows can stay.
  - `Time`: `7:00 PM`, `7 pm` or `19:00` all show as "7:00 p.m."; empty shows "To be announced".
  - `Location`: leave empty for the Township Hall.
  - `Type`: "Regular" or "Special" become "Regular meeting"/"Special meeting".

**Each month:**
1. Upload the minutes to the shared `Meeting Minutes` Drive folder (shared as "Anyone with the
   link: Viewer"), right-click > **Share** > **Copy link**.
2. Add a row to this year's tab with the link. To replace a draft with the approved minutes,
   upload the new file with **Manage versions** in Drive (the link stays the same) and change
   `Status` to `Approved`.
3. Add the next meeting to `Upcoming meetings`.

**Each January:** add a tab named for the new year (right-click a year tab > **Duplicate**,
rename it, and delete the copied rows but keep the first row).

**Good to know:**
- Publish with **File > Share > Publish to web > Entire document > Web page**, and paste that
  link (ending in `/pubhtml`) into `minutes_sheet`. Changes appear within about 5 minutes.
- If the sheet can't be loaded, the home page and Government page fall back to the regular
  second-Monday schedule, and the minutes page shows a warning with the phone number advice.
- Like news, the tab list is read from Google's undocumented published page. If Google changes
  it, minutes stop loading, but the meeting dates fall back as above.
- Without JavaScript, the minutes page asks people to call the Township Hall.

### Photos

Put originals in `originals/`, run `./scripts/process-images.sh`, and paste the printed entries
into `_data/images.yml` with alt text that describes what the photo shows.

## Contact forms

The Contact and "Report an accessibility barrier" forms check what people type and explain any
errors accessibly, but **they don't send anything yet**: GitHub Pages has no server. After the
checks pass, the page says the message was not sent and gives the phone number. To make them send,
connect a form service later.

## WCAG 2.1 AA: what's implemented and where

| Criterion | Implementation |
|---|---|
| 1.1.1 Non-text content | Every photo has descriptive alt text; decorative SVGs use `aria-hidden`; the header seal uses `alt=""` because the township name is next to it |
| 1.3.1 Info & relationships | Semantic landmarks (`header`/`nav`/`main`/`footer`), one `h1` per page, ordered headings, `<table>` with `caption`/`th scope`, `<dl>`, `<fieldset>`/`<legend>`, photo timeline as an ordered list |
| 1.3.2 Meaningful sequence | Source order matches visual order; two-column layouts stack in the same order on phones |
| 1.3.5 Identify input purpose | `autocomplete="name/email/tel"` |
| 1.4.1 Use of color | Links underlined; required fields and errors stated in text; current nav item shown with a bar |
| 1.4.3 / 1.4.11 Contrast | Every text pair ≥ 4.5:1 (most ≥ 7:1); input borders and focus rings ≥ 3:1 |
| 1.4.4 / 1.4.10 Resize & Reflow | rem units, fluid grids; no horizontal scrolling at 320px (tested) |
| 1.4.12 Text spacing | No fixed heights on text containers |
| 2.1.1 Keyboard | All controls are native elements; Escape closes the mobile menu |
| 2.2.2 Pause, stop, hide | Home slideshow has a visible Pause button and doesn't auto-play when the device asks for reduced motion |
| 2.4.1 Bypass blocks | "Skip to main content" link (first Tab stop) |
| 2.4.2 Page titled | Unique `<title>` on every page |
| 2.4.3 Focus order | Focus moves to the error summary after a failed submit and to the "not sent" message after a valid one; slideshow buttons keep focus |
| 2.4.4 Link purpose | Descriptive link text; external links announced "(external website)" |
| 2.4.7 Focus visible | 3px high-contrast outline on every focusable element |
| 2.5.5 Target size (AAA, best practice) | Buttons and inputs are at least 44px tall |
| 3.1.1 Language | `<html lang="en">` |
| 3.3.1–3.3.3 Errors | Inline errors linked with `aria-describedby`, `aria-invalid`, an error summary with links to fields, specific fix instructions |
| 4.1.2 Name, role, value | Native controls; menu button uses `aria-expanded`/`aria-controls`; `aria-current="page"`; slideshows follow the WAI-ARIA carousel pattern |
| 4.1.3 Status messages | Park slideshow announces "Photo X of Y" and the photo's description; form messages use `role="status"` and receive focus |
| Preferences | `prefers-reduced-motion`, Windows High Contrast (`forced-colors`), print styles |
| Home banner | Text on a solid panel (contrast never depends on the photo); no fixed height, so zoomed or respaced text isn't clipped; stacks below the photo on narrow screens |
| Without JavaScript | Menu links stay visible, the first photo of each slideshow shows, and meeting dates read "Second Monday of each month" |
| ADA Title II | Accessibility statement + barrier-report form at `/accessibility/` |

## Manual testing checklist (automated tools catch only ~30–40% of issues)
- [ ] Keyboard only: Tab through every page; check focus is visible and the order is logical
- [ ] Screen reader: NVDA + Firefox/Chrome (Windows), VoiceOver + Safari (Mac/iPhone)
- [ ] Zoom the browser to 200% and 400%
- [ ] Windows High Contrast mode
- [ ] Device set to reduce motion: the home slideshow should not auto-play
- [ ] Lighthouse accessibility score / WAVE extension

## Open content questions for the township
1. The park contact differs between pages on the current site: homepage says (231) 861-1060 /
   claybankstownshippark@gmail.com, park page says Jesse Cisneros, (231) 861-8885 /
   park@claybankstownship.org. This site uses the park-page details.
2. The current site's burn-permit section refers to the Village of Rothbury and Grant
   Township (apparently copied from another township). This site keeps only the statewide DNR info.
3. Documents (budget, cemetery .docx) still link to the old site, and meeting minutes link to
   Google Drive files (many are .docx). All should be
   converted to accessible HTML or tagged PDFs.
4. **Photos** come from the current township website and township photo collection (resized to
   WebP, metadata stripped). Confirm the township is happy for them to be reused, and check the
   timeline captions in `_data/images.yml`, especially that the old hall was removed by a
   *controlled burn*.
5. The Cemeteries page shows a group photo of identifiable residents, including children.
   Confirm the people pictured agree to it being on the public website.
6. The contact forms don't send anything yet (see above): choose how messages should reach the
   township.

## Images and accessibility
- Every photo has descriptive `alt` text (WCAG 1.1.1), kept in `_data/images.yml`.
- `width`/`height` attributes prevent layout shift; `srcset` serves smaller files to phones;
  below-the-fold images lazy-load.
- To add a photo: run `./scripts/process-images.sh`, add the printed entry with `alt` text to
  `_data/images.yml`, and show it in a page with
  `{% include picture.html img=site.data.images.your_photo %}`.
