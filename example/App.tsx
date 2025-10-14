/* eslint-disable react-native/no-color-literals */
import React from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { LoadingOverlay, Section, ValidationMessage } from "./src/components";
import {
  AudioOptionsSection,
  AudioSettingsSection,
  AudioSourceSection,
  FadeEffectsSection,
  OutputSection,
  ProcessVideoSection,
  TimeRangeSection,
  VideoSelectionSection,
} from "./src/components/sections";
import { useAudioOptions } from "./src/hooks/useAudioOptions";
import { useValidation } from "./src/hooks/useValidation";
import { useVideoMixing } from "./src/hooks/useVideoMixing";
import { useVideoSelection } from "./src/hooks/useVideoSelection";

export default function App() {
  const { videoUri, videoDuration, pickVideo } = useVideoSelection();

  const audioOptions = useAudioOptions();

  const { validationMessage, isValid } = useValidation({
    startTime: audioOptions.startTime,
    endTime: audioOptions.endTime,
    audioStartOffset: audioOptions.audioStartOffset,
    audioDuration: audioOptions.audioDuration,
    fadeInDuration: audioOptions.fadeInDuration,
    fadeOutDuration: audioOptions.fadeOutDuration,
    videoDuration,
  });

  const { outputPath, isLoading, status, mixVideo, setOutputPath } =
    useVideoMixing();

  const handlePickVideo = async () => {
    await pickVideo((duration) => {
      if (!audioOptions.endTime) {
        audioOptions.setEndTime(duration.toFixed(1));
      }
    });
    setOutputPath("");
  };

  const handleMixVideo = async () => {
    if (!videoUri) {
      Alert.alert("No Video", "Please select a video first");
      return;
    }

    if (!audioOptions.audioUri) {
      Alert.alert("No Audio URL", "Please enter an audio URL");
      return;
    }

    if (!isValid) {
      Alert.alert(
        "Invalid Configuration",
        validationMessage.replace(/[❌✅]/g, "").trim()
      );
      return;
    }

    const audioTrackOptions = audioOptions.buildAudioTrackOptions();
    await mixVideo(videoUri, audioTrackOptions);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
      >
        <Text style={styles.header}>Advanced Video Audio Mixer</Text>

        <VideoSelectionSection
          videoUri={videoUri}
          videoDuration={videoDuration}
          onPickVideo={handlePickVideo}
          isLoading={isLoading}
        />

        <AudioSettingsSection
          audioUri={audioOptions.audioUri}
          volume={audioOptions.volume}
          onAudioUriChange={audioOptions.setAudioUri}
          onVolumeChange={audioOptions.setVolume}
          isLoading={isLoading}
        />

        <TimeRangeSection
          startTime={audioOptions.startTime}
          endTime={audioOptions.endTime}
          videoDuration={videoDuration}
          onStartTimeChange={audioOptions.setStartTime}
          onEndTimeChange={audioOptions.setEndTime}
          isLoading={isLoading}
        />

        <AudioSourceSection
          audioStartOffset={audioOptions.audioStartOffset}
          audioDuration={audioOptions.audioDuration}
          onAudioStartOffsetChange={audioOptions.setAudioStartOffset}
          onAudioDurationChange={audioOptions.setAudioDuration}
          isLoading={isLoading}
        />

        <FadeEffectsSection
          fadeInDuration={audioOptions.fadeInDuration}
          fadeOutDuration={audioOptions.fadeOutDuration}
          onFadeInChange={audioOptions.setFadeInDuration}
          onFadeOutChange={audioOptions.setFadeOutDuration}
          isLoading={isLoading}
        />

        <AudioOptionsSection
          loop={audioOptions.loop}
          replaceOriginalAudio={audioOptions.replaceOriginalAudio}
          onLoopChange={audioOptions.setLoop}
          onReplaceOriginalAudioChange={audioOptions.setReplaceOriginalAudio}
          isLoading={isLoading}
        />

        {validationMessage ? (
          <Section>
            <ValidationMessage message={validationMessage} isValid={isValid} />
          </Section>
        ) : null}

        <ProcessVideoSection
          onProcess={handleMixVideo}
          isLoading={isLoading}
          disabled={
            isLoading || !videoUri || !audioOptions.audioUri || !isValid
          }
        />

        <LoadingOverlay isLoading={isLoading} message={status} />

        <OutputSection
          outputPath={outputPath}
          status={status}
          isLoading={isLoading}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F5F5F5",
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    color: "#333",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 24,
    textAlign: "center",
  },
  scrollView: {
    flex: 1,
  },
});
