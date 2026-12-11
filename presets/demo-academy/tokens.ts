import type { Tokens } from '@/tokens/types';

/** Fictional brand for the report sample. Copy it as a starting point for a bolder look. */
export const tokens = {
  id: 'demo-academy',
  brand: { name: 'Demo Academy', tagline: 'Футбольная академия · пример бренда', logoShape: 'round' },
  color: {
    primary: '#0F766E',
    onPrimary: '#FFFFFF',
    accent: '#F5B301',
    ink: '#1E293B',
    inkMuted: '#64748B',
    paper: '#FFFFFF',
    surface: '#F4F8F7',
    border: '#E2E8F0',
    success: '#059669',
    warning: '#D97706',
    danger: '#DC2626',
    info: '#1D4ED8',
  },
  font: {
    heading: "'Onest Variable', sans-serif",
    body: "'Onest Variable', sans-serif",
    mono: "'JetBrains Mono Variable', monospace",
    headingWeight: 750,
    headingTracking: '-0.015em',
  },
  type: { basePt: 10, ratio: 1.25, lineHeight: 1.5 },
  shape: { radius: '6pt' },
  page: { size: 'A4', margin: { top: '16mm', right: '16mm', bottom: '20mm', left: '16mm' } },
} satisfies Tokens;
