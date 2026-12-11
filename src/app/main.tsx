import { createRoot } from 'react-dom/client';
import '@/print/base.css';
import { App, Index } from './App';
import { documentSlugs, loadDocument, loadPreset } from '@/documents/registry';
import { allSettled, hasPending } from './pending';

const params = new URLSearchParams(location.search);
// ?doc= in the URL, or the DOC baked in at build time for single-file HTML.
const slug = params.get('doc') ?? (import.meta.env.VITE_DOC as string | undefined) ?? '';
const root = createRoot(document.getElementById('root')!);

const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function waitForAssets() {
  // Highlighting, diagram layout and numbering can each trigger another
  // render, which can load another font or image: repeat until all is quiet.
  for (let round = 0; round < 10; round++) {
    await frames();
    await allSettled();
    await document.fonts.ready;
    const images = Array.from(document.images);
    await Promise.all(images.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))));
    // Two frames so layout settles after the last font swap and re-render.
    await frames();
    if (!hasPending() && document.fonts.status === 'loaded') break;
  }
}

async function boot() {
  if (!slug) {
    root.render(<Index slugs={documentSlugs} />);
    return;
  }
  const doc = await loadDocument(slug);
  const preset = await loadPreset(doc.preset);
  document.title = doc.title;
  document.documentElement.lang = doc.lang;
  root.render(<App doc={doc} preset={preset} />);
  await waitForAssets();
  window.__PDF_META__ = { title: doc.title };
  window.__PDF_READY__ = true;
}

boot().catch((err: unknown) => {
  console.error(err);
  root.render(<pre style={{ color: 'crimson', padding: 24 }}>{String(err)}</pre>);
  // Let the render script fail fast instead of waiting for a timeout.
  (window as unknown as { __PDF_ERROR__: string }).__PDF_ERROR__ = String(err);
});
