import { Component, inject, signal, computed, ChangeDetectionStrategy, DestroyRef } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { TtsService } from '../../services/tts.service';
import { DEFAULT_VOICE, AUDIO_MIME_TYPE } from '../../constants/tts.constants';

interface TtsFormData {
  text: string;
  voice: string;
}

@Component({
  selector: 'app-tts',
  imports: [FormField],
  templateUrl: './tts.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TtsComponent {
  private readonly ttsService = inject(TtsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly formModel = signal<TtsFormData>({
    text: '',
    voice: DEFAULT_VOICE,
  });
  
  readonly ttsForm = form(this.formModel);
  
  readonly audioData = signal<string | null>(null);
  readonly isPlaying = signal(false);

  readonly isLoading = this.ttsService.isLoading;
  readonly error = this.ttsService.error;

  readonly voices = this.ttsService.voices;
  readonly isLoadingVoices = this.ttsService.isLoadingVoices;
  readonly voicesError = this.ttsService.voicesError;

  readonly characterCount = computed(() => this.formModel().text.length);

  readonly canGenerate = computed(() => 
    this.formModel().text.trim().length > 0 && !this.isLoading()
  );

  private currentAudio: HTMLAudioElement | null = null;

  async generateSpeech(): Promise<void> {
    if (!this.canGenerate()) return;

    this.stopAudio();
    const formData = this.formModel();
    const audioBase64 = await this.ttsService.generateSpeech({
      text: formData.text,
      voice: formData.voice,
    });

    if (audioBase64) {
      this.audioData.set(audioBase64);
      this.playAudio();
    }
  }

  playAudio(): void {
    const data = this.audioData();
    if (!data) return;

    this.stopAudio();
    
    const audioSrc = `data:${AUDIO_MIME_TYPE};base64,${data}`;
    this.currentAudio = new Audio(audioSrc);

    const handleEnded = () => this.isPlaying.set(false);
    const handleError = () => this.isPlaying.set(false);

    this.currentAudio.addEventListener('ended', handleEnded);
    this.currentAudio.addEventListener('error', handleError);
    
    // Cleanup on component destroy
    this.destroyRef.onDestroy(() => {
      if (this.currentAudio) {
        this.currentAudio.removeEventListener('ended', handleEnded);
        this.currentAudio.removeEventListener('error', handleError);
        this.currentAudio.pause();
        this.currentAudio = null;
      }
    });
    
    // Handle play promise
    this.currentAudio.play()
      .then(() => {
        this.isPlaying.set(true);
      })
      .catch((error) => {
        console.error('Audio playback failed:', error);
        this.isPlaying.set(false);
      });
  }

  stopAudio(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    this.isPlaying.set(false);
  }

  toggleAudio(): void {
    if (this.isPlaying()) {
      this.stopAudio();
    } else {
      this.playAudio();
    }
  }

  downloadAudio(): void {
    const data = this.audioData();
    if (!data) return;

    const audioSrc = `data:${AUDIO_MIME_TYPE};base64,${data}`;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const formData = this.formModel();
    const voiceName = formData.voice.toLowerCase();
    
    const link = document.createElement('a');
    link.href = audioSrc;
    link.download = `tts-${voiceName}-${timestamp}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

}
