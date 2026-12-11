import { encode } from 'uqr';
import type { ReactNode } from 'react';
import s from './QrCode.module.css';

interface Props {
  /** What the code opens: a URL, a payment link, a contact. */
  value: string;
  /** Printed size; 22mm scans reliably from a phone at arm's length. */
  size?: string;
  /** Text under the code. The code is also a clickable link in the PDF. */
  label?: ReactNode;
  /** Error correction: M by default; H survives a smudged print. */
  ecc?: 'L' | 'M' | 'Q' | 'H';
}

/**
 * QR code drawn as one vector path (encoded by uqr), so it prints sharp at any
 * size. In the PDF it is also a link to the same address.
 */
export function QrCode({ value, size = '22mm', label, ecc = 'M' }: Props) {
  const qr = encode(value, { ecc, border: 2 });
  let d = '';
  qr.data.forEach((row, y) =>
    row.forEach((on, x) => {
      if (on) d += `M${x} ${y}h1v1h-1z`;
    }),
  );
  const isLink = /^(https?:|mailto:|tel:)/.test(value);
  const code = (
    <svg className={s.svg} viewBox={`0 0 ${qr.size} ${qr.size}`} width={size} height={size} shapeRendering="crispEdges" role="img" aria-label={value}>
      <rect width={qr.size} height={qr.size} className={s.bg} />
      <path d={d} className={s.fg} />
    </svg>
  );
  return (
    <figure className={s.wrap} style={{ width: size }}>
      {isLink ? <a href={value}>{code}</a> : code}
      {label && <figcaption className={s.label}>{label}</figcaption>}
    </figure>
  );
}
