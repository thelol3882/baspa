import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Width of an element in CSS px. Charts and diagrams draw at exactly this
 * width (viewBox = real size), so their text keeps the document's type sizes
 * instead of being scaled with the drawing.
 */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.floor(el.getBoundingClientRect().width));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Resolves a CSS length like var(--fs-sm) to px, for SVG layout math. */
export function cssPx(el: Element | null, value: string, fallback: number): number {
  if (!el) return fallback;
  const probe = document.createElement('div');
  probe.style.cssText = `position:absolute;visibility:hidden;width:${value};`;
  el.appendChild(probe);
  const px = probe.getBoundingClientRect().width;
  probe.remove();
  return px || fallback;
}
