// IMG.LY inspired dark theme
export const colors = {
  // Primary colors
  primary: '#6200EE',
  primaryLight: '#BB86FC',
  secondary: '#03DAC6',
  accent: '#BB86FC',
  
  // Background colors
  background: '#121212',
  surface: '#1E1E1E',
  surfaceVariant: '#2A2A2A',
  
  // Text colors
  text: '#FFFFFF',
  textSecondary: '#B3B3B3',
  textTertiary: '#808080',
  
  // UI colors
  border: '#333333',
  divider: '#2A2A2A',
  overlay: 'rgba(0, 0, 0, 0.5)',
  
  // Status colors
  success: '#4CAF50',
  warning: '#FFC107',
  error: '#F44336',
  
  // Timeline colors
  timelineBackground: '#1A1A1A',
  timelineScrubber: '#6200EE',
  waveformPrimary: '#6200EE',
  waveformSecondary: '#BB86FC',
  
  // Button colors
  buttonPrimary: '#6200EE',
  buttonSecondary: '#2A2A2A',
  buttonDisabled: '#1A1A1A',
  
  // Transparent colors
  transparent: 'transparent',
} as const;

export type ColorKey = keyof typeof colors;

