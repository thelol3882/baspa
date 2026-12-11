import { createHighlighterCore, createCssVariablesTheme, type HighlighterCore, type ThemedToken } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { bundledLanguages } from 'shiki/langs';

/**
 * Shiki with the JavaScript regex engine (no WASM) and a CSS-variables theme:
 * token colors come out as var(--shiki-token-*), which CodeBlock.module.css
 * maps onto the preset's colors. Only the languages a document uses load.
 */
const theme = createCssVariablesTheme({ name: 'baspa', variablePrefix: '--shiki-', fontStyle: true });
let core: Promise<HighlighterCore> | null = null;
const loaded = new Set<string>();

export async function highlight(code: string, lang: string): Promise<ThemedToken[][]> {
  core ??= createHighlighterCore({ themes: [theme], langs: [], engine: createJavaScriptRegexEngine() });
  const h = await core;
  const known = lang in bundledLanguages;
  if (known && !loaded.has(lang)) {
    await h.loadLanguage(await bundledLanguages[lang as keyof typeof bundledLanguages]());
    loaded.add(lang);
  }
  return h.codeToTokens(code, { lang: known ? lang : 'text', theme: 'baspa' }).tokens;
}
