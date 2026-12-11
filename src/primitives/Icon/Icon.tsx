import type { CSSProperties } from 'react';

export type IconName = 'check' | 'cross' | 'dot' | 'bang' | 'arrow';

const PATHS: Record<IconName, string> = {
  check: 'M3 8.5l3.2 3.2L13 4.8',
  cross: 'M4 4l8 8M12 4l-8 8',
  dot: '',
  bang: 'M8 3v6.5',
  arrow: 'M2 8h11M9 4l4 4-4 4',
};

/**
 * Small marks drawn as SVG, not font glyphs. Symbols like ✓ ✕ ■ → are missing
 * from most brand fonts, so Chromium would borrow a system font for them and
 * sometimes embed it as Type 3 glyph drawings.
 */
export function Icon({ name, size = '1em', style }: { name: IconName; size?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      aria-hidden
      style={{ display: 'inline-block', verticalAlign: '-0.125em', flexShrink: 0, ...style }}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'dot' && <circle cx="8" cy="8" r="2.4" fill="currentColor" stroke="none" />}
      {name === 'bang' && <circle cx="8" cy="12.6" r="1.1" fill="currentColor" stroke="none" />}
      {PATHS[name] && <path d={PATHS[name]} />}
    </svg>
  );
}
