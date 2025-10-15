import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, spacing } from '../../../theme';
import type { AudioTrack } from '../../../screens/VideoEditorScreen';

interface AudioTrackViewProps {
  track: AudioTrack;
  videoDuration: number;
  timelineWidth: number;
  onUpdate: (updates: Partial<AudioTrack>) => void;
}

const TRACK_HEIGHT = 50;

export function AudioTrackView({
  track,
  videoDuration,
  timelineWidth,
  onUpdate,
}: AudioTrackViewProps) {
  const startPosition = (track.startTime / videoDuration) * timelineWidth;
  const endPosition = (track.endTime / videoDuration) * timelineWidth;
  const trackWidth = endPosition - startPosition;

  // Generate simple waveform visualization
  const generateWaveform = () => {
    const bars = [];
    const barCount = Math.floor(trackWidth / 4);
    
    for (let i = 0; i < Math.min(barCount, 50); i++) {
      const height = 10 + Math.random() * 20;
      bars.push(
        <View
          key={i}
          style={[
            styles.waveformBar,
            {
              height,
              opacity: 0.3 + Math.random() * 0.7,
            },
          ]}
        />
      );
    }
    return bars;
  };

  return (
    <View
      style={[
        styles.container,
        {
          left: startPosition,
          width: trackWidth,
        },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.trackName} numberOfLines={1}>
            {track.name}
          </Text>
          <Text style={styles.volumeText}>
            {Math.round(track.volume * 100)}%
          </Text>
        </View>

        <View style={styles.waveformContainer}>
          {generateWaveform()}
        </View>

        {/* Fade indicators */}
        {track.fadeInDuration > 0 && (
          <View
            style={[
              styles.fadeOverlay,
              styles.fadeIn,
              {
                width: (track.fadeInDuration / videoDuration) * timelineWidth,
              },
            ]}
          />
        )}
        {track.fadeOutDuration > 0 && (
          <View
            style={[
              styles.fadeOverlay,
              styles.fadeOut,
              {
                width: (track.fadeOutDuration / videoDuration) * timelineWidth,
              },
            ]}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.waveformPrimary,
    borderColor: colors.primaryLight,
    borderRadius: 6,
    borderWidth: 1,
    height: TRACK_HEIGHT,
    marginBottom: spacing.sm,
    overflow: 'hidden',
    position: 'absolute',
  },
  content: {
    flex: 1,
    padding: spacing.xs,
  },
  fadeIn: {
    left: 0,
  },
  fadeOut: {
    right: 0,
  },
  fadeOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    bottom: 0,
    position: 'absolute',
    top: 0,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  trackName: {
    color: colors.text,
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
  },
  volumeText: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  waveformBar: {
    backgroundColor: colors.waveformSecondary,
    borderRadius: 1,
    marginHorizontal: 1,
    width: 2,
  },
  waveformContainer: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

