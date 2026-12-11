import type { Tokens } from '@/tokens/types';

/** Neutral starting point. Copy this folder to make a new preset. */
export const tokens = {
  id: 'default',
  brand: { name: 'Document', logoShape: 'square' },
  color: {
    primary: '#3730A3',
    onPrimary: '#FFFFFF',
    accent: '#F59E0B',
    ink: '#111827',
    inkMuted: '#6B7280',
    paper: '#FFFFFF',
    surface: '#F5F6FA',
    border: '#E3E5EC',
    success: '#059669',
    warning: '#D97706',
    danger: '#DC2626',
    info: '#2563EB',
  },
  font: {
    heading: "'Inter Variable', sans-serif",
    body: "'Inter Variable', sans-serif",
    mono: "'JetBrains Mono Variable', monospace",
    headingWeight: 700,
    headingTracking: '-0.015em',
  },
  type: { basePt: 10, ratio: 1.25, lineHeight: 1.5 },
  shape: { radius: '4pt' },
  page: { size: 'A4', margin: { top: '18mm', right: '18mm', bottom: '20mm', left: '18mm' } },
} satisfies Tokens;
