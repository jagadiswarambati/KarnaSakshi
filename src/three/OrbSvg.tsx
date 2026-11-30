import type { VoiceOrbInput, VoiceOrbState } from './orbTypes.ts';

const DEFAULT_LABELS: Record<VoiceOrbState, string> = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Checking alerts',
  speaking: 'Speaking',
  'confirm-waiting': 'Waiting for haan',
  saved: 'Saved',
};

/**
 * LCP-safe inline SVG voice orb placeholder & reduced-motion / fallback renderer
 * styled in the pure-white Google 4-color palette with gentle orbit markers when motion is allowed.
 */
export function OrbSvg({
  state,
  confirmRemainingSec = 15,
  confirmTotalSec = 15,
  undoRemainingSec = 10,
  undoTotalSec = 10,
  calm = false,
  sizePx = 192,
  statusLabels = DEFAULT_LABELS,
  showStaticStatus = false,
}: VoiceOrbInput & { showStaticStatus?: boolean }) {
  const ringColor =
    state === 'confirm-waiting'
      ? 'var(--g-yellow, #FBBC04)'
      : state === 'saved'
        ? 'var(--g-green, #137333)'
        : state === 'listening'
          ? 'var(--g-red, #C5221F)'
          : 'var(--g-blue, #1967D2)';

  const secondaryColor =
    state === 'saved'
      ? 'var(--g-blue, #1967D2)'
      : 'var(--g-green, #137333)';

  const statusText =
    state === 'confirm-waiting'
      ? `${statusLabels['confirm-waiting']}: ${confirmRemainingSec} s`
      : state === 'saved'
        ? `${statusLabels.saved}: ${undoRemainingSec} s`
        : statusLabels[state];

  const progressPct =
    state === 'confirm-waiting'
      ? Math.max(0, Math.min(100, (confirmRemainingSec / Math.max(1, confirmTotalSec)) * 100))
      : state === 'saved'
        ? Math.max(0, Math.min(100, (undoRemainingSec / Math.max(1, undoTotalSec)) * 100))
        : null;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width={sizePx}
        height={sizePx}
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="max-w-full"
      >
        <defs>
          <radialGradient id="ks-svg-orb-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E8F0FE" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#E6F4EA" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="110" cy="110" r="102" fill="url(#ks-svg-orb-glow)" />
        <g className={calm ? undefined : 'ks-orbit-ring'}>
          <circle cx="110" cy="110" r="82" stroke="var(--border, #DADCE0)" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="110" cy="28" r="5" fill="var(--g-blue, #1967D2)" />
          <circle cx="192" cy="110" r="4.5" fill="var(--g-red, #C5221F)" />
          <circle cx="110" cy="192" r="5" fill="var(--g-yellow, #FBBC04)" />
          <circle cx="28" cy="110" r="4.5" fill="var(--g-green, #137333)" />
        </g>
        <circle cx="110" cy="110" r="64" stroke={ringColor} strokeWidth="2.5" strokeOpacity="0.8" />
        <circle cx="110" cy="110" r="50" stroke={secondaryColor} strokeWidth="2" strokeDasharray="7 5" />
        <circle cx="110" cy="110" r="36" fill="var(--bg, #FFFFFF)" stroke={ringColor} strokeWidth="3.5" />
        <path
          d="M95 110h6l4-10 5 20 5-14 4 4h6"
          stroke={ringColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {(showStaticStatus || calm) && (
        <div className="flex w-44 flex-col items-center gap-1 text-center">
          <span className="text-xs font-semibold text-[var(--text)]">{statusText}</span>
          {progressPct !== null && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
              <div
                className="h-full"
                style={{ width: `${progressPct}%`, backgroundColor: ringColor }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
