import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ensureMotionTokens } from './tokens.ts';

gsap.registerPlugin(ScrollTrigger);

/**
 * Start Lenis smooth scrolling wired to GSAP ScrollTrigger using the exact spec pattern.
 * Does not start when Calm mode or prefers-reduced-motion is active.
 * Returns a cleanup function that disconnects the ticker and destroys Lenis.
 */
export function mountLenis(calm: boolean): () => void {
  if (typeof window === 'undefined' || calm) return () => {};
  const reduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (reduced) return () => {};

  ensureMotionTokens();

  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  const onTick = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(onTick);
    lenis.destroy();
  };
}
