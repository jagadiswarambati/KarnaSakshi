interface LogoIconProps {
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Rounded-square pure-white bordered tile variant of the KarnaSakshi ear-witness icon.
 */
export function LogoIcon({ size = 48, className = '', title }: LogoIconProps) {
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
      <rect x="2" y="2" width="116" height="116" rx="26" fill="var(--bg, #FFFFFF)" stroke="var(--border, #DADCE0)" strokeWidth="4" />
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
