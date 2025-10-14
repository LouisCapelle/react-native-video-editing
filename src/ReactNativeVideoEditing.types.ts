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
