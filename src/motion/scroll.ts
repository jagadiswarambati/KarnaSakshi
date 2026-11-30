import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DURATIONS_S, EASINGS, SplitText, ensureMotionTokens } from './tokens.ts';

gsap.registerPlugin(ScrollTrigger, Flip);

interface ScrollController {
  scrollToMomentStep: (index: number) => void;
  cleanup: () => void;
}

/**
 * Mount the three gsap.matchMedia branches for landing-page scroll storytelling.
 * Wide motion-ok: pinned Problem (#problem) and horizontal Moment (#moment), plus
 * Hero parallax, Privacy circles, Trust strike, Ledger Flip + tickers, Roadmap line.
 * Narrow motion-ok: no pinning, 200 ms fade-in on enter.
 * Reduced motion / Calm mode: zero scroll animations; all content immediately visible.
 */
export function mountLandingScroll({
  root,
  calm,
  onMomentStep,
}: {
  root: HTMLElement | null;
  calm: boolean;
  onMomentStep: (stepIndex: number) => void;
}): ScrollController {
  if (!root || typeof window === 'undefined' || calm) {
    return { scrollToMomentStep: () => {}, cleanup: () => {} };
  }

  ensureMotionTokens();
  const mm = gsap.matchMedia();
  let momentSt: ScrollTrigger | null = null;
  let lastStep = -1;

  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    const ctx = gsap.context(() => {
      // 1. Hero parallax
      gsap.to('.ks-hero-orb', {
        y: -48,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      // 2. Problem scene: pin, end +=250%, scrub 0.8, anticipatePin 1
      const problemTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#problem',
          start: 'top top',
          end: '+=250%',
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
        },
      });
      problemTl
        .from('.ks-prob-counter', { drawSVG: '0%', duration: 0.25 }, 0)
        .from('.ks-prob-opt-0', { x: 24, opacity: 0.72, duration: 0.12 }, 0.25)
        .to('.ks-prob-opt-0', { opacity: 0.72, duration: 0.08 }, 0.37)
        .from('.ks-prob-opt-1', { x: 24, opacity: 0.72, duration: 0.12 }, 0.45)
        .from('.ks-prob-crack', { drawSVG: '0%', duration: 0.1 }, 0.52)
        .to('.ks-prob-opt-1', { opacity: 0.72, duration: 0.08 }, 0.57)
        .from('.ks-prob-opt-2', { x: 24, opacity: 0.72, duration: 0.12 }, 0.65)
        .to('.ks-prob-opt-2', { opacity: 0.72, duration: 0.08 }, 0.77)
        .from('.ks-prob-closing', { y: 12, opacity: 0, duration: 0.15 }, 0.85);

      // 3. 5-second moment: horizontal scroll, end +=400%, scrub 0.7
      const track = root.querySelector<HTMLElement>('.ks-moment-track');
      const cards = gsap.utils.toArray<HTMLElement>('.ks-moment-step', root);
      if (track && cards.length > 1) {
        const tween = gsap.to(cards, {
          xPercent: -100 * (cards.length - 1),
          ease: 'none',
          scrollTrigger: {
            trigger: '#moment',
            start: 'top top',
            end: '+=400%',
            pin: true,
            scrub: 0.7,
            onUpdate: (self) => {
              const idx = Math.min(
                cards.length - 1,
                Math.max(0, Math.round(self.progress * (cards.length - 1)))
              );
              if (idx !== lastStep) {
                lastStep = idx;
                onMomentStep(idx);
              }
            },
          },
        });
        momentSt = tween.scrollTrigger ?? null;
      }

      // 4. Privacy circles: play once on enter top 70%
      gsap.fromTo(
        '.ks-priv-wave',
        { scale: 0.25, opacity: 0.85, transformOrigin: 'center center' },
        {
          scale: 1.25,
          opacity: 0,
          duration: 1.6,
          ease: EASINGS.out,
          stagger: 0.35,
          repeat: -1,
          repeatDelay: 0.6,
          scrollTrigger: {
            trigger: '#privacy',
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // 5. Trust strike-through: DrawSVG 0.5 s power3.out at top 65%
      const trustSplit = SplitText.create('#trust-heading', { type: 'lines' });
      gsap.from(trustSplit.lines, {
        y: 18,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: EASINGS.out,
        scrollTrigger: { trigger: '#trust', start: 'top 65%' },
      });
      gsap.from('.ks-trust-strike', {
        drawSVG: '0%',
        duration: 0.5,
        ease: EASINGS.out,
        scrollTrigger: { trigger: '#trust', start: 'top 65%' },
      });

      // 6. Ledger Flip + number tickers (0.9 s power3.out)
      const slipEl = root.querySelector<HTMLElement>('.ks-ledger-slip');
      if (slipEl) {
        const flipState = Flip.getState(slipEl);
        gsap.from(slipEl, {
          y: 16,
          duration: 0.5,
          ease: EASINGS.out,
          scrollTrigger: {
            trigger: '#ledger',
            start: 'top 60%',
            once: true,
            onEnter: () => {
              Flip.from(flipState, { duration: 0.5, ease: EASINGS.out, simple: true });
            },
          },
        });
      }
      for (const ticker of gsap.utils.toArray<HTMLElement>('.ks-ledger-ticker', root)) {
        const targetVal = Number(ticker.dataset.target ?? '0');
        const counter = { val: 0 };
        gsap.to(counter, {
          val: targetVal,
          duration: DURATIONS_S.dur5,
          ease: EASINGS.out,
          snap: { val: 1 },
          scrollTrigger: { trigger: '#ledger', start: 'top 60%', once: true },
          onUpdate: () => {
            ticker.textContent = `₹${Math.round(counter.val)}`;
          },
        });
      }

      // 7. Roadmap vertical DrawSVG line (scrub 0.5)
      gsap.from('.ks-roadmap-line', {
        drawSVG: '0%',
        ease: 'none',
        scrollTrigger: {
          trigger: '#roadmap',
          start: 'top 75%',
          end: 'bottom 40%',
          scrub: 0.5,
        },
      });
    }, root);

    return () => ctx.revert();
  });

  mm.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', () => {
    // Progressive section reveals are handled by IntersectionObserver + CSS transitions in HomePage.
    const ctx = gsap.context(() => {
      gsap.from('.ks-trust-strike', {
        drawSVG: '0%',
        duration: 0.45,
        ease: EASINGS.out,
        scrollTrigger: { trigger: '#trust', start: 'top 78%', once: true },
      });
      gsap.from('.ks-roadmap-line', {
        drawSVG: '0%',
        ease: 'none',
        scrollTrigger: { trigger: '#roadmap', start: 'top 80%', end: 'bottom 45%', scrub: 0.4 },
      });
    }, root);
    return () => ctx.revert();
  });

  mm.add('(prefers-reduced-motion: reduce)', () => {
    // No scroll animation; everything stays completely visible.
  });

  return {
    scrollToMomentStep(index: number) {
      onMomentStep(index);
      if (!momentSt) return;
      const ratio = Math.max(0, Math.min(1, index / 4));
      const targetY = momentSt.start + (momentSt.end - momentSt.start) * ratio;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    cleanup: () => {
      mm.revert();
    },
  };
}
