/* eslint-disable no-console */
/* eslint-disable no-undef */
/* eslint-disable react-native/no-color-literals */
import React, { useCallback, useState } from "react";
import { Dimensions, ScrollView, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

import type { AudioTrack, ImageOverlay } from "../../../screens/VideoEditorScreen";
import { colors, spacing } from "../../../theme";
import { AudioTrackView } from "./AudioTrackView";
import { ImageTrackView } from "./ImageTrackView";
import { TimeIndicators } from "./TimeIndicators";
import { VideoTrack } from "./VideoTrack";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PIXELS_PER_SECOND = 50; // Zoom level

interface TimelineProps {
  videoUri: string;
  duration: number;
  currentTime: number;
  audioTracks: AudioTrack[];
  imageOverlay: ImageOverlay | null;
  onSeek: (time: number) => void;
  onAudioTrackUpdate: (id: string, updates: Partial<AudioTrack>) => void;
}

export function Timeline({
  videoUri,
  duration,
  currentTime,
  audioTracks,
  imageOverlay,
  onSeek,
  onAudioTrackUpdate,
}: TimelineProps) {
  const scrollViewRef = React.useRef<ScrollView>(null);
  const [containerWidth, setContainerWidth] = useState(SCREEN_WIDTH);
  const scrubberPosition = useSharedValue(0);

  const timelineWidth = Math.max(duration * PIXELS_PER_SECOND, containerWidth);

  // Ensure scrubber is visible from the start
  React.useEffect(() => {
    console.log(
      "Timeline: Component props changed - duration:",
      duration,
      "currentTime:",
      currentTime,
      "timelineWidth:",
      timelineWidth
    );
  }, [duration, currentTime, timelineWidth]);

  // Initialize scrubber position when component mounts or when video first loads
  React.useEffect(() => {
    if (duration > 0) {
      const initialPosition = (currentTime / duration) * timelineWidth;
      console.log(
        "Timeline: Initializing scrubber at position:",
        initialPosition,
        "currentTime:",
        currentTime,
        "duration:",
        duration
      );
      scrubberPosition.value = initialPosition;
    } else {
      // Reset to 0 when no video
      scrubberPosition.value = 0;
    }
  }, [duration, timelineWidth, currentTime, scrubberPosition]); // Include currentTime to update on load

  // Update scrubber position based on currentTime
  React.useEffect(() => {
    if (duration > 0 && timelineWidth > 0) {
      const position = Math.max(0, (currentTime / duration) * timelineWidth);

      console.log(
        "Timeline: Updating scrubber - currentTime:",
        currentTime,
        "duration:",
        duration,
        "position:",
        position,
        "timelineWidth:",
        timelineWidth
      );

      // Use immediate update for more responsive scrubbing
      scrubberPosition.value = position;

      // Auto-scroll to keep scrubber visible (less aggressive)
      if (scrollViewRef.current && timelineWidth > containerWidth) {
        const scrollPosition = Math.max(
          0,
          Math.min(
            position - containerWidth / 2,
            timelineWidth - containerWidth
          )
        );
        scrollViewRef.current.scrollTo({ x: scrollPosition, animated: false });
      }
    }
  }, [currentTime, duration, timelineWidth, containerWidth, scrubberPosition]);

  const handleSeek = useCallback(
    (x: number) => {
      if (duration > 0) {
        const time = (x / timelineWidth) * duration;
        onSeek(Math.max(0, Math.min(duration, time)));
      }
    },
    [timelineWidth, duration, onSeek]
  );

  const tapGesture = Gesture.Tap().onEnd((event) => {
    runOnJS(handleSeek)(event.x);
  });

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (duration > 0) {
        const time = (event.x / timelineWidth) * duration;
        runOnJS(onSeek)(Math.max(0, Math.min(duration, time)));
      }
    })
    .onEnd((event) => {
      if (duration > 0) {
        const time = (event.x / timelineWidth) * duration;
        runOnJS(onSeek)(Math.max(0, Math.min(duration, time)));
      }
    });

  const composedGesture = Gesture.Race(tapGesture, panGesture);

  const scrubberStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: scrubberPosition.value }],
  }));

  return (
    <View
      style={styles.container}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {/* Time Indicators */}
      <TimeIndicators
        duration={duration}
        timelineWidth={timelineWidth}
        pixelsPerSecond={PIXELS_PER_SECOND}
      />

      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={{ width: timelineWidth }}
      >
        <GestureDetector gesture={composedGesture}>
          <View style={[styles.tracksContainer, { width: timelineWidth }]}>
            {/* Video Track */}
            <VideoTrack
              videoUri={videoUri}
              duration={duration}
              width={timelineWidth}
            />

            {/* Audio Tracks */}
            {audioTracks.map((track) => (
              <AudioTrackView
                key={track.id}
                track={track}
                videoDuration={duration}
                timelineWidth={timelineWidth}
                onUpdate={(updates: Partial<AudioTrack>) =>
                  onAudioTrackUpdate(track.id, updates)
                }
              />
            ))}

            {/* Image Overlay Track */}
            {imageOverlay && (
              <ImageTrackView
                imageOverlay={imageOverlay}
                videoDuration={duration}
                timelineWidth={timelineWidth}
              />
            )}

            {/* Scrubber Line */}
            <Animated.View style={[styles.scrubber, scrubberStyle]}>
              <View style={styles.scrubberLine} />
              <View style={styles.scrubberHandle} />
            </Animated.View>
          </View>
        </GestureDetector>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.timelineBackground,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrubber: {
    height: "100%",
    position: "absolute",
    top: 0,
    width: 3,
    zIndex: 1000,
  },
  scrubberHandle: {
    backgroundColor: colors.timelineScrubber,
    borderColor: colors.text,
    borderRadius: 8,
    borderWidth: 1,
    height: 16,
    left: -7,
    position: "absolute",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    top: -2,
    width: 16,
  },
  scrubberLine: {
    backgroundColor: colors.timelineScrubber,
    height: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 1, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    width: 3,
  },
  tracksContainer: {
    paddingVertical: spacing.sm,
    position: "relative",
  },
});
