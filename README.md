<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.svg">
  <img src="docs/images/banner-light.svg" width="100%" alt="baspa (баспа, bahs-PAH): Kazakh for print, and a printing house">
</picture>

# baspa

*Баспа* is Kazakh for print, and for a printing house.

baspa makes branded, print-ready PDFs from React. Every component reads only
design tokens, and each brand or context (a client, a university, a personal
brand) is one saved **preset**, so documents stop looking default. It comes
with a Claude skill that picks the preset, writes the document and checks the
PDF.

![How baspa works: tokens become CSS variables, React renders the document, Chromium prints it](docs/images/flow.svg)

```bash
npm install
npx playwright install chromium --only-shell   # or PDF_CHANNEL=chrome, or npm install --no-save @sparticuz/chromium
npm run render -- --doc report-sample --png    # → out/report-sample.pdf
```

## What a document looks like

![Three pages of the report sample: a full-bleed cover, a page of blocks and a long table](docs/images/pages.svg)

The cover is its own page type without margins or footer. Long tables repeat
their header row on every page, and rows, callouts, stat cards, totals and
signatures never split between pages. Page numbers and the footer come from
the preset.

## One document, two presets

![The same page printed with the default preset and the demo-academy preset; only tokens.ts differs](docs/images/presets.svg)

A preset is one `tokens.ts` file with colors, fonts, type scale, radius and
page size, plus an optional logo. Components never hard-code a color or a
font, so switching the preset restyles the whole document.

## Components

![The kit's components drawn with the default preset](docs/images/components.svg)

Primitives (`Table`, `Callout`, `Badge`, `KeyValue`, `List`, `Code`, `Columns`,
`PageBreak`, `Landscape`, `Figure`, `Icon`) and bigger blocks (`Cover`, `DocHeader`,
`Section`, `StatGrid`, `Totals`, `SignatureBlock`, `KeyPoints`, `Flow`,
`Compare`, `Sources`) are enough for reports, estimates, plans, invoices,
letters and course papers.

The pictures above are drawn from the components and the sample's data, not
screenshots of a print.

## How it works

React renders the document as HTML, Vite bundles it with its fonts, and
headless Chromium prints it with `page.pdf()`. Pagination is plain CSS paged
media, which Chromium supports natively:

- `@page` sets size and margins from the preset; headers, footers and
  `counter(page)` / `counter(pages)` live in page-margin boxes (Chrome 131+).
- Named pages: the cover is full-bleed with no footer, `<Landscape>` turns
  pages sideways for wide tables.
- Headings never sit alone at the bottom of a page, and `thead` repeats
  natively.
- Fonts are bundled from npm (`@fontsource`, static files, not variable
  ones), so the output is identical on every machine, Cyrillic and Kazakh
  included. The render step reports any character that fell back to a system
  font.
- After printing, the render step checks the PDF itself: the text can be
  extracted and copied, every link is clickable, and no font is embedded as
  Type 3 glyph drawings. It exits with an error when a check fails.

No Paged.js: Chromium now covers everything these documents need, and skipping
the polyfill keeps renders fast and predictable.

## Layout

```
presets/<id>/          shared presets: tokens.ts (colors, fonts, type scale, radius, page), fonts, logo
presets-local/<id>/    your client presets, gitignored
src/tokens/            token types, tokens → CSS variables, preset context
src/print/             base print CSS, @page rules (margins, header, footer, page numbers)
src/primitives/        Heading, Text, Table, Callout, Badge, KeyValue, List, Columns, PageBreak, Landscape, Figure, Icon
src/blocks/            Cover, DocHeader, Section, StatGrid, Totals, SignatureBlock, KeyPoints, Flow, Compare, Sources
src/documents/<slug>/  one folder per document: index.tsx (meta) + Body.tsx (content)
scripts/               render, html, list, new:preset, new:doc
skill/SKILL.md         the Claude skill that drives this kit
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Live preview at `localhost:5173/?doc=<slug>` (Chrome's print preview shows real pages) |
| `npm run render -- --doc <slug> [--out file.pdf] [--png]` | Build and print to PDF; warns on missing fonts and system-font fallback, fails if text or links didn't survive |
| `npm run html -- --doc <slug>` | One self-contained HTML file to print from any Chrome |
| `npm run new:preset -- <id> [--shared]` | New preset from `default`, in `presets-local/` unless `--shared` |
| `npm run new:doc -- <slug> --preset <id> --lang ru --title "…"` | New document skeleton |
| `npm run list` | Presets and documents |
| `npm run check` | Type check |

Real documents and local presets are gitignored (only `*-sample` documents
are committed), so client data stays on your machine.

## Using the skill

Copy `skill/SKILL.md` into your Claude skills (for Claude Code:
`~/.claude/skills/branded-pdf/SKILL.md`). Ask for a PDF and Claude clones
this repo, reuses or creates a preset, writes the document and checks the
rendered pages before handing it over.

## License

MIT. Fonts come from npm under their own licenses (SIL Open Font License).
