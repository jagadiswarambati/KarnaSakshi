export type RecognitionLang = 'hi-IN' | 'en-IN';
export type EarconName =
  | 'trigger'
  | 'listening'
  | 'alertSeen'
  | 'difference'
  | 'saved'
  | 'undo';
export type HapticEvent = EarconName;

export interface SttAlternative {
  transcript: string;
  confidence: number | null;
}

export interface SttStartOptions {
  lang: RecognitionLang;
  onInterim: (text: string) => void;
  onFinal: (alternatives: SttAlternative[]) => void;
  onError: (errorKey: string) => void;
  onEnd: () => void;
}

export interface SttPort {
  getSupport: () => { key: 'insecure' | 'unsupported'; fallback: 'typed' } | null;
  start: (options: SttStartOptions) => boolean;
  stop: () => void;
  isListening: () => boolean;
}

export interface TtsSpeakOptions {
  onBoundary?: (charIndex: number) => void;
  lang?: RecognitionLang;
}

export interface TtsSpeakResult {
  status: 'spoken' | 'no_voice' | 'unsupported' | 'cancelled' | 'error';
}

export interface TtsPort {
  speak: (text: string, options?: TtsSpeakOptions) => Promise<TtsSpeakResult>;
  cancel: () => void;
  isSpeaking: () => boolean;
}

export interface MicReading {
  levelDb: number;
  vadState: 'silence' | 'speaking';
  floorDb: number;
}

export interface MicPort {
  start: (
    onReading: (reading: MicReading) => void,
    onStatus?: (statusKey: 'meter_unavailable' | 'active') => void
  ) => Promise<boolean>;
  stop: () => void;
  notifyAudioCaptureError: () => void;
  isActive: () => boolean;
}

export interface EarconPlayResult {
  played: boolean;
  caption: string;
  done: Promise<void>;
}

export interface EarconPort {
  play: (name: EarconName) => EarconPlayResult;
  playIntroBreath: () => EarconPlayResult;
  setMuted: (muted: boolean) => void;
  isMuted: () => boolean;
  setListening: (listening: boolean) => void;
  markGesture: () => void;
  dispose: () => void;
}

export interface HapticsPort {
  trigger: (event: HapticEvent, calmMode: boolean) => boolean;
  isSupported: () => boolean;
}

export interface AlertSourcePort {
  subscribe: (onAlert: (rawAlert: unknown) => void) => () => void;
}

export interface StoragePort {
  isAvailable: () => boolean;
  get: <T>(key: string, fallback: T) => T;
  set: (key: string, value: unknown) => boolean;
}
