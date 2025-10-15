import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { colors, spacing } from "../../../theme";
import type { ImageOverlay } from "../../../screens/VideoEditorScreen";

interface ImageTrackViewProps {
  imageOverlay: ImageOverlay;
  videoDuration: number;
  timelineWidth: number;
}

const TRACK_HEIGHT = 60;

export function ImageTrackView({
  imageOverlay,
  videoDuration,
  timelineWidth,
}: ImageTrackViewProps) {
  const startPosition =
    (imageOverlay.startTime / videoDuration) * timelineWidth;
  const endTime = imageOverlay.startTime + imageOverlay.duration;
  const endPosition = (endTime / videoDuration) * timelineWidth;
  const trackWidth = endPosition - startPosition;

  // Calculate fade indicator widths
  const fadeInWidth =
    (imageOverlay.fadeInDuration / videoDuration) * timelineWidth;
  const fadeOutWidth =
    (imageOverlay.fadeOutDuration / videoDuration) * timelineWidth;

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
        {/* Image thumbnail */}
        <Image
          source={{ uri: imageOverlay.uri }}
          style={styles.thumbnail}
          resizeMode="cover"
        />

        {/* Overlay info */}
        <View style={styles.infoOverlay}>
          <View style={styles.header}>
            <Text style={styles.trackName} numberOfLines={1}>
              🖼️ {imageOverlay.name}
            </Text>
            <Text style={styles.scaleText}>
              {Math.round(imageOverlay.scale * 100)}%
            </Text>
          </View>
          <Text style={styles.positionText} numberOfLines={1}>
            x:{Math.round(imageOverlay.x * 100)}% y:
            {Math.round(imageOverlay.y * 100)}%
          </Text>
        </View>

        {/* Fade in indicator */}
        {imageOverlay.fadeInDuration > 0 && fadeInWidth > 0 && (
          <View
            style={[
              styles.fadeOverlay,
              styles.fadeIn,
              {
                width: fadeInWidth,
              },
            ]}
          >
            <Text style={styles.fadeLabel}>▶</Text>
          </View>
        )}

        {/* Fade out indicator */}
        {imageOverlay.fadeOutDuration > 0 && fadeOutWidth > 0 && (
          <View
            style={[
              styles.fadeOverlay,
              styles.fadeOut,
              {
                width: fadeOutWidth,
              },
            ]}
          >
            <Text style={styles.fadeLabel}>◀</Text>
          </View>
        )}

        {/* Border to highlight the track */}
        <View style={styles.border} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderColor: "#FF6B9D",
    borderRadius: 6,
    borderWidth: 2,
    height: TRACK_HEIGHT,
    marginBottom: spacing.sm,
    overflow: "hidden",
    position: "absolute",
  },
  content: {
    flex: 1,
    position: "relative",
  },
  thumbnail: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.3,
  },
  infoOverlay: {
    flex: 1,
    padding: spacing.xs,
    justifyContent: "space-between",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  trackName: {
    color: colors.white,
    flex: 1,
    fontSize: 11,
    fontWeight: "600",
  },
  scaleText: {
    color: "#FF6B9D",
    fontSize: 10,
    fontWeight: "600",
  },
  positionText: {
    color: colors.white,
    fontSize: 9,
    opacity: 0.8,
  },
  fadeOverlay: {
    backgroundColor: "rgba(255, 107, 157, 0.4)",
    position: "absolute",
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  fadeIn: {
    left: 0,
  },
  fadeOut: {
    right: 0,
  },
  fadeLabel: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  border: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#FF6B9D",
    pointerEvents: "none",
  },
});

