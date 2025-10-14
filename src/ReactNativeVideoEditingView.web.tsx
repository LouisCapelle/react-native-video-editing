import * as React from 'react';

import { ReactNativeVideoEditingViewProps } from './ReactNativeVideoEditing.types';

export default function ReactNativeVideoEditingView(props: ReactNativeVideoEditingViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
