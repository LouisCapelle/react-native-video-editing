import { useState } from "react";
import { Alert } from "react-native";
import ReactNativeVideoEditing from "react-native-video-editing";
import type { AudioTrackOptions } from "react-native-video-editing";

export function useVideoMixing() {
  const [outputPath, setOutputPath] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<string>("");

  const mixVideo = async (
    videoUri: string,
    audioTrackOptions: AudioTrackOptions
  ) => {
    try {
      setIsLoading(true);
      setStatus("Processing video with advanced audio options...");
      setOutputPath("");

      const result = await ReactNativeVideoEditing.mixVideoWithAudio(
        videoUri,
        [audioTrackOptions],
        undefined
      );

      if (result.success) {
        setOutputPath(result.outputPath);
        setStatus("Success! Video mixed with audio.");
        Alert.alert("Success!", `Mixed video saved to:\n${result.outputPath}`);
      } else {
        setStatus("Failed to mix video");
        Alert.alert("Error", "Failed to mix video with audio");
      }
    } catch (error: unknown) {
      // eslint-disable-next-line no-console
      console.error("Error mixing video:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      setStatus(`Error: ${errorMessage}`);
      Alert.alert("Error", errorMessage || "Failed to mix video with audio");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    outputPath,
    isLoading,
    status,
    mixVideo,
    setOutputPath,
  };
}

