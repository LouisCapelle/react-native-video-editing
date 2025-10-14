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

export type MixVideoWithAudioResult = {
  outputPath: string;
  success: boolean;
};
