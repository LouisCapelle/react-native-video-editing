import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert } from "react-native";

export function useVideoSelection() {
  const [videoUri, setVideoUri] = useState<string>("");
  const [videoDuration, setVideoDuration] = useState<number | null>(null);

  const pickVideo = async (onVideoPicked?: (duration: number) => void) => {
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

        // Get video duration if available (expo-image-picker returns milliseconds, convert to seconds)
        if (result.assets[0].duration) {
          const durationInSeconds = result.assets[0].duration / 1000;
          setVideoDuration(durationInSeconds);
          onVideoPicked?.(durationInSeconds);
        }
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error picking video:", error);
      Alert.alert("Error", "Failed to pick video");
    }
  };

  return {
    videoUri,
    videoDuration,
    pickVideo,
    setVideoUri,
    setVideoDuration,
  };
}

