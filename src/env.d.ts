/// <reference types="vite/client" />

declare module '*.module.css' {
  const classes: Record<string, string>;
  export default classes;
}

interface Window {
  /** Set by the app once fonts and images are ready; the render script waits for it. */
  __PDF_READY__?: boolean;
  __PDF_META__?: { title: string; pages?: number };
}

declare module '*.csl?raw' {
  const xml: string;
  export default xml;
}
