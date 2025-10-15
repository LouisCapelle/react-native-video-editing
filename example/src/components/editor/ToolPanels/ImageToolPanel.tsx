import Slider from "@react-native-community/slider";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import type { ImageOverlay } from "../../../screens/VideoEditorScreen";
import { colors, spacing } from "../../../theme";

interface ImageToolPanelProps {
  videoUri: string;
  videoDuration: number;
  imageOverlay: ImageOverlay | null;
  onSetImage: (overlay: ImageOverlay) => void;
  onRemoveImage: () => void;
}

type PositionPreset = {
  label: string;
  x: number;
  y: number;
  icon: string;
};

const POSITION_PRESETS: PositionPreset[] = [
  { label: "Top Left", x: 0.2, y: 0.2, icon: "↖️" },
  { label: "Top Center", x: 0.5, y: 0.2, icon: "⬆️" },
  { label: "Top Right", x: 0.8, y: 0.2, icon: "↗️" },
  { label: "Center Left", x: 0.2, y: 0.5, icon: "⬅️" },
  { label: "Center", x: 0.5, y: 0.5, icon: "🎯" },
  { label: "Center Right", x: 0.8, y: 0.5, icon: "➡️" },
  { label: "Bottom Left", x: 0.2, y: 0.8, icon: "↙️" },
  { label: "Bottom Center", x: 0.5, y: 0.8, icon: "⬇️" },
  { label: "Bottom Right", x: 0.8, y: 0.8, icon: "↘️" },
];

export function ImageToolPanel({
  videoDuration,
  imageOverlay,
  onSetImage,
  onRemoveImage,
}: ImageToolPanelProps) {
  const [isAddingImage, setIsAddingImage] = useState(false);

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        const newImage: ImageOverlay = {
          id: Date.now().toString(),
          uri: result.assets[0].uri,
          name: "Image Overlay",
          startTime: 0,
          duration: Math.min(5, videoDuration), // Default 5 seconds or video duration
          x: 0.5, // Center
          y: 0.5, // Center
          scale: 0.3, // 30% of video size
          fadeInDuration: 0.5,
          fadeOutDuration: 0.5,
          opacity: 1.0,
        };
        onSetImage(newImage);
        setIsAddingImage(false);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const updateImageProperty = <K extends keyof ImageOverlay>(
    key: K,
    value: ImageOverlay[K]
  ) => {
    if (!imageOverlay) return;
    onSetImage({ ...imageOverlay, [key]: value });
  };

  const handlePositionPreset = (preset: PositionPreset) => {
    if (!imageOverlay) return;
    onSetImage({
      ...imageOverlay,
      x: preset.x,
      y: preset.y,
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleRemoveImage = () => {
    Alert.alert(
      "Remove Image",
      "Are you sure you want to remove this image overlay?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: onRemoveImage,
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Image Overlay</Text>

      {/* Add Image Section */}
      {!imageOverlay ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add Image</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handlePickImage}
            disabled={isAddingImage}
          >
            <Text style={styles.addButtonIcon}>🖼️</Text>
            <Text style={styles.addButtonText}>
              {isAddingImage ? "Adding..." : "Pick Image from Library"}
            </Text>
          </TouchableOpacity>
          <Text style={styles.helpText}>
            Select an image to overlay on your video
          </Text>
        </View>
      ) : (
        <>
          {/* Image Preview */}
          <View style={styles.section}>
            <View style={styles.imagePreviewContainer}>
              <Image
                source={{ uri: imageOverlay.uri }}
                style={styles.imagePreview}
                resizeMode="contain"
              />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={handleRemoveImage}
              >
                <Text style={styles.removeButtonText}>🗑️ Remove</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Position Presets */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Position</Text>
            <View style={styles.positionGrid}>
              {POSITION_PRESETS.map((preset, index) => {
                const isActive =
                  imageOverlay.x === preset.x && imageOverlay.y === preset.y;
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.positionButton,
                      isActive && styles.positionButtonActive,
                    ]}
                    onPress={() => handlePositionPreset(preset)}
                  >
                    <Text style={styles.positionButtonIcon}>
                      {preset.icon}
                    </Text>
                    <Text
                      style={[
                        styles.positionButtonLabel,
                        isActive && styles.positionButtonLabelActive,
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Custom Position */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Custom Position</Text>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>X (Horizontal)</Text>
                <Text style={styles.sliderValue}>
                  {Math.round(imageOverlay.x * 100)}%
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                step={0.01}
                value={imageOverlay.x}
                onValueChange={(value) => updateImageProperty("x", value)}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Y (Vertical)</Text>
                <Text style={styles.sliderValue}>
                  {Math.round(imageOverlay.y * 100)}%
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                step={0.01}
                value={imageOverlay.y}
                onValueChange={(value) => updateImageProperty("y", value)}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>
          </View>

          {/* Scale */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Size</Text>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Scale</Text>
                <Text style={styles.sliderValue}>
                  {Math.round(imageOverlay.scale * 100)}%
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0.1}
                maximumValue={1.0}
                step={0.05}
                value={imageOverlay.scale}
                onValueChange={(value) => updateImageProperty("scale", value)}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
              <Text style={styles.helpText}>
                Adjust the size of the image relative to the video
              </Text>
            </View>
          </View>

          {/* Timing */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Timing</Text>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Start Time</Text>
                <Text style={styles.sliderValue}>
                  {formatTime(imageOverlay.startTime)}
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={Math.max(
                  0,
                  videoDuration - imageOverlay.duration
                )}
                step={0.1}
                value={imageOverlay.startTime}
                onValueChange={(value) =>
                  updateImageProperty("startTime", value)
                }
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Duration</Text>
                <Text style={styles.sliderValue}>
                  {formatTime(imageOverlay.duration)}
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0.5}
                maximumValue={Math.max(
                  0.5,
                  videoDuration - imageOverlay.startTime
                )}
                step={0.1}
                value={imageOverlay.duration}
                onValueChange={(value) =>
                  updateImageProperty("duration", value)
                }
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
              <Text style={styles.helpText}>
                End time: {formatTime(imageOverlay.startTime + imageOverlay.duration)}
              </Text>
            </View>
          </View>

          {/* Fade Effects */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fade Effects</Text>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Fade In</Text>
                <Text style={styles.sliderValue}>
                  {imageOverlay.fadeInDuration.toFixed(1)}s
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={Math.min(2, imageOverlay.duration / 2)}
                step={0.1}
                value={imageOverlay.fadeInDuration}
                onValueChange={(value) =>
                  updateImageProperty("fadeInDuration", value)
                }
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Fade Out</Text>
                <Text style={styles.sliderValue}>
                  {imageOverlay.fadeOutDuration.toFixed(1)}s
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={Math.min(2, imageOverlay.duration / 2)}
                step={0.1}
                value={imageOverlay.fadeOutDuration}
                onValueChange={(value) =>
                  updateImageProperty("fadeOutDuration", value)
                }
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>
          </View>

          {/* Opacity */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Opacity</Text>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Opacity</Text>
                <Text style={styles.sliderValue}>
                  {Math.round(imageOverlay.opacity * 100)}%
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0.1}
                maximumValue={1.0}
                step={0.05}
                value={imageOverlay.opacity}
                onValueChange={(value) => updateImageProperty("opacity", value)}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  addButtonIcon: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  helpText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  imagePreviewContainer: {
    alignItems: "center",
  },
  imagePreview: {
    width: 200,
    height: 200,
    borderRadius: 12,
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
  },
  removeButton: {
    backgroundColor: colors.error,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  removeButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  positionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  positionButton: {
    width: "31%",
    aspectRatio: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.border,
  },
  positionButtonActive: {
    backgroundColor: colors.primary + "20",
    borderColor: colors.primary,
  },
  positionButtonIcon: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  positionButtonLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    textAlign: "center",
    fontWeight: "500",
  },
  positionButtonLabelActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  sliderContainer: {
    marginBottom: spacing.md,
  },
  sliderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  sliderLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: "500",
  },
  sliderValue: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "600",
  },
  slider: {
    width: "100%",
    height: 40,
  },
});

