export interface VadOptions {
  enterDb?: number;
  leaveDb?: number;
  enterMs?: number;
  leaveMs?: number;
  windowMs?: number;
  percentile?: number;
  defaultFloorDb?: number;
  warmupMs?: number;
}

export interface VadReading {
  state: 'silence' | 'speaking';
  floorDb: number;
}

export function createVad(options?: VadOptions): {
  push: (levelDb: number, tMs: number) => VadReading;
};
