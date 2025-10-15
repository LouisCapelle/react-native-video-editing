package expo.modules.videoediting.services

import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMuxer
import expo.modules.videoediting.models.MuxingException
import expo.modules.videoediting.utils.LogUtils
import java.io.File
import java.nio.ByteBuffer

/**
 * Service for muxing video and audio tracks
 */
object MediaMuxingService {
  
  /**
   * Mix video with compatible audio (direct copy, no transcoding)
   * @param videoExtractor Extractor positioned at video track
   * @param audioExtractor Extractor positioned at audio track
   * @param videoFormat Format of the video track
   * @param audioFormat Format of the audio track
   * @param videoDurationUs Maximum duration in microseconds
   * @param outputFile Output file to write
   * @throws MuxingException if muxing fails
   */
  fun mixWithCompatibleAudio(
    videoExtractor: MediaExtractor,
    audioExtractor: MediaExtractor,
    videoFormat: MediaFormat,
    audioFormat: MediaFormat,
    videoDurationUs: Long,
    outputFile: File
  ) {
    LogUtils.d("Starting muxing with compatible audio")
    
    val muxer = MediaMuxer(outputFile.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
    
    try {
      // Add tracks
      val muxerVideoTrack = muxer.addTrack(videoFormat)
      val muxerAudioTrack = muxer.addTrack(audioFormat)
      
      muxer.start()
      LogUtils.d("Muxer started")

      // Copy video track
      copyTrack(videoExtractor, muxer, muxerVideoTrack, videoDurationUs, "video")

      // Copy audio track (trimmed to video duration)
      copyTrack(audioExtractor, muxer, muxerAudioTrack, videoDurationUs, "audio")

      muxer.stop()
      LogUtils.d("Muxing completed successfully")
      
    } catch (e: Exception) {
      throw MuxingException("Failed to mux video and audio", e)
    } finally {
      try {
        muxer.release()
      } catch (e: Exception) {
        LogUtils.w("Error releasing muxer: ${e.message}")
      }
    }
  }
  
  /**
   * Copy a media track from extractor to muxer
   * @param extractor Source extractor
   * @param muxer Destination muxer
   * @param muxerTrack Track index in muxer
   * @param maxDurationUs Maximum duration to copy
   * @param trackName Name for logging purposes
   */
  private fun copyTrack(
    extractor: MediaExtractor,
    muxer: MediaMuxer,
    muxerTrack: Int,
    maxDurationUs: Long,
    trackName: String
  ) {
    LogUtils.d("Copying $trackName track (max duration: ${maxDurationUs / 1000000f}s)")
    
    val bufferInfo = MediaCodec.BufferInfo()
    val buffer = ByteBuffer.allocate(1024 * 1024) // 1MB buffer
    var sampleCount = 0

    while (true) {
      val sampleSize = extractor.readSampleData(buffer, 0)
      if (sampleSize < 0) {
        LogUtils.d("$trackName track: End reached, copied $sampleCount samples")
        break
      }

      val sampleTime = extractor.sampleTime
      
      // Stop if we've exceeded the max duration
      if (sampleTime > maxDurationUs) {
        LogUtils.d("$trackName track: Max duration reached, copied $sampleCount samples")
        break
      }

      bufferInfo.presentationTimeUs = sampleTime
      bufferInfo.size = sampleSize
      bufferInfo.flags = extractor.sampleFlags
      bufferInfo.offset = 0

      muxer.writeSampleData(muxerTrack, buffer, bufferInfo)
      sampleCount++

      extractor.advance()
    }
    
    LogUtils.d("$trackName track copy complete: $sampleCount samples")
  }
}

