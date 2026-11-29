import { LogoIcon } from './LogoIcon.tsx';

interface LockupProps {
  size?: 'sm' | 'lg';
  className?: string;
}

/**
 * Full KarnaSakshi lockup: ear-witness icon + Latin (Fraunces) + Devanagari (Tiro Devanagari Hindi)
 * matched in optical weight and cap height, stacking on narrow screens.
 */
export function Lockup({ size = 'sm', className = '' }: LockupProps) {
  const iconSize = size === 'lg' ? 56 : 40;
  const latinSize = size === 'lg' ? 'var(--step-3)' : '1.35rem';
  const hiSize = size === 'lg' ? 'calc(var(--step-3) * 0.96)' : '1.3rem';

  return (
    <span className={`inline-flex flex-wrap items-center gap-3 ${className}`}>
      <LogoIcon size={iconSize} />
      <span className="inline-flex flex-col sm:flex-row sm:items-baseline sm:gap-[0.4em]">
        <span
          className="font-display font-bold tracking-tight text-[var(--paper)]"
          style={{ fontSize: latinSize, lineHeight: 'var(--lh-latin-display)' }}
        >
          KarnaSakshi
        </span>
        <span
          lang="hi"
          className="font-bold text-[var(--saffron)]"
          style={{
            fontFamily: 'var(--font-hi-display)',
            fontSize: hiSize,
            lineHeight: 'var(--lh-hi-display)',
          }}
        >
          कर्णसाक्षी
        </span>
      </span>
    </span>
  );
}
