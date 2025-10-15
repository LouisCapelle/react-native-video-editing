import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Image, ActivityIndicator } from 'react-native';
import * as VideoThumbnails from 'expo-video-thumbnails';
import { colors, spacing } from '../../../theme';

interface VideoTrackProps {
  videoUri: string;
  duration: number;
  width: number;
}

const TRACK_HEIGHT = 60;
const THUMBNAIL_WIDTH = 80;

export function VideoTrack({ videoUri, duration, width }: VideoTrackProps) {
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    generateThumbnails();
  }, [videoUri, duration]);

  const generateThumbnails = async () => {
    setIsLoading(true);
    try {
      const thumbnailCount = Math.ceil(width / THUMBNAIL_WIDTH);
      const timeInterval = duration / thumbnailCount;
      const generatedThumbnails: string[] = [];

      // Generate first few thumbnails for preview
      const previewCount = Math.min(thumbnailCount, 10);
      
      for (let i = 0; i < previewCount; i++) {
        const timeInSeconds = i * timeInterval;
        const timeInMilliseconds = Math.floor(timeInSeconds * 1000); // Convert to integer milliseconds
        try {
          const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
            time: timeInMilliseconds,
            quality: 0.5,
          });
          generatedThumbnails.push(uri);
        } catch (e) {
          console.log('Failed to generate thumbnail:', e);
        }
      }

      setThumbnails(generatedThumbnails);
    } catch (error) {
      console.error('Error generating thumbnails:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { width }]}>
      <View style={styles.thumbnailContainer}>
        {thumbnails.map((thumbnail, index) => (
          <Image
            key={index}
            source={{ uri: thumbnail }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ))}
        {thumbnails.length === 0 && (
          <View style={[styles.placeholder, { width }]}>
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : (
              <View style={styles.placeholderContent} />
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceVariant,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    height: TRACK_HEIGHT,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  loadingContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  placeholder: {
    backgroundColor: colors.surfaceVariant,
    height: TRACK_HEIGHT,
  },
  placeholderContent: {
    backgroundColor: colors.surface,
    flex: 1,
    opacity: 0.3,
  },
  thumbnail: {
    height: TRACK_HEIGHT,
    width: THUMBNAIL_WIDTH,
  },
  thumbnailContainer: {
    flexDirection: 'row',
    height: TRACK_HEIGHT,
  },
});

