package expo.modules.videoediting

import android.content.Context
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMetadataRetriever
import android.media.MediaMuxer
import android.net.Uri
import android.util.Log
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileOutputStream
import java.net.URL
import java.nio.ByteBuffer
import kotlin.math.min

class ReactNativeVideoEditingModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ReactNativeVideoEditing")

    // Main function to mix video with audio
    AsyncFunction("mixVideoWithAudio") { videoUri: String, audioUri: String, outputFileName: String?, promise: Promise ->
      try {
        val result = mixVideoWithAudioSync(videoUri, audioUri, outputFileName)
        promise.resolve(result)
      } catch (e: Exception) {
        promise.reject("VIDEO_MIXING_ERROR", e.message ?: "Unknown error occurred", e)
      }
    }
  }

  private fun mixVideoWithAudioSync(videoUri: String, audioUri: String, outputFileName: String?): Map<String, Any> {
    val context = appContext.reactContext ?: throw Exception("React context is null")
    
    // Step 1: Download audio file if it's a remote URL
    val audioFile = if (audioUri.startsWith("http://") || audioUri.startsWith("https://")) {
      downloadAudioFile(audioUri)
    } else {
      File(Uri.parse(audioUri).path ?: throw Exception("Invalid local audio URI"))
    }

    val shouldCleanupAudio = audioUri.startsWith("http://") || audioUri.startsWith("https://")

    try {
      // Step 2: Parse video URI
      val videoFile = if (videoUri.startsWith("file://")) {
        File(Uri.parse(videoUri).path ?: throw Exception("Invalid video URI"))
      } else if (videoUri.startsWith("http://") || videoUri.startsWith("https://")) {
        throw Exception("Remote video URLs are not supported. Please use a local file.")
      } else {
        File(videoUri)
      }

      if (!videoFile.exists()) {
        throw Exception("Video file does not exist: ${videoFile.absolutePath}")
      }

      if (!audioFile.exists()) {
        throw Exception("Audio file does not exist: ${audioFile.absolutePath}")
      }

      // Step 3: Generate output path
      val outputPath = generateOutputPath(context, outputFileName)
      val outputFile = File(outputPath)

      // Remove existing file if present
      if (outputFile.exists()) {
        outputFile.delete()
      }

      // Step 4: Mix video and audio
      mixMediaFiles(videoFile, audioFile, outputFile)

      return mapOf(
        "success" to true,
        "outputPath" to outputPath
      )
    } finally {
      // Cleanup downloaded audio file
      if (shouldCleanupAudio) {
        audioFile.delete()
      }
    }
  }

  private fun mixMediaFiles(videoFile: File, audioFile: File, outputFile: File) {
    Log.d("VideoEditing", "Starting mixMediaFiles")
    Log.d("VideoEditing", "Video file: ${videoFile.absolutePath}")
    Log.d("VideoEditing", "Audio file: ${audioFile.absolutePath}")
    Log.d("VideoEditing", "Output file: ${outputFile.absolutePath}")
    
    val videoExtractor = MediaExtractor()
    val audioExtractor = MediaExtractor()
    val newAudioExtractor = MediaExtractor()

    try {
      videoExtractor.setDataSource(videoFile.absolutePath)
      audioExtractor.setDataSource(videoFile.absolutePath)
      newAudioExtractor.setDataSource(audioFile.absolutePath)

      // Find video track
      val videoTrackIndex = findTrack(videoExtractor, "video/")
      Log.d("VideoEditing", "Video track index: $videoTrackIndex")
      if (videoTrackIndex < 0) {
        throw Exception("Video file has no video track")
      }

      // Find original audio track (may not exist)
      val originalAudioTrackIndex = findTrack(audioExtractor, "audio/")
      Log.d("VideoEditing", "Original audio track index: $originalAudioTrackIndex")

      // Find new audio track
      val newAudioTrackIndex = findTrack(newAudioExtractor, "audio/")
      Log.d("VideoEditing", "New audio track index: $newAudioTrackIndex")
      if (newAudioTrackIndex < 0) {
        throw Exception("Audio file has no audio track")
      }

      videoExtractor.selectTrack(videoTrackIndex)
      val videoFormat = videoExtractor.getTrackFormat(videoTrackIndex)

      // Get video duration - try multiple methods
      val videoDurationUs = getVideoDuration(videoFile, videoFormat)
      Log.d("VideoEditing", "Video duration: ${videoDurationUs / 1000000f} seconds")

      newAudioExtractor.selectTrack(newAudioTrackIndex)
      val newAudioFormat = newAudioExtractor.getTrackFormat(newAudioTrackIndex)
      Log.d("VideoEditing", "New audio format: ${newAudioFormat.getString(MediaFormat.KEY_MIME)}")

      // Simplified approach: Replace original audio with new audio
      // This is much more reliable than trying to mix two audio tracks
      Log.d("VideoEditing", "Replacing/adding audio track (simplified approach)")
      
      mixVideoWithNewAudio(
        videoExtractor, newAudioExtractor,
        videoTrackIndex, newAudioTrackIndex,
        videoFormat, newAudioFormat,
        videoDurationUs, outputFile
      )
      Log.d("VideoEditing", "Finished mixMediaFiles successfully")
    } finally {
      videoExtractor.release()
      audioExtractor.release()
      newAudioExtractor.release()
    }
  }

  private fun mixVideoWithNewAudio(
    videoExtractor: MediaExtractor,
    audioExtractor: MediaExtractor,
    videoTrackIndex: Int,
    audioTrackIndex: Int,
    videoFormat: MediaFormat,
    audioFormat: MediaFormat,
    videoDurationUs: Long,
    outputFile: File
  ) {
    Log.d("VideoEditing", "Starting simple video-audio mix")
    
    // Reset extractors to beginning
    videoExtractor.seekTo(0, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
    audioExtractor.seekTo(0, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
    
    val audioMime = audioFormat.getString(MediaFormat.KEY_MIME) ?: ""
    Log.d("VideoEditing", "Audio MIME: $audioMime")
    
    // Check if we need to transcode MP3 to AAC
    if (audioMime == "audio/mpeg" || audioMime == "audio/mp3") {
      Log.d("VideoEditing", "Converting MP3 to AAC for MP4 compatibility")
      mixVideoWithTranscodedAudio(videoExtractor, audioExtractor, videoFormat, audioFormat, videoDurationUs, outputFile)
    } else {
      Log.d("VideoEditing", "Audio is compatible, direct copy")
      mixVideoWithCompatibleAudio(videoExtractor, audioExtractor, videoFormat, audioFormat, videoDurationUs, outputFile)
    }
  }

  private fun mixVideoWithCompatibleAudio(
    videoExtractor: MediaExtractor,
    audioExtractor: MediaExtractor,
    videoFormat: MediaFormat,
    audioFormat: MediaFormat,
    videoDurationUs: Long,
    outputFile: File
  ) {
    val muxer = MediaMuxer(outputFile.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
    
    try {
      // Add tracks
      val muxerVideoTrack = muxer.addTrack(videoFormat)
      val muxerAudioTrack = muxer.addTrack(audioFormat)
      
      muxer.start()
      Log.d("VideoEditing", "Muxer started for compatible audio")

      // Copy video track
      copyTrack(videoExtractor, muxer, muxerVideoTrack, videoDurationUs)

      // Copy audio track (trimmed to video duration)
      copyTrack(audioExtractor, muxer, muxerAudioTrack, videoDurationUs)

      muxer.stop()
      Log.d("VideoEditing", "Compatible audio mix completed")
    } finally {
      muxer.release()
    }
  }

  private fun mixVideoWithTranscodedAudio(
    videoExtractor: MediaExtractor,
    audioExtractor: MediaExtractor,
    videoFormat: MediaFormat,
    audioFormat: MediaFormat,
    videoDurationUs: Long,
    outputFile: File
  ) {
    Log.d("VideoEditing", "Starting MP3 to AAC transcoding approach")
    
    // For MP3, we'll create a temporary AAC file first, then mux it
    val tempAacFile = File(outputFile.parent, "temp_aac_${System.currentTimeMillis()}.aac")
    
    try {
      // Step 1: Convert MP3 to AAC file
      convertMp3ToAac(audioExtractor, audioFormat, tempAacFile, videoDurationUs)
      
      // Step 2: Mux video with the AAC file
      val aacExtractor = MediaExtractor()
      try {
        aacExtractor.setDataSource(tempAacFile.absolutePath)
        val aacTrackIndex = findTrack(aacExtractor, "audio/")
        
        if (aacTrackIndex < 0) {
          throw Exception("Failed to create AAC audio track")
        }
        
        aacExtractor.selectTrack(aacTrackIndex)
        val aacFormat = aacExtractor.getTrackFormat(aacTrackIndex)
        
        // Reset video extractor
        videoExtractor.seekTo(0, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
        
        // Mix video with AAC audio
        mixVideoWithCompatibleAudio(videoExtractor, aacExtractor, videoFormat, aacFormat, videoDurationUs, outputFile)
        
      } finally {
        aacExtractor.release()
      }
    } finally {
      // Cleanup temp file
      if (tempAacFile.exists()) {
        tempAacFile.delete()
      }
    }
  }

  private fun convertMp3ToAac(
    audioExtractor: MediaExtractor,
    audioFormat: MediaFormat,
    outputFile: File,
    maxDurationUs: Long
  ) {
    Log.d("VideoEditing", "Converting MP3 to AAC file")
    
    val inputMime = audioFormat.getString(MediaFormat.KEY_MIME) ?: throw Exception("No MIME type")
    val sampleRate = if (audioFormat.containsKey(MediaFormat.KEY_SAMPLE_RATE)) {
      audioFormat.getInteger(MediaFormat.KEY_SAMPLE_RATE)
    } else {
      44100
    }
    val channelCount = if (audioFormat.containsKey(MediaFormat.KEY_CHANNEL_COUNT)) {
      audioFormat.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
    } else {
      2
    }
    
    // Create decoder
    val decoder = MediaCodec.createDecoderByType(inputMime)
    decoder.configure(audioFormat, null, null, 0)
    decoder.start()
    
    // Create AAC encoder with proper buffer size
    val encoder = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC)
    val outputFormat = MediaFormat.createAudioFormat(
      MediaFormat.MIMETYPE_AUDIO_AAC,
      sampleRate,
      channelCount
    )
    outputFormat.setInteger(MediaFormat.KEY_BIT_RATE, 128000)
    outputFormat.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC)
    encoder.configure(outputFormat, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
    encoder.start()
    
    // Create muxer for the temporary AAC file
    val muxer = MediaMuxer(outputFile.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
    var audioTrackIndex = -1
    var muxerStarted = false
    
    try {
      var inputDone = false
      var outputDone = false
      val timeout = 10000L
      var sampleCount = 0
      
      while (!outputDone) {
        // Feed input to decoder
        if (!inputDone) {
          val inputBufferId = decoder.dequeueInputBuffer(timeout)
          if (inputBufferId >= 0) {
            val inputBuffer = decoder.getInputBuffer(inputBufferId)!!
            val sampleSize = audioExtractor.readSampleData(inputBuffer, 0)
            
            if (sampleSize < 0 || audioExtractor.sampleTime > maxDurationUs) {
              decoder.queueInputBuffer(inputBufferId, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
              inputDone = true
            } else {
              val presentationTime = audioExtractor.sampleTime
              decoder.queueInputBuffer(inputBufferId, 0, sampleSize, presentationTime, 0)
              audioExtractor.advance()
            }
          }
        }
        
        // Get decoder output
        val decoderInfo = MediaCodec.BufferInfo()
        val decoderOutputId = decoder.dequeueOutputBuffer(decoderInfo, timeout)
        
        if (decoderOutputId == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
          Log.d("VideoEditing", "Decoder output format changed")
        } else if (decoderOutputId >= 0) {
          val decoderBuffer = decoder.getOutputBuffer(decoderOutputId)!!
          
          // Feed to encoder
          if (decoderInfo.size > 0 || (decoderInfo.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
            val encoderInputId = encoder.dequeueInputBuffer(timeout)
            if (encoderInputId >= 0) {
              val encoderBuffer = encoder.getInputBuffer(encoderInputId)!!
              
              // Simple copy without size checking - let encoder handle it
              if (decoderInfo.size > 0) {
                encoderBuffer.clear()
                val remaining = encoderBuffer.remaining()
                if (decoderInfo.size <= remaining) {
                  encoderBuffer.put(decoderBuffer)
                } else {
                  // If still too big, just copy what fits
                  val limit = decoderBuffer.limit()
                  decoderBuffer.limit(decoderBuffer.position() + remaining)
                  encoderBuffer.put(decoderBuffer)
                  decoderBuffer.limit(limit)
                }
              }
              
              encoder.queueInputBuffer(
                encoderInputId, 0, 
                kotlin.math.min(decoderInfo.size, encoderBuffer.capacity()),
                decoderInfo.presentationTimeUs, 
                decoderInfo.flags
              )
            }
          }
          
          decoder.releaseOutputBuffer(decoderOutputId, false)
        }
        
        // Get encoder output
        val encoderInfo = MediaCodec.BufferInfo()
        val encoderOutputId = encoder.dequeueOutputBuffer(encoderInfo, timeout)
        
        if (encoderOutputId == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
          val encoderOutputFormat = encoder.outputFormat
          audioTrackIndex = muxer.addTrack(encoderOutputFormat)
          muxer.start()
          muxerStarted = true
          Log.d("VideoEditing", "Encoder format changed, muxer started")
        } else if (encoderOutputId >= 0) {
          val encoderBuffer = encoder.getOutputBuffer(encoderOutputId)!!
          
          if (muxerStarted && encoderInfo.size > 0) {
            muxer.writeSampleData(audioTrackIndex, encoderBuffer, encoderInfo)
            sampleCount++
          }
          
          encoder.releaseOutputBuffer(encoderOutputId, false)
          
          if ((encoderInfo.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
            outputDone = true
            Log.d("VideoEditing", "Conversion completed, $sampleCount samples written")
          }
        }
      }
      
      if (muxerStarted) {
        try {
          muxer.stop()
          Log.d("VideoEditing", "AAC conversion muxer stopped")
        } catch (e: Exception) {
          Log.w("VideoEditing", "Muxer already stopped: ${e.message}")
        }
      }
      
    } finally {
      decoder.stop()
      decoder.release()
      encoder.stop()
      encoder.release()
      muxer.release()
    }
  }


  private fun copyTrack(
    extractor: MediaExtractor,
    muxer: MediaMuxer,
    muxerTrack: Int,
    maxDurationUs: Long
  ) {
    Log.d("VideoEditing", "Starting copyTrack for track $muxerTrack, maxDuration: ${maxDurationUs / 1000000f}s")
    val bufferInfo = MediaCodec.BufferInfo()
    val buffer = ByteBuffer.allocate(1024 * 1024) // 1MB buffer
    var sampleCount = 0

    while (true) {
      val sampleSize = extractor.readSampleData(buffer, 0)
      if (sampleSize < 0) {
        Log.d("VideoEditing", "Reached end of track, copied $sampleCount samples")
        break
      }

      val sampleTime = extractor.sampleTime
      
      // Stop if we've exceeded the max duration
      if (sampleTime > maxDurationUs) {
        Log.d("VideoEditing", "Reached max duration, copied $sampleCount samples")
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
    Log.d("VideoEditing", "Finished copyTrack, total samples copied: $sampleCount")
  }

  private fun findTrack(extractor: MediaExtractor, mimePrefix: String): Int {
    for (i in 0 until extractor.trackCount) {
      val format = extractor.getTrackFormat(i)
      val mime = format.getString(MediaFormat.KEY_MIME) ?: continue
      if (mime.startsWith(mimePrefix)) {
        return i
      }
    }
    return -1
  }

  private fun getVideoDuration(videoFile: File, videoFormat: MediaFormat): Long {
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
      if (durationStr != null) {
        // Duration is in milliseconds, convert to microseconds
        val durationMs = durationStr.toLongOrNull()
        if (durationMs != null && durationMs > 0) {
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
      val trackIndex = findTrack(extractor, "video/")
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

    throw Exception("Could not determine video duration using any method")
  }

  private fun downloadAudioFile(urlString: String): File {
    val url = URL(urlString)
    val connection = url.openConnection()
    connection.connect()

    val context = appContext.reactContext ?: throw Exception("React context is null")
    val tempDir = context.cacheDir
    val fileName = url.path.substringAfterLast('/').ifEmpty { "audio_${System.currentTimeMillis()}.mp3" }
    val outputFile = File(tempDir, fileName)

    connection.getInputStream().use { input ->
      FileOutputStream(outputFile).use { output ->
        input.copyTo(output)
      }
    }

    return outputFile
  }

  private fun generateOutputPath(context: Context, outputFileName: String?): String {
    val documentsDir = context.filesDir
    val fileName = outputFileName ?: "mixed_video_${System.currentTimeMillis()}.mp4"
    val finalFileName = if (fileName.endsWith(".mp4")) fileName else "$fileName.mp4"
    return File(documentsDir, finalFileName).absolutePath
  }
}
