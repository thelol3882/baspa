import { createContext, useContext, type ReactNode } from 'react';
import type { Preset } from './types';

const Ctx = createContext<Preset | null>(null);

export function PresetProvider({ preset, children }: { preset: Preset; children: ReactNode }) {
  return <Ctx.Provider value={preset}>{children}</Ctx.Provider>;
}

/** Brand name, logo and raw token values for blocks that need them in JS. */
export function usePreset(): Preset {
  const p = useContext(Ctx);
  if (!p) throw new Error('usePreset() used outside <PresetProvider>');
  return p;
}
