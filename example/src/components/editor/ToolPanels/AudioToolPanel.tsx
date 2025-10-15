import Slider from "@react-native-community/slider";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { AudioTrack } from "../../../screens/VideoEditorScreen";
import { colors, spacing } from "../../../theme";

interface AudioToolPanelProps {
  videoUri: string;
  videoDuration: number;
  audioTracks: AudioTrack[];
  onAddTrack: (track: AudioTrack) => void;
  onUpdateTrack: (id: string, updates: Partial<AudioTrack>) => void;
  onRemoveTrack: (id: string) => void;
}

export function AudioToolPanel({
  videoDuration,
  audioTracks,
  onAddTrack,
  onUpdateTrack,
  onRemoveTrack,
}: AudioToolPanelProps) {
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(
    audioTracks[0]?.id || null
  );
  const [audioUrl, setAudioUrl] = useState("");

  const selectedTrack = audioTracks.find((t) => t.id === selectedTrackId);

  const handlePickAudio = async () => {
    // try {
    //   const result = await ImagePicker.launchImageLibraryAsync({
    //     mediaTypes: ['audio'],
    //     allowsEditing: false,
    //     quality: 1,
    //   });
    //   if (!result.canceled && result.assets[0]) {
    //     addNewTrack(result.assets[0].uri, 'Audio Track');
    //   }
    // } catch (error) {
    //   console.error('Error picking audio:', error);
    //   Alert.alert('Error', 'Failed to pick audio file');
    // }
  };

  const handleAddFromUrl = () => {
    if (!audioUrl.trim()) {
      Alert.alert("Error", "Please enter an audio URL");
      return;
    }

    if (!audioUrl.startsWith("http://") && !audioUrl.startsWith("https://")) {
      Alert.alert(
        "Error",
        "Please enter a valid URL starting with http:// or https://"
      );
      return;
    }

    addNewTrack(audioUrl, "Audio from URL");
    setAudioUrl("");
  };

  const addNewTrack = (uri: string, name: string) => {
    const newTrack: AudioTrack = {
      id: Date.now().toString(),
      uri,
      name,
      volume: 1.0,
      startTime: 0,
      endTime: videoDuration,
      audioStartOffset: 0,
      fadeInDuration: 0,
      fadeOutDuration: 0,
      loop: false,
    };

    onAddTrack(newTrack);
    setSelectedTrackId(newTrack.id);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Audio Tracks</Text>

      {/* Add Audio Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Add Audio</Text>

        <TouchableOpacity style={styles.button} onPress={handlePickAudio}>
          <Text style={styles.buttonIcon}>📁</Text>
          <Text style={styles.buttonText}>Pick Audio File</Text>
        </TouchableOpacity>

        <View style={styles.urlContainer}>
          <TextInput
            style={styles.urlInput}
            placeholder="Enter audio URL (https://...)"
            placeholderTextColor={colors.textTertiary}
            value={audioUrl}
            onChangeText={setAudioUrl}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TouchableOpacity style={styles.urlButton} onPress={handleAddFromUrl}>
            <Text style={styles.urlButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Audio Tracks List */}
      {audioTracks.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tracks ({audioTracks.length})</Text>

          {audioTracks.map((track) => (
            <TouchableOpacity
              key={track.id}
              style={[
                styles.trackItem,
                selectedTrackId === track.id && styles.trackItemSelected,
              ]}
              onPress={() => setSelectedTrackId(track.id)}
            >
              <View style={styles.trackInfo}>
                <Text style={styles.trackName}>{track.name}</Text>
                <Text style={styles.trackDetails}>
                  {formatTime(track.startTime)} - {formatTime(track.endTime)}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => {
                  onRemoveTrack(track.id);
                  if (selectedTrackId === track.id) {
                    setSelectedTrackId(audioTracks[0]?.id || null);
                  }
                }}
              >
                <Text style={styles.removeButtonText}>🗑️</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Track Editor */}
      {selectedTrack && (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Volume</Text>
            <View style={styles.sliderContainer}>
              <Text style={styles.sliderLabel}>
                {Math.round(selectedTrack.volume * 100)}%
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                value={selectedTrack.volume}
                onValueChange={(value) =>
                  onUpdateTrack(selectedTrack.id, { volume: value })
                }
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.surfaceVariant}
                thumbTintColor={colors.primary}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Time Range</Text>

            <View style={styles.timeControl}>
              <Text style={styles.timeLabel}>Start Time</Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>
                  {formatTime(selectedTrack.startTime)}
                </Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={videoDuration}
                  value={selectedTrack.startTime}
                  onValueChange={(value) =>
                    onUpdateTrack(selectedTrack.id, {
                      startTime: Math.min(value, selectedTrack.endTime - 0.5),
                    })
                  }
                  minimumTrackTintColor={colors.secondary}
                  maximumTrackTintColor={colors.surfaceVariant}
                  thumbTintColor={colors.secondary}
                />
              </View>
            </View>

            <View style={styles.timeControl}>
              <Text style={styles.timeLabel}>End Time</Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>
                  {formatTime(selectedTrack.endTime)}
                </Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={videoDuration}
                  value={selectedTrack.endTime}
                  onValueChange={(value) =>
                    onUpdateTrack(selectedTrack.id, {
                      endTime: Math.max(value, selectedTrack.startTime + 0.5),
                    })
                  }
                  minimumTrackTintColor={colors.secondary}
                  maximumTrackTintColor={colors.surfaceVariant}
                  thumbTintColor={colors.secondary}
                />
              </View>
            </View>

            <View style={styles.timeControl}>
              <Text style={styles.timeLabel}>Audio Start Offset</Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>
                  {formatTime(selectedTrack.audioStartOffset)}
                </Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={60}
                  value={selectedTrack.audioStartOffset}
                  onValueChange={(value) =>
                    onUpdateTrack(selectedTrack.id, { audioStartOffset: value })
                  }
                  minimumTrackTintColor={colors.accent}
                  maximumTrackTintColor={colors.surfaceVariant}
                  thumbTintColor={colors.accent}
                />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fade Effects</Text>

            <View style={styles.timeControl}>
              <Text style={styles.timeLabel}>Fade In Duration</Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>
                  {selectedTrack.fadeInDuration.toFixed(1)}s
                </Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={5}
                  step={0.1}
                  value={selectedTrack.fadeInDuration}
                  onValueChange={(value) =>
                    onUpdateTrack(selectedTrack.id, { fadeInDuration: value })
                  }
                  minimumTrackTintColor={colors.warning}
                  maximumTrackTintColor={colors.surfaceVariant}
                  thumbTintColor={colors.warning}
                />
              </View>
            </View>

            <View style={styles.timeControl}>
              <Text style={styles.timeLabel}>Fade Out Duration</Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>
                  {selectedTrack.fadeOutDuration.toFixed(1)}s
                </Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={5}
                  step={0.1}
                  value={selectedTrack.fadeOutDuration}
                  onValueChange={(value) =>
                    onUpdateTrack(selectedTrack.id, { fadeOutDuration: value })
                  }
                  minimumTrackTintColor={colors.warning}
                  maximumTrackTintColor={colors.surfaceVariant}
                  thumbTintColor={colors.warning}
                />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Options</Text>

            <TouchableOpacity
              style={styles.optionButton}
              onPress={() =>
                onUpdateTrack(selectedTrack.id, { loop: !selectedTrack.loop })
              }
            >
              <Text style={styles.optionButtonText}>
                {selectedTrack.loop ? "🔄" : "⭕"} Loop Audio
              </Text>
              <Text style={styles.optionStatus}>
                {selectedTrack.loop ? "ON" : "OFF"}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  buttonIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  buttonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  container: {
    flex: 1,
  },
  optionButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceVariant,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  optionButtonText: {
    color: colors.text,
    fontSize: 16,
  },
  optionStatus: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  removeButton: {
    padding: spacing.sm,
  },
  removeButtonText: {
    fontSize: 20,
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
  slider: {
    flex: 1,
    height: 40,
  },
  sliderContainer: {
    alignItems: "center",
    flexDirection: "row",
  },
  sliderLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
    minWidth: 60,
  },
  timeControl: {
    marginBottom: spacing.md,
  },
  timeLabel: {
    color: colors.text,
    fontSize: 14,
    marginBottom: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: spacing.lg,
  },
  trackDetails: {
    color: colors.textTertiary,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  trackInfo: {
    flex: 1,
  },
  // eslint-disable-next-line react-native/no-color-literals
  trackItem: {
    alignItems: "center",
    backgroundColor: colors.surfaceVariant,
    borderColor: "transparent",
    borderRadius: 12,
    borderWidth: 2,
    flexDirection: "row",
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  trackItemSelected: {
    borderColor: colors.primary,
  },
  trackName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  urlButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  urlButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  urlContainer: {
    flexDirection: "row",
    marginTop: spacing.md,
  },
  urlInput: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: 8,
    color: colors.text,
    flex: 1,
    fontSize: 14,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
