import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../../theme';

interface TimeIndicatorsProps {
  duration: number;
  timelineWidth: number;
  pixelsPerSecond: number;
}

export function TimeIndicators({
  duration,
  timelineWidth,
  pixelsPerSecond,
}: TimeIndicatorsProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const generateTimeMarkers = () => {
    const markers = [];
    const interval = duration > 60 ? 10 : duration > 30 ? 5 : 2; // Dynamic interval

    for (let i = 0; i <= duration; i += interval) {
      const position = (i / duration) * timelineWidth;
      markers.push(
        <View key={i} style={[styles.marker, { left: position }]}>
          <View style={styles.tick} />
          <Text style={styles.timeText}>{formatTime(i)}</Text>
        </View>
      );
    }

    return markers;
  };

  return (
    <View style={styles.container}>
      {generateTimeMarkers()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    height: 30,
    position: 'relative',
  },
  marker: {
    alignItems: 'center',
    position: 'absolute',
    top: 0,
  },
  tick: {
    backgroundColor: colors.textTertiary,
    height: 8,
    width: 1,
  },
  timeText: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
});

