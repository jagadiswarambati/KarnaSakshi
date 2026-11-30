import type {
  ClaimResult,
  EngineEffect,
  Lang,
  LedgerEntry,
  presentClaim as PresentClaimFn,
  presentKey as PresentKeyFn,
} from '../engine/core.js';

export interface InterpretedEffects {
  transcript: Array<{ who: 'app'; shown: string }>;
  speech: string;
  schedule: Array<{ which: 'confirm' | 'undo'; ms: number }>;
  cancel: Array<'confirm' | 'undo'>;
  writes: LedgerEntry[];
  voids: string[];
  receiptIds: string[];
  claimResults: ClaimResult[];
}

export function interpretEffects(
  effects: ReadonlyArray<EngineEffect>,
  deps: {
    privateMode: boolean;
    showFigures: boolean;
    presentClaim: typeof PresentClaimFn;
    presentKey: typeof PresentKeyFn;
    now?: number;
    lang?: Lang;
  }
): InterpretedEffects;
