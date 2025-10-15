import ExpoModulesCore
import AVFoundation
import Foundation
import UIKit
import Photos

/// Parameters for image overlay extracted from JavaScript options
public struct ImageOverlayParameters {
  public let imageUri: String
  public let startTime: Double        // seconds
  public let duration: Double         // seconds
  
  // Position (normalized coordinates 0-1)
  public let x: Double                // x position (0-1, where 0=left, 1=right)
  public let y: Double                // y position (0-1, where 0=top, 1=bottom)
  
  // Size
  public let scale: Double            // scale factor (0.1-2.0)
  
  // Effects
  public let fadeInDuration: Double   // seconds
  public let fadeOutDuration: Double  // seconds
  public let opacity: Double          // 0-1.0
  
  public init(
    imageUri: String,
    startTime: Double,
    duration: Double,
    x: Double,
    y: Double,
    scale: Double,
    fadeInDuration: Double,
    fadeOutDuration: Double,
    opacity: Double
  ) {
    self.imageUri = imageUri
    self.startTime = startTime
    self.duration = duration
    self.x = x
    self.y = y
    self.scale = scale
    self.fadeInDuration = fadeInDuration
    self.fadeOutDuration = fadeOutDuration
    self.opacity = opacity
  }
}

/// Validated image overlay ready for composition
public struct ValidatedImageOverlay {
  public let image: UIImage
  public let startTime: CMTime
  public let endTime: CMTime
  public let position: CGPoint        // Position in video coordinates (pixels)
  public let size: CGSize             // Size in video coordinates (pixels)
  public let fadeInDuration: CMTime
  public let fadeOutDuration: CMTime
  public let opacity: Float
  
  public init(
    image: UIImage,
    startTime: CMTime,
    endTime: CMTime,
    position: CGPoint,
    size: CGSize,
    fadeInDuration: CMTime,
    fadeOutDuration: CMTime,
    opacity: Float
  ) {
    self.image = image
    self.startTime = startTime
    self.endTime = endTime
    self.position = position
    self.size = size
    self.fadeInDuration = fadeInDuration
    self.fadeOutDuration = fadeOutDuration
    self.opacity = opacity
  }
}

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
    
    // Function to add image overlay to video
    AsyncFunction("addImageToVideo") { (videoUri: String, imageOverlay: [String: Any], outputFileName: String?, promise: Promise) in
      DispatchQueue.global(qos: VideoEditingConstants.backgroundQueueQoS).async {
        do {
          let result = try self.addImageToVideoSync(
            videoUri: videoUri,
            imageOverlay: imageOverlay,
            outputFileName: outputFileName
          )
          promise.resolve(result.toDictionary())
        } catch let error as VideoEditingError {
          promise.reject("IMAGE_OVERLAY_ERROR", error.localizedDescription)
        } catch {
          promise.reject("IMAGE_OVERLAY_ERROR", error.localizedDescription)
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
  
  // MARK: - Image Overlay Processing
  
  /// Synchronously add image overlay to video
  private func addImageToVideoSync(
    videoUri: String,
    imageOverlay: [String: Any],
    outputFileName: String?
  ) throws -> MixingResult {
    
    print("🚀 [1/6] Starting addImageToVideoSync")
    print("📹 Video URI: \(videoUri)")
    print("🖼️ Image options: \(imageOverlay)")
    
    do {
      // Parse video URI and load asset
      print("🚀 [2/6] Parsing video URL...")
      let videoURL = try URLParser.parseVideoURL(from: videoUri)
      let videoAsset = AVURLAsset(url: videoURL)
      print("✅ Video URL parsed: \(videoURL)")
      
      // Get video size for image scaling calculations
      print("🚀 [3/6] Getting video track...")
      guard let videoTrack = videoAsset.tracks(withMediaType: .video).first else {
        print("❌ No video track found!")
        throw VideoEditingError.noVideoTrack
      }
      
      let videoSize = videoTrack.naturalSize
      let videoTransform = videoTrack.preferredTransform
      print("✅ Video track found: size=\(videoSize), transform=\(videoTransform)")
      
      // Adjust video size based on transform
      let adjustedVideoSize = videoSize.applying(videoTransform)
      let normalizedVideoSize = CGSize(
        width: abs(adjustedVideoSize.width),
        height: abs(adjustedVideoSize.height)
      )
      print("✅ Normalized video size: \(normalizedVideoSize)")
      
      // Validate and process image overlay
      print("🚀 [4/6] Validating and processing image overlay...")
      let validatedOverlay = try validateAndProcessImageOverlay(
        imageOverlay: imageOverlay,
        videoAsset: videoAsset,
        videoSize: normalizedVideoSize
      )
      print("✅ Image overlay validated: position=\(validatedOverlay.position), size=\(validatedOverlay.size)")
      
      // Generate output path
      print("🚀 [5/6] Generating output path...")
      let outputPath = PathGenerator.generateOutputPath(outputFileName: outputFileName)
      print("✅ Output path: \(outputPath)")
      
      // Add image to video
      print("🚀 [6/6] Calling VideoCompositionService.addImageToVideo...")
      let result = try VideoCompositionService.addImageToVideo(
        videoURL: videoURL,
        validatedOverlay: validatedOverlay,
        outputPath: outputPath
      )
      print("✅✅✅ SUCCESS! Video exported to: \(result.outputPath)")
      return result
      
    } catch let error as VideoEditingError {
      print("❌❌❌ VideoEditingError: \(error.localizedDescription)")
      throw error
    } catch {
      print("❌❌❌ Unexpected error: \(error)")
      print("❌ Error type: \(type(of: error))")
      print("❌ Error description: \(error.localizedDescription)")
      throw VideoEditingError.invalidParameter("Unexpected error: \(error.localizedDescription)")
    }
  }
  
  /// Validate and process image overlay options
  private func validateAndProcessImageOverlay(
    imageOverlay: [String: Any],
    videoAsset: AVURLAsset,
    videoSize: CGSize
  ) throws -> ValidatedImageOverlay {
    
    print("  📝 Extracting image parameters...")
    // Extract parameters
    let parameters = try extractImageParameters(
      from: imageOverlay,
      videoDuration: CMTimeGetSeconds(videoAsset.duration)
    )
    print("  ✅ Parameters extracted: imageUri=\(parameters.imageUri), startTime=\(parameters.startTime), duration=\(parameters.duration)")
    
    print("  ✔️ Validating image parameters...")
    // Validate parameters
    try validateImageParameters(
      parameters: parameters,
      videoDuration: CMTimeGetSeconds(videoAsset.duration)
    )
    print("  ✅ Parameters validated successfully")
    
    print("  📸 Loading image from: \(parameters.imageUri)")
    // Load image
    let image = try loadImage(from: parameters.imageUri)
    print("  ✅ Image loaded: size=\(image.size), scale=\(image.scale)")
    
    print("  🔨 Creating validated overlay...")
    // Create validated overlay
    let overlay = createValidatedOverlay(
      image: image,
      parameters: parameters,
      videoSize: videoSize
    )
    print("  ✅ Validated overlay created successfully")
    return overlay
  }
  
  // MARK: - Image Asset Loading
  
  /// Load image from URI (local file or Photos library)
  private func loadImage(from uri: String) throws -> UIImage {
    // Handle Photos library URIs (ph://)
    if uri.hasPrefix("ph://") {
      return try loadImageFromPhotos(uri: uri)
    }
    
    // Handle file:// URIs
    if uri.hasPrefix("file://") {
      return try loadImageFromFile(uri: uri)
    }
    
    // Try as direct file path
    return try loadImageFromFile(uri: uri)
  }
  
  /// Extract image overlay parameters from dictionary
  private func extractImageParameters(
    from options: [String: Any],
    videoDuration: Double
  ) throws -> ImageOverlayParameters {
    // Required: imageUri
    guard let imageUri = options["imageUri"] as? String else {
      throw VideoEditingError.invalidParameter("imageUri is required")
    }
    
    // Required: startTime
    guard let startTime = options["startTime"] as? Double else {
      throw VideoEditingError.invalidParameter("startTime is required")
    }
    
    // Required: duration
    guard let duration = options["duration"] as? Double else {
      throw VideoEditingError.invalidParameter("duration is required")
    }
    
    // Optional: position (default to center: 0.5, 0.5)
    let x = options["x"] as? Double ?? 0.5
    let y = options["y"] as? Double ?? 0.5
    
    // Optional: scale (default to 0.3 = 30% of video size)
    let scale = options["scale"] as? Double ?? 0.3
    
    // Optional: fade effects
    let fadeInDuration = options["fadeInDuration"] as? Double ?? 0.0
    let fadeOutDuration = options["fadeOutDuration"] as? Double ?? 0.0
    
    // Optional: opacity (default to 1.0)
    let opacity = options["opacity"] as? Double ?? 1.0
    
    return ImageOverlayParameters(
      imageUri: imageUri,
      startTime: startTime,
      duration: duration,
      x: x,
      y: y,
      scale: scale,
      fadeInDuration: fadeInDuration,
      fadeOutDuration: fadeOutDuration,
      opacity: opacity
    )
  }
  
  /// Validate image overlay parameters
  private func validateImageParameters(
    parameters: ImageOverlayParameters,
    videoDuration: Double
  ) throws {
    // Validate timing
    guard parameters.startTime >= 0 else {
      throw VideoEditingError.invalidParameter("startTime must be >= 0")
    }
    
    guard parameters.duration > 0 else {
      throw VideoEditingError.invalidParameter("duration must be > 0")
    }
    
    let endTime = parameters.startTime + parameters.duration
    guard endTime <= videoDuration else {
      throw VideoEditingError.invalidParameter(
        "Image overlay extends beyond video duration (end: \(endTime)s, video: \(videoDuration)s)"
      )
    }
    
    // Validate position (normalized 0-1)
    guard parameters.x >= 0 && parameters.x <= 1 else {
      throw VideoEditingError.invalidParameter("x must be between 0 and 1")
    }
    
    guard parameters.y >= 0 && parameters.y <= 1 else {
      throw VideoEditingError.invalidParameter("y must be between 0 and 1")
    }
    
    // Validate scale
    guard parameters.scale > 0 && parameters.scale <= 2.0 else {
      throw VideoEditingError.invalidParameter("scale must be between 0 and 2.0")
    }
    
    // Validate opacity
    guard parameters.opacity >= 0 && parameters.opacity <= 1.0 else {
      throw VideoEditingError.invalidParameter("opacity must be between 0 and 1.0")
    }
    
    // Validate fade durations
    guard parameters.fadeInDuration >= 0 else {
      throw VideoEditingError.invalidParameter("fadeInDuration must be >= 0")
    }
    
    guard parameters.fadeOutDuration >= 0 else {
      throw VideoEditingError.invalidParameter("fadeOutDuration must be >= 0")
    }
    
    guard parameters.fadeInDuration + parameters.fadeOutDuration <= parameters.duration else {
      throw VideoEditingError.invalidParameter(
        "Total fade duration exceeds image duration"
      )
    }
  }
  
  /// Create validated image overlay from parameters and video size
  private func createValidatedOverlay(
    image: UIImage,
    parameters: ImageOverlayParameters,
    videoSize: CGSize
  ) -> ValidatedImageOverlay {
    // Calculate image size based on scale and video size
    let imageAspectRatio = image.size.width / image.size.height
    let scaledWidth = videoSize.width * CGFloat(parameters.scale)
    let scaledHeight = scaledWidth / imageAspectRatio
    let imageSize = CGSize(width: scaledWidth, height: scaledHeight)
    
    // Convert normalized position (0-1) to pixel coordinates
    // Position represents the CENTER of the image
    let centerX = CGFloat(parameters.x) * videoSize.width
    let centerY = CGFloat(parameters.y) * videoSize.height
    
    // Calculate top-left position from center
    let x = centerX - (imageSize.width / 2)
    let y = centerY - (imageSize.height / 2)
    let position = CGPoint(x: x, y: y)
    
    // Convert times
    let startTime = CMTime(seconds: parameters.startTime, preferredTimescale: 600)
    let endTime = CMTime(seconds: parameters.startTime + parameters.duration, preferredTimescale: 600)
    let fadeInDuration = CMTime(seconds: parameters.fadeInDuration, preferredTimescale: 600)
    let fadeOutDuration = CMTime(seconds: parameters.fadeOutDuration, preferredTimescale: 600)
    
    return ValidatedImageOverlay(
      image: image,
      startTime: startTime,
      endTime: endTime,
      position: position,
      size: imageSize,
      fadeInDuration: fadeInDuration,
      fadeOutDuration: fadeOutDuration,
      opacity: Float(parameters.opacity)
    )
  }
  
  /// Load image from file:// URI
  private func loadImageFromFile(uri: String) throws -> UIImage {
    let urlString = uri.hasPrefix("file://") ? uri : "file://\(uri)"
    
    guard let url = URL(string: urlString) else {
      throw VideoEditingError.invalidParameter("Invalid image URI: \(uri)")
    }
    
    let path = url.path
    
    guard FileManager.default.fileExists(atPath: path) else {
      throw VideoEditingError.invalidParameter("Image file not found: \(path)")
    }
    
    guard let image = UIImage(contentsOfFile: path) else {
      throw VideoEditingError.invalidParameter("Failed to load image from: \(path)")
    }
    
    // Validate image properties
    guard image.size.width > 0 && image.size.height > 0 else {
      throw VideoEditingError.invalidParameter("Image has invalid dimensions")
    }
    
    return image
  }
  
  /// Load image from Photos library (ph:// URI)
  private func loadImageFromPhotos(uri: String) throws -> UIImage {
    // Extract asset ID from ph:// URI
    let assetId = uri.replacingOccurrences(of: "ph://", with: "")
    
    let fetchResult = PHAsset.fetchAssets(withLocalIdentifiers: [assetId], options: nil)
    
    guard let asset = fetchResult.firstObject else {
      throw VideoEditingError.invalidParameter("Photo asset not found: \(assetId)")
    }
    
    // Request image synchronously
    let options = PHImageRequestOptions()
    options.isSynchronous = true
    options.deliveryMode = .highQualityFormat
    options.isNetworkAccessAllowed = true
    
    var resultImage: UIImage?
    var resultError: Error?
    
    PHImageManager.default().requestImage(
      for: asset,
      targetSize: PHImageManagerMaximumSize,
      contentMode: .aspectFit,
      options: options
    ) { image, info in
      resultImage = image
      if let error = info?[PHImageErrorKey] as? Error {
        resultError = error
      }
    }
    
    if let error = resultError {
      throw VideoEditingError.invalidParameter("Failed to load photo: \(error.localizedDescription)")
    }
    
    guard let image = resultImage else {
      throw VideoEditingError.invalidParameter("Failed to load photo asset")
    }
    
    // Validate image properties
    guard image.size.width > 0 && image.size.height > 0 else {
      throw VideoEditingError.invalidParameter("Photo has invalid dimensions")
    }
    
    return image
  }
}