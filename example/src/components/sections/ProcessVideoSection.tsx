import React from "react";
import { Button } from "../Button";
import { Section } from "../Section";

interface ProcessVideoSectionProps {
  onProcess: () => void;
  isLoading: boolean;
  disabled: boolean;
}

export function ProcessVideoSection({
  onProcess,
  isLoading,
  disabled,
}: ProcessVideoSectionProps) {
  return (
    <Section title="7. Process Video">
      <Button
        title={isLoading ? "Processing..." : "Mix Video with Audio"}
        onPress={onProcess}
        disabled={disabled}
        variant="primary"
      />
    </Section>
  );
}

