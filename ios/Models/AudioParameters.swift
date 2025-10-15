import Foundation

/// Parsed audio parameters from JavaScript options
public struct AudioParameters {
  public let volume: Float
  public let startTime: Double
  public let endTime: Double
  public let audioStartOffset: Double
  public let audioDuration: Double?
  public let loop: Bool
  public let replaceOriginalAudio: Bool
  public let fadeInDuration: Double
  public let fadeOutDuration: Double
  
  public init(
    volume: Float,
    startTime: Double,
    endTime: Double,
    audioStartOffset: Double,
    audioDuration: Double?,
    loop: Bool,
    replaceOriginalAudio: Bool,
    fadeInDuration: Double,
    fadeOutDuration: Double
  ) {
    self.volume = volume
    self.startTime = startTime
    self.endTime = endTime
    self.audioStartOffset = audioStartOffset
    self.audioDuration = audioDuration
    self.loop = loop
    self.replaceOriginalAudio = replaceOriginalAudio
    self.fadeInDuration = fadeInDuration
    self.fadeOutDuration = fadeOutDuration
  }
}
