import ExpoModulesCore
import AVFoundation
import Foundation

public class ReactNativeVideoEditingModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ReactNativeVideoEditing")

    // Main function to mix video with audio
    AsyncFunction("mixVideoWithAudio") { (videoUri: String, audioUri: String, outputFileName: String?, promise: Promise) in
      DispatchQueue.global(qos: .userInitiated).async {
        do {
          let result = try self.mixVideoWithAudioSync(
            videoUri: videoUri,
            audioUri: audioUri,
            outputFileName: outputFileName
          )
          promise.resolve(result)
        } catch {
          promise.reject("VIDEO_MIXING_ERROR", error.localizedDescription)
        }
      }
    }
  }
  
  private func mixVideoWithAudioSync(videoUri: String, audioUri: String, outputFileName: String?) throws -> [String: Any] {
    // Step 1: Download audio file if it's a remote URL
    let audioURL: URL
    var shouldCleanupAudio = false
    
    if audioUri.hasPrefix("http://") || audioUri.hasPrefix("https://") {
      audioURL = try downloadAudioFile(from: audioUri)
      shouldCleanupAudio = true
    } else {
      // Local file
      if audioUri.hasPrefix("file://") {
        audioURL = URL(string: audioUri)!
      } else {
        audioURL = URL(fileURLWithPath: audioUri)
      }
    }
    
    defer {
      // Cleanup downloaded audio file
      if shouldCleanupAudio {
        try? FileManager.default.removeItem(at: audioURL)
      }
    }
    
    // Step 2: Parse video URI
    let videoURL: URL
    if videoUri.hasPrefix("file://") {
      videoURL = URL(string: videoUri)!
    } else if videoUri.hasPrefix("http://") || videoUri.hasPrefix("https://") {
      throw NSError(domain: "VideoEditing", code: 1, userInfo: [NSLocalizedDescriptionKey: "Remote video URLs are not supported. Please use a local file."])
    } else {
      videoURL = URL(fileURLWithPath: videoUri)
    }
    
    // Step 3: Load assets
    let videoAsset = AVURLAsset(url: videoURL)
    let audioAsset = AVURLAsset(url: audioURL)
    
    // Step 4: Create composition
    let composition = AVMutableComposition()
    
    // Add video track
    guard let videoTrack = composition.addMutableTrack(
      withMediaType: .video,
      preferredTrackID: kCMPersistentTrackID_Invalid
    ) else {
      throw NSError(domain: "VideoEditing", code: 2, userInfo: [NSLocalizedDescriptionKey: "Failed to create video track"])
    }
    
    guard let videoAssetTrack = videoAsset.tracks(withMediaType: .video).first else {
      throw NSError(domain: "VideoEditing", code: 3, userInfo: [NSLocalizedDescriptionKey: "Video file has no video track"])
    }
    
    let videoDuration = videoAsset.duration
    let videoTimeRange = CMTimeRange(start: .zero, duration: videoDuration)
    
    try videoTrack.insertTimeRange(videoTimeRange, of: videoAssetTrack, at: .zero)
    
    // Add original video audio if it exists
    if let originalAudioTrack = videoAsset.tracks(withMediaType: .audio).first {
      guard let compositionAudioTrack1 = composition.addMutableTrack(
        withMediaType: .audio,
        preferredTrackID: kCMPersistentTrackID_Invalid
      ) else {
        throw NSError(domain: "VideoEditing", code: 4, userInfo: [NSLocalizedDescriptionKey: "Failed to create audio track for original audio"])
      }
      
      try compositionAudioTrack1.insertTimeRange(videoTimeRange, of: originalAudioTrack, at: .zero)
    }
    
    // Add new audio track (trimmed to video duration)
    guard let newAudioTrack = audioAsset.tracks(withMediaType: .audio).first else {
      throw NSError(domain: "VideoEditing", code: 5, userInfo: [NSLocalizedDescriptionKey: "Audio file has no audio track"])
    }
    
    guard let compositionAudioTrack2 = composition.addMutableTrack(
      withMediaType: .audio,
      preferredTrackID: kCMPersistentTrackID_Invalid
    ) else {
      throw NSError(domain: "VideoEditing", code: 6, userInfo: [NSLocalizedDescriptionKey: "Failed to create audio track for new audio"])
    }
    
    // Trim audio to video duration
    let audioDuration = min(audioAsset.duration, videoDuration)
    let audioTimeRange = CMTimeRange(start: .zero, duration: audioDuration)
    
    try compositionAudioTrack2.insertTimeRange(audioTimeRange, of: newAudioTrack, at: .zero)
    
    // Step 5: Export composition
    let outputPath = generateOutputPath(outputFileName: outputFileName)
    let outputURL = URL(fileURLWithPath: outputPath)
    
    // Remove existing file if present
    if FileManager.default.fileExists(atPath: outputPath) {
      try FileManager.default.removeItem(at: outputURL)
    }
    
    guard let exportSession = AVAssetExportSession(
      asset: composition,
      presetName: AVAssetExportPresetHighestQuality
    ) else {
      throw NSError(domain: "VideoEditing", code: 7, userInfo: [NSLocalizedDescriptionKey: "Failed to create export session"])
    }
    
    exportSession.outputURL = outputURL
    exportSession.outputFileType = .mp4
    exportSession.shouldOptimizeForNetworkUse = true
    
    // Wait for export to complete
    let semaphore = DispatchSemaphore(value: 0)
    var exportError: Error?
    
    exportSession.exportAsynchronously {
      if exportSession.status == .failed {
        exportError = exportSession.error
      }
      semaphore.signal()
    }
    
    semaphore.wait()
    
    if let error = exportError {
      throw error
    }
    
    guard exportSession.status == .completed else {
      throw NSError(domain: "VideoEditing", code: 8, userInfo: [NSLocalizedDescriptionKey: "Export failed with status: \(exportSession.status.rawValue)"])
    }
    
    return [
      "success": true,
      "outputPath": outputPath
    ]
  }
  
  private func downloadAudioFile(from urlString: String) throws -> URL {
    guard let url = URL(string: urlString) else {
      throw NSError(domain: "VideoEditing", code: 9, userInfo: [NSLocalizedDescriptionKey: "Invalid audio URL"])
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
        downloadError = NSError(domain: "VideoEditing", code: 10, userInfo: [NSLocalizedDescriptionKey: "Download failed: no temporary file"])
        return
      }
      
      // Move to a permanent temp location
      let tempDirectory = FileManager.default.temporaryDirectory
      let fileName = url.lastPathComponent.isEmpty ? "audio_\(UUID().uuidString).mp3" : url.lastPathComponent
      let destinationURL = tempDirectory.appendingPathComponent(fileName)
      
      do {
        // Remove if exists
        if FileManager.default.fileExists(atPath: destinationURL.path) {
          try FileManager.default.removeItem(at: destinationURL)
        }
        try FileManager.default.moveItem(at: tempURL, to: destinationURL)
        downloadedURL = destinationURL
      } catch {
        downloadError = error
      }
    }
    
    task.resume()
    semaphore.wait()
    
    if let error = downloadError {
      throw error
    }
    
    guard let finalURL = downloadedURL else {
      throw NSError(domain: "VideoEditing", code: 11, userInfo: [NSLocalizedDescriptionKey: "Failed to download audio file"])
    }
    
    return finalURL
  }
  
  private func generateOutputPath(outputFileName: String?) -> String {
    let documentsPath = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
    let fileName = outputFileName ?? "mixed_video_\(Int(Date().timeIntervalSince1970)).mp4"
    let finalFileName = fileName.hasSuffix(".mp4") ? fileName : "\(fileName).mp4"
    return documentsPath.appendingPathComponent(finalFileName).path
  }
}
