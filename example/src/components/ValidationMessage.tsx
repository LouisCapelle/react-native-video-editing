/* eslint-disable react-native/no-color-literals */
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface ValidationMessageProps {
  message: string;
  isValid: boolean;
}

export function ValidationMessage({
  message,
  isValid,
}: ValidationMessageProps) {
  if (!message) return null;

  return (
    <View
      style={[
        styles.validationBox,
        isValid ? styles.validBox : styles.invalidBox,
      ]}
    >
      <Text style={styles.validationText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  invalidBox: {
    backgroundColor: "#FFEBEE",
    borderColor: "#F44336",
  },
  validBox: {
    backgroundColor: "#E8F5E9",
    borderColor: "#4CAF50",
  },
  validationBox: {
    borderRadius: 12,
    borderWidth: 2,
    padding: 16,
  },
  validationText: {
    color: "#333",
    fontSize: 14,
    fontWeight: "500",
  },
});

