import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface SectionProps {
  title?: string;
  children: React.ReactNode;
}

export function Section({ title, children }: SectionProps) {
  return (
    <View style={styles.section}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  // eslint-disable-next-line react-native/no-color-literals
  sectionTitle: {
    color: "#333",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
});

