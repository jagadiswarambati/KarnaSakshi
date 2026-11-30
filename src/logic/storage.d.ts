export declare const LEDGER_CORRUPT_KEY: string;

export interface StoredLedgerEntry {
  id: string;
  customer: string;
  amount: number;
  createdAt?: number;
  voidedAt?: number;
}

export function isStorageAvailable(storage?: Storage | null): boolean;

export function safeGet<T>(key: string, fallback: T, storage?: Storage): T;

export function safeSet(key: string, value: unknown, storage?: Storage): boolean;

export function loadLedger(
  raw: unknown,
  storage?: Storage
): { entries: StoredLedgerEntry[]; corrupt: boolean };
