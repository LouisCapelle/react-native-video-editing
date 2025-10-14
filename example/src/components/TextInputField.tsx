/* eslint-disable react-native/no-color-literals */
import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type ViewStyle,
} from "react-native";

interface TextInputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  disabled?: boolean;
  multiline?: boolean;
  hint?: string;
  size?: "small" | "normal";
  style?: StyleProp<ViewStyle>;
}

export function TextInputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  disabled = false,
  multiline = false,
  hint,
  size = "normal",
  style,
}: TextInputFieldProps) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          size === "small" ? styles.smallInput : styles.input,
          multiline && styles.multiline,
        ]}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        editable={!disabled}
        autoCapitalize="none"
        autoCorrect={false}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  hint: {
    color: "#666",
    fontSize: 12,
    fontStyle: "italic",
    marginTop: 4,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E0E0E0",
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 14,
    marginBottom: 8,
    minHeight: 80,
    padding: 16,
    textAlignVertical: "top",
  },
  label: {
    color: "#666",
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  multiline: {
    minHeight: 80,
  },
  smallInput: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E0E0E0",
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 14,
    padding: 12,
  },
});

