import { Coins, Smartphone, Volume2 } from 'lucide-react';
import type { Catalogue, Lang } from '../i18n/index.ts';

interface ProblemProps {
  t: Catalogue;
  lang: Lang;
}

const OPTION_ACCENTS = [
  'border-l-[var(--g-red)]',
  'border-l-[var(--g-yellow)]',
  'border-l-[var(--g-blue)]',
] as const;

/**
 * Section 2: The problem in one scene (#problem) with clean pure-white counter diagram
 * and the three shopkeeper tradeoffs (cost text + icon, never colour alone).
 */
export function Problem({ t, lang }: ProblemProps) {
  const renderIcon = (kind: string) => {
    if (kind === 'money') {
      return <Coins size={20} aria-hidden="true" className="text-[var(--g-red)]" />;
    }
    if (kind === 'privacy') {
      return <Volume2 size={20} aria-hidden="true" className="text-[var(--g-yellow-ink)]" />;
    }
    return <Smartphone size={20} aria-hidden="true" className="text-[var(--g-blue)]" />;
  };

  const renderCostColor = (kind: string) => {
    if (kind === 'money') return 'text-[var(--g-red-ink)]';
    if (kind === 'privacy') return 'text-[var(--g-yellow-ink)]';
    return 'text-[var(--g-blue-ink)]';
  };

  return (
    <section
      id="problem"
      data-reveal-kind="problem"
      aria-labelledby="problem-heading"
      lang={lang}
      className="ks-reveal mx-auto max-w-6xl space-y-8 border-t border-[var(--border)] px-4 py-16"
    >
      <h2
        id="problem-heading"
        className="font-bold text-[var(--text)]"
        style={{ fontSize: 'var(--step-3)' }}
      >
        {t.home.problem.heading}
      </h2>

      <div className="grid items-center gap-8 md:grid-cols-12">
        <div className="md:col-span-6">
          <svg
            viewBox="0 0 420 230"
            className="w-full rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]"
            role="img"
            aria-label={t.home.problem.counterLabel}
          >
            {/* Shop counter */}
            <rect
              className="ks-prob-counter"
              x="24"
              y="156"
              width="372"
              height="50"
              rx="8"
              fill="var(--bg)"
              stroke="var(--border)"
              strokeWidth="1.5"
            />
            <rect
              className="ks-prob-counter"
              x="44"
              y="128"
              width="58"
              height="28"
              rx="6"
              fill="var(--g-blue-soft)"
              stroke="var(--g-blue)"
              strokeWidth="2"
            />
            <text
              x="73"
              y="147"
              textAnchor="middle"
              fill="var(--g-blue-ink)"
              fontSize="14"
              fontWeight="700"
            >
              ₹400
            </text>
            {/* Customer speech bubble */}
            <rect
              className="ks-prob-counter"
              x="116"
              y="28"
              width="278"
              height="72"
              rx="16"
              fill="var(--g-yellow-soft)"
              stroke="var(--g-yellow)"
              strokeWidth="2"
            />
            <path
              d="M148 100l-14 22 28-22"
              fill="var(--g-yellow-soft)"
              stroke="var(--g-yellow)"
              strokeWidth="2"
            />
            <text
              x="134"
              y="68"
              fill="var(--g-yellow-ink)"
              fontSize="14"
              fontWeight="700"
            >
              {t.home.problem.bubble}
            </text>
          </svg>
        </div>

        <div className="space-y-4 md:col-span-6">
          <ul className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--bg)]">
            {t.home.problem.options.map((opt, idx) => (
              <li
                key={opt.title}
                className={`ks-prob-opt-${idx} relative border-l-4 ${
                  OPTION_ACCENTS[idx] ?? 'border-l-[var(--g-blue)]'
                } bg-[var(--bg)] px-4 py-4`}
              >
                <p className="font-bold text-[var(--text)]">{opt.title}</p>
                <p className={`mt-1 inline-flex items-center gap-2 text-sm font-semibold ${renderCostColor(opt.kind)}`}>
                  {renderIcon(opt.kind)}
                  <span>{opt.cost}</span>
                </p>
                {idx === 1 && (
                  <svg
                    viewBox="0 0 240 24"
                    className="pointer-events-none absolute inset-x-3 top-1/2 h-4 w-[calc(100%-1.5rem)] -translate-y-1/2"
                    aria-hidden="true"
                  >
                    <path
                      className="ks-prob-crack"
                      d="M2 14 L54 8 L108 16 L168 6 L238 14"
                      stroke="var(--g-red)"
                      strokeWidth="2"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </li>
            ))}
          </ul>

          <p
            className="ks-prob-closing pt-2 font-bold text-[var(--g-blue)]"
            style={{ fontSize: 'var(--step-2)' }}
          >
            {t.home.problem.closing}
          </p>
        </div>
      </div>
    </section>
  );
}
