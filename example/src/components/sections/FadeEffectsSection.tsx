import React from "react";
import { StyleSheet, View } from "react-native";
import { Section } from "../Section";
import { TextInputField } from "../TextInputField";

interface FadeEffectsSectionProps {
  fadeInDuration: string;
  fadeOutDuration: string;
  onFadeInChange: (value: string) => void;
  onFadeOutChange: (value: string) => void;
  isLoading: boolean;
}

export function FadeEffectsSection({
  fadeInDuration,
  fadeOutDuration,
  onFadeInChange,
  onFadeOutChange,
  isLoading,
}: FadeEffectsSectionProps) {
  return (
    <Section title="5. Fade Effects">
      <View style={styles.row}>
        <TextInputField
          label="Fade In (s):"
          value={fadeInDuration}
          onChangeText={onFadeInChange}
          placeholder="0"
          keyboardType="decimal-pad"
          disabled={isLoading}
          size="small"
          style={styles.inputGroup}
        />

        <TextInputField
          label="Fade Out (s):"
          value={fadeOutDuration}
          onChangeText={onFadeOutChange}
          placeholder="0"
          keyboardType="decimal-pad"
          disabled={isLoading}
          size="small"
          style={styles.inputGroup}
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

