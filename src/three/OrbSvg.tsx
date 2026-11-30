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
 * LCP-safe inline SVG voice orb placeholder & reduced-motion / fallback renderer.
 * Displays decorative SVG (aria-hidden) plus explicit text status and static progress bars.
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
      ? '#F3C969'
      : state === 'saved'
        ? '#3DD6C0'
        : '#FF8F1F';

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
            <stop offset="0%" stopColor={ringColor} stopOpacity="0.45" />
            <stop offset="65%" stopColor="#3DD6C0" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0C1024" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="110" cy="110" r="104" fill="url(#ks-svg-orb-glow)" />
        <circle cx="110" cy="110" r="78" stroke={ringColor} strokeWidth="2.5" strokeOpacity="0.65" />
        <circle cx="110" cy="110" r="56" stroke="#3DD6C0" strokeWidth="2" strokeDasharray="6 6" />
        <circle cx="110" cy="110" r="34" fill="#151B3A" stroke={ringColor} strokeWidth="3" />
        <path
          d="M95 110h6l4-10 5 20 5-14 4 4h6"
          stroke={ringColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {(showStaticStatus || calm) && (
        <div className="flex w-44 flex-col items-center gap-1 text-center">
          <span className="text-xs font-semibold text-[var(--paper)]">{statusText}</span>
          {progressPct !== null && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--ink)]">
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
