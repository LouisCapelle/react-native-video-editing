import Foundation
import AVFoundation

/// Constants used throughout the video editing module
public enum VideoEditingConstants {
  // File extensions
  public static let mp4Extension = ".mp4"
  public static let mp3Extension = ".mp3"
  
  // URL schemes
  public static let httpScheme = "http://"
  public static let httpsScheme = "https://"
  public static let fileScheme = "file://"
  
  // Export settings
  public static let exportPreset = "AVAssetExportPresetHighestQuality"
  public static let shouldOptimizeForNetwork = true
  
  // File naming
  public static let defaultOutputPrefix = "mixed_video_"
  public static let defaultAudioPrefix = "audio_"
  
  // Quality of service
  public static let backgroundQueueQoS = DispatchQoS.QoSClass.userInitiated
  
  // Time scale for CMTime operations (600 is standard for video editing)
  public static let preferredTimescale: CMTimeScale = 600
}

