import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type OrgTier = 'principal' | 'deputy' | 'head' | 'unit';

interface OrgNode {
  id: string;
  title: string;
  tier: OrgTier;
  children?: OrgNode[];
}

/**
 * Roles only. No personal names or photographs are stored here — the chart
 * publishes structure, not people, until written consent is on file.
 */
const ORG_TREE: OrgNode = {
  id: 'pengetua',
  title: 'Pengetua',
  tier: 'principal',
  children: [
    {
      id: 'pk-pentadbiran',
      title: 'PK Pentadbiran',
      tier: 'deputy',
      children: [
        { id: 'gkamp-bahasa', title: 'GKMP Bahasa', tier: 'head' },
        { id: 'gkamp-kemanusiaan', title: 'GKMP Kemanusiaan', tier: 'head' },
        { id: 'gkamp-sains', title: 'GKMP Sains & Matematik', tier: 'head' },
        { id: 'gkamp-teknik', title: 'GKMP Teknik & Vokasional', tier: 'head' },
      ],
    },
    {
      id: 'pk-hem',
      title: 'PK Hal Ehwal Murid',
      tier: 'deputy',
      children: [
        { id: 'unit-bimbingan', title: 'Unit Bimbingan & Kaunseling', tier: 'unit' },
        { id: 'unit-disiplin', title: 'Unit Disiplin', tier: 'unit' },
        { id: 'unit-spbt', title: 'Unit SPBT', tier: 'unit' },
        { id: 'unit-koordinasi', title: 'Unit Koordinasi', tier: 'unit' },
      ],
    },
    { id: 'pk-kokurikulum', title: 'PK Kokurikulum', tier: 'deputy' },
    { id: 'pk-petang', title: 'PK Petang', tier: 'deputy' },
    { id: 'pk-pendidikan-khas', title: 'PK Pendidikan Khas', tier: 'deputy' },
  ],
};

const TIER_LABEL: Record<OrgTier, string> = {
  principal: 'Kepimpinan',
  deputy: 'Penolong Kanan',
  head: 'Ketua Bidang',
  unit: 'Unit Sokongan',
};

const DEPUTIES = ORG_TREE.children ?? [];
const HEADS = DEPUTIES.flatMap((node) => node.children?.filter((child) => child.tier === 'head') ?? []);
const UNITS = DEPUTIES.flatMap((node) => node.children?.filter((child) => child.tier === 'unit') ?? []);

export function OrgChart() {
  const chartRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [paths, setPaths] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const registerNode = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const id = el.dataset.nodeId;
    if (id) nodeRefs.current[id] = el;
  }, []);

  useLayoutEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    let cancelled = false;

    const draw = () => {
      if (cancelled) return;
      const box = chart.getBoundingClientRect();
      const next: string[] = [];

      const walk = (node: OrgNode) => {
        const kids = node.children ?? [];
        const parentEl = nodeRefs.current[node.id];

        if (parentEl && kids.length > 0) {
          const parent = parentEl.getBoundingClientRect();
          const px = parent.left - box.left + parent.width / 2;
          const py = parent.bottom - box.top;

          const anchors = kids.map((kid) => {
            const el = nodeRefs.current[kid.id];
            const rect = el?.getBoundingClientRect();
            return {
              x: rect ? rect.left - box.left + rect.width / 2 : px,
              top: rect ? rect.top - box.top : py + 64,
            };
          });

          const minTop = Math.min(...anchors.map((anchor) => anchor.top));
          const xs = anchors.map((anchor) => anchor.x);
          const minX = Math.min(...xs);
          const maxX = Math.max(...xs);

          // A tier that skips a row (units under PK HEM) is routed around the
          // right gutter so its line never crosses the GKMP cards.
          const skipsRow = kids.some((kid) => kid.tier === 'unit');
          const busY = skipsRow ? minTop - 28 : py + Math.max(18, (minTop - py) / 2);

          if (skipsRow) {
            const gutterX = box.width - 4;
            next.push(`M ${px} ${py} V ${py + 22} H ${gutterX} V ${busY} H ${maxX}`);
          } else {
            next.push(`M ${px} ${py} V ${busY} H ${maxX}`);
          }

          next.push(`M ${Math.min(minX, px)} ${busY} H ${maxX}`);
          for (const anchor of anchors) {
            next.push(`M ${anchor.x} ${busY} V ${anchor.top}`);
          }
        }

        kids.forEach(walk);
      };

      walk(ORG_TREE);
      setPaths(next);
    };

    draw();

    const observer = new ResizeObserver(draw);
    observer.observe(chart);
    window.addEventListener('resize', draw);
    window.addEventListener('beforeprint', draw);
    void document.fonts?.ready.then(draw);

    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener('resize', draw);
      window.removeEventListener('beforeprint', draw);
    };
  }, []);

  return (
    <div className="w5-org">
      <style>{`
        .w5-org-branch[open] > summary .w5-org-toggle {
          transform: rotate(45deg);
        }
        @media print {
          @page { size: A4 landscape; margin: 10mm; }
          .w5-org,
          .w5-org p,
          .w5-org span,
          .w5-org li,
          .w5-org summary {
            color: black !important;
          }
          .w5-org { background: white !important; }
          .w5-org * {
            border-color: black !important;
            box-shadow: none !important;
            transition: none !important;
            animation: none !important;
          }
          .w5-org-desktop {
            display: block !important;
            background: transparent !important;
            break-inside: avoid;
          }
          .w5-org-mobile { display: none !important; }
          .w5-org-desktop * { background: transparent !important; }
          .w5-org-node {
            background: white !important;
            opacity: 1 !important;
            transform: none !important;
          }
          .w5-org svg path { stroke: black !important; }
        }
      `}</style>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <p className="eyebrow">Struktur pentadbiran · 2027</p>
        <p className="max-w-md text-sm text-muted-foreground">
          Peranan sahaja. Nama dan gambar hanya diterbitkan dengan kebenaran bertulis.
        </p>
      </div>

      {/* Mobile: an indented, expandable tree — not a shrunken chart. */}
      <div className="w5-org-mobile mt-8 lg:hidden">
        <ul className="border-t border-line">
          <MobileBranch node={ORG_TREE} open />
        </ul>
      </div>

      {/* Desktop: measured SVG connectors behind cream cards. */}
      <div ref={chartRef} className="w5-org-desktop relative mt-14 hidden lg:block">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          {paths.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              style={{ stroke: 'var(--line-strong)' }}
              strokeWidth={1}
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          ))}
        </svg>

        <div className="relative flex flex-col gap-14 pr-6">
          <div className="flex justify-center">
            <OrgNodeCard
              node={ORG_TREE}
              activeId={activeId}
              registerNode={registerNode}
              onActivate={setActiveId}
            />
          </div>

          <div className="grid grid-cols-5 gap-4">
            {DEPUTIES.map((node) => (
              <OrgNodeCard
                key={node.id}
                node={node}
                activeId={activeId}
                registerNode={registerNode}
                onActivate={setActiveId}
              />
            ))}
          </div>

          <div className="mt-10 grid grid-cols-4 gap-4">
            {HEADS.map((node) => (
              <OrgNodeCard
                key={node.id}
                node={node}
                activeId={activeId}
                registerNode={registerNode}
                onActivate={setActiveId}
              />
            ))}
          </div>

          <div className="grid grid-cols-4 gap-4">
            {UNITS.map((node) => (
              <OrgNodeCard
                key={node.id}
                node={node}
                activeId={activeId}
                registerNode={registerNode}
                onActivate={setActiveId}
              />
            ))}
          </div>
        </div>
      </div>

      <p className="mt-10 border-t border-line pt-6 text-xs text-muted-foreground">
        Carta ini boleh dicetak pada A4 landskap. Gunakan cetakan pelayar.
      </p>
    </div>
  );
}

interface OrgNodeCardProps {
  node: OrgNode;
  activeId: string | null;
  registerNode: (el: HTMLDivElement | null) => void;
  onActivate: (id: string | null) => void;
}

function OrgNodeCard({ node, activeId, registerNode, onActivate }: OrgNodeCardProps) {
  const isPrincipal = node.tier === 'principal';
  const isActive = activeId === node.id;
  const isDimmed = activeId !== null && !isActive;

  return (
    <div
      ref={registerNode}
      data-node-id={node.id}
      tabIndex={0}
      onMouseEnter={() => onActivate(node.id)}
      onMouseLeave={() => onActivate(null)}
      onFocus={() => onActivate(node.id)}
      onBlur={() => onActivate(null)}
      className={cn(
        'w5-org-node relative z-10 rounded-media border px-4 py-5 transition-[opacity,transform,box-shadow] duration-300 ease-brand motion-reduce:transition-none',
        isPrincipal
          ? 'w-full max-w-[420px] border-brand-deep bg-brand-deep px-8 py-7 text-surface'
          : 'border-line bg-surface',
        isDimmed ? 'opacity-40' : 'opacity-100',
        isActive ? '-translate-y-1 shadow-paper' : 'translate-y-0',
      )}
    >
      <p
        className={cn(
          'font-condensed text-[10px] font-semibold uppercase leading-none tracking-[0.18em]',
          isPrincipal ? 'text-gold' : 'text-muted-foreground',
        )}
      >
        {TIER_LABEL[node.tier]}
      </p>
      <p
        className={cn(
          'mt-2 font-display leading-tight',
          isPrincipal ? 'text-3xl' : 'text-[17px] text-ink',
        )}
      >
        {node.title}
      </p>
    </div>
  );
}

function MobileBranch({ node, open = false }: { node: OrgNode; open?: boolean }) {
  const kids = node.children ?? [];

  const label = (
    <>
      <span className="block font-condensed text-[10px] font-semibold uppercase leading-none tracking-[0.18em] text-muted-foreground">
        {TIER_LABEL[node.tier]}
      </span>
      <span
        className={cn(
          'mt-1.5 block font-display leading-tight',
          node.tier === 'principal' ? 'text-xl text-ink' : 'text-[17px] text-ink',
        )}
      >
        {node.title}
      </span>
    </>
  );

  if (kids.length === 0) {
    return <li className="border-b border-line py-4">{label}</li>;
  }

  return (
    <li className="border-b border-line">
      <details open={open} className="w5-org-branch">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
          <span>{label}</span>
          <span
            aria-hidden="true"
            className="w5-org-toggle grid size-7 shrink-0 place-items-center rounded-full border border-line font-condensed text-lg leading-none text-muted-foreground transition-transform duration-300 ease-brand motion-reduce:transition-none"
          >
            +
          </span>
        </summary>
        <ul className="mb-4 ml-3 border-l border-line pl-4">
          {kids.map((kid) => (
            <MobileBranch key={kid.id} node={kid} />
          ))}
        </ul>
      </details>
    </li>
  );
}
