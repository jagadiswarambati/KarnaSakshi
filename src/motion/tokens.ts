import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { SplitText } from 'gsap/SplitText';

export const DURATIONS_MS = {
  dur1: 120,
  dur2: 200,
  dur3: 320,
  dur4: 600,
  dur5: 900,
} as const;

export const DURATIONS_S = {
  dur1: 0.12,
  dur2: 0.2,
  dur3: 0.32,
  dur4: 0.6,
  dur5: 0.9,
} as const;

export const EASINGS = {
  breath: 'sine.inOut',
  out: 'power3.out',
  inOut: 'expo.inOut',
} as const;

export const CSS_EASINGS = {
  breath: 'cubic-bezier(0.37, 0, 0.63, 1)',
  out: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
  inOut: 'cubic-bezier(1, 0, 0, 1)',
} as const;

let registered = false;

/**
 * Register core GSAP motion tokens, CustomEase, DrawSVG, MorphSVG, SplitText,
 * and sync duration/easing tokens to :root CSS variables.
 * ScrollTrigger, Flip, and ScrambleText are registered lazily by scroll/ledger modules.
 */
export function ensureMotionTokens(): void {
  if (registered) return;
  registered = true;

  gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin, SplitText, CustomEase);

  CustomEase.create('ks-breath', '0.37, 0, 0.63, 1');
  CustomEase.create('ks-out', '0.165, 0.84, 0.44, 1');
  CustomEase.create('ks-inOut', '1, 0, 0, 1');

  if (typeof document !== 'undefined') {
    const root = document.documentElement.style;
    root.setProperty('--dur-1', `${DURATIONS_MS.dur1}ms`);
    root.setProperty('--dur-2', `${DURATIONS_MS.dur2}ms`);
    root.setProperty('--dur-3', `${DURATIONS_MS.dur3}ms`);
    root.setProperty('--dur-4', `${DURATIONS_MS.dur4}ms`);
    root.setProperty('--dur-5', `${DURATIONS_MS.dur5}ms`);
    root.setProperty('--ease-breath', CSS_EASINGS.breath);
    root.setProperty('--ease-out', CSS_EASINGS.out);
    root.setProperty('--ease-inOut', CSS_EASINGS.inOut);
  }

  gsap.defaults({ overwrite: 'auto' });
}

export { CustomEase, DrawSVGPlugin, MorphSVGPlugin, SplitText };
