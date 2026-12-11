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

A preset can also set **block defaults** for the few things that differ from
project to project, so documents don't repeat them:

```ts
export default definePreset({
  tokens,
  logo,
  defaults: {
    citeStyle: 'ieee',                                  // References
    numberLocale: 'ru-RU',                              // charts, prices, totals: 1 450 000
    currency: { symbol: '₸', position: 'after' },       // numbers given to Totals and PricingOptions
    dateStyle: 'numeric',                               // ISO dates in VersionBox, ChangeLog: 11.12.2026
    stamp: true,                                        // stamp place under every signer
    chartColors: ['var(--c-primary)', 'var(--c-accent)'],
  },
});
```

A prop passed in the document wins, then the preset's default, then the
kit's. Layout stays in each document's props. Words the kit prints by itself
(Date, М.П., Contents, Figure, Recommended and the rest) follow the document's
language: English, Russian or Kazakh, from `src/refs/labels.ts`.

## Components

![The kit's components drawn with the default preset](docs/images/components.svg)

Primitives (`Table`, `Callout`, `Badge`, `KeyValue`, `List`, `Code`, `Columns`,
`PageBreak`, `Landscape`, `Figure`, `Icon`) and bigger blocks (`Cover`, `DocHeader`,
`Section`, `StatGrid`, `Totals`, `SignatureBlock`, `KeyPoints`, `Flow`,
`Compare`, `Sources`) are enough for reports, estimates, plans, invoices,
letters and course papers.

Longer documents get more:

| Block | What it gives you |
|---|---|
| `Toc` | Contents with real page numbers and dotted leaders |
| `Figure`, `Table`, `CodeBlock` with `id`, `Ref` | Numbered captions (Figure 1, Table 1, Listing 1) and cross-references, optionally with the page |
| `Note` | Footnotes, collected at the end of their section |
| `References`, `Cite`, `Bibliography` | Citations from CSL-JSON in APA or IEEE, bibliography with live DOI links |
| `Tex`, `Equation` | KaTeX math, inline or numbered display equations |
| `BarChart`, `LineChart`, `DonutChart` | SVG charts with selectable labels, colours from tokens |
| `Timeline` | Gantt plan with groups, progress, milestones and a today line |
| `Diagram` | Boxes-and-arrows diagrams from JSON, laid out by ELK |
| `CodeBlock` | Highlighted code with line numbers and marked lines |
| `PricingOptions` | Two to four priced options side by side, one recommended |
| `RiskTable`, `RiskMatrix` | Risk register with likelihood × impact, and the 3×3 heat map |
| `VersionBox`, `ChangeLog` | Document control: version, status, approver, history |
| `Glossary`, `Raci` | Terms, and who is responsible, accountable, consulted, informed |
| `QrCode` | Vector QR code, clickable in the PDF |
| `CvHeader`, `CvSection`, `CvEntry`, `CvSkills` | A one-column CV that applicant tracking systems read correctly |

`SignatureBlock` leaves empty lines to sign by hand and an optional stamp
place (М.П. in Russian, М.О. in Kazakh, or your own label), as contracts and
acts in Kazakhstan have, turned on per signer or for the whole preset.

`blocks-sample` uses nearly all of them in a technical proposal, `cv-sample`
is a CV, and `academic-sample` cites in APA.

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

- Chromium has no `target-counter()`, so contents and page references come
  from a first print: the render step reads where each heading landed in that
  PDF (with pdf.js), passes the page numbers back to the page and prints again
  until they stop changing.
- Chromium has no `float: footnote` either, so footnotes collect at the end of
  their section instead of the page foot.
- Highlighting, diagram layout and citations run before the print starts; the
  page waits for them, so nothing is half-drawn.

No Paged.js: Chromium now covers everything else these documents need, and
skipping the polyfill keeps renders fast and predictable.

### Libraries

| Library | Used for | License |
|---|---|---|
| [citation.js](https://citation.js.org) with the [CSL](https://citationstyles.org) APA style | Citations and bibliography | MIT |
| IEEE style from [citation-style-language/styles](https://github.com/citation-style-language/styles) | IEEE references, bundled | CC BY-SA 3.0 |
| [KaTeX](https://katex.org) | Math | MIT |
| [Shiki](https://shiki.style) | Code highlighting | MIT |
| [elkjs](https://github.com/kieler/elkjs) | Diagram layout | EPL-2.0 |
| [uqr](https://github.com/unjs/uqr) | QR codes | MIT |
| [d3-scale](https://github.com/d3/d3-scale), [d3-shape](https://github.com/d3/d3-shape) | Chart scales and lines | ISC |
| [pdf.js](https://mozilla.github.io/pdf.js/) | Reading page numbers from the first print (render step only) | Apache-2.0 |

## Layout

```
presets/<id>/          shared presets: tokens.ts (colors, fonts, type scale, radius, page), fonts, logo
presets-local/<id>/    your client presets, gitignored
src/tokens/            token types, tokens → CSS variables, preset context
src/print/             base print CSS, @page rules (margins, header, footer, page numbers)
src/refs/              numbering, cross-references and page numbers (DocRefsProvider, Caption, Ref)
src/primitives/        Heading, Text, Table, Callout, Badge, KeyValue, List, Columns, PageBreak, Landscape, Figure, Icon, Tex, Equation, QrCode
src/blocks/            Cover, DocHeader, Section, StatGrid, Totals, SignatureBlock, KeyPoints, Flow, Compare, Sources,
                       Toc, Timeline, charts, Diagram, CodeBlock, Note, References, PricingOptions, Risks, DocControl,
                       Glossary, Raci, Cv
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

MIT. Fonts come from npm under their own licenses (SIL Open Font License), and
the libraries above under theirs.
