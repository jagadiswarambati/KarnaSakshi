export interface EarconStep {
  readonly type: 'sine' | 'bandpass-noise' | 'lowpass-noise';
  readonly offsetMs: number;
  readonly durationMs: number;
  readonly freqHz?: number;
  readonly freqsHz?: readonly number[];
  readonly freqStartHz?: number;
  readonly freqEndHz?: number;
  readonly attackMs?: number;
  readonly decay?: 'exponential' | 'soft';
  readonly gestureRequired?: boolean;
}

export interface EarconSpec {
  readonly durationMs: number;
  readonly gain: number;
  readonly attackMs?: number;
  readonly captionKey?: string;
  readonly steps: readonly EarconStep[];
}

export declare const MASTER_GAIN_MAX: number;
export declare const UI_EARCON_MAX_MS: number;

export declare const EARCONS: {
  readonly trigger: EarconSpec;
  readonly listening: EarconSpec;
  readonly alertSeen: EarconSpec;
  readonly difference: EarconSpec;
  readonly saved: EarconSpec;
  readonly undo: EarconSpec;
};

export declare const INTRO_BREATH: EarconSpec;
