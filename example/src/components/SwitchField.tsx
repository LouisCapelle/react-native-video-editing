import React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";

interface SwitchFieldProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  hint?: string;
}

export function SwitchField({
  label,
  value,
  onValueChange,
  disabled = false,
  hint,
}: SwitchFieldProps) {
  return (
    <View style={styles.container}>
      <View style={styles.switchRow}>
        <Text style={styles.label}>{label}</Text>
        <Switch
          value={value}
          onValueChange={onValueChange}
          disabled={disabled}
          trackColor={{ false: "#E0E0E0", true: "#007AFF" }}
          thumbColor="#FFFFFF"
        />
      </View>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  // eslint-disable-next-line react-native/no-color-literals
  hint: {
    color: "#666",
    fontSize: 12,
    fontStyle: "italic",
    marginTop: 4,
  },
  // eslint-disable-next-line react-native/no-color-literals
  label: {
    color: "#666",
    fontSize: 14,
    fontWeight: "500",
  },
  switchRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
});

