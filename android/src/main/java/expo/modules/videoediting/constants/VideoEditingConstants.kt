package expo.modules.videoediting.constants

import android.media.MediaFormat

/**
 * Constants used throughout the video editing module
 */
object VideoEditingConstants {
  // File extensions
  const val MP4_EXTENSION = ".mp4"
  const val MP3_EXTENSION = ".mp3"
  const val AAC_EXTENSION = ".aac"
  
  // URL schemes
  const val HTTP_SCHEME = "http://"
  const val HTTPS_SCHEME = "https://"
  const val FILE_SCHEME = "file://"
  
  // MIME types
  const val MIME_VIDEO_PREFIX = "video/"
  const val MIME_AUDIO_PREFIX = "audio/"
  const val MIME_AUDIO_AAC = MediaFormat.MIMETYPE_AUDIO_AAC
  const val MIME_AUDIO_MPEG = "audio/mpeg"
  const val MIME_AUDIO_MP3 = "audio/mp3"
  
  // Encoding settings
  const val AAC_BIT_RATE = 128000
  const val DEFAULT_SAMPLE_RATE = 44100
  const val DEFAULT_CHANNEL_COUNT = 2
  
  // Buffer settings
  const val BUFFER_SIZE = 1024 * 1024 // 1MB
  const val CODEC_TIMEOUT_US = 10000L // 10ms
  
  // File naming
  const val DEFAULT_OUTPUT_PREFIX = "mixed_video_"
  const val DEFAULT_AUDIO_PREFIX = "audio_"
  const val TEMP_AAC_PREFIX = "temp_aac_"
  
  // Logging
  const val LOG_TAG = "VideoEditing"
}

