
export interface Character {
  id: string;
  name: string;
  images: string[]; // Array of base64 strings (up to 3 for Gemini)
  color?: string;
}

export interface Preset {
  id: string;
  label: string;
  description: string;
  promptSuffix: string;
  motionConfig: {
    aspectRatio: '16:9' | '9:16';
    resolution: '720p' | '1080p';
  }
}

export type GenerationStatus = 'idle' | 'authorizing' | 'generating' | 'polling' | 'completed' | 'error';

export interface VideoResult {
  url: string;
  prompt: string;
  timestamp: number;
}
