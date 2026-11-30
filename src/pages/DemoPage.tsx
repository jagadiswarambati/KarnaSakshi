import { useEffect, useRef, useState } from 'react';
import { useAnnounce } from '../components/LiveRegion.tsx';
import { Toggle } from '../components/Toggle.tsx';
import {
  formatAge,
  init,
  presentClaim,
  presentKey,
  reduce,
  sanitizeAlert,
  type ClaimResult,
  type EngineState,
  type SanitizedAlert,
} from '../engine/core.js';
import { useSettings } from '../engine/settings.tsx';
import { SIMULATED_PRESETS, type PresetOption } from '../data/mock-alerts.ts';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';

interface DemoPageProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

interface BrowserSpeechRecognition {
  lang: string;
  maxAlternatives: number;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

/**
 * Interactive Live Demo ('/demo') wired directly to the pure core.js engine.
 */
export function DemoPage({ t, lang, onNavigate }: DemoPageProps) {
  const {
    privateMode,
    showFigures,
    canDisclose,
    recognitionLang,
    storageBlocked,
    togglePrivateMode,
    toggleShowFigures,
  } = useSettings();
  const announce = useAnnounce();

  const [engineState, setEngineState] = useState<EngineState>(() => init({ lang }));
  const [ignoredCount, setIgnoredCount] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [claimResult, setClaimResult] = useState<ClaimResult | null>(null);
  const [typedInput, setTypedInput] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const [copied, setCopied] = useState(false);

  const timersRef = useRef<{ confirm: number | null; undo: number | null }>({
    confirm: null,
    undo: null,
  });
  const prevCanDiscloseRef = useRef(canDisclose);
  const stateRef = useRef(engineState);
  stateRef.current = engineState;

  const clearTimer = (key: 'confirm' | 'undo') => {
    const id = timersRef.current[key];
    if (id !== null) {
      window.clearTimeout(id);
      timersRef.current[key] = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimer('confirm');
      clearTimer('undo');
    };
  }, []);

  const dispatchToEngine = (
    event: { type: 'UTTERANCE'; text: string } | { type: 'TIMEOUT'; key: 'confirm' | 'undo' },
    discloseOverride?: boolean
  ) => {
    const disclose = discloseOverride ?? canDisclose;
    const { state: nextState, effects } = reduce(stateRef.current, event, {
      now: Date.now(),
      canDisclose: disclose,
      lang,
    });
    stateRef.current = nextState;
    setEngineState(nextState);

    const lines: string[] = [];
    for (const eff of effects) {
      if (eff.type === 'SET_CLAIM_RESULT') {
        setClaimResult(eff.result);
      } else if (eff.type === 'SAY_CLAIM') {
        const presented = presentClaim(eff.result, disclose, Date.now(), lang);
        lines.push(presented.displayText);
      } else if (eff.type === 'SAY') {
        lines.push(presentKey(eff.key, eff.params, disclose, lang));
      } else if (eff.type === 'SCHEDULE') {
        clearTimer(eff.key);
        timersRef.current[eff.key] = window.setTimeout(() => {
          dispatchToEngine({ type: 'TIMEOUT', key: eff.key });
        }, eff.delayMs);
      } else if (eff.type === 'CANCEL') {
        clearTimer(eff.key);
      }
    }

    if (lines.length > 0) {
      const joined = lines.join(' ');
      setAnswerText(joined);
      announce(joined, {
        assertive: nextState.phase === 'AWAIT_CONFIRM',
        name: nextState.lastCustomerName,
      });
    }
  };

  // Privacy flip guard: cancel pending confirm immediately if canDisclose turns false.
  useEffect(() => {
    const wasAllowed = prevCanDiscloseRef.current;
    prevCanDiscloseRef.current = canDisclose;
    if (wasAllowed && !canDisclose && stateRef.current.phase === 'AWAIT_CONFIRM') {
      dispatchToEngine({ type: 'UTTERANCE', text: 'nahi' }, false);
    }
  });

  const handleAddPreset = (preset: PresetOption) => {
    const raw = preset.buildRaw(Date.now());
    const clean = sanitizeAlert(raw);
    if (!clean) {
      setIgnoredCount((c) => c + 1);
      return;
    }
    setEngineState((prev) => ({
      ...prev,
      alerts: [clean, ...prev.alerts],
    }));
  };

  const handleSendTyped = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = typedInput.trim();
    if (!trimmed) return;
    setTypedInput('');
    dispatchToEngine({ type: 'UTTERANCE', text: trimmed });
  };

  const handleVoiceClick = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const Ctor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Ctor) {
      setVoiceNotice(t.demo.voiceUnsupported);
      return;
    }
    setVoiceNotice('');
    const rec = new Ctor();
    rec.lang = recognitionLang;
    rec.maxAlternatives = 1;
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (ev) => {
      const transcript = ev.results[0]?.[0]?.transcript ?? '';
      if (transcript.trim()) {
        dispatchToEngine({ type: 'UTTERANCE', text: transcript });
      }
    };
    rec.onerror = () => {
      setVoiceNotice(t.demo.voiceUnsupported);
      setListening(false);
    };
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  };

  const renderAmount = (amount: number) =>
    canDisclose ? (
      <span>₹{amount}</span>
    ) : (
      <span aria-label={t.demo.amountHidden}>{t.demo.maskedPlaceholder}</span>
    );

  const visibleEntries = engineState.ledger.filter((entry) => !entry.voided);

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl space-y-8 px-4 py-8 pb-24" lang={lang}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[length:var(--step-3)] font-bold text-[var(--color-paper)]">
          {t.demo.heading}
        </h1>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex min-h-12 items-center rounded-full border border-[var(--color-muted)] px-4 py-2 text-sm text-[var(--color-paper)] no-underline hover:border-[var(--color-paper)]"
        >
          {t.nav.home}
        </a>
      </div>

      {storageBlocked && (
        <p role="status" className="rounded-[var(--r-sm)] border border-[var(--honey)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--honey)]">
          {t.errors.storageBlocked}
        </p>
      )}

      <section className="flex flex-wrap gap-3">
        <Toggle
          pressed={privateMode}
          onToggle={() => {
            togglePrivateMode();
            announce(`${t.settings.privateModeShort} ${!privateMode ? 'ON' : 'OFF'}`);
          }}
          label={`${t.demo.privateMode}: ${privateMode ? 'ON' : 'OFF'}`}
        />
        <Toggle
          pressed={showFigures}
          onToggle={() => {
            toggleShowFigures();
            announce(`${t.settings.showFigures} ${!showFigures ? 'ON' : 'OFF'}`);
          }}
          label={`${t.demo.showFigures}: ${showFigures ? 'ON' : 'OFF'}`}
        />
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="min-w-0 space-y-5 rounded-[var(--radius-md)] border border-[var(--color-raised)] bg-[var(--color-surface)] p-6">
          <h2 className="text-xl font-bold">{t.demo.answerTitle}</h2>

          <div
            className={`rounded-[var(--radius-md)] border p-4 ${
              claimResult?.status === 'LESS' || claimResult?.status === 'MORE'
                ? 'stripe-difference border-[var(--color-honey)]'
                : 'border-[var(--color-raised)] bg-[var(--color-ink)]'
            }`}
          >
            <p className="text-base text-[var(--color-paper)]">
              {answerText || t.demo.typeLabel}
            </p>
            {claimResult?.alert && (
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                {claimResult.alert.app} · {renderAmount(claimResult.alert.amount)} ·{' '}
                {canDisclose ? claimResult.alert.payerName : t.demo.amountHidden} ·{' '}
                {formatAge(claimResult.alert.ts)}
              </p>
            )}
          </div>

          {engineState.phase === 'AWAIT_CONFIRM' && (
            <div
              role="region"
              aria-label={t.demo.haanBtn}
              className="space-y-3 rounded-[var(--radius-md)] border-2 border-[var(--color-honey)] bg-[var(--color-raised)] p-4"
            >
              <p className="font-semibold text-[var(--color-honey)]">{answerText}</p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => dispatchToEngine({ type: 'UTTERANCE', text: 'haan' })}
                  className="min-h-12 flex-1 rounded-full bg-[var(--color-teal)] px-5 py-3 font-bold text-[var(--color-ink)]"
                >
                  {t.demo.haanBtn}
                </button>
                <button
                  type="button"
                  onClick={() => dispatchToEngine({ type: 'UTTERANCE', text: 'nahi' })}
                  className="min-h-12 flex-1 rounded-full border border-[var(--color-muted)] px-5 py-3 font-bold text-[var(--color-paper)]"
                >
                  {t.demo.nahiBtn}
                </button>
              </div>
            </div>
          )}

          {engineState.undoEntryId && (
            <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-teal)] bg-[var(--color-ink)] p-4">
              <span className="text-sm text-[var(--color-teal)]">{t.demo.wapasBtn}</span>
              <button
                type="button"
                onClick={() => dispatchToEngine({ type: 'UTTERANCE', text: 'wapas' })}
                className="min-h-12 rounded-full bg-[var(--color-teal)] px-5 py-2 font-bold text-[var(--color-ink)]"
              >
                {t.demo.wapasBtn}
              </button>
            </div>
          )}

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={handleVoiceClick}
              className="flex min-h-24 w-full items-center justify-center rounded-full bg-[var(--color-saffron)] px-6 py-4 text-lg font-bold text-[var(--color-ink)]"
            >
              {listening ? t.demo.listening : t.demo.voiceBtn}
            </button>
            {voiceNotice && <p className="text-sm text-[var(--color-honey)]">{voiceNotice}</p>}
          </div>

          <form onSubmit={handleSendTyped} className="space-y-2">
            <label htmlFor="typed-utterance" className="block text-sm text-[var(--color-muted)]">
              {t.demo.typeLabel}
            </label>
            <div className="flex gap-2">
              <input
                id="typed-utterance"
                type="text"
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder="Ramesh ne 250 diya?"
                className="min-h-12 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--color-muted)] bg-[var(--color-ink)] px-3 text-[var(--color-paper)]"
              />
              <button
                type="submit"
                className="min-h-12 rounded-[var(--radius-sm)] bg-[var(--color-paper)] px-5 font-bold text-[var(--color-ink)]"
              >
                {t.demo.sendBtn}
              </button>
            </div>
          </form>
        </section>

        <section className="min-w-0 space-y-6">
          <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--color-raised)] bg-[var(--color-surface)] p-6">
            <h2 className="text-xl font-bold">{t.demo.alertsTitle}</h2>
            <p className="text-sm text-[var(--color-muted)]">{t.demo.addPreset}:</p>
            <div className="flex flex-col gap-2">
              {SIMULATED_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleAddPreset(preset)}
                  className="min-h-12 rounded-[var(--radius-sm)] border border-[var(--color-raised)] bg-[var(--color-ink)] px-4 py-2 text-left text-sm text-[var(--color-paper)] hover:border-[var(--color-saffron)]"
                >
                  {t.demo[preset.labelKey]}
                </button>
              ))}
            </div>

            {ignoredCount > 0 && (
              <p className="rounded-[var(--radius-sm)] border border-[var(--color-raised)] px-3 py-2 text-sm text-[var(--color-muted)]">
                <s>{t.demo.ignoredTitle}</s> ({ignoredCount})
              </p>
            )}

            <ul className="space-y-2 pt-2">
              {engineState.alerts.map((al: SanitizedAlert) => (
                <li
                  key={al.id}
                  className="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--color-ink)] px-3 py-2 text-sm"
                >
                  <span>
                    {al.app} ({al.kind}) · {canDisclose ? al.payerName : t.demo.amountHidden}
                  </span>
                  <span className="font-semibold text-[var(--color-saffron)]">
                    {renderAmount(al.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="khata-slip space-y-3 rounded-[var(--radius-md)] border border-[var(--color-raised)] p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{t.demo.ledgerTitle}</h2>
              {visibleEntries.length > 0 && (
                <button
                  type="button"
                  onClick={() => setEngineState((prev) => ({ ...prev, ledger: [], lastReceipt: null }))}
                  className="min-h-12 rounded-full border border-[var(--color-muted)] px-4 py-1 text-xs text-[var(--color-paper)]"
                >
                  {t.demo.resetLedger}
                </button>
              )}
            </div>

            {visibleEntries.length === 0 ? (
              <p className="text-sm text-[var(--color-muted)]">{t.demo.ledgerEmpty}</p>
            ) : (
              <ul className="space-y-2">
                {visibleEntries.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between border-b border-[var(--color-surface)] py-2"
                  >
                    <span>{canDisclose ? entry.name : t.demo.amountHidden}</span>
                    <span className="font-bold text-[var(--color-honey)]">
                      {renderAmount(entry.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {engineState.lastReceipt && (
              <div className="mt-4 space-y-2 rounded-[var(--radius-sm)] bg-[var(--color-ink)] p-4">
                <h3 className="text-sm font-bold text-[var(--color-teal)]">
                  {t.demo.receiptTitle}
                </h3>
                <pre className="whitespace-pre-wrap text-sm text-[var(--color-paper)]">
                  {canDisclose ? engineState.lastReceipt : t.demo.amountHidden}
                </pre>
                {canDisclose && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        // Clipboard API may be unavailable on insecure contexts.
                        await navigator.clipboard.writeText(engineState.lastReceipt ?? '');
                        setCopied(true);
                      } catch {
                        setCopied(false);
                      }
                    }}
                    className="min-h-12 rounded-full bg-[var(--color-teal)] px-4 py-2 text-sm font-bold text-[var(--color-ink)]"
                  >
                    {copied ? '✓' : t.demo.copyReceipt}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
