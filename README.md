# Angular TTS AI

An Angular application that converts text to speech using Inworld AI's TTS API.

## Features

- **Text-to-Speech**: Enter any text and have it spoken aloud using AI
- **Multiple Voices**: Choose from 6 different Inworld AI voices (Ashley, Alex, Dennis, Ronald, Samantha, Victoria)
- **Modern UI**: Beautiful, responsive interface built with Tailwind CSS
- **Audio Playback Controls**: Play, stop, and replay generated audio
- **Ultra-low latency**: Powered by Inworld TTS-1.5 Max model

## Prerequisites

- Node.js 18+
- npm
- An Inworld AI Base64 API key (get one at [platform.inworld.ai](https://platform.inworld.ai/))

## Setup

1. **Clone the repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure your API key**
   
   Edit `src/environments/environment.development.ts` and replace `YOUR_INWORLD_BASE64_API_KEY` with your actual Inworld Base64 API key:
   ```typescript
   export const environment = {
     production: false,
     inworldApiKey: 'your-base64-api-key-here',
     inworldBaseUrl: 'https://api.inworld.ai/tts/v1',
     inworldModelId: 'inworld-tts-1.5-max',
   };
   ```
   
   **How to get your Inworld API key:**
   1. Sign up at [platform.inworld.ai](https://platform.inworld.ai/)
   2. Navigate to API Keys section
   3. Create a new Runtime API key
   4. Copy the Base64 encoded key

   > **Important**: The `environment.development.ts` file is gitignored to prevent accidentally committing your API key.

   > ⚠️ **Security Warning**: This implementation stores the API key in the client-side code, which means it will be visible in the browser's network tab and bundled JavaScript. For production applications, you should implement a backend proxy server to keep your API key secure on the server side. See the [Security Considerations](#security-considerations) section below.

## Development server

```bash
ng serve
```

Navigate to `http://localhost:4200/`. The application will automatically reload when you modify source files.

## Building for Production

```bash
ng build
```

Build artifacts will be stored in the `dist/` directory.

## How It Works

The application uses Inworld AI's TTS API. When you enter text and click "Generate Speech":

1. The text is sent to Inworld's TTS API (`/tts/v1/voice`)
2. The Inworld TTS-1.5 Max model generates ultra-realistic audio from the text
3. The audio is returned as base64-encoded MP3 data
4. The application plays the audio in your browser

## Tech Stack

- **Angular 21** - Frontend framework
- **Tailwind CSS 4** - Styling
- **Inworld AI** - AI model provider
- **Inworld TTS-1.5 Max** - Text-to-speech model with <200ms latency

## Security Considerations

### API Key Protection

**Current Implementation (Development Only)**

This application currently stores the Inworld API key in the client-side environment configuration. This approach is suitable for:
- Local development and testing
- Learning and experimentation
- Proof-of-concept applications

**⚠️ Not Recommended for Production**

In production, API keys should **never** be exposed in client-side code because:
- Anyone can inspect the browser's network tab and extract your API key
- Keys are visible in the bundled JavaScript files
- This can lead to unauthorized usage and unexpected charges

### Recommended Production Architecture

For production applications, implement a backend proxy server:

```typescript
// Backend API (Node.js/Express example)
import express from 'express';

const app = express();

app.post('/api/tts', async (req, res) => {
  const response = await fetch('https://api.inworld.ai/tts/v1/voice', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${process.env.INWORLD_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(req.body)
  });
  
  const data = await response.json();
  res.json(data);
});
```

Then update your Angular service to call your backend instead:

```typescript
// Angular service
private readonly baseUrl = '/api'; // Your backend endpoint

async generateSpeech(request: TTSRequest): Promise<string | null> {
  // No API key needed in client code
  const response = await firstValueFrom(
    this.http.post<InworldTTSResponse>(`${this.baseUrl}/tts`, request)
  );
  // ...
}
```

## License

MIT
