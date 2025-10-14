import AVFoundation
import Foundation

/// Service for loading audio assets and extracting parameters
public class AudioAssetLoader {
  
  /// Load audio asset (download if remote, parse if local)
  public static func loadAudioAsset(from audioOptions: [String: Any]) throws -> AVURLAsset {
    guard let audioUri = audioOptions["audioUri"] as? String else {
      throw VideoEditingError.invalidParameter("audioUri is required")
    }
    
    let audioURL: URL
    if URLParser.isRemoteURL(audioUri) {
      audioURL = try FileDownloadService.downloadAudioFile(from: audioUri)
    } else {
      audioURL = try URLParser.parseAudioURL(from: audioUri)
    }
    
    return AVURLAsset(url: audioURL)
  }
  
  /// Extract and parse audio parameters from JavaScript options
  public static func extractAudioParameters(
    from audioOptions: [String: Any],
    videoDuration: Double
  ) throws -> AudioParameters {
    
    let volume = (audioOptions["volume"] as? Double).map { Float(max(0.0, min(1.0, $0))) } ?? 1.0
    let startTime = (audioOptions["startTime"] as? Double) ?? 0.0
    let endTime = (audioOptions["endTime"] as? Double) ?? videoDuration
    let audioStartOffset = (audioOptions["audioStartOffset"] as? Double) ?? 0.0
    let audioDuration = audioOptions["audioDuration"] as? Double
    let loop = (audioOptions["loop"] as? Bool) ?? false
    let replaceOriginalAudio = (audioOptions["replaceOriginalAudio"] as? Bool) ?? false
    let fadeInDuration = (audioOptions["fadeInDuration"] as? Double) ?? 0.0
    let fadeOutDuration = (audioOptions["fadeOutDuration"] as? Double) ?? 0.0
    
    return AudioParameters(
      volume: volume,
      startTime: startTime,
      endTime: endTime,
      audioStartOffset: audioStartOffset,
      audioDuration: audioDuration,
      loop: loop,
      replaceOriginalAudio: replaceOriginalAudio,
      fadeInDuration: fadeInDuration,
      fadeOutDuration: fadeOutDuration
    )
  }
  
  /// Create validated track from audio asset and parameters
  public static func createValidatedTrack(
    audioAsset: AVURLAsset,
    parameters: AudioParameters
  ) -> ValidatedAudioTrack {
    
    let actualAudioDuration = parameters.audioDuration ?? 
      (CMTimeGetSeconds(audioAsset.duration) - parameters.audioStartOffset)
    
    return ValidatedAudioTrack(
      audioAsset: audioAsset,
      videoInsertionStart: CMTime(seconds: parameters.startTime, preferredTimescale: VideoEditingConstants.preferredTimescale),
      videoInsertionEnd: CMTime(seconds: parameters.endTime, preferredTimescale: VideoEditingConstants.preferredTimescale),
      audioSourceStart: CMTime(seconds: parameters.audioStartOffset, preferredTimescale: VideoEditingConstants.preferredTimescale),
      audioSourceDuration: CMTime(seconds: actualAudioDuration, preferredTimescale: VideoEditingConstants.preferredTimescale),
      volume: parameters.volume,
      fadeInDuration: CMTime(seconds: parameters.fadeInDuration, preferredTimescale: VideoEditingConstants.preferredTimescale),
      fadeOutDuration: CMTime(seconds: parameters.fadeOutDuration, preferredTimescale: VideoEditingConstants.preferredTimescale),
      shouldLoop: parameters.loop,
      replaceOriginalAudio: parameters.replaceOriginalAudio
    )
  }
}
