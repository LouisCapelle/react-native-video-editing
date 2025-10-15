import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Dimensions } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { colors, spacing } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface VideoPreviewProps {
  videoUri: string;
  currentTime: number;
  isPlaying: boolean;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onPlaybackStateChange: (isPlaying: boolean) => void;
}

export function VideoPreview({
  videoUri,
  currentTime,
  isPlaying,
  onTimeUpdate,
  onDurationChange,
  onPlaybackStateChange,
}: VideoPreviewProps) {
  const player = useVideoPlayer(videoUri, player => {
    player.loop = false;
    player.muted = false;
  });

  const [duration, setDuration] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!player) return;

    // Get duration when loaded
    const checkDuration = () => {
      if (player.duration > 0 && duration === 0) {
        setDuration(player.duration);
        onDurationChange(player.duration);
      }
    };

    const interval = setInterval(checkDuration, 100);
    return () => clearInterval(interval);
  }, [player, duration, onDurationChange]);

  useEffect(() => {
    if (!player) return;

    // Always clear existing interval first
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Create a robust time updater that works regardless of playing state
    const updateTime = () => {
      const currentPlayerTime = player.currentTime || 0;
      console.log('VideoPreview: Updating time:', currentPlayerTime, 'isPlaying:', isPlaying);
      onTimeUpdate(currentPlayerTime);
    };

    // Update immediately
    updateTime();

    // Continue updating during playback
    if (isPlaying) {
      intervalRef.current = setInterval(updateTime, 100);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [player, isPlaying, onTimeUpdate]);

  // Sync player state with isPlaying prop
  useEffect(() => {
    if (!player) return;

    if (isPlaying && !player.playing) {
      player.play();
    } else if (!isPlaying && player.playing) {
      player.pause();
    }
  }, [player, isPlaying]);

  // Also listen for player events (more reliable)
  useEffect(() => {
    if (!player) return;

    const handleStatusUpdate = () => {
      const currentPlayerTime = player.currentTime || 0;
      onTimeUpdate(currentPlayerTime);
      
      // Update playing state if it changed
      if (player.playing !== isPlaying) {
        onPlaybackStateChange(player.playing);
      }
    };

    // Update on any player change
    const interval = setInterval(handleStatusUpdate, 50); // More frequent for smoother updates

    return () => clearInterval(interval);
  }, [player, onTimeUpdate, onPlaybackStateChange, isPlaying]);

  // Seek when currentTime changes externally (from timeline)
  useEffect(() => {
    if (!player) return;
    
    const playerTime = player.currentTime || 0;
    const diff = Math.abs(playerTime - currentTime);
    // Only seek if difference is significant (avoid feedback loop)
    if (diff > 0.2) {
      player.currentTime = currentTime;
    }
  }, [player, currentTime]);

  const togglePlayPause = () => {
    onPlaybackStateChange(!isPlaying);
  };

  const handleRewind = () => {
    if (player) {
      const newTime = Math.max(0, player.currentTime - 5);
      player.currentTime = newTime;
      onTimeUpdate(newTime);
    }
  };

  const handleForward = () => {
    if (player) {
      const newTime = Math.min(duration, player.currentTime + 5);
      player.currentTime = newTime;
      onTimeUpdate(newTime);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.videoContainer}>
        <VideoView
          player={player}
          style={styles.video}
          contentFit="contain"
          nativeControls={false}
        />
      </View>

      <View style={styles.controls}>
        <View style={styles.controlButtons}>
          <TouchableOpacity style={styles.controlButton} onPress={handleRewind}>
            <Text style={styles.controlButtonText}>⏮</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, styles.playButton]}
            onPress={togglePlayPause}
          >
            <Text style={styles.controlButtonText}>{isPlaying ? '⏸' : '▶️'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.controlButton} onPress={handleForward}>
            <Text style={styles.controlButtonText}>⏭</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.timeDisplay}>
          <Text style={styles.timeText}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controlButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: 30,
    height: 50,
    justifyContent: 'center',
    marginHorizontal: spacing.sm,
    width: 50,
  },
  controlButtonText: {
    fontSize: 24,
  },
  controlButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  controls: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
  },
  playButton: {
    backgroundColor: colors.primary,
    height: 60,
    width: 60,
  },
  timeDisplay: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  timeText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  video: {
    flex: 1,
  },
  videoContainer: {
    backgroundColor: '#000',
    flex: 1,
  },
});

