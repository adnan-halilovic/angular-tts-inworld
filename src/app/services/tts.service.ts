import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse, httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { DEFAULT_VOICE, Voice } from '../constants/tts.constants';
import { InworldVoicesResponse } from '../models/voice.model';

export interface TTSRequest {
  text: string;
  voice?: string;
}

export interface InworldTTSResponse {
  audioContent: string;
  phonemes?: Array<{
    phoneme: string;
    startOffset: string;
  }>;
}

@Injectable({
  providedIn: 'root',
})
export class TtsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.inworldBaseUrl;
  private readonly apiKey = environment.inworldApiKey;
  private readonly modelId = environment.inworldModelId;

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  private readonly voicesResource = httpResource<InworldVoicesResponse>(() => ({
    url: `${this.baseUrl}/voices`,
    headers: {
      Authorization: `Basic ${this.apiKey}`,
    },
  }));

  readonly voices = computed<Voice[]>(() => {
    const response = this.voicesResource.value();
    if (!response?.voices) return [];
    return response.voices.map((v) => ({
      id: v.voiceId,
      name: v.displayName,
      description: v.description,
    }));
  });

  readonly isLoadingVoices = this.voicesResource.isLoading;
  readonly voicesError = computed(() => this.voicesResource.error() ? 'Failed to load voices' : null);

  async generateSpeech(request: TTSRequest): Promise<string | null> {
    this.isLoading.set(true);
    this.error.set(null);

    const headers = new HttpHeaders({
      Authorization: `Basic ${this.apiKey}`,
      'Content-Type': 'application/json',
    });

    const body = {
      text: request.text,
      voiceId: request.voice || DEFAULT_VOICE,
      modelId: this.modelId,
    };

    try {
      const response = await firstValueFrom(
        this.http.post<InworldTTSResponse>(`${this.baseUrl}/voice`, body, { headers })
      );

      if (response?.audioContent) {
        return response.audioContent;
      }

      this.error.set('No audio data received from the API');
      return null;
    } catch (err: unknown) {
      let errorMessage = 'Failed to generate speech';
      
      if (err instanceof HttpErrorResponse) {
        errorMessage = `API Error (${err.status}): ${err.error?.message || err.message}`;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      this.error.set(errorMessage);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

}
