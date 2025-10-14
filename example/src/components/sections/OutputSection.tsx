/* eslint-disable react-native/no-color-literals */
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { InfoBox, InfoBoxText } from "../InfoBox";
import { Section } from "../Section";
import { VideoPlayer } from "../VideoPlayer";

interface OutputSectionProps {
  outputPath: string;
  status: string;
  isLoading: boolean;
}

export function OutputSection({
  outputPath,
  status,
  isLoading,
}: OutputSectionProps) {
  if (!outputPath && !status) return null;

  return (
    <>
      {/* Status */}
      {status && !isLoading ? (
        <Section title="Status">
          <InfoBox variant={outputPath ? "success" : "error"}>
            <InfoBoxText>{status}</InfoBoxText>
          </InfoBox>
        </Section>
      ) : null}

      {/* Output Path */}
      {outputPath ? (
        <Section title="Output Path">
          <View style={styles.outputBox}>
            <Text style={styles.outputPath} selectable>
              {outputPath}
            </Text>
          </View>
        </Section>
      ) : null}

      {/* Video Player */}
      {outputPath ? (
        <Section title="Preview Mixed Video">
          <VideoPlayer uri={`file://${outputPath}`} />
          <Text style={styles.hint}>
            The video will auto-play and loop. Tap to pause/play.
          </Text>
        </Section>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: "#666",
    fontSize: 12,
    fontStyle: "italic",
    marginTop: 8,
  },
  outputBox: {
    backgroundColor: "#E3F2FD",
    borderColor: "#90CAF9",
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  outputPath: {
    color: "#1976D2",
    fontFamily: "monospace",
    fontSize: 13,
  },
});

