import Foundation

/// Utility for generating file paths
public class PathGenerator {
  
  /// Generate an output path for the mixed video
  /// - Parameter outputFileName: Optional custom filename (without .mp4 extension)
  /// - Returns: Full path to the output file
  public static func generateOutputPath(outputFileName: String?) -> String {
    let documentsPath = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
    
    let fileName: String
    if let customFileName = outputFileName {
      fileName = customFileName
    } else {
      let timestamp = Int(Date().timeIntervalSince1970)
      fileName = "\(VideoEditingConstants.defaultOutputPrefix)\(timestamp)"
    }
    
    let finalFileName = fileName.hasSuffix(VideoEditingConstants.mp4Extension) 
      ? fileName 
      : "\(fileName)\(VideoEditingConstants.mp4Extension)"
    
    return documentsPath.appendingPathComponent(finalFileName).path
  }
  
  /// Generate a temporary path for downloaded audio files
  /// - Parameter originalURL: The original URL to extract the filename from
  /// - Returns: Full path to the temporary file
  public static func generateTempAudioPath(from originalURL: URL) -> URL {
    let tempDirectory = FileManager.default.temporaryDirectory
    let fileName: String
    
    if originalURL.lastPathComponent.isEmpty {
      let uuid = UUID().uuidString
      fileName = "\(VideoEditingConstants.defaultAudioPrefix)\(uuid)\(VideoEditingConstants.mp3Extension)"
    } else {
      fileName = originalURL.lastPathComponent
    }
    
    return tempDirectory.appendingPathComponent(fileName)
  }
  
  /// Remove a file if it exists at the given path
  /// - Parameter path: The path to check and remove
  public static func removeFileIfExists(at path: String) throws {
    let url = URL(fileURLWithPath: path)
    if FileManager.default.fileExists(atPath: path) {
      try FileManager.default.removeItem(at: url)
    }
  }
  
  /// Remove a file if it exists at the given URL
  /// - Parameter url: The URL to check and remove
  public static func removeFileIfExists(at url: URL) {
    try? FileManager.default.removeItem(at: url)
  }
}

