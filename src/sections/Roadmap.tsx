import type { Catalogue, Lang } from '../i18n/index.ts';

interface RoadmapProps {
  t: Catalogue;
  lang: Lang;
}

const NODE_COLORS = [
  { dot: 'border-[var(--g-blue)] bg-[var(--g-blue)]', text: 'text-[var(--g-blue-ink)]' },
  { dot: 'border-[var(--g-green)] bg-[var(--bg)]', text: 'text-[var(--g-green-ink)]' },
  { dot: 'border-[var(--g-yellow)] bg-[var(--bg)]', text: 'text-[var(--g-yellow-ink)]' },
  { dot: 'border-[var(--g-red)] bg-[var(--bg)]', text: 'text-[var(--g-red-ink)]' },
] as const;

/**
 * Section 7: Vertical roadmap (#roadmap) with four dateless stages and inline timeline SVG.
 */
export function Roadmap({ t, lang }: RoadmapProps) {
  return (
    <section
      id="roadmap"
      data-reveal-kind="roadmap"
      aria-labelledby="roadmap-heading"
      lang={lang}
      className="ks-reveal mx-auto max-w-6xl space-y-8 border-t border-[var(--border)] px-4 py-16"
    >
      <h2
        id="roadmap-heading"
        className="font-bold text-[var(--text)]"
        style={{ fontSize: 'var(--step-3)' }}
      >
        {t.home.roadmap.heading}
      </h2>

      <div className="relative pl-10">
        <svg
          width="24"
          height="100%"
          viewBox="0 0 24 320"
          preserveAspectRatio="none"
          className="absolute top-2 bottom-2 left-2 h-[calc(100%-1rem)] w-6"
          role="img"
          aria-label={t.home.roadmap.lineLabel}
        >
          <line
            className="ks-roadmap-line"
            x1="12"
            y1="8"
            x2="12"
            y2="312"
            stroke="var(--g-blue)"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
        </svg>

        <ul className="space-y-6">
          {t.home.roadmap.nodes.map((node, idx) => {
            const color = NODE_COLORS[idx] ?? NODE_COLORS[0];
            return (
              <li key={node.stage} className="relative space-y-1">
                <span
                  aria-hidden="true"
                  className={`absolute top-1.5 -left-8 inline-block h-4 w-4 rounded-full border-2 ${color.dot}`}
                />
                <p className={`text-lg font-bold ${color.text}`}>
                  {node.stage}
                </p>
                <p className="max-w-[65ch] text-[var(--muted)]">{node.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
