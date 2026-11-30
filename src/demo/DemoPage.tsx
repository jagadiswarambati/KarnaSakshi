import { Command as CommandIcon, Eye, EyeOff, Headphones, HelpCircle, Volume2 } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary.tsx';
import { useAnnounce } from '../components/LiveRegion.tsx';
import { Toggle } from '../components/Toggle.tsx';
import { CONFIRM_TIMEOUT_MS, UNDO_TIMEOUT_MS } from '../engine/core.js';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';
import { AlertFeed } from './AlertFeed.tsx';
import { AnswerCard } from './AnswerCard.tsx';
import type { PaletteAction } from './CommandPalette.tsx';
import { Hud } from './Hud.tsx';
import { LedgerPanel } from './LedgerPanel.tsx';
import { ReceiptCard } from './ReceiptCard.tsx';
import { SaveSheet } from './SaveSheet.tsx';
import { ShortcutsModal } from './ShortcutsModal.tsx';
import { TranscriptBox } from './TranscriptBox.tsx';
import { Trigger } from './Trigger.tsx';
import { UndoRing } from './UndoRing.tsx';
import { VoiceConfirmCard } from './VoiceConfirmCard.tsx';
import { useDemoController } from './useDemoController.ts';
import { VoiceOrb } from '../three/VoiceOrb.tsx';

const LazyCommandPalette = lazy(() => import('./CommandPalette.tsx'));

interface DemoPageProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

/**
 * Voice-first Live Demo (/demo) wired through src/engine/runner.ts and src/logic/interpret.js.
 */
export function DemoPage({ t, lang, onNavigate }: DemoPageProps) {
  const ctrl = useDemoController(t);
  const announce = useAnnounce();
  const [typedInput, setTypedInput] = useState('');
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const shortcutsBtnRef = useRef<HTMLButtonElement>(null);
  const demoRootRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Record<'alerts' | 'ledger' | 'receipt', HTMLButtonElement | null>>({
    alerts: null,
    ledger: null,
    receipt: null,
  });

  useEffect(() => {
    const fine =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: fine)').matches ?? false);
    if (ctrl.settings.calm || !fine) return;
    let cancelled = false;
    let cleanup: (() => void) | null = null;
    void import('../motion/micro.ts').then((mod) => {
      if (cancelled) return;
      cleanup = mod.attachFinePointerMicro(demoRootRef.current, ctrl.settings.calm);
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [ctrl.settings.calm]);

  const { engineState } = ctrl.snapshot;
  const { privateMode, showFigures } = ctrl.settings;
  const storageBlocked = ctrl.snapshot.storageBlocked || ctrl.settings.storageBlocked;
  const tabOrder = ['alerts', 'ledger', 'receipt'] as const;

  const paletteActions: PaletteAction[] = [
    { id: 'private', label: t.shortcuts.privateKey, shortcut: 'P', onRun: ctrl.settings.togglePrivateMode },
    { id: 'figures', label: t.shortcuts.figuresKey, shortcut: 'F', onRun: ctrl.settings.toggleShowFigures },
    { id: 'mute', label: t.shortcuts.muteKey, shortcut: 'M', onRun: ctrl.settings.toggleMute },
    { id: 'calm', label: t.shortcuts.calmKey, shortcut: 'C', onRun: ctrl.settings.toggleCalm },
    { id: 'ledger', label: t.shortcuts.ledgerKey, shortcut: 'L', onRun: () => ctrl.setActiveTab('ledger') },
    { id: 'replay', label: t.shortcuts.replayKey, shortcut: 'R', onRun: ctrl.replay },
    { id: 'shortcuts', label: t.shortcuts.helpKey, shortcut: '?', onRun: () => ctrl.setShortcutsOpen(true) },
  ];

  return (
    <main ref={demoRootRef} id="main-content" tabIndex={-1} className="mx-auto max-w-6xl space-y-6 px-4 py-6 pb-24" lang={lang}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-bold text-[var(--text)]" style={{ fontSize: 'var(--step-2)' }}>
          {t.demo.heading}
        </h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => ctrl.setPaletteOpen(true)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface)]"
          >
            <CommandIcon size={16} aria-hidden="true" />
            <span>{t.shortcuts.paletteLabel}</span>
          </button>
          <button
            ref={shortcutsBtnRef}
            type="button"
            onClick={() => ctrl.setShortcutsOpen(true)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface)]"
          >
            <HelpCircle size={16} aria-hidden="true" />
            <span>{t.shortcuts.openLabel}</span>
          </button>
        </div>
      </div>

      {storageBlocked && (
        <p role="status" className="rounded-[var(--r-sm)] border border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-4 py-3 text-sm font-medium text-[var(--g-yellow-ink)]">
          {t.errors.storageBlocked}
        </p>
      )}
      {ctrl.snapshot.corruptRecovered && (
        <p role="status" className="rounded-[var(--r-sm)] border border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-4 py-3 text-sm font-medium text-[var(--g-yellow-ink)]">
          {t.demo.corruptNotice}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <Toggle
          pressed={privateMode}
          onToggle={() => {
            ctrl.settings.togglePrivateMode();
            announce(`${t.settings.privateModeShort}: ${!privateMode ? t.settings.on : t.settings.off}`);
          }}
          label={`${t.demo.privateMode}: ${privateMode ? t.settings.on : t.settings.off}`}
        />
        <Toggle
          pressed={showFigures}
          onToggle={() => {
            ctrl.settings.toggleShowFigures();
            announce(`${t.settings.showFigures}: ${!showFigures ? t.settings.on : t.settings.off}`);
          }}
          label={`${t.demo.showFigures}: ${showFigures ? t.settings.on : t.settings.off}`}
        />
        <button
          type="button"
          onClick={ctrl.replay}
          disabled={!ctrl.snapshot.lastSpeech || !privateMode}
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface)] disabled:opacity-50"
        >
          <Volume2 size={16} aria-hidden="true" />
          <span>{t.demo.replayBtn}</span>
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
          {privateMode ? <Headphones size={14} aria-hidden="true" /> : showFigures ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
          <span>{privateMode ? t.settings.privateMode : showFigures ? t.settings.showFigures : t.demo.amountHidden}</span>
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-6">
          <VoiceConfirmCard
            state={ctrl.voiceConfirm}
            privateMode={privateMode}
            showFigures={showFigures}
            lang={lang}
            onAccept={ctrl.acceptVoiceTranscript}
            onReject={ctrl.rejectVoiceTranscript}
            onCancel={ctrl.cancelVoiceConfirm}
            onRetrySpeak={() => void ctrl.startListening()}
            t={t}
          />

          <AnswerCard
            result={ctrl.snapshot.claimResult}
            answerText={ctrl.snapshot.answerText}
            showFigures={showFigures}
            nowMs={ctrl.nowMs}
            t={t}
          />

          <TranscriptBox
            interimText={ctrl.interimText}
            finalText={ctrl.finalText}
            showFigures={showFigures}
            t={t}
          />

          {engineState.undoEntryId && (
            <UndoRing
              undoMs={ctrl.snapshot.undoMs}
              undoStartedAt={ctrl.snapshot.undoStartedAt}
              nowMs={ctrl.nowMs}
              onWapas={() => ctrl.submitText('wapas')}
              t={t}
            />
          )}

          <div className="ks-panel space-y-4 p-5">
            <div className="flex justify-center">
              <VoiceOrb
                state={ctrl.orbState}
                micLevelDb={ctrl.meter.levelDb}
                ttsBoundaryTick={ctrl.ttsBoundaryTick}
                confirmRemainingSec={
                  ctrl.snapshot.confirmStartedAt && ctrl.snapshot.confirmMs
                    ? Math.max(
                        0,
                        Math.ceil(
                          (ctrl.snapshot.confirmMs - (ctrl.nowMs - ctrl.snapshot.confirmStartedAt)) /
                            1000
                        )
                      )
                    : Math.round(CONFIRM_TIMEOUT_MS / 1000)
                }
                confirmTotalSec={Math.round((ctrl.snapshot.confirmMs ?? CONFIRM_TIMEOUT_MS) / 1000)}
                undoRemainingSec={
                  ctrl.snapshot.undoStartedAt && ctrl.snapshot.undoMs
                    ? Math.max(
                        0,
                        Math.ceil(
                          (ctrl.snapshot.undoMs - (ctrl.nowMs - ctrl.snapshot.undoStartedAt)) / 1000
                        )
                      )
                    : Math.round(UNDO_TIMEOUT_MS / 1000)
                }
                undoTotalSec={Math.round((ctrl.snapshot.undoMs ?? UNDO_TIMEOUT_MS) / 1000)}
                calm={ctrl.settings.calm}
                highContrast={ctrl.settings.highContrast}
                sizePx={148}
                statusLabels={t.demo.orbStates}
              />
            </div>

            <Trigger
              buttonRef={triggerBtnRef}
              listening={ctrl.listening}
              onStartListening={() => void ctrl.startListening()}
              onStopListening={ctrl.stopListening}
              t={t}
            />

            {ctrl.earconCaption && (
              <p aria-hidden="true" className="text-center text-xs text-[var(--muted)]">
                {ctrl.earconCaption}
              </p>
            )}
            {ctrl.sttError && (
              <p role="status" className="rounded-[var(--r-sm)] border border-[var(--g-red)] bg-[var(--g-red-soft)] px-3 py-2 text-sm font-medium text-[var(--g-red-ink)]">
                {ctrl.sttError}
              </p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ctrl.submitText(typedInput);
                setTypedInput('');
              }}
              className="space-y-2"
            >
              <label htmlFor="typed-utterance" className="block text-sm font-medium text-[var(--muted)]">
                {t.demo.typeLabel}
              </label>
              <div className="flex gap-2">
                <input
                  id="typed-utterance"
                  type="text"
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  placeholder={t.demo.typePlaceholder}
                  className="min-h-12 min-w-0 flex-1 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 text-[var(--text)] placeholder:text-[var(--muted)]"
                />
                <button
                  type="submit"
                  className="min-h-12 rounded-[var(--r-sm)] bg-[var(--g-blue)] px-5 font-bold text-[var(--on-accent)] hover:bg-[var(--g-blue-ink)]"
                >
                  {t.demo.sendBtn}
                </button>
              </div>
            </form>
            <p className="text-xs text-[var(--muted)]">{t.settings.speechNotice}</p>
          </div>
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-6">
          <div role="tablist" aria-label={t.demo.tabListLabel} className="flex flex-wrap gap-2">
            {tabOrder.map((tab, idx) => {
              const label =
                tab === 'alerts' ? t.demo.tabAlerts : tab === 'ledger' ? t.demo.tabLedger : t.demo.tabReceipt;
              const selected = ctrl.activeTab === tab;
              return (
                <button
                  key={tab}
                  ref={(el) => {
                    tabRefs.current[tab] = el;
                  }}
                  id={`tab-${tab}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`panel-${tab}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => ctrl.setActiveTab(tab)}
                  onKeyDown={(e) => {
                    let nextIdx: number | null = null;
                    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabOrder.length;
                    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabOrder.length) % tabOrder.length;
                    else if (e.key === 'Home') nextIdx = 0;
                    else if (e.key === 'End') nextIdx = tabOrder.length - 1;
                    if (nextIdx === null) return;
                    const nextTab = tabOrder[nextIdx];
                    if (!nextTab) return;
                    e.preventDefault();
                    ctrl.setActiveTab(nextTab);
                    tabRefs.current[nextTab]?.focus();
                  }}
                  className={`min-h-12 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                    selected
                      ? 'border-[var(--g-blue)] bg-[var(--g-blue)] text-[var(--on-accent)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div
            id={`panel-${ctrl.activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${ctrl.activeTab}`}
          >
            {ctrl.activeTab === 'alerts' && (
              <AlertFeed
                alerts={engineState.alerts}
                ignoredCount={ctrl.ignoredCount}
                showFigures={showFigures}
                nowMs={ctrl.nowMs}
                onAddPreset={(preset) => ctrl.addPreset(preset.buildRaw(Date.now()))}
                t={t}
              />
            )}

            {ctrl.activeTab === 'ledger' && (
              <LedgerPanel
                ledger={engineState.ledger}
                showFigures={showFigures}
                onReset={ctrl.resetLedger}
                onOpenHistory={() => onNavigate('/history')}
                t={t}
              />
            )}

            {ctrl.activeTab === 'receipt' && (
              <ReceiptCard receipt={engineState.lastReceipt} showFigures={showFigures} t={t} />
            )}
          </div>

          <Hud
            meter={ctrl.meter}
            meterUnavailable={ctrl.meterUnavailable}
            recognitionLang={ctrl.settings.recognitionLang}
            confidence={ctrl.confidence}
            answerStartMs={ctrl.snapshot.answerStartMs}
            noisyShopOn={ctrl.noisyShopOn}
            noisyNote={ctrl.noisyNote}
            onToggleNoisyShop={ctrl.toggleNoisyShop}
            t={t}
          />
        </div>
      </div>

      <SaveSheet
        open={engineState.phase === 'AWAIT_CONFIRM'}
        pendingEntry={engineState.pendingEntry}
        confirmMs={ctrl.snapshot.confirmMs}
        confirmStartedAt={ctrl.snapshot.confirmStartedAt}
        nowMs={ctrl.nowMs}
        showFigures={showFigures}
        onHaan={() => ctrl.submitText('haan')}
        onNahi={() => ctrl.submitText('nahi')}
        returnFocusTo={triggerBtnRef}
        t={t}
      />

      <ShortcutsModal
        open={ctrl.shortcutsOpen}
        onClose={() => ctrl.setShortcutsOpen(false)}
        returnFocusTo={shortcutsBtnRef}
        t={t}
      />

      {ctrl.paletteOpen && (
        <ErrorBoundary
          fallback={
            <div
              role="status"
              className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-[var(--r-md)] border-2 border-[var(--g-red)] bg-[var(--g-red-soft)] px-4 py-3 text-sm text-[var(--text)] shadow-lg"
            >
              <span>{t.errors.chunkFailed}</span>
              <button
                type="button"
                onClick={() => ctrl.setPaletteOpen(false)}
                className="min-h-12 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-semibold text-[var(--text)]"
              >
                {t.shortcuts.close}
              </button>
            </div>
          }
        >
          <Suspense fallback={null}>
            <LazyCommandPalette
              open={ctrl.paletteOpen}
              onOpenChange={ctrl.setPaletteOpen}
              actions={paletteActions}
              t={t}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </main>
  );
}

export default DemoPage;
