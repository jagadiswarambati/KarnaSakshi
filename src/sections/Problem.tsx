import { Coins, Smartphone, Volume2 } from 'lucide-react';
import type { Catalogue, Lang } from '../i18n/index.ts';

interface ProblemProps {
  t: Catalogue;
  lang: Lang;
}

/**
 * Section 2: The problem in one scene (#problem) with inline counter SVG
 * and the three shopkeeper tradeoffs (cost text + icon, never colour alone).
 */
export function Problem({ t, lang }: ProblemProps) {
  const renderIcon = (kind: string) => {
    if (kind === 'money') return <Coins size={20} aria-hidden="true" className="text-[var(--honey)]" />;
    if (kind === 'privacy') return <Volume2 size={20} aria-hidden="true" className="text-[var(--honey)]" />;
    return <Smartphone size={20} aria-hidden="true" className="text-[var(--honey)]" />;
  };

  return (
    <section
      id="problem"
      aria-labelledby="problem-heading"
      lang={lang}
      className="mx-auto max-w-5xl space-y-8 px-4 py-16"
    >
      <h2
        id="problem-heading"
        className="font-bold text-[var(--paper)]"
        style={{ fontSize: 'var(--step-3)' }}
      >
        {t.home.problem.heading}
      </h2>

      <div className="grid items-center gap-8 md:grid-cols-12">
        <div className="md:col-span-6">
          <svg
            viewBox="0 0 420 230"
            className="w-full rounded-[var(--r-md)] border border-[var(--surface-border-color)] bg-[var(--surface)]"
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
              fill="#1E2650"
              stroke="#B7BCD6"
              strokeOpacity="0.4"
            />
            <rect
              className="ks-prob-counter"
              x="44"
              y="130"
              width="52"
              height="26"
              rx="4"
              fill="#0C1024"
              stroke="#FF8F1F"
              strokeWidth="2"
            />
            <text x="70" y="148" textAnchor="middle" fill="#F5EEDC" fontSize="14" fontWeight="700">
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
              fill="#0C1024"
              stroke="#F3C969"
              strokeWidth="2"
            />
            <path d="M148 100l-14 22 28-22" fill="#0C1024" stroke="#F3C969" strokeWidth="2" />
            <text x="134" y="68" fill="#F5EEDC" fontSize="14" fontWeight="600">
              {t.home.problem.bubble}
            </text>
          </svg>
        </div>

        <div className="space-y-4 md:col-span-6">
          <ul className="space-y-3">
            {t.home.problem.options.map((opt, idx) => (
              <li
                key={opt.title}
                className={`ks-prob-opt-${idx} relative border-l-4 border-[var(--honey)] bg-[var(--surface)] px-4 py-3`}
              >
                <p className="font-bold text-[var(--paper)]">{opt.title}</p>
                <p className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-[var(--honey)]">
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
                      stroke="#FF8F1F"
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
            className="ks-prob-closing pt-2 font-bold text-[var(--saffron)]"
            style={{ fontSize: 'var(--step-2)' }}
          >
            {t.home.problem.closing}
          </p>
        </div>
      </div>
    </section>
  );
}
