package expo.modules.videoediting.utils

import android.content.Context
import android.net.Uri
import expo.modules.videoediting.constants.VideoEditingConstants
import expo.modules.videoediting.models.FileOperationException
import java.io.File

/**
 * Utility functions for file operations
 */
object FileUtils {
  
  /**
   * Parse a video URI string into a File
   * @throws FileOperationException if URI is invalid or points to a remote file
   */
  fun parseVideoFile(uri: String): File {
    return when {
      uri.startsWith(VideoEditingConstants.FILE_SCHEME) -> {
        val path = Uri.parse(uri).path 
          ?: throw FileOperationException("Invalid video URI: $uri")
        File(path)
      }
      uri.startsWith(VideoEditingConstants.HTTP_SCHEME) || 
      uri.startsWith(VideoEditingConstants.HTTPS_SCHEME) -> {
        throw FileOperationException("Remote video URLs are not supported. Please use a local file.")
      }
      else -> File(uri)
    }
  }
  
  /**
   * Parse an audio URI string into a File
   * @throws FileOperationException if URI is invalid
   */
  fun parseAudioFile(uri: String): File {
    return when {
      uri.startsWith(VideoEditingConstants.FILE_SCHEME) -> {
        val path = Uri.parse(uri).path 
          ?: throw FileOperationException("Invalid audio URI: $uri")
        File(path)
      }
      else -> File(uri)
    }
  }
  
  /**
   * Check if a URI is a remote URL
   */
  fun isRemoteURL(uri: String): Boolean {
    return uri.startsWith(VideoEditingConstants.HTTP_SCHEME) || 
           uri.startsWith(VideoEditingConstants.HTTPS_SCHEME)
  }
  
  /**
   * Generate an output path for the mixed video
   */
  fun generateOutputPath(context: Context, outputFileName: String?): String {
    val documentsDir = context.filesDir
    val fileName = outputFileName 
      ?: "${VideoEditingConstants.DEFAULT_OUTPUT_PREFIX}${System.currentTimeMillis()}"
    val finalFileName = if (fileName.endsWith(VideoEditingConstants.MP4_EXTENSION)) {
      fileName
    } else {
      "$fileName${VideoEditingConstants.MP4_EXTENSION}"
    }
    return File(documentsDir, finalFileName).absolutePath
  }
  
  /**
   * Generate a temporary path for AAC files
   */
  fun generateTempAacPath(parentDir: File): File {
    return File(
      parentDir, 
      "${VideoEditingConstants.TEMP_AAC_PREFIX}${System.currentTimeMillis()}${VideoEditingConstants.AAC_EXTENSION}"
    )
  }
  
  /**
   * Validate that a file exists
   * @throws FileOperationException if file doesn't exist
   */
  fun validateFileExists(file: File, description: String) {
    if (!file.exists()) {
      throw FileOperationException("$description does not exist: ${file.absolutePath}")
    }
  }
  
  /**
   * Delete a file if it exists
   */
  fun deleteIfExists(file: File) {
    if (file.exists()) {
      file.delete()
    }
  }
}

