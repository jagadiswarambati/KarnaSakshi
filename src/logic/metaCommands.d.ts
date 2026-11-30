export type MetaCommand =
  | 'private:on'
  | 'private:off'
  | 'figures:on'
  | 'figures:off'
  | 'mute'
  | 'unmute'
  | 'ledger'
  | 'replay';

export function matchMeta(text: string): MetaCommand | null;
