import React from "react";
import { Section } from "../Section";
import { TextInputField } from "../TextInputField";

interface AudioSettingsSectionProps {
  audioUri: string;
  volume: string;
  onAudioUriChange: (value: string) => void;
  onVolumeChange: (value: string) => void;
  isLoading: boolean;
}

export function AudioSettingsSection({
  audioUri,
  volume,
  onAudioUriChange,
  onVolumeChange,
  isLoading,
}: AudioSettingsSectionProps) {
  return (
    <Section title="2. Audio Settings">
      <TextInputField
        label="Audio URL:"
        value={audioUri}
        onChangeText={onAudioUriChange}
        placeholder="Enter audio URL (e.g., https://example.com/audio.mp3)"
        disabled={isLoading}
        multiline
      />

      <TextInputField
        label="Volume (0-100%):"
        value={volume}
        onChangeText={onVolumeChange}
        placeholder="100"
        keyboardType="decimal-pad"
        disabled={isLoading}
        size="small"
        hint="100 = original volume, 50 = half volume, 0 = muted"
      />
    </Section>
  );
}

