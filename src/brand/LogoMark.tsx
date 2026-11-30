interface LogoMarkProps {
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Core KarnaSakshi ear-waveform-witness-dot inline SVG mark (viewBox 0 0 120 120).
 * Deliberately not a checkmark: the inner ear curve flows into a sound waveform and witness dot.
 */
export function LogoMark({ size = 48, className = '', title }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          stroke="var(--g-blue, #1967D2)"
          strokeWidth="7"
          d="M68 20C44 14 26 32 28 56c1 18 10 24 14 36 3 9 15 10 20 2"
        />
        <path
          stroke="var(--g-blue, #1967D2)"
          strokeWidth="6.5"
          d="M46 58C46 45 59 41 65 50c4 7-5 18-1 22"
        />
        <path
          stroke="var(--g-green, #137333)"
          strokeWidth="5.5"
          d="M64 72h5l4-13 5 26 5-19 4 6h3"
        />
      </g>
      <circle cx="100" cy="72" r="6" fill="var(--g-red, #C5221F)" />
      <circle cx="100" cy="72" r="2.5" fill="var(--g-yellow, #FBBC04)" />
    </svg>
  );
}
