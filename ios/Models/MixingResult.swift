import Foundation

/// Result of a video mixing operation
public struct MixingResult {
  public let success: Bool
  public let outputPath: String
  
  public init(success: Bool, outputPath: String) {
    self.success = success
    self.outputPath = outputPath
  }
  
  /// Convert to dictionary for React Native promise resolution
  public func toDictionary() -> [String: Any] {
    return [
      "success": success,
      "outputPath": outputPath
    ]
  }
}

