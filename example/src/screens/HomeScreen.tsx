/* eslint-disable react-native/no-color-literals */
import React from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/AppNavigator";

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Home"
>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export function HomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
      >
        <Text style={styles.header}>Video Editing Tools</Text>
        <Text style={styles.subtitle}>
          Choose a tool to start editing your videos
        </Text>

        <View style={styles.cardsContainer}>
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("VideoEditor")}
            activeOpacity={0.7}
          >
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>🎬</Text>
            </View>
            <Text style={styles.cardTitle}>Video Editor</Text>
            <Text style={styles.cardDescription}>
              Edit videos with music, trim audio, adjust volume, and add fade
              effects
            </Text>
            <View style={styles.featuresContainer}>
              <Text style={styles.feature}>• Visual timeline</Text>
              <Text style={styles.feature}>• Audio trimming</Text>
              <Text style={styles.feature}>• Fade effects</Text>
              <Text style={styles.feature}>• Live preview</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    elevation: 4,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardDescription: {
    color: "#666",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  cardTitle: {
    color: "#333",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  cardsContainer: {
    gap: 16,
  },
  container: {
    backgroundColor: "#F5F5F5",
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  feature: {
    color: "#6200EE",
    fontSize: 12,
    marginBottom: 4,
  },
  featuresContainer: {
    borderLeftColor: "#6200EE",
    borderLeftWidth: 3,
    paddingLeft: 12,
  },
  header: {
    color: "#333",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  icon: {
    fontSize: 48,
  },
  iconContainer: {
    alignItems: "center",
    backgroundColor: "#F0E6FF",
    borderRadius: 20,
    height: 80,
    justifyContent: "center",
    marginBottom: 16,
    width: 80,
  },
  scrollView: {
    flex: 1,
  },
  subtitle: {
    color: "#666",
    fontSize: 16,
    marginBottom: 32,
    textAlign: "center",
  },
});

