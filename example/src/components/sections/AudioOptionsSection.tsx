import React from "react";
import { Section } from "../Section";
import { SwitchField } from "../SwitchField";

interface AudioOptionsSectionProps {
  loop: boolean;
  replaceOriginalAudio: boolean;
  onLoopChange: (value: boolean) => void;
  onReplaceOriginalAudioChange: (value: boolean) => void;
  isLoading: boolean;
}

export function AudioOptionsSection({
  loop,
  replaceOriginalAudio,
  onLoopChange,
  onReplaceOriginalAudioChange,
  isLoading,
}: AudioOptionsSectionProps) {
  return (
    <Section title="6. Audio Options">
      <SwitchField
        label="Loop Audio:"
        value={loop}
        onValueChange={onLoopChange}
        disabled={isLoading}
        hint="If enabled, audio will repeat to fill the entire time range"
      />

      <SwitchField
        label="Replace Original Audio:"
        value={replaceOriginalAudio}
        onValueChange={onReplaceOriginalAudioChange}
        disabled={isLoading}
        hint="If enabled, original video audio will be removed (otherwise mixed)"
      />
    </Section>
  );
}

