package expo.modules.videoediting.models

/**
 * Result of a video mixing operation
 */
data class MixingResult(
  val success: Boolean,
  val outputPath: String
) {
  /**
   * Convert to a map for React Native promise resolution
   */
  fun toMap(): Map<String, Any> {
    return mapOf(
      "success" to success,
      "outputPath" to outputPath
    )
  }
}

