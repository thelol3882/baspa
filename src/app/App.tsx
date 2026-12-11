import type { DocumentDef } from '@/documents/types';
import type { Preset } from '@/tokens/types';
import { PresetProvider } from '@/tokens/PresetContext';
import { tokensToCss } from '@/tokens/toCss';
import { pageRules } from '@/print/pageRules';
import { DocRefsProvider } from '@/refs/DocRefs';

export function App({ doc, preset }: { doc: DocumentDef; preset: Preset }) {
  const css = tokensToCss(preset.tokens) + pageRules(preset.tokens, doc.chrome ?? {});
  const { Body } = doc;
  return (
    <PresetProvider preset={preset}>
      <style>{css}</style>
      <main className="doc-root">
        <DocRefsProvider lang={doc.lang}>
          <Body />
        </DocRefsProvider>
      </main>
    </PresetProvider>
  );
}

/** Shown in dev when no ?doc= is given: links to every document. */
export function Index({ slugs }: { slugs: string[] }) {
  return (
    <div style={{ fontFamily: 'system-ui', padding: 32 }}>
      <h1 style={{ fontSize: 20 }}>Documents</h1>
      <ul>
        {slugs.map((s) => (
          <li key={s}>
            <a href={`?doc=${s}`}>{s}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
