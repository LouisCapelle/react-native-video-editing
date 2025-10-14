/* eslint-disable react-native/no-raw-text */
import React from "react";
import { Text } from "react-native";
import { Button } from "../Button";
import { InfoBox, InfoBoxText } from "../InfoBox";
import { Section } from "../Section";

interface VideoSelectionSectionProps {
  videoUri: string;
  videoDuration: number | null;
  onPickVideo: () => void;
  isLoading: boolean;
}

export function VideoSelectionSection({
  videoUri,
  videoDuration,
  onPickVideo,
  isLoading,
}: VideoSelectionSectionProps) {
  return (
    <Section title="1. Select Video">
      <Button
        title="Pick Video from Library"
        onPress={onPickVideo}
        disabled={isLoading}
      />
      {videoUri ? (
        <InfoBox>
          <InfoBoxText label>Selected Video:</InfoBoxText>
          <Text numberOfLines={2}>
            <InfoBoxText>{videoUri}</InfoBoxText>
          </Text>
          {videoDuration && (
            <InfoBoxText>Duration: {videoDuration.toFixed(1)}s</InfoBoxText>
          )}
        </InfoBox>
      ) : null}
    </Section>
  );
}
