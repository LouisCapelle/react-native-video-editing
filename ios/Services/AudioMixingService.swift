import AVFoundation
import Foundation

/// Service for handling audio track operations
class AudioMixingService {
  
  /// Add original video audio to the composition if it exists
  /// - Parameters:
  ///   - composition: The mutable composition to add the track to
  ///   - videoAsset: The video asset to extract audio from
  ///   - timeRange: The time range to insert
  /// - Throws: VideoEditingError if track creation fails
  static func addOriginalAudioTrack(
    to composition: AVMutableComposition,
    from videoAsset: AVURLAsset,
    timeRange: CMTimeRange
  ) throws {
    guard let originalAudioTrack = videoAsset.tracks(withMediaType: .audio).first else {
      // No audio track in original video - this is not an error
      return
    }
    
    guard let compositionAudioTrack = composition.addMutableTrack(
      withMediaType: .audio,
      preferredTrackID: kCMPersistentTrackID_Invalid
    ) else {
      throw VideoEditingError.cannotCreateTrack("original audio")
    }
    
    try compositionAudioTrack.insertTimeRange(timeRange, of: originalAudioTrack, at: .zero)
  }
  
  /// Add new audio track to the composition
  /// - Parameters:
  ///   - composition: The mutable composition to add the track to
  ///   - audioAsset: The audio asset to add
  ///   - videoDuration: The duration of the video (audio will be trimmed to match)
  /// - Throws: VideoEditingError if track creation fails or no audio track found
  static func addNewAudioTrack(
    to composition: AVMutableComposition,
    from audioAsset: AVURLAsset,
    videoDuration: CMTime
  ) throws {
    guard let newAudioTrack = audioAsset.tracks(withMediaType: .audio).first else {
      throw VideoEditingError.noAudioTrack
    }
    
    guard let compositionAudioTrack = composition.addMutableTrack(
      withMediaType: .audio,
      preferredTrackID: kCMPersistentTrackID_Invalid
    ) else {
      throw VideoEditingError.cannotCreateTrack("new audio")
    }
    
    // Trim audio to video duration
    let audioDuration = min(audioAsset.duration, videoDuration)
    let audioTimeRange = CMTimeRange(start: .zero, duration: audioDuration)
    
    try compositionAudioTrack.insertTimeRange(audioTimeRange, of: newAudioTrack, at: .zero)
  }
}

