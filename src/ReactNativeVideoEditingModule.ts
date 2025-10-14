import { NativeModule, requireNativeModule } from 'expo';

import { ReactNativeVideoEditingModuleEvents, MixVideoWithAudioResult } from './ReactNativeVideoEditing.types';

declare class ReactNativeVideoEditingModule extends NativeModule<ReactNativeVideoEditingModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
  mixVideoWithAudio(videoUri: string, audioUri: string, outputFileName?: string): Promise<MixVideoWithAudioResult>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ReactNativeVideoEditingModule>('ReactNativeVideoEditing');
