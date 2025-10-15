/* eslint-disable no-console */
/* eslint-disable no-undef */
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { AudioTrackOptions, ImageOverlayOptions } from "react-native-video-editing";
import ReactNativeVideoEditing from "react-native-video-editing";
import type { AudioTrack, ImageOverlay } from "../../../screens/VideoEditorScreen";
import { colors, spacing } from "../../../theme";

interface ExportToolPanelProps {
  videoUri: string;
  audioTracks: AudioTrack[];
  imageOverlay: ImageOverlay | null;
  onExportComplete: () => void;
}

export function ExportToolPanel({
  videoUri,
  audioTracks,
  imageOverlay,
  onExportComplete,
}: ExportToolPanelProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [exportedPath, setExportedPath] = useState<string | null>(null);

  const handleExport = async () => {
    if (audioTracks.length === 0 && !imageOverlay) {
      Alert.alert(
        "Nothing to Export",
        "Add audio tracks or an image overlay before exporting",
        [{ text: "OK" }]
      );
      return;
    }

    // Show warning if multiple tracks (currently only first track is supported)
    if (audioTracks.length > 1) {
      Alert.alert(
        "Multiple Tracks Detected",
        `Note: Currently only the first audio track will be exported. Multiple track mixing is coming soon!\n\nExporting with: ${audioTracks[0].name}`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Continue", onPress: () => performExport() },
        ]
      );
      return;
    }

    await performExport();
  };

  const performExport = async () => {
    setIsExporting(true);
    setProgress(0);
    setExportedPath(null);

    try {
      // Simulate progress (since native module doesn't provide progress yet)
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 0.1, 0.9));
      }, 500);

      let result;

      // Determine which export function to use
      if (imageOverlay && audioTracks.length === 0) {
        // Export with image only
        const imageOptions: ImageOverlayOptions = {
          imageUri: imageOverlay.uri,
          startTime: imageOverlay.startTime,
          duration: imageOverlay.duration,
          x: imageOverlay.x,
          y: imageOverlay.y,
          scale: imageOverlay.scale,
          fadeInDuration: imageOverlay.fadeInDuration,
          fadeOutDuration: imageOverlay.fadeOutDuration,
          opacity: imageOverlay.opacity,
        };

        result = await ReactNativeVideoEditing.addImageToVideo(
          videoUri,
          imageOptions,
          `edited_video_${Date.now()}.mp4`
        );
      } else if (audioTracks.length > 0 && !imageOverlay) {
        // Export with audio only
        const track = audioTracks[0];
        const audioOptions: AudioTrackOptions[] = [
          {
            audioUri: track.uri,
            volume: track.volume,
            startTime: track.startTime,
            endTime: track.endTime,
            audioStartOffset: track.audioStartOffset,
            audioDuration: track.endTime - track.startTime,
            loop: track.loop,
            replaceOriginalAudio: false, // Always mix with original
            fadeInDuration: track.fadeInDuration,
            fadeOutDuration: track.fadeOutDuration,
          },
        ];

        result = await ReactNativeVideoEditing.mixVideoWithAudio(
          videoUri,
          audioOptions,
          `edited_video_${Date.now()}.mp4`
        );
      } else {
        // Both audio and image - for now, show error as we need combined function
        clearInterval(progressInterval);
        Alert.alert(
          "Not Supported Yet",
          "Exporting with both audio and image is coming soon! For now, please export with audio OR image.",
          [{ text: "OK" }]
        );
        setIsExporting(false);
        return;
      }

      clearInterval(progressInterval);
      setProgress(1);

      if (result.success) {
        setExportedPath(result.outputPath);
        Alert.alert(
          "Export Successful! 🎉",
          `Video saved to:\n${result.outputPath}`,
          [
            {
              text: "Done",
              onPress: onExportComplete,
            },
            {
              text: "Share",
              onPress: () => handleShare(result.outputPath),
            },
          ]
        );
      } else {
        throw new Error("Export failed");
      }
    } catch (error) {
      console.error("Export error:", error);
      Alert.alert(
        "Export Failed",
        error instanceof Error ? error.message : "An unknown error occurred",
        [{ text: "OK" }]
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async (filePath: string) => {
    try {
      await Share.share({
        url: filePath,
        message: "Check out my edited video!",
      });
    } catch (error) {
      console.error("Share error:", error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Export Video</Text>

      {/* Export Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Summary</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Audio Tracks:</Text>
          <Text style={styles.infoValue}>{audioTracks.length}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Image Overlay:</Text>
          <Text style={styles.infoValue}>{imageOverlay ? "Yes" : "No"}</Text>
        </View>

        {audioTracks.map((track, index) => (
          <View key={track.id} style={styles.trackSummary}>
            <Text style={styles.trackSummaryTitle}>
              Track {index + 1}: {track.name}
            </Text>
            <View style={styles.trackDetails}>
              <Text style={styles.trackDetail}>
                • Volume: {Math.round(track.volume * 100)}%
              </Text>
              {track.fadeInDuration > 0 && (
                <Text style={styles.trackDetail}>
                  • Fade In: {track.fadeInDuration.toFixed(1)}s
                </Text>
              )}
              {track.fadeOutDuration > 0 && (
                <Text style={styles.trackDetail}>
                  • Fade Out: {track.fadeOutDuration.toFixed(1)}s
                </Text>
              )}
              {track.loop && (
                <Text style={styles.trackDetail}>• Loop: Enabled</Text>
              )}
            </View>
          </View>
        ))}

        {imageOverlay && (
          <View style={styles.trackSummary}>
            <Text style={styles.trackSummaryTitle}>
              🖼️ Image Overlay: {imageOverlay.name}
            </Text>
            <View style={styles.trackDetails}>
              <Text style={styles.trackDetail}>
                • Size: {Math.round(imageOverlay.scale * 100)}%
              </Text>
              <Text style={styles.trackDetail}>
                • Position: x:{Math.round(imageOverlay.x * 100)}% y:
                {Math.round(imageOverlay.y * 100)}%
              </Text>
              <Text style={styles.trackDetail}>
                • Start: {imageOverlay.startTime.toFixed(1)}s | Duration:{" "}
                {imageOverlay.duration.toFixed(1)}s
              </Text>
              {imageOverlay.fadeInDuration > 0 && (
                <Text style={styles.trackDetail}>
                  • Fade In: {imageOverlay.fadeInDuration.toFixed(1)}s
                </Text>
              )}
              {imageOverlay.fadeOutDuration > 0 && (
                <Text style={styles.trackDetail}>
                  • Fade Out: {imageOverlay.fadeOutDuration.toFixed(1)}s
                </Text>
              )}
              <Text style={styles.trackDetail}>
                • Opacity: {Math.round(imageOverlay.opacity * 100)}%
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Export Button */}
      {!isExporting && !exportedPath && (
        <TouchableOpacity
          style={styles.exportButton}
          onPress={handleExport}
          disabled={audioTracks.length === 0 && !imageOverlay}
        >
          <Text style={styles.exportButtonIcon}>🎬</Text>
          <Text style={styles.exportButtonText}>Export Video</Text>
        </TouchableOpacity>
      )}

      {/* Progress Indicator */}
      {isExporting && (
        <View style={styles.progressContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.progressText}>
            Exporting... {Math.round(progress * 100)}%
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressBarFill, { width: `${progress * 100}%` }]}
            />
          </View>
        </View>
      )}

      {/* Success State */}
      {exportedPath && !isExporting && (
        <View style={styles.successContainer}>
          <Text style={styles.successIcon}>✅</Text>
          <Text style={styles.successTitle}>Export Complete!</Text>
          <Text style={styles.successPath} numberOfLines={2}>
            {exportedPath}
          </Text>

          <View style={styles.successButtons}>
            <TouchableOpacity
              style={styles.shareButton}
              onPress={() => handleShare(exportedPath)}
            >
              <Text style={styles.shareButtonText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.doneButton}
              onPress={onExportComplete}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Info */}
      <View style={styles.infoBox}>
        <Text style={styles.infoBoxText}>
          ℹ️ The video will be exported with all audio tracks mixed together.
          Original video audio will be preserved.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  doneButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    flex: 1,
    marginLeft: spacing.sm,
    paddingVertical: spacing.md,
  },
  doneButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  exportButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: spacing.lg,
    paddingVertical: spacing.lg,
  },
  exportButtonIcon: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  exportButtonText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "bold",
  },
  infoBox: {
    backgroundColor: colors.surfaceVariant,
    borderLeftColor: colors.secondary,
    borderLeftWidth: 3,
    borderRadius: 8,
    marginTop: "auto",
    padding: spacing.md,
  },
  infoBoxText: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  infoLabel: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  infoRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  infoValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  progressBar: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: 4,
    height: 8,
    marginTop: spacing.md,
    overflow: "hidden",
    width: "100%",
  },
  progressBarFill: {
    backgroundColor: colors.primary,
    height: "100%",
  },
  progressContainer: {
    alignItems: "center",
    marginBottom: spacing.lg,
    paddingVertical: spacing.xl,
  },
  progressText: {
    color: colors.text,
    fontSize: 16,
    marginTop: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: spacing.md,
    textTransform: "uppercase",
  },
  shareButton: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: 12,
    flex: 1,
    marginRight: spacing.sm,
    paddingVertical: spacing.md,
  },
  shareButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  successButtons: {
    flexDirection: "row",
    marginTop: spacing.lg,
    width: "100%",
  },
  successContainer: {
    alignItems: "center",
    marginBottom: spacing.lg,
    paddingVertical: spacing.xl,
  },
  successIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  successPath: {
    color: colors.textTertiary,
    fontSize: 12,
    marginTop: spacing.sm,
    textAlign: "center",
  },
  successTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: spacing.lg,
  },
  trackDetail: {
    color: colors.textTertiary,
    fontSize: 12,
    marginBottom: spacing.xs,
  },
  trackDetails: {
    marginTop: spacing.xs,
  },
  trackSummary: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: 8,
    marginTop: spacing.sm,
    padding: spacing.md,
  },
  trackSummaryTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
});
