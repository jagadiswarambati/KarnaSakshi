import gsap from 'gsap';
import { SplitText, ensureMotionTokens } from './tokens.ts';

const EAR_OUTLINE_PATH =
  'M68 20 C44 14 26 32 28 56 c1 18 10 24 14 36 c3 9 15 10 20 2';

/**
 * Play the 2.8 s KarnaSakshi intro timeline (DrawSVG -> MorphSVG -> SplitText -> fade out).
 * Returns a cleanup function that reverts SplitText instances and kills the timeline.
 */
export function runIntroTimeline(
  overlayEl: HTMLElement,
  onComplete: () => void
): () => void {
  ensureMotionTokens();

  const hiSplit = SplitText.create('.ks-intro-hi', {
    type: 'chars,lines',
    mask: 'lines',
  });
  const enSplit = SplitText.create('.ks-intro-en', {
    type: 'chars,lines',
    mask: 'lines',
  });

  const tl = gsap.timeline({ onComplete });
  tl.fromTo(
    '.ks-intro-wave',
    { drawSVG: '0%' },
    { drawSVG: '100%', duration: 0.65, ease: 'power3.out' },
    0.1
  )
    .to(
      '.ks-intro-wave',
      { morphSVG: EAR_OUTLINE_PATH, duration: 0.45, ease: 'expo.inOut' },
      0.75
    )
    .from(
      hiSplit.chars,
      { y: '100%', stagger: 0.03, duration: 0.45, ease: 'power3.out' },
      1.2
    )
    .from(
      enSplit.chars,
      { y: '100%', stagger: 0.03, duration: 0.4, ease: 'power3.out' },
      1.5
    )
    .to(
      '.ks-intro-mark',
      { scale: 0.6, opacity: 0, duration: 0.65, ease: 'expo.inOut' },
      1.95
    )
    .to(
      overlayEl,
      { opacity: 0, duration: 0.65, ease: 'expo.inOut' },
      1.95
    );

  return () => {
    tl.kill();
    hiSplit.revert();
    enSplit.revert();
  };
}
