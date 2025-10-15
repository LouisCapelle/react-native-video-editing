package expo.modules.videoediting.services

import android.content.Context
import expo.modules.videoediting.constants.VideoEditingConstants
import expo.modules.videoediting.models.NetworkException
import expo.modules.videoediting.utils.LogUtils
import java.io.File
import java.io.FileOutputStream
import java.net.URL

/**
 * Service for downloading remote files
 */
object FileDownloadService {
  
  /**
   * Download an audio file from a remote URL
   * @param urlString The URL to download from
   * @param context Android context for accessing cache directory
   * @return File object pointing to the downloaded file
   * @throws NetworkException if download fails
   */
  fun downloadAudioFile(urlString: String, context: Context): File {
    LogUtils.d("Downloading audio from: $urlString")
    
    try {
      val url = URL(urlString)
      val connection = url.openConnection()
      connection.connect()

      val tempDir = context.cacheDir
      val fileName = url.path.substringAfterLast('/').ifEmpty { 
        "${VideoEditingConstants.DEFAULT_AUDIO_PREFIX}${System.currentTimeMillis()}${VideoEditingConstants.MP3_EXTENSION}"
      }
      val outputFile = File(tempDir, fileName)

      connection.getInputStream().use { input ->
        FileOutputStream(outputFile).use { output ->
          input.copyTo(output)
        }
      }

      LogUtils.d("Audio downloaded to: ${outputFile.absolutePath}")
      return outputFile
      
    } catch (e: Exception) {
      throw NetworkException("Failed to download audio file from $urlString", e)
    }
  }
}

