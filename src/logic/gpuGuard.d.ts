export function shouldEnableWebGL(caps: {
  hasWebGL2: boolean;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  calm?: boolean;
  reducedMotion?: boolean;
  highContrast?: boolean;
  lowPower?: boolean;
}): boolean;

export function createFrameWatch(options?: {
  windowMs?: number;
  maxAvgMs?: number;
}): {
  pushFrame: (dtMs: number) => boolean;
  isTripped: () => boolean;
};
