import { Mic, Square } from 'lucide-react';
import { useEffect, useRef, type RefObject } from 'react';
import type { Catalogue } from '../i18n/index.ts';

interface TriggerProps {
  buttonRef: RefObject<HTMLButtonElement | null>;
  listening: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  t: Catalogue;
}

const HOLD_THRESHOLD_MS = 250;

/**
 * Primary round voice trigger (clamp(96px, 28vw, 160px)) supporting both
 * press-and-hold (>= 250 ms) and tap-to-toggle (< 250 ms), plus Space key parity.
 */
export function Trigger({
  buttonRef,
  listening,
  onStartListening,
  onStopListening,
  t,
}: TriggerProps) {
  const downAtRef = useRef<number | null>(null);
  const startedByPressRef = useRef(false);
  const pointerDownActiveRef = useRef(false);

  const handlePressStart = () => {
    if (listening) {
      startedByPressRef.current = false;
      downAtRef.current = performance.now();
      return;
    }
    downAtRef.current = performance.now();
    startedByPressRef.current = true;
    onStartListening();
  };

  const handlePressEnd = () => {
    const downAt = downAtRef.current;
    downAtRef.current = null;
    if (downAt === null) return;
    const heldMs = performance.now() - downAt;
    if (!startedByPressRef.current) {
      // Second tap toggles listening off.
      onStopListening();
      return;
    }
    startedByPressRef.current = false;
    if (heldMs >= HOLD_THRESHOLD_MS) {
      // Push-to-talk release stops recognition.
      onStopListening();
    }
  };

  const pressHandlersRef = useRef({ handlePressStart, handlePressEnd });
  pressHandlersRef.current = { handlePressStart, handlePressEnd };

  useEffect(() => {
    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      if (e.ctrlKey || e.altKey || e.metaKey || isEditable(e.target)) return;
      e.preventDefault();
      pressHandlersRef.current.handlePressStart();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      if (isEditable(e.target) || downAtRef.current === null) return;
      e.preventDefault();
      pressHandlersRef.current.handlePressEnd();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <button
        ref={buttonRef}
        type="button"
        aria-label={t.demo.triggerLabel}
        aria-pressed={listening}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          pointerDownActiveRef.current = true;
          try {
            // Synthetic PointerEvents may lack an active pointerId in browser tests.
            e.currentTarget.setPointerCapture?.(e.pointerId);
          } catch {
            // Ignore missing active pointer id on synthetic pointer events.
          }
          handlePressStart();
        }}
        onPointerUp={() => handlePressEnd()}
        onPointerCancel={() => {
          downAtRef.current = null;
          startedByPressRef.current = false;
          pointerDownActiveRef.current = false;
        }}
        onClick={() => {
          if (pointerDownActiveRef.current) {
            pointerDownActiveRef.current = false;
            return;
          }
          // Keyboard Enter and screen-reader browse-mode activations arrive as click without pointerdown.
          if (listening) {
            onStopListening();
          } else {
            onStartListening();
          }
        }}
        className={`flex items-center justify-center rounded-full border-4 font-bold shadow-lg transition-colors select-none ${
          listening
            ? 'border-[var(--g-red-ink)] bg-[var(--g-red)] text-[var(--on-accent)]'
            : 'border-[var(--g-blue-soft)] bg-[var(--g-blue)] text-[var(--on-accent)] hover:bg-[var(--g-blue-ink)]'
        }`}
        style={{
          width: 'clamp(96px, 28vw, 160px)',
          height: 'clamp(96px, 28vw, 160px)',
        }}
      >
        {listening ? <Square size={36} aria-hidden="true" /> : <Mic size={40} aria-hidden="true" />}
      </button>
      <p className="text-center text-sm text-[var(--muted)]">
        {listening ? t.demo.triggerListening : t.demo.triggerHoldHint}
      </p>
    </div>
  );
}
