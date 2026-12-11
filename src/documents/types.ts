import type { ComponentType } from 'react';
import type { PageChrome } from '@/print/pageRules';

export interface DocumentDef {
  /** Preset folder name in presets/ or presets-local/, e.g. "default". */
  preset: string;
  /** PDF title (shown in viewers and used as the default file name). */
  title: string;
  /** Document language, for hyphenation and screen readers: "ru", "kk", "en". */
  lang: string;
  /** Header and footer text in the page margins. */
  chrome?: PageChrome;
  Body: ComponentType;
}

export const defineDocument = (doc: DocumentDef): DocumentDef => doc;
