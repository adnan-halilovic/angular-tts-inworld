export interface Voice {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly gender?: 'male' | 'female';
}

export const DEFAULT_VOICE = 'Ashley';

export const AUDIO_MIME_TYPE = 'audio/mp3';
