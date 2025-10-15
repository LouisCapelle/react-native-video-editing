import Foundation

/// Custom error types for video editing operations
public enum VideoEditingError: Error {
  // URL and file errors
  case invalidAudioURL(String)
  case invalidVideoURL(String)
  case remoteVideoNotSupported
  case fileNotFound(String)
  
  // Download errors
  case downloadFailed(String)
  case noTemporaryFile
  
  // Asset errors
  case noVideoTrack
  case noAudioTrack
  case cannotCreateTrack(String)
  
  // Export errors
  case cannotCreateExportSession
  case exportFailed(String)
  case exportSessionError(Error)
  
  // Validation errors
  case invalidParameter(String)
  
  public var localizedDescription: String {
    switch self {
    case .invalidAudioURL(let url):
      return "Invalid audio URL: \(url)"
    case .invalidVideoURL(let url):
      return "Invalid video URL: \(url)"
    case .remoteVideoNotSupported:
      return "Remote video URLs are not supported. Please use a local file."
    case .fileNotFound(let path):
      return "File not found: \(path)"
    case .downloadFailed(let reason):
      return "Download failed: \(reason)"
    case .noTemporaryFile:
      return "Download failed: no temporary file created"
    case .noVideoTrack:
      return "Video file has no video track"
    case .noAudioTrack:
      return "Audio file has no audio track"
    case .cannotCreateTrack(let trackType):
      return "Failed to create \(trackType) track"
    case .cannotCreateExportSession:
      return "Failed to create export session"
    case .exportFailed(let reason):
      return "Export failed: \(reason)"
    case .exportSessionError(let error):
      return "Export session error: \(error.localizedDescription)"
    case .invalidParameter(let message):
      return "Invalid parameter: \(message)"
    }
  }
}

