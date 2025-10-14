import Foundation

/// Result of a video mixing operation
struct MixingResult {
  let success: Bool
  let outputPath: String
  
  /// Convert to dictionary for React Native promise resolution
  func toDictionary() -> [String: Any] {
    return [
      "success": success,
      "outputPath": outputPath
    ]
  }
}

