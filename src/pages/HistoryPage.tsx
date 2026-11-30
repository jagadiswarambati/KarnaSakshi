import { BookOpen, Calendar, Clock, Eye, EyeOff, Headphones, Search, Square, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAnnounce } from '../components/LiveRegion.tsx';
import { Toggle } from '../components/Toggle.tsx';
import { LEDGER_STORAGE_KEY } from '../engine/runner.ts';
import { useSettings } from '../engine/settings.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';
import { maskForAnnouncement } from '../logic/announce.js';
import {
  buildAllHistorySpeechText,
  buildEntrySpeechText,
  extractConfirmedHistory,
  filterHistoryEntries,
  formatHistoryDateTime,
  sumHistoryAmount,
  type HistoryDateRange,
  type HistoryRecord,
  type HistorySortOrder,
} from '../logic/history.js';
import { isStorageAvailable, loadLedger, safeGet } from '../logic/storage.js';
import type { AppRoute } from '../router.ts';
import { createTtsAdapter } from '../voice/tts.ts';

interface HistoryPageProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

const STRIPE_COLORS = [
  'border-l-[var(--g-blue)]',
  'border-l-[var(--g-green)]',
] as const;

/**
 * Dedicated saved udhaar history page with customer search, date/sort filters,
 * Private Mode compliance, and per-entry / full-history Read Aloud controls.
 */
export function HistoryPage({ t, lang, onNavigate }: HistoryPageProps) {
  const settings = useSettings();
  const announce = useAnnounce();
  const ttsRef = useRef(createTtsAdapter());
  const speechTokenRef = useRef(0);

  const [rawRecords, setRawRecords] = useState<HistoryRecord[]>([]);
  const [corruptRecovered, setCorruptRecovered] = useState(false);
  const [storageBlocked, setStorageBlocked] = useState(
    () => typeof window !== 'undefined' && !isStorageAvailable()
  );
  const [query, setQuery] = useState('');
  const [dateRange, setDateRange] = useState<HistoryDateRange>('all');
  const [sortBy, setSortBy] = useState<HistorySortOrder>('newest');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [ttsNotice, setTtsNotice] = useState('');

  const syncFromStorage = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (!isStorageAvailable()) {
      setStorageBlocked(true);
      return;
    }
    setStorageBlocked(false);
    const raw = safeGet<unknown>(LEDGER_STORAGE_KEY, null);
    const { entries, corrupt } = loadLedger(raw);
    setCorruptRecovered(corrupt);
    setRawRecords(extractConfirmedHistory(entries));
  }, []);

  useEffect(() => {
    syncFromStorage();
    const onStorage = (ev: StorageEvent) => {
      if (!ev.key || ev.key === LEDGER_STORAGE_KEY) {
        syncFromStorage();
      }
    };
    const onFocus = () => syncFromStorage();
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
    };
  }, [syncFromStorage]);

  useEffect(() => {
    const tts = ttsRef.current;
    return () => {
      speechTokenRef.current += 1;
      tts.cancel();
    };
  }, []);

  // Stop any active Read Aloud immediately if Private Mode is turned off mid-speech.
  useEffect(() => {
    if (!settings.privateMode && speakingId !== null) {
      speechTokenRef.current += 1;
      ttsRef.current.cancel();
      setSpeakingId(null);
    }
  }, [settings.privateMode, speakingId]);

  const stopReading = useCallback(() => {
    speechTokenRef.current += 1;
    ttsRef.current.cancel();
    setSpeakingId(null);
    announce(t.history.readAllStopped);
  }, [announce, t.history.readAllStopped]);

  const speakSafe = useCallback(
    async (targetId: string, spokenText: string, customerName: string | null) => {
      if (speakingId === targetId) {
        stopReading();
        return;
      }
      setTtsNotice('');
      const myToken = ++speechTokenRef.current;
      setSpeakingId(targetId);

      const safeLive = maskForAnnouncement(spokenText, settings.privateMode, customerName);
      announce(safeLive, { name: customerName });

      const result = await ttsRef.current.speak(spokenText, { lang: settings.recognitionLang });
      if (myToken !== speechTokenRef.current) return;
      setSpeakingId(null);
      if (result.status === 'unsupported' || result.status === 'no_voice') {
        setTtsNotice(t.history.ttsUnsupported);
      }
    },
    [
      announce,
      settings.privateMode,
      settings.recognitionLang,
      speakingId,
      stopReading,
      t.history.ttsUnsupported,
    ]
  );

  const filteredEntries = useMemo(
    () =>
      filterHistoryEntries(rawRecords, {
        query,
        dateRange,
        sortBy,
        canDisclose: settings.canDisclose,
      }),
    [dateRange, query, rawRecords, settings.canDisclose, sortBy]
  );

  const totalRupees = useMemo(() => sumHistoryAmount(filteredEntries), [filteredEntries]);
  const hasFilters = Boolean(query.trim()) || dateRange !== 'all' || sortBy !== 'newest';

  const navigateAnchor = (e: React.MouseEvent<HTMLAnchorElement>, to: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      lang={lang}
      className="mx-auto max-w-5xl space-y-8 px-4 pb-24 pt-8 focus:outline-none sm:px-6 sm:pt-12"
    >
      <header className="space-y-4 border-b border-[var(--border)] pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--muted)]">
          <BookOpen className="h-4 w-4 text-[var(--g-blue)]" aria-hidden="true" />
          <span>{t.history.tag}</span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display text-[var(--step-4)] font-semibold tracking-tight text-[var(--text)]">
              {t.history.title}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
              {t.history.lead}
            </p>
          </div>

          <a
            href="/demo"
            onClick={(e) => navigateAnchor(e, '/demo')}
            className="inline-flex min-h-12 items-center rounded-full border border-[var(--g-blue)] bg-[var(--bg)] px-5 py-2.5 text-sm font-semibold text-[var(--g-blue-ink)] no-underline hover:bg-[var(--g-blue-soft)]"
          >
            {t.history.openDemoCta}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Toggle
            pressed={settings.privateMode}
            onToggle={() => {
              settings.togglePrivateMode();
              announce(
                `${t.settings.privateModeShort}: ${
                  !settings.privateMode ? t.settings.on : t.settings.off
                }`
              );
            }}
            label={`${t.demo.privateMode}: ${settings.privateMode ? t.settings.on : t.settings.off}`}
          />
          <Toggle
            pressed={settings.showFigures}
            onToggle={() => {
              settings.toggleShowFigures();
              announce(
                `${t.settings.showFigures}: ${
                  !settings.showFigures ? t.settings.on : t.settings.off
                }`
              );
            }}
            label={`${t.demo.showFigures}: ${settings.showFigures ? t.settings.on : t.settings.off}`}
          />
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
            {settings.privateMode ? (
              <Headphones size={14} aria-hidden="true" />
            ) : settings.showFigures ? (
              <Eye size={14} aria-hidden="true" />
            ) : (
              <EyeOff size={14} aria-hidden="true" />
            )}
            <span>
              {settings.privateMode ? t.history.privateBannerOn : t.history.privateBannerOff}
            </span>
          </span>
        </div>
      </header>

      {(storageBlocked || corruptRecovered || ttsNotice) && (
        <div className="space-y-2">
          {storageBlocked && (
            <p
              role="status"
              className="rounded-[var(--r-sm)] border border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-4 py-3 text-sm font-medium text-[var(--g-yellow-ink)]"
            >
              {t.errors.storageBlocked}
            </p>
          )}
          {corruptRecovered && (
            <p
              role="status"
              className="rounded-[var(--r-sm)] border border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-4 py-3 text-sm font-medium text-[var(--g-yellow-ink)]"
            >
              {t.demo.corruptNotice}
            </p>
          )}
          {ttsNotice && (
            <p
              role="status"
              className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]"
            >
              {ttsNotice}
            </p>
          )}
        </div>
      )}

      {!settings.canDisclose && rawRecords.length > 0 && (
        <p
          role="note"
          className="rounded-[var(--r-md)] border-l-4 border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-4 py-3.5 text-sm font-medium text-[var(--g-yellow-ink)]"
        >
          {t.history.hiddenNotice}
        </p>
      )}

      <section
        aria-label={t.history.title}
        className="grid gap-px overflow-hidden rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--border)] sm:grid-cols-3"
      >
        <div className="bg-[var(--surface)] p-5">
          <p className="text-xs font-semibold text-[var(--muted)]">{t.history.totalLabel}</p>
          <p className="font-display mt-1 text-2xl font-bold text-[var(--g-blue-ink)]">
            {settings.canDisclose ? (
              `₹${totalRupees}`
            ) : (
              <span aria-label={t.demo.amountHidden}>{t.demo.maskedPlaceholder}</span>
            )}
          </p>
        </div>

        <div className="bg-[var(--surface)] p-5">
          <p className="text-xs font-semibold text-[var(--muted)]">{t.history.countLabel}</p>
          <p className="font-display mt-1 text-2xl font-bold text-[var(--text)]">
            {filteredEntries.length}
          </p>
        </div>

        <div className="flex items-center bg-[var(--surface)] p-5">
          <button
            type="button"
            disabled={filteredEntries.length === 0 && speakingId !== 'all'}
            onClick={() => {
              const script = buildAllHistorySpeechText(filteredEntries, {
                privateMode: settings.privateMode,
                lang,
              });
              void speakSafe('all', script, null);
            }}
            className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
              speakingId === 'all'
                ? 'bg-[var(--g-red)] text-[var(--on-accent)]'
                : 'bg-[var(--g-blue)] text-[var(--on-accent)] hover:bg-[var(--g-blue-ink)]'
            }`}
          >
            {speakingId === 'all' ? (
              <Square size={16} aria-hidden="true" />
            ) : (
              <Volume2 size={16} aria-hidden="true" />
            )}
            <span>{speakingId === 'all' ? t.history.stopReadingBtn : t.history.readAllBtn}</span>
          </button>
        </div>
      </section>

      <section
        aria-label={t.history.searchLabel}
        className="grid gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-12"
      >
        <div className="md:col-span-5">
          <label htmlFor="history-search" className="block text-xs font-semibold text-[var(--muted)]">
            {t.history.searchLabel}
          </label>
          <div className="relative mt-1 flex items-center">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 text-[var(--muted)]"
            />
            <input
              id="history-search"
              type="search"
              disabled={!settings.canDisclose}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                settings.canDisclose ? t.history.searchPlaceholder : t.demo.amountHidden
              }
              className="min-h-12 w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] disabled:opacity-60"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="history-date-filter" className="block text-xs font-semibold text-[var(--muted)]">
            {t.history.dateFilterLabel}
          </label>
          <select
            id="history-date-filter"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as HistoryDateRange)}
            className="mt-1 min-h-12 w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          >
            <option value="all">{t.history.dateAll}</option>
            <option value="today">{t.history.dateToday}</option>
            <option value="week">{t.history.dateWeek}</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="history-sort" className="block text-xs font-semibold text-[var(--muted)]">
            {t.history.sortLabel}
          </label>
          <select
            id="history-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as HistorySortOrder)}
            className="mt-1 min-h-12 w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          >
            <option value="newest">{t.history.sortNewest}</option>
            <option value="oldest">{t.history.sortOldest}</option>
            <option value="amount_desc">{t.history.sortHighest}</option>
            <option value="amount_asc">{t.history.sortLowest}</option>
          </select>
        </div>

        <div className="flex items-end md:col-span-1">
          <button
            type="button"
            disabled={!hasFilters}
            onClick={() => {
              setQuery('');
              setDateRange('all');
              setSortBy('newest');
            }}
            className="min-h-12 w-full rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--g-blue-soft)] disabled:opacity-45"
          >
            {t.history.clearFilters}
          </button>
        </div>
      </section>

      {rawRecords.length === 0 ? (
        <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <h2 className="font-display text-xl font-bold text-[var(--text)]">
            {t.history.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[var(--muted)]">
            {t.history.emptyBody}
          </p>
          <a
            href="/demo"
            onClick={(e) => navigateAnchor(e, '/demo')}
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-[var(--g-blue)] px-6 py-2.5 text-sm font-semibold text-[var(--on-accent)] no-underline hover:bg-[var(--g-blue-ink)]"
          >
            {t.history.openDemoCta}
          </a>
        </section>
      ) : filteredEntries.length === 0 ? (
        <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <h2 className="font-display text-xl font-bold text-[var(--text)]">
            {t.history.noMatchesTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--muted)]">
            {t.history.noMatchesBody}
          </p>
        </section>
      ) : (
        <ul className="space-y-3" aria-label={t.history.title}>
          {filteredEntries.map((entry, idx) => {
            const { dateText, timeText } = formatHistoryDateTime(entry.createdAt, lang);
            const isSpeakingThis = speakingId === entry.id;
            const stripe = STRIPE_COLORS[idx % STRIPE_COLORS.length] ?? STRIPE_COLORS[0];
            const safeReadLabel = settings.canDisclose
              ? `${isSpeakingThis ? t.history.stopReadingBtn : t.history.readOneBtn}: ${entry.customer} ₹${entry.amount}`
              : `${isSpeakingThis ? t.history.stopReadingBtn : t.history.readOneBtn}: ${t.demo.amountHidden}`;

            return (
              <li
                key={entry.id}
                className={`rounded-[var(--r-md)] border border-[var(--border)] border-l-4 ${stripe} bg-[var(--bg)] p-5`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-baseline gap-3">
                      <span className="font-display text-xl font-bold text-[var(--text)]">
                        {settings.canDisclose ? entry.customer : t.demo.amountHidden}
                      </span>
                      <span className="rounded-full border border-[var(--g-green)] bg-[var(--g-green-soft)] px-3 py-0.5 text-sm font-bold text-[var(--g-green-ink)]">
                        {settings.canDisclose ? (
                          `₹${entry.amount}`
                        ) : (
                          <span aria-label={t.demo.amountHidden}>{t.demo.maskedPlaceholder}</span>
                        )}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-medium text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={14} aria-hidden="true" />
                        <span>
                          {t.history.dateLabel}: {dateText}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={14} aria-hidden="true" />
                        <span>
                          {t.history.timeLabel}: {timeText}
                        </span>
                      </span>
                    </div>

                    <p className="text-sm text-[var(--muted)]">
                      <span className="font-semibold text-[var(--text)]">
                        {t.history.detailsLabel}:{' '}
                      </span>
                      {t.history.detailsValue}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={safeReadLabel}
                    aria-pressed={isSpeakingThis}
                    onClick={() => {
                      const line = buildEntrySpeechText(entry, {
                        privateMode: settings.privateMode,
                        lang,
                      });
                      void speakSafe(entry.id, line, entry.customer);
                    }}
                    className={`inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                      isSpeakingThis
                        ? 'border-[var(--g-red)] bg-[var(--g-red)] text-[var(--on-accent)]'
                        : 'border-[var(--g-blue)] bg-[var(--g-blue-soft)] text-[var(--g-blue-ink)] hover:bg-[var(--g-blue)] hover:text-[var(--on-accent)]'
                    }`}
                  >
                    {isSpeakingThis ? (
                      <Square size={15} aria-hidden="true" />
                    ) : (
                      <Volume2 size={15} aria-hidden="true" />
                    )}
                    <span>
                      {isSpeakingThis ? t.history.stopReadingBtn : t.history.readOneBtn}
                    </span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

export default HistoryPage;
