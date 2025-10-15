import AVFoundation
import Foundation

/// Service for validating audio parameters
public class AudioParameterValidator {
  
  /// Validate all audio parameters
  public static func validateParameters(
    parameters: AudioParameters,
    videoDuration: Double,
    audioDuration: Double
  ) throws {
    
    try validateTimeRanges(
      startTime: parameters.startTime,
      endTime: parameters.endTime,
      videoDuration: videoDuration
    )
    
    try validateAudioParameters(
      audioStartOffset: parameters.audioStartOffset,
      audioDuration: parameters.audioDuration,
      audioFileDuration: audioDuration,
      requiredDuration: parameters.endTime - parameters.startTime,
      loop: parameters.loop
    )
    
    try validateFadeParameters(
      fadeInDuration: parameters.fadeInDuration,
      fadeOutDuration: parameters.fadeOutDuration,
      totalDuration: parameters.endTime - parameters.startTime
    )
  }
  
  /// Validate time ranges (start time, end time vs video duration)
  public static func validateTimeRanges(
    startTime: Double,
    endTime: Double,
    videoDuration: Double
  ) throws {
    
    if startTime < 0 {
      throw VideoEditingError.invalidParameter("startTime cannot be negative (got \(startTime))")
    }
    
    if startTime >= videoDuration {
      throw VideoEditingError.invalidParameter("startTime (\(startTime)s) must be less than video duration (\(videoDuration)s)")
    }
    
    if endTime <= startTime {
      throw VideoEditingError.invalidParameter("endTime (\(endTime)s) must be greater than startTime (\(startTime)s)")
    }
    
    // Allow small tolerance for floating-point precision
    let tolerance = 0.001 // 1ms tolerance
    if endTime > videoDuration + tolerance {
      throw VideoEditingError.invalidParameter("endTime (\(endTime)s) cannot exceed video duration (\(videoDuration)s)")
    }
  }
  
  /// Validate audio-specific parameters (offset, duration, looping)
  public static func validateAudioParameters(
    audioStartOffset: Double,
    audioDuration: Double?,
    audioFileDuration: Double,
    requiredDuration: Double,
    loop: Bool
  ) throws {
    
    if audioStartOffset < 0 {
      throw VideoEditingError.invalidParameter("audioStartOffset cannot be negative (got \(audioStartOffset))")
    }
    
    if audioStartOffset >= audioFileDuration {
      throw VideoEditingError.invalidParameter("audioStartOffset (\(audioStartOffset)s) cannot exceed audio file duration (\(audioFileDuration)s)")
    }
    
    // Validate specified audio duration
    let actualAudioDuration: Double
    if let specifiedDuration = audioDuration {
      if specifiedDuration <= 0 {
        throw VideoEditingError.invalidParameter("audioDuration must be positive (got \(specifiedDuration))")
      }
      
      let availableAudioFromOffset = audioFileDuration - audioStartOffset
      if specifiedDuration > availableAudioFromOffset {
        throw VideoEditingError.invalidParameter("Not enough audio available. Requested \(specifiedDuration)s starting at offset \(audioStartOffset)s, but only \(availableAudioFromOffset)s available in audio file")
      }
      
      actualAudioDuration = specifiedDuration
    } else {
      actualAudioDuration = audioFileDuration - audioStartOffset
    }
    
    // Validate audio coverage (if not looping)
    if !loop && actualAudioDuration < requiredDuration {
      throw VideoEditingError.invalidParameter(
        "Audio is too short. Need \(requiredDuration)s to fill video range, but only \(actualAudioDuration)s available starting at offset \(audioStartOffset)s. Enable loop to repeat the audio, or adjust the time range."
      )
    }
  }
  
  /// Validate fade durations
  public static func validateFadeParameters(
    fadeInDuration: Double,
    fadeOutDuration: Double,
    totalDuration: Double
  ) throws {
    
    if fadeInDuration < 0 {
      throw VideoEditingError.invalidParameter("fadeInDuration cannot be negative (got \(fadeInDuration))")
    }
    
    if fadeOutDuration < 0 {
      throw VideoEditingError.invalidParameter("fadeOutDuration cannot be negative (got \(fadeOutDuration))")
    }
    
    if fadeInDuration + fadeOutDuration > totalDuration {
      throw VideoEditingError.invalidParameter(
        "Combined fade durations (\(fadeInDuration)s + \(fadeOutDuration)s = \(fadeInDuration + fadeOutDuration)s) cannot exceed audio insertion duration (\(totalDuration)s)"
      )
    }
  }
}
