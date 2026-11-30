import type { Catalogue, Lang } from '../i18n/index.ts';

interface RoadmapProps {
  t: Catalogue;
  lang: Lang;
}

/**
 * Section 7: Vertical roadmap (#roadmap) with four dateless stages and inline timeline SVG.
 */
export function Roadmap({ t, lang }: RoadmapProps) {
  return (
    <section
      id="roadmap"
      aria-labelledby="roadmap-heading"
      lang={lang}
      className="mx-auto max-w-5xl space-y-8 px-4 py-16"
    >
      <h2
        id="roadmap-heading"
        className="font-bold text-[var(--paper)]"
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
            stroke="#FF8F1F"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
        </svg>

        <ul className="space-y-6">
          {t.home.roadmap.nodes.map((node, idx) => (
            <li key={node.stage} className="relative space-y-1">
              <span
                aria-hidden="true"
                className={`absolute top-1.5 -left-8 inline-block h-4 w-4 rounded-full border-2 ${
                  idx === 0
                    ? 'border-[var(--saffron)] bg-[var(--saffron)]'
                    : 'border-[var(--teal)] bg-[var(--ink)]'
                }`}
              />
              <p className="text-lg font-bold text-[var(--saffron)]">
                {node.stage}
              </p>
              <p className="max-w-[65ch] text-[var(--paper)]">{node.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
