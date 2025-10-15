import AVFoundation
import Foundation
import UIKit
import CoreImage

/// Configuration for image overlay
public struct ImageOverlayConfig {
  let image: UIImage
  let frame: CGRect
  let startTime: CMTime
  let endTime: CMTime
  let opacity: Float
  
  public init(image: UIImage, frame: CGRect, startTime: CMTime, endTime: CMTime, opacity: Float) {
    self.image = image
    self.frame = frame
    self.startTime = startTime
    self.endTime = endTime
    self.opacity = opacity
  }
}

/// Custom video compositor that renders image overlays on video frames
public class ImageOverlayVideoCompositor: NSObject, AVVideoCompositing {
  
  private let renderQueue = DispatchQueue(label: "com.videoediting.imageoverlay.render")
  
  // Static configuration storage
  public static var currentConfig: ImageOverlayConfig?
  
  public var sourcePixelBufferAttributes: [String : Any]? = [
    String(kCVPixelBufferPixelFormatTypeKey): [kCVPixelFormatType_32BGRA]
  ]
  
  public var requiredPixelBufferAttributesForRenderContext: [String : Any] = [
    String(kCVPixelBufferPixelFormatTypeKey): [kCVPixelFormatType_32BGRA]
  ]
  
  public override init() {
    super.init()
    print("🎨 ImageOverlayVideoCompositor initialized")
    if let config = ImageOverlayVideoCompositor.currentConfig {
      print("✅ Config loaded: frame=\(config.frame), start=\(CMTimeGetSeconds(config.startTime))s")
    }
  }
  
  public func renderContextChanged(_ newRenderContext: AVVideoCompositionRenderContext) {
    print("🔄 Render context changed: size=\(newRenderContext.size)")
  }
  
  public func startRequest(_ request: AVAsynchronousVideoCompositionRequest) {
    renderQueue.async {
      autoreleasepool {
        self.processRequest(request)
      }
    }
  }
  
  private func processRequest(_ request: AVAsynchronousVideoCompositionRequest) {
    guard let sourcePixelBuffer = request.sourceFrame(byTrackID: request.sourceTrackIDs[0].int32Value) else {
      request.finish(with: NSError(domain: "VideoCompositor", code: -1, userInfo: nil))
      return
    }
    
    guard let config = ImageOverlayVideoCompositor.currentConfig else {
      request.finish(withComposedVideoFrame: sourcePixelBuffer)
      return
    }
    
    let requestTime = request.compositionTime
    let shouldShowImage = requestTime >= config.startTime && requestTime < config.endTime
    
    if !shouldShowImage {
      request.finish(withComposedVideoFrame: sourcePixelBuffer)
      return
    }
    
    guard let outputPixelBuffer = request.renderContext.newPixelBuffer() else {
      request.finish(withComposedVideoFrame: sourcePixelBuffer)
      return
    }
    
    if drawOverlay(on: sourcePixelBuffer, output: outputPixelBuffer, config: config) {
      request.finish(withComposedVideoFrame: outputPixelBuffer)
    } else {
      request.finish(withComposedVideoFrame: sourcePixelBuffer)
    }
  }
  
  private func drawOverlay(on sourceBuffer: CVPixelBuffer, output outputBuffer: CVPixelBuffer, config: ImageOverlayConfig) -> Bool {
    let image = config.image
    
    CVPixelBufferLockBaseAddress(sourceBuffer, .readOnly)
    CVPixelBufferLockBaseAddress(outputBuffer, [])
    
    defer {
      CVPixelBufferUnlockBaseAddress(sourceBuffer, .readOnly)
      CVPixelBufferUnlockBaseAddress(outputBuffer, [])
    }
    
    let width = CVPixelBufferGetWidth(sourceBuffer)
    let height = CVPixelBufferGetHeight(sourceBuffer)
    
    guard let context = CGContext(
      data: CVPixelBufferGetBaseAddress(outputBuffer),
      width: width,
      height: height,
      bitsPerComponent: 8,
      bytesPerRow: CVPixelBufferGetBytesPerRow(outputBuffer),
      space: CGColorSpaceCreateDeviceRGB(),
      bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
    ) else {
      return false
    }
    
    // Draw source frame
    if let sourceData = CVPixelBufferGetBaseAddress(sourceBuffer) {
      let sourceContext = CGContext(
        data: sourceData,
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: CVPixelBufferGetBytesPerRow(sourceBuffer),
        space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
      )
      
      if let cgImage = sourceContext?.makeImage() {
        context.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
      }
    }
    
    // Draw overlay image
    context.setAlpha(CGFloat(config.opacity))
    
    if let cgImage = image.cgImage {
      context.saveGState()
      context.translateBy(x: 0, y: CGFloat(height))
      context.scaleBy(x: 1, y: -1)
      
      let drawRect = CGRect(
        x: config.frame.origin.x,
        y: CGFloat(height) - config.frame.origin.y - config.frame.size.height,
        width: config.frame.size.width,
        height: config.frame.size.height
      )
      
      context.draw(cgImage, in: drawRect)
      context.restoreGState()
    }
    
    return true
  }
}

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
  
  /// Add image overlay to video
  /// - Parameters:
  ///   - videoURL: URL of the video file
  ///   - validatedOverlay: Validated image overlay configuration
  ///   - outputPath: Path where the output file should be saved
  /// - Returns: MixingResult containing success status and output path
  /// - Throws: VideoEditingError if composition or export fails
  public static func addImageToVideo(
    videoURL: URL,
    validatedOverlay: ValidatedImageOverlay,
    outputPath: String
  ) throws -> MixingResult {
    
    print("🎥 [VideoCompositionService] Starting addImageToVideo")
    
    do {
      // Load video asset
      print("  📼 Loading video asset from: \(videoURL)")
      let videoAsset = AVURLAsset(url: videoURL)
      print("  ✅ Video asset loaded, duration: \(CMTimeGetSeconds(videoAsset.duration))s")
      
      // Create composition with video and audio
      print("  🎬 Creating mutable composition...")
      let composition = AVMutableComposition()
      
      // Add video track
      print("  🎞️ Adding video track to composition...")
      try addVideoTrack(to: composition, from: videoAsset)
      print("  ✅ Video track added")
      
      // Add original audio track
      print("  🔊 Adding original audio track...")
      let videoTimeRange = CMTimeRange(start: .zero, duration: videoAsset.duration)
      _ = try AudioMixingService.addOriginalAudioTrack(
        to: composition,
        from: videoAsset,
        timeRange: videoTimeRange,
        shouldReplace: false
      )
      print("  ✅ Audio track added (or skipped if no audio)")
      
      // Create video composition with image overlay
      print("  🖼️ Creating video composition with image overlay...")
      let videoComposition = try createImageOverlayComposition(
        videoAsset: videoAsset,
        validatedOverlay: validatedOverlay
      )
      print("  ✅ Video composition created")
      
      // Export composition with image overlay
      print("  💾 Starting export to: \(outputPath)")
      try exportComposition(
        composition,
        videoComposition: videoComposition,
        audioMix: nil,
        to: outputPath
      )
      print("  ✅✅✅ Export completed successfully!")
      
      return MixingResult(success: true, outputPath: outputPath)
      
    } catch let error as VideoEditingError {
      print("  ❌❌❌ VideoEditingError in addImageToVideo: \(error.localizedDescription)")
      throw error
    } catch {
      print("  ❌❌❌ Unexpected error in addImageToVideo: \(error)")
      print("  ❌ Error type: \(type(of: error))")
      throw VideoEditingError.exportFailed("Failed to add image overlay: \(error.localizedDescription)")
    }
  }
  
  /// Export the composition to a file with audio mix
  /// - Parameters:
  ///   - composition: The composition to export
  ///   - audioMix: The audio mix to apply (optional)
  ///   - outputPath: Path where the output file should be saved
  /// - Throws: VideoEditingError if export fails
  private static func exportComposition(
    _ composition: AVMutableComposition,
    videoComposition: AVMutableVideoComposition? = nil,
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
    
    // Apply video composition if provided
    if let videoComposition = videoComposition {
      exportSession.videoComposition = videoComposition
    }
    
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
  
  // MARK: - Image Overlay Composition
  
  /// Create a video composition with image overlay
  /// - Parameters:
  ///   - videoAsset: The video asset to overlay the image on
  ///   - validatedOverlay: Validated image overlay configuration
  /// - Returns: AVMutableVideoComposition configured with image overlay
  /// - Throws: VideoEditingError if composition creation fails
  private static func createImageOverlayComposition(
    videoAsset: AVURLAsset,
    validatedOverlay: ValidatedImageOverlay
  ) throws -> AVMutableVideoComposition {
    
    print("📱 Creating image overlay composition...")
    
    // Get video track
    guard let videoTrack = videoAsset.tracks(withMediaType: .video).first else {
      print("❌ No video track found")
      throw VideoEditingError.noVideoTrack
    }
    
    // Get video properties
    let videoSize = videoTrack.naturalSize
    let videoTransform = videoTrack.preferredTransform
    
    print("📐 Video size: \(videoSize), transform: \(videoTransform)")
    
    // Validate video size
    guard videoSize.width > 0 && videoSize.height > 0 else {
      print("❌ Invalid video dimensions: \(videoSize)")
      throw VideoEditingError.invalidParameter("Invalid video dimensions")
    }
    
    // Adjust video size based on transform (handle portrait/landscape)
    let adjustedVideoSize = videoSize.applying(videoTransform)
    let normalizedVideoSize = CGSize(
      width: abs(adjustedVideoSize.width),
      height: abs(adjustedVideoSize.height)
    )
    
    print("📏 Normalized video size: \(normalizedVideoSize)")
    
    // Validate overlay timing
    let videoDuration = CMTimeGetSeconds(videoAsset.duration)
    let overlayStart = CMTimeGetSeconds(validatedOverlay.startTime)
    let overlayEnd = CMTimeGetSeconds(validatedOverlay.endTime)
    
    print("⏱️ Video: \(videoDuration)s, Overlay: \(overlayStart)s to \(overlayEnd)s")
    
    guard overlayStart >= 0 && overlayEnd <= videoDuration && overlayStart < overlayEnd else {
      print("❌ Invalid overlay timing")
      throw VideoEditingError.invalidParameter("Invalid overlay timing")
    }
    
    // Create video composition
    let videoComposition = AVMutableVideoComposition()
    videoComposition.renderSize = normalizedVideoSize
    videoComposition.frameDuration = CMTime(value: 1, timescale: 30) // 30fps
    
    // Create layer instruction
    let instruction = AVMutableVideoCompositionInstruction()
    instruction.timeRange = CMTimeRange(
      start: .zero,
      duration: videoAsset.duration
    )
    
    let layerInstruction = AVMutableVideoCompositionLayerInstruction(assetTrack: videoTrack)
    layerInstruction.setTransform(videoTransform, at: .zero)
    
    instruction.layerInstructions = [layerInstruction]
    videoComposition.instructions = [instruction]
    
    print("🎬 Video composition created successfully")
    
    // Use custom video compositor for image overlay
    print("🎨 Setting up custom video compositor for image overlay...")
    
    // Configure the compositor with overlay info
    let config = ImageOverlayConfig(
      image: validatedOverlay.image,
      frame: CGRect(
        x: validatedOverlay.position.x,
        y: validatedOverlay.position.y,
        width: validatedOverlay.size.width,
        height: validatedOverlay.size.height
      ),
      startTime: validatedOverlay.startTime,
      endTime: validatedOverlay.endTime,
      opacity: validatedOverlay.opacity
    )
    
    ImageOverlayVideoCompositor.currentConfig = config
    print("✅ Config set: frame=\(config.frame), start=\(CMTimeGetSeconds(config.startTime))s, end=\(CMTimeGetSeconds(config.endTime))s")
    
    videoComposition.customVideoCompositorClass = ImageOverlayVideoCompositor.self
    print("✅ Custom compositor class assigned")
    
    return videoComposition
  }
  
  /// Create a CALayer with the image overlay (minimal version to avoid crashes)
  private static func createImageOverlayLayer(
    validatedOverlay: ValidatedImageOverlay,
    videoSize: CGSize
  ) -> CALayer {
    // Create a simple image layer - NO ANIMATIONS for now
    let imageLayer = CALayer()
    
    // Basic safety check
    guard let cgImage = validatedOverlay.image.cgImage else {
      // Return empty layer if no valid image
      let emptyLayer = CALayer()
      emptyLayer.frame = CGRect(origin: .zero, size: videoSize)
      emptyLayer.opacity = 0
      return emptyLayer
    }
    
    // Set image content
    imageLayer.contents = cgImage
    imageLayer.contentsGravity = .resizeAspect
    
    // Calculate safe position and size
    let maxX = max(0, videoSize.width - validatedOverlay.size.width)
    let maxY = max(0, videoSize.height - validatedOverlay.size.height)
    
    let safeX = max(0, min(validatedOverlay.position.x, maxX))
    let safeY = max(0, min(validatedOverlay.position.y, maxY))
    
    let safeWidth = min(validatedOverlay.size.width, videoSize.width)
    let safeHeight = min(validatedOverlay.size.height, videoSize.height)
    
    // Set frame
    imageLayer.frame = CGRect(
      x: safeX,
      y: safeY,
      width: safeWidth,
      height: safeHeight
    )
    
    // Set opacity - start with full opacity for testing
    imageLayer.opacity = validatedOverlay.opacity
    
    return imageLayer
  }
}
