/* eslint-disable no-console */
/* eslint-disable no-undef */
/* eslint-disable react-native/no-color-literals */
import type { BottomSheetBackdropProps } from "@gorhom/bottom-sheet";
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as ImagePicker from "expo-image-picker";
import React, { useCallback, useRef, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import type { RootStackParamList } from "../navigation/AppNavigator";

import { Timeline } from "../components/editor/Timeline/Timeline";
import { AudioToolPanel } from "../components/editor/ToolPanels/AudioToolPanel";
import { ImageToolPanel } from "../components/editor/ToolPanels/ImageToolPanel";
import { ExportToolPanel } from "../components/editor/ToolPanels/ExportToolPanel";
import { VideoPreview } from "../components/editor/VideoPreview";
import { colors, spacing } from "../theme";

// const { width: SCREEN_WIDTH } = Dimensions.get("window"); // Removed unused

type VideoEditorScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "VideoEditor"
>;

interface Props {
  navigation: VideoEditorScreenNavigationProp;
}

type ToolType = "audio" | "image" | "export" | null;

export interface AudioTrack {
  id: string;
  uri: string;
  name: string;
  volume: number;
  startTime: number;
  endTime: number;
  audioStartOffset: number;
  fadeInDuration: number;
  fadeOutDuration: number;
  loop: boolean;
}

export interface ImageOverlay {
  id: string;
  uri: string;
  name: string;
  startTime: number;
  duration: number;
  x: number;              // 0-1 normalized
  y: number;              // 0-1 normalized
  scale: number;          // 0.1-2.0
  fadeInDuration: number;
  fadeOutDuration: number;
  opacity: number;        // 0-1.0
}

export function VideoEditorScreen({ navigation }: Props) {
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedTool, setSelectedTool] = useState<ToolType>(null);
  const [audioTracks, setAudioTracks] = useState<AudioTrack[]>([]);
  const [imageOverlay, setImageOverlay] = useState<ImageOverlay | null>(null);

  const bottomSheetRef = useRef<BottomSheet>(null);

  const pickVideo = useCallback(async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        setVideoUri(result.assets[0].uri);
        // Duration will be set by VideoPreview component
      }
    } catch (error) {
      console.error("Error picking video:", error);
      Alert.alert("Error", "Failed to pick video");
    }
  }, []);

  const handleToolSelect = useCallback(
    (tool: ToolType) => {
      console.log(
        "VideoEditor: Tool selected:",
        tool,
        "Current selectedTool:",
        selectedTool
      );

      if (tool === selectedTool) {
        // Close if same tool is clicked
        console.log("VideoEditor: Closing bottom sheet");
        bottomSheetRef.current?.close();
        setSelectedTool(null);
      } else {
        console.log("VideoEditor: Opening bottom sheet for tool:", tool);
        setSelectedTool(tool);
        // Use setTimeout to ensure state update happens first
        setTimeout(() => {
          console.log("VideoEditor: Calling snapToIndex(0)");
          console.log(
            "VideoEditor: bottomSheetRef.current exists:",
            !!bottomSheetRef.current
          );
          if (bottomSheetRef.current) {
            try {
              bottomSheetRef.current.snapToIndex(0);
              console.log("VideoEditor: snapToIndex(0) called successfully");
            } catch (error) {
              console.log("VideoEditor: Error calling snapToIndex:", error);
              // Fallback to expand if snapToIndex fails
              try {
                bottomSheetRef.current.expand();
                console.log("VideoEditor: expand() called as fallback");
              } catch (expandError) {
                console.log(
                  "VideoEditor: Error with expand fallback:",
                  expandError
                );
              }
            }
          }
        }, 100);
      }
    },
    [selectedTool]
  );

  // Debug selectedTool changes
  React.useEffect(() => {
    console.log("VideoEditor: selectedTool changed to:", selectedTool);
  }, [selectedTool]);

  const handleBottomSheetChange = useCallback((index: number) => {
    console.log("VideoEditor: Bottom sheet index changed to:", index);
    if (index === -1) {
      setSelectedTool(null);
    }
  }, []);

  // Add ref callback for debugging
  const bottomSheetRefCallback = useCallback((ref: any) => {
    console.log("VideoEditor: Bottom sheet ref set:", !!ref);
    bottomSheetRef.current = ref;
  }, []);

  const handleAddAudioTrack = useCallback((track: AudioTrack) => {
    setAudioTracks((prev) => [...prev, track]);
  }, []);

  const handleUpdateAudioTrack = useCallback(
    (id: string, updates: Partial<AudioTrack>) => {
      setAudioTracks((prev) =>
        prev.map((track) =>
          track.id === id ? { ...track, ...updates } : track
        )
      );
    },
    []
  );

  const handleRemoveAudioTrack = useCallback((id: string) => {
    setAudioTracks((prev) => prev.filter((track) => track.id !== id));
  }, []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    []
  );

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Video Preview Area - 50% */}
        <View style={styles.previewContainer}>
          {videoUri ? (
            <VideoPreview
              videoUri={videoUri}
              currentTime={currentTime}
              isPlaying={isPlaying}
              onTimeUpdate={setCurrentTime}
              onDurationChange={setVideoDuration}
              onPlaybackStateChange={setIsPlaying}
            />
          ) : (
            <View style={styles.emptyPreview}>
              <Text style={styles.emptyPreviewIcon}>🎬</Text>
              <Text style={styles.emptyPreviewTitle}>No Video Selected</Text>
              <TouchableOpacity style={styles.pickButton} onPress={pickVideo}>
                <Text style={styles.pickButtonText}>Pick Video</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Timeline Area - 30% */}
        <View style={styles.timelineContainer}>
          {videoUri ? (
            <Timeline
              videoUri={videoUri}
              duration={videoDuration}
              currentTime={currentTime}
              audioTracks={audioTracks}
              imageOverlay={imageOverlay}
              onSeek={setCurrentTime}
              onAudioTrackUpdate={handleUpdateAudioTrack}
            />
          ) : (
            <View style={styles.emptyTimeline}>
              <Text style={styles.emptyTimelineText}>
                Timeline will appear here once you select a video
              </Text>
            </View>
          )}
        </View>

        {/* Tool Selection Bar - 20% */}
        <View style={styles.toolBar}>
          <View style={styles.toolButtonsContainer}>
            <TouchableOpacity
              style={[
                styles.toolButton,
                selectedTool === "audio" && styles.toolButtonActive,
              ]}
              onPress={() => handleToolSelect("audio")}
              disabled={!videoUri}
            >
              <Text style={styles.toolButtonIcon}>🎵</Text>
              <Text
                style={[
                  styles.toolButtonText,
                  selectedTool === "audio" && styles.toolButtonTextActive,
                ]}
              >
                Audio
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.toolButton,
                selectedTool === "image" && styles.toolButtonActive,
              ]}
              onPress={() => handleToolSelect("image")}
              disabled={!videoUri}
            >
              <Text style={styles.toolButtonIcon}>🖼️</Text>
              <Text
                style={[
                  styles.toolButtonText,
                  selectedTool === "image" && styles.toolButtonTextActive,
                ]}
              >
                Image
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.toolButton,
                selectedTool === "export" && styles.toolButtonActive,
              ]}
              onPress={() => handleToolSelect("export")}
              disabled={!videoUri}
            >
              <Text style={styles.toolButtonIcon}>💾</Text>
              <Text
                style={[
                  styles.toolButtonText,
                  selectedTool === "export" && styles.toolButtonTextActive,
                ]}
              >
                Export
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {/* Bottom Sheet for Tool Panels - Outside SafeAreaView */}
      <BottomSheet
        ref={bottomSheetRefCallback}
        index={-1}
        snapPoints={["75%"]}
        enablePanDownToClose={true}
        onChange={handleBottomSheetChange}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.bottomSheetBackground}
        handleIndicatorStyle={styles.bottomSheetIndicator}
        style={styles.bottomSheetContainer}
        enableDynamicSizing={false}
      >
        <View style={styles.bottomSheetContent}>
          {/* Always show something for testing */}
          <View style={styles.debugContainer}>
            <Text style={styles.debugText}>
              Bottom Sheet Content - Tool: {selectedTool || "none"} | Video:{" "}
              {videoUri ? "loaded" : "none"}
            </Text>
          </View>

          {selectedTool === "audio" && videoUri && (
            <AudioToolPanel
              videoUri={videoUri}
              videoDuration={videoDuration}
              audioTracks={audioTracks}
              onAddTrack={handleAddAudioTrack}
              onUpdateTrack={handleUpdateAudioTrack}
              onRemoveTrack={handleRemoveAudioTrack}
            />
          )}
          {selectedTool === "image" && videoUri && (
            <ImageToolPanel
              videoUri={videoUri}
              videoDuration={videoDuration}
              imageOverlay={imageOverlay}
              onSetImage={setImageOverlay}
              onRemoveImage={() => setImageOverlay(null)}
            />
          )}
          {selectedTool === "export" && videoUri && (
            <ExportToolPanel
              videoUri={videoUri}
              audioTracks={audioTracks}
              imageOverlay={imageOverlay}
              onExportComplete={() => {
                bottomSheetRef.current?.close();
                navigation.goBack();
              }}
            />
          )}
        </View>
      </BottomSheet>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  bottomSheetBackground: {
    backgroundColor: colors.surface,
  },
  bottomSheetContainer: {
    flex: 1,
    zIndex: 1000,
  },
  bottomSheetContent: {
    backgroundColor: colors.surface,
    flex: 1,
    minHeight: 200,
    padding: spacing.md,
  },
  bottomSheetIndicator: {
    backgroundColor: colors.textSecondary,
  },
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  debugContainer: {
    padding: 20,
  },
  debugText: {
    color: colors.text,
  },
  emptyPreview: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  emptyPreviewIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyPreviewTitle: {
    color: colors.textSecondary,
    fontSize: 18,
    marginBottom: spacing.lg,
  },
  emptyTimeline: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  emptyTimelineText: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: "center",
  },
  pickButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  pickButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  previewContainer: {
    backgroundColor: colors.timelineBackground,
    flex: 5,
  },
  safeArea: {
    flex: 1,
  },
  timelineContainer: {
    backgroundColor: colors.timelineBackground,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flex: 3,
  },
  toolBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flex: 2,
    paddingBottom: spacing.sm,
    paddingTop: spacing.md,
  },
  toolButton: {
    alignItems: "center",
    backgroundColor: colors.buttonSecondary,
    borderRadius: 12,
    flex: 1,
    marginHorizontal: spacing.xs,
    paddingVertical: spacing.md,
  },
  toolButtonActive: {
    backgroundColor: colors.primary,
  },
  toolButtonIcon: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  toolButtonText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  toolButtonTextActive: {
    color: colors.text,
  },
  toolButtonsContainer: {
    flexDirection: "row",
    paddingHorizontal: spacing.md,
  },
});
