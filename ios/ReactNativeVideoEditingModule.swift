import ExpoModulesCore
import AVFoundation
import Foundation

/// Main module for video editing operations
/// Provides a React Native interface for mixing video with audio
public class ReactNativeVideoEditingModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ReactNativeVideoEditing")

    // Main function to mix video with audio
    AsyncFunction("mixVideoWithAudio") { (videoUri: String, audioUri: String, outputFileName: String?, promise: Promise) in
      DispatchQueue.global(qos: VideoEditingConstants.backgroundQueueQoS).async {
        do {
          let result = try self.mixVideoWithAudioSync(
            videoUri: videoUri,
            audioUri: audioUri,
            outputFileName: outputFileName
          )
          promise.resolve(result.toDictionary())
        } catch let error as VideoEditingError {
          promise.reject("VIDEO_MIXING_ERROR", error.localizedDescription)
        } catch {
          promise.reject("VIDEO_MIXING_ERROR", error.localizedDescription)
        }
      }
    }
  }
  
  /// Synchronously mix video with audio
  /// - Parameters:
  ///   - videoUri: URI of the video file (local file path or file:// URL)
  ///   - audioUri: URI of the audio file (local file path, file:// URL, or remote http(s):// URL)
  ///   - outputFileName: Optional custom output filename
  /// - Returns: MixingResult containing success status and output path
  /// - Throws: VideoEditingError for various failure scenarios
  private func mixVideoWithAudioSync(
    videoUri: String,
    audioUri: String,
    outputFileName: String?
  ) throws -> MixingResult {
    // Step 1: Handle audio URI (download if remote)
    let audioURL: URL
    var shouldCleanupAudio = false
    
    if URLParser.isRemoteURL(audioUri) {
      audioURL = try FileDownloadService.downloadAudioFile(from: audioUri)
      shouldCleanupAudio = true
    } else {
      audioURL = try URLParser.parseAudioURL(from: audioUri)
    }
    
    defer {
      // Cleanup downloaded audio file
      if shouldCleanupAudio {
        PathGenerator.removeFileIfExists(at: audioURL)
      }
    }
    
    // Step 2: Parse video URI
    let videoURL = try URLParser.parseVideoURL(from: videoUri)
    
    // Step 3: Generate output path
    let outputPath = PathGenerator.generateOutputPath(outputFileName: outputFileName)
    
    // Step 4: Mix video with audio using composition service
    return try VideoCompositionService.mixVideoWithAudio(
      videoURL: videoURL,
      audioURL: audioURL,
      outputPath: outputPath
    )
  }
}
