export interface InworldVoice {
  readonly voiceId: string;
  readonly displayName: string;
  readonly description: string;
  readonly languages: readonly string[];
  readonly tags: readonly string[];
  readonly isCustom: boolean;
}

export interface InworldVoicesResponse {
  readonly voices: readonly InworldVoice[];
}
