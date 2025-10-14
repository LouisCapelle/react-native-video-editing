import * as ImagePicker from "expo-image-picker";
import { VideoView, useVideoPlayer } from "expo-video";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import ReactNativeVideoEditing from "react-native-video-editing";

export default function App() {
  const [videoUri, setVideoUri] = useState<string>("");
  const [audioUri, setAudioUri] = useState<string>(
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  );
  const [outputPath, setOutputPath] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<string>("");

  // Video player for the mixed video∏
  const player = useVideoPlayer(
    outputPath ? `file://${outputPath}` : "",
    (player) => {
      player.loop = true;
      player.play();
    }
  );

  const pickVideo = async () => {
    try {
      // Request permissions
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission Required",
          "Please grant permission to access your media library"
        );
        return;
      }

      // Launch image picker for videos
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        setVideoUri(result.assets[0].uri);
        setStatus("Video selected!");
        setOutputPath(""); // Clear previous output
      }
    } catch (error) {
      console.error("Error picking video:", error);
      Alert.alert("Error", "Failed to pick video");
    }
  };

  const mixVideoWithAudio = async () => {
    if (!videoUri) {
      Alert.alert("No Video", "Please select a video first");
      return;
    }

    if (!audioUri) {
      Alert.alert("No Audio URL", "Please enter an audio URL");
      return;
    }

    try {
      setIsLoading(true);
      setStatus("Downloading audio and mixing...");
      setOutputPath("");

      const result = await ReactNativeVideoEditing.mixVideoWithAudio(
        videoUri,
        audioUri,
        undefined // Let the module generate a filename
      );

      if (result.success) {
        setOutputPath(result.outputPath);
        setStatus("Success! Video mixed with audio.");
        Alert.alert("Success!", `Mixed video saved to:\n${result.outputPath}`);
      } else {
        setStatus("Failed to mix video");
        Alert.alert("Error", "Failed to mix video with audio");
      }
    } catch (error: any) {
      console.error("Error mixing video:", error);
      setStatus(`Error: ${error.message || "Unknown error"}`);
      Alert.alert("Error", error.message || "Failed to mix video with audio");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
      >
        <Text style={styles.header}>Video Audio Mixer</Text>

        {/* Video Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Select Video</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={pickVideo}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>Pick Video from Library</Text>
          </TouchableOpacity>
          {videoUri ? (
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Selected Video:</Text>
              <Text style={styles.infoText} numberOfLines={2}>
                {videoUri}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Audio URL Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Enter Audio URL</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter audio URL (e.g., https://example.com/audio.mp3)"
            value={audioUri}
            onChangeText={setAudioUri}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isLoading}
            multiline
          />
          <Text style={styles.hint}>
            The audio will be mixed with the original video audio and trimmed to
            video duration.
          </Text>
        </View>

        {/* Mix Button */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Mix Video & Audio</Text>
          <TouchableOpacity
            style={[
              styles.button,
              styles.primaryButton,
              isLoading && styles.buttonDisabled,
            ]}
            onPress={mixVideoWithAudio}
            disabled={isLoading || !videoUri || !audioUri}
          >
            <Text style={[styles.buttonText, styles.primaryButtonText]}>
              {isLoading ? "Processing..." : "Mix Video with Audio"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Loading Indicator */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>{status}</Text>
          </View>
        )}

        {/* Status */}
        {status && !isLoading ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Status</Text>
            <View
              style={[
                styles.infoBox,
                outputPath ? styles.successBox : styles.errorBox,
              ]}
            >
              <Text style={styles.statusText}>{status}</Text>
            </View>
          </View>
        ) : null}

        {/* Output Path */}
        {outputPath ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Output Path</Text>
            <View style={styles.outputBox}>
              <Text style={styles.outputPath} selectable>
                {outputPath}
              </Text>
            </View>
            <Text style={styles.hint}>
              The mixed video has been saved to your device's documents
              directory.
            </Text>
          </View>
        ) : null}

        {/* Video Player */}
        {outputPath ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preview Mixed Video</Text>
            <View style={styles.videoContainer}>
              <VideoView
                style={styles.video}
                player={player}
                allowsFullscreen
                allowsPictureInPicture
              />
            </View>
            <Text style={styles.hint}>
              The video will auto-play and loop. Tap to pause/play.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 24,
    color: "#333",
    textAlign: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    color: "#333",
  },
  button: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryButton: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  buttonDisabled: {
    backgroundColor: "#CCCCCC",
    borderColor: "#CCCCCC",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#007AFF",
  },
  primaryButtonText: {
    color: "#FFFFFF",
  },
  input: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    minHeight: 80,
    textAlignVertical: "top",
  },
  hint: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
    fontStyle: "italic",
  },
  infoBox: {
    backgroundColor: "#F0F0F0",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  successBox: {
    backgroundColor: "#E8F5E9",
  },
  errorBox: {
    backgroundColor: "#FFEBEE",
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    color: "#333",
  },
  loadingContainer: {
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },
  statusText: {
    fontSize: 14,
    color: "#333",
  },
  outputBox: {
    backgroundColor: "#E3F2FD",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#90CAF9",
  },
  outputPath: {
    fontSize: 13,
    color: "#1976D2",
    fontFamily: "monospace",
  },
  videoContainer: {
    backgroundColor: "#000000",
    borderRadius: 12,
    overflow: "hidden",
    aspectRatio: 16 / 9,
  },
  video: {
    width: "100%",
    height: "100%",
  },
});
