import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useDocRefs } from '@/refs';
import s from './Math.module.css';

const render = (tex: string, display: boolean) =>
  katex.renderToString(tex, { displayMode: display, output: 'html', throwOnError: false, strict: 'ignore' });

/** Inline math in TeX: <Tex tex="O(n \log n)" />. Rendered by KaTeX as text in KaTeX's fonts. */
export function Tex({ tex }: { tex: string }) {
  return <span className={s.inline} dangerouslySetInnerHTML={{ __html: render(tex, false) }} />;
}

/** Display equation, numbered "(1)" on the right when it has an id (for <Ref to="…">). */
export function Equation({ tex, id }: { tex: string; id?: string }) {
  return (
    <div className={s.display} id={id}>
      <div className={s.body} dangerouslySetInnerHTML={{ __html: render(tex, true) }} />
      {id && (
        <div className={s.no}>
          <EqNumber id={id} />
        </div>
      )}
    </div>
  );
}

function EqNumber({ id }: { id: string }) {
  const { numbers } = useDocRefs();
  return (
    <span data-ref-kind="equation" data-ref-id={id}>
      ({numbers[id]?.n ?? 0})
    </span>
  );
}
