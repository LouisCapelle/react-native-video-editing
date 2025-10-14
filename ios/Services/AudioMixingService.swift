import AVFoundation
import Foundation

/// Service for handling advanced audio track operations with volume control, fades, and looping
public class AudioMixingService {
  
  /// Add original video audio to the composition if it exists and not replaced
  /// - Parameters:
  ///   - composition: The mutable composition to add the track to
  ///   - videoAsset: The video asset to extract audio from
  ///   - timeRange: The time range to insert
  ///   - shouldReplace: Whether to replace (skip) the original audio
  /// - Returns: The audio track ID if created, nil otherwise
  /// - Throws: VideoEditingError if track creation fails
  public static func addOriginalAudioTrack(
    to composition: AVMutableComposition,
    from videoAsset: AVURLAsset,
    timeRange: CMTimeRange,
    shouldReplace: Bool
  ) throws -> CMPersistentTrackID? {
    // Skip if replacing original audio
    if shouldReplace {
      return nil
    }
    
    guard let originalAudioTrack = videoAsset.tracks(withMediaType: .audio).first else {
      // No audio track in original video - this is not an error
      return nil
    }
    
    guard let compositionAudioTrack = composition.addMutableTrack(
      withMediaType: .audio,
      preferredTrackID: kCMPersistentTrackID_Invalid
    ) else {
      throw VideoEditingError.cannotCreateTrack("original audio")
    }
    
    try compositionAudioTrack.insertTimeRange(timeRange, of: originalAudioTrack, at: .zero)
    
    return compositionAudioTrack.trackID
  }
  
  /// Add new audio track with advanced options (looping, time ranges, offsets)
  /// - Parameters:
  ///   - composition: The mutable composition to add the track to
  ///   - validatedTrack: Validated audio track configuration
  /// - Returns: The composition audio track that was created
  /// - Throws: VideoEditingError if track creation fails
  public static func addNewAudioTrack(
    to composition: AVMutableComposition,
    validatedTrack: ValidatedAudioTrack
  ) throws -> AVMutableCompositionTrack {
    guard let audioSourceTrack = validatedTrack.audioAsset.tracks(withMediaType: .audio).first else {
      throw VideoEditingError.noAudioTrack
    }
    
    guard let compositionAudioTrack = composition.addMutableTrack(
      withMediaType: .audio,
      preferredTrackID: kCMPersistentTrackID_Invalid
    ) else {
      throw VideoEditingError.cannotCreateTrack("new audio")
    }
    
    // Calculate the duration we need to fill in the video timeline
    let insertionDuration = CMTimeSubtract(
      validatedTrack.videoInsertionEnd,
      validatedTrack.videoInsertionStart
    )
    
    // Calculate how much audio content we have available
    let availableAudioDuration = validatedTrack.audioSourceDuration
    
    if validatedTrack.shouldLoop {
      // Loop audio to fill the required duration
      try insertLoopedAudio(
        into: compositionAudioTrack,
        from: audioSourceTrack,
        audioSourceStart: validatedTrack.audioSourceStart,
        audioSourceDuration: availableAudioDuration,
        videoInsertionStart: validatedTrack.videoInsertionStart,
        requiredDuration: insertionDuration
      )
    } else {
      // Single audio insertion (trimmed to fit if needed)
      let durationToInsert = CMTimeMinimum(availableAudioDuration, insertionDuration)
      let audioTimeRange = CMTimeRange(
        start: validatedTrack.audioSourceStart,
        duration: durationToInsert
      )
      
      try compositionAudioTrack.insertTimeRange(
        audioTimeRange,
        of: audioSourceTrack,
        at: validatedTrack.videoInsertionStart
      )
    }
    
    return compositionAudioTrack
  }
  
  /// Insert audio in a loop to fill the required duration
  /// - Parameters:
  ///   - compositionTrack: The composition track to insert into
  ///   - sourceTrack: The source audio track
  ///   - audioSourceStart: Start offset in the audio source
  ///   - audioSourceDuration: Duration of audio to use in each loop
  ///   - videoInsertionStart: Where to start inserting in the video timeline
  ///   - requiredDuration: Total duration to fill
  /// - Throws: VideoEditingError if insertion fails
  private static func insertLoopedAudio(
    into compositionTrack: AVMutableCompositionTrack,
    from sourceTrack: AVAssetTrack,
    audioSourceStart: CMTime,
    audioSourceDuration: CMTime,
    videoInsertionStart: CMTime,
    requiredDuration: CMTime
  ) throws {
    var currentInsertPosition = videoInsertionStart
    var remainingDuration = requiredDuration
    
    while CMTimeGetSeconds(remainingDuration) > 0 {
      // Calculate duration for this iteration
      let durationForThisLoop = CMTimeMinimum(audioSourceDuration, remainingDuration)
      
      // Create time range from source audio
      let audioTimeRange = CMTimeRange(
        start: audioSourceStart,
        duration: durationForThisLoop
      )
      
      // Insert this segment
      try compositionTrack.insertTimeRange(
        audioTimeRange,
        of: sourceTrack,
        at: currentInsertPosition
      )
      
      // Update positions for next iteration
      currentInsertPosition = CMTimeAdd(currentInsertPosition, durationForThisLoop)
      remainingDuration = CMTimeSubtract(remainingDuration, durationForThisLoop)
    }
  }
  
  /// Create an audio mix with volume and fade effects
  /// - Parameters:
  ///   - compositionTrack: The composition audio track to apply mix to
  ///   - validatedTrack: Validated audio track with volume and fade parameters
  /// - Returns: AVMutableAudioMix configured with volume and fades
  public static func createAudioMix(
    for compositionTrack: AVMutableCompositionTrack,
    validatedTrack: ValidatedAudioTrack
  ) -> AVMutableAudioMix {
    let audioMix = AVMutableAudioMix()
    let audioMixInputParameters = AVMutableAudioMixInputParameters(track: compositionTrack)
    
    // Calculate the full insertion duration
    let insertionDuration = CMTimeSubtract(
      validatedTrack.videoInsertionEnd,
      validatedTrack.videoInsertionStart
    )
    
    let startTime = validatedTrack.videoInsertionStart
    let endTime = validatedTrack.videoInsertionEnd
    let volume = validatedTrack.volume
    
    // Apply fade in if specified
    if CMTimeGetSeconds(validatedTrack.fadeInDuration) > 0 {
      let fadeInEndTime = CMTimeAdd(startTime, validatedTrack.fadeInDuration)
      audioMixInputParameters.setVolumeRamp(
        fromStartVolume: 0.0,
        toEndVolume: volume,
        timeRange: CMTimeRange(start: startTime, duration: validatedTrack.fadeInDuration)
      )
      
      // Set constant volume after fade in and before fade out
      if CMTimeGetSeconds(validatedTrack.fadeOutDuration) > 0 {
        let fadeOutStartTime = CMTimeSubtract(endTime, validatedTrack.fadeOutDuration)
        let constantVolumeDuration = CMTimeSubtract(
          CMTimeSubtract(fadeOutStartTime, fadeInEndTime),
          CMTime.zero
        )
        
        if CMTimeGetSeconds(constantVolumeDuration) > 0 {
          audioMixInputParameters.setVolume(volume, at: fadeInEndTime)
        }
      } else {
        // No fade out, just maintain volume after fade in
        audioMixInputParameters.setVolume(volume, at: fadeInEndTime)
      }
    } else {
      // No fade in, set constant volume from start
      audioMixInputParameters.setVolume(volume, at: startTime)
    }
    
    // Apply fade out if specified
    if CMTimeGetSeconds(validatedTrack.fadeOutDuration) > 0 {
      let fadeOutStartTime = CMTimeSubtract(endTime, validatedTrack.fadeOutDuration)
      
      audioMixInputParameters.setVolumeRamp(
        fromStartVolume: volume,
        toEndVolume: 0.0,
        timeRange: CMTimeRange(start: fadeOutStartTime, duration: validatedTrack.fadeOutDuration)
      )
    }
    
    audioMix.inputParameters = [audioMixInputParameters]
    
    return audioMix
  }
}
