import Foundation

/// Constants used throughout the video editing module
enum VideoEditingConstants {
  // File extensions
  static let mp4Extension = ".mp4"
  static let mp3Extension = ".mp3"
  
  // URL schemes
  static let httpScheme = "http://"
  static let httpsScheme = "https://"
  static let fileScheme = "file://"
  
  // Export settings
  static let exportPreset = "AVAssetExportPresetHighestQuality"
  static let shouldOptimizeForNetwork = true
  
  // File naming
  static let defaultOutputPrefix = "mixed_video_"
  static let defaultAudioPrefix = "audio_"
  
  // Quality of service
  static let backgroundQueueQoS = DispatchQoS.QoSClass.userInitiated
}

