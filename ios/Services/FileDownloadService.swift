import Foundation

/// Service for downloading remote files
public class FileDownloadService {
  
  /// Download an audio file from a remote URL
  /// - Parameter urlString: The URL string to download from
  /// - Returns: Local URL of the downloaded file
  /// - Throws: VideoEditingError if download fails
  public static func downloadAudioFile(from urlString: String) throws -> URL {
    guard let url = URL(string: urlString) else {
      throw VideoEditingError.invalidAudioURL(urlString)
    }
    
    let semaphore = DispatchSemaphore(value: 0)
    var downloadedURL: URL?
    var downloadError: Error?
    
    let task = URLSession.shared.downloadTask(with: url) { tempURL, response, error in
      defer { semaphore.signal() }
      
      if let error = error {
        downloadError = error
        return
      }
      
      guard let tempURL = tempURL else {
        downloadError = VideoEditingError.noTemporaryFile
        return
      }
      
      do {
        let destinationURL = PathGenerator.generateTempAudioPath(from: url)
        
        // Remove existing file if present
        PathGenerator.removeFileIfExists(at: destinationURL)
        
        try FileManager.default.moveItem(at: tempURL, to: destinationURL)
        downloadedURL = destinationURL
      } catch {
        downloadError = error
      }
    }
    
    task.resume()
    semaphore.wait()
    
    if let error = downloadError {
      throw VideoEditingError.downloadFailed(error.localizedDescription)
    }
    
    guard let finalURL = downloadedURL else {
      throw VideoEditingError.downloadFailed("Unknown error")
    }
    
    return finalURL
  }
}

