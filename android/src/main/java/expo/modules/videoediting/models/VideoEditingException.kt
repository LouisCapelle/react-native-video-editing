package expo.modules.videoediting.models

/**
 * Base exception for video editing operations
 */
open class VideoEditingException(message: String, cause: Throwable? = null) : Exception(message, cause)

/**
 * Exception thrown when file operations fail
 */
class FileOperationException(message: String, cause: Throwable? = null) : VideoEditingException(message, cause)

/**
 * Exception thrown when network operations fail
 */
class NetworkException(message: String, cause: Throwable? = null) : VideoEditingException(message, cause)

/**
 * Exception thrown when media extraction fails
 */
class MediaExtractionException(message: String, cause: Throwable? = null) : VideoEditingException(message, cause)

/**
 * Exception thrown when audio transcoding fails
 */
class TranscodingException(message: String, cause: Throwable? = null) : VideoEditingException(message, cause)

/**
 * Exception thrown when media muxing fails
 */
class MuxingException(message: String, cause: Throwable? = null) : VideoEditingException(message, cause)

/**
 * Exception thrown when video duration cannot be determined
 */
class DurationException(message: String, cause: Throwable? = null) : VideoEditingException(message, cause)

