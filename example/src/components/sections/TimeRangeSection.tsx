import React from "react";
import { StyleSheet, View } from "react-native";
import { Section } from "../Section";
import { TextInputField } from "../TextInputField";

interface TimeRangeSectionProps {
  startTime: string;
  endTime: string;
  videoDuration: number | null;
  onStartTimeChange: (value: string) => void;
  onEndTimeChange: (value: string) => void;
  isLoading: boolean;
}

export function TimeRangeSection({
  startTime,
  endTime,
  videoDuration,
  onStartTimeChange,
  onEndTimeChange,
  isLoading,
}: TimeRangeSectionProps) {
  return (
    <Section title="3. Time Range">
      <View style={styles.row}>
        <TextInputField
          label="Start Time (s):"
          value={startTime}
          onChangeText={onStartTimeChange}
          placeholder="0"
          keyboardType="decimal-pad"
          disabled={isLoading}
          size="small"
          style={styles.inputGroup}
        />

        <TextInputField
          label="End Time (s):"
          value={endTime}
          onChangeText={onEndTimeChange}
          placeholder={videoDuration ? videoDuration.toFixed(1) : "Auto"}
          keyboardType="decimal-pad"
          disabled={isLoading}
          size="small"
          style={styles.inputGroup}
          hint="Leave empty to use full video duration"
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

