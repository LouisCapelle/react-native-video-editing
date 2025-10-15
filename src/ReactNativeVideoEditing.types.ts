import type { StyleProp, ViewStyle } from 'react-native';

export type OnLoadEventPayload = {
  url: string;
};

export type ReactNativeVideoEditingModuleEvents = {
  onChange: (params: ChangeEventPayload) => void;
};

export type ChangeEventPayload = {
  value: string;
};

export type ReactNativeVideoEditingViewProps = {
  url: string;
  onLoad: (event: { nativeEvent: OnLoadEventPayload }) => void;
  style?: StyleProp<ViewStyle>;
};

export type MixVideoWithAudioOptions = {
  videoUri: string;
  audioUri: string;
  outputFileName?: string;
};

export type AudioTrackOptions = {
  audioUri: string;
  volume?: number; // 0-1.0, default 1.0
  startTime?: number; // seconds, when audio starts in video
  endTime?: number; // seconds, when audio ends in video
  audioStartOffset?: number; // seconds, start from this point in audio file
  audioDuration?: number; // seconds, how much of audio to use
  loop?: boolean; // loop audio if shorter than video
  replaceOriginalAudio?: boolean; // true = replace, false = mix
  fadeInDuration?: number; // seconds
  fadeOutDuration?: number; // seconds
};

export type MixVideoWithAudioResult = {
  outputPath: string;
  success: boolean;
};

export type ImageOverlayPosition = 
  | 'center'
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'custom';

export type ImageOverlayOptions = {
  imageUri: string;
  startTime: number;           // seconds
  duration: number;            // seconds
  
  // Position (normalized coordinates 0-1, where 0.5,0.5 is center)
  x?: number;                  // Horizontal position (0=left, 1=right), default 0.5
  y?: number;                  // Vertical position (0=top, 1=bottom), default 0.5
  
  // Size
  scale?: number;              // Scale factor 0.1-2.0, default 0.3 (30% of video size)
  
  // Effects
  fadeInDuration?: number;     // seconds, default 0
  fadeOutDuration?: number;    // seconds, default 0
  opacity?: number;            // 0-1.0, default 1.0
};

export type AddImageToVideoResult = {
  outputPath: string;
  success: boolean;
};
