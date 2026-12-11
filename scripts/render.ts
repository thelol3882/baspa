/**
 * Renders a document to PDF with headless Chromium.
 *
 *   npm run render -- --doc report-sample            → out/report-sample.pdf
 *   npm run render -- --doc x --out ~/Desktop/x.pdf --png
 *
 * Browser, first one that starts wins:
 *   1. CHROME_PATH=/path/to/chrome (only this one when set)
 *   2. PDF_CHANNEL=chrome or msedge (only this one when set)
 *   3. Playwright's Chromium (npx playwright install chromium --only-shell)
 *   4. An installed Google Chrome
 *   5. Chromium from npm (npm install --no-save @sparticuz/chromium), for
 *      machines where Playwright's download host is blocked but npm isn't
 * Needs Chrome/Chromium 131+ for page-margin headers and footers.
 *
 * Documents with a table of contents print twice: the first print shows on
 * which page each heading landed (read from the PDF's link destinations), the
 * page numbers go back into the page, and the second print is the real one.
 *
 * Exit codes: 0 ok, 1 the PDF failed a check or the render broke,
 * 2 no browser could start (fall back to `npm run html`).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, statSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { build, preview } from 'vite';
import { chromium, type Browser, type Page } from 'playwright';
import { outDir, parseArgs, requireDoc, root } from './lib';

const args = parseArgs();
const doc = requireDoc(args);
const out = path.resolve(typeof args.out === 'string' ? args.out : path.join(outDir, `${doc}.pdf`));
mkdirSync(path.dirname(out), { recursive: true });

/** Chromium packed into an npm package. Optional: only used when installed. */
async function npmChromium(): Promise<Browser> {
  const name = '@sparticuz/chromium';
  let mod: { default: { executablePath(): Promise<string>; args: string[] } };
  try {
    mod = await import(name);
  } catch {
    throw new Error(`not installed (npm install --no-save ${name})`);
  }
  const executablePath = await mod.default.executablePath();
  return chromium.launch({ executablePath, args: mod.default.args });
}

async function launch(): Promise<{ browser: Browser; via: string }> {
  const executablePath = process.env.CHROME_PATH;
  const channel = process.env.PDF_CHANNEL;
  const attempts: Array<[string, () => Promise<Browser>]> = executablePath
    ? [['CHROME_PATH', () => chromium.launch({ executablePath })]]
    : channel
      ? [[`channel ${channel}`, () => chromium.launch({ channel })]]
      : [
          ['Playwright Chromium', () => chromium.launch()],
          ['installed Chrome', () => chromium.launch({ channel: 'chrome' })],
          ['Chromium from npm', npmChromium],
        ];
  const errors: string[] = [];
  for (const [name, fn] of attempts) {
    try {
      return { browser: await fn(), via: name };
    } catch (e) {
      errors.push(`${name}: ${String(e).split('\n')[0]}`);
    }
  }
  console.error(
    [
      'Could not start a browser to print the PDF.',
      ...errors.map((e) => `  - ${e}`),
      'Fix one of these:',
      '  npx playwright install chromium --only-shell',
      '  PDF_CHANNEL=chrome npm run render -- --doc ' + doc + '   (uses your installed Chrome)',
      '  CHROME_PATH=/path/to/chrome npm run render -- --doc ' + doc,
      '  npm install --no-save @sparticuz/chromium   (Chromium from the npm registry)',
      'Or run `npm run html -- --doc ' + doc + '` and print the HTML from Chrome (Save as PDF, margins Default, background graphics on).',
    ].join('\n'),
  );
  process.exit(2);
}

if (!args['no-build']) {
  await build({ root, logLevel: 'warn' });
}
const server = await preview({ root, logLevel: 'warn', preview: { port: 4719, strictPort: false, open: false } });
const base = server.resolvedUrls?.local[0];
if (!base) throw new Error('vite preview did not report a URL');

const { browser, via } = await launch();
console.log(`Browser: ${via}, Chromium ${browser.version()}`);
const major = Number(browser.version().split('.')[0]);
if (major < 131) {
  console.warn(`Warning: Chromium ${browser.version()} is older than 131, so page-margin headers and footers won't print.`);
}

let failedChecks: string[] = [];
try {
  const page = await browser.newPage();
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
  page.on('requestfailed', (r) => problems.push(`failed to load: ${r.url()}`));

  await page.emulateMedia({ media: 'print' });
  await page.goto(`${base}?doc=${encodeURIComponent(doc)}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__PDF_READY__ || (window as unknown as { __PDF_ERROR__?: string }).__PDF_ERROR__, null, {
    timeout: 30_000,
  });
  const error = await page.evaluate(() => (window as unknown as { __PDF_ERROR__?: string }).__PDF_ERROR__);
  if (error) throw new Error(error);

  // Fonts that silently fell back are the most common "looks default" bug.
  const missingFonts = await page.evaluate(() =>
    Array.from(document.fonts)
      .filter((f) => f.status === 'error')
      .map((f) => f.family),
  );
  if (missingFonts.length) problems.push(`fonts failed to load: ${[...new Set(missingFonts)].join(', ')}`);

  // Which fonts actually drew the text. A system font here means a bundled
  // font lacks some glyphs (e.g. Kazakh Ә Қ Ң) and Chrome fell back silently.
  const fallbacks = await systemFontFallbacks(page);
  for (const [family, glyphs] of fallbacks) {
    problems.push(`system font "${family}" drew ${glyphs} glyphs: a preset font is missing characters`);
  }

  // What the PDF must keep: every link and the words on the page.
  const expected = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href]')).filter((a) => a.getClientRects().length > 0).length;
    const words = (document.body.innerText.match(/[\p{L}\p{N}]{4,}/gu) ?? []).filter((w) => /\p{L}/u.test(w));
    return { links, words: [...new Set(words)] };
  });

  const pdfOptions = {
    preferCSSPageSize: true, // page size and margins come from @page in the preset
    printBackground: true,
    displayHeaderFooter: false, // headers/footers come from @page margin boxes instead
    tagged: true, // accessible, selectable structure
    outline: true, // PDF bookmarks from headings
  } as const;

  // Chromium can't print target-counter(), so page numbers in the table of
  // contents come from a first print. Repeat until the numbers stop moving.
  const needsPages = await page.evaluate(() => !!document.querySelector('[data-needs-pages]'));
  if (needsPages) {
    let prev = '';
    for (let pass = 1; pass <= 4; pass++) {
      const pages = await headingPages(await page.pdf(pdfOptions));
      const json = JSON.stringify(pages);
      if (json === prev) break;
      prev = json;
      await page.evaluate(async (p) => {
        window.__BASPA_PAGES__ = p;
        window.dispatchEvent(new Event('baspa:pages'));
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }, pages);
      if (pass === 4) problems.push('table of contents page numbers did not settle after 4 prints');
    }
    console.log(`Page numbers: ${Object.keys(JSON.parse(prev || '{}')).length} headings placed`);
  }

  await page.pdf({ ...pdfOptions, path: out });

  const bytes = readFileSync(out);
  const pages = (bytes.toString('latin1').match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
  console.log(`Wrote ${path.relative(process.cwd(), out)} (${pages} pages, ${Math.round(statSync(out).size / 1024)} KB)`);
  if (problems.length) console.warn('Check these:\n' + problems.map((p) => `  - ${p}`).join('\n'));

  failedChecks = checkPdf(bytes, expected);
  if (failedChecks.length) {
    console.error('The PDF failed its checks (it was still written):\n' + failedChecks.map((p) => `  - ${p}`).join('\n'));
  }

  if (args.png) {
    const hasPoppler = spawnSync('pdftoppm', ['-v']).status === 0;
    if (hasPoppler) {
      const dir = out.replace(/\.pdf$/, '');
      mkdirSync(dir, { recursive: true });
      execFileSync('pdftoppm', ['-png', '-r', '70', out, path.join(dir, 'page')]);
      console.log(`Page previews in ${path.relative(process.cwd(), dir)}/`);
    } else {
      console.log('Skipped page previews: install poppler (pdftoppm) for --png.');
    }
  }
} finally {
  await browser.close();
  await server.close();
}
if (failedChecks.length) process.exitCode = 1;

/**
 * Page of every internal link target in a printed PDF. Chromium writes each
 * `<a href="#id">` target as a named destination; pdf.js resolves its page.
 */
async function headingPages(pdf: Uint8Array): Promise<Record<string, number>> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = pdfjs.getDocument({ data: new Uint8Array(pdf), verbosity: 0 });
  const doc = await task.promise;
  const dests = await doc.getDestinations();
  const pages: Record<string, number> = {};
  const entries: Iterable<[string, unknown[] | null]> = dests instanceof Map ? dests.entries() : Object.entries(dests as object);
  for (const [name, dest] of entries) {
    const ref = dest?.[0];
    if (!ref || typeof ref !== 'object') continue;
    pages[name] = (await doc.getPageIndex(ref as { num: number; gen: number })) + 1;
  }
  await task.destroy();
  return pages;
}

/**
 * A PDF that looks right can still be a picture: no text to select or copy,
 * links that don't click. Check the file itself, not the page.
 */
function checkPdf(bytes: Buffer, expected: { links: number; words: string[] }): string[] {
  const failed: string[] = [];
  const raw = bytes.toString('latin1');

  // Chromium embeds variable fonts (and color emoji) as Type 3 glyph
  // drawings. Many viewers can't select or copy that text.
  const type3 = (raw.match(/\/Subtype\s*\/Type3/g) ?? []).length;
  if (type3) {
    failed.push(
      `${type3} fonts are embedded as Type 3 (glyph drawings, not real text): use static @fontsource/<font> packages, not @fontsource-variable, and avoid emoji`,
    );
  }

  const annots = (raw.match(/\/Subtype\s*\/Link/g) ?? []).length;
  if (annots < expected.links) {
    failed.push(`only ${annots} clickable link areas for ${expected.links} links on the page`);
  }

  // The text layer: extract it and look for the page's own words.
  const extracted = spawnSync('pdftotext', ['-enc', 'UTF-8', out, '-'], { encoding: 'utf8' });
  if (extracted.error || extracted.status !== 0) {
    console.warn('Skipped the text check: install poppler (pdftotext) to verify that text can be copied.');
  } else {
    const text = extracted.stdout.normalize('NFC');
    const words = expected.words.map((w) => w.normalize('NFC'));
    if (!text.trim()) {
      failed.push('no text can be extracted: the PDF is pictures only');
    } else if (words.length) {
      const missing = words.filter((w) => !text.includes(w));
      const share = 1 - missing.length / words.length;
      if (share < 0.9) {
        failed.push(
          `only ${Math.round(share * 100)}% of the page's words copy out of the PDF correctly (e.g. ${missing.slice(0, 5).join(', ')})`,
        );
      }
      const cyrillic = words.filter((w) => /\p{Script=Cyrillic}/u.test(w));
      const cyrMissing = cyrillic.filter((w) => !text.includes(w));
      if (cyrillic.length && cyrMissing.length / cyrillic.length > 0.1) {
        failed.push(`Cyrillic text doesn't copy correctly (e.g. ${cyrMissing.slice(0, 5).join(', ')})`);
      }
    }
  }
  if (!failed.length) {
    console.log(`Checked: real text layer, ${annots} link areas for ${expected.links} links, no Type 3 fonts.`);
  }
  return failed;
}

async function systemFontFallbacks(page: Page): Promise<Map<string, number>> {
  const result = new Map<string, number>();
  if (!page.context().browser()?.browserType().name().includes('chromium')) return result;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root: docRoot } = await cdp.send('DOM.getDocument', { depth: -1 });
  const ids: number[] = [];
  const walk = (n: { nodeId: number; nodeType: number; children?: unknown[] }) => {
    if (n.nodeType === 1) ids.push(n.nodeId);
    for (const c of (n.children ?? []) as (typeof n)[]) walk(c);
  };
  walk(docRoot as never);
  for (const nodeId of ids.slice(0, 4000)) {
    try {
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
      for (const f of fonts) {
        if (!f.isCustomFont) result.set(f.familyName, (result.get(f.familyName) ?? 0) + f.glyphCount);
      }
    } catch {
      // Nodes without layout (style, script) have no fonts.
    }
  }
  await cdp.detach();
  return result;
}
