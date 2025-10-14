import { NativeModule, requireNativeModule } from 'expo';

import { ReactNativeVideoEditingModuleEvents } from './ReactNativeVideoEditing.types';

declare class ReactNativeVideoEditingModule extends NativeModule<ReactNativeVideoEditingModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ReactNativeVideoEditingModule>('ReactNativeVideoEditing');
