---
name: branded-pdf
description: Make a branded, print-ready PDF (report, invoice, letter, statement, university document) with the baspa kit, a token-driven React boilerplate, instead of a default-looking PDF. Use whenever the user asks to generate, make, export or redo a PDF for a client, one of their projects, university work or anyone else, or says a PDF looks too default.
---

# Branded PDF with baspa

PDFs are React documents rendered by headless Chromium. Every component reads
only design tokens, and each brand or context has one saved **preset**, so the
look is decided once and reused.

Boilerplate repo: https://github.com/thelol3882/baspa (called *the kit* below).

## 1. Get the kit

```bash
KIT=~/baspa
if [ -d "$KIT/.git" ]; then git -C "$KIT" pull --ff-only; else git clone https://github.com/thelol3882/baspa "$KIT"; fi
cd "$KIT" && npm install && npm run list
```

`npm run list` prints the saved presets and documents. Presets marked `(local)` live in
`presets-local/`, which git ignores: client brands and logos stay on this machine.

## 2. Pick or create the preset

Match the request to a preset: the project the session is in, or the brand or
context the user names (a client's name, a university, a personal brand).

**If a preset exists**, use it and ask no design questions. Say in one line which
preset you're using, so the user can switch it.

**If none fits, build one.** First collect what you can without asking:

- In the project's repo, look for its theme: Tailwind config or `@theme` block,
  Mantine `createTheme`, CSS custom properties, `next/font` imports, the logo in
  `public/`. Take colors, fonts, radius and logo from there.
- Then ask the user only for what's still missing, in one message, with your
  suggestion for each so they can answer "ok":
  1. Brand name and tagline as they should appear on covers
  2. Logo file (or none)
  3. Main color, and an accent color
  4. Fonts (heading and body)
  5. Feel: formal (radius 0, quiet cover), balanced, or expressive (bold cover, rounder cards)
  6. Page size (A4 by default) and document language (ru, kk, en)

Create it:

```bash
npm run new:preset -- <id>             # client or private brand → presets-local/<id> (not committed)
npm run new:preset -- <id> --shared    # generic preset worth sharing → presets/<id>
```

Edit the new preset's `tokens.ts` (typed; `npm run check` catches mistakes) and put
the logo next to it, imported in `index.ts`. In `index.ts`, set `defaults` for
what this project always does the same way: `citeStyle` (apa or ieee),
`numberLocale` and `currency` (Totals and PricingOptions take plain numbers and
format them), `dateStyle` for ISO dates, `stamp` for signature blocks, and
`chartColors`. A prop in a document still overrides them, so don't repeat them
in documents. For fonts, install the static
`@fontsource/<font>` package and import one CSS file per weight in `index.ts`
(`@fontsource/onest/400.css`, `500`, `600`, `700`); the token's family is the
plain name (`'Onest'`). Never use the `@fontsource-variable/*` packages:
Chromium embeds variable fonts as Type 3 glyph drawings, so the PDF text can't
be selected or copied in many viewers. `headingWeight` must be a weight you
imported. Never rely on system or Google-hosted fonts: the PDF must render the
same everywhere.

**Cyrillic check.** Many brand fonts (Outfit, Plus Jakarta Sans, most display
fonts) have no Russian or Kazakh letters. For ru/kk documents, put a covering
font after the brand font in the stack. Inter and Onest cover Russian, Kazakh
(Ә Ғ Қ Ң Ө Ұ Ү Һ І) and ₸. The render step reports any fallback.

## 3. Write the document

```bash
npm run new:doc -- <slug> --preset <id> --lang ru --title "Отчёт за декабрь"
```

This creates `src/documents/<slug>/index.tsx` (title, preset, header and footer
text) and `Body.tsx`. Write the content in `Body.tsx` with the components below;
split data into `data.ts` when there are tables. Real documents are gitignored,
so client data never reaches the repo; only `*-sample` documents are committed.

| Need | Use |
|---|---|
| Multi-page report, first page | `Cover` (full-bleed, no footer) |
| Letter, invoice, one-pager | `DocHeader` |
| Titled part | `Section` (`newPage` to start on a new page) |
| Key numbers | `StatGrid` |
| Data rows | `Table` (header repeats on each page, rows never split; `summary` for totals rows, `rowHeader` when the first column names the row, `dense`, `numbered`) |
| Money summary | `Totals` (pass numbers; the preset formats them as money) |
| Label/value details | `KeyValue` |
| Summary at the top | `KeyPoints` (numbered points: bold line, detail under it) |
| Statuses or process steps | `Flow` (steps joined by arrows, `branches` for side exits) |
| Two things side by side | `Compare` (in scope / out of scope, option A / option B) |
| Links and references | `Sources` (full address printed and clickable, long ones wrap) |
| Note or warning | `Callout` with `tone` |
| Status | `Badge` |
| Check, cross, dot, arrow marks | `Icon` (drawn as SVG; brand fonts rarely have ✓ ✕ ■ →) |
| Signatures | `SignatureBlock` (empty lines to sign by hand; `stamp: true` on a signer, or `defaults.stamp` in the preset, adds a stamp place labelled in the document's language; `stamp: false` leaves one signer out; never paste in a signature image) |
| Layout | `Columns`, `KeepTogether`, `PageBreak`, `Landscape`, `Divider`, `Spacer` |
| Text | `Text` (`lead`, `small`, `muted`), `Mark`, `Code`, `List` (`ordered`, `check` for checklists), `Heading`, `Figure` |
| Contents | `Toc` (real page numbers; subsections included, `depth={1}` for top level only) |
| Numbered figures, tables, listings | Give `Figure`, `Table` or `CodeBlock` an `id`; point to it with `<Ref to="id" />` (`page` adds "p. N") |
| Footnotes | `<Note>…</Note>` right after the word; notes print at the end of the section |
| Citations | Wrap the body in `References` (`items` as CSL-JSON, `style` `apa` or `ieee`), cite with `<Cite id="…" />`, end with `<Bibliography />` |
| Math | `Tex` inline, `Equation` (with `id` for a number) for display |
| Charts | `BarChart` (grouped, stacked, horizontal), `LineChart`, `DonutChart` |
| Schedule | `Timeline` (Gantt: groups, progress, milestones, today line) |
| Architecture or flow diagram | `Diagram` with a JSON spec of nodes, edges and groups |
| Code | `CodeBlock` (highlighted, line numbers, `highlightLines`) |
| Priced options | `PricingOptions` (one `recommended`) |
| Risks | `RiskTable` (register) and `RiskMatrix` (3×3 heat map) |
| Version and history | `VersionBox`, `ChangeLog` |
| Terms, roles | `Glossary`, `Raci` |
| Link for print readers | `QrCode` |
| CV | `CvHeader`, `CvSection`, `CvEntry`, `CvSkills`; set `pageNumber: false` and keep contacts in the body |

Rules:

- Write in the document's language and only facts the user gave or that come from
  the source data. Never invent numbers, names or dates.
- Style only through tokens. If a document needs something new, add a
  component under `src/primitives` (small, generic) or `src/blocks` (larger
  pieces), with a CSS module that uses only the `--c-*`, `--f-*`, `--fs-*`,
  `--space-*` and `--radius` variables, and export it from the folder's
  `index.ts`.
- Use the page structure instead of fighting it: let long tables flow, wrap
  things that must stay together in `KeepTogether`, and use `PageBreak` sparingly.
- Cite only sources you can name exactly, with their real authors, year and
  DOI or address. Prefer a reference from the user or the source data.
- Never set the mono font bold or italic: only its regular weight is bundled,
  and Chromium embeds a faked bold as Type 3. Use `Icon` for arrows and
  marks, not typed symbols.
- A CV stays one column with standard section names (Summary, Experience,
  Projects, Education, Skills), contact details in the body, and no skill bars,
  photos or icons, so applicant tracking systems read it.

## 4. Render and check

```bash
npm run check                                # types
npm run render -- --doc <slug> --png         # → out/<slug>.pdf (+ page PNGs if poppler is installed)
```

The script tries browsers in order and uses the first that starts:
`CHROME_PATH`, `PDF_CHANNEL`, Playwright's Chromium, an installed Chrome, then
Chromium from npm (`@sparticuz/chromium`, only if installed). Chrome/Chromium
131+ is needed for the page-margin header and footer.

Exit code 2 means no browser started. Work down this chain, and stop at the
first step that gives a PDF:

1. `npx playwright install chromium --only-shell`, then render again.
2. `PDF_CHANNEL=chrome npm run render -- --doc <slug>` if Chrome is installed.
3. `npm install --no-save @sparticuz/chromium`, then render again. This gets
   Chromium from the npm registry, which works in sandboxes that block
   Playwright's download host but allow npm.
4. Only if all of these fail: `npm run html -- --doc <slug>` makes one
   self-contained HTML file to print from Chrome (Save as PDF, background
   graphics on). Hand it over as HTML and say in one line why: which steps
   failed and with what error. Never present HTML as if it were the PDF.

Exit code 1 after "The PDF failed its checks" means the file is written but
broken in a way the eye can't see. The script checks that:

- text can be extracted and the page's words, Cyrillic included, copy out
  correctly (needs poppler's `pdftotext`; it says when it skipped this);
- every link on the page became a clickable link in the PDF;
- no font is embedded as Type 3 (variable fonts, emoji, symbols borrowed from
  system fonts).

Fix the cause and render again; never hand over a PDF that failed its checks.
Symbols like ✓ ✕ ■ → are missing from most brand fonts: use the `Icon`
primitive instead of typing them. Don't use CSS `filter`, `backdrop-filter`,
`mix-blend-mode`, blurred `text-shadow` or text drawn in canvas or as SVG
paths: Chromium rasterizes those regions and the text in them stops being text.

Then **look at the PDF** (read it, or the PNGs) before handing it over:

- The render log has no warnings (missing fonts, system font fallback, failed images).
- No heading sits alone at a page bottom; no near-empty or blank pages.
- Long tables repeat their header; totals and signatures aren't split.
- Footer and page numbers show on every page but the cover.
- The contents' page numbers match the pages (the log says how many headings it placed).
- Text isn't clipped, and numbers line up right-aligned.

Fix and re-render until all pass.

## 5. Hand it over

Copy `out/<slug>.pdf` to where the user wants it, with a clear file name
(e.g. `Acme_Report_2026-12.pdf`), and say what's in it in one or two lines.

## 6. Keep the kit improving

New components and generic presets belong in the kit: commit them in the
repo's existing commit style (`scope: what changed`, lowercase, no trailers)
and ask before pushing. Client presets stay in `presets-local/`; to keep a
copy, save it in that client's own repository. Never commit real documents or
client data.
