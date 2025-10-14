/* eslint-disable react-native/no-color-literals */
import React from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

interface InfoBoxProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "error" | "warning";
  style?: StyleProp<ViewStyle>;
}

export function InfoBox({
  children,
  variant = "default",
  style,
}: InfoBoxProps) {
  return (
    <View
      style={[
        styles.container,
        variant === "success" && styles.successBox,
        variant === "error" && styles.errorBox,
        variant === "warning" && styles.warningBox,
        style,
      ]}
    >
      {children}
    </View>
  );
}

interface InfoBoxTextProps {
  children: React.ReactNode;
  label?: boolean;
}

export function InfoBoxText({ children, label = false }: InfoBoxTextProps) {
  return (
    <Text style={label ? styles.infoLabel : styles.infoText}>{children}</Text>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F0F0F0",
    borderRadius: 8,
    marginTop: 12,
    padding: 12,
  },
  errorBox: {
    backgroundColor: "#FFEBEE",
  },
  infoLabel: {
    color: "#666",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  infoText: {
    color: "#333",
    fontSize: 12,
  },
  successBox: {
    backgroundColor: "#E8F5E9",
  },
  warningBox: {
    backgroundColor: "#FFF3E0",
  },
});

