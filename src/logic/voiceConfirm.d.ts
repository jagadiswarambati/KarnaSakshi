export type VoiceReplyDecision = 'accept' | 'reject' | 'unclear';

export function isMeaningfulSpeech(rawText: string): boolean;

export function parseVoiceReply(rawText: string): VoiceReplyDecision;

export function shouldBypassVoiceConfirm(
  rawText: string,
  engineState: { phase: string; undoEntryId: string | null }
): boolean;

export function buildVoiceConfirmPrompts(
  rawTranscript: string,
  opts: {
    privateMode: boolean;
    showFigures: boolean;
    parsedName: string | null;
    lang: 'en' | 'hi';
  }
): {
  speechPrompt: string;
  displayTranscript: string;
  hiddenInSpeech: boolean;
};
