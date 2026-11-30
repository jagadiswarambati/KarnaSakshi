import gsap from 'gsap';
import { DURATIONS_S, EASINGS, ensureMotionTokens } from './tokens.ts';

/**
 * Attach fine-pointer micro-interactions inside `root`:
 * - [data-magnetic]: magnetic pull up to 12 px, returning in 320 ms power3.out
 * - [data-glow]: cursor-follow radial glow (240 px, saffron 12% opacity)
 * - [data-tilt]: hover tilt up to 6 deg max
 * Disabled automatically on coarse pointers, Calm mode, or reduced motion.
 */
export function attachFinePointerMicro(root: HTMLElement | null, calm: boolean): () => void {
  if (!root || typeof window === 'undefined' || calm) return () => {};
  const finePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (!finePointer || reduced) return () => {};

  ensureMotionTokens();
  const cleanups: Array<() => void> = [];

  for (const el of root.querySelectorAll<HTMLElement>('[data-magnetic]')) {
    let rect: DOMRect | null = null;
    const onEnter = () => {
      rect = el.getBoundingClientRect();
      el.style.willChange = 'transform';
    };
    const onMove = (e: PointerEvent) => {
      if (!rect) rect = el.getBoundingClientRect();
      const dx = Math.max(-12, Math.min(12, ((e.clientX - rect.left) / rect.width - 0.5) * 24));
      const dy = Math.max(-12, Math.min(12, ((e.clientY - rect.top) / rect.height - 0.5) * 24));
      gsap.to(el, { x: dx, y: dy, duration: 0.16, ease: EASINGS.out });
    };
    const onLeave = () => {
      rect = null;
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: DURATIONS_S.dur3,
        ease: EASINGS.out,
        onComplete: () => {
          el.style.willChange = 'auto';
        },
      });
    };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'transform,willChange' });
    });
  }

  for (const el of root.querySelectorAll<HTMLElement>('[data-glow]')) {
    let rect: DOMRect | null = null;
    const onEnter = () => {
      rect = el.getBoundingClientRect();
      el.style.setProperty('--glow-opacity', '1');
    };
    const onMove = (e: PointerEvent) => {
      if (!rect) rect = el.getBoundingClientRect();
      el.style.setProperty('--glow-x', `${Math.round(e.clientX - rect.left)}px`);
      el.style.setProperty('--glow-y', `${Math.round(e.clientY - rect.top)}px`);
    };
    const onLeave = () => {
      rect = null;
      el.style.setProperty('--glow-opacity', '0');
    };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.style.removeProperty('--glow-opacity');
    });
  }

  for (const el of root.querySelectorAll<HTMLElement>('[data-tilt]')) {
    let rect: DOMRect | null = null;
    const onEnter = () => {
      rect = el.getBoundingClientRect();
      el.style.willChange = 'transform';
    };
    const onMove = (e: PointerEvent) => {
      if (!rect) rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      gsap.to(el, {
        rotateY: Math.max(-6, Math.min(6, nx * 12)),
        rotateX: Math.max(-6, Math.min(6, -ny * 12)),
        transformPerspective: 800,
        duration: 0.2,
        ease: EASINGS.out,
      });
    };
    const onLeave = () => {
      rect = null;
      gsap.to(el, {
        rotateX: 0,
        rotateY: 0,
        duration: DURATIONS_S.dur3,
        ease: EASINGS.out,
        onComplete: () => {
          el.style.willChange = 'auto';
        },
      });
    };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'transform,willChange' });
    });
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}
