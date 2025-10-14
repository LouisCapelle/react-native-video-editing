import { requireNativeView } from 'expo';
import * as React from 'react';

import { ReactNativeVideoEditingViewProps } from './ReactNativeVideoEditing.types';

const NativeView: React.ComponentType<ReactNativeVideoEditingViewProps> =
  requireNativeView('ReactNativeVideoEditing');

export default function ReactNativeVideoEditingView(props: ReactNativeVideoEditingViewProps) {
  return <NativeView {...props} />;
}
