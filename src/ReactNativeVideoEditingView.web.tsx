import * as React from 'react';

import { ReactNativeVideoEditingViewProps } from './ReactNativeVideoEditing.types';

const styles = {
  iframe: {
    flex: 1,
  },
};

export default function ReactNativeVideoEditingView(props: ReactNativeVideoEditingViewProps) {
  return (
    <div>
      <iframe
        style={styles.iframe}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
