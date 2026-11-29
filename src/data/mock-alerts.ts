export interface PresetOption {
  id: string;
  labelKey:
    | 'presetRamesh'
    | 'presetSuresh'
    | 'presetRequest'
    | 'presetBankSms'
    | 'presetFreeCoins';
  buildRaw: (now: number) => Record<string, unknown>;
}

export const SIMULATED_PRESETS: PresetOption[] = [
  {
    id: 'ramesh',
    labelKey: 'presetRamesh',
    buildRaw: (now) => ({
      id: `sim-ramesh-${now}`,
      app: 'PhonePe',
      kind: 'received',
      amount: 200,
      payerName: 'Ramesh K',
      ts: now - 40_000,
    }),
  },
  {
    id: 'suresh',
    labelKey: 'presetSuresh',
    buildRaw: (now) => ({
      id: `sim-suresh-${now}`,
      app: 'Google Pay',
      kind: 'received',
      amount: 400,
      payerName: 'Suresh P',
      ts: now - 90_000,
    }),
  },
  {
    id: 'request',
    labelKey: 'presetRequest',
    buildRaw: (now) => ({
      id: `sim-request-${now}`,
      app: 'Paytm',
      kind: 'request',
      amount: 500,
      payerName: 'Anil S',
      ts: now - 10_000,
    }),
  },
  {
    id: 'banksms',
    labelKey: 'presetBankSms',
    buildRaw: (now) => ({
      id: `sim-sms-${now}`,
      app: 'Bank SMS',
      kind: 'received',
      amount: 500,
      payerName: 'HDFC',
      rawText: 'Avl bal Rs 18400 OTP 928172',
      ts: now - 5_000,
    }),
  },
  {
    id: 'freecoins',
    labelKey: 'presetFreeCoins',
    buildRaw: (now) => ({
      id: `sim-free-${now}`,
      app: 'FreeCoins',
      kind: 'received',
      amount: 5000,
      payerName: 'Bonus',
      ts: now - 5_000,
    }),
  },
];
