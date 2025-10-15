import React from "react";
import { StyleSheet, View } from "react-native";
import { Section } from "../Section";
import { TextInputField } from "../TextInputField";

interface AudioSourceSectionProps {
  audioStartOffset: string;
  audioDuration: string;
  onAudioStartOffsetChange: (value: string) => void;
  onAudioDurationChange: (value: string) => void;
  isLoading: boolean;
}

export function AudioSourceSection({
  audioStartOffset,
  audioDuration,
  onAudioStartOffsetChange,
  onAudioDurationChange,
  isLoading,
}: AudioSourceSectionProps) {
  return (
    <Section title="4. Audio Source Options">
      <View style={styles.row}>
        <TextInputField
          label="Audio Offset (s):"
          value={audioStartOffset}
          onChangeText={onAudioStartOffsetChange}
          placeholder="0"
          keyboardType="decimal-pad"
          disabled={isLoading}
          size="small"
          style={styles.inputGroup}
        />

        <TextInputField
          label="Audio Duration (s):"
          value={audioDuration}
          onChangeText={onAudioDurationChange}
          placeholder="Auto"
          keyboardType="decimal-pad"
          disabled={isLoading}
          size="small"
          style={styles.inputGroup}
          hint="Offset: where to start in audio file. Duration: how much to use."
        />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  inputGroup: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
});

