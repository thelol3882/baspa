# baspa

*Баспа* is Kazakh for print, and for a printing house.

Branded, print-ready PDFs from React. Every component reads only design
tokens, and each brand or context (a client, a university, a personal brand)
is one saved **preset**, so documents stop looking default. Comes with a
Claude skill that picks the preset, writes the document and checks the PDF.

```bash
npm install
npx playwright install chromium --only-shell   # or use your Chrome: PDF_CHANNEL=chrome
npm run render -- --doc report-sample --png    # → out/report-sample.pdf
```

## How it works

React renders the document as HTML, Vite bundles it with its fonts, and
headless Chromium prints it with `page.pdf()`. Pagination is plain CSS paged
media, which Chromium supports natively:

- `@page` sets size and margins from the preset; headers, footers and
  `counter(page)` / `counter(pages)` live in page-margin boxes (Chrome 131+).
- Named pages: the cover is full-bleed with no footer, `<Landscape>` turns
  pages sideways for wide tables.
- Tables repeat their header row on every page; rows, callouts, stat cards,
  totals and signatures never split; headings never sit alone at a page bottom.
- Fonts are bundled from npm (`@fontsource`), so the output is identical on
  every machine, Cyrillic and Kazakh included. The render step reports any
  character that fell back to a system font.

No Paged.js: Chromium now covers everything these documents need, and skipping
the polyfill keeps renders fast and predictable.

## Layout

```
presets/<id>/          shared presets: tokens.ts (colors, fonts, type scale, radius, page), fonts, logo
presets-local/<id>/    your client presets, gitignored
src/tokens/            token types, tokens → CSS variables, preset context
src/print/             base print CSS, @page rules (margins, header, footer, page numbers)
src/primitives/        Heading, Text, Table, Callout, Badge, KeyValue, List, Columns, PageBreak, Landscape, Figure
src/blocks/            Cover, DocHeader, Section, StatGrid, Totals, SignatureBlock
src/documents/<slug>/  one folder per document: index.tsx (meta) + Body.tsx (content)
scripts/               render, html, list, new:preset, new:doc
skill/SKILL.md         the Claude skill that drives this kit
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Live preview at `localhost:5173/?doc=<slug>` (Chrome's print preview shows real pages) |
| `npm run render -- --doc <slug> [--out file.pdf] [--png]` | Build and print to PDF; warns on missing fonts and system-font fallback |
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
