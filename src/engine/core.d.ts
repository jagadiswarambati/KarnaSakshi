export declare const CONFIRM_TIMEOUT_MS: number;
export declare const UNDO_TIMEOUT_MS: number;
export declare const DEFAULT_CLAIM_WINDOW_MINUTES: number;
export declare const DEFAULT_MAX_AMOUNT_RUPEES: number;

export type AllowedApp = 'PhonePe' | 'Google Pay' | 'Paytm';
export type AlertKind = 'received' | 'request';
export type Lang = 'en' | 'hi';
export type DialoguePhase = 'IDLE' | 'AWAIT_CONFIRM';
export type ClaimStatus = 'MATCH' | 'LESS' | 'MORE' | 'NO_ALERT' | 'PAYMENT_REQUEST';
export type UtteranceIntent =
  | 'CHECK_CLAIM'
  | 'RECORD_UDHAAR'
  | 'CONFIRM'
  | 'CANCEL'
  | 'UNDO'
  | 'CASH'
  | 'QUERY_TOTAL'
  | 'UNKNOWN';

export interface SanitizedAlert {
  id: string;
  app: AllowedApp;
  kind: AlertKind;
  amount: number;
  payerName: string;
  ts: number;
}

export interface LedgerEntry {
  id: string;
  name: string;
  amount: number;
  createdAt: number;
  voided: boolean;
}

export interface PendingEntry {
  name: string;
  amount: number;
  createdAt: number;
}

export interface ClaimResult {
  status: ClaimStatus;
  claimedAmount: number;
  claimedName: string | null;
  alert: SanitizedAlert | null;
  diff: number;
  nameDiffers: boolean;
}

export interface ParsedUtterance {
  intent: UtteranceIntent;
  amounts: number[];
  amount: number | null;
  name: string | null;
  raw: string;
}

export interface EngineState {
  phase: DialoguePhase;
  alerts: SanitizedAlert[];
  ledger: LedgerEntry[];
  pendingEntry: PendingEntry | null;
  lastClaimResult: ClaimResult | null;
  lastCustomerName: string | null;
  undoEntryId: string | null;
  undoExpiresAt: number | null;
  confirmExpiresAt: number | null;
  lastReceipt: string | null;
  lang: Lang;
}

export type EngineEvent =
  | { type: 'UTTERANCE'; text: string }
  | { type: 'TIMEOUT'; key: 'confirm' | 'undo' };

export type EngineEffect =
  | { type: 'SAY'; key: string; params: Record<string, string | number> }
  | { type: 'SAY_CLAIM'; result: ClaimResult }
  | { type: 'SCHEDULE'; key: 'confirm' | 'undo'; delayMs: number }
  | { type: 'CANCEL'; key: 'confirm' | 'undo' }
  | { type: 'WRITE_ENTRY'; entry: LedgerEntry }
  | { type: 'VOID_ENTRY'; entryId: string }
  | { type: 'SHOW_RECEIPT'; receipt: string; entry: LedgerEntry }
  | { type: 'SET_CLAIM_RESULT'; result: ClaimResult };

export interface EngineDeps {
  now?: number;
  canDisclose?: boolean;
  windowMinutes?: number;
  maxAmount?: number;
  idFactory?: () => string;
  lang?: Lang;
}

export function t(
  key: string,
  params?: Record<string, string | number>,
  lang?: Lang
): string;

export function validateAmount(
  amount: unknown,
  maxAmount?: number
): { valid: boolean; amount: number | null; reason?: string };

export function formatAge(ts: number, now?: number): string;

export function extractAmounts(rawText: string, maxAmount?: number): number[];

export function parseUtterance(rawText: string): ParsedUtterance;

export function sanitizeAlert(
  rawAlert: unknown,
  maxAmount?: number
): SanitizedAlert | null;

export function matchClaim(
  claim: { amount: number; name?: string | null },
  alerts: ReadonlyArray<SanitizedAlert>,
  options?: { now?: number; windowMinutes?: number }
): ClaimResult;

export function presentClaim(
  result: ClaimResult,
  canDisclose: boolean,
  now?: number,
  lang?: Lang
): { speechText: string; displayText: string; masked: boolean };

export function presentKey(
  key: string,
  params: Record<string, string | number>,
  canDisclose: boolean,
  lang?: Lang
): string;

export function addEntry(
  ledger: ReadonlyArray<LedgerEntry>,
  entry: { id: string; name: string; amount: number; createdAt: number }
): LedgerEntry[];

export function voidEntry(
  ledger: ReadonlyArray<LedgerEntry>,
  entryId: string
): LedgerEntry[];

export function totalFor(
  ledger: ReadonlyArray<LedgerEntry>,
  name: string
): number;

export function buildReceipt(entry: {
  name: string;
  amount: number;
  total?: number;
}): string;

export function init(options?: {
  alerts?: ReadonlyArray<unknown>;
  ledger?: ReadonlyArray<LedgerEntry>;
  lang?: Lang;
}): EngineState;

export function reduce(
  state: EngineState,
  event: EngineEvent,
  deps?: EngineDeps
): { state: EngineState; effects: EngineEffect[] };
