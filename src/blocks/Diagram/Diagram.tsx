import { useEffect, useRef, useState, type ReactNode } from 'react';
import ELK, { type ElkExtendedEdge, type ElkNode } from 'elkjs/lib/elk.bundled.js';
import { track } from '@/app/pending';
import { Caption } from '@/refs';
import s from './Diagram.module.css';

export interface DiagramNode {
  id: string;
  label: string;
  /** Second, smaller line: a technology, a port, a role. */
  sub?: string;
  /** brand: filled with the primary color; store: database or queue; external: dashed outline; muted: greyed out. */
  kind?: 'default' | 'brand' | 'store' | 'external' | 'muted';
  /** Id of a group to draw this node inside. */
  group?: string;
}
export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}
export interface DiagramSpec {
  /** Main direction of the flow. */
  direction?: 'right' | 'down';
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups?: { id: string; label: string }[];
}

interface Props {
  /** The diagram as plain data (JSON-friendly): nodes, edges, optional groups. */
  spec: DiagramSpec;
  caption?: ReactNode;
  id?: string;
  /** Maximum printed width as a share of the text column, e.g. 0.8. */
  maxWidth?: number;
}

interface Laid {
  width: number;
  height: number;
  nodes: Array<DiagramNode & { x: number; y: number; w: number; h: number }>;
  groups: Array<{ id: string; label: string; x: number; y: number; w: number; h: number }>;
  edges: Array<{ d: string; dashed?: boolean; label?: { text: string; x: number; y: number; w: number; h: number } }>;
}

const elk = new ELK();

/** Measures text in the diagram's own fonts, so boxes fit their labels exactly. */
function measurer(host: HTMLElement) {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;';
  host.appendChild(probe);
  return {
    size(text: string, className: string) {
      probe.className = className;
      probe.textContent = text;
      const r = probe.getBoundingClientRect();
      return { w: r.width, h: r.height };
    },
    done: () => probe.remove(),
  };
}

async function layout(spec: DiagramSpec, host: HTMLElement): Promise<Laid> {
  await document.fonts.ready;
  const m = measurer(host);
  const padX = m.size('M', s.label!).w * 1.1;
  const padY = m.size('M', s.label!).h * 0.55;

  const toElk = (n: DiagramNode): ElkNode => {
    const a = m.size(n.label, s.label!);
    const b = n.sub ? m.size(n.sub, s.sub!) : { w: 0, h: 0 };
    return { id: n.id, width: Math.max(a.w, b.w) + padX * 2, height: a.h + b.h + padY * 2 };
  };
  const groupIds = new Set((spec.groups ?? []).map((g) => g.id));
  const children: ElkNode[] = [
    ...(spec.groups ?? []).map((g) => ({
      id: g.id,
      labels: [{ text: g.label, ...(({ w, h }) => ({ width: w, height: h }))(m.size(g.label, s.groupLabel!)) }],
      layoutOptions: { 'elk.padding': `[top=${padY * 4},left=${padX},bottom=${padX},right=${padX}]`, 'elk.nodeLabels.placement': 'INSIDE V_TOP H_LEFT' },
      children: spec.nodes.filter((n) => n.group === g.id).map(toElk),
    })),
    ...spec.nodes.filter((n) => !n.group || !groupIds.has(n.group)).map(toElk),
  ];
  const edges: ElkExtendedEdge[] = spec.edges.map((e, i) => ({
    id: `e${i}`,
    sources: [e.from],
    targets: [e.to],
    labels: e.label ? [{ text: e.label, ...(({ w, h }) => ({ width: w + 4, height: h }))(m.size(e.label, s.edgeLabel!)) }] : [],
  }));
  m.done();

  const graph: ElkNode = await elk.layout({
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': spec.direction === 'down' ? 'DOWN' : 'RIGHT',
      'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.layered.spacing.nodeNodeBetweenLayers': String(padX * 2),
      'elk.layered.spacing.edgeNodeBetweenLayers': String(padX),
      'elk.spacing.nodeNode': String(padX * 1.2),
      'elk.spacing.edgeLabel': '3',
      'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF',
      'elk.edgeLabels.inline': 'false',
    },
    children,
    edges,
  });

  // ELK gives positions relative to the parent; flatten to absolute.
  const abs = new Map<string, { x: number; y: number }>([['root', { x: 0, y: 0 }]]);
  const out: Laid = { width: graph.width ?? 0, height: graph.height ?? 0, nodes: [], groups: [], edges: [] };
  const byId = new Map(spec.nodes.map((n) => [n.id, n]));
  const walk = (node: ElkNode, ox: number, oy: number) => {
    for (const c of node.children ?? []) {
      const x = ox + (c.x ?? 0);
      const y = oy + (c.y ?? 0);
      abs.set(c.id, { x, y });
      const def = byId.get(c.id);
      if (def) out.nodes.push({ ...def, x, y, w: c.width ?? 0, h: c.height ?? 0 });
      else {
        const g = spec.groups?.find((gr) => gr.id === c.id);
        if (g) out.groups.push({ ...g, x, y, w: c.width ?? 0, h: c.height ?? 0 });
        walk(c, x, y);
      }
    }
  };
  walk(graph, 0, 0);
  const edgesOf = (node: ElkNode, acc: ElkExtendedEdge[] = []) => {
    acc.push(...((node.edges ?? []) as ElkExtendedEdge[]));
    for (const c of node.children ?? []) edgesOf(c, acc);
    return acc;
  };
  for (const e of edgesOf(graph)) {
    const i = Number(e.id.slice(1));
    const container = (e as { container?: string }).container ?? 'root';
    const o = abs.get(container) ?? { x: 0, y: 0 };
    const sec = e.sections?.[0];
    if (!sec) continue;
    const pts = [sec.startPoint, ...(sec.bendPoints ?? []), sec.endPoint].map((p) => `${o.x + p.x},${o.y + p.y}`);
    const l = e.labels?.[0];
    out.edges.push({
      d: `M${pts.join(' L')}`,
      dashed: spec.edges[i]?.dashed,
      label: l ? { text: l.text ?? '', x: o.x + (l.x ?? 0), y: o.y + (l.y ?? 0), w: l.width ?? 0, h: l.height ?? 0 } : undefined,
    });
  }
  return out;
}

/**
 * Boxes-and-arrows diagram from plain data, laid out by ELK (the Eclipse
 * Layout Kernel's layered algorithm) and drawn as SVG with real text. Give it
 * the structure; it decides the positions, so a diagram is easy to edit.
 */
export function Diagram({ spec, caption, id, maxWidth = 1 }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [laid, setLaid] = useState<Laid | null>(null);
  const key = JSON.stringify(spec);

  useEffect(() => {
    if (!host.current) return;
    let live = true;
    track(layout(spec, host.current)).then((l) => live && setLaid(l));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const pad = 4;
  return (
    <figure className={s.figure} id={id}>
      <div ref={host} className={s.host} style={{ maxWidth: `${maxWidth * 100}%` }}>
        {laid && (
          <svg
            className={s.svg}
            viewBox={`${-pad} ${-pad} ${laid.width + pad * 2} ${laid.height + pad * 2}`}
            width={laid.width + pad * 2}
            role="img"
          >
            <defs>
              <marker id={`arrow-${id ?? 'd'}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,1 L9,5 L0,9 z" className={s.arrowHead} />
              </marker>
            </defs>
            {laid.groups.map((g) => (
              <g key={g.id}>
                <rect className={s.group} x={g.x} y={g.y} width={g.w} height={g.h} />
                <text className={s.groupLabel} x={g.x + 8} y={g.y + 6} dominantBaseline="hanging">
                  {g.label}
                </text>
              </g>
            ))}
            {laid.edges.map((e, i) => (
              <path key={i} d={e.d} className={s.edge} data-dashed={e.dashed || undefined} markerEnd={`url(#arrow-${id ?? 'd'})`} />
            ))}
            {laid.edges.map((e, i) =>
              e.label ? (
                <text key={`l${i}`} className={s.edgeLabel} x={e.label.x + e.label.w / 2} y={e.label.y + e.label.h / 2} dy="0.32em" textAnchor="middle">
                  {e.label.text}
                </text>
              ) : null,
            )}
            {laid.nodes.map((n) => (
              <g key={n.id} className={s.node} data-kind={n.kind ?? 'default'}>
                <rect x={n.x} y={n.y} width={n.w} height={n.h} />
                {n.kind === 'store' && <path className={s.storeLine} d={`M${n.x},${n.y + 5} Q${n.x + n.w / 2},${n.y + 11} ${n.x + n.w},${n.y + 5}`} />}
                <text className={s.label} x={n.x + n.w / 2} y={n.y + n.h / 2} dy={n.sub ? '-0.2em' : '0.34em'} textAnchor="middle">
                  {n.label}
                </text>
                {n.sub && (
                  <text className={s.sub} x={n.x + n.w / 2} y={n.y + n.h / 2} dy="1.15em" textAnchor="middle">
                    {n.sub}
                  </text>
                )}
              </g>
            ))}
          </svg>
        )}
      </div>
      {(caption || id) && (
        <figcaption className={s.caption}>
          <Caption kind="figure" id={id}>
            {caption}
          </Caption>
        </figcaption>
      )}
    </figure>
  );
}
