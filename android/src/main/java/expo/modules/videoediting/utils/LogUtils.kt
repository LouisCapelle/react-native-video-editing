package expo.modules.videoediting.utils

import android.util.Log
import expo.modules.videoediting.constants.VideoEditingConstants

/**
 * Centralized logging utility
 */
object LogUtils {
  
  private var debugEnabled = true
  
  fun d(message: String) {
    if (debugEnabled) {
      Log.d(VideoEditingConstants.LOG_TAG, message)
    }
  }
  
  fun w(message: String) {
    Log.w(VideoEditingConstants.LOG_TAG, message)
  }
  
  fun e(message: String, throwable: Throwable? = null) {
    if (throwable != null) {
      Log.e(VideoEditingConstants.LOG_TAG, message, throwable)
    } else {
      Log.e(VideoEditingConstants.LOG_TAG, message)
    }
  }
  
  fun setDebugEnabled(enabled: Boolean) {
    debugEnabled = enabled
  }
}

