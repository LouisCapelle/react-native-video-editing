import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { colors, spacing } from '../../theme';

interface WelcomeGuideProps {
  onClose: () => void;
}

export function WelcomeGuide({ onClose }: WelcomeGuideProps) {
  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Welcome to Video Editor! 🎬</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Start Guide</Text>
          
          <View style={styles.step}>
            <Text style={styles.stepNumber}>1</Text>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Pick a Video</Text>
              <Text style={styles.stepDescription}>
                Tap "Pick Video" to import a video from your device
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <Text style={styles.stepNumber}>2</Text>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Add Audio Tracks</Text>
              <Text style={styles.stepDescription}>
                Tap the 🎵 Audio button to add background music or audio from URLs
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <Text style={styles.stepNumber}>3</Text>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Customize Settings</Text>
              <Text style={styles.stepDescription}>
                Adjust volume, timing, and fade effects for each audio track
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <Text style={styles.stepNumber}>4</Text>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Export & Share</Text>
              <Text style={styles.stepDescription}>
                Tap 💾 Export to create your final video and share it!
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.features}>
          <Text style={styles.featuresTitle}>Features Available:</Text>
          <Text style={styles.feature}>✓ Volume control (0-100%)</Text>
          <Text style={styles.feature}>✓ Precise audio trimming</Text>
          <Text style={styles.feature}>✓ Fade in/out effects</Text>
          <Text style={styles.feature}>✓ Audio looping</Text>
          <Text style={styles.feature}>✓ Timeline visualization</Text>
          <Text style={styles.feature}>✓ Real-time preview</Text>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.button} onPress={onClose}>
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
  },
  buttonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    flex: 1,
    padding: spacing.lg,
  },
  content: {
    flex: 1,
  },
  feature: {
    color: colors.text,
    fontSize: 14,
    marginBottom: spacing.xs,
    paddingLeft: spacing.sm,
  },
  features: {
    backgroundColor: colors.surfaceVariant,
    borderLeftColor: colors.secondary,
    borderLeftWidth: 3,
    borderRadius: 8,
    marginTop: spacing.lg,
    padding: spacing.md,
  },
  featuresTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
  },
  step: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  stepContent: {
    flex: 1,
  },
  stepDescription: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  stepNumber: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    height: 36,
    lineHeight: 36,
    marginRight: spacing.md,
    textAlign: 'center',
    width: 36,
  },
  stepTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

