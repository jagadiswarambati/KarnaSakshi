export interface SttErrorResult {
  key: string;
  fallback: 'typed';
}

export interface SttSupportResult {
  key: 'insecure' | 'unsupported';
  fallback: 'typed';
}

export function mapSttError(code: string): SttErrorResult | null;

export function mapSttSupport(env: {
  isSecureContext: boolean;
  hasApi: boolean;
}): SttSupportResult | null;
