import { NativeModule, requireNativeModule } from 'expo';

import { 
  ReactNativeVideoEditingModuleEvents, 
  MixVideoWithAudioResult, 
  AudioTrackOptions,
  ImageOverlayOptions,
  AddImageToVideoResult
} from './ReactNativeVideoEditing.types';

declare class ReactNativeVideoEditingModule extends NativeModule<ReactNativeVideoEditingModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
  mixVideoWithAudio(videoUri: string, audioTracks: AudioTrackOptions[], outputFileName?: string): Promise<MixVideoWithAudioResult>;
  addImageToVideo(videoUri: string, imageOverlay: ImageOverlayOptions, outputFileName?: string): Promise<AddImageToVideoResult>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ReactNativeVideoEditingModule>('ReactNativeVideoEditing');
