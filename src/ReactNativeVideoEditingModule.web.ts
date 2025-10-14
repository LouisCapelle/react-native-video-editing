import { registerWebModule, NativeModule } from 'expo';

import { ReactNativeVideoEditingModuleEvents } from './ReactNativeVideoEditing.types';

class ReactNativeVideoEditingModule extends NativeModule<ReactNativeVideoEditingModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
}

export default registerWebModule(ReactNativeVideoEditingModule, 'ReactNativeVideoEditingModule');
