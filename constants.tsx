
import { Preset } from './types';

export const ACCENT_COLOR = '#ccff00';

export const PRESETS: Preset[] = [
  {
    id: 'cinematic-pan',
    label: 'Cinematic Pan',
    description: 'Smooth lateral camera movement.',
    promptSuffix: 'cinematic side pan shot, high budget, detailed lighting',
    motionConfig: { aspectRatio: '16:9', resolution: '1080p' }
  },
  {
    id: 'dolly-in',
    label: 'Dolly Zoom',
    description: 'Dramatic push-in towards the subject.',
    promptSuffix: 'dolly in shot, dramatic tension, detailed textures',
    motionConfig: { aspectRatio: '9:16', resolution: '1080p' }
  },
  {
    id: 'drone-sweep',
    label: 'Drone Sweep',
    description: 'Epic aerial high-angle view.',
    promptSuffix: 'epic aerial drone shot, wide view, smooth motion',
    motionConfig: { aspectRatio: '16:9', resolution: '720p' }
  },
  {
    id: 'cyberpunk-neon',
    label: 'Neon Surge',
    description: 'Vibrant cyberpunk aesthetic.',
    promptSuffix: 'cyberpunk neon city lights, futuristic atmosphere, 4k',
    motionConfig: { aspectRatio: '16:9', resolution: '1080p' }
  }
];
