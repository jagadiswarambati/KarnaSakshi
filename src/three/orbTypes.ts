export type VoiceOrbState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'confirm-waiting'
  | 'saved';

export interface VoiceOrbInput {
  state: VoiceOrbState;
  micLevelDb?: number;
  ttsBoundaryTick?: number;
  confirmRemainingSec?: number;
  confirmTotalSec?: number;
  undoRemainingSec?: number;
  undoTotalSec?: number;
  calm?: boolean;
  highContrast?: boolean;
  sizePx?: number;
  statusLabels?: Record<VoiceOrbState, string>;
}

export interface OrbUniformState {
  amp: number;
  speed: number;
  radius: number;
  halo: number;
  ring: number;
}
