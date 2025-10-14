import Foundation

/// Utility for parsing and validating URLs
public class URLParser {
  
  /// Parse a video URI string into a URL
  /// - Parameter uri: The URI string (file://, http://, https://, or local path)
  /// - Returns: A valid URL
  /// - Throws: VideoEditingError if the URI is invalid or remote videos are used
  public static func parseVideoURL(from uri: String) throws -> URL {
    if uri.hasPrefix(VideoEditingConstants.fileScheme) {
      guard let url = URL(string: uri) else {
        throw VideoEditingError.invalidVideoURL(uri)
      }
      return url
    } else if uri.hasPrefix(VideoEditingConstants.httpScheme) || 
              uri.hasPrefix(VideoEditingConstants.httpsScheme) {
      throw VideoEditingError.remoteVideoNotSupported
    } else {
      return URL(fileURLWithPath: uri)
    }
  }
  
  /// Parse an audio URI string into a URL
  /// - Parameter uri: The URI string (file://, or local path)
  /// - Returns: A valid URL
  /// - Throws: VideoEditingError if the URI is invalid
  /// - Note: For remote URLs, use FileDownloadService instead
  public static func parseAudioURL(from uri: String) throws -> URL {
    if uri.hasPrefix(VideoEditingConstants.fileScheme) {
      guard let url = URL(string: uri) else {
        throw VideoEditingError.invalidAudioURL(uri)
      }
      return url
    } else {
      return URL(fileURLWithPath: uri)
    }
  }
  
  /// Check if a URI is a remote URL
  /// - Parameter uri: The URI string to check
  /// - Returns: true if the URI starts with http:// or https://
  public static func isRemoteURL(_ uri: String) -> Bool {
    return uri.hasPrefix(VideoEditingConstants.httpScheme) || 
           uri.hasPrefix(VideoEditingConstants.httpsScheme)
  }
}

