package expo.modules.videoediting.utils

import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMetadataRetriever
import expo.modules.videoediting.constants.VideoEditingConstants
import expo.modules.videoediting.models.DurationException
import expo.modules.videoediting.models.MediaExtractionException
import java.io.File

/**
 * Utility functions for MediaExtractor operations
 */
object MediaExtractorUtils {
  
  /**
   * Find a track in the extractor by MIME type prefix
   * @return Track index, or -1 if not found
   */
  fun findTrack(extractor: MediaExtractor, mimePrefix: String): Int {
    for (i in 0 until extractor.trackCount) {
      val format = extractor.getTrackFormat(i)
      val mime = format.getString(MediaFormat.KEY_MIME) ?: continue
      if (mime.startsWith(mimePrefix)) {
        return i
      }
    }
    return -1
  }
  
  /**
   * Get video duration using multiple fallback methods
   * @return Duration in microseconds
   * @throws DurationException if duration cannot be determined
   */
  fun getVideoDuration(videoFile: File, videoFormat: MediaFormat): Long {
    // Method 1: Try to get duration from format
    if (videoFormat.containsKey(MediaFormat.KEY_DURATION)) {
      val duration = videoFormat.getLong(MediaFormat.KEY_DURATION)
      if (duration > 0) {
        return duration
      }
    }

    // Method 2: Use MediaMetadataRetriever as fallback
    val retriever = MediaMetadataRetriever()
    try {
      retriever.setDataSource(videoFile.absolutePath)
      val durationStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
      durationStr?.toLongOrNull()?.let { durationMs ->
        if (durationMs > 0) {
          return durationMs * 1000 // Convert to microseconds
        }
      }
    } catch (e: Exception) {
      // Ignore and try next method
    } finally {
      retriever.release()
    }

    // Method 3: Scan through the file to find the last frame timestamp
    val extractor = MediaExtractor()
    try {
      extractor.setDataSource(videoFile.absolutePath)
      val trackIndex = findTrack(extractor, VideoEditingConstants.MIME_VIDEO_PREFIX)
      if (trackIndex >= 0) {
        extractor.selectTrack(trackIndex)
        var lastTimestamp = 0L
        while (extractor.advance()) {
          lastTimestamp = extractor.sampleTime
        }
        if (lastTimestamp > 0) {
          return lastTimestamp
        }
      }
    } catch (e: Exception) {
      // Ignore
    } finally {
      extractor.release()
    }

    throw DurationException("Could not determine video duration using any method")
  }
  
  /**
   * Check if an audio format is MP3
   */
  fun isMp3Audio(format: MediaFormat): Boolean {
    val mime = format.getString(MediaFormat.KEY_MIME) ?: return false
    return mime == VideoEditingConstants.MIME_AUDIO_MPEG || 
           mime == VideoEditingConstants.MIME_AUDIO_MP3
  }
  
  /**
   * Get audio format details with safe defaults
   */
  fun getAudioFormatDetails(format: MediaFormat): AudioFormatDetails {
    val sampleRate = if (format.containsKey(MediaFormat.KEY_SAMPLE_RATE)) {
      format.getInteger(MediaFormat.KEY_SAMPLE_RATE)
    } else {
      VideoEditingConstants.DEFAULT_SAMPLE_RATE
    }
    
    val channelCount = if (format.containsKey(MediaFormat.KEY_CHANNEL_COUNT)) {
      format.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
    } else {
      VideoEditingConstants.DEFAULT_CHANNEL_COUNT
    }
    
    val mime = format.getString(MediaFormat.KEY_MIME) 
      ?: throw MediaExtractionException("No MIME type in audio format")
    
    return AudioFormatDetails(mime, sampleRate, channelCount)
  }
}

/**
 * Data class holding audio format details
 */
data class AudioFormatDetails(
  val mimeType: String,
  val sampleRate: Int,
  val channelCount: Int
)

