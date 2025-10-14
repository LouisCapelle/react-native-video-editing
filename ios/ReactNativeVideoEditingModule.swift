import ExpoModulesCore
import AVFoundation
import Foundation

/// Validated audio track configuration after processing user options
public struct ValidatedAudioTrack {
  public let audioAsset: AVURLAsset
  public let videoInsertionStart: CMTime
  public let videoInsertionEnd: CMTime
  public let audioSourceStart: CMTime
  public let audioSourceDuration: CMTime
  public let volume: Float
  public let fadeInDuration: CMTime
  public let fadeOutDuration: CMTime
  public let shouldLoop: Bool
  public let replaceOriginalAudio: Bool
  
  public init(
    audioAsset: AVURLAsset,
    videoInsertionStart: CMTime,
    videoInsertionEnd: CMTime,
    audioSourceStart: CMTime,
    audioSourceDuration: CMTime,
    volume: Float,
    fadeInDuration: CMTime,
    fadeOutDuration: CMTime,
    shouldLoop: Bool,
    replaceOriginalAudio: Bool
  ) {
    self.audioAsset = audioAsset
    self.videoInsertionStart = videoInsertionStart
    self.videoInsertionEnd = videoInsertionEnd
    self.audioSourceStart = audioSourceStart
    self.audioSourceDuration = audioSourceDuration
    self.volume = volume
    self.fadeInDuration = fadeInDuration
    self.fadeOutDuration = fadeOutDuration
    self.shouldLoop = shouldLoop
    self.replaceOriginalAudio = replaceOriginalAudio
  }
}

/// Main module for video editing operations
/// Provides a React Native interface for mixing video with audio
public class ReactNativeVideoEditingModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ReactNativeVideoEditing")

    // Main function to mix video with audio using advanced options
    AsyncFunction("mixVideoWithAudio") { (videoUri: String, audioTracks: [[String: Any]], outputFileName: String?, promise: Promise) in
      DispatchQueue.global(qos: VideoEditingConstants.backgroundQueueQoS).async {
        do {
          let result = try self.mixVideoWithAudioSync(
            videoUri: videoUri,
            audioTracks: audioTracks,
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
  
  // MARK: - Main Processing
  
  /// Synchronously mix video with audio using advanced options
  private func mixVideoWithAudioSync(
    videoUri: String,
    audioTracks: [[String: Any]],
    outputFileName: String?
  ) throws -> MixingResult {
    
    // Validate input parameters
    try validateInputParameters(audioTracks: audioTracks)
    
    // Parse video URI and load asset
    let videoURL = try URLParser.parseVideoURL(from: videoUri)
    let videoAsset = AVURLAsset(url: videoURL)
    
    // Validate and process audio track options
    let validatedTrack = try validateAndProcessAudioTrack(
      audioOptions: audioTracks[0],
      videoAsset: videoAsset
    )
    
    // Generate output path and mix video
    let outputPath = PathGenerator.generateOutputPath(outputFileName: outputFileName)
    
    return try VideoCompositionService.mixVideoWithAudio(
      videoURL: videoURL,
      validatedTrack: validatedTrack,
      outputPath: outputPath
    )
  }
  
  /// Validate input parameters from JavaScript
  private func validateInputParameters(audioTracks: [[String: Any]]) throws {
    guard !audioTracks.isEmpty else {
      throw VideoEditingError.invalidParameter("At least one audio track must be provided")
    }
    
    guard audioTracks.count == 1 else {
      throw VideoEditingError.invalidParameter("Currently only one audio track is supported. Received \(audioTracks.count) tracks.")
    }
  }
  
  /// Validate and process audio track options using dedicated services
  private func validateAndProcessAudioTrack(
    audioOptions: [String: Any],
    videoAsset: AVURLAsset
  ) throws -> ValidatedAudioTrack {
    
    // Load audio asset (may download if remote)
    let audioAsset = try AudioAssetLoader.loadAudioAsset(from: audioOptions)
    
    // Extract and parse parameters
    let parameters = try AudioAssetLoader.extractAudioParameters(
      from: audioOptions,
      videoDuration: CMTimeGetSeconds(videoAsset.duration)
    )
    
    // Validate all parameters
    try AudioParameterValidator.validateParameters(
      parameters: parameters,
      videoDuration: CMTimeGetSeconds(videoAsset.duration),
      audioDuration: CMTimeGetSeconds(audioAsset.duration)
    )
    
    // Create validated track
    return AudioAssetLoader.createValidatedTrack(
      audioAsset: audioAsset,
      parameters: parameters
    )
  }
}