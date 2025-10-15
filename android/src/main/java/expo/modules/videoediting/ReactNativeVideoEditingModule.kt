package expo.modules.videoediting

import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.videoediting.models.VideoEditingException
import expo.modules.videoediting.services.FileDownloadService
import expo.modules.videoediting.services.VideoCompositionService
import expo.modules.videoediting.utils.FileUtils
import expo.modules.videoediting.utils.LogUtils
import java.io.File

/**
 * Main module for video editing operations
 * Provides a React Native interface for mixing video with audio
 */
class ReactNativeVideoEditingModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ReactNativeVideoEditing")

    // Main function to mix video with audio
    AsyncFunction("mixVideoWithAudio") { videoUri: String, audioUri: String, outputFileName: String?, promise: Promise ->
      try {
        val result = mixVideoWithAudioSync(videoUri, audioUri, outputFileName)
        promise.resolve(result.toMap())
      } catch (e: VideoEditingException) {
        LogUtils.e("Video mixing error: ${e.message}", e)
        promise.reject("VIDEO_MIXING_ERROR", e.message ?: "Unknown error occurred", e)
      } catch (e: Exception) {
        LogUtils.e("Unexpected error: ${e.message}", e)
        promise.reject("VIDEO_MIXING_ERROR", e.message ?: "Unknown error occurred", e)
      }
    }
  }

  /**
   * Synchronously mix video with audio
   * @param videoUri URI of the video file (local file path or file:// URL)
   * @param audioUri URI of the audio file (local file path, file:// URL, or remote http(s):// URL)
   * @param outputFileName Optional custom output filename
   * @return MixingResult containing success status and output path
   * @throws VideoEditingException for various failure scenarios
   */
  private fun mixVideoWithAudioSync(
    videoUri: String, 
    audioUri: String, 
    outputFileName: String?
  ): expo.modules.videoediting.models.MixingResult {
    val context = appContext.reactContext 
      ?: throw VideoEditingException("React context is null")
    
    LogUtils.d("Starting mixVideoWithAudio")
    LogUtils.d("Video URI: $videoUri")
    LogUtils.d("Audio URI: $audioUri")
    
    // Step 1: Handle audio URI (download if remote)
    val audioFile = if (FileUtils.isRemoteURL(audioUri)) {
      FileDownloadService.downloadAudioFile(audioUri, context)
    } else {
      FileUtils.parseAudioFile(audioUri)
    }
    
    val shouldCleanupAudio = FileUtils.isRemoteURL(audioUri)

    try {
      // Step 2: Parse video URI
      val videoFile = FileUtils.parseVideoFile(videoUri)

      // Step 3: Generate output path
      val outputPath = FileUtils.generateOutputPath(context, outputFileName)
      val outputFile = File(outputPath)

      // Step 4: Mix video and audio using composition service
      return VideoCompositionService.mixVideoWithAudio(videoFile, audioFile, outputFile)
      
    } finally {
      // Cleanup downloaded audio file
      if (shouldCleanupAudio) {
        FileUtils.deleteIfExists(audioFile)
      }
    }
  }
}
