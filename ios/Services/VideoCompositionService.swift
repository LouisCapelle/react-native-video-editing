import AVFoundation
import Foundation

/// Service for creating and exporting video compositions
public class VideoCompositionService {
  
  /// Create a composition with video and audio tracks using validated audio options
  /// - Parameters:
  ///   - videoURL: URL of the video file
  ///   - validatedTrack: Validated audio track configuration
  ///   - outputPath: Path where the output file should be saved
  /// - Returns: MixingResult containing success status and output path
  /// - Throws: VideoEditingError if composition or export fails
  public static func mixVideoWithAudio(
    videoURL: URL,
    validatedTrack: ValidatedAudioTrack,
    outputPath: String
  ) throws -> MixingResult {
    // Load video asset
    let videoAsset = AVURLAsset(url: videoURL)
    
    // Create composition
    let composition = AVMutableComposition()
    
    // Add video track
    try addVideoTrack(to: composition, from: videoAsset)
    
    let videoDuration = videoAsset.duration
    let videoTimeRange = CMTimeRange(start: .zero, duration: videoDuration)
    
    // Add original video audio if not replacing
    _ = try AudioMixingService.addOriginalAudioTrack(
      to: composition,
      from: videoAsset,
      timeRange: videoTimeRange,
      shouldReplace: validatedTrack.replaceOriginalAudio
    )
    
    // Add new audio track with advanced options
    let newAudioTrack = try AudioMixingService.addNewAudioTrack(
      to: composition,
      validatedTrack: validatedTrack
    )
    
    // Create audio mix with volume and fade effects
    let audioMix = AudioMixingService.createAudioMix(
      for: newAudioTrack,
      validatedTrack: validatedTrack
    )
    
    // Export composition with audio mix
    try exportComposition(composition, audioMix: audioMix, to: outputPath)
    
    return MixingResult(success: true, outputPath: outputPath)
  }
  
  /// Add video track to composition
  /// - Parameters:
  ///   - composition: The mutable composition to add the track to
  ///   - videoAsset: The video asset to extract video from
  /// - Throws: VideoEditingError if track creation fails
  private static func addVideoTrack(
    to composition: AVMutableComposition,
    from videoAsset: AVURLAsset
  ) throws {
    guard let videoTrack = composition.addMutableTrack(
      withMediaType: .video,
      preferredTrackID: kCMPersistentTrackID_Invalid
    ) else {
      throw VideoEditingError.cannotCreateTrack("video")
    }
    
    guard let videoAssetTrack = videoAsset.tracks(withMediaType: .video).first else {
      throw VideoEditingError.noVideoTrack
    }
    
    let videoDuration = videoAsset.duration
    let videoTimeRange = CMTimeRange(start: .zero, duration: videoDuration)
    
    try videoTrack.insertTimeRange(videoTimeRange, of: videoAssetTrack, at: .zero)
  }
  
  /// Export the composition to a file with audio mix
  /// - Parameters:
  ///   - composition: The composition to export
  ///   - audioMix: The audio mix to apply (optional)
  ///   - outputPath: Path where the output file should be saved
  /// - Throws: VideoEditingError if export fails
  private static func exportComposition(
    _ composition: AVMutableComposition,
    audioMix: AVMutableAudioMix? = nil,
    to outputPath: String
  ) throws {
    let outputURL = URL(fileURLWithPath: outputPath)
    
    // Remove existing file if present
    try PathGenerator.removeFileIfExists(at: outputPath)
    
    guard let exportSession = AVAssetExportSession(
      asset: composition,
      presetName: AVAssetExportPresetHighestQuality
    ) else {
      throw VideoEditingError.cannotCreateExportSession
    }
    
    exportSession.outputURL = outputURL
    exportSession.outputFileType = .mp4
    exportSession.shouldOptimizeForNetworkUse = VideoEditingConstants.shouldOptimizeForNetwork
    
    // Apply audio mix if provided
    if let audioMix = audioMix {
      exportSession.audioMix = audioMix
    }
    
    // Wait for export to complete synchronously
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
      throw VideoEditingError.exportSessionError(error)
    }
    
    guard exportSession.status == .completed else {
      throw VideoEditingError.exportFailed("Status: \(exportSession.status.rawValue)")
    }
  }
}
