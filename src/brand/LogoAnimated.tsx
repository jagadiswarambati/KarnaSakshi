import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';
import { ensureMotionTokens } from '../motion/tokens.ts';

interface LogoAnimatedProps {
  size?: number;
  calm?: boolean;
  className?: string;
  title?: string;
}

/**
 * Animated variant of the KarnaSakshi ear-witness mark:
 * draws outer ear + inner curve (0.7 s), then waveform (0.5 s), then witness dot heartbeat (0.9 s).
 * Renders the static final frame immediately under Calm mode or reduced motion.
 */
export function LogoAnimated({
  size = 96,
  calm = false,
  className = '',
  title,
}: LogoAnimatedProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const reduced =
        typeof window !== 'undefined' &&
        (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
      if (calm || reduced) return;

      ensureMotionTokens();
      const tl = gsap.timeline();
      tl.from('.ks-logo-ear', {
        drawSVG: '0%',
        duration: 0.7,
        ease: 'power3.out',
      })
        .from('.ks-logo-wave', {
          drawSVG: '0%',
          duration: 0.5,
          ease: 'power3.out',
        })
        .fromTo(
          '.ks-logo-dot',
          { scale: 0, transformOrigin: 'center center' },
          { scale: 1, duration: 0.15, ease: 'power3.out' }
        )
        .to('.ks-logo-dot', {
          keyframes: [
            { scale: 1.35, duration: 0.22 },
            { scale: 1, duration: 0.22 },
            { scale: 1.15, duration: 0.22 },
            { scale: 1, duration: 0.24 },
          ],
          ease: 'sine.inOut',
        });
    },
    { scope: svgRef, dependencies: [calm] }
  );

  return (
    <svg
      ref={svgRef}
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
          className="ks-logo-ear"
          stroke="var(--g-blue, #1967D2)"
          strokeWidth="7"
          d="M68 20C44 14 26 32 28 56c1 18 10 24 14 36 3 9 15 10 20 2"
        />
        <path
          className="ks-logo-ear"
          stroke="var(--g-blue, #1967D2)"
          strokeWidth="6.5"
          d="M46 58C46 45 59 41 65 50c4 7-5 18-1 22"
        />
        <path
          className="ks-logo-wave"
          stroke="var(--g-green, #137333)"
          strokeWidth="5.5"
          d="M64 72h5l4-13 5 26 5-19 4 6h3"
        />
      </g>
      <circle className="ks-logo-dot" cx="100" cy="72" r="6" fill="var(--g-red, #C5221F)" />
    </svg>
  );
}
