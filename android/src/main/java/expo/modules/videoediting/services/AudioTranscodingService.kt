package expo.modules.videoediting.services

import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMuxer
import expo.modules.videoediting.constants.VideoEditingConstants
import expo.modules.videoediting.models.TranscodingException
import expo.modules.videoediting.utils.AudioFormatDetails
import expo.modules.videoediting.utils.LogUtils
import expo.modules.videoediting.utils.MediaExtractorUtils
import java.io.File

/**
 * Service for transcoding audio (e.g., MP3 to AAC)
 */
object AudioTranscodingService {
  
  /**
   * Convert MP3 audio to AAC format
   * @param audioExtractor Extractor positioned at audio track
   * @param audioFormat Format of the audio track
   * @param outputFile Output file to write AAC audio
   * @param maxDurationUs Maximum duration to transcode
   * @throws TranscodingException if transcoding fails
   */
  fun convertMp3ToAac(
    audioExtractor: MediaExtractor,
    audioFormat: MediaFormat,
    outputFile: File,
    maxDurationUs: Long
  ) {
    LogUtils.d("Converting MP3 to AAC")
    
    val formatDetails = MediaExtractorUtils.getAudioFormatDetails(audioFormat)
    
    // Create decoder
    val decoder = createDecoder(formatDetails.mimeType, audioFormat)
    
    // Create AAC encoder
    val encoder = createAacEncoder(formatDetails.sampleRate, formatDetails.channelCount)
    
    // Create muxer for the temporary AAC file
    val muxer = MediaMuxer(outputFile.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
    var audioTrackIndex = -1
    var muxerStarted = false
    
    try {
      transcodeAudio(
        decoder, encoder, muxer, audioExtractor,
        maxDurationUs,
        onMuxerReady = { trackIndex ->
          audioTrackIndex = trackIndex
          muxerStarted = true
        }
      )
      
      if (muxerStarted) {
        try {
          muxer.stop()
          LogUtils.d("AAC conversion completed")
        } catch (e: Exception) {
          LogUtils.w("Muxer already stopped: ${e.message}")
        }
      }
      
    } catch (e: Exception) {
      throw TranscodingException("Failed to convert MP3 to AAC", e)
    } finally {
      decoder.stop()
      decoder.release()
      encoder.stop()
      encoder.release()
      muxer.release()
    }
  }
  
  /**
   * Create and configure audio decoder
   */
  private fun createDecoder(mimeType: String, audioFormat: MediaFormat): MediaCodec {
    val decoder = MediaCodec.createDecoderByType(mimeType)
    decoder.configure(audioFormat, null, null, 0)
    decoder.start()
    return decoder
  }
  
  /**
   * Create and configure AAC encoder
   */
  private fun createAacEncoder(sampleRate: Int, channelCount: Int): MediaCodec {
    val encoder = MediaCodec.createEncoderByType(VideoEditingConstants.MIME_AUDIO_AAC)
    val outputFormat = MediaFormat.createAudioFormat(
      VideoEditingConstants.MIME_AUDIO_AAC,
      sampleRate,
      channelCount
    )
    outputFormat.setInteger(MediaFormat.KEY_BIT_RATE, VideoEditingConstants.AAC_BIT_RATE)
    outputFormat.setInteger(
      MediaFormat.KEY_AAC_PROFILE, 
      MediaCodecInfo.CodecProfileLevel.AACObjectLC
    )
    encoder.configure(outputFormat, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
    encoder.start()
    return encoder
  }
  
  /**
   * Perform the actual transcoding loop
   */
  private fun transcodeAudio(
    decoder: MediaCodec,
    encoder: MediaCodec,
    muxer: MediaMuxer,
    audioExtractor: MediaExtractor,
    maxDurationUs: Long,
    onMuxerReady: (Int) -> Unit
  ) {
    var inputDone = false
    var outputDone = false
    val timeout = VideoEditingConstants.CODEC_TIMEOUT_US
    var sampleCount = 0
    
    while (!outputDone) {
      // Feed input to decoder
      if (!inputDone) {
        inputDone = feedDecoder(decoder, audioExtractor, maxDurationUs, timeout)
      }
      
      // Process decoder output and feed to encoder
      processDecoderOutput(decoder, encoder, timeout)
      
      // Process encoder output and write to muxer
      val encoderDone = processEncoderOutput(encoder, muxer, timeout, onMuxerReady) { sampleCount++ }
      
      if (encoderDone) {
        outputDone = true
        LogUtils.d("Transcoding completed: $sampleCount samples written")
      }
    }
  }
  
  /**
   * Feed input data to decoder
   * @return true if input is done
   */
  private fun feedDecoder(
    decoder: MediaCodec,
    audioExtractor: MediaExtractor,
    maxDurationUs: Long,
    timeout: Long
  ): Boolean {
    val inputBufferId = decoder.dequeueInputBuffer(timeout)
    if (inputBufferId >= 0) {
      val inputBuffer = decoder.getInputBuffer(inputBufferId)!!
      val sampleSize = audioExtractor.readSampleData(inputBuffer, 0)
      
      if (sampleSize < 0 || audioExtractor.sampleTime > maxDurationUs) {
        decoder.queueInputBuffer(inputBufferId, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
        return true
      } else {
        val presentationTime = audioExtractor.sampleTime
        decoder.queueInputBuffer(inputBufferId, 0, sampleSize, presentationTime, 0)
        audioExtractor.advance()
      }
    }
    return false
  }
  
  /**
   * Process decoder output and feed to encoder
   */
  private fun processDecoderOutput(decoder: MediaCodec, encoder: MediaCodec, timeout: Long) {
    val decoderInfo = MediaCodec.BufferInfo()
    val decoderOutputId = decoder.dequeueOutputBuffer(decoderInfo, timeout)
    
    if (decoderOutputId == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
      LogUtils.d("Decoder output format changed")
    } else if (decoderOutputId >= 0) {
      val decoderBuffer = decoder.getOutputBuffer(decoderOutputId)!!
      
      // Feed to encoder
      if (decoderInfo.size > 0 || (decoderInfo.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
        val encoderInputId = encoder.dequeueInputBuffer(timeout)
        if (encoderInputId >= 0) {
          val encoderBuffer = encoder.getInputBuffer(encoderInputId)!!
          
          // Copy data, handling buffer size limits
          if (decoderInfo.size > 0) {
            encoderBuffer.clear()
            val remaining = encoderBuffer.remaining()
            if (decoderInfo.size <= remaining) {
              encoderBuffer.put(decoderBuffer)
            } else {
              // Copy only what fits
              val limit = decoderBuffer.limit()
              decoderBuffer.limit(decoderBuffer.position() + remaining)
              encoderBuffer.put(decoderBuffer)
              decoderBuffer.limit(limit)
            }
          }
          
          encoder.queueInputBuffer(
            encoderInputId, 
            0, 
            kotlin.math.min(decoderInfo.size, encoderBuffer.capacity()),
            decoderInfo.presentationTimeUs, 
            decoderInfo.flags
          )
        }
      }
      
      decoder.releaseOutputBuffer(decoderOutputId, false)
    }
  }
  
  /**
   * Process encoder output and write to muxer
   * @return true if encoding is done
   */
  private fun processEncoderOutput(
    encoder: MediaCodec,
    muxer: MediaMuxer,
    timeout: Long,
    onMuxerReady: (Int) -> Unit,
    onSampleWritten: () -> Unit
  ): Boolean {
    val encoderInfo = MediaCodec.BufferInfo()
    val encoderOutputId = encoder.dequeueOutputBuffer(encoderInfo, timeout)
    
    if (encoderOutputId == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
      val encoderOutputFormat = encoder.outputFormat
      val audioTrackIndex = muxer.addTrack(encoderOutputFormat)
      muxer.start()
      onMuxerReady(audioTrackIndex)
      LogUtils.d("Encoder format changed, muxer started")
    } else if (encoderOutputId >= 0) {
      val encoderBuffer = encoder.getOutputBuffer(encoderOutputId)!!
      
      if (encoderInfo.size > 0) {
        muxer.writeSampleData(encoderOutputId, encoderBuffer, encoderInfo)
        onSampleWritten()
      }
      
      encoder.releaseOutputBuffer(encoderOutputId, false)
      
      if ((encoderInfo.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
        return true
      }
    }
    
    return false
  }
}

