export type HistoryDateRange = 'all' | 'today' | 'week';
export type HistorySortOrder = 'newest' | 'oldest' | 'amount_desc' | 'amount_asc';

export interface HistoryRecord {
  id: string;
  customer: string;
  amount: number;
  createdAt: number;
}

export function extractConfirmedHistory(
  entries: ReadonlyArray<{
    id: string;
    customer?: string;
    name?: string;
    amount: number;
    createdAt?: number;
    voided?: boolean;
    voidedAt?: number;
  }>
): HistoryRecord[];

export function filterHistoryEntries(
  entries: ReadonlyArray<HistoryRecord>,
  filters: {
    query: string;
    dateRange: HistoryDateRange;
    sortBy: HistorySortOrder;
    canDisclose: boolean;
  },
  nowMs?: number
): HistoryRecord[];

export function sumHistoryAmount(entries: ReadonlyArray<HistoryRecord>): number;

export function formatHistoryDateTime(
  ts: number,
  lang: 'en' | 'hi'
): { dateText: string; timeText: string };

export function buildEntrySpeechText(
  entry: HistoryRecord,
  opts: { privateMode: boolean; lang: 'en' | 'hi' }
): string;

export function buildAllHistorySpeechText(
  entries: ReadonlyArray<HistoryRecord>,
  opts: { privateMode: boolean; lang: 'en' | 'hi' }
): string;
