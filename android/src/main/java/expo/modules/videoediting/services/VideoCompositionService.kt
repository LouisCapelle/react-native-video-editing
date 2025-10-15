package expo.modules.videoediting.services

import android.media.MediaExtractor
import expo.modules.videoediting.constants.VideoEditingConstants
import expo.modules.videoediting.models.MediaExtractionException
import expo.modules.videoediting.models.MixingResult
import expo.modules.videoediting.utils.FileUtils
import expo.modules.videoediting.utils.LogUtils
import expo.modules.videoediting.utils.MediaExtractorUtils
import java.io.File

/**
 * Main service for video composition operations
 */
object VideoCompositionService {
  
  /**
   * Mix video with audio
   * @param videoFile Video file
   * @param audioFile Audio file
   * @param outputFile Output file
   * @return MixingResult containing success status and output path
   */
  fun mixVideoWithAudio(videoFile: File, audioFile: File, outputFile: File): MixingResult {
    LogUtils.d("Starting video mixing")
    LogUtils.d("Video: ${videoFile.absolutePath}")
    LogUtils.d("Audio: ${audioFile.absolutePath}")
    LogUtils.d("Output: ${outputFile.absolutePath}")
    
    // Validate files exist
    FileUtils.validateFileExists(videoFile, "Video file")
    FileUtils.validateFileExists(audioFile, "Audio file")
    
    // Remove existing output file if present
    FileUtils.deleteIfExists(outputFile)
    
    val videoExtractor = MediaExtractor()
    val audioExtractor = MediaExtractor()
    val newAudioExtractor = MediaExtractor()

    try {
      videoExtractor.setDataSource(videoFile.absolutePath)
      audioExtractor.setDataSource(videoFile.absolutePath)
      newAudioExtractor.setDataSource(audioFile.absolutePath)

      // Find video track
      val videoTrackIndex = MediaExtractorUtils.findTrack(
        videoExtractor, 
        VideoEditingConstants.MIME_VIDEO_PREFIX
      )
      if (videoTrackIndex < 0) {
        throw MediaExtractionException("Video file has no video track")
      }
      LogUtils.d("Video track index: $videoTrackIndex")

      // Find new audio track
      val newAudioTrackIndex = MediaExtractorUtils.findTrack(
        newAudioExtractor, 
        VideoEditingConstants.MIME_AUDIO_PREFIX
      )
      if (newAudioTrackIndex < 0) {
        throw MediaExtractionException("Audio file has no audio track")
      }
      LogUtils.d("New audio track index: $newAudioTrackIndex")

      // Get track formats
      videoExtractor.selectTrack(videoTrackIndex)
      val videoFormat = videoExtractor.getTrackFormat(videoTrackIndex)
      
      newAudioExtractor.selectTrack(newAudioTrackIndex)
      val newAudioFormat = newAudioExtractor.getTrackFormat(newAudioTrackIndex)

      // Get video duration
      val videoDurationUs = MediaExtractorUtils.getVideoDuration(videoFile, videoFormat)
      LogUtils.d("Video duration: ${videoDurationUs / 1000000f} seconds")

      // Check if we need to transcode audio
      if (MediaExtractorUtils.isMp3Audio(newAudioFormat)) {
        LogUtils.d("MP3 detected, transcoding to AAC")
        mixVideoWithMp3Audio(
          videoExtractor, newAudioExtractor,
          videoTrackIndex, newAudioTrackIndex,
          videoFormat, newAudioFormat,
          videoDurationUs, outputFile
        )
      } else {
        LogUtils.d("Compatible audio format, direct muxing")
        mixVideoWithCompatibleAudio(
          videoExtractor, newAudioExtractor,
          videoFormat, newAudioFormat,
          videoDurationUs, outputFile
        )
      }
      
      LogUtils.d("Video mixing completed successfully")
      return MixingResult(success = true, outputPath = outputFile.absolutePath)
      
    } finally {
      videoExtractor.release()
      audioExtractor.release()
      newAudioExtractor.release()
    }
  }
  
  /**
   * Mix video with compatible audio (direct copy)
   */
  private fun mixVideoWithCompatibleAudio(
    videoExtractor: MediaExtractor,
    audioExtractor: MediaExtractor,
    videoFormat: android.media.MediaFormat,
    audioFormat: android.media.MediaFormat,
    videoDurationUs: Long,
    outputFile: File
  ) {
    // Reset extractors to beginning
    videoExtractor.seekTo(0, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
    audioExtractor.seekTo(0, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
    
    MediaMuxingService.mixWithCompatibleAudio(
      videoExtractor, audioExtractor,
      videoFormat, audioFormat,
      videoDurationUs, outputFile
    )
  }
  
  /**
   * Mix video with MP3 audio (transcode to AAC first)
   */
  private fun mixVideoWithMp3Audio(
    videoExtractor: MediaExtractor,
    audioExtractor: MediaExtractor,
    videoTrackIndex: Int,
    audioTrackIndex: Int,
    videoFormat: android.media.MediaFormat,
    audioFormat: android.media.MediaFormat,
    videoDurationUs: Long,
    outputFile: File
  ) {
    LogUtils.d("Starting MP3 to AAC transcoding approach")
    
    // Create temporary AAC file
    val tempAacFile = FileUtils.generateTempAacPath(outputFile.parentFile!!)
    
    try {
      // Step 1: Convert MP3 to AAC file
      AudioTranscodingService.convertMp3ToAac(
        audioExtractor, 
        audioFormat, 
        tempAacFile, 
        videoDurationUs
      )
      
      // Step 2: Mux video with the AAC file
      val aacExtractor = MediaExtractor()
      try {
        aacExtractor.setDataSource(tempAacFile.absolutePath)
        val aacTrackIndex = MediaExtractorUtils.findTrack(
          aacExtractor, 
          VideoEditingConstants.MIME_AUDIO_PREFIX
        )
        
        if (aacTrackIndex < 0) {
          throw MediaExtractionException("Failed to create AAC audio track")
        }
        
        aacExtractor.selectTrack(aacTrackIndex)
        val aacFormat = aacExtractor.getTrackFormat(aacTrackIndex)
        
        // Reset video extractor
        videoExtractor.seekTo(0, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
        
        // Mix video with AAC audio
        MediaMuxingService.mixWithCompatibleAudio(
          videoExtractor, aacExtractor,
          videoFormat, aacFormat,
          videoDurationUs, outputFile
        )
        
      } finally {
        aacExtractor.release()
      }
    } finally {
      // Cleanup temp file
      FileUtils.deleteIfExists(tempAacFile)
    }
  }
}

