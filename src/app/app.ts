import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TtsComponent } from './components/tts/tts.component';

@Component({
  selector: 'app-root',
  imports: [TtsComponent],
  template: '<app-tts />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
