import { useCallback, useEffect, useRef, useState } from 'react';
import { createAmbientNoiseAdapter } from '../audio/ambient.ts';
import { createEarconAdapter } from '../audio/earcons.ts';
import { createHapticsAdapter } from '../audio/haptics.ts';
import { useAnnounce } from '../components/LiveRegion.tsx';
import { parseUtterance } from '../engine/core.js';
import { createRunner, type RunnerSnapshot } from '../engine/runner.ts';
import { useSettings } from '../engine/settings.tsx';
import type { Catalogue } from '../i18n/index.ts';
import type { MetaCommand } from '../logic/metaCommands.js';
import type { MicReading, SttAlternative } from '../ports.d.ts';
import { createMicAdapter } from '../voice/mic.ts';
import { createSttAdapter } from '../voice/stt.ts';
import { createTtsAdapter } from '../voice/tts.ts';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * Coordinates the runner, Web Speech STT/TTS, mic meter, earcons, haptics, and keyboard shortcuts.
 */
export function useDemoController(t: Catalogue) {
  const settings = useSettings();
  const announce = useAnnounce();

  const sttRef = useRef(createSttAdapter());
  const ttsRef = useRef(createTtsAdapter());
  const micRef = useRef(createMicAdapter());
  const earconRef = useRef(createEarconAdapter());
  const ambientRef = useRef(createAmbientNoiseAdapter());
  const hapticsRef = useRef(createHapticsAdapter());

  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [finalText, setFinalText] = useState('');
  const [sttError, setSttError] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [earconCaption, setEarconCaption] = useState('');
  const [meter, setMeter] = useState<MicReading>({ levelDb: -90, vadState: 'silence', floorDb: -60 });
  const [meterUnavailable, setMeterUnavailable] = useState(false);
  const [noisyShopOn, setNoisyShopOn] = useState(false);
  const [ignoredCount, setIgnoredCount] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [activeTab, setActiveTab] = useState<'alerts' | 'ledger' | 'receipt'>('alerts');
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [ttsSpeaking, setTtsSpeaking] = useState(false);
  const [ttsBoundaryTick, setTtsBoundaryTick] = useState(0);
  const [thinking, setThinking] = useState(false);

  const thinkingTimerRef = useRef<number | null>(null);
  const listenSeqRef = useRef(0);
  const unmountedRef = useRef(false);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const tRef = useRef(t);
  tRef.current = t;

  const announceToggle = useCallback(
    (label: string, nextOn: boolean) => {
      const cat = tRef.current;
      announce(`${label}: ${nextOn ? cat.settings.on : cat.settings.off}`);
    },
    [announce]
  );

  const handleMeta = useCallback(
    (cmd: MetaCommand) => {
      const s = settingsRef.current;
      const cat = tRef.current;
      if (cmd === 'private:on') {
        if (!s.privateMode) s.togglePrivateMode();
        announceToggle(cat.settings.privateModeShort, true);
      } else if (cmd === 'private:off') {
        if (s.privateMode) s.togglePrivateMode();
        announceToggle(cat.settings.privateModeShort, false);
      } else if (cmd === 'figures:on') {
        if (!s.showFigures) s.toggleShowFigures();
        announceToggle(cat.settings.showFigures, true);
      } else if (cmd === 'figures:off') {
        if (s.showFigures) s.toggleShowFigures();
        announceToggle(cat.settings.showFigures, false);
      } else if (cmd === 'mute') {
        if (!s.mute) s.toggleMute();
        announceToggle(cat.settings.sound, false);
      } else if (cmd === 'unmute') {
        if (s.mute) s.toggleMute();
        announceToggle(cat.settings.sound, true);
      } else if (cmd === 'ledger') {
        setActiveTab('ledger');
        announce(cat.demo.ledgerOpened);
      } else if (cmd === 'replay') {
        if (runnerRef.current?.getSnapshot().lastSpeech && s.privateMode) {
          runnerRef.current.replayLastSpeech();
          announce(cat.demo.replaying);
        } else {
          announce(cat.demo.nothingToReplay);
        }
      }
    },
    [announce, announceToggle]
  );

  const runnerRef = useRef<ReturnType<typeof createRunner> | null>(null);
  const getRunner = () => {
    if (!runnerRef.current) {
      runnerRef.current = createRunner(
        { privateMode: settings.privateMode, showFigures: settings.showFigures, lang: settings.lang },
        {
          tts: ttsRef.current,
          onMetaCommand: handleMeta,
          onAnnouncement: announce,
          onSoundCue: (cue) => {
            earconRef.current.play(cue);
            setEarconCaption(tRef.current.demo.earcons[cue]);
            hapticsRef.current.trigger(cue, settingsRef.current.calm);
          },
          onSpeakingChange: (speakingNow, boundaryTick = 0) => {
            setTtsSpeaking(speakingNow);
            if (speakingNow) {
              setThinking(false);
            }
            setTtsBoundaryTick((prev) => (boundaryTick > 0 ? prev + 1 : prev));
          },
          onStateChange: (snap) => {
            setSnapshot(snap);
            if (snap.engineState.lastReceipt && !snap.engineState.undoEntryId) {
              setActiveTab('receipt');
            }
          },
        }
      );
    }
    return runnerRef.current;
  };

  const [snapshot, setSnapshot] = useState<RunnerSnapshot>(() => getRunner().getSnapshot());

  useEffect(() => {
    earconRef.current.setMuted(settings.mute);
  }, [settings.mute]);

  useEffect(() => {
    runnerRef.current?.syncSettings({
      privateMode: settings.privateMode,
      showFigures: settings.showFigures,
      lang: settings.lang,
    });
  }, [settings.privateMode, settings.showFigures, settings.lang]);

  useEffect(() => {
    unmountedRef.current = false;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      unmountedRef.current = true;
      listenSeqRef.current += 1;
      window.clearInterval(id);
      if (thinkingTimerRef.current !== null) {
        window.clearTimeout(thinkingTimerRef.current);
        thinkingTimerRef.current = null;
      }
      sttRef.current.stop();
      micRef.current.stop();
      ambientRef.current.stop();
      earconRef.current.dispose();
      runnerRef.current?.dispose();
    };
  }, []);

  const stopListening = useCallback(() => {
    listenSeqRef.current += 1;
    sttRef.current.stop();
    micRef.current.stop();
    earconRef.current.setListening(false);
    setListening(false);
  }, []);

  const startListening = useCallback(async () => {
    const seq = ++listenSeqRef.current;
    earconRef.current.markGesture();
    if (ttsRef.current.isSpeaking()) ttsRef.current.cancel();
    setSttError('');
    setInterimText('');
    hapticsRef.current.trigger('trigger', settingsRef.current.calm);
    const chime = earconRef.current.play('listening');
    setEarconCaption(tRef.current.demo.earcons.listening);
    await chime.done;

    if (unmountedRef.current || seq !== listenSeqRef.current) return;

    announce(tRef.current.demo.announcedListening);
    earconRef.current.setListening(true);
    setListening(true);

    const pickAlt = (alts: SttAlternative[]) => {
      for (const a of alts) {
        if (parseUtterance(a.transcript).intent !== 'UNKNOWN') return a;
      }
      return alts[0];
    };

    const started = sttRef.current.start({
      lang: settingsRef.current.recognitionLang,
      onInterim: (txt) => setInterimText(txt),
      onFinal: (alts) => {
        const chosen = pickAlt(alts);
        if (!chosen) return;
        setInterimText('');
        setFinalText(chosen.transcript);
        setConfidence(chosen.confidence);
        setThinking(true);
        const parsedName = parseUtterance(chosen.transcript).name;
        announce(`${tRef.current.demo.youSaidPrefix} ${chosen.transcript}`, { name: parsedName });
        runnerRef.current?.dispatchUtterance(chosen.transcript);
        if (thinkingTimerRef.current !== null) {
          window.clearTimeout(thinkingTimerRef.current);
        }
        thinkingTimerRef.current = window.setTimeout(() => {
          thinkingTimerRef.current = null;
          setThinking(false);
        }, 220);
      },
      onError: (key) => {
        const table = tRef.current.errors as Record<string, string>;
        setSttError(table[key] ?? table.failed ?? '');
        if (key === 'no_mic') micRef.current.notifyAudioCaptureError();
      },
      onEnd: () => {
        earconRef.current.setListening(false);
        micRef.current.stop();
        setListening(false);
      },
    });

    if (started) {
      void micRef.current.start(
        (reading) => setMeter(reading),
        (status) => setMeterUnavailable(status === 'meter_unavailable')
      );
    } else {
      earconRef.current.setListening(false);
      setListening(false);
    }
  }, [announce]);

  const submitText = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;
      earconRef.current.markGesture();
      setSttError('');
      setFinalText(trimmed);
      setConfidence(null);
      const parsedName = parseUtterance(trimmed).name;
      announce(`${tRef.current.demo.youSaidPrefix} ${trimmed}`, { name: parsedName });
      runnerRef.current?.dispatchUtterance(trimmed);
    },
    [announce]
  );

  // Global keyboard shortcuts (Section 7)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        if (listening) stopListening();
        setShortcutsOpen(false);
        setPaletteOpen(false);
        return;
      }
      if (e.ctrlKey || e.altKey || e.metaKey || isEditableTarget(e.target)) return;

      const k = e.key.toLowerCase();
      const cat = tRef.current;
      if (e.key === 'Enter' && snapshot.engineState.phase === 'AWAIT_CONFIRM') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'BUTTON' && activeTag !== 'A') {
          e.preventDefault();
          submitText('haan');
        }
      } else if ((e.key === 'Backspace' || k === 'u') && snapshot.engineState.undoEntryId) {
        e.preventDefault();
        submitText('wapas');
      } else if (k === 'p') {
        settings.togglePrivateMode();
        announceToggle(cat.settings.privateModeShort, !settings.privateMode);
      } else if (k === 'f') {
        settings.toggleShowFigures();
        announceToggle(cat.settings.showFigures, !settings.showFigures);
      } else if (k === 'm') {
        settings.toggleMute();
        announceToggle(cat.settings.sound, settings.mute);
      } else if (k === 'c') {
        settings.toggleCalm();
        announceToggle(cat.settings.calmMode, !settings.calm);
      } else if (k === 'l') {
        setActiveTab('ledger');
        announce(cat.demo.ledgerOpened);
      } else if (k === 'r') {
        if (snapshot.lastSpeech && settings.privateMode) {
          runnerRef.current?.replayLastSpeech();
          announce(cat.demo.replaying);
        } else {
          announce(cat.demo.nothingToReplay);
        }
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    announce,
    announceToggle,
    listening,
    settings,
    snapshot.engineState.phase,
    snapshot.engineState.undoEntryId,
    snapshot.lastSpeech,
    stopListening,
    submitText,
  ]);

  const orbState = listening
    ? ('listening' as const)
    : thinking
      ? ('thinking' as const)
      : ttsSpeaking
        ? ('speaking' as const)
        : snapshot.engineState.phase === 'AWAIT_CONFIRM'
          ? ('confirm-waiting' as const)
          : snapshot.engineState.undoEntryId
            ? ('saved' as const)
            : ('idle' as const);

  return {
    settings,
    snapshot,
    orbState,
    ttsBoundaryTick,
    listening,
    interimText,
    finalText,
    sttError,
    confidence,
    earconCaption,
    meter,
    meterUnavailable,
    noisyShopOn,
    noisyNote: ambientRef.current.note,
    ignoredCount,
    nowMs,
    activeTab,
    setActiveTab,
    shortcutsOpen,
    setShortcutsOpen,
    paletteOpen,
    setPaletteOpen,
    startListening,
    stopListening,
    submitText,
    addPreset: (raw: Record<string, unknown>) => {
      const added = runnerRef.current?.addAlert(raw);
      if (!added) setIgnoredCount((c) => c + 1);
    },
    resetLedger: () => runnerRef.current?.resetLedger(),
    replay: () => runnerRef.current?.replayLastSpeech(),
    toggleNoisyShop: () => {
      if (ambientRef.current.isRunning()) {
        ambientRef.current.stop();
        setNoisyShopOn(false);
      } else {
        setNoisyShopOn(ambientRef.current.start());
      }
    },
  };
}
